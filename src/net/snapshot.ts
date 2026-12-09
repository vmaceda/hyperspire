/**
 * Wire format for gameplay (Phase 7). Control messages (lobby, votes, match start) are
 * JSON text frames (protocol.ts); the 60 Hz input stream and the snapshots are binary.
 *
 * Input (client -> server), every tick:
 *   u8 Msg.Input, u8 n, then n x [u32 seq, f64 viewTick, frame]
 *   viewTick: the fractional server tick the client was drawing other fighters at when
 *   it sampled this input (lag compensation rewinds to it, lagComp.ts).
 *   The client rounds its frame to these exact values before predicting with it
 *   (quantizeFrame), so the server replays bit-identical input.
 *
 * Snapshot (server -> client), every `snapshotEvery` ticks:
 *   u8 Msg.Snapshot, u32 ackSeq, u32 liveSeq, u8 queued, u8 selfIndex, [self block], common block
 *   liveSeq: the first of my inputs the server applied after the countdown, so the
 *   client's replay uses the same countdown rule (look only) for exactly the same inputs.
 *   The common block (tick, match, objective, remix, fighters, projectiles, areas,
 *   items, events since the last snapshot) is encoded once and shared by every client;
 *   the self block (the receiver's full movement state as f64 plus private combat
 *   state) lets the client reconcile its prediction exactly.
 *
 * Fighter ids go on the wire as server ids. The client maps them with perm(), which
 * swaps its own id with 0, because the client's sim (and all the HUD, view and audio
 * code from the offline game) treats fighter 0 as "me".
 */
import { Reader, Writer } from './buffer';
import type { GameSim } from '../game/sim';
import { CombatEventType, type CombatEvent, type Fighter } from '../game/combat/types';
import type { InputFrame } from '../input/actions';
import { makePlayerState, type PlayerState } from '../game/movement/player';
import type { LevelDef } from '../world/level';
import type { MovementTunables } from '../game/movement/tunables';
import { CoreState } from '../game/objectives';

export const PROTO_VERSION = 1;
export const Msg = { Input: 1, Snapshot: 2 } as const;

const enum K {
  F32,
  F64,
  U8,
  I16,
  Bool,
  U32,
  /** Fighter id: i8 on the wire, remapped on decode. */
  Id,
  I8,
  U16,
}
type Field = readonly [string, K];

/** Movement fields every client needs about every fighter (render, sounds, HUD). */
const PS_PUBLIC: readonly Field[] = [
  ['vx', K.F32], ['vy', K.F32], ['vz', K.F32], ['health', K.F32],
  ['grounded', K.Bool], ['crouched', K.Bool], ['sliding', K.Bool], ['mantling', K.Bool], ['harpoon', K.Bool], ['teleported', K.Bool],
  ['hax', K.F32], ['hay', K.F32], ['haz', K.F32], ['blink', K.U8], ['bx', K.F32], ['by', K.F32], ['bz', K.F32], ['events', K.U32],
];

/** Combat fields every client needs about every fighter. */
const F_PUBLIC: readonly Field[] = [
  ['alive', K.Bool], ['deadT', K.F32], ['armor', K.F32], ['weapon', K.U8], ['switchTo', K.U8], ['charge', K.F32], ['twin', K.Bool],
  ['beam', K.Bool], ['beamX', K.F32], ['beamY', K.F32], ['beamZ', K.F32], ['shield', K.Bool], ['fury', K.F32], ['cloak', K.F32],
  ['jet', K.F32], ['markT', K.F32], ['markBy', K.Id], ['protectT', K.F32], ['frags', K.I16], ['deaths', K.I16], ['streak', K.U8],
  ['warhead', K.I16], ['lockCount', K.U8], ['modWeapon', K.I8], ['modT', K.F32], ['modMask', K.U16], ['freezeT', K.F32],
];

/** Private combat state for the receiver only (HUD: ammo, switch timing, damage direction). */
const F_SELF: readonly Field[] = [
  ['owned', K.U32], ['refireT', K.F32], ['altRefireT', K.F32], ['switchT', K.F32], ['lastWeapon', K.U8], ['burstLeft', K.U8], ['burstT', K.F32],
  ['twinSide', K.I8], ['shieldBrokenT', K.F32], ['floorCdT', K.F32], ['hurtX', K.F32], ['hurtZ', K.F32], ['hurtT', K.F32], ['airT', K.F32],
  ['lockT', K.F32], ['salvoLeft', K.U8], ['salvoT', K.F32], ['reelCdT', K.F32], ['echoCdT', K.F32], ['lastAttacker', K.Id],
];

