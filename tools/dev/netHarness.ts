/**
 * Headless online match: one GameServer and N NetClients over in-memory links with
 * simulated latency, on a virtual clock (src/net/link.ts). Clients play with scripted
 * input (run, turn, jump, dodge, fire). Measures what the Phase 7 acceptance asks for:
 *
 *   - responsive movement: my input moves me on the same tick (prediction), and how
 *     far reconciliation had to correct me (mean / max / share of ticks corrected);
 *   - lag compensation: for every shot, where the shooter's client drew each other
 *     fighter versus where the server rewound them, in ticks of that fighter's motion.
 *
 *   pnpm exec tsx tools/dev/netHarness.ts --clients 8 --rtt 100 --jitter 10 --seconds 30
 */
import { GameServer, serverTunables, type ServerMatch } from '../../src/net/server';
import { NetClient, netTunables } from '../../src/net/client';
import { LinkPair } from '../../src/net/link';
import { generateMap } from '../../src/world/gen/generate';
import type { GeneratedMap, ModeId } from '../../src/world/gen/types';
import { GameSim } from '../../src/game/sim';
import { netSetup } from '../../src/net/server';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { Action, bit, emptyFrame, type InputFrame } from '../../src/input/actions';
import { Rng } from '../../src/core/rng';
import { MatchPhase } from '../../src/game/match';

export interface HarnessOptions {
  clients: number;
  /** Round-trip time in ms (half each way). */
  rtt: number;
  jitter: number;
  seconds: number;
  mode: ModeId;
  seed?: number;
  /** Scripted players fire (combat knockback is the main source of corrections). */
  fire?: boolean;
}

export interface HarnessResult {
  ticks: number;
  /** Share of snapshots after which my position needed correcting (> 1 mm, under 4 m). */
  correctedShare: number;
  /** Size of those corrections (m), median and 95th percentile. */
  correctionP50: number;
  correctionP95: number;
  meanCorrection: number;
  maxCorrection: number;
  /** Lag compensation: |client drawn - server rewound| in ticks of the target's motion. */
  rewindSamples: number;
  rewindMeanTicks: number;
  rewindMaxTicks: number;
  rewindWithinOneTick: number;
  /** Same, in metres. */
  rewindMaxMetres: number;
  /** Input-to-movement delay on the client, ticks (0 = moves the same tick). */
  inputDelayTicks: number;
  starved: number;
  merged: number;
  bytesPerClientPerSecondDown: number;
  bytesPerClientPerSecondUp: number;
  serverTickMs: number;
  frags: number;
}

const maps = new Map<string, GeneratedMap>();
function cachedMap(seed: string, mode: ModeId): GeneratedMap {
  const k = `${seed}|${mode}`;
  let m = maps.get(k);
  if (!m) maps.set(k, (m = generateMap(seed, { mode })));
  return m;
}

/** Scripted player: runs, turns, strafes, jumps, dodges and fires in bursts. */
class Script {
  private turn = 0;
  private t = 0;
  private fire = false;
  constructor(
    private readonly rng: Rng,
    private readonly shoot = true,
  ) {}
  frame(f: InputFrame, prevHeld: number): void {
    Object.assign(f, emptyFrame());
    this.t -= 1 / 60;
    if (this.t <= 0) {
      this.t = this.rng.range(0.3, 1.2);
      this.turn = this.rng.range(-2.5, 2.5) / 60;
      this.fire = this.shoot && this.rng.chance(0.4);
    }
    f.moveY = 1;
    f.moveX = Math.sin(this.t * 7) * 0.6;
    f.lookYaw = this.turn;
    f.lookPitch = 0;
    let held = 0;
    if (this.rng.chance(0.03)) held |= bit(Action.Jump);
    if (this.fire) held |= bit(Action.Fire);
    if (this.rng.chance(0.004)) held |= bit(Action.Dodge);
    f.held = held;
    f.pressed = held & ~prevHeld;
    f.released = prevHeld & ~held;
    f.device = 'kbm';
    if (this.rng.chance(0.01)) f.weapon = this.rng.int(1, 6);
  }
}

const pct = (a: number[], q: number): number => {
  if (!a.length) return 0;
  const s = a.slice().sort((x, y) => x - y);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))]!;
};

