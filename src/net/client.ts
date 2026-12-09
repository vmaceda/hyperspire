/**
 * The online client (Phase 7), independent of the DOM: it talks to the server through
 * a Link and drives a mirror GameSim that the offline renderer, HUD and audio already
 * know how to draw.
 *
 * Every fixed tick (tick()):
 *   1. Apply the snapshots that arrived (state, events for processEvents).
 *   2. Reconcile: reset my movement to the server's state for the newest acknowledged
 *      input, then replay every input it has not seen yet:
 *          s = server(ack);  for cmd in pending with seq > ack: s = step(s, cmd)
 *      The sim is deterministic and the input is quantised before use, so with nothing
 *      but my own input affecting me the replay lands exactly where the prediction was
 *      and nothing visibly moves. When the server disagrees (knockback, a pad someone
 *      else's rocket pushed me off), the difference is kept as a visual offset that
 *      decays over ~80 ms instead of snapping the camera.
 *   3. Sample, quantise and send this tick's input with the render time I am showing
 *      the others at (viewTick), then predict my own movement with it immediately: no
 *      added latency for my movement or my view.
 *   4. Others are drawn `interpDelay` seconds behind the newest snapshot, interpolated
 *      between the two snapshots around that time (the server rewinds hitscan to the
 *      same instant, lagComp.ts).
 *
 * Server time: the client keeps a fractional server tick, advanced by its own clock
 * and nudged toward (newest snapshot tick + time since it arrived) by 10% a tick, so
 * jitter does not shake the interpolation. If the server's queue of my input grows
 * the client sends slightly slower (timeScale < 1), if it runs dry slightly faster.
 */
import type { GameSim } from '../game/sim';
import type { Link } from './link';
import { Reader, Writer } from './buffer';
import { Msg, PROTO_VERSION, quantizeFrame, readSnapshot, writeInput, type InputCmd, type SnapshotSink } from './snapshot';
import type { ClientMsg, LobbyState, MatchStart, ServerMsg } from './protocol';
import { emptyFrame, type InputFrame } from '../input/actions';
import { makePlayerState, type PlayerState } from '../game/movement/player';
import type { CombatEvent } from '../game/combat/types';
import { MatchPhase } from '../game/match';

export interface NetTunables {
  /** Seconds others are drawn behind the newest snapshot. */
  interpDelay: number;
  /** Seconds a reconciliation offset takes to fade (time constant). */
  smoothing: number;
  /** Server input queue depth the client aims for (ticks). */
  targetQueue: number;
  /** Largest clock adjustment (fraction of real time). */
  maxDilation: number;
}

export const netTunables: NetTunables = { interpDelay: 0.05, smoothing: 0.08, targetQueue: 2, maxDilation: 0.03 };

/** Pose samples kept per fighter (at 30 Hz, about half a second). */
const POSES = 16;

class PoseRing {
  readonly tick = new Float64Array(POSES).fill(-1);
  readonly v = new Float64Array(POSES * 6);
  head = 0;

  push(tick: number, x: number, y: number, z: number, yaw: number, pitch: number, height: number): void {
    const prev = this.tick[(this.head + POSES - 1) % POSES]!;
    if (tick <= prev) return;
    const i = this.head;
    this.tick[i] = tick;
    const o = i * 6;
    this.v[o] = x;
    this.v[o + 1] = y;
    this.v[o + 2] = z;
    this.v[o + 3] = yaw;
    this.v[o + 4] = pitch;
    this.v[o + 5] = height;
    this.head = (i + 1) % POSES;
  }

  /** Interpolated pose at `t` into s (clamped to the oldest / newest sample). */
  sample(t: number, s: PlayerState): boolean {
    let lo = -1;
    let hi = -1;
    for (let i = 0; i < POSES; i++) {
      const k = this.tick[i]!;
      if (k < 0) continue;
      if (k <= t && (lo < 0 || k > this.tick[lo]!)) lo = i;
      if (k >= t && (hi < 0 || k < this.tick[hi]!)) hi = i;
    }
    if (lo < 0 && hi < 0) return false;
    if (lo < 0) lo = hi;
    if (hi < 0) hi = lo;
    const t0 = this.tick[lo]!;
    const t1 = this.tick[hi]!;
    const a = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
    const A = lo * 6;
    const B = hi * 6;
    const v = this.v;
    s.x = v[A]! + (v[B]! - v[A]!) * a;
    s.y = v[A + 1]! + (v[B + 1]! - v[A + 1]!) * a;
    s.z = v[A + 2]! + (v[B + 2]! - v[A + 2]!) * a;
    // Shortest way round for yaw.
    let dy = v[B + 3]! - v[A + 3]!;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    s.yaw = v[A + 3]! + dy * a;
    s.pitch = v[A + 4]! + (v[B + 4]! - v[A + 4]!) * a;
    s.height = v[A + 5]! + (v[B + 5]! - v[A + 5]!) * a;
    return true;
  }

