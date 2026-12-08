/**
 * Target drones: the Phase 3 stand-ins for bots, so frags, respawns, the kill feed and
 * the announcer can be exercised before the real bot brains arrive in Phase 4.
 *
 * A drone is an ordinary fighter driven by InputFrames, exactly like the player: it
 * runs the same movement controller and the same weapon code. Its brain:
 *   - roams between item and spawn nodes along the nav graph (A*, walking, stairs,
 *     drops, jump pads and teleporters; jump gaps are left to the Phase 4 bots),
 *   - when an enemy is in view, turns toward it at a limited rate with a wandering aim
 *     error, strafes, hops now and then, and fires once it has reacted and is on target.
 * Decisions run at 10 Hz, staggered per drone; steering and aim run every tick.
 * All randomness comes from a seeded stream per drone, so matches are reproducible.
 */
import { Action, bit, type InputFrame } from '../input/actions';
import type { Rng } from '../core/rng';
import type { CombatSystem } from '../game/combat/combat';
import { WeaponId } from '../game/combat/config';
import type { Fighter } from '../game/combat/types';
import { NavEdgeKind } from '../world/gen/types';
import type { NavGraph } from '../world/nav/navGraph';
import type { ZoneDef } from '../world/level';

export interface DroneTunables {
  count: number;
  /** Drones shoot back (off = moving targets only). */
  shootBack: boolean;
  /** Max turn rate, degrees per second. */
  turnRate: number;
  /** Seconds from first seeing an enemy to opening fire. */
  reaction: number;
  /** Aim error amplitude, degrees (wanders smoothly). */
  aimError: number;
  /** Fire when the aim is within this many degrees of the target. */
  fireCone: number;
  /** Ignore enemies farther than this. */
  sight: number;
}

export const droneTunables: DroneTunables = {
  count: 5,
  shootBack: true,
  turnRate: 260,
  reaction: 0.45,
  aimError: 4,
  fireCone: 7,
  sight: 55,
};

export const DRONE_NAMES = ['VEX', 'HALCYON', 'BRASS', 'KESTREL', 'TALLOW', 'QUILL', 'MERIDIAN', 'SPOOL', 'ORRERY', 'FLINT', 'CINDER'];

const DEG = Math.PI / 180;

/** Spatial hash over nav nodes for nearest-node queries (4 m buckets). */
class NodeIndex {
  private readonly buckets = new Map<number, number[]>();
  constructor(private readonly nav: NavGraph) {
    for (let v = 0; v < nav.count; v++) {
      const k = this.key(Math.floor(nav.x(v) / 4), Math.floor(nav.z(v) / 4));
      let b = this.buckets.get(k);
      if (!b) this.buckets.set(k, (b = []));
      b.push(v);
    }
  }
  private key(a: number, b: number): number {
    return (a + 32768) * 65536 + (b + 32768);
  }
  nearest(x: number, y: number, z: number): number {
    const a = Math.floor(x / 4);
    const b = Math.floor(z / 4);
    let best = -1;
    let bd = Infinity;
    for (let da = -1; da <= 1; da++) {
      for (let db = -1; db <= 1; db++) {
        const ids = this.buckets.get(this.key(a + da, b + db));
        if (!ids) continue;
        for (const v of ids) {
          const dy = this.nav.y(v) - y;
          if (dy > 1.5 || dy < -3) continue;
          const d = Math.hypot(this.nav.x(v) - x, this.nav.z(v) - z) + Math.abs(dy) * 2;
          if (d < bd) {
            bd = d;
            best = v;
          }
        }
      }
    }
    return best;
  }
}

/** Shared navigation helpers for every drone on a map. */
export class DroneNav {
  readonly index: NodeIndex;
  private readonly g: Float64Array;
  private readonly came: Int32Array;
  private readonly closed: Uint8Array;
  private readonly stamp: Uint32Array;
  private gen = 0;

  /** 1 for nodes inside a damaging zone (molten pools): pathing avoids them. */
  readonly hazard: Uint8Array;

  constructor(
    readonly nav: NavGraph,
    /** Nodes worth visiting: items and spawns (all in the main component). */
    readonly goals: number[],
    zones: ZoneDef[] = [],
  ) {
    this.index = new NodeIndex(nav);
    const n = nav.count;
    this.hazard = new Uint8Array(n);
    for (const z of zones) {
      if (!z.damagePerSecond) continue;
      for (let v = 0; v < n; v++) {
        const x = nav.x(v);
        const y = nav.y(v) + 0.1;
        const zz = nav.z(v);
        if (x >= z.min[0] - 0.5 && x <= z.max[0] + 0.5 && y >= z.min[1] && y <= z.max[1] + 0.5 && zz >= z.min[2] - 0.5 && zz <= z.max[2] + 0.5) this.hazard[v] = 1;
      }
    }
    this.g = new Float64Array(n);
    this.came = new Int32Array(n);
    this.closed = new Uint8Array(n);
    this.stamp = new Uint32Array(n);
  }

