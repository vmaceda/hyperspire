/**
 * Objective modes (Phase 7): Core Heist and King of the Spire. Deterministic sim code,
 * stepped by the Match after combat, so it runs the same offline, in tests and on the
 * authoritative server.
 *
 * Core Heist (two teams): each team's energy core sits at its base, the medoid of that
 * team's spawn points (the spawn with the least total path-free distance to the others,
 * so the core is always on reachable floor). Touch the enemy core to take it; it rides
 * above the carrier. Bring it to your own base while your core is home to capture.
 *   - The carrier dies or teleports: the core drops where they were.
 *   - A dropped core returns home when a defender touches it, after `returnTime`
 *     seconds, or at once if it fell below the kill plane or into lava.
 *   - First to `captureLimit` captures, else the leader at the time limit.
 *
 * King of the Spire (free-for-all): the hill is a ring on one of the arena's highest
 * floors. A fighter alone on the hill scores one point per second; two or more
 * contest it and nobody scores. The hill moves to the next site every `moveEvery`
 * seconds and whenever Live Remix rebuilds the arena, so the roof keeps changing.
 * Sites: nav nodes reachable from the first spawn, highest first, at least
 * `minSpacing` metres apart horizontally, up to `sites` of them.
 */
import type { CombatSystem } from './combat/combat';
import { CombatEventType as E, type Fighter } from './combat/types';
import type { NavGraph } from '../world/nav/navGraph';
import { dijkstra } from '../world/nav/navGraph';
import type { SpawnDef } from '../world/gen/types';
import type { ModeId } from '../world/gen/types';
import type { Rng } from '../core/rng';

export interface ObjectiveTunables {
  heist: {
    captureLimit: number;
    /** Seconds. */
    timeLimit: number;
    /** Distance from a fighter's chest to the core that counts as a touch (m). */
    touchRadius: number;
    /** Carrier within this of their own base (with their core home) captures (m). */
    captureRadius: number;
    /** A dropped core goes home on its own after this (s). */
    returnTime: number;
  };
  koth: {
    /** Points (seconds held alone) to win. */
    scoreLimit: number;
    timeLimit: number;
    /** Hill ring radius (m) and how far above the floor it reaches (m). */
    radius: number;
    height: number;
    /** Seconds between hill moves. */
    moveEvery: number;
    /** Hill sites to pick. */
    sites: number;
    /** Minimum horizontal distance between sites (m). */
    minSpacing: number;
  };
}

export const objectiveTunables: ObjectiveTunables = {
  heist: { captureLimit: 3, timeLimit: 600, touchRadius: 1.8, captureRadius: 2.6, returnTime: 20 },
  koth: { scoreLimit: 90, timeLimit: 600, radius: 4.5, height: 3, moveEvery: 60, sites: 4, minSpacing: 18 },
};

/** Objective event codes (CombatEventType.Objective value). */
export const ObjEvent = {
  /** a took team b's core. */
  Taken: 0,
  /** a dropped team b's core at x,y,z. */
  Dropped: 1,
  /** a (or -1: timer, fall) returned team b's core. */
  Returned: 2,
  /** a captured team b's core; weapon = capturing team. */
  Captured: 3,
  /** The hill moved to x,y,z (weapon = site index). */
  HillMoved: 10,
  /** a holds the hill alone (-1: nobody). */
  HillHolder: 11,
  /** The hill is contested. */
  HillContested: 12,
} as const;

export const CoreState = { Home: 0, Carried: 1, Dropped: 2 } as const;

export interface Core {
  team: number;
  homeX: number;
  homeY: number;
  homeZ: number;
  x: number;
  y: number;
  z: number;
  state: number;
  /** Fighter id carrying it, or -1. */
  carrier: number;
  /** Seconds since it was dropped. */
  dropT: number;
}

/** What a bot should do for the objective: a nav node and how much it wants it. */
export interface ModeGoal {
  node: number;
  score: number;
}

