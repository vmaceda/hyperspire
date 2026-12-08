/**
 * Gauntlet Run enemies (Phase 5). Every enemy is a combat Fighter on team 1 with a few
 * flags (see Fighter: enemy, hitScale, anchored, flyer, frontShield, dmgScale), driven
 * by an EnemyBrain that writes an InputFrame like a player would, so all thirteen
 * weapons, mods and effects work on them unchanged.
 *
 *   Drone Swarm    fragile, fast flyers in packs of three; circle the player at 6-9 m,
 *                  3 m up, and pepper them. Standing still makes them land their shots.
 *   Turret Pod     anchored on high ground; 85% of damage from the front is blocked:
 *                  flank it or go over it.
 *   Shield Brute   heavy walker (no Harpoon yank), 75% front shield, Doorbreaker at
 *                  close range: flank it, or knock it off a ledge.
 *   Blink Stalker  every few seconds plays a rising tell (a Gauntlet event), then
 *                  0.8 s later blinks 2.5 m behind the player and punches.
 *   Sniper Spire   anchored, charges a Prism Rail for 1.6 s with a visible line
 *                  (rendered from its charge), then fires.
 *   Mine Layer     walks the course, seeding proximity mines (see GauntletRun) that
 *                  Arc Lance beams and explosions chain-detonate.
 *   Construct      the boss (see GauntletRun.boss): anchored, building-sized.
 */
import type { InputFrame } from '../../input/actions';
import { Action, bit } from '../../input/actions';
import type { BotNav, NavPath } from '../../ai/botNav';
import type { Rng } from '../../core/rng';
import type { CombatSystem } from '../combat/combat';
import { WEAPON_INFO, WeaponId } from '../combat/config';
import type { Fighter } from '../combat/types';

export const EnemyKind = { Drone: 0, Turret: 1, Brute: 2, Stalker: 3, Sniper: 4, MineLayer: 5, Construct: 6 } as const;
export type EnemyKind = (typeof EnemyKind)[keyof typeof EnemyKind];
export const ENEMY_KINDS = 6; // the six wave enemies (the Construct is separate)

export interface EnemyDef {
  name: string;
  health: number;
  armor: number;
  weapon: WeaponId;
  dmgScale: number;
  hitScale: number;
  height: number;
  anchored: boolean;
  flyer: boolean;
  heavy: boolean;
  frontShield: number;
  /** Walk/fly speed scale (walkers: input magnitude; drones: m/s). */
  speed: number;
  /** Aim error (degrees) and turn rate (degrees per second). */
  aimError: number;
  turnRate: number;
  /** Engage range (m). */
  range: number;
  /** Director budget cost and score value. */
  cost: number;
  score: number;
}

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  [EnemyKind.Drone]: { name: 'Drone', health: 22, armor: 0, weapon: WeaponId.Tally, dmgScale: 0.3, hitScale: 0.8, height: 0.9, anchored: false, flyer: true, heavy: false, frontShield: 0, speed: 10, aimError: 7, turnRate: 300, range: 26, cost: 1, score: 50 },
  [EnemyKind.Turret]: { name: 'Turret Pod', health: 120, armor: 0, weapon: WeaponId.Buzzhound, dmgScale: 0.3, hitScale: 1.2, height: 1.6, anchored: true, flyer: false, heavy: true, frontShield: 0.85, speed: 0, aimError: 4, turnRate: 70, range: 40, cost: 2, score: 120 },
  [EnemyKind.Brute]: { name: 'Shield Brute', health: 260, armor: 0, weapon: WeaponId.Doorbreaker, dmgScale: 0.45, hitScale: 1.35, height: 2.3, anchored: false, flyer: false, heavy: true, frontShield: 0.75, speed: 0.6, aimError: 5, turnRate: 120, range: 9, cost: 3, score: 200 },
  [EnemyKind.Stalker]: { name: 'Blink Stalker', health: 80, armor: 0, weapon: WeaponId.Gauntlet, dmgScale: 0.6, hitScale: 1, height: 1.8, anchored: false, flyer: false, heavy: false, frontShield: 0, speed: 0.9, aimError: 3, turnRate: 400, range: 3, cost: 2, score: 150 },
  [EnemyKind.Sniper]: { name: 'Sniper Spire', health: 90, armor: 0, weapon: WeaponId.PrismRail, dmgScale: 0.35, hitScale: 1.1, height: 3, anchored: true, flyer: false, heavy: true, frontShield: 0, speed: 0, aimError: 1.5, turnRate: 60, range: 90, cost: 2.5, score: 160 },
  [EnemyKind.MineLayer]: { name: 'Mine Layer', health: 70, armor: 0, weapon: WeaponId.Tally, dmgScale: 0.25, hitScale: 1, height: 1.5, anchored: false, flyer: false, heavy: false, frontShield: 0, speed: 0.7, aimError: 9, turnRate: 160, range: 20, cost: 1.5, score: 100 },
  [EnemyKind.Construct]: { name: "Foreman's Construct", health: 2600, armor: 0, weapon: WeaponId.PrismRail, dmgScale: 0.35, hitScale: 7, height: 11, anchored: true, flyer: false, heavy: true, frontShield: 0, speed: 0, aimError: 2, turnRate: 50, range: 120, cost: 0, score: 5000 },
};