  /**
   * A* from a to b over walk, climb, drop, pad and teleport edges (gap jumps excluded).
   * Heuristic: straight-line distance / 12 m/s, admissible for the edge costs (seconds).
   * Returns node path a..b, or [] if unreachable.
   */
  path(a: number, b: number): number[] {
    const nav = this.nav;
    const gen = ++this.gen;
    const heap: number[] = [];
    const hf: number[] = [];
    const push = (v: number, f: number): void => {
      heap.push(v);
      hf.push(f);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (hf[p]! <= hf[i]!) break;
        [heap[p], heap[i]] = [heap[i]!, heap[p]!];
        [hf[p], hf[i]] = [hf[i]!, hf[p]!];
        i = p;
      }
    };
    const pop = (): number => {
      const top = heap[0]!;
      const lv = heap.pop()!;
      const lf = hf.pop()!;
      if (heap.length) {
        heap[0] = lv;
        hf[0] = lf;
        let i = 0;
        for (;;) {
          const l = i * 2 + 1;
          const r = l + 1;
          let m = i;
          if (l < heap.length && hf[l]! < hf[m]!) m = l;
          if (r < heap.length && hf[r]! < hf[m]!) m = r;
          if (m === i) break;
          [heap[m], heap[i]] = [heap[i]!, heap[m]!];
          [hf[m], hf[i]] = [hf[i]!, hf[m]!];
          i = m;
        }
      }
      return top;
    };
    const bx = nav.x(b);
    const by = nav.y(b);
    const bz = nav.z(b);
    const h = (v: number): number => Math.hypot(nav.x(v) - bx, nav.y(v) - by, nav.z(v) - bz) / 12;
    this.stamp[a] = gen;
    this.g[a] = 0;
    this.came[a] = -1;
    this.closed[a] = 0;
    push(a, h(a));
    let expanded = 0;
    while (heap.length && expanded < 20000) {
      const v = pop();
      if (this.closed[v] && this.stamp[v] === gen) continue;
      this.closed[v] = 1;
      expanded++;
      if (v === b) break;
      const outs = nav.out[v]!;
      for (const e of outs) {
        if (nav.edges[e * 3 + 2] === NavEdgeKind.Gap) continue;
        const w = nav.edges[e * 3 + 1]!;
        const ng = this.g[v]! + nav.cost[e]! + (this.hazard[w] ? 30 : 0);
        if (this.stamp[w] !== gen) {
          this.stamp[w] = gen;
          this.g[w] = Infinity;
          this.closed[w] = 0;
        }
        if (ng < this.g[w]!) {
          this.g[w] = ng;
          this.came[w] = v;
          push(w, ng + h(w));
        }
      }
    }
    if (this.stamp[b] !== gen || this.g[b] === Infinity) return [];
    const out: number[] = [];
    for (let v = b; v !== -1; v = this.came[v]!) out.push(v);
    return out.reverse();
  }
}

/** One drone's brain. */
export class DroneBrain {
  private path: number[] = [];
  private pi = 0;
  private stuckT = 0;
  private lastProgress = Infinity;
  private target = -1;
  private seenT = 0;
  private strafe = 1;
  private strafeT = 0;
  private errYaw = 0;
  private errPitch = 0;
  private errVy = 0;
  private errVp = 0;
  private wantJump = false;
  private wantDodge = false;
  private released = false;
  /** Fixed sight point for drones on maps without a nav graph (Movement Lab). */
  private home: { x: number; z: number } | null = null;

  constructor(
    readonly f: Fighter,
    private readonly rng: Rng,
    private readonly nav: DroneNav | null,
    public t: DroneTunables,
  ) {}