export class Objectives {
  readonly cores: Core[] = [];
  /** King of the Spire hill sites (x, y, z) and the active one. */
  readonly sites: [number, number, number][] = [];
  hill = -1;
  hillX = 0;
  hillY = 0;
  hillZ = 0;
  /** Fighter alone on the hill (-1 nobody, -2 contested). */
  holder = -1;
  /** Seconds until the hill moves. */
  moveT = 0;
  /** King of the Spire points per fighter id (seconds held). */
  readonly points: Float64Array;
  /** Winner once decided: team (heist) or fighter id (koth); -1 none. */
  winner = -1;
  over = false;

  constructor(
    readonly mode: ModeId,
    public t: ObjectiveTunables,
    sys: CombatSystem,
    spawns: SpawnDef[],
    nav: NavGraph | null,
    private readonly rng: Rng,
    private readonly teamScores: number[],
  ) {
    this.points = new Float64Array(64);
    if (mode === 'heist') {
      for (let team = 0; team < 2; team++) {
        const own = spawns.filter((s) => s.team === team);
        const list = own.length ? own : spawns;
        // Medoid: the spawn with the least summed distance to its team's other spawns.
        let best = list[0]!;
        let bestD = Infinity;
        for (const a of list) {
          let d = 0;
          for (const b of list) d += Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]);
          if (d < bestD) {
            bestD = d;
            best = a;
          }
        }
        const [x, y, z] = best.pos;
        this.cores.push({ team, homeX: x, homeY: y, homeZ: z, x, y, z, state: CoreState.Home, carrier: -1, dropT: 0 });
      }
    } else if (mode === 'koth') {
      this.pickSites(nav, spawns, sys);
      this.moveHill(sys, 0);
    }
  }

  private pickSites(nav: NavGraph | null, spawns: SpawnDef[], sys: CombatSystem): void {
    const k = this.t.koth;
    const cand: number[] = [];
    if (nav && spawns.length) {
      const d = dijkstra(nav, [spawns[0]!.node]);
      for (let v = 0; v < nav.count; v++) if (d[v]! < Infinity && nav.y(v) > sys.hazardY + 1) cand.push(v);
      // Highest first; ties by index so every machine agrees.
      cand.sort((a, b) => nav.y(b) - nav.y(a) || a - b);
      for (const v of cand) {
        if (this.sites.length >= k.sites) break;
        const x = nav.x(v);
        const z = nav.z(v);
        if (this.sites.some((s) => Math.hypot(s[0] - x, s[2] - z) < k.minSpacing)) continue;
        this.sites.push([x, nav.y(v), z]);
      }
    }
    // No nav (tests on hand-built levels): the spawns stand in.
    if (!this.sites.length) for (const s of spawns.slice(0, k.sites)) this.sites.push([s.pos[0], s.pos[1], s.pos[2]]);
  }

  /** Move the hill: to `to`, or (to = -1) a different site picked by the seeded RNG. */
  moveHill(sys: CombatSystem, to = -1): void {
    if (!this.sites.length) return;
    let next = to;
    if (next < 0) {
      next = this.sites.length > 1 ? (this.hill + 1 + this.rng.int(0, this.sites.length - 2)) % this.sites.length : 0;
    }
    this.hill = next;
    const s = this.sites[next]!;
    this.hillX = s[0];
    this.hillY = s[1];
    this.hillZ = s[2];
    this.moveT = this.t.koth.moveEvery;
    this.holder = -1;
    sys.emit(E.Objective, -1, -1, next, ObjEvent.HillMoved, 0, s[0], s[1], s[2]);
  }

  /** Live Remix rebuilt the arena: the hill moves with it. */
  onRemix(sys: CombatSystem): void {
    if (this.mode === 'koth') this.moveHill(sys);
  }

  /** Which core (team) this fighter carries, or -1. */
  carrying(f: Fighter): number {
    for (const c of this.cores) if (c.carrier === f.id) return c.team;
    return -1;
  }

  step(sys: CombatSystem, dt: number): void {
    if (this.over) return;
    if (this.mode === 'heist') this.stepHeist(sys, dt);
    else if (this.mode === 'koth') this.stepKoth(sys, dt);
  }

  private stepHeist(sys: CombatSystem, dt: number): void {
    const h = this.t.heist;
    const r2 = h.touchRadius * h.touchRadius;
    for (const c of this.cores) {
      if (c.state === CoreState.Carried) {
        const f = sys.fighters[c.carrier]!;
        // Teleporting (pads, Blink Disc) drops the core where the carrier left from.
        if (!f.alive || f.s.teleported) {
          const from = f.s.teleported ? f.prev : f.s;
          this.drop(sys, c, f.id, from.x, from.y, from.z);
          continue;
        }
        c.x = f.s.x;
        c.y = f.s.y + f.s.height + 0.4;
        c.z = f.s.z;
        // Capture: at their own base while their own core is home.
        const home = this.cores[1 - c.team]!;
        if (home.state === CoreState.Home && Math.hypot(f.s.x - home.homeX, f.s.y - home.homeY, f.s.z - home.homeZ) < h.captureRadius) {
          this.teamScores[f.team] = (this.teamScores[f.team] ?? 0) + 1;
          sys.emit(E.Objective, f.id, c.team, f.team, ObjEvent.Captured, 0, c.homeX, c.homeY, c.homeZ);
          this.goHome(c);
          if (this.teamScores[f.team]! >= h.captureLimit) this.finish(f.team);
        }
        continue;
      }
      if (c.state === CoreState.Dropped) {
        c.dropT += dt;
        if (c.dropT >= h.returnTime) {
          this.goHome(c);
          sys.emit(E.Objective, -1, c.team, 0, ObjEvent.Returned, 0, c.x, c.y, c.z);
          continue;
        }
      }
      // Touches: the nearest fighter by id order wins ties (deterministic).
      for (const f of sys.fighters) {
        if (!f.alive || f.team < 0 || this.carrying(f) >= 0) continue;
        const dx = f.s.x - c.x;
        const dy = f.s.y + 0.9 - (c.y + 0.8);
        const dz = f.s.z - c.z;
        if (dx * dx + dy * dy + dz * dz > r2) continue;
        if (f.team !== c.team) {
          c.state = CoreState.Carried;
          c.carrier = f.id;
          sys.emit(E.Objective, f.id, c.team, f.team, ObjEvent.Taken, 0, c.x, c.y, c.z);
          break;
        }
        if (c.state === CoreState.Dropped) {
          sys.emit(E.Objective, f.id, c.team, f.team, ObjEvent.Returned, 0, c.x, c.y, c.z);
          this.goHome(c);
          break;
        }
      }
    }
  }

  private drop(sys: CombatSystem, c: Core, by: number, x: number, y: number, z: number): void {
    c.carrier = -1;
    if (y < sys.level.killY + 2 || y < sys.hazardY + 0.2) {
      this.goHome(c);
      sys.emit(E.Objective, -1, c.team, 0, ObjEvent.Returned, 0, x, y, z);
      return;
    }
    c.state = CoreState.Dropped;
    c.dropT = 0;
    c.x = x;
    c.y = y;
    c.z = z;
    sys.emit(E.Objective, by, c.team, 0, ObjEvent.Dropped, 0, x, y, z);
  }

  private goHome(c: Core): void {
    c.state = CoreState.Home;
    c.carrier = -1;
    c.dropT = 0;
    c.x = c.homeX;
    c.y = c.homeY;
    c.z = c.homeZ;
  }

  /** Is this fighter standing on the hill? */
  onHill(f: Fighter): boolean {
    if (!f.alive || this.hill < 0) return false;
    const k = this.t.koth;
    const dy = f.s.y - this.hillY;
    return dy > -1 && dy < k.height && Math.hypot(f.s.x - this.hillX, f.s.z - this.hillZ) < k.radius;
  }

  private stepKoth(sys: CombatSystem, dt: number): void {
    const k = this.t.koth;
    this.moveT -= dt;
    if (this.moveT <= 0) this.moveHill(sys);
    let holder = -1;
    for (const f of sys.fighters) {
      if (!this.onHill(f)) continue;
      holder = holder === -1 ? f.id : -2;
    }
    if (holder !== this.holder) {
      this.holder = holder;
      if (holder === -2) sys.emit(E.Objective, -1, -1, 0, ObjEvent.HillContested, 0, this.hillX, this.hillY, this.hillZ);
      else sys.emit(E.Objective, holder, -1, 0, ObjEvent.HillHolder, 0, this.hillX, this.hillY, this.hillZ);
    }
    if (holder >= 0) {
      this.points[holder]! += dt;
      if (this.points[holder]! >= k.scoreLimit) this.finish(holder);
    }
  }

  private finish(winner: number): void {
    this.winner = winner;
    this.over = true;
  }

  /** Leader at the time limit: team (heist) or fighter (koth); -1 on a tie. */
  leader(sys: CombatSystem): number {
    if (this.mode === 'heist') {
      const [a, b] = this.teamScores;
      return a! > b! ? 0 : b! > a! ? 1 : -1;
    }
    let best = -1;
    let bp = -1;
    let tie = false;
    for (const f of sys.fighters) {
      const p = Math.floor(this.points[f.id]!);
      if (p > bp) {
        bp = p;
        best = f.id;
        tie = false;
      } else if (p === bp) tie = true;
    }
    return tie ? -1 : best;
  }

  /**
   * A bot's objective goal. Core Heist splits each team by id parity: odd ids attack
   * the enemy core, even ids defend home unless their core is out. Scores are on the
   * bot brain's utility scale (items about 0.3 to 1, attack about 0.2 to 0.9).
   */
  botGoal(sys: CombatSystem, f: Fighter, nearest: (x: number, y: number, z: number) => number, out: ModeGoal): void {
    out.node = -1;
    out.score = 0;
    if (this.mode === 'koth') {
      if (this.hill < 0) return;
      out.node = nearest(this.hillX, this.hillY, this.hillZ);
      // Holding it matters more than starting a fight; a hurt bot still heals first.
      out.score = this.onHill(f) ? 1.1 : 0.85;
      return;
    }
    if (this.mode !== 'heist' || f.team < 0) return;
    const mine = this.cores[f.team]!;
    const theirs = this.cores[1 - f.team]!;
    if (theirs.carrier === f.id) {
      out.node = nearest(mine.homeX, mine.homeY, mine.homeZ);
      out.score = 3;
      return;
    }
    if (mine.state === CoreState.Dropped) {
      out.node = nearest(mine.x, mine.y, mine.z);
      out.score = 1.3;
      return;
    }
    if (mine.state === CoreState.Carried) {
      const thief = sys.fighters[mine.carrier]!;
      out.node = nearest(thief.s.x, thief.s.y, thief.s.z);
      out.score = 1.2;
      return;
    }
    const attacker = f.id % 2 === 1;
    if (theirs.state === CoreState.Carried) {
      // Escort the teammate carrying it.
      const c = sys.fighters[theirs.carrier]!;
      out.node = nearest(c.s.x, c.s.y, c.s.z);
      out.score = 0.6;
      return;
    }
    if (attacker) {
      out.node = nearest(theirs.x, theirs.y, theirs.z);
      out.score = 0.9;
    } else {
      const d = Math.hypot(f.s.x - mine.homeX, f.s.z - mine.homeZ);
      out.node = nearest(mine.homeX, mine.homeY, mine.homeZ);
      out.score = d > 12 ? 0.55 : 0.25;
    }
  }
}
