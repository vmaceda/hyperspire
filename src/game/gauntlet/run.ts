/**
 * Gauntlet Run (Phase 5): the flagship run-and-gun mode on a generated linear course.
 *
 * Course: the generator's spine of spaces (spine 0 .. N-1, the last a pit hub where the
 * boss waits). Every spine space j >= 1 has a seal on each doorway into it (a full-cell
 * block in the connector cell next to the room), so the course opens one room at a
 * time: clearing segment j drops the seals of space j + 1. Side rooms loop from j to
 * j + 2 and are sealed at the far end like any other doorway.
 *
 * Segment flow: entering space j starts its encounter (the entry point becomes the
 * checkpoint); the director sends its waves; when the last enemy of the last wave dies
 * the segment is cleared: +clearBonus, a permanent Overclock mod (stacking, every
 * weapon) and the next room opens.
 *
 * Encounter director: wave budget = (base + perSegment * j) * I, spent on enemies by
 * cost with weights from the room's type. I (intensity, clamped 0.6..1.4) starts at 1
 * and reacts to the player: low health -0.25, each death in the last 60 s -0.15,
 * ahead of par pace +0.2, far behind -0.1. The next wave comes when at most
 * `nextWaveAt` enemies are left, or after `waveTimeout` seconds. At most `maxAlive`
 * enemies live at once (pool slots are re-used).
 *
 * Style meter (0..100) multiplies score by 1 + style / 25 (x1 to x5):
 *   frag +6, air frag +10 more, each extra multi-kill frag +8, moving faster than
 *   7 m/s +5/s, standing still (< 1.5 m/s) -10/s, otherwise -2/s, damage taken -0.2
 *   per point, death -30.
 * Score: enemy value x multiplier, +clearBonus per segment, -deathPenalty per death,
 * and at the end (par - time) x parBonus if under par.
 *
 * Par: for each segment, path distance between room centres / parSpeed plus
 * parPerWave per wave, plus parBoss for the boss.
 *
 * The Foreman's Construct: an anchored, building-sized enemy over the finale pit. It
 * charges a Prism Rail (the sniper brain), fires homing rocket salvos every
 * `bossRocketEvery` s, and calls in drones. At 2/3 and 1/3 health it rebuilds the arena
 * around itself: a ring of risers in the boss room changes state (a small LiveRemix).
 *
 * Never stranded (the run must always be finishable):
 *   - enemies spawn only on course nodes: nodes reachable from the start and back
 *     (`reach`), seals ignored;
 *   - an enemy out of the hero's sight for `relocateAfter` s redeploys to a course node
 *     the hero can see (10-30 m away); if none fits it burns out after twice that;
 *   - an enemy that takes no damage for 2 x `relocateAfter` s redeploys too, and burns
 *     out after two fruitless redeploys (seen but unhittable);
 *   - the checkpoint is a course node inside the room (never mid-air over a pit);
 *   - grounded off the course (a pocket with no way back) for 4 s: back to the
 *     checkpoint;
 *   - if a later room's seal sits on the route to the next room, it opens too.
 * The runner bot (tests and the bench) follows `objective()`: a course node with sight
 * of the nearest enemy, else the next room.
 */
import * as THREE from 'three';
import type { Rng } from '../../core/rng';
import type { InputFrame } from '../../input/actions';
import type { BotNav } from '../../ai/botNav';
import type { CollisionWorld, Mover } from '../../world/collision';
import { RemixKind, type LevelDef, type RemixElement } from '../../world/level';
import { CELL, STOREY, type PathCell, type SpaceNode, type SpawnDef } from '../../world/gen/types';
import type { CombatSystem } from '../combat/combat';
import { MOD_COUNT, WeaponId } from '../combat/config';
import { CombatEventType as E, EventFlag, ProjKind, type Fighter } from '../combat/types';
import { makePlayerState } from '../movement/player';
import type { MovementTunables } from '../movement/tunables';
import { LiveRemix } from '../remix';
import { ENEMIES, EnemyBrain, EnemyKind, makeEnemy } from './enemies';

export const GauntletEvent = {
  SegmentStart: 0,
  SegmentClear: 1,
  StalkerTell: 2,
  Blink: 3,
  MineArmed: 4,
  MineBoom: 5,
  BossPhase: 6,
  Victory: 7,
  Wave: 8,
  BossStart: 9,
} as const;

export interface GauntletTunables {
  pool: number;
  maxAlive: number;
  base: number;
  perSegment: number;
  waves: number;
  wavesLate: number;
  nextWaveAt: number;
  waveTimeout: number;
  spawnMinDist: number;
  clearBonus: number;
  deathPenalty: number;
  parSpeed: number;
  parPerWave: number;
  parBoss: number;
  parBonus: number;
  mineRadius: number;
  mineDamage: number;
  mineTrigger: number;
  mineChain: number;
  bossRocketEvery: number;
  bossRocketDamage: number;
  bossDronesEvery: number;
  /** Seconds an enemy may stay out of the hero's sight before it redeploys into view (no hidden stalemates). */
  relocateAfter: number;
  /** Health per second the hero regains while no enemy is alive (up to 100). */
  calmRegen: number;
}

export const gauntletTunables: GauntletTunables = {
  pool: 18,
  maxAlive: 14,
  base: 3,
  perSegment: 1,
  waves: 2,
  wavesLate: 3,
  nextWaveAt: 1,
  waveTimeout: 28,
  spawnMinDist: 10,
  clearBonus: 500,
  deathPenalty: 250,
  parSpeed: 6,
  parPerWave: 22,
  parBoss: 80,
  parBonus: 20,
  mineRadius: 3.5,
  mineDamage: 45,
  mineTrigger: 2.2,
  mineChain: 4.5,
  bossRocketEvery: 6,
  bossRocketDamage: 14,
  bossDronesEvery: 16,
  relocateAfter: 15,
  calmRegen: 10,
};