  /** Fill this tick's InputFrame for the drone. */
  think(sys: CombatSystem, out: InputFrame, dt: number): void {
    const f = this.f;
    const s = f.s;
    out.moveX = out.moveY = out.lookYaw = out.lookPitch = 0;
    out.held = out.pressed = out.released = 0;
    out.dodgeX = out.dodgeY = 0;
    out.weapon = 0;
    out.device = 'kbm';
    if (!f.alive) {
      this.path = [];
      this.target = -1;
      return;
    }
    const decide = (sys.tick + f.id * 2) % 6 === 0;
    if (decide) this.decide(sys);

    // ---- Movement: follow the path, strafe when engaged ----
    let wx = 0;
    let wz = 0;
    const nav = this.nav;
    if (nav && this.pi < this.path.length) {
      const n = this.path[this.pi]!;
      const dx = nav.nav.x(n) - s.x;
      const dz = nav.nav.z(n) - s.z;
      const dh = Math.hypot(dx, dz);
      if (dh < 0.9 && Math.abs(nav.nav.y(n) - s.y) < 2.5) {
        this.pi++;
        this.lastProgress = Infinity;
        this.stuckT = 0;
      } else {
        wx = dx / dh;
        wz = dz / dh;
        if (dh < this.lastProgress - 0.05) {
          this.lastProgress = dh;
          this.stuckT = 0;
        } else this.stuckT += dt;
      }
      if (this.stuckT > 0.8 && s.grounded) this.wantJump = true;
      if (this.stuckT > 2.5) this.path = [];
    } else if (!nav && this.home) {
      // No nav (Movement Lab): pace around home.
      const dx = this.home.x - s.x;
      const dz = this.home.z - s.z;
      const d = Math.hypot(dx, dz);
      if (d > 4) {
        wx = dx / d;
        wz = dz / d;
      }
    }
    // Air recovery: falling with no floor below -> steer back to the last floor and
    // spend any air jump. (Knockback and odd landings otherwise drop drones in the void.)
    if (s.grounded) {
      this.lastGroundX = s.x;
      this.lastGroundZ = s.z;
    } else if (s.vy < 0 && !this.floorBelow(sys, s.x, s.y, s.z)) {
      const dx = this.lastGroundX - s.x;
      const dz = this.lastGroundZ - s.z;
      const d = Math.hypot(dx, dz) || 1;
      wx = dx / d;
      wz = dz / d;
      if (!s.doubleJumpUsed) this.wantJump = true;
      this.path = [];
    }
    const pathX = wx;
    const pathZ = wz;
    const tgt = this.target >= 0 ? sys.fighters[this.target]! : null;
    if (tgt) {
      // Lateral strafe around the target.
      const dx = tgt.s.x - s.x;
      const dz = tgt.s.z - s.z;
      const d = Math.hypot(dx, dz) || 1;
      const sx = (-dz / d) * this.strafe;
      const sz = (dx / d) * this.strafe;
      wx = wx * 0.6 + sx;
      wz = wz * 0.6 + sz;
      if (!nav) {
        wx = sx;
        wz = sz;
      }
    }
    // Ledge sense: never step toward a drop with no floor within 6 m (the void, a pit).
    // The strafe flips; if the path itself leads there, trust the path (it is validated).
    if (wx !== 0 || wz !== 0) {
      const l = Math.hypot(wx, wz);
      const look = 1.6 + Math.hypot(s.vx, s.vz) * 0.3;
      if (!this.floorAhead(sys, s.x + (wx / l) * look, s.y, s.z + (wz / l) * look)) {
        this.strafe = -this.strafe;
        this.strafeT = 0.8;
        if (tgt) {
          wx = pathX;
          wz = pathZ;
        }
      }
    }
    // World wish direction -> move axes relative to yaw (forward = (-sin, -cos)).
    const wl = Math.hypot(wx, wz);
    if (wl > 1e-6) {
      wx /= wl;
      wz /= wl;
      const fx = -Math.sin(s.yaw);
      const fz = -Math.cos(s.yaw);
      const rx = Math.cos(s.yaw);
      const rz = -Math.sin(s.yaw);
      out.moveY = wx * fx + wz * fz;
      out.moveX = wx * rx + wz * rz;
    }
    if (this.wantJump) {
      out.pressed |= bit(Action.Jump);
      out.held |= bit(Action.Jump);
      this.wantJump = false;
    }
    if (this.wantDodge) {
      out.pressed |= bit(Action.Dodge);
      this.wantDodge = false;
    }

    // ---- Aim: turn toward the target (plus wandering error) or along the path ----
    let wantYaw = s.yaw;
    let wantPitch = 0;
    if (tgt) {
      const ex = s.x;
      const ey = s.y + s.height - 0.18;
      const ez = s.z;
      const cx = tgt.s.x - ex;
      const cy = tgt.s.y + tgt.s.height * 0.55 - ey;
      const cz = tgt.s.z - ez;
      wantYaw = Math.atan2(-cx, -cz) + this.errYaw;
      wantPitch = Math.atan2(cy, Math.hypot(cx, cz)) + this.errPitch;
    } else if (wl > 1e-6) {
      wantYaw = Math.atan2(-wx, -wz);
    }
    // Smooth error wander (a damped random walk driven at decision time).
    this.errYaw += this.errVy * dt;
    this.errPitch += this.errVp * dt;
    this.errYaw *= 1 - Math.min(1, 1.5 * dt);
    this.errPitch *= 1 - Math.min(1, 1.5 * dt);
    let dy = wantYaw - s.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const dp = wantPitch - s.pitch;
    const maxTurn = this.t.turnRate * DEG * dt;
    out.lookYaw = Math.max(-maxTurn, Math.min(maxTurn, dy));
    out.lookPitch = Math.max(-maxTurn, Math.min(maxTurn, dp));

    // ---- Fire ----
    if (!tgt || !this.t.shootBack) {
      this.released = false;
      return;
    }
    const onTarget = Math.abs(dy) < this.t.fireCone * DEG && Math.abs(dp) < this.t.fireCone * DEG * 1.5;
    if (this.seenT < this.t.reaction || !onTarget) {
      if (f.charge >= 0) out.released |= bit(Action.Fire); // let a charge go
      return;
    }
    const w = f.weapon;
    const charge = w === WeaponId.PrismRail || w === WeaponId.Gauntlet;
    if (charge) {
      const full = w === WeaponId.PrismRail ? sys.t.rail.chargeTime : sys.t.gauntlet.chargeTime;
      if (f.charge >= full - 1e-6 || (w === WeaponId.Gauntlet && f.charge >= 0 && this.close(tgt))) {
        out.released |= bit(Action.Fire);
        this.released = true;
        return;
      }
      if (w === WeaponId.Gauntlet && !this.close(tgt, 4)) return;
      out.held |= bit(Action.Fire);
      if (f.charge < 0) out.pressed |= bit(Action.Fire);
      return;
    }
    if (w === WeaponId.Doorbreaker && !this.close(tgt, 18)) return;
    out.held |= bit(Action.Fire);
    if (!this.released) out.pressed |= bit(Action.Fire);
    this.released = true;
  }