/** Every PlayerState field, in a fixed order, sent as f64 / bool for the receiver. */
const PS_ALL: readonly Field[] = (() => {
  const tmpl = makePlayerState({ spawn: { pos: [0, 0, 0], yaw: 0 } } as unknown as LevelDef, { standHeight: 1.8 } as MovementTunables);
  return Object.keys(tmpl).map((k): Field => [k, typeof (tmpl as unknown as Record<string, unknown>)[k] === 'boolean' ? K.Bool : K.F64]);
})();

type Bag = Record<string, unknown>;

function put(w: Writer, k: K, v: unknown): void {
  switch (k) {
    case K.F32: w.f32(v as number); break;
    case K.F64: w.f64(v as number); break;
    case K.U8: w.u8(v as number); break;
    case K.I16: w.i16(v as number); break;
    case K.Bool: w.bool(v as boolean); break;
    case K.U32: w.u32(v as number); break;
    case K.Id: case K.I8: w.i8(v as number); break;
    case K.U16: w.u16(v as number); break;
  }
}

function get(r: Reader, k: K, perm: (id: number) => number): number | boolean {
  switch (k) {
    case K.F32: return r.f32();
    case K.F64: return r.f64();
    case K.U8: return r.u8();
    case K.I16: return r.i16();
    case K.Bool: return r.bool();
    case K.U32: return r.u32();
    case K.Id: return perm(r.i8());
    case K.I8: return r.i8();
    case K.U16: return r.u16();
  }
}

function writeFields(w: Writer, o: object, fields: readonly Field[]): void {
  for (const [name, k] of fields) put(w, k, (o as Bag)[name]);
}

function readFields(r: Reader, o: object | null, fields: readonly Field[], perm: (id: number) => number): void {
  for (const [name, k] of fields) {
    const v = get(r, k, perm);
    if (o) (o as Bag)[name] = v;
  }
}

// =======================================================================================
// Input

export interface InputCmd {
  seq: number;
  viewTick: number;
  frame: InputFrame;
}

const DEVICES = ['kbm', 'gamepad', 'touch'] as const;

/** Round a frame to the values the wire carries (call before predicting with it). */
export function quantizeFrame(f: InputFrame): void {
  f.moveX = Math.fround(f.moveX);
  f.moveY = Math.fround(f.moveY);
  f.lookYaw = Math.fround(f.lookYaw);
  f.lookPitch = Math.fround(f.lookPitch);
  f.dodgeX = Math.fround(f.dodgeX);
  f.dodgeY = Math.fround(f.dodgeY);
}

export function writeInput(w: Writer, cmds: readonly InputCmd[]): void {
  w.u8(Msg.Input);
  w.u8(cmds.length);
  for (const c of cmds) {
    const f = c.frame;
    w.u32(c.seq);
    w.f64(c.viewTick);
    w.f32(f.moveX);
    w.f32(f.moveY);
    w.f32(f.lookYaw);
    w.f32(f.lookPitch);
    w.u32(f.held);
    w.u32(f.pressed);
    w.u32(f.released);
    w.f32(f.dodgeX);
    w.f32(f.dodgeY);
    w.u8(f.weapon);
    w.u8(Math.max(0, DEVICES.indexOf(f.device as (typeof DEVICES)[number])));
  }
}

/** Read an input message; calls out() per command with a reused frame object. */
export function readInput(r: Reader, scratch: InputFrame, out: (seq: number, viewTick: number, f: InputFrame) => void): void {
  const n = r.u8();
  for (let i = 0; i < n; i++) {
    const seq = r.u32();
    const viewTick = r.f64();
    scratch.moveX = r.f32();
    scratch.moveY = r.f32();
    scratch.lookYaw = r.f32();
    scratch.lookPitch = r.f32();
    scratch.held = r.u32();
    scratch.pressed = r.u32();
    scratch.released = r.u32();
    scratch.dodgeX = r.f32();
    scratch.dodgeY = r.f32();
    scratch.weapon = r.u8();
    scratch.device = DEVICES[r.u8()] ?? 'kbm';
    out(seq, viewTick, scratch);
  }
}

// =======================================================================================
// Snapshot: server side