  /** A gap this big between samples is a respawn or teleport: no tweening across it. */
  clear(): void {
    this.tick.fill(-1);
  }
}

export type ClientState = 'offline' | 'connecting' | 'menu' | 'lobby' | 'loading' | 'playing';

export class NetClient implements SnapshotSink {
  state: ClientState = 'connecting';
  id = -1;
  lobby: LobbyState | null = null;
  start: MatchStart | null = null;
  error = '';
  sim!: GameSim;
  readonly server: PlayerState;
  /** Server id of my fighter. */
  private you = 0;
  private readonly poses: PoseRing[] = [];
  private readonly pending: InputCmd[] = [];
  private readonly pool: InputCmd[] = [];
  private seq = 0;
  private ackSeq = 0;
  /** First input the server applied after the countdown (0: not yet). */
  private liveSeq = 0;
  /** Server input queue depth reported in the newest snapshot. */
  queued = 0;
  /** Newest snapshot tick, and the client time it arrived. */
  private newestTick = -1;
  private newestAt = 0;
  /** Fractional server tick the client believes it is now. */
  private clock = -1;
  /** Client seconds since the match began (its own clock). */
  private now = 0;
  private readonly inbox: Uint8Array[] = [];
  private readonly reader = new Reader(new Uint8Array(0));
  private readonly writer = new Writer(256);
  private readonly one: InputCmd[] = [];
  /** Visual offset of my position after a correction (decays to 0). */
  readonly offset = { x: 0, y: 0, z: 0 };
  /** Clock dilation for the caller's loop (1 = real time). */
  timeScale = 1;
  /** Round-trip time estimate, ms. */
  rtt = 0;
  // Statistics for the debug panel and tests.
  corrections = 0;
  correctionSum = 0;
  correctionMax = 0;
  snapshotsIn = 0;
  bytesIn = 0;
  bytesOut = 0;
  replays = 0;
  /** Distance my last reconciliation moved me (m). */
  lastCorrection = 0;
  private pingT = 0;

  onLobby: ((l: LobbyState) => void) | null = null;
  onStart: ((s: MatchStart) => void) | null = null;
  onEnd: (() => void) | null = null;
  onError: ((msg: string) => void) | null = null;
  onWelcome: (() => void) | null = null;
  onClose: (() => void) | null = null;

  constructor(
    readonly link: Link,
    readonly name: string,
    public t: NetTunables = netTunables,
    /** Seconds clock for ping (performance.now()/1000 in the browser, virtual in tests). */
    private readonly time: () => number = () => performance.now() / 1000,
  ) {
    this.server = makePlayerState({ spawn: { pos: [0, 0, 0], yaw: 0 } } as never, { standHeight: 1.8 } as never);
    link.onMessage = (d) => this.message(d);
    link.onClose = () => {
      this.state = 'offline';
      this.onClose?.();
    };
    this.send({ t: 'hello', name, proto: PROTO_VERSION });
  }

  send(m: ClientMsg): void {
    if (this.link.open) this.link.send(JSON.stringify(m));
  }

  quick(): void {
    this.send({ t: 'quick' });
  }
  create(): void {
    this.send({ t: 'create' });
  }
  join(code: string): void {
    this.send({ t: 'join', code: code.trim().toUpperCase() });
  }
  vote(option: number): void {
    this.send({ t: 'vote', option });
  }
  ready(on: boolean): void {
    this.send({ t: 'ready', ready: on });
  }
  leave(): void {
    this.send({ t: 'leave' });
  }

  /** Server id -> local id: my id and 0 swap places (local fighter 0 is always me). */
  perm(id: number): number {
    return id === this.you ? 0 : id === 0 ? this.you : id;
  }

  /** The roster in local order (for building the mirror sim). */
  localRoster(): MatchStart['roster'] {
    const r = this.start!.roster.slice();
    const y = this.you;
    [r[0], r[y]] = [r[y]!, r[0]!];
    return r;
  }