export interface GauntletSetup {
  spaces: SpaceNode[];
  connectors: { kind: string; cells: PathCell[] }[];
  /** Space id per nav node. */
  nodeSpace: number[];
}

interface Segment {
  space: SpaceNode;
  floorY: number;
  cx: number;
  cz: number;
  /** Seal movers on this room's doorways (open once the previous segment is cleared). */
  seals: Mover[];
  sealEdges: number[];
  wave: number;
  waves: number;
  started: boolean;
  cleared: boolean;
  waveT: number;
}

interface Mine {
  active: boolean;
  x: number;
  y: number;
  z: number;
  armT: number;
  owner: number;
  /** Set to a detonator id to blow next tick (chains, beams). */
  boom: number;
}

const RAD = 0.45;

export class GauntletRun {
  readonly t: GauntletTunables;
  readonly segments: Segment[] = [];
  /** Index of the segment the player is in (its encounter may be running). */
  current = 0;
  /** Highest segment whose seals are open. */
  unlocked = 0;
  time = 0;
  par = 0;
  style = 0;
  score = 0;
  kills = 0;
  deaths = 0;
  done = false;
  /** Set when the debug skip was used: the run is not recorded on the leaderboard. */
  assisted = false;
  /** Boss fighter (null until the finale). */
  boss: Fighter | null = null;
  bossPhase = 0;
  intensity = 1;
  readonly enemies: Fighter[] = [];
  private readonly brains: EnemyBrain[] = [];
  readonly mines: Mine[] = [];
  private checkpoint: SpawnDef;
  private readonly deathTimes: number[] = [];
  private bossRocketT = 0;
  private bossDroneT = 0;
  private bossRemix: LiveRemix | null = null;
  /** Nav edges blocked by closed seals (for the runner bot). */
  readonly blocked: Uint8Array;
  navVersion = 0;
  /** Contestant fighter (the player, or the runner bot in tests and benches). */
  readonly hero: Fighter;

  constructor(
    private readonly sys: CombatSystem,
    private readonly world: CollisionWorld,
    private readonly level: LevelDef,
    private readonly setup: GauntletSetup,
    private readonly nav: BotNav | null,
    private readonly rng: Rng,
    mt: MovementTunables,
    t: GauntletTunables = gauntletTunables,
  ) {
    this.t = t;
    this.hero = sys.fighters[0]!;
    this.hero.team = 0;
    const spine = setup.spaces.filter((s) => s.spine >= 0).sort((a, b) => a.spine - b.spine);
    for (const sp of spine) {
      this.segments.push({
        space: sp,
        floorY: sp.level * STOREY,
        cx: (sp.x0 + sp.w / 2) * CELL,
        cz: (sp.z0 + sp.d / 2) * CELL,
        seals: [],
        sealEdges: [],
        wave: 0,
        waves: sp.spine < 2 ? t.waves : t.wavesLate,
        started: false,
        cleared: false,
        waveT: 0,
      });
    }
    this.blocked = new Uint8Array(nav ? nav.nav.cost.length : 0);
    this.buildSeals();
    this.checkpoint = { pos: [this.hero.s.x, this.hero.s.y, this.hero.s.z], yaw: this.hero.s.yaw, node: -1, team: 0 };
    sys.spawnFor = (f) => (f === this.hero ? this.checkpoint : null);
    // Enemy pool: dead, parked fighters re-used by the director.
    for (let i = 0; i < t.pool; i++) {
      const f = sys.addFighter('enemy', 1, true, makePlayerState(level, mt));
      f.alive = false;
      f.noRespawn = true;
      f.enemy = EnemyKind.Drone;
      f.s.y = -1000;
      this.enemies.push(f);
      this.brains.push(new EnemyBrain(f, rng, nav));
    }
    for (let i = 0; i < 24; i++) this.mines.push({ active: false, x: 0, y: 0, z: 0, armT: 0, owner: -1, boom: -1 });
    this.reach = this.mutualFrom(this.nav ? this.nav.index.nearest(this.hero.s.x, this.hero.s.y, this.hero.s.z) : -1);
    this.par = this.computePar();
    this.rebuildBlocked();
  }

  get multiplier(): number {
    return 1 + this.style / 25;
  }

  get segmentCount(): number {
    return this.segments.length;
  }

  get alive(): number {
    let n = 0;
    for (const f of this.enemies) if (f.alive) n++;
    return n;
  }

  // ===================================================================================
  // Setup