/** Encode the part of a snapshot every client shares. `events` are this window's events. */
export function writeCommon(w: Writer, sim: GameSim, events: readonly CombatEvent[], eventCount: number): void {
  const c = sim.combat!;
  const m = sim.matchState!;
  w.u32(c.tick);
  w.f64(c.time);
  // Match.
  w.u8(m.phase);
  w.f32(m.phaseT);
  w.f32(m.time);
  w.i16(m.teamScores[0]!);
  w.i16(m.teamScores[1]!);
  w.i8(m.winner);
  w.f32(m.hype);
  w.i8(m.spectacle);
  w.f32(m.spectacleT);
  w.f32(m.limits.timeLimit);
  w.f32(sim.controller.gravityScale);
  w.f32(c.dropT);
  // Objective.
  const o = m.objective;
  w.u8(o ? (o.mode === 'heist' ? 1 : 2) : 0);
  if (o && o.mode === 'heist') {
    for (const core of o.cores) {
      w.u8(core.state);
      w.i8(core.carrier);
      w.f32(core.x);
      w.f32(core.y);
      w.f32(core.z);
      w.f32(core.dropT);
    }
  } else if (o) {
    w.i8(o.hill);
    w.i8(o.holder);
    w.f32(o.moveT);
    w.f32(o.hillX);
    w.f32(o.hillY);
    w.f32(o.hillZ);
    w.u8(c.fighters.length);
    for (let i = 0; i < c.fighters.length; i++) w.f32(o.points[i]!);
  }
  // Live Remix: element extensions (collision depends on them).
  const rx = sim.remix;
  w.u8(rx ? rx.ext.length : 0);
  if (rx) {
    w.u8(rx.state);
    for (let i = 0; i < rx.ext.length; i++) w.f32(rx.ext[i]!);
  }
  // Fighters.
  w.u8(c.fighters.length);
  for (const f of c.fighters) {
    const s = f.s;
    w.f32(s.x);
    w.f32(s.y);
    w.f32(s.z);
    w.f32(s.yaw);
    w.f32(s.pitch);
    w.f32(s.height);
    writeFields(w, s, PS_PUBLIC);
    writeFields(w, f, F_PUBLIC);
    w.u8(f.chainCount);
    for (let k = 0; k < f.chainCount; k++) w.i8(f.chain[k]!);
    w.bool(f.echo.active);
    if (f.echo.active) {
      w.f32(f.echo.x);
      w.f32(f.echo.y);
      w.f32(f.echo.z);
      w.f32(f.echo.yaw);
    }
  }
  // Projectiles (active pool slots).
  let np = 0;
  for (const p of c.projectiles) if (p.active) np++;
  w.u16(np);
  for (let i = 0; i < c.projectiles.length; i++) {
    const p = c.projectiles[i]!;
    if (!p.active) continue;
    w.u16(i);
    w.u8(p.kind);
    w.i8(p.owner);
    w.f32(p.x);
    w.f32(p.y);
    w.f32(p.z);
    w.f32(p.vx);
    w.f32(p.vy);
    w.f32(p.vz);
    w.f32(p.life);
    w.u8((p.stuck ? 1 : 0) | (p.alt ? 2 : 0) | (p.mark ? 4 : 0));
    w.u16(p.mod);
    w.u8(p.weapon);
  }
  // Areas.
  let na = 0;
  for (const a of c.areas) if (a.active) na++;
  w.u8(na);
  for (let i = 0; i < c.areas.length; i++) {
    const a = c.areas[i]!;
    if (!a.active) continue;
    w.u8(i);
    w.u8(a.kind);
    w.i8(a.owner);
    w.f32(a.age);
    w.f32(a.x);
    w.f32(a.y);
    w.f32(a.z);
    w.f32(a.radius);
    w.f32(a.t);
  }
  // Items (respawn timers; temporary drops also carry their position).
  w.u16(c.items.length);
  for (const it of c.items) {
    w.u8(it.code);
    w.u8(it.sub);
    w.f32(it.respawnT === Infinity ? -1 : it.respawnT);
    w.bool(!!it.temp);
    w.f32(it.x);
    w.f32(it.y);
    w.f32(it.z);
  }
  // Events.
  w.u16(eventCount);
  for (let i = 0; i < eventCount; i++) {
    const e = events[i]!;
    w.u8(e.type);
    w.i8(e.a);
    w.i8(e.b);
    w.u16(e.weapon);
    w.f32(e.value);
    w.u16(e.flags);
    w.f32(e.x);
    w.f32(e.y);
    w.f32(e.z);
    w.f32(e.x2);
    w.f32(e.y2);
    w.f32(e.z2);
  }
}

