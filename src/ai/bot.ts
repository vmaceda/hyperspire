/**
 * Bot brain (Phase 4). A bot is an ordinary fighter driven by InputFrames, exactly
 * like the player: same movement controller, same weapons, same nav graph the
 * generator proved. The brain only fills an InputFrame each tick.
 *
 * Layers:
 *   decide()  10 Hz, staggered across bots. Utility AI: scores attack, retreat,
 *             collect item, time a power-up, hold a perch, hunt the leader and roam;
 *             picks the best goal (with hysteresis), the target and the weapon;
 *             reads incoming projectiles and decides to dodge.
 *   think()   every tick. Follows the path edge by edge (run, climb, drop, stand on
 *             a pad, jump a gap with the technique the generator validated, walk into
 *             a teleporter), strafes, keeps its preferred range, aims and fires.
 *
 * Aim model (human error, shrinking with skill tier):
 *   - reaction delay: the bot sees a delayed copy of the target (ring buffer), and
 *     only fires after it has had the target in view for `reaction` seconds;
 *   - tracking lag: the view turns toward the aim point at |error| / trackLag per second,
 *     capped by turnRate, so it trails a strafing target;
 *   - overshoot on flicks: a big turn overshoots by `overshoot` x the error, decaying;
 *   - imperfect lead: projectile lead is scaled by `lead` (1 = perfect);
 *   - wandering error: a damped random walk of `aimError` degrees.
 *
 * Determinism: every random choice comes from the bot's own seeded stream; the brain
 * reads only simulation state. No allocation in the per-tick path.
 */
import { Action, bit, type InputFrame } from '../input/actions';
import type { Rng } from '../core/rng';
import type { CombatSystem } from '../game/combat/combat';
import { WEAPON_IDS, WEAPON_INFO, WeaponId } from '../game/combat/config';
import { CombatEventType as E, ItemCode, ProjKind, type CombatEvent, type Fighter } from '../game/combat/types';
import { makePlayerState, MoveEvent, type PlayerState } from '../game/movement/player';
import { emptyFrame } from '../input/actions';
import { NavEdgeKind } from '../world/gen/types';
import type { BotNav, NavPath } from './botNav';
import type { Personality } from './personalities';

export interface BotTunables {
  /** Number of bots; -1 = from the map's player count (Duel: 1). */
  count: number;
  /** Skill tier 1 (gentle) to 8 (tournament). */
  tier: number;
  /** Spread tiers around `tier` (±2) instead of all the same. */
  mixedTiers: boolean;
  /** Bots shoot (off = moving targets only). */
  shootBack: boolean;
  /** Bots taunt in the kill feed. */
  taunts: boolean;
}

export const botTunables: BotTunables = {
  count: -1,
  tier: 4,
  mixedTiers: false,
  shootBack: true,
  taunts: true,
};

/** Per-tier skill parameters (interpolated between tier 1 and tier 8). */
export interface TierParams {
  /** Seconds a target must be in view before the first shot. */
  reaction: number;
  /** Seconds of delay in what the bot sees of its target (tracking). */
  perceptionDelay: number;
  /** Aim wander amplitude, degrees. */
  aimError: number;
  /** Tracking time constant, seconds (lower = tighter). */
  trackLag: number;
  /** Fraction of a flick the aim overshoots by. */
  overshoot: number;
  /** Fraction of the correct projectile lead applied (1 = perfect). */
  lead: number;
  /** Max turn rate, degrees per second. */
  turnRate: number;
  /** Extra fire cone beyond the target's angular size, degrees. */
  fireCone: number;
  /** Chance to dodge a projectile it sees coming. */
  evade: number;
  /** 0..1 strafing quality in fights. */
  strafe: number;
  /** Times item and power-up respawns (goes early). */
  itemTiming: boolean;
  /** Uses combos: Overload bait, prism splits, mark bursts, shields. */
  combos: boolean;
  /** Seconds it remembers a target that broke line of sight. */
  memory: number;
}

const T1: TierParams = { reaction: 0.8, perceptionDelay: 0.3, aimError: 11, trackLag: 0.4, overshoot: 0.35, lead: 0.2, turnRate: 160, fireCone: 6, evade: 0, strafe: 0.2, itemTiming: false, combos: false, memory: 1 };
const T8: TierParams = { reaction: 0.16, perceptionDelay: 0.04, aimError: 1, trackLag: 0.05, overshoot: 0.05, lead: 0.95, turnRate: 720, fireCone: 1, evade: 0.85, strafe: 1, itemTiming: true, combos: true, memory: 3 };

export function tierParams(tier: number): TierParams {
  const k = Math.max(0, Math.min(1, (tier - 1) / 7));
  const l = (a: number, b: number): number => a + (b - a) * k;
  return {
    reaction: l(T1.reaction, T8.reaction),
    perceptionDelay: l(T1.perceptionDelay, T8.perceptionDelay),
    aimError: l(T1.aimError, T8.aimError),
    trackLag: l(T1.trackLag, T8.trackLag),
    overshoot: l(T1.overshoot, T8.overshoot),
    lead: l(T1.lead, T8.lead),
    turnRate: l(T1.turnRate, T8.turnRate),
    fireCone: l(T1.fireCone, T8.fireCone),
    evade: l(T1.evade, T8.evade),
    strafe: l(T1.strafe, T8.strafe),
    itemTiming: tier >= 5,
    combos: tier >= 6,
    memory: l(T1.memory, T8.memory),
  };
}

const DEG = Math.PI / 180;
const DECIDE_EVERY = 6; // ticks (10 Hz at 60 Hz)
const HIST = 32; // ring buffer of target positions (0.53 s)

export const Goal = { None: 0, Item: 1, Attack: 2, Retreat: 3, Perch: 4, Hunt: 5, Roam: 6, Objective: 7 } as const;
export type Goal = (typeof Goal)[keyof typeof Goal];
export const GOAL_NAMES = ['none', 'item', 'attack', 'retreat', 'perch', 'hunt', 'roam'];

/** Movement statistics per bot (tests and the debug panel read these). */
export interface BotStats {
  pads: number;
  gaps: number;
  gapFails: number;
  dodges: number;
  wallDodges: number;
  jumps: number;
  teleports: number;
  pickups: number;
  evades: number;
  combos: number;
  taunts: number;
  shots: number;
  hits: number;
  /** Paths started, stuck hops, paths abandoned. */
  paths: number;
  stuck: number;
  abandoned: number;
}

export class BotBrain {
  readonly p: TierParams;
  readonly stats: BotStats = { pads: 0, gaps: 0, gapFails: 0, dodges: 0, wallDodges: 0, jumps: 0, teleports: 0, pickups: 0, evades: 0, combos: 0, taunts: 0, shots: 0, hits: 0, paths: 0, stuck: 0, abandoned: 0 };
  goal: Goal = Goal.None;
  goalScore = 0;
  private goalNode = -1;
  private goalItem = -1;
  private path: NavPath = { nodes: [], kinds: [] };
  private pi = 0;
  private pathAge = 0;
  /** Nav version the current path was planned under (Live Remix bumps it). */
  private navVersion: number;
  /** Gauntlet Run: where to go when there is nothing to fight (null in the arena). */
  objective: (() => number) | null = null;
  /** Core Heist / King of the Spire: fills a nav node and a utility score (null otherwise). */
  modeGoal: ((out: { node: number; score: number }) => void) | null = null;
  private readonly mg = { node: -1, score: 0 };
  /** Stand-off range while holding the Last Light (blast radius plus margin). */
  private llRange = 20;
  private stuckT = 0;
  private lastProgress = Infinity;
  /** Edge execution: 0 walk, 1 pad flight, 2 gap (before take-off), 3 gap airborne. */
  private edgeMode = 0;
  /** Backing off from a tall climb for a run-up. */
  private climbBack = false;
  private holdJump = false;
  /** Gap technique for the current gap edge: 0 hop, 1 jump, 2 dodge. */
  private gapTech = 1;
  private gapDouble = false;
  private gapAir = false;
  private gapGround = 0;

  target = -1;
  private seenT = 0;
  private lostT = 99;
  private lastX = 0;
  private lastY = 0;
  private lastZ = 0;
  private readonly hx = new Float32Array(HIST);
  private readonly hy = new Float32Array(HIST);
  private readonly hz = new Float32Array(HIST);
  private hn = 0;

  private strafeDir = 1;
  private strafeT = 0;
  private errYaw = 0;
  private errPitch = 0;
  private errVy = 0;
  private errVp = 0;
  private overYaw = 0;
  private overPitch = 0;
  private lastErr = 0;