  private message(d: string | Uint8Array): void {
    if (typeof d !== 'string') {
      this.bytesIn += d.byteLength;
      if (this.state === 'playing') this.inbox.push(d);
      return;
    }
    let m: ServerMsg;
    try {
      m = JSON.parse(d) as ServerMsg;
    } catch {
      return;
    }
    switch (m.t) {
      case 'welcome':
        this.id = m.id;
        this.state = 'menu';
        this.onWelcome?.();
        break;
      case 'lobby':
        this.lobby = m.lobby;
        if (this.state === 'menu') this.state = 'lobby';
        this.onLobby?.(m.lobby);
        break;
      case 'start':
        this.start = m.start;
        this.you = m.start.you;
        this.state = 'loading';
        this.onStart?.(m.start);
        break;
      case 'end':
        this.state = 'lobby';
        this.inbox.length = 0;
        this.onEnd?.();
        break;
      case 'left':
        this.state = 'menu';
        this.lobby = null;
        break;
      case 'error':
        this.error = m.msg;
        this.onError?.(m.msg);
        break;
      case 'pong':
        this.rtt = (this.time() - m.c) * 1000;
        break;
    }
  }

  /** The mirror sim is built (map generated from the seed): start playing. */
  begin(sim: GameSim): void {
    this.sim = sim;
    this.poses.length = 0;
    for (let i = 0; i < sim.fighters.length; i++) this.poses.push(new PoseRing());
    while (this.pending.length) this.pool.push(this.pending.pop()!);
    this.seq = 0;
    this.ackSeq = 0;
    this.liveSeq = 0;
    this.newestTick = -1;
    this.clock = -1;
    this.now = 0;
    this.inbox.length = 0;
    this.offset.x = this.offset.y = this.offset.z = 0;
    // The mirror never runs combat: aim assist is applied to my input here instead.
    this.state = 'playing';
    this.send({ t: 'loaded' });
  }

  // ---- SnapshotSink ----
  pose(local: number, tick: number, x: number, y: number, z: number, yaw: number, pitch: number, height: number): void {
    const ring = this.poses[local];
    if (!ring) return;
    // A jump of more than 6 m between snapshots is a respawn or teleport: start afresh.
    const lastI = (ring.head + POSES - 1) % POSES;
    if (ring.tick[lastI]! >= 0) {
      const o = lastI * 6;
      if (Math.hypot(x - ring.v[o]!, y - ring.v[o + 1]!, z - ring.v[o + 2]!) > 6) ring.clear();
    }
    ring.push(tick, x, y, z, yaw, pitch, height);
  }

  ack(seq: number, liveSeq: number, queued: number, tick: number): void {
    this.ackSeq = Math.max(this.ackSeq, seq);
    if (liveSeq) this.liveSeq = liveSeq;
    this.queued = queued;
    if (tick > this.newestTick) {
      this.newestTick = tick;
      this.newestAt = this.now;
    }
  }

  event(e: CombatEvent): void {
    const c = this.sim.combat!;
    if (c.eventCount >= c.events.length) c.events.push({ ...e });
    else Object.assign(c.events[c.eventCount]!, e);
    c.eventCount++;
  }

  /** Server tick others are drawn at this tick (what lag compensation rewinds to). */
  get renderTick(): number {
    // Never ahead of the newest snapshot: poses are not extrapolated, and the server must
    // rewind to the instant actually drawn.
    return Math.min(this.newestTick, this.clock - this.t.interpDelay * (this.start?.tickRate ?? 60));
  }