  /** Seal blocks on every connector cell next to a spine room (rooms 1..N-1). */
  private buildSeals(): void {
    const segs = this.segments;
    for (let j = 1; j < segs.length; j++) {
      const sg = segs[j]!;
      const sp = sg.space;
      for (const c of this.setup.connectors) {
        for (const end of [c.cells[0], c.cells[c.cells.length - 1]]) {
          if (!end) continue;
          const inX = end.i >= sp.x0 && end.i < sp.x0 + sp.w;
          const inZ = end.k >= sp.z0 && end.k < sp.z0 + sp.d;
          const adjX = (end.i === sp.x0 - 1 || end.i === sp.x0 + sp.w) && inZ;
          const adjZ = (end.k === sp.z0 - 1 || end.k === sp.z0 + sp.d) && inX;
          if (!adjX && !adjZ) continue;
          const y = end.level * STOREY;
          const low = end.ramp ? y - STOREY - 0.2 : y - 0.2;
          const m: Mover = { active: true, gate: true, min: [end.i * CELL, low, end.k * CELL], max: [(end.i + 1) * CELL, y + STOREY - 0.3, (end.k + 1) * CELL] };
          this.world.movers.push(m);
          sg.seals.push(m);
        }
      }
      // Nav edges through the seals (chest-height samples, as in remix planning).
      if (this.nav) {
        const g = this.nav.nav;
        for (let e = 0; e < g.cost.length; e++) {
          const a = g.edges[e * 3]!;
          const b = g.edges[e * 3 + 1]!;
          for (let s = 0; s <= 8; s++) {
            const k = s / 8;
            const x = g.x(a) + (g.x(b) - g.x(a)) * k;
            const yy = g.y(a) + (g.y(b) - g.y(a)) * k + 0.9;
            const z = g.z(a) + (g.z(b) - g.z(a)) * k;
            if (sg.seals.some((m) => x > m.min[0] - RAD && x < m.max[0] + RAD && z > m.min[2] - RAD && z < m.max[2] + RAD && yy > m.min[1] && yy < m.max[1])) {
              sg.sealEdges.push(e);
              break;
            }
          }
        }
      }
    }
  }

  /** Nodes reachable from `root` and back (seals ignored): the only fair spawn spots. */
  private readonly reach: Uint8Array;
  private mutualFrom(root: number): Uint8Array {
    const nav = this.nav;
    if (!nav || root < 0) return new Uint8Array(0);
    const g = nav.nav;
    const n = g.count;
    const fwd = new Uint8Array(n);
    const rev = new Uint8Array(n);
    const inEdges: number[][] = Array.from({ length: n }, () => []);
    for (let e = 0; e < g.cost.length; e++) inEdges[g.edges[e * 3 + 1]!]!.push(e);
    const flood = (seen: Uint8Array, forward: boolean): void => {
      const stack = [root];
      seen[root] = 1;
      while (stack.length) {
        const v = stack.pop()!;
        for (const e of forward ? g.out[v]! : inEdges[v]!) {
          const w = g.edges[e * 3 + (forward ? 1 : 0)]!;
          if (!seen[w]) {
            seen[w] = 1;
            stack.push(w);
          }
        }
      }
    };
    flood(fwd, true);
    flood(rev, false);
    for (let v = 0; v < n; v++) fwd[v] = fwd[v]! & rev[v]!;
    return fwd;
  }

  private computePar(): number {
    const t = this.t;
    let par = t.parBoss;
    for (let j = 0; j < this.segments.length; j++) {
      const s = this.segments[j]!;
      if (j > 0) {
        const p = this.segments[j - 1]!;
        par += (Math.hypot(s.cx - p.cx, s.cz - p.cz) * 1.4) / t.parSpeed;
      }
      if (j < this.segments.length - 1) par += s.waves * t.parPerWave;
    }
    return Math.round(par);
  }

  private rebuildBlocked(): void {
    this.blocked.fill(0);
    for (const s of this.segments) if (s.seals.some((m) => m.active)) for (const e of s.sealEdges) this.blocked[e] = 1;
    this.navVersion++;
    this.nav?.setBlocked(this.blocked);
  }

  /**
   * Respawn point for a room: the course node inside it nearest the hero (on the floor:
   * the hero may have entered mid-jump over a pit), facing the room's centre.
   */
  private setCheckpoint(seg: Segment): void {
    const h = this.hero.s;
    const v = this.nav ? this.nearestReachable(h.x, h.y, h.z, seg.space.id) : -1;
    const g = this.nav?.nav;
    const x = g && v >= 0 ? g.x(v) : h.x;
    const y = g && v >= 0 ? g.y(v) + 0.05 : h.y;
    const z = g && v >= 0 ? g.z(v) : h.z;
    this.checkpoint = { pos: [x, y, z], yaw: Math.atan2(-(seg.cx - x), -(seg.cz - z)), node: v, team: 0 };
  }