  private wantJump = false;
  private wantDodge = false;
  private dodgeWX = 0;
  private dodgeWZ = 0;
  private wantAlt = false;
  private shieldT = 0;
  private fireHeldPrev = false;
  private altHeldPrev = false;
  private wantWeapon = 0;

  private lastGroundX = 0;
  private lastGroundZ = 0;
  private celebrateT = 0;
  private clumsyT = 0;
  private sigCd = 0;
  /** Prism combo: 0 idle, 1 shard out (charging), 2 release when aligned. */
  private prismStage = 0;
  private prismT = 0;
  private orbOut = false;
  private home: { x: number; z: number } | null = null;

  constructor(
    readonly f: Fighter,
    readonly personality: Personality,
    readonly tier: number,
    private readonly rng: Rng,
    private readonly nav: BotNav | null,
    public t: BotTunables,
    /** Nav node for each map item (index = item index); -1 if unknown. */
    private readonly itemNodes: number[],
  ) {
    this.p = tierParams(tier);
    this.navVersion = nav?.version ?? 0;
  }

  // =====================================================================================
  // Events (after each combat step)

  onEvent(sys: CombatSystem, e: CombatEvent): void {
    const f = this.f;
    if (e.type === E.Shot && e.a === f.id) this.stats.shots++;
    else if (e.type === E.Hit && e.a === f.id && e.b !== f.id) this.stats.hits++;
    if (e.type === E.Frag && e.a === f.id && e.b !== f.id) {
      const pers = this.personality;
      if (this.t.taunts && this.rng.chance(pers.tauntRate)) {
        this.stats.taunts++;
        sys.emit(E.Taunt, f.id, e.b, 0, this.rng.int(0, pers.taunts.length - 1), 0, f.s.x, f.s.y, f.s.z);
      }
      if (pers.celebrates) this.celebrateT = 1.2;
      if (e.b === this.target) {
        this.target = -1;
        this.lostT = 99;
      }
    } else if (e.type === E.Pickup && e.a === f.id) {
      this.stats.pickups++;
      if (e.weapon === this.goalItem) this.goal = Goal.None;
    } else if (e.type === E.Respawn && e.a === f.id) {
      this.resetPath();
      this.goal = Goal.None;
      this.target = -1;
      this.prismStage = 0;
    }
  }

  /** Walk to a nav node now (tests and benches). Returns false if there is no path. */
  goTo(from: number, node: number): boolean {
    if (!this.nav) return false;
    const path = this.nav.path(from, node);
    if (path.nodes.length < 2) return false;
    this.path = path;
    this.pi = 1;
    this.pathAge = 0;
    this.edgeMode = 0;
    this.goal = Goal.Roam;
    this.goalNode = node;
    this.goalScore = 99;
    return true;
  }

  /** True once the current path is finished. */
  get idle(): boolean {
    return this.pi >= this.path.nodes.length;
  }

    private resetPath(): void {
    this.path = { nodes: [], kinds: [] };
    this.pi = 0;
    this.edgeMode = 0;
    this.stuckT = 0;
    this.lastProgress = Infinity;
  }

  // =====================================================================================
  // Per tick