/** Encode one client's snapshot: header, its self block, then the shared bytes. */
export function writeSnapshot(w: Writer, ackSeq: number, liveSeq: number, queued: number, self: Fighter | null, common: Uint8Array): void {
  w.u8(Msg.Snapshot);
  w.u32(ackSeq);
  w.u32(liveSeq);
  w.u8(Math.min(255, queued));
  w.u8(self ? self.id : 255);
  if (self) {
    writeFields(w, self.s, PS_ALL);
    writeFields(w, self, F_SELF);
    w.u8(self.ammo.length);
    for (let i = 0; i < self.ammo.length; i++) w.f32(self.ammo[i]!);
    w.u8(self.perm.length);
    for (let i = 0; i < self.perm.length; i++) w.u8(self.perm[i]!);
  }
  w.raw(common);
}

// =======================================================================================
// Snapshot: client side

/** Where decoded state goes on the client (net/mirror.ts implements it). */
export interface SnapshotSink {
  readonly sim: GameSim;
  /** Server id -> local id (swaps the receiver with 0). */
  perm(id: number): number;
  /** Authoritative movement state of the receiver (reconciliation input). */
  readonly server: PlayerState;
  /** Remote fighter pose at the snapshot tick (interpolation buffer). */
  pose(local: number, tick: number, x: number, y: number, z: number, yaw: number, pitch: number, height: number): void;
  /** Snapshot header: the newest input the server used, and its input queue depth. */
  ack(seq: number, liveSeq: number, queued: number, tick: number): void;
  /** An event for the client's processEvents (already id-mapped). */
  event(e: CombatEvent): void;
}

const scratchEvent: CombatEvent = { type: 1, a: -1, b: -1, weapon: 0, value: 0, flags: 0, x: 0, y: 0, z: 0, x2: 0, y2: 0, z2: 0 };