  /** Nav node of the next place to go (the runner bot's objective). */
  objective(): number {
    if (!this.nav) return -1;
    const hero = this.hero.s;
    // A fight on: go to the nearest enemy (snipers and turrets sit on nav nodes).
    let best: Fighter | null = null;
    let bd = Infinity;
    for (const f of this.enemies) {
      if (!f.alive || f === this.boss) continue;
      const d = Math.hypot(f.s.x - hero.x, f.s.y - hero.y, f.s.z - hero.z);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    if (best) {
      const v = this.vantage(best);
      if (v >= 0) return v;
    }
    const j = Math.min(this.unlocked, this.segments.length - 1);
    const s = this.segments[this.current]!;
    const target = s.started && !s.cleared ? s : this.segments[j]!;
    return this.nearestReachable(target.cx, target.floorY, target.cz, target.space.id);
  }

  private vantageFor = -1;
  private vantageNode = -1;
  private vantageT = 0;

  /**
   * A course node with line of sight to `f`, within 25 m of it, nearest the hero
   * (re-chosen once a second); else the course node nearest to it.
   */
  private vantage(f: Fighter): number {
    if (this.vantageFor === f.id && this.time - this.vantageT < 1 && this.vantageNode >= 0) return this.vantageNode;
    const g = this.nav!.nav;
    const h = this.hero.s;
    const ty = f.s.y + f.s.height * 0.6;
    let best = -1;
    let bd = Infinity;
    for (let v = 0; v < g.count; v++) {
      if (!this.reach[v]) continue;
      const dx = g.x(v) - f.s.x;
      const dz = g.z(v) - f.s.z;
      if (dx * dx + dz * dz > 625) continue;
      const d = (g.x(v) - h.x) ** 2 + (g.y(v) - h.y) ** 2 + (g.z(v) - h.z) ** 2;
      if (d >= bd) continue;
      if (!this.world.lineOfSight(g.x(v), g.y(v) + 1.6, g.z(v), f.s.x, ty, f.s.z, this.sys.hit)) continue;
      bd = d;
      best = v;
    }
    if (best < 0) best = this.nearestReachable(f.s.x, f.flyer ? f.s.y - 3 : f.s.y, f.s.z, -1);
    this.vantageFor = f.id;
    this.vantageNode = best;
    this.vantageT = this.time;
    return best;
  }

  /** The course node (mutually reachable from the start) nearest a point, optionally inside one space. */
  private nearestReachable(x: number, y: number, z: number, space: number): number {
    const g = this.nav!.nav;
    let best = -1;
    let bd = Infinity;
    for (let v = 0; v < g.count; v++) {
      if (!this.reach[v] || (space >= 0 && this.setup.nodeSpace[v] !== space)) continue;
      // Height counts double: a node on the same floor beats one on a ledge above.
      const d = (g.x(v) - x) ** 2 + 4 * (g.y(v) - y) ** 2 + (g.z(v) - z) ** 2;
      if (d < bd) {
        bd = d;
        best = v;
      }
    }
    return best >= 0 ? best : this.nav!.index.nearest(x, y, z);
  }

  // ===================================================================================
  // Per tick

  /** Fill the enemy fighters' input frames (before combat steps). */
  think(frames: InputFrame[], dt: number): void {
    const hero = this.hero;
    for (let i = 0; i < this.enemies.length; i++) {
      const f = this.enemies[i]!;
      const fr = frames[f.id]!;
      this.brains[i]!.think(this.sys, fr, dt, f.alive ? hero : null, this.hooks);
    }
  }

  private readonly hooks = {
    mine: (f: Fighter): void => this.layMine(f),
    tell: (f: Fighter): void => this.sys.emit(E.Gauntlet, f.id, this.hero.id, 0, GauntletEvent.StalkerTell, 0, f.s.x, f.s.y + 1, f.s.z),
    blink: (f: Fighter): void => this.blink(f),
  };

  /** After combat stepped: score, style, director, mines, boss. */
  step(dt: number, live: boolean): void {
    if (!live || this.done) return;
    const sys = this.sys;
    const hero = this.hero;
    const t = this.t;
    this.time += dt;

    // ---- Events: frags, deaths, damage ----
    for (let k = 0; k < sys.eventCount; k++) {
      const e = sys.events[k]!;
      if (e.type === E.Frag) {
        const victim = sys.fighters[e.b]!;
        if (victim.enemy >= 0 && victim !== hero && e.a === hero.id) {
          this.kills++;
          let gain = 6;
          if (e.flags & EventFlag.Air) gain += 10;
          if (e.value > 1) gain += 8 * (e.value - 1);
          this.style = Math.min(100, this.style + gain);
          this.score += Math.round(ENEMIES[victim.enemy as EnemyKind].score * this.multiplier);
        }
        if (victim === hero) {
          this.deaths++;
          this.deathTimes.push(this.time);
          this.style = Math.max(0, this.style - 30);
          this.score -= t.deathPenalty;
        }
        if (victim === this.boss) this.victory();
      } else if (e.type === E.Hit && e.b === hero.id && e.a !== hero.id) this.style = Math.max(0, this.style - e.value * 0.2);
    }
    if (this.done) return;

    // ---- Style drift with pace ----
    if (hero.alive) {
      const v = Math.hypot(hero.s.vx, hero.s.vz);
      this.style += (v > 7 ? 5 : v < 1.5 ? -10 : -2) * dt;
      this.style = Math.max(0, Math.min(100, this.style));
    }

    // ---- Fairness: an enemy unseen for too long redeploys where the hero can see it ----
    if (hero.alive) {
      const hx = hero.s.x;
      const hy = hero.s.y + hero.s.height * 0.9;
      const hz = hero.s.z;
      for (let i = 0; i < this.enemies.length; i++) {
        const f = this.enemies[i]!;
        if (!f.alive || f === this.boss) {
          this.hidden[i] = 0;
          this.quiet[i] = 0;
          this.moves[i] = 0;
          this.lastHp[i] = 0;
          continue;
        }
        // Untouched for too long (seen but out of reach of any shot): redeploy, and after
        // two fruitless redeploys it burns out.
        if (f.s.health < this.lastHp[i]! || this.lastHp[i]! <= 0) {
          this.quiet[i] = 0;
          this.moves[i] = 0;
        } else if ((this.quiet[i]! += dt) > t.relocateAfter * 2) {
          this.quiet[i] = 0;
          if (++this.moves[i]! > 2) this.sys.damage(f, -1, 1e6, WeaponId.Tally);
          else this.relocate(f);
        }
        this.lastHp[i] = f.alive ? f.s.health : 0;
        if (!f.alive) continue;
        if (this.world.lineOfSight(hx, hy, hz, f.s.x, f.s.y + f.s.height * 0.6, f.s.z, sys.hit)) this.hidden[i] = 0;
        else if ((this.hidden[i]! += dt) > t.relocateAfter) {
          // Redeploy into view; if nowhere fits, it burns out after a second wait.
          if (this.relocate(f) || this.hidden[i]! > t.relocateAfter * 2) {
            if (this.hidden[i]! > t.relocateAfter * 2 && f.alive) this.sys.damage(f, -1, 1e6, WeaponId.Tally);
            this.hidden[i] = 0;
          }
        }
      }
    }

    // ---- Rescue: grounded off the course (a pit with no way out) for 4 s: back to the checkpoint ----
    if (hero.alive && hero.s.grounded && this.nav && this.reach.length) {
      const v = this.nav.index.nearest(hero.s.x, hero.s.y, hero.s.z);
      if (v >= 0 && !this.reach[v]) {
        if ((this.offCourseT += dt) > 4) {
          this.offCourseT = 0;
          const c = this.checkpoint.pos;
          sys.emit(E.Gauntlet, hero.id, hero.id, 0, GauntletEvent.Blink, 0, hero.s.x, hero.s.y + 1, hero.s.z, c[0], c[1] + 1, c[2]);
          hero.s.x = hero.prev.x = c[0];
          hero.s.y = hero.prev.y = c[1];
          hero.s.z = hero.prev.z = c[2];
          hero.s.vx = hero.s.vy = hero.s.vz = 0;
        }
      } else this.offCourseT = 0;
    }

    // ---- Calm regen between fights ----
    if (hero.alive && this.alive === 0 && hero.s.health < 100) hero.s.health = Math.min(100, hero.s.health + t.calmRegen * dt);

    // ---- Intensity ----
    while (this.deathTimes.length && this.time - this.deathTimes[0]! > 60) this.deathTimes.shift();
    let I = 1;
    if (hero.s.health < 40) I -= 0.25;
    I -= 0.15 * this.deathTimes.length;
    const paceT = this.parAt(this.current);
    if (this.time < paceT * 0.8) I += 0.2;
    else if (this.time > paceT * 1.4) I -= 0.1;
    this.intensity = Math.max(0.6, Math.min(1.4, I));

    // ---- Segment entry ----
    if (hero.alive) {
      for (let j = this.current + 1; j <= this.unlocked && j < this.segments.length; j++) {
        if (this.inside(hero, this.segments[j]!)) {
          this.current = j;
          this.setCheckpoint(this.segments[j]!);
          break;
        }
      }
    }
    const seg = this.segments[this.current]!;
    if (!seg.started && (this.current === 0 || this.inside(hero, seg))) this.startSegment(seg);

    // ---- Director ----
    if (seg.started && !seg.cleared) {
      if (this.current === this.segments.length - 1) this.stepBoss(dt);
      else {
        seg.waveT += dt;
        const left = this.alive;
        if (seg.wave < seg.waves && (left <= t.nextWaveAt || seg.waveT >= t.waveTimeout)) this.spawnWave(seg);
        else if (seg.wave >= seg.waves && left === 0) this.clearSegment(seg);
      }
    }

    // ---- Mines ----
    this.stepMines(dt);
    this.bossRemix?.step(dt);
  }

  /** Par time at the start of segment j (the pace the director compares against). */
  parAt(j: number): number {
    let p = 0;
    for (let k = 0; k < j && k < this.segments.length; k++) {
      const s = this.segments[k]!;
      p += s.waves * this.t.parPerWave;
      const n = this.segments[k + 1];
      if (n) p += (Math.hypot(n.cx - s.cx, n.cz - s.cz) * 1.4) / this.t.parSpeed;
    }
    return Math.max(30, p);
  }

  private inside(f: Fighter, s: Segment): boolean {
    const sp = s.space;
    const x = f.s.x / CELL;
    const z = f.s.z / CELL;
    return x > sp.x0 && x < sp.x0 + sp.w && z > sp.z0 && z < sp.z0 + sp.d && f.s.y > s.floorY - STOREY && f.s.y < s.floorY + (sp.storeys + 2) * STOREY;
  }

  private startSegment(seg: Segment): void {
    seg.started = true;
    seg.waveT = 0;
    const j = this.segments.indexOf(seg);
    this.sys.emit(E.Gauntlet, -1, -1, j, GauntletEvent.SegmentStart, 0, seg.cx, seg.floorY, seg.cz);
    if (j === this.segments.length - 1) this.startBoss(seg);
  }

  private clearSegment(seg: Segment): void {
    seg.cleared = true;
    const j = this.segments.indexOf(seg);
    this.score += this.t.clearBonus;
    // Permanent stacking mod: every weapon, survives deaths.
    const mod = this.rng.int(0, MOD_COUNT - 1);
    const hero = this.hero;
    hero.perm[mod] = Math.min(9, hero.perm[mod]! + 1);
    this.sys.emit(E.Gauntlet, hero.id, -1, j, GauntletEvent.SegmentClear, mod, seg.cx, seg.floorY, seg.cz);
    this.sys.emit(E.Mod, hero.id, -1, hero.switchTo, mod, 1, hero.s.x, hero.s.y, hero.s.z);
    const next = this.segments[j + 1];
    if (next) {
      this.unlocked = Math.max(this.unlocked, j + 1);
      for (const m of next.seals) m.active = false;
      this.rebuildBlocked();
      this.clearRoute(seg, next);
    }
  }

  /**
   * The rooms are a spine, but the corridor between two consecutive rooms can pass a
   * later room's doorway. If the next room cannot be reached with the later seals shut,
   * open the seals of every room the unsealed route crosses (never strand the run).
   */
  private clearRoute(from: Segment, to: Segment): void {
    const nav = this.nav;
    if (!nav) return;
    const a = this.nearestReachable(from.cx, from.floorY, from.cz, from.space.id);
    const b = this.nearestReachable(to.cx, to.floorY, to.cz, to.space.id);
    if (a < 0 || b < 0 || nav.path(a, b).nodes.length) return;
    nav.setBlocked(null);
    const p = nav.path(a, b);
    const g = nav.nav;
    for (let k = 0; k + 1 < p.nodes.length; k++) {
      const u = p.nodes[k]!;
      const w = p.nodes[k + 1]!;
      for (const e of g.out[u]!) {
        if (g.edges[e * 3 + 1] !== w) continue;
        for (const sg of this.segments) if (sg.sealEdges.includes(e)) for (const m of sg.seals) m.active = false;
      }
    }
    this.rebuildBlocked();
  }

  // ===================================================================================
  // Waves

  /** Room-type weights per enemy kind: Drone, Turret, Brute, Stalker, Sniper, MineLayer. */
  private weights(seg: Segment, j: number): number[] {
    const type = seg.space.type;
    const w = [3, 1, 1, j >= 2 ? 1 : 0, 1, 1];
    if (type === 'tower' || type === 'shaft') {
      w[1] = 3;
      w[4] = 2.5;
    } else if (type === 'field' || type === 'ring') {
      w[0] = 5;
      w[4] = 1.5;
    } else if (type === 'atrium' || type === 'corridor') {
      w[2] = 2.5;
      w[5] = 2.5;
    }
    if (j === 0) {
      w[2] = 0;
      w[4] = 0.5;
    }
    return w;
  }

  private spawnWave(seg: Segment): void {
    const t = this.t;
    const j = this.segments.indexOf(seg);
    seg.wave++;
    seg.waveT = 0;
    let budget = (t.base + t.perSegment * j) * this.intensity;
    const w = this.weights(seg, j);
    const total = w.reduce((a, b) => a + b, 0);
    let spawned = 0;
    for (let guard = 0; guard < 20 && budget > 0.5; guard++) {
      // Weighted pick.
      let r = this.rng.range(0, total);
      let kind = 0;
      for (; kind < w.length - 1; kind++) {
        r -= w[kind]!;
        if (r <= 0) break;
      }
      const cost = ENEMIES[kind as EnemyKind].cost;
      if (cost > budget + 0.5) continue;
      const n = kind === EnemyKind.Drone ? 3 : 1;
      for (let k = 0; k < n; k++) if (this.spawnEnemy(seg, kind as EnemyKind)) spawned++;
      budget -= cost;
    }
    this.sys.emit(E.Gauntlet, -1, -1, j, GauntletEvent.Wave, seg.wave, seg.cx, seg.floorY, seg.cz);
    return void spawned;
  }

  /** Spawn one enemy in the segment's room, away from the hero. */
  private spawnEnemy(seg: Segment, kind: EnemyKind, at?: [number, number, number]): Fighter | null {
    if (this.alive >= this.t.maxAlive) return null;
    const i = this.enemies.findIndex((f) => !f.alive && f.deadT > 0.5);
    const slot = i >= 0 ? i : this.enemies.findIndex((f) => !f.alive && f.s.y === -1000);
    if (slot < 0) return null;
    const f = this.enemies[slot]!;
    const pos = at ?? this.spawnPoint(seg, kind);
    if (!pos) return null;
    const hero = this.hero;
    const yaw = Math.atan2(-(hero.s.x - pos[0]), -(hero.s.z - pos[2]));
    makeEnemy(this.sys, f, kind, pos[0], pos[1], pos[2], yaw);
    this.brains[slot]!.reset();
    this.sys.emit(E.Respawn, f.id, -1, 0, 0, 0, pos[0], pos[1], pos[2]);
    return f;
  }

  private spawnPoint(seg: Segment, kind: EnemyKind): [number, number, number] | null {
    const nav = this.nav;
    const sp = seg.space;
    const hero = this.hero;
    const cands: number[] = [];
    if (nav) {
      const g = nav.nav;
      for (let v = 0; v < g.count; v++) {
        if (this.setup.nodeSpace[v] !== sp.id || !this.reach[v]) continue;
        if (Math.hypot(g.x(v) - hero.s.x, g.z(v) - hero.s.z) < this.t.spawnMinDist) continue;
        cands.push(v);
      }
    }
    if (!cands.length) {
      const a = this.rng.range(0, Math.PI * 2);
      const r = Math.min(sp.w, sp.d) * CELL * 0.3;
      return [seg.cx + Math.cos(a) * r, seg.floorY + (kind === EnemyKind.Drone ? 3 : 0.05), seg.cz + Math.sin(a) * r];
    }
    const g = nav!.nav;
    let pick = cands[this.rng.int(0, cands.length - 1)]!;
    if (ENEMIES[kind].anchored) {
      // High ground: the highest of a few random picks.
      for (let k = 0; k < 6; k++) {
        const c = cands[this.rng.int(0, cands.length - 1)]!;
        if (g.y(c) > g.y(pick)) pick = c;
      }
    }
    return [g.x(pick), g.y(pick) + (kind === EnemyKind.Drone ? 3 : 0.02), g.z(pick)];
  }

  // ===================================================================================
  // Stalkers and mines

  private readonly hidden = new Float32Array(64);
  private readonly quiet = new Float32Array(64);
  private readonly lastHp = new Float32Array(64);
  private readonly moves = new Uint8Array(64);
  /** Seconds the hero has stood off the course (a pocket with no way back). */
  private offCourseT = 0;

  /** Move `f` to a random reachable node of the current segment the hero can see, at fair range. */
  private relocate(f: Fighter): boolean {
    const nav = this.nav;
    if (!nav) return false;
    const g = nav.nav;
    const h = this.hero.s;
    const sp = this.segments[this.current]!.space;
    const eye = h.y + h.height * 0.9;
    const lift = f.flyer ? 3 : 0.02;
    const start = this.rng.int(0, g.count - 1);
    for (let k = 0; k < g.count; k++) {
      const v = (start + k) % g.count;
      if (this.setup.nodeSpace[v] !== sp.id || !this.reach[v]) continue;
      const d = Math.hypot(g.x(v) - h.x, g.z(v) - h.z);
      if (d < this.t.spawnMinDist || d > 30) continue;
      if (!this.world.lineOfSight(h.x, eye, h.z, g.x(v), g.y(v) + lift + 0.5, g.z(v), this.sys.hit)) continue;
      this.sys.emit(E.Gauntlet, f.id, this.hero.id, 0, GauntletEvent.Blink, 0, f.s.x, f.s.y + 1, f.s.z, g.x(v), g.y(v) + 1, g.z(v));
      f.s.x = f.prev.x = g.x(v);
      f.s.y = f.prev.y = g.y(v) + lift;
      f.s.z = f.prev.z = g.z(v);
      f.s.vx = f.s.vy = f.s.vz = 0;
      return true;
    }
    return false;
  }

  private readonly tmpP = new Float64Array(3);
  private readonly tmpV = new THREE.Vector3();

  private blink(f: Fighter): void {
    const h = this.hero.s;
    const fx = -Math.sin(h.yaw);
    const fz = -Math.cos(h.yaw);
    // Behind, then either side, then in front: the first spot the body fits.
    const tries: [number, number][] = [
      [-fx, -fz],
      [fz, -fx],
      [-fz, fx],
    ];
    const p = this.tmpP;
    const v = this.tmpV;
    for (const [dx, dz] of tries) {
      p[0] = h.x + dx * 2.5;
      p[1] = h.y + 0.05;
      p[2] = h.z + dz * 2.5;
      v.set(p[0]!, p[1]!, p[2]!);
      if (this.world.overlapsCapsule(v, 0.4, f.s.height)) continue;
      if (!this.world.lineOfSight(h.x, h.y + 1, h.z, p[0]!, p[1]! + 1, p[2]!, this.sys.hit)) continue;
      this.sys.emit(E.Gauntlet, f.id, this.hero.id, 0, GauntletEvent.Blink, 0, f.s.x, f.s.y + 1, f.s.z, p[0]!, p[1]! + 1, p[2]!);
      f.s.x = f.prev.x = p[0]!;
      f.s.y = f.prev.y = p[1]!;
      f.s.z = f.prev.z = p[2]!;
      f.s.vx = f.s.vy = f.s.vz = 0;
      f.s.yaw = Math.atan2(-(h.x - p[0]!), -(h.z - p[2]!));
      return;
    }
  }

  private layMine(f: Fighter): void {
    const m = this.mines.find((q) => !q.active);
    if (!m) return;
    m.active = true;
    m.x = f.s.x;
    m.y = f.s.y;
    m.z = f.s.z;
    m.armT = 0.8;
    m.owner = f.id;
    m.boom = -1;
    this.sys.emit(E.Gauntlet, f.id, -1, 0, GauntletEvent.MineArmed, 0, m.x, m.y, m.z);
  }

  private stepMines(dt: number): void {
    const sys = this.sys;
    const t = this.t;
    const hero = this.hero;
    for (const m of this.mines) {
      if (!m.active) continue;
      if (m.armT > 0) {
        m.armT -= dt;
        continue;
      }
      if (m.boom < 0 && hero.alive && Math.hypot(hero.s.x - m.x, hero.s.y - m.y, hero.s.z - m.z) < t.mineTrigger) m.boom = m.owner;
      // An Arc Lance beam touching a mine sets it off (credited to the shooter).
      if (m.boom < 0 && hero.alive && hero.beam && Math.hypot(hero.beamX - m.x, hero.beamY - m.y, hero.beamZ - m.z) < 2.5) m.boom = hero.id;
    }
    for (const m of this.mines) {
      if (!m.active || m.boom < 0) continue;
      m.active = false;
      sys.emit(E.Gauntlet, m.boom, -1, 0, GauntletEvent.MineBoom, 0, m.x, m.y, m.z);
      sys.splash(m.x, m.y + 0.3, m.z, t.mineRadius, t.mineDamage, m.boom, WeaponId.ArcLance, 6);
      // Chain: nearby armed mines go off next tick, credited the same way.
      for (const o of this.mines) if (o.active && o.boom < 0 && Math.hypot(o.x - m.x, o.y - m.y, o.z - m.z) < t.mineChain) o.boom = m.boom;
    }
  }

  // ===================================================================================
  // Boss

  private startBoss(seg: Segment): void {
    const f = this.spawnEnemyRaw(EnemyKind.Construct, [seg.cx, seg.floorY + 0.5, seg.cz]);
    if (!f) return;
    this.boss = f;
    this.bossPhase = 0;
    this.bossRocketT = 3;
    this.bossDroneT = 8;
    this.sys.emit(E.Gauntlet, f.id, -1, 0, GauntletEvent.BossStart, 0, seg.cx, seg.floorY + 6, seg.cz);
    this.bossRemix = this.buildBossRisers(seg);
  }

  /** Spawn ignoring the alive cap (the boss always comes). */
  private spawnEnemyRaw(kind: EnemyKind, pos: [number, number, number]): Fighter | null {
    const slot = this.enemies.findIndex((f) => !f.alive);
    if (slot < 0) return null;
    const f = this.enemies[slot]!;
    makeEnemy(this.sys, f, kind, pos[0], pos[1], pos[2], 0);
    this.brains[slot]!.reset();
    return f;
  }

  /** Up to six risers on a ring around the Construct (clear floor only). */
  private buildBossRisers(seg: Segment): LiveRemix | null {
    const els: RemixElement[] = [];
    const y = seg.floorY;
    const R = Math.min(seg.space.w, seg.space.d) * CELL * 0.34;
    const free = (x0: number, z0: number, x1: number, z1: number): boolean =>
      !this.level.boxes.some((b) => b.min[0] < x1 && b.max[0] > x0 && b.min[2] < z1 && b.max[2] > z0 && b.min[1] < y + 3 && b.max[1] > y + 0.05) &&
      !this.level.ramps.some((b) => b.min[0] < x1 && b.max[0] > x0 && b.min[2] < z1 && b.max[2] > z0 && b.min[1] < y + 3 && b.max[1] > y + 0.05);
    const floor = (x: number, z: number): boolean => this.level.boxes.some((b) => Math.abs(b.max[1] - y) < 0.01 && x >= b.min[0] && x <= b.max[0] && z >= b.min[2] && z <= b.max[2]);
    for (let k = 0; k < 8 && els.length < 6; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.3;
      const x = seg.cx + Math.cos(a) * R;
      const z = seg.cz + Math.sin(a) * R;
      const h = 1.6;
      if (!free(x - h - 0.4, z - h - 0.4, x + h + 0.4, z + h + 0.4)) continue;
      if (![[-h, -h], [h, -h], [-h, h], [h, h]].every(([dx, dz]) => floor(x + dx!, z + dz!))) continue;
      els.push({ kind: RemixKind.Riser, min: [x - h, y - 3, z - h], max: [x + h, y + 2.2, z + h], travel: 2.2, edges: [], nodes: [] });
    }
    if (!els.length) return null;
    // Phase states: none, every other riser, the rest.
    let a = 0;
    let b = 0;
    els.forEach((_, i) => (i % 2 ? (b |= 1 << i) : (a |= 1 << i)));
    return new LiveRemix({ elements: els, states: [0, a, b] }, this.world, this.sys, { every: 1e9, warn: 0, moveTime: 1.5 }, this.blocked.length);
  }

  /** Boss risers (for rendering). */
  get bossMovers(): Mover[] {
    return this.bossRemix?.movers ?? [];
  }

  private stepBoss(dt: number): void {
    const boss = this.boss;
    if (!boss || !boss.alive) return;
    const hero = this.hero;
    const t = this.t;
    const hp = boss.s.health / ENEMIES[EnemyKind.Construct].health;
    const phase = hp <= 1 / 3 ? 2 : hp <= 2 / 3 ? 1 : 0;
    if (phase !== this.bossPhase) {
      this.bossPhase = phase;
      this.bossRemix?.next();
      this.sys.emit(E.Gauntlet, boss.id, -1, 0, GauntletEvent.BossPhase, phase, boss.s.x, boss.s.y + 8, boss.s.z);
    }
    if (!hero.alive) return;
    // Rocket salvos: faster each phase, from the crown, homing on the hero.
    this.bossRocketT -= dt;
    if (this.bossRocketT <= 0) {
      this.bossRocketT = t.bossRocketEvery / (1 + phase * 0.5);
      const n = 3 + phase;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + this.time;
        const ox = boss.s.x + Math.cos(a) * 3;
        const oz = boss.s.z + Math.sin(a) * 3;
        const oy = boss.s.y + boss.s.height;
        const p = this.sys.spawnProjectile(ProjKind.Rocket, boss.id, ox, oy, oz, Math.cos(a) * 6, 12, Math.sin(a) * 6, 6, t.bossRocketDamage);
        if (p) p.target = hero.id;
      }
    }
    // Drones on call.
    this.bossDroneT -= dt;
    if (this.bossDroneT <= 0) {
      this.bossDroneT = t.bossDronesEvery;
      let drones = 0;
      for (const f of this.enemies) if (f.alive && f.enemy === EnemyKind.Drone) drones++;
      for (let k = 0; k < 3 && drones < 6; k++, drones++) {
        const a = this.rng.range(0, Math.PI * 2);
        this.spawnEnemy(this.segments[this.current]!, EnemyKind.Drone, [boss.s.x + Math.cos(a) * 6, boss.s.y + boss.s.height * 0.7, boss.s.z + Math.sin(a) * 6]);
      }
    }
  }