  think(sys: CombatSystem, out: InputFrame, dt: number): void {
    const f = this.f;
    const s = f.s;
    out.moveX = out.moveY = out.lookYaw = out.lookPitch = 0;
    out.held = out.pressed = out.released = 0;
    out.dodgeX = out.dodgeY = 0;
    out.weapon = 0;
    out.device = 'kbm';
    if (!f.alive) {
      this.resetPath();
      this.target = -1;
      // Respawn as soon as allowed: press fire once the delay is over.
      if (f.deadT >= sys.t.respawnDelay) {
        out.pressed = bit(Action.Fire);
        out.held = bit(Action.Fire);
      }
      return;
    }
    // Movement statistics from the last controller step.
    const ev = s.events;
    if (ev & MoveEvent.Pad) this.stats.pads++;
    if (ev & MoveEvent.Dodge) this.stats.dodges++;
    if (ev & MoveEvent.WallDodge) this.stats.wallDodges++;
    if (ev & (MoveEvent.Jump | MoveEvent.DoubleJump)) this.stats.jumps++;
    if (ev & MoveEvent.Teleport) this.stats.teleports++;

    // Flying a Last Light: steer the warhead at the nearest enemy, detonate close in.
    if (f.warhead >= 0) {
      this.pilot(sys, out, dt);
      return;
    }

    // Live Remix changed the arena: drop the path (unless mid-gap or mid-pad) and decide again.
    if (this.nav && this.nav.version !== this.navVersion && this.edgeMode === 0) {
      this.navVersion = this.nav.version;
      this.resetPath();
      this.goalNode = -1;
      this.decide(sys);
    } else if ((sys.tick + f.id * 2) % DECIDE_EVERY === 0) this.decide(sys);
    this.llRange = sys.t.lastLight.radius * 1.15;
    this.sigCd = Math.max(0, this.sigCd - dt);
    this.shieldT = Math.max(0, this.shieldT - dt);
    this.celebrateT = Math.max(0, this.celebrateT - dt);
    this.clumsyT = Math.max(0, this.clumsyT - dt);
    for (let i = 0; i < this.badItemT.length; i++) if (this.badItemT[i]! > 0) this.badItemT[i]! -= dt;
    this.pathAge += dt;

    const tgt = this.target >= 0 ? sys.fighters[this.target]! : null;
    if (tgt) this.record(tgt);

    // ---------------- Movement ----------------
    let wx = 0;
    let wz = 0;
    let trustPath = false;
    let freeze = false;
    const nav = this.nav;
    if (nav && this.pi < this.path.nodes.length) {
      const g = nav.nav;
      const n = this.path.nodes[this.pi]!;
      const kind = this.path.kinds[this.pi]!;
      const nx = g.x(n);
      const ny = g.y(n);
      const nz = g.z(n);
      const dx = nx - s.x;
      const dz = nz - s.z;
      const dh = Math.hypot(dx, dz) || 1e-6;
      wx = dx / dh;
      wz = dz / dh;
      if (kind === NavEdgeKind.Pad) {
        // Standing on the pad launches us; then ride it with no input until we land.
        if (this.edgeMode === 0 && ev & MoveEvent.Pad) this.edgeMode = 1;
        if (this.edgeMode === 1) {
          freeze = true;
          if (s.grounded && !(ev & MoveEvent.Pad)) this.arrive(dh < 3 && Math.abs(ny - s.y) < 1.2);
        } else {
          const p = this.path.nodes[this.pi - 1];
          // Walk onto the pad itself (the edge starts at the node nearest it) and stop.
          if (p !== undefined) {
            const pad = nav.padNear(p);
            const px = (pad ? pad.pos[0] : g.x(p)) - s.x;
            const pz = (pad ? pad.pos[2] : g.z(p)) - s.z;
            const pd = Math.hypot(px, pz);
            if (pd > 0.3) {
              wx = px / pd;
              wz = pz / pd;
            } else freeze = true;
          }
          trustPath = true;
        }
      } else if (kind === NavEdgeKind.Gap) {
        trustPath = true;
        if (this.edgeMode < 2) {
          this.edgeMode = 2;
          const a = this.path.nodes[this.pi - 1]!;
          const key = a * 1048576 + n;
          let tech = nav.gapPlan.get(key);
          if (tech === undefined) {
            tech = planGap(sys, nav, a, n);
            nav.gapPlan.set(key, tech);
          }
          this.gapTech = tech < 0 ? 1 : tech;
          this.gapDouble = this.gapTech === 0;
          this.gapAir = false;
          this.gapGround = 0;
        }
        const was3 = this.edgeMode === 3;
        const g2 = gapInput(sys, s, this.gapTech, this.edgeMode === 2, this.gapDouble, wx, wz, dh);
        if (g2 & GAP_JUMP) this.wantJump = true;
        if (g2 & GAP_DODGE) this.dodgeToward(wx, wz);
        if (g2 & GAP_TOOKOFF) this.edgeMode = 3;
        if (g2 & GAP_DOUBLE) this.gapDouble = true;
        if (g2 & GAP_BRAKE) {
          wx = -s.vx;
          wz = -s.vz;
        }
        if (was3) {
          if (!s.grounded) this.gapAir = true;
          else if (this.gapAir || (this.gapGround += dt) > 0.5) {
            const ok = dh < 2.5 && Math.abs(ny - s.y) < 1;
            if (ok) this.stats.gaps++;
            else this.stats.gapFails++;
            this.arrive(ok);
          }
        }
      } else if (kind === NavEdgeKind.Teleport) {
        trustPath = true;
        if (ev & MoveEvent.Teleport) this.arrive(true);
      } else {
        if (kind === NavEdgeKind.Drop) trustPath = true;
        if (kind === NavEdgeKind.Climb && ny > s.y + 0.5) {
          // Tall ledges need a running jump: too close and slow, back off for a run-up
          // (past 2.8 m), then jump from 1.8-2.4 m out at speed.
          const v = Math.hypot(s.vx, s.vz);
          if (this.climbBack) {
            if (dh > 2.8 || !s.grounded) this.climbBack = false;
            else {
              wx = -wx;
              wz = -wz;
            }
          } else if (s.grounded && dh < 1.7 && v < 3 && ny > s.y + 1.4) this.climbBack = true;
          if (!this.climbBack && s.grounded && dh < 2.4 && (v > 3 || dh < 1.7 || ny <= s.y + 1.4)) this.wantJump = true;
          // Airborne: keep jump held so the controller mantles onto the ledge.
          if (!s.grounded) this.holdJump = true;
        }
        if (dh < 0.9 && Math.abs(ny - s.y) < 1.6) this.arrive(true);
        else if (dh > 4.5 && s.grounded) {
          // Pushed off the path (knockback, a fight): plan again from where we are.
          this.resetPath();
          this.goalNode = -1;
        } else if (dh < this.lastProgress - 0.05) {
          this.lastProgress = dh;
          this.stuckT = 0;
        } else if (Math.hypot(s.vx, s.vz) < 2.5) this.stuckT += dt;
        if (this.stuckT > 1 && s.grounded) {
          this.stats.stuck++;
          this.wantJump = true;
          this.stuckT = 0.4;
          this.pathAge += 0.6;
        }
        if (this.pathAge > 12) {
          this.stats.abandoned++;
          this.resetPath();
        }
      }
    } else if (!nav && this.home) {
      // No nav graph (Movement Lab): pace around home.
      const dx = this.home.x - s.x;
      const dz = this.home.z - s.z;
      const d = Math.hypot(dx, dz);
      if (d > 4) {
        wx = dx / d;
        wz = dz / d;
      }
    }

    // Air recovery: falling with no floor below -> steer back to the last floor.
    if (s.grounded) {
      this.lastGroundX = s.x;
      this.lastGroundZ = s.z;
    } else if (this.edgeMode !== 1 && this.edgeMode !== 3 && s.vy < 0 && !this.floorBelow(sys, s.x, s.y, s.z)) {
      const dx = this.lastGroundX - s.x;
      const dz = this.lastGroundZ - s.z;
      const d = Math.hypot(dx, dz) || 1;
      wx = dx / d;
      wz = dz / d;
      if (!s.doubleJumpUsed) this.wantJump = true;
      this.resetPath();
      freeze = false;
    }

    // Fight footwork: strafe, and close in or back off toward the preferred range.
    const pathX = wx;
    const pathZ = wz;
    if (tgt && this.lostT === 0 && !freeze && this.edgeMode !== 3) {
      const dx = tgt.s.x - s.x;
      const dz = tgt.s.z - s.z;
      const d = Math.hypot(dx, dz) || 1;
      const pers = this.personality;
      const strafe = this.p.strafe * pers.strafe;
      const sx = (-dz / d) * this.strafeDir * strafe;
      const sz = (dx / d) * this.strafeDir * strafe;
      let rx = 0;
      let rz = 0;
      const range = this.preferredRange();
      const attacking = this.goal === Goal.Attack;
      if (attacking) {
        // Chasing: close in or back off toward the preferred range, strafing.
        if (d > range + 3) {
          rx = dx / d;
          rz = dz / d;
        } else if (d < range - 2) {
          rx = -dx / d;
          rz = -dz / d;
        }
        wx = wx * 0.5 + sx + rx * 0.8;
        wz = wz * 0.5 + sz + rz * 0.8;
      } else {
        // On the way somewhere: keep to the path, weave a little.
        wx = wx + sx * 0.45;
        wz = wz + sz * 0.45;
      }
    }
    if (this.celebrateT > 0 && !tgt) {
      wx = wz = 0;
      if (s.grounded) this.wantJump = true;
    }
    // The Intern: now and then, hop off a ledge on purpose (only where there is a floor below).
    if (this.clumsyT > 0) {
      wx = -Math.sin(s.yaw);
      wz = -Math.cos(s.yaw);
      trustPath = true;
    }

    // Ledge sense: never step toward a drop with no floor within 6 m unless the path
    // says to (drops, gaps and pads are validated).
    if (!trustPath && (wx !== 0 || wz !== 0)) {
      const l = Math.hypot(wx, wz);
      const look = 1.6 + Math.hypot(s.vx, s.vz) * 0.3;
      if (!this.floorAhead(sys, s.x + (wx / l) * look, s.y, s.z + (wz / l) * look, 7)) {
        this.strafeDir = -this.strafeDir;
        this.strafeT = 0.8;
        // Fall back to the bare path direction: walk edges never leave the floor, and a
        // long look-ahead along the path sees past corners into voids that are not on it.
        wx = pathX;
        wz = pathZ;
        if (!this.nav && !this.floorAhead(sys, s.x + wx * 0.8, s.y, s.z + wz * 0.8, 7)) wx = wz = 0;
      }
    }
    if (freeze) wx = wz = 0;

    // Air time: hops and wall-dodge chains while moving (Juno lives up there).
    const air = this.personality.airTime;
    if (air > 0 && (wx !== 0 || wz !== 0) && this.edgeMode === 0 && !trustPath) {
      if (s.grounded && this.rngTick(sys, air * 0.025) && this.safeAround(sys)) this.wantJump = true;
      else if (!s.grounded && !s.doubleJumpUsed && s.vy < 1 && this.rngTick(sys, air * 0.06) && this.floorBelow(sys, s.x, s.y, s.z)) this.wantJump = true;
      else if (!s.grounded && !s.wallDodgeUsed && air > 0.6 && this.rngTick(sys, air * 0.05)) this.dodgeToward(wx, wz);
    }

    // ---------------- Aim ----------------
    const wl = Math.hypot(wx, wz);
    this.aim(sys, out, tgt, wx, wz, wl, dt);

    // World wish direction -> move axes relative to the yaw the controller will have
    // after applying this tick's look input (forward = (-sin, -cos)).
    const yaw = s.yaw + out.lookYaw;
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);
    if (wl > 1e-6) {
      out.moveY = (wx * fx + wz * fz) / wl;
      out.moveX = (wx * rx + wz * rz) / wl;
    }
    if (this.wantJump) {
      out.pressed |= bit(Action.Jump);
      out.held |= bit(Action.Jump);
      this.wantJump = false;
    }
    if (this.holdJump) {
      out.held |= bit(Action.Jump);
      this.holdJump = false;
    }
    if (this.wantDodge) {
      out.pressed |= bit(Action.Dodge);
      out.dodgeY = this.dodgeWX * fx + this.dodgeWZ * fz;
      out.dodgeX = this.dodgeWX * rx + this.dodgeWZ * rz;
      this.wantDodge = false;
    }
    if (this.wantWeapon) {
      out.weapon = this.wantWeapon;
      this.wantWeapon = 0;
    }