  private lastGroundX = 0;
  private lastGroundZ = 0;

  private floorBelow(sys: CombatSystem, x: number, y: number, z: number): boolean {
    return sys.traceWorld(x, y + 0.2, z, 0, -1, 0, 14) < 14;
  }

  private floorAhead(sys: CombatSystem, x: number, y: number, z: number): boolean {
    return sys.traceWorld(x, y + 1, z, 0, -1, 0, 7) < 7;
  }

  private close(o: Fighter, d = 2.2): boolean {
    return Math.hypot(o.s.x - this.f.s.x, o.s.y - this.f.s.y, o.s.z - this.f.s.z) < d;
  }

  /** 10 Hz decisions: target selection, path goals, strafe and hop choices, aim error. */
  private decide(sys: CombatSystem): void {
    const f = this.f;
    const s = f.s;
    const rng = this.rng;
    if (!this.home) this.home = { x: s.x, z: s.z };

    // Target: nearest visible enemy within sight.
    let best = -1;
    let bd = this.t.sight;
    const ey = s.y + s.height - 0.18;
    for (const o of sys.fighters) {
      if (!o.alive || !sys.enemies(f, o)) continue;
      const d = Math.hypot(o.s.x - s.x, o.s.y - s.y, o.s.z - s.z);
      const range = o.cloak > 0 ? Math.min(bd, 6) : bd;
      if (d >= range) continue;
      if (!sys.world.lineOfSight(s.x, ey, s.z, o.s.x, o.s.y + o.s.height * 0.6, o.s.z, sys.hit)) continue;
      best = o.id;
      bd = d;
    }
    if (best !== this.target) this.seenT = 0;
    else this.seenT += 0.1;
    this.target = best;

    // Strafe flips and the odd hop or dodge while fighting.
    this.strafeT -= 0.1;
    if (this.strafeT <= 0) {
      this.strafe = rng.chance(0.5) ? 1 : -1;
      this.strafeT = rng.range(0.5, 1.4);
    }
    if (best >= 0 && s.grounded) {
      // Only hop or dodge with floor all around (no jumping off ledges mid-fight).
      const safe = this.floorAhead(sys, s.x + 3, s.y, s.z) && this.floorAhead(sys, s.x - 3, s.y, s.z) && this.floorAhead(sys, s.x, s.y, s.z + 3) && this.floorAhead(sys, s.x, s.y, s.z - 3);
      if (safe && rng.chance(0.06)) this.wantJump = true;
      else if (safe && rng.chance(0.03)) this.wantDodge = true;
    }
    // Aim error: kick the drift velocity.
    const e = this.t.aimError * DEG;
    this.errVy = rng.range(-e, e) * 3;
    this.errVp = rng.range(-e, e) * 1.5;

    // Path: pick a new goal when idle.
    const nav = this.nav;
    if (!nav) return;
    if (this.pi >= this.path.length) {
      const from = nav.index.nearest(s.x, s.y, s.z);
      if (from < 0) return;
      for (let tries = 0; tries < 4; tries++) {
        const goal = nav.goals[rng.int(0, nav.goals.length - 1)]!;
        if (goal === from) continue;
        const p = nav.path(from, goal);
        if (p.length > 1) {
          this.path = p;
          this.pi = 1;
          this.lastProgress = Infinity;
          this.stuckT = 0;
          break;
        }
      }
    }
  }
}