export function runHarness(o: HarnessOptions): HarnessResult {
  const seed = o.seed ?? 1;
  const tun = { ...serverTunables, countdown: 0.5 };
  const server = new GameServer(tun, seed, (s, mode) => cachedMap(s, mode));
  // Force the vote to the requested mode.
  const rng = new Rng(seed, 2, 3, 4);
  const links: LinkPair[] = [];
  const clients: NetClient[] = [];
  const scripts: Script[] = [];
  const prevHeld: number[] = [];
  let now = 0;
  const time = () => now / 1000;
  for (let i = 0; i < o.clients; i++) {
    const lp = new LinkPair(o.rtt / 2, o.jitter, () => rng.next());
    links.push(lp);
    server.connect(lp.b);
    const c = new NetClient(lp.a, `P${i + 1}`, { ...netTunables }, time);
    clients.push(c);
    scripts.push(new Script(new Rng(seed + i * 7, 5, 6, 7), o.fire !== false));
    prevHeld.push(0);
    c.onWelcome = () => c.quick();
    c.onStart = (s) => {
      const map = cachedMap(s.seed, s.mode);
      const sim = new GameSim(structuredClone(map.level), structuredClone(movementTunables), config.flyer, netSetup(map, { mirror: c.localRoster() }));
      c.begin(sim);
    };
  }
  let voted = false;
  // Lag compensation probe: what each client drew for each other fighter at each seq.
  const drawn = clients.map(() => new Map<number, Float64Array>());
  let rewindN = 0;
  let rewindSum = 0;
  let rewindMax = 0;
  let rewindMaxM = 0;
  const rewindAge: number[] = [];
  let within = 0;
  let match: ServerMatch | null = null;
  let tickMsSum = 0;
  let serverTicks = 0;
  let inputDelay = 0;
  const frame = emptyFrame();
  const dt = 1 / 60;
  let ticks = 0;
  let corrections = 0;
  let reconciles = 0;
  const small: number[] = [];
  const lastSnaps = clients.map(() => 0);
  const end = (o.seconds + 20) * 1000;
  for (now = 0; now < end; now += 1000 / 60) {
    // Server.
    const room = [...server.rooms.values()][0];
    if (room && !voted && room.peers.length === o.clients) {
      // Everyone votes for an option with the requested mode (replace option 0).
      room.options[0] = { seed: room.options[0]!.seed, mode: o.mode };
      for (const c of clients) {
        c.vote(0);
        c.ready(true);
      }
      voted = true;
    }
    const t0 = performance.now();
    const before = room?.match?.sim.combat?.tick ?? 0;
    // Wrap the match's input consumption to probe lag compensation per consumed command.
    if (room?.match && room.match !== match) {
      match = room.match;
      const m = match;
      const lag = m.lag;
      const sys = m.sim.combat!;
      const orig = lag.rewind.bind(lag);
      lag.rewind = (s, shooter, nowTick) => {
        const ok = orig(s, shooter, nowTick);
        if (!ok) return ok;
        const peer = m.peers.find((p) => p.seat === shooter.id);
        if (!peer) return ok;
        const ci = m.peers.indexOf(peer);
        const rec = drawn[ci]!.get(peer.ackSeq);
        if (!rec) return ok;
        const client = clients[ci]!;
        for (const f of sys.fighters) {
          if (f === shooter || !f.alive) continue;
          const local = client.perm(f.id);
          const dx = f.s.x - rec[local * 3]!;
          const dy = f.s.y - rec[local * 3 + 1]!;
          const dz = f.s.z - rec[local * 3 + 2]!;
          const d = Math.hypot(dx, dy, dz);
          if (d > 6) continue; // respawned or teleported in between: not comparable
          // One tick of this fighter's motion (at least 1 cm so standing still counts as agreement).
          const step = Math.max(0.01, Math.hypot(f.s.vx, f.s.vy, f.s.vz) / 60);
          const ticksOff = d / step;
          rewindN++;
          rewindAge.push(nowTick - lag.viewTick[shooter.id]!);
          rewindSum += ticksOff;
          rewindMax = Math.max(rewindMax, ticksOff);
          rewindMaxM = Math.max(rewindMaxM, d);
          if (ticksOff <= 1) within++;
        }
        return ok;
      };
    }
    server.update(now);
    if (room?.match && room.match.sim.combat!.tick !== before) {
      tickMsSum += performance.now() - t0;
      serverTicks++;
    }
    for (const lp of links) lp.pump(now);
    // Clients.
    for (let i = 0; i < clients.length; i++) {
      const c = clients[i]!;
      if (c.state !== 'playing') continue;
      scripts[i]!.frame(frame, prevHeld[i]!);
      prevHeld[i] = frame.held;
      const me = c.sim.combat!.fighters[0]!;
      const bx = me.s.x;
      const bz = me.s.z;
      const live = c.sim.matchState!.phase === MatchPhase.Live && me.alive;
      c.tick(frame, dt);
      // Record what this client drew (local ids) for the command just sent.
      const fs = c.sim.combat!.fighters;
      const rec = new Float64Array(fs.length * 3);
      for (let k = 0; k < fs.length; k++) {
        rec[k * 3] = fs[k]!.s.x;
        rec[k * 3 + 1] = fs[k]!.s.y;
        rec[k * 3 + 2] = fs[k]!.s.z;
      }
      const map = drawn[i]!;
      map.set(c.lastSeq, rec);
      if (map.size > 120) map.delete(map.keys().next().value!);
      // Same-tick movement check: a live player pushing forward moved this tick.
      if (live && Math.hypot(me.s.x - bx, me.s.z - bz) < 1e-6 && me.s.grounded && !me.s.mantling) inputDelay++;
      ticks++;
      if (c.snapshotsIn !== lastSnaps[i]) {
        lastSnaps[i] = c.snapshotsIn;
        reconciles++;
        if (c.lastCorrection > 0.001 && c.lastCorrection < 4) {
          corrections++;
          small.push(c.lastCorrection);
        }
      }
    }
    if (room?.match && room.match.sim.combat!.time > o.seconds) break;
  }
  const m = match!;
  const peers = m.peers;
  const secs = m.sim.combat!.time;
  return {
    ticks,
    correctedShare: corrections / Math.max(1, reconciles),
    correctionP50: pct(small, 0.5),
    correctionP95: pct(small, 0.95),
    meanCorrection: clients.reduce((s, c) => s + c.correctionSum, 0) / Math.max(1, clients.reduce((s, c) => s + c.corrections, 0)),
    maxCorrection: Math.max(...clients.map((c) => c.correctionMax)),
    rewindSamples: rewindN,
    rewindMeanTicks: rewindSum / Math.max(1, rewindN),
    rewindMaxTicks: rewindMax,
    rewindWithinOneTick: within / Math.max(1, rewindN),
    rewindMaxMetres: rewindMaxM,
    inputDelayTicks: inputDelay / Math.max(1, ticks),
    starved: peers.reduce((s, p) => s + p.starved, 0),
    merged: peers.reduce((s, p) => s + p.merged, 0),
    bytesPerClientPerSecondDown: m.bytesSent / clients.length / Math.max(1, secs),
    bytesPerClientPerSecondUp: clients.reduce((s, c) => s + c.bytesOut, 0) / clients.length / Math.max(1, secs),
    serverTickMs: tickMsSum / Math.max(1, serverTicks),
    frags: m.sim.fighters.reduce((s, f) => s + f.frags, 0),
    rewindAgeTicks: rewindAge.length ? rewindAge.reduce((a, b) => a + b, 0) / rewindAge.length : 0,
  } as HarnessResult;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = (k: string, d: number): number => {
    const i = process.argv.indexOf(`--${k}`);
    return i >= 0 ? Number(process.argv[i + 1]) : d;
  };
  const modeAt = process.argv.indexOf('--mode');
  const r = runHarness({
    fire: !process.argv.includes('--nofire'),
    clients: arg('clients', 8),
    rtt: arg('rtt', 100),
    jitter: arg('jitter', 10),
    seconds: arg('seconds', 30),
    mode: (modeAt >= 0 ? process.argv[modeAt + 1] : 'frenzy') as ModeId,
  });
  console.log(JSON.stringify(r, null, 2));
}