/** Turn the fighter into a fresh enemy of `kind` at (x, y, z). */
export function makeEnemy(sys: CombatSystem, f: Fighter, kind: EnemyKind, x: number, y: number, z: number, yaw: number): void {
  const d = ENEMIES[kind];
  sys.loadout(f);
  f.enemy = kind;
  f.name = d.name;
  f.team = 1;
  f.bot = true;
  f.noRespawn = true;
  f.anchored = d.anchored;
  f.flyer = d.flyer;
  f.heavy = d.heavy;
  f.hitScale = d.hitScale;
  f.frontShield = d.frontShield;
  f.dmgScale = d.dmgScale;
  f.owned = 1 << d.weapon;
  f.ammo[d.weapon] = 9999;
  f.weapon = f.switchTo = d.weapon;
  f.switchT = 0;
  f.charge = -1;
  f.s.health = d.health;
  f.armor = d.armor;
  f.s.height = d.height;
  f.s.x = x;
  f.s.y = y;
  f.s.z = z;
  f.s.vx = f.s.vy = f.s.vz = 0;
  f.s.yaw = yaw;
  f.s.pitch = 0;
  f.s.grounded = !d.flyer;
  f.alive = true;
  f.deadT = 0;
  f.protectT = 0;
  f.lastAttacker = -1;
  Object.assign(f.prev, f.s);
  void WEAPON_INFO;
}

const FIRE = bit(Action.Fire);
const DEG = Math.PI / 180;

/**
 * One brain per enemy fighter slot. Stateless between enemies except what `reset`
 * clears; deterministic (its RNG is a fork of the run's).
 */
export class EnemyBrain {
  private path: NavPath = { nodes: [], kinds: [] };
  private pi = 0;
  private repathT = 0;
  private fireHeld = false;
  private orbit = 1;
  private blinkT = 0;
  /** Stalker tell: seconds until the blink (>= 0 while telling). */
  tellT = -1;
  private mineT = 0;
  private errYaw = 0;
  private errPitch = 0;
  private errT = 0;

  constructor(
    readonly f: Fighter,
    private readonly rng: Rng,
    private readonly nav: BotNav | null,
  ) {}

  reset(): void {
    this.path = { nodes: [], kinds: [] };
    this.pi = 0;
    this.repathT = 0;
    this.fireHeld = false;
    this.orbit = this.rng.chance(0.5) ? 1 : -1;
    this.blinkT = 3 + this.rng.range(0, 3);
    this.tellT = -1;
    this.mineT = 2 + this.rng.range(0, 2);
    this.errT = 0;
  }