export function readSnapshot(r: Reader, sink: SnapshotSink): void {
  const perm = (id: number): number => (id < 0 ? id : sink.perm(id));
  const sim = sink.sim;
  const c = sim.combat!;
  const m = sim.matchState!;
  const ackSeq = r.u32();
  const liveSeq = r.u32();
  const queued = r.u8();
  const selfIdx = r.u8();
  const me = selfIdx !== 255 ? c.fighters[perm(selfIdx)] ?? null : null;
  if (selfIdx !== 255) {
    readFields(r, sink.server, PS_ALL, perm);
    readFields(r, me, F_SELF, perm);
    const na = r.u8();
    for (let i = 0; i < na; i++) {
      const v = r.f32();
      if (me && i < me.ammo.length) me.ammo[i] = v;
    }
    const np = r.u8();
    for (let i = 0; i < np; i++) {
      const v = r.u8();
      if (me && i < me.perm.length) me.perm[i] = v;
    }
  }
  const tick = r.u32();
  c.tick = tick;
  c.time = r.f64();
  sink.ack(ackSeq, liveSeq, queued, tick);
  // Match.
  m.phase = r.u8() as typeof m.phase;
  m.phaseT = r.f32();
  m.time = r.f32();
  m.teamScores[0] = r.i16();
  m.teamScores[1] = r.i16();
  const winner = r.i8();
  m.winner = m.team ? winner : perm(winner);
  m.hype = r.f32();
  m.spectacle = r.i8();
  m.spectacleT = r.f32();
  m.limits.timeLimit = r.f32();
  sim.controller.gravityScale = r.f32();
  c.dropT = r.f32();
  // Objective.
  const ok = r.u8();
  const o = m.objective;
  if (ok === 1) {
    for (let t = 0; t < 2; t++) {
      const state = r.u8();
      const carrier = perm(r.i8());
      const x = r.f32();
      const y = r.f32();
      const z = r.f32();
      const dropT = r.f32();
      const core = o?.cores[t];
      if (core) Object.assign(core, { state, carrier: state === CoreState.Carried ? carrier : -1, x, y, z, dropT });
    }
  } else if (ok === 2) {
    const hill = r.i8();
    const holder = r.i8();
    const moveT = r.f32();
    const hx = r.f32();
    const hy = r.f32();
    const hz = r.f32();
    if (o) Object.assign(o, { hill, holder: holder >= 0 ? perm(holder) : holder, moveT, hillX: hx, hillY: hy, hillZ: hz });
    const n = r.u8();
    for (let i = 0; i < n; i++) {
      const p = r.f32();
      if (o) o.points[perm(i)] = p;
    }
  }
  // Remix.
  const nx = r.u8();
  if (nx) {
    const state = r.u8();
    const rx = sim.remix;
    for (let i = 0; i < nx; i++) {
      const e = r.f32();
      if (rx && i < rx.ext.length) rx.setExt(i, e);
    }
    if (rx) rx.state = state;
  }
  // Fighters.
  const nf = r.u8();
  for (let i = 0; i < nf; i++) {
    const local = perm(i);
    const f = c.fighters[local];
    const x = r.f32();
    const y = r.f32();
    const z = r.f32();
    const yaw = r.f32();
    const pitch = r.f32();
    const height = r.f32();
    const isMe = f === me;
    // The receiver's movement comes from the self block (prediction); others' poses go
    // to the interpolation buffer; the other movement fields are written directly.
    readFields(r, isMe ? null : f?.s ?? null, PS_PUBLIC, perm);
    readFields(r, f ?? null, F_PUBLIC, perm);
    const cn = r.u8();
    for (let k = 0; k < cn; k++) {
      const id = perm(r.i8());
      if (f) f.chain[k] = id;
    }
    if (f) f.chainCount = cn;
    const echo = r.bool();
    if (f) f.echo.active = echo;
    if (echo) {
      const ex = r.f32();
      const ey = r.f32();
      const ez = r.f32();
      const eyaw = r.f32();
      if (f) Object.assign(f.echo, { x: ex, y: ey, z: ez, yaw: eyaw });
    }
    if (f && !isMe) sink.pose(local, tick, x, y, z, yaw, pitch, height);
  }
  // Projectiles: deactivate all, then fill the active slots.
  for (const p of c.projectiles) p.active = false;
  const np = r.u16();
  for (let i = 0; i < np; i++) {
    const slot = r.u16();
    const p = c.projectiles[slot]!;
    p.active = true;
    p.kind = r.u8() as typeof p.kind;
    p.owner = perm(r.i8());
    const x = r.f32();
    const y = r.f32();
    const z = r.f32();
    // Moved more than a tick's flight: a new projectile in this slot (no streak from the old one).
    const jump = Math.hypot(x - p.x, y - p.y, z - p.z) > 8;
    p.px = jump ? x : p.x;
    p.py = jump ? y : p.y;
    p.pz = jump ? z : p.z;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = r.f32();
    p.vy = r.f32();
    p.vz = r.f32();
    p.life = r.f32();
    const fl = r.u8();
    p.stuck = !!(fl & 1);
    p.alt = !!(fl & 2);
    p.mark = !!(fl & 4);
    p.mod = r.u16();
    p.weapon = r.u8();
  }
  // Areas.
  for (const a of c.areas) a.active = false;
  const na = r.u8();
  for (let i = 0; i < na; i++) {
    const a = c.areas[r.u8()]!;
    a.active = true;
    a.kind = r.u8() as typeof a.kind;
    a.owner = perm(r.i8());
    a.age = r.f32();
    a.x = r.f32();
    a.y = r.f32();
    a.z = r.f32();
    a.radius = r.f32();
    a.t = r.f32();
  }
  // Items.
  const ni = r.u16();
  for (let i = 0; i < ni; i++) {
    const code = r.u8();
    const sub = r.u8();
    const rt = r.f32();
    const temp = r.bool();
    const x = r.f32();
    const y = r.f32();
    const z = r.f32();
    let it = c.items[i];
    if (!it) {
      it = { code, sub, x, y, z, respawnT: 0, temp, life: Infinity };
      c.items.push(it);
    }
    it.code = code;
    it.sub = sub;
    it.respawnT = rt < 0 ? Infinity : rt;
    it.temp = temp;
    it.x = x;
    it.y = y;
    it.z = z;
  }
  // Events.
  const ne = r.u16();
  const e = scratchEvent;
  for (let i = 0; i < ne; i++) {
    e.type = r.u8() as typeof e.type;
    const a = r.i8();
    const b = r.i8();
    e.flags = 0;
    // Two events carry teams, not fighters: the match winner in team modes (a) and
    // the core's team in Core Heist (b).
    e.weapon = r.u16();
    e.value = r.f32();
    e.flags = r.u16();
    e.a = e.type === CombatEventType.MatchPhase && e.flags & 1 ? a : perm(a);
    e.b = e.type === CombatEventType.Objective ? b : perm(b);
    e.x = r.f32();
    e.y = r.f32();
    e.z = r.f32();
    e.x2 = r.f32();
    e.y2 = r.f32();
    e.z2 = r.f32();
    sink.event(e);
  }
}