    // ---------------- Fire ----------------
    this.fire(sys, out, tgt);
  }

  private arrive(ok: boolean): void {
    this.edgeMode = 0;
    this.stuckT = 0;
    this.lastProgress = Infinity;
    if (ok) this.pi++;
    else this.resetPath();
  }

  private dodgeToward(wx: number, wz: number): void {
    const l = Math.hypot(wx, wz) || 1;
    this.wantDodge = true;
    this.dodgeWX = wx / l;
    this.dodgeWZ = wz / l;
  }

  /** Per-tick chance using the bot's stream only on the ticks it is asked. */
  private rngTick(_sys: CombatSystem, p: number): boolean {
    return this.rng.next() < p;
  }

  private preferredRange(): number {
    const w = this.f.weapon;
    // Last Light: stand off past the blast radius, so the launch is safe.
    if (w === WeaponId.LastLight) return this.llRange;
    const base = this.personality.range;
    // The weapon in hand pulls the range toward where it works.
    const wr =
      w === WeaponId.Gauntlet ? 1.8 : w === WeaponId.Doorbreaker ? 5 : w === WeaponId.DropCannon ? 7 : w === WeaponId.Buzzhound ? 10 : w === WeaponId.ArcLance ? 12 : w === WeaponId.GravityKnot ? 12 : w === WeaponId.EchoRepeater ? 14 : w === WeaponId.SwarmHive ? 22 : w === WeaponId.PrismRail ? 30 : 14;
    return (base + wr) / 2;
  }

  // =====================================================================================
  // Aim

  private record(o: Fighter): void {
    const i = this.hn++ % HIST;
    this.hx[i] = o.s.x;
    this.hy[i] = o.s.y + o.s.height * 0.55;
    this.hz[i] = o.s.z;
  }

  private aim(sys: CombatSystem, out: InputFrame, tgt: Fighter | null, wx: number, wz: number, wl: number, dt: number): void {
    const f = this.f;
    const s = f.s;
    const p = this.p;
    let wantYaw = s.yaw;
    let wantPitch = 0;
    const ex = s.x;
    const ey = s.y + s.height - 0.18;
    const ez = s.z;
    let aimed = false;
    if (tgt && this.lostT === 0) {
      // What the bot sees: the target as it was `perceptionDelay` ago, plus its velocity
      // over that delay and the projectile flight time, scaled by lead skill.
      const lag = Math.min(HIST - 1, Math.round(p.perceptionDelay * 60));
      const have = Math.min(this.hn, HIST);
      const back = Math.min(lag, have - 1);
      const i0 = (this.hn - 1 - back + HIST * 4) % HIST;
      const i1 = (i0 - 1 + HIST) % HIST;
      let px = this.hx[i0]!;
      let py = this.hy[i0]!;
      let pz = this.hz[i0]!;
      if (have > 1) {
        const vx = (px - this.hx[i1]!) * 60;
        const vy = (py - this.hy[i1]!) * 60;
        const vz = (pz - this.hz[i1]!) * 60;
        const dist = Math.hypot(px - ex, py - ey, pz - ez);
        const speed = projectileSpeed(sys, f.weapon);
        const flight = speed > 0 ? dist / speed : 0;
        const k = (back / 60 + flight) * p.lead;
        px += vx * k;
        py += vy * k * 0.5;
        pz += vz * k;
        // Lobbed weapons: aim above the target by the drop over the flight, 1/2 g t^2.
        const lob = lobGravity(sys, f.weapon);
        if (lob > 0 && flight > 0) py += 0.5 * lob * flight * flight * (0.6 + 0.4 * p.lead);
      }
      const sig = this.signatureAim(sys, tgt);
      if (sig) {
        px = sig.x;
        py = sig.y;
        pz = sig.z;
      }
      const cx = px - ex;
      const cy = py - ey;
      const cz = pz - ez;
      wantYaw = Math.atan2(-cx, -cz);
      wantPitch = Math.atan2(cy, Math.hypot(cx, cz));
      if (this.vexJump) wantPitch = -1.3;
      aimed = true;
    } else if (tgt && this.lostT < p.memory && this.personality.signature === 'bankSaws' && f.weapon === WeaponId.Buzzhound) {
      // Sprocket: keep throwing saws at where the target went; they bank and home.
      wantYaw = Math.atan2(-(this.lastX - ex), -(this.lastZ - ez));
      wantPitch = Math.atan2(this.lastY - ey, Math.hypot(this.lastX - ex, this.lastZ - ez));
      aimed = true;
    } else if (this.celebrateT > 0) {
      wantYaw = s.yaw + 8 * dt;
      wantPitch = 0.5;
    } else if (wl > 1e-6) {
      wantYaw = Math.atan2(-wx, -wz);
      wantPitch = 0;
    }
    if (aimed) {
      wantYaw += this.errYaw + this.overYaw;
      wantPitch += this.errPitch + this.overPitch;
    }
    // Wandering error (damped random walk kicked at decision time) and overshoot decay.
    this.errYaw += this.errVy * dt;
    this.errPitch += this.errVp * dt;
    this.errYaw *= 1 - Math.min(1, 1.5 * dt);
    this.errPitch *= 1 - Math.min(1, 1.5 * dt);
    const od = 1 - Math.min(1, dt / 0.15);
    this.overYaw *= od;
    this.overPitch *= od;

    let dy = wantYaw - s.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const dp = wantPitch - s.pitch;
    const err = Math.hypot(dy, dp);
    // Flick: a sudden large error (new target) overshoots.
    if (aimed && err > 25 * DEG && this.lastErr < 10 * DEG) {
      this.overYaw = dy * p.overshoot;
      this.overPitch = dp * p.overshoot * 0.5;
    }
    this.lastErr = err;
    // First-order tracking: turn at err / trackLag per second, capped by turn rate.
    const maxTurn = p.turnRate * DEG * dt;
    const k = Math.min(1, dt / p.trackLag);
    out.lookYaw = Math.max(-maxTurn, Math.min(maxTurn, dy * (aimed ? k : Math.min(1, k * 2))));
    out.lookPitch = Math.max(-maxTurn, Math.min(maxTurn, dp * (aimed ? k : Math.min(1, k * 2))));
  }

  /**
   * Warhead piloting. The warhead turns by the look input, so the bot feeds the heading
   * error to the nearest living enemy (capped at its turn rate) and fires (detonates)
   * inside half the blast radius, or when about to hit a wall short of the target.
   */
  private pilot(sys: CombatSystem, out: InputFrame, dt: number): void {
    const p = sys.projectiles[this.f.warhead];
    if (!p || !p.active) return;
    let best: Fighter | null = null;
    let bd = Infinity;
    for (const o of sys.fighters) {
      if (!o.alive || !sys.enemies(this.f, o)) continue;
      const d = Math.hypot(o.s.x - p.x, o.s.y + 1 - p.y, o.s.z - p.z);
      if (d < bd) {
        bd = d;
        best = o;
      }
    }
    const sp = Math.hypot(p.vx, p.vy, p.vz) || 1;
    const R = sys.t.lastLight.radius;
    const wall = sys.traceWorld(p.x, p.y, p.z, p.vx / sp, p.vy / sp, p.vz / sp, 3);
    if ((best && bd < R * 0.45) || (wall < 3 && (!best || bd < R))) {
      out.pressed = out.held = bit(Action.Fire);
      return;
    }
    if (!best) return;
    const yaw = Math.atan2(-p.vx, -p.vz);
    const pitch = Math.asin(Math.max(-1, Math.min(1, p.vy / sp)));
    const tx = best.s.x - p.x;
    const ty = best.s.y + 1 - p.y;
    const tz = best.s.z - p.z;
    let dy = Math.atan2(-tx, -tz) - yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const dp = Math.atan2(ty, Math.hypot(tx, tz)) - pitch;
    const max = this.p.turnRate * DEG * dt * 0.5;
    out.lookYaw = Math.max(-max, Math.min(max, dy));
    out.lookPitch = Math.max(-max, Math.min(max, dp));
  }

  private vexJump = false;
  /** Seconds left to skip each item the planner could not route to (by item index). */
  private readonly badItemT: number[] = [];
  private aimPoint = { x: 0, y: 0, z: 0 };

  /** Signature aim overrides: beam your own orb (Overload), rail through your shard. */
  private signatureAim(sys: CombatSystem, tgt: Fighter): { x: number; y: number; z: number } | null {
    const f = this.f;
    if (f.weapon === WeaponId.ArcLance && this.orbOut) {
      for (const pr of sys.projectiles) {
        if (!pr.active || pr.kind !== ProjKind.Orb || pr.owner !== f.id) continue;
        if (Math.hypot(pr.x - tgt.s.x, pr.y - tgt.s.y - 1, pr.z - tgt.s.z) < sys.t.arc.overloadRadius - 0.5) {
          this.aimPoint.x = pr.x;
          this.aimPoint.y = pr.y;
          this.aimPoint.z = pr.z;
          return this.aimPoint;
        }
      }
    }
    if (f.weapon === WeaponId.PrismRail && this.prismStage === 2) {
      for (const pr of sys.projectiles) {
        if (!pr.active || pr.kind !== ProjKind.Shard || pr.owner !== f.id) continue;
        this.aimPoint.x = pr.x;
        this.aimPoint.y = pr.y;
        this.aimPoint.z = pr.z;
        return this.aimPoint;
      }
    }
    return null;
  }

  // =====================================================================================
  // Fire

  private fire(sys: CombatSystem, out: InputFrame, tgt: Fighter | null): void {
    const f = this.f;
    const s = f.s;
    const p = this.p;
    let fire = false;
    const alt = this.wantAlt || (this.shieldT > 0 && f.weapon === WeaponId.Buzzhound);
    this.wantAlt = false;
    const visible = tgt !== null && this.lostT === 0;
    // An alt fire this tick (orb, shard, burst) needs the primary released: weapons
    // give the primary priority while it is held.
    if (alt) {
      this.press(out, false, true);
      return;
    }
    if (!this.t.shootBack) {
      this.press(out, false, false);
      return;
    }
    // Sprocket keeps banking saws at a target that just broke line of sight.
    if (tgt && !visible && this.lostT < p.memory && this.personality.signature === 'bankSaws' && f.weapon === WeaponId.Buzzhound && f.refireT <= 0) {
      this.press(out, true, false);
      return;
    }
    if (!tgt || !visible) {
      // Let a charge go rather than hold it forever.
      this.press(out, false, alt);
      return;
    }
    const d = Math.hypot(tgt.s.x - s.x, tgt.s.y - s.y, tgt.s.z - s.z);
    // On target: within the target's angular size plus a skill cone.
    const ex = s.x;
    const ey = s.y + s.height - 0.18;
    const ez = s.z;
    const sig = this.signatureAim(sys, tgt);
    const ax = sig ? sig.x : tgt.s.x;
    const ay = sig ? sig.y : tgt.s.y + tgt.s.height * 0.55;
    const az = sig ? sig.z : tgt.s.z;
    const wantYaw = Math.atan2(-(ax - ex), -(az - ez));
    const wantPitch = Math.atan2(ay - ey, Math.hypot(ax - ex, az - ez));
    let dy = wantYaw - s.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const dp = wantPitch - s.pitch;
    const cone = Math.atan2(0.6, Math.max(1, d)) + p.fireCone * DEG + (sig ? 0.03 : 0);
    const onTarget = Math.abs(dy) < cone && Math.abs(dp) < cone * 1.5;
    const ready = this.seenT >= p.reaction;
    const w = f.weapon;

    if (this.vexJump) {
      // Vex: aim at the floor and fire the Doorbreaker to vault at the enemy.
      if (s.pitch < -0.9 && s.grounded) {
        this.press(out, true, false);
        this.vexJump = false;
        this.stats.combos++;
      } else if (!s.grounded) this.vexJump = false;
      else this.press(out, false, false);
      return;
    }

    switch (w) {
      case WeaponId.Gauntlet: {
        // Charge while closing in; release in reach (or tap when already close).
        const reach = sys.t.gauntlet.range + 0.3;
        if (f.charge >= 0) fire = !(d < reach && (f.charge >= sys.t.gauntlet.chargeTime - 1e-6 || d < reach - 0.6)) && d < 8;
        else fire = ready && d < 6;
        break;
      }
      case WeaponId.PrismRail: {
        if (this.prismStage === 1) {
          // Shard is out: charge, then release through it once it is in line.
          fire = true;
          if (f.charge >= sys.t.rail.chargeTime - 1e-6) this.prismStage = 2;
          if (this.prismT > 1.5) this.prismStage = 0;
          break;
        }
        if (this.prismStage === 2) {
          fire = !onTarget;
          if (onTarget || this.prismT > 1.6) {
            if (onTarget) this.stats.combos++;
            this.prismStage = 0;
          }
          break;
        }
        // Hold the charge; release when full and on target.
        if (f.charge >= 0) fire = !(onTarget && ready && f.charge >= sys.t.rail.chargeTime - 1e-6);
        else fire = ready && f.refireT <= 0;
        break;
      }
      case WeaponId.Doorbreaker:
        fire = ready && onTarget && d < 16;
        break;
      case WeaponId.SwarmHive: {
        // Paint a few locks (more at higher tiers), then let go for the salvo.
        const want = Math.min(sys.t.swarm.maxLocks, 2 + Math.floor(this.tier / 2));
        if (f.charge >= 0) fire = f.lockCount < want && f.charge < 1.8 && visible;
        else fire = ready && onTarget && f.refireT <= 0 && f.salvoLeft === 0;
        break;
      }
      case WeaponId.DropCannon: {
        // Higher tiers wait for the beat (the music tells them, as it tells the player).
        const beatWait = this.tier >= 5 ? Math.abs(sys.beatOffset()) <= sys.t.drop.window * 0.9 : true;
        fire = ready && onTarget && d < sys.t.drop.range * 1.1 && (beatWait || sys.dropT > 0);
        break;
      }
      case WeaponId.GravityKnot:
        fire = ready && onTarget && d > 4 && d < 26;
        break;
      case WeaponId.LastLight:
        // Launch from a safe distance, then fly it (see pilot()).
        fire = ready && onTarget && d > sys.t.lastLight.radius * 0.8;
        break;
      case WeaponId.ArcLance:
        fire = ready && (onTarget || sig !== null) && d < sys.t.arc.range;
        if (sig && fire) {
          this.orbOut = false;
          this.stats.combos++;
        }
        break;
      default:
        fire = ready && onTarget;
    }
    this.press(out, fire, alt);
  }

  private press(out: InputFrame, fire: boolean, alt: boolean): void {
    if (fire) {
      out.held |= bit(Action.Fire);
      if (!this.fireHeldPrev) out.pressed |= bit(Action.Fire);
    } else if (this.fireHeldPrev) out.released |= bit(Action.Fire);
    if (alt) {
      out.held |= bit(Action.AltFire);
      if (!this.altHeldPrev) out.pressed |= bit(Action.AltFire);
    } else if (this.altHeldPrev) out.released |= bit(Action.AltFire);
    this.fireHeldPrev = fire;
    this.altHeldPrev = alt;
  }

  // =====================================================================================
  // Sensing helpers

  private floorBelow(sys: CombatSystem, x: number, y: number, z: number): boolean {
    return sys.traceWorld(x, y + 0.2, z, 0, -1, 0, 14) < 14;
  }

  /** Floor within `depth` below (x, y, z), and not under the lava (Floor is Lava). */
  private floorAhead(sys: CombatSystem, x: number, y: number, z: number, depth: number): boolean {
    const d = sys.traceWorld(x, y + 1, z, 0, -1, 0, depth);
    return d < depth && y + 1 - d > sys.hazardY + 0.2;
  }

  /** Floor within 7 m below every point 3 m and 6 m out along the eight compass
   *  directions: a strafing jump or a dodge (14 m/s for ~0.45 s) carries about 6 m. */
  private safeAround(sys: CombatSystem): boolean {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      if (!this.safeDir(sys, Math.cos(a), Math.sin(a))) return false;
    }
    return true;
  }

  /** Floor below 2, 4 and 6 m along the unit direction (x, z): the reach of a dodge. */
  private safeDir(sys: CombatSystem, x: number, z: number): boolean {
    const s = this.f.s;
    for (let r = 2; r <= 6; r += 2) if (!this.floorAhead(sys, s.x + x * r, s.y, s.z + z * r, 7)) return false;
    return true;
  }

  private visible(sys: CombatSystem, o: Fighter): boolean {
    const s = this.f.s;
    return sys.world.lineOfSight(s.x, s.y + s.height - 0.18, s.z, o.s.x, o.s.y + o.s.height * 0.6, o.s.z, sys.hit);
  }

  // =====================================================================================
  // Decisions (10 Hz)

  private decide(sys: CombatSystem): void {
    const f = this.f;
    const s = f.s;
    const rng = this.rng;
    const p = this.p;
    const pers = this.personality;
    if (!this.home) this.home = { x: s.x, z: s.z };
    const DT = DECIDE_EVERY / 60;

    // ---- Target: best visible enemy (near, weak, in front), cloaked only up close ----
    let best = -1;
    let bestScore = -Infinity;
    const fx = -Math.sin(s.yaw);
    const fz = -Math.cos(s.yaw);
    for (const o of sys.fighters) {
      if (!o.alive || !sys.enemies(f, o)) continue;
      const dx = o.s.x - s.x;
      const dy = o.s.y - s.y;
      const dz = o.s.z - s.z;
      const d = Math.hypot(dx, dy, dz);
      if (d > (o.cloak > 0 ? 6 : 60)) continue;
      if (!this.visible(sys, o)) continue;
      const facing = (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1);
      // Bots notice what is in front far more than what is behind them.
      if (facing < -0.2 && d > 12 && o.id !== this.target) continue;
      const score = -d / 20 + facing * 0.5 - (o.s.health + o.armor) / 300 + (o.id === this.target ? 0.6 : 0) + (o.markT > 0 && o.markBy === f.id ? 0.5 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = o.id;
      }
    }
    // Marked targets are visible through walls to their marker.
    if (best < 0) {
      for (const o of sys.fighters) {
        if (o.alive && o.markT > 0 && o.markBy === f.id && sys.enemies(f, o)) best = o.id;
      }
    }
    if (best >= 0) {
      if (best !== this.target) {
        this.seenT = 0;
        this.hn = 0;
      } else this.seenT += DT;
      this.target = best;
      this.lostT = 0;
      const o = sys.fighters[best]!;
      this.lastX = o.s.x;
      this.lastY = o.s.y + 1;
      this.lastZ = o.s.z;
    } else if (this.target >= 0) {
      this.lostT += DT;
      const o = sys.fighters[this.target]!;
      if (this.lostT > p.memory || !o.alive) {
        this.target = -1;
        this.seenT = 0;
      }
    }
    const tgt = this.target >= 0 ? sys.fighters[this.target]! : null;
    const visible = tgt !== null && this.lostT === 0;

    // ---- Strafe rhythm, aim error kick ----
    this.strafeT -= DT;
    if (this.strafeT <= 0) {
      this.strafeDir = rng.chance(0.5) ? 1 : -1;
      this.strafeT = rng.range(0.35, 1.3) / (0.5 + p.strafe);
    }
    const e = p.aimError * DEG;
    this.errVy = rng.range(-e, e) * 3;
    this.errVp = rng.range(-e, e) * 1.5;

    // ---- Evasion: read incoming projectiles ----
    if (s.grounded && p.evade > 0 && this.edgeMode === 0) this.evade(sys);

    // ---- Fight moves ----
    if (visible && tgt && s.grounded && this.edgeMode === 0) {
      const d = Math.hypot(tgt.s.x - s.x, tgt.s.z - s.z);
      if (this.safeAround(sys)) {
        if (rng.chance(0.03 + 0.05 * p.strafe * pers.strafe)) this.wantJump = true;
        else if (rng.chance(0.02 * p.strafe)) this.dodgeToward(-(tgt.s.z - s.z) * this.strafeDir, (tgt.s.x - s.x) * this.strafeDir);
      }
      // Vex: shotgun-jump at the enemy from mid range.
      if (pers.signature === 'shotgunJump' && f.weapon === WeaponId.Doorbreaker && d > 9 && d < 22 && this.sigCd <= 0 && f.refireT <= 0 && f.ammo[WeaponId.Doorbreaker]! > 3 && this.safeAround(sys)) {
        this.vexJump = true;
        this.sigCd = 3;
      }
    }

    // ---- Combos (tier >= 6, or the bot's signature) ----
    if (visible && tgt) this.combos(sys, tgt);
    if (this.prismStage > 0) this.prismT += DT;

    // ---- Weapon choice ----
    this.chooseWeapon(sys, tgt);

    // ---- Celebrations and clumsiness ----
    if (pers.clumsy > 0 && !tgt && s.grounded && this.clumsyT <= 0 && rng.chance((pers.clumsy / 600) * 2)) {
      // Only off a ledge with a floor somewhere below (a pratfall, not a suicide).
      const ax = s.x - Math.sin(s.yaw) * 2.5;
      const az = s.z - Math.cos(s.yaw) * 2.5;
      if (!this.floorAhead(sys, ax, s.y, az, 2) && this.floorBelow(sys, ax, s.y - 1, az)) this.clumsyT = 0.6;
    }

    // ---- Utility: choose the goal ----
    const nav = this.nav;
    if (!nav) return;
    const from = nav.index.nearest(s.x, s.y, s.z);
    if (from < 0) return;
    this.chooseGoal(sys, nav, from, tgt, visible);
  }

  private evade(sys: CombatSystem): void {
    const f = this.f;
    const s = f.s;
    const cy = s.y + s.height * 0.5;
    for (const pr of sys.projectiles) {
      if (!pr.active || pr.stuck || pr.owner === f.id || pr.kind === ProjKind.Shard) continue;
      const owner = pr.owner >= 0 ? sys.fighters[pr.owner] : undefined;
      if (owner && !sys.enemies(f, owner)) continue;
      const rx = s.x - pr.x;
      const ry = cy - pr.y;
      const rz = s.z - pr.z;
      const v2 = pr.vx * pr.vx + pr.vy * pr.vy + pr.vz * pr.vz;
      if (v2 < 1) continue;
      // Time of closest approach and the miss distance at that time.
      const tc = (rx * pr.vx + ry * pr.vy + rz * pr.vz) / v2;
      if (tc < 0.05 || tc > 0.7) continue;
      const mx = pr.x + pr.vx * tc - s.x;
      const my = pr.y + pr.vy * tc - cy;
      const mz = pr.z + pr.vz * tc - s.z;
      const miss = Math.hypot(mx, my, mz);
      const danger = pr.kind === ProjKind.Orb ? sys.t.arc.orbRadius : 1.4;
      if (miss > danger) continue;
      if (!this.rng.chance(this.p.evade)) return;
      // Dodge perpendicular to the projectile, away from where it passes.
      const vl = Math.sqrt(v2);
      let px = -pr.vz / vl;
      let pz = pr.vx / vl;
      if (px * mx + pz * mz > 0) {
        px = -px;
        pz = -pz;
      }
      if (!this.safeDir(sys, px, pz)) {
        px = -px;
        pz = -pz;
        if (!this.safeDir(sys, px, pz)) return;
      }
      this.dodgeToward(px, pz);
      this.stats.evades++;
      return;
    }
    // Enemy rail charging at me: a good player dodges the line.
    for (const o of sys.fighters) {
      if (!o.alive || !sys.enemies(f, o) || o.weapon !== WeaponId.PrismRail || o.charge < 0.35) continue;
      if (!this.rng.chance(this.p.evade * 0.3)) continue;
      const dx = s.x - o.s.x;
      const dz = s.z - o.s.z;
      const d = Math.hypot(dx, dz) || 1;
      const side = this.strafeDir;
      if (this.safeDir(sys, (-dz / d) * side, (dx / d) * side)) {
        this.dodgeToward((-dz / d) * side, (dx / d) * side);
        this.stats.evades++;
      }
      return;
    }
  }

  private combos(sys: CombatSystem, tgt: Fighter): void {
    const f = this.f;
    const s = f.s;
    const p = this.p;
    const pers = this.personality;
    const d = Math.hypot(tgt.s.x - s.x, tgt.s.y - s.y, tgt.s.z - s.z);
    const w = f.weapon;
    const combo = p.combos || false;
    // Arc Lance: throw an orb at the enemy, then beam it (Overload).
    if (w === WeaponId.ArcLance && (combo || pers.signature === 'overloadBait') && !this.orbOut && d > 6 && d < 18 && f.altRefireT <= 0 && f.ammo[WeaponId.ArcLance]! > 20 && this.seenT > this.p.reaction) {
      this.wantAlt = true;
      this.orbOut = true;
    }
    if (this.orbOut) {
      let any = false;
      for (const pr of sys.projectiles) if (pr.active && pr.kind === ProjKind.Orb && pr.owner === f.id) any = true;
      if (!any) this.orbOut = false;
    }
    // Prism Rail: shard at the enemy, charge, then rail through the shard (five beams).
    if (w === WeaponId.PrismRail && (combo || pers.signature === 'prismAmbush') && this.prismStage === 0 && d > 14 && d < 45 && f.altRefireT <= 0 && f.charge < 0 && f.refireT <= 0 && f.ammo[WeaponId.PrismRail]! >= 2 && this.seenT > this.p.reaction) {
      this.wantAlt = true;
      this.prismStage = 1;
      this.prismT = 0;
    }
    // Tally burst marks the target (it then shows through walls).
    if (w === WeaponId.Tally && combo && d > 8 && d < 35 && f.altRefireT <= 0 && this.rng.chance(0.15)) this.wantAlt = true;
    // Lumen leaves echoes as decoys; tier 6+ bots echo an Arc Orb for a delayed Overload.
    if (w === WeaponId.EchoRepeater && f.echoCdT <= 0 && f.ammo[WeaponId.EchoRepeater]! > sys.t.echo.ammo + 10 && (pers.signature === 'cloakFlank' || combo) && this.rng.chance(0.2)) this.wantAlt = true;
    // Buzzhound shield up when something is about to hit us up close.
    if (w === WeaponId.Buzzhound && combo && f.shieldBrokenT <= 0) {
      for (const pr of sys.projectiles) {
        if (!pr.active || pr.owner === f.id || pr.stuck || pr.kind === ProjKind.Shard) continue;
        if (Math.hypot(pr.x - s.x, pr.y - s.y - 1, pr.z - s.z) < 4) {
          this.shieldT = 0.4;
          break;
        }
      }
    }
  }

  private chooseWeapon(sys: CombatSystem, tgt: Fighter | null): void {
    const f = this.f;
    if (f.charge >= 0 || this.prismStage > 0 || this.vexJump || f.beam) return;
    const d = tgt ? Math.hypot(tgt.s.x - f.s.x, tgt.s.y - f.s.y, tgt.s.z - f.s.z) : this.personality.range;
    let bestW = f.switchTo;
    let bestS = this.weaponScore(sys, f.switchTo, d) + 0.15;
    for (const w of WEAPON_IDS) {
      if (!(f.owned & (1 << w)) || !sys.hasAmmo(f, w, 2)) continue;
      const sc = this.weaponScore(sys, w, d);
      if (sc > bestS) {
        bestS = sc;
        bestW = w;
      }
    }
    if (bestW !== f.switchTo) this.wantWeapon = bestW;
  }

  private weaponScore(sys: CombatSystem, w: WeaponId, d: number): number {
    const f = this.f;
    if (!(f.owned & (1 << w)) || !sys.hasAmmo(f, w, 1)) return -1;
    let fit: number;
    switch (w) {
      case WeaponId.Gauntlet:
        fit = d < 2.5 ? 0.9 : 0.05;
        break;
      case WeaponId.Tally:
        fit = f.twin ? 0.55 : 0.42;
        break;
      case WeaponId.Doorbreaker:
        fit = d < 8 ? 1 : d < 14 ? 0.55 : 0.15;
        break;
      case WeaponId.Buzzhound:
        fit = d > 3 && d < 22 ? 0.8 : 0.3;
        break;
      case WeaponId.ArcLance:
        fit = d < 24 ? 0.85 : 0.2;
        break;
      case WeaponId.PrismRail:
        fit = d > 14 ? 1 : 0.5;
        break;
      case WeaponId.GravityKnot:
        fit = d > 5 && d < 20 ? 0.75 : 0.25;
        break;
      case WeaponId.SwarmHive:
        fit = d > 8 ? 0.85 : 0.4;
        break;
      case WeaponId.EchoRepeater:
        fit = d < 30 ? 0.72 : 0.45;
        break;
      case WeaponId.DropCannon:
        fit = d < 11 ? 0.95 : d < 16 ? 0.5 : 0.1;
        break;
      case WeaponId.LastLight:
        fit = 3;
        break;
      default:
        // Chrono Mortar and Magnet Harpoon are utilities, not duelling weapons for bots.
        fit = 0;
    }
    return fit + (w === this.personality.favourite ? 0.25 : 0);
  }

  // -------------------------------------------------------------------------------------
  // Utility goals

  private chooseGoal(sys: CombatSystem, nav: BotNav, from: number, tgt: Fighter | null, visible: boolean): void {
    const f = this.f;
    const s = f.s;
    const pers = this.personality;
    const p = this.p;
    const hp = s.health;
    const effective = hp + f.armor * 0.66;
    const hurt = effective < 50;

    let goal: Goal = Goal.Roam;
    let score = 0.12;
    let node = -1;
    let item = -1;

    // Items (and power-up timing for higher tiers).
    for (let i = 0; i < sys.items.length; i++) {
      const it = sys.items[i]!;
      const n = i < this.itemNodes.length ? this.itemNodes[i]! : nav.index.nearest(it.x, it.y, it.z);
      if (n < 0 || it.y < sys.hazardY + 0.2 || (this.badItemT[i] ?? 0) > 0) continue;
      const eta = nav.roughTime(from, n);
      // Gauntlet runner: only detour for pickups close at hand (the run is against the clock).
      if (this.objective && eta > (hurt ? 5 : 1.5)) continue;
      // ...and commit to the one picked (two pickups at similar range otherwise ping-pong).
      if (this.objective && this.goalItem >= 0 && i !== this.goalItem && this.pi < this.path.nodes.length) continue;
      const ready = it.respawnT === 0 || (p.itemTiming && it.respawnT < eta + 1 && it.respawnT < 12);
      if (!ready) continue;
      const v = this.itemValue(sys, it.code, it.sub);
      if (v <= 0) continue;
      // Everyone wants weapons; health, armour and power-ups depend on the personality.
      const focus = it.code === ItemCode.Weapon ? 0.75 + 0.25 * pers.itemFocus : it.code === ItemCode.Powerup ? 0.3 + 0.7 * pers.powerupFocus : 0.3 + 0.7 * pers.itemFocus;
      let sc = (v * focus) / (1 + eta / 8);
      if (hurt && (it.code === ItemCode.Health || it.code === ItemCode.Mega || it.code === ItemCode.Armor)) sc *= visible ? 2.2 : 1.6;
      if (sc > score) {
        score = sc;
        goal = hurt && visible ? Goal.Retreat : Goal.Item;
        node = n;
        item = i;
      }
    }

    // Attack: go to the target and fight at range.
    if (tgt) {
      const hpFrac = Math.min(1, effective / 100);
      const bare = (f.owned & ~((1 << WeaponId.Gauntlet) | (1 << WeaponId.Tally))) === 0;
      // The bot fights whatever its goal is; Attack is about walking toward the target,
      // which matters when it is out of range or out of sight.
      const dist = Math.hypot(tgt.s.x - s.x, tgt.s.z - s.z);
      const far = dist > this.preferredRange() + 6;
      let sc = 0.2 + pers.aggression * 0.5 + (hpFrac - 0.5) * 0.4 + (visible ? (far ? 0.1 : -0.2) : -0.3) - (bare ? 0.15 : 0);
      if (hurt) sc -= 0.25;
      if (sc > score) {
        score = sc;
        goal = Goal.Attack;
        node = nav.index.nearest(tgt.s.x, tgt.s.y, tgt.s.z);
        // Flankers approach from the side.
        if (pers.flank > 0.5 && node >= 0) {
          const dx = tgt.s.x - s.x;
          const dz = tgt.s.z - s.z;
          const d = Math.hypot(dx, dz) || 1;
          const side = this.strafeDir * 7;
          const alt = nav.index.nearest(tgt.s.x + (-dz / d) * side, tgt.s.y, tgt.s.z + (dx / d) * side);
          if (alt >= 0) node = alt;
        }
        item = -1;
      }
    }

    // Hunt the leader: someone is running away with the match.
    if (!tgt) {
      let leader: Fighter | null = null;
      for (const o of sys.fighters) if (o.alive && sys.enemies(f, o) && (!leader || o.frags > leader.frags)) leader = o;
      if (leader && leader.frags >= f.frags + 3) {
        const sc = 0.2 + pers.aggression * 0.25;
        if (sc > score && Math.hypot(leader.s.x - s.x, leader.s.z - s.z) < 45) {
          score = sc;
          goal = Goal.Hunt;
          node = nav.index.nearest(leader.s.x, leader.s.y, leader.s.z);
          item = -1;
        }
      }
    }

    // Carrying the Last Light: go find someone to use it on (the nearest enemy).
    if (f.owned & (1 << WeaponId.LastLight) && !tgt) {
      let near: Fighter | null = null;
      let nd = Infinity;
      for (const o of sys.fighters) {
        if (!o.alive || !sys.enemies(f, o)) continue;
        const d = Math.hypot(o.s.x - s.x, o.s.z - s.z);
        if (d < nd) {
          nd = d;
          near = o;
        }
      }
      if (near) {
        score = 2;
        goal = Goal.Hunt;
        item = -1;
        node = nav.index.nearest(near.s.x, near.s.y, near.s.z);
      }
    }

    // Objective modes: the core, the base or the hill competes with everything above.
    if (this.modeGoal) {
      this.modeGoal(this.mg);
      if (this.mg.node >= 0 && this.mg.score > score) {
        score = this.mg.score;
        goal = Goal.Objective;
        node = this.mg.node;
        item = -1;
      }
    }

    // Perch: snipers hold the high ground.
    if (pers.perch > 0 && !this.objective && goal !== Goal.Objective && !(f.owned & (1 << WeaponId.LastLight)) && nav.perches.length && !hurt) {
      const sc = 0.15 + pers.perch * 0.45;
      if (sc > score) {
        score = sc;
        goal = Goal.Perch;
        item = -1;
        const atPerch = nav.perches.includes(from);
        node = atPerch ? from : this.goal === Goal.Perch && this.goalNode >= 0 ? this.goalNode : nav.perches[this.rng.int(0, nav.perches.length - 1)]!;
      }
    }

    // Hysteresis: keep the current goal unless the new one is clearly better.
    const pathDone = this.pi >= this.path.nodes.length;
    if (goal !== this.goal || item !== this.goalItem) {
      if (!pathDone && score < this.goalScore + 0.1 && this.goal !== Goal.None) {
        this.goalScore *= 0.98;
        return;
      }
    }
    if (goal === Goal.Roam && this.objective) {
      // Gauntlet runner: roaming means pressing on to the next room.
      const o = this.objective();
      if (o >= 0) node = o;
    } else if (goal === Goal.Roam && (pathDone || this.goal !== Goal.Roam)) {
      // A few tries for a roam goal above the lava (Floor is Lava); usually the first.
      for (let k = 0; k < 6; k++) {
        node = nav.goals[this.rng.int(0, nav.goals.length - 1)]!;
        if (nav.nav.y(node) > sys.hazardY + 0.2) break;
      }
    }
    else if (goal === Goal.Roam) return;
    if (node < 0) return;
    this.goal = goal;
    this.goalScore = score;
    this.goalItem = item;
    // Re-path when the goal node moved, or the path ran out; attack/hunt refresh each second.
    // Moving targets (fighters, a carried core) refresh each second.
    const refresh = (goal === Goal.Attack || goal === Goal.Hunt || goal === Goal.Objective) && this.pathAge > 1;
    if (node !== this.goalNode || pathDone || refresh) {
      this.goalNode = node;
      if (node === from) {
        this.resetPath();
        return;
      }
      if (this.edgeMode !== 0) return; // never re-path mid-gap or mid-pad
      const path = nav.path(from, node);
      if (path.nodes.length > 1) {
        this.stats.paths++;
        this.path = path;
        this.pi = 1;
        this.pathAge = 0;
        this.stuckT = 0;
        this.lastProgress = Infinity;
      } else {
        // No route (out of the planner's reach from here): set the item aside for a
        // while and drop the goal, so the next decision picks something else.
        if (item >= 0) this.badItemT[item] = 8;
        this.goal = Goal.None;
        this.goalScore = 0;
        this.goalNode = -1;
      }
    }
  }

  private itemValue(sys: CombatSystem, code: number, sub: number): number {
    const f = this.f;
    const t = sys.t;
    switch (code) {
      case ItemCode.Health:
        return f.s.health < t.maxHealth ? 0.9 * (1 - f.s.health / t.maxHealth) + 0.05 : 0;
      case ItemCode.Mega:
        return f.s.health < t.overchargeMax ? 0.35 + 0.6 * (1 - f.s.health / t.overchargeMax) : 0;
      case ItemCode.Armor:
        return f.armor < t.maxArmor ? 0.15 + 0.55 * (1 - f.armor / t.maxArmor) : 0;
      case ItemCode.Ammo: {
        let need = 0;
        for (const w of WEAPON_IDS) {
          const info = WEAPON_INFO[w]!;
          if (info.maxAmmo && f.owned & (1 << w)) need = Math.max(need, 1 - f.ammo[w]! / info.maxAmmo);
        }
        return need * 0.4;
      }
      case ItemCode.Weapon: {
        if (sub === WeaponId.Tally) return f.twin ? 0 : 0.3;
        if (sub === WeaponId.ChronoMortar || sub === WeaponId.MagnetHarpoon) return f.owned & (1 << sub) ? 0 : 0.15;
        const fav = sub === this.personality.favourite ? 0.45 : 0;
        // Holding only the spawn weapons makes any real weapon urgent.
        const bare = (f.owned & ~((1 << WeaponId.Gauntlet) | (1 << WeaponId.Tally))) === 0;
        if (!(f.owned & (1 << sub))) return 0.6 + fav + (bare ? 0.45 : 0);
        const info = WEAPON_INFO[sub]!;
        return f.ammo[sub]! < info.maxAmmo * 0.5 ? 0.25 + fav * 0.3 : 0;
      }
      case ItemCode.Powerup:
        return 0.8 + (this.personality.signature === 'cloakFlank' && sub === 1 ? 0.3 : 0);
      case ItemCode.Super:
        return 1.6;
      case ItemCode.Crate:
        return f.modT > 0 ? 0 : 0.35;
    }
    return 0;
  }
}