  /**
   * Fill `out` for this tick. `target` is the contestant to fight (null: idle).
   * Returns a mine drop position request via onMine, a blink via onBlink.
   */
  think(sys: CombatSystem, out: InputFrame, dt: number, target: Fighter | null, hooks: { mine: (f: Fighter) => void; tell: (f: Fighter) => void; blink: (f: Fighter) => void }): void {
    const f = this.f;
    const s = f.s;
    const d = ENEMIES[f.enemy as EnemyKind];
    out.moveX = out.moveY = out.lookYaw = out.lookPitch = 0;
    out.held = out.pressed = out.released = 0;
    out.dodgeX = out.dodgeY = 0;
    out.weapon = 0;
    if (!f.alive || !target || !target.alive) {
      if (f.flyer) s.vx = s.vy = s.vz = 0;
      this.release(out);
      return;
    }
    const tx = target.s.x;
    const ty = target.s.y + target.s.height * 0.55;
    const tz = target.s.z;
    const ex = s.x;
    const ey = s.y + s.height * 0.8;
    const ez = s.z;
    const dx = tx - ex;
    const dy = ty - ey;
    const dz = tz - ez;
    const dist = Math.hypot(dx, dy, dz) || 1;
    const hd = Math.hypot(dx, dz) || 1;
    const los = sys.world.lineOfSight(ex, ey, ez, tx, ty, tz, sys.hit);

    // ---- Aim: turn toward the target (plus a slowly wandering error), rate-limited ----
    this.errT -= dt;
    if (this.errT <= 0) {
      this.errT = 0.6;
      this.errYaw = this.rng.range(-1, 1) * d.aimError * DEG;
      this.errPitch = this.rng.range(-1, 1) * d.aimError * 0.5 * DEG;
    }
    const wantYaw = Math.atan2(-dx, -dz) + this.errYaw;
    const wantPitch = Math.atan2(dy, hd) + this.errPitch;
    let dyaw = wantYaw - s.yaw;
    dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
    const maxTurn = d.turnRate * DEG * dt;
    out.lookYaw = Math.max(-maxTurn, Math.min(maxTurn, dyaw));
    out.lookPitch = Math.max(-maxTurn, Math.min(maxTurn, wantPitch - s.pitch));
    if (f.flyer) {
      // Flyers have no controller: apply the view directly.
      s.yaw += out.lookYaw;
      s.pitch += out.lookPitch;
    }
    const onTarget = Math.abs(dyaw) < 8 * DEG;

    // ---- Movement by kind ----
    let wx = 0;
    let wz = 0;
    switch (f.enemy) {
      case EnemyKind.Drone: {
        // Orbit the target at 7.5 m, 3 m above its head; repel from other drones is
        // skipped (packs spread by their random orbit direction and speed).
        const r = 7.5;
        const ox = -dz / hd;
        const oz = dx / hd;
        const radial = (hd - r) / r; // > 0 too far: close in
        let vx = (dx / hd) * radial * d.speed + ox * this.orbit * d.speed * 0.8;
        let vz = (dz / hd) * radial * d.speed + oz * this.orbit * d.speed * 0.8;
        const vy = (target.s.y + 3 - s.y) * 2;
        const sp = Math.hypot(vx, vz);
        if (sp > d.speed) {
          vx *= d.speed / sp;
          vz *= d.speed / sp;
        }
        // Velocity eases toward the wish (knockback decays the same way).
        const k = Math.min(1, dt * 4);
        s.vx += (vx - s.vx) * k;
        s.vy += (Math.max(-6, Math.min(6, vy)) - s.vy) * k;
        s.vz += (vz - s.vz) * k;
        break;
      }
      case EnemyKind.Brute:
      case EnemyKind.MineLayer:
      case EnemyKind.Stalker: {
        const keep = f.enemy === EnemyKind.MineLayer ? 12 : 1.5;
        if (los && hd < 25) {
          if (hd > keep) {
            wx = dx / hd;
            wz = dz / hd;
          }
        } else this.follow(sys, target, dt, (x, z) => {
          wx = x;
          wz = z;
        });
        if (f.enemy === EnemyKind.Stalker) {
          this.blinkT -= dt;
          if (this.tellT >= 0) {
            this.tellT -= dt;
            if (this.tellT < 0) {
              hooks.blink(f);
              this.blinkT = 5 + this.rng.range(0, 3);
            }
          } else if (this.blinkT <= 0 && hd < 30 && hd > 4) {
            this.tellT = 0.8;
            hooks.tell(f);
          }
        }
        if (f.enemy === EnemyKind.MineLayer) {
          this.mineT -= dt;
          if (this.mineT <= 0 && s.grounded) {
            this.mineT = 3;
            hooks.mine(f);
          }
        }
        break;
      }
      default:
        break;
    }
    if (wx || wz) {
      // World wish -> input axes in the yaw frame (forward = -z rotated by yaw).
      const fx = -Math.sin(s.yaw);
      const fz = -Math.cos(s.yaw);
      out.moveY = (wx * fx + wz * fz) * d.speed;
      out.moveX = (wx * -fz + wz * fx) * d.speed;
    }

    // ---- Fire ----
    const inRange = dist < d.range;
    if (f.weapon === WeaponId.PrismRail) {
      // Hold to charge (the visible line), release when full.
      const full = f.charge >= sys.t.rail.chargeTime + 0.9;
      if (los && inRange && !full) this.hold(out);
      else this.release(out);
    } else if (f.weapon === WeaponId.Gauntlet) {
      if (los && dist < 3 && onTarget) this.tap(out);
      else this.release(out);
    } else if (los && inRange && onTarget) this.hold(out);
    else this.release(out);
  }

  private follow(sys: CombatSystem, target: Fighter, dt: number, set: (x: number, z: number) => void): void {
    const nav = this.nav;
    if (!nav) return;
    const s = this.f.s;
    this.repathT -= dt;
    if (this.repathT <= 0 || this.pi >= this.path.nodes.length) {
      this.repathT = 1;
      const a = nav.index.nearest(s.x, s.y, s.z);
      const b = nav.index.nearest(target.s.x, target.s.y, target.s.z);
      this.path = a >= 0 && b >= 0 ? nav.path(a, b) : { nodes: [], kinds: [] };
      this.pi = 1;
    }
    if (this.pi >= this.path.nodes.length) return;
    const n = this.path.nodes[this.pi]!;
    const nx = nav.nav.x(n) - s.x;
    const nz = nav.nav.z(n) - s.z;
    const l = Math.hypot(nx, nz);
    if (l < 0.8) {
      this.pi++;
      return;
    }
    set(nx / l, nz / l);
    void sys;
  }

  private hold(out: InputFrame): void {
    out.held |= FIRE;
    if (!this.fireHeld) out.pressed |= FIRE;
    this.fireHeld = true;
  }

  private release(out: InputFrame): void {
    if (this.fireHeld) out.released |= FIRE;
    this.fireHeld = false;
  }

  private tap(out: InputFrame): void {
    if (this.fireHeld) this.release(out);
    else this.hold(out);
  }
}