  /**
   * One fixed client tick: apply snapshots, reconcile, send and predict this frame.
   * `frame` is the local input sample; it is quantised in place.
   */
  tick(frame: InputFrame, dt: number): void {
    if (this.state !== 'playing') return;
    const sim = this.sim;
    const c = sim.combat!;
    const me = c.fighters[0]!;
    this.now += dt;
    c.eventCount = 0;
    const rate = this.start!.tickRate;
    // 1. Snapshots.
    let got = false;
    while (this.inbox.length) {
      const data = this.inbox.shift()!;
      const r = this.reader.load(data);
      if (r.u8() !== Msg.Snapshot) continue;
      readSnapshot(r, this);
      this.snapshotsIn++;
      got = true;
    }
    if (this.newestTick < 0) return;
    // Server clock estimate.
    const target = this.newestTick + (this.now - this.newestAt) * rate;
    if (this.clock < 0) this.clock = target;
    else this.clock += dt * rate + (target - this.clock) * 0.1;
    // Input pacing: keep the server's queue of my input near targetQueue.
    const err = this.queued - this.t.targetQueue;
    this.timeScale = 1 - Math.max(-this.t.maxDilation, Math.min(this.t.maxDilation, err * 0.01));
    // 2. Reconcile.
    if (got) this.reconcile(me);
    // 3. Others at the render time.
    const rt = this.renderTick;
    for (let i = 1; i < c.fighters.length; i++) {
      const f = c.fighters[i]!;
      const p = f.prev;
      const s = f.s;
      p.x = s.x;
      p.y = s.y;
      p.z = s.z;
      p.yaw = s.yaw;
      p.pitch = s.pitch;
      p.height = s.height;
      if (this.poses[i]!.sample(rt, s) && Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z) > 6) Object.assign(p, s);
    }
    // 4. My input: assist, quantise, send, predict.
    if (me.alive && frame.device !== 'kbm') c.aimAssist(me, frame, dt);
    quantizeFrame(frame);
    const cmd = this.pool.pop() ?? { seq: 0, viewTick: 0, frame: emptyFrame() };
    cmd.seq = ++this.seq;
    cmd.viewTick = rt;
    Object.assign(cmd.frame, frame);
    this.pending.push(cmd);
    this.one[0] = cmd;
    this.writer.reset();
    writeInput(this.writer, this.one);
    const bytes = this.writer.view8();
    this.bytesOut += bytes.byteLength;
    this.link.send(bytes);
    Object.assign(me.prev, me.s);
    this.predict(me.s, cmd.frame, dt, me.alive, cmd.seq);
    if (me.s.teleported) Object.assign(me.prev, me.s);
    // Decay the correction offset.
    const k = Math.exp(-dt / Math.max(0.001, this.t.smoothing));
    this.offset.x *= k;
    this.offset.y *= k;
    this.offset.z *= k;
    // Keep the RTT fresh (lobby display, diagnostics).
    this.pingT -= dt;
    if (this.pingT <= 0) {
      this.pingT = 1;
      this.link.send(JSON.stringify({ t: 'ping', c: this.time(), rtt: this.rtt }));
    }
  }

  /** Outside a match (menus, lobby): keep the ping fresh for the lobby's ping column. */
  idle(dt: number): void {
    if (this.state === 'playing' || this.state === 'offline' || !this.link.open) return;
    this.pingT -= dt;
    if (this.pingT <= 0) {
      this.pingT = 2;
      this.link.send(JSON.stringify({ t: 'ping', c: this.time(), rtt: this.rtt }));
    }
  }

  private readonly lookOnly = emptyFrame();

  /** My movement for one tick, as the server's combat step would move me. */
  private predict(s: PlayerState, fr: InputFrame, dt: number, alive: boolean, seq: number): void {
    if (!alive) return;
    const sim = this.sim;
    const m = sim.matchState!;
    const c = sim.combat!;
    const me = c.fighters[0]!;
    if (m.phase === MatchPhase.Over || me.warhead >= 0) return;
    let f = fr;
    // Countdown: look only, for exactly the inputs the server treated that way.
    const warm = this.liveSeq ? seq < this.liveSeq : m.phase === MatchPhase.Warmup;
    if (warm) {
      this.lookOnly.lookYaw = fr.lookYaw;
      this.lookOnly.lookPitch = fr.lookPitch;
      this.lookOnly.device = fr.device;
      f = this.lookOnly;
    }
    const scale = c.timeScaleAt(s.x, s.y + 1, s.z, false) * (me.freezeT > 0 ? c.t.overclock.freezeScale : 1);
    sim.controller.step(s, f, dt * scale);
  }

  private readonly before = { x: 0, y: 0, z: 0 };

  private reconcile(me: { s: PlayerState; alive: boolean }): void {
    while (this.pending.length && this.pending[0]!.seq <= this.ackSeq) this.pool.push(this.pending.shift()!);
    const s = me.s;
    this.before.x = s.x + this.offset.x;
    this.before.y = s.y + this.offset.y;
    this.before.z = s.z + this.offset.z;
    Object.assign(s, this.server);
    const dt = 1 / this.start!.tickRate;
    for (const cmd of this.pending) {
      this.predict(s, cmd.frame, dt, me.alive, cmd.seq);
      this.replays++;
    }
    // Whatever moved is a correction: show it fading out instead of a snap (unless it
    // is a respawn or teleport, which should snap).
    const dx = this.before.x - s.x;
    const dy = this.before.y - s.y;
    const dz = this.before.z - s.z;
    const d = Math.hypot(dx, dy, dz);
    this.lastCorrection = d;
    if (d > 1e-6) {
      this.corrections++;
      this.correctionSum += d;
      this.correctionMax = Math.max(this.correctionMax, d);
    }
    if (d < 4) {
      this.offset.x = dx;
      this.offset.y = dy;
      this.offset.z = dz;
    } else this.offset.x = this.offset.y = this.offset.z = 0;
  }

  /** Inputs sent but not yet acknowledged. */
  get unacked(): number {
    return this.pending.length;
  }

  /** Sequence number of the newest input sent. */
  get lastSeq(): number {
    return this.seq;
  }

  get acked(): number {
    return this.ackSeq;
  }
}