/** Projectile speed of a weapon's primary fire (0 = hitscan or melee). */
function projectileSpeed(sys: CombatSystem, w: number): number {
  const t = sys.t;
  return w === WeaponId.Tally ? t.tally.speed : w === WeaponId.Buzzhound ? t.buzzhound.speed : w === WeaponId.GravityKnot ? t.knot.speed : w === WeaponId.SwarmHive ? t.swarm.rocketSpeed : w === WeaponId.ChronoMortar ? t.mortar.speed : 0;
}

/** Gravity acting on a weapon's lobbed projectile (0 = flies straight). */
function lobGravity(sys: CombatSystem, w: number): number {
  const g = sys.mt.gravity * sys.controller.gravityScale;
  return w === WeaponId.GravityKnot ? g * sys.t.knot.gravity : w === WeaponId.ChronoMortar ? g : 0;
}

// =======================================================================================
// Gap jumping, shared by the brain and the planner so the plan matches the execution.

const GAP_JUMP = 1;
const GAP_DODGE = 2;
const GAP_TOOKOFF = 4;
const GAP_DOUBLE = 8;
const GAP_BRAKE = 16;

/**
 * One tick of gap technique (the same rules the generator's traversal validator used):
 * run at the target; at the lip (no floor 0.7 m ahead) jump (hop, jump) or dodge (dodge);
 * then, except for a hop, jump again at the top of the arc; brake once over the target.
 */