  private victory(): void {
    if (this.done) return;
    this.done = true;
    const seg = this.segments[this.segments.length - 1]!;
    seg.cleared = true;
    if (this.time < this.par) this.score += Math.round((this.par - this.time) * this.t.parBonus);
    // Everything left standing powers down.
    for (const f of this.enemies) if (f.alive) {
      f.alive = false;
      f.deadT = 0;
    }
    for (const m of this.mines) m.active = false;
    this.sys.emit(E.Gauntlet, this.hero.id, -1, 0, GauntletEvent.Victory, 0, seg.cx, seg.floorY, seg.cz);
  }

  /** Debug: clear the current segment now (skip ahead). */
  skipSegment(): void {
    this.assisted = true;
    const seg = this.segments[this.current]!;
    for (const f of this.enemies) if (f.alive && f !== this.boss) {
      f.alive = false;
      f.deadT = 1;
    }
    if (this.boss && this.boss.alive) {
      this.sys.damage(this.boss, this.hero.id, 1e6, WeaponId.Tally);
      // Outside a tick the frag event would be cleared before step() reads it.
      this.victory();
      return;
    }
    seg.started = true;
    seg.wave = seg.waves;
    this.clearSegment(seg);
    // Carry the hero into the next room (its entry detection then starts it).
    const next = this.segments[this.current + 1];
    if (next && this.nav) {
      const v = this.nearestReachable(next.cx, next.floorY, next.cz, next.space.id);
      const g = this.nav.nav;
      const h = this.hero;
      if (v >= 0 && h.alive) {
        h.s.x = h.prev.x = g.x(v);
        h.s.y = h.prev.y = g.y(v) + 0.05;
        h.s.z = h.prev.z = g.z(v);
        h.s.vx = h.s.vy = h.s.vz = 0;
      }
    }
  }
}