function gapInput(sys: CombatSystem, s: PlayerState, tech: number, before: boolean, doubled: boolean, wx: number, wz: number, dh: number): number {
  let r = 0;
  if (before) {
    if (s.grounded && sys.traceWorld(s.x + wx * 0.7, s.y + 1, s.z + wz * 0.7, 0, -1, 0, 3) >= 3) r |= (tech === 2 ? GAP_DODGE : GAP_JUMP) | GAP_TOOKOFF;
    else if (!s.grounded && s.vy < -1) r |= GAP_TOOKOFF;
    return r;
  }
  if (!s.grounded && !doubled && s.vy <= 0.5) r |= GAP_JUMP | GAP_DOUBLE;
  if (!s.grounded && dh < 1) r |= GAP_BRAKE;
  return r;
}

let planState: PlayerState | null = null;
const planFrame = emptyFrame();

/**
 * Find the technique that lands a gap edge a -> b by simulating each with the real
 * controller (about a millisecond per edge, once per edge per map). The generator
 * proved the edge with one of these techniques but does not store which.
 */
export function planGap(sys: CombatSystem, nav: BotNav, a: number, b: number): number {
  const g = nav.nav;
  const ctl = sys.controller;
  const gs = ctl.gravityScale;
  ctl.gravityScale = 1;
  const bx = g.x(b);
  const by = g.y(b);
  const bz = g.z(b);
  let found = -1;
  for (const tech of [1, 2, 0]) {
    const s = (planState ??= makePlayerState(sys.level, sys.mt));
    Object.assign(s, makePlayerState(sys.level, sys.mt), { x: g.x(a), y: g.y(a) + 0.02, z: g.z(a) });
    s.yaw = Math.atan2(-(bx - s.x), -(bz - s.z));
    let before = true;
    let doubled = tech === 0;
    let air = false;
    for (let t = 0; t < 360; t++) {
      const dx = bx - s.x;
      const dz = bz - s.z;
      const dh = Math.hypot(dx, dz) || 1e-6;
      let wx = dx / dh;
      let wz = dz / dh;
      const r = gapInput(sys, s, tech, before, doubled, wx, wz, dh);
      if (r & GAP_TOOKOFF) before = false;
      if (r & GAP_DOUBLE) doubled = true;
      if (r & GAP_BRAKE) {
        wx = -s.vx;
        wz = -s.vz;
      }
      const f = planFrame;
      Object.assign(f, emptyFrame());
      const fx = -Math.sin(s.yaw);
      const fz = -Math.cos(s.yaw);
      const rx = Math.cos(s.yaw);
      const rz = -Math.sin(s.yaw);
      const wl = Math.hypot(wx, wz) || 1;
      f.moveY = (wx * fx + wz * fz) / wl;
      f.moveX = (wx * rx + wz * rz) / wl;
      if (r & GAP_JUMP) f.pressed = f.held = 1 << Action.Jump;
      if (r & GAP_DODGE) {
        f.pressed = 1 << Action.Dodge;
        f.dodgeY = f.moveY;
        f.dodgeX = f.moveX;
      }
      ctl.step(s, f, 1 / 60);
      if (!before) {
        if (!s.grounded) air = true;
        else if (air) {
          if (Math.hypot(bx - s.x, bz - s.z) < 2.5 && Math.abs(s.y - by) < 1) found = tech;
          break;
        }
      }
      if (s.y < by - 8 || (before && t > 240)) break;
    }
    if (found >= 0) break;
  }
  ctl.gravityScale = gs;
  return found;
}
