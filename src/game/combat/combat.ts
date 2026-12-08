/**
 * CombatSystem: fighters, damage, frags, respawns, pickups, projectiles and area
 * effects, stepped at the fixed 60 Hz alongside movement. Weapon fire logic lives in
 * `weapons.ts` and calls back into the helpers here (trace, damage, splash, spawn).
 *
 * Determinism: no Math.random anywhere. Spread patterns are fixed and rotated per
 * shot; fighters, projectiles and items are always visited in index order; every
 * piece of state is plain data. Same inputs => same match.
 *
 * Damage maths (per hit, before armour):
 *   dmg *= 2 if the attacker has Fury Core; *0.5 for self-splash; *friendlyFire for teammates.
 *   Armour absorbs armorAbsorb (2/3) of the damage while it lasts:
 *     absorbed = min(armor / breakScale, dmg * armorAbsorb)   (Gauntlet breakScale = 2)
 *     armor   -= absorbed * breakScale;  health -= dmg - absorbed
 */
import { Action, isHeld, wasPressed, type InputFrame } from '../../input/actions';
import { makeRayHit, type CollisionWorld, type RayHit } from '../../world/collision';
import type { LevelDef } from '../../world/level';
import type { ItemDef, SpawnDef } from '../../world/gen/types';
import { MoveEvent, type PlayerController, type PlayerState } from '../movement/player';
import type { MovementTunables } from '../movement/tunables';
import { POWERUP_COUNT, PowerupId, WEAPON_INFO, WeaponId, type CombatTunables } from './config';
import { aimDir, rayCapsule } from './hits';
import {
  CombatEventType as E,
  EventFlag,
  ItemCode,
  makeFighter,
  ProjKind,
  type AreaEffect,
  type CombatEvent,
  type CombatEventType,
  type Fighter,
  type ItemState,
  type Projectile,
} from './types';
import { stepWeapon, weaponHolsterReset } from './weapons';

const MAX_PROJECTILES = 256;
const MAX_AREAS = 16;
const MAX_EVENTS = 512;
const EYE_DROP = 0.18;
/** Seconds a hit is remembered for crediting a knock-off (fall or hazard death). */
const CREDIT_WINDOW = 4;

export interface CombatSetup {
  spawns: SpawnDef[];
  items: ItemDef[];
  team: boolean;
}

export interface Vec3Out {
  x: number;
  y: number;
  z: number;
}

export class CombatSystem {
  readonly fighters: Fighter[] = [];
  readonly projectiles: Projectile[] = [];
  readonly areas: AreaEffect[] = [];
  readonly items: ItemState[] = [];
  readonly events: CombatEvent[] = [];
  eventCount = 0;
  time = 0;
  tick = 0;
  firstFragDone = false;
  /** Set while a fighter's movement is stepping (routes environmental damage). */
  private stepping: Fighter | null = null;
  private serial = 0;
  readonly hit: RayHit = makeRayHit();
  readonly dir: Vec3Out = { x: 0, y: 0, z: 0 };

  constructor(
    readonly world: CollisionWorld,
    readonly controller: PlayerController,
    readonly level: LevelDef,
    public t: CombatTunables,
    readonly mt: MovementTunables,
    readonly setup: CombatSetup,
  ) {
    for (let i = 0; i < MAX_PROJECTILES; i++) {
      this.projectiles.push({ active: false, kind: ProjKind.Bolt, owner: -1, x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0, life: 0, bounces: 0, damage: 0, stuck: false, mark: false, parried: false, serial: 0 });
    }
    for (let i = 0; i < MAX_AREAS; i++) this.areas.push({ active: false, owner: -1, x: 0, y: 0, z: 0, radius: 0, t: 0, dps: 0 });
    for (let i = 0; i < MAX_EVENTS; i++) this.events.push({ type: E.Shot, a: -1, b: -1, weapon: 0, value: 0, flags: 0, x: 0, y: 0, z: 0, x2: 0, y2: 0, z2: 0 });
    for (const it of setup.items) this.items.push(itemFromDef(it));
    controller.harpoonOnFire = false;
    controller.onDamage = (s, dmg) => {
      const f = this.stepping;
      if (f && f.s === s) this.envDamage(f, dmg);
    };
    controller.onFellOut = (s) => {
      const f = this.stepping;
      if (f && f.s === s) this.fellOut(f);
    };
  }

  // =====================================================================================
  // Fighters

  addFighter(name: string, team: number, bot: boolean, s: PlayerState): Fighter {
    const f = makeFighter(this.fighters.length, name, team, bot, s);
    this.fighters.push(f);
    this.loadout(f);
    return f;
  }

  /** Spawn loadout: Kinetic Gauntlet and Tally Pistol, full health, no armour. */
  loadout(f: Fighter): void {
    const t = this.t;
    f.owned = (1 << WeaponId.Gauntlet) | (1 << WeaponId.Tally);
    f.ammo.fill(0);
    f.weapon = WeaponId.Tally;
    f.switchTo = WeaponId.Tally;
    f.switchT = 0;
    f.lastWeapon = WeaponId.Gauntlet;
    f.twin = false;
    f.armor = 0;
    f.s.health = t.maxHealth;
    f.fury = f.cloak = f.jet = 0;
    f.s.airJumpsMax = 0;
    f.s.airJumps = 0;
    f.markT = 0;
    f.shieldBrokenT = 0;
    weaponHolsterReset(f);
  }

  eye(f: Fighter, out: Vec3Out): Vec3Out {
    out.x = f.s.x;
    out.y = f.s.y + f.s.height - EYE_DROP;
    out.z = f.s.z;
    return out;
  }

  aim(f: Fighter, out: Vec3Out): Vec3Out {
    return aimDir(f.s.yaw, f.s.pitch, out);
  }

  enemies(a: Fighter, b: Fighter): boolean {
    if (a === b) return false;
    if (!this.setup.team) return true;
    return a.team !== b.team;
  }

  // =====================================================================================
  // Step

  /** Advance one tick. `frames[i]` is fighter i's input this tick. */
  step(frames: InputFrame[], dt: number): void {
    this.eventCount = 0;
    this.tick++;
    this.time += dt;

    for (let i = 0; i < this.fighters.length; i++) {
      const f = this.fighters[i]!;
      const fr = frames[i]!;
      if (!f.alive) {
        f.deadT += dt;
        Object.assign(f.prev, f.s);
        const wants = wasPressed(fr, Action.Fire) || wasPressed(fr, Action.Jump);
        if (f.deadT >= this.t.respawnDelay && (f.bot || wants || f.deadT >= this.t.respawnForce)) this.respawn(f);
        continue;
      }
      if (!f.bot && fr.device !== 'kbm') this.aimAssist(f, fr, dt);
      Object.assign(f.prev, f.s);
      this.stepping = f;
      this.controller.step(f.s, fr, dt);
      this.stepping = null;
      if (!f.alive) continue;
      if (f.s.teleported && f.s.events & (MoveEvent.Teleport | MoveEvent.BlinkTeleport)) this.telefrag(f);
      if (f.s.teleported) Object.assign(f.prev, f.s);
      f.airT = f.s.grounded ? 0 : f.airT + dt;
      stepWeapon(this, f, fr, dt);
      this.pickups(f);
      this.timers(f, dt);
    }
    this.stepProjectiles(dt);
    this.stepAreas(dt);
    for (const it of this.items) {
      if (it.temp) {
        // Temporary drops never respawn; they expire after `life` seconds.
        if (it.respawnT === 0 && (it.life = (it.life ?? 0) - dt) <= 0) it.respawnT = Infinity;
        continue;
      }
      if (it.respawnT > 0) it.respawnT = Math.max(0, it.respawnT - dt);
    }
  }

  private timers(f: Fighter, dt: number): void {
    const t = this.t;
    f.protectT = Math.max(0, f.protectT - dt);
    f.markT = Math.max(0, f.markT - dt);
    f.hurtT = Math.max(0, f.hurtT - dt);
    f.shieldBrokenT = Math.max(0, f.shieldBrokenT - dt);
    f.floorCdT = Math.max(0, f.floorCdT - dt);
    if (f.multiT > 0) {
      f.multiT -= dt;
      if (f.multiT <= 0) f.multi = 0;
    }
    if (f.fury > 0) f.fury = Math.max(0, f.fury - dt);
    if (f.cloak > 0) f.cloak = Math.max(0, f.cloak - dt);
    if (f.jet > 0) {
      f.jet = Math.max(0, f.jet - dt);
      if (f.jet === 0) {
        f.s.airJumpsMax = 0;
        f.s.airJumps = 0;
      }
    }
    if (f.s.health > t.maxHealth) f.s.health = Math.max(t.maxHealth, f.s.health - t.overchargeDecay * dt);
  }

  // =====================================================================================
  // Aim assist (controller and touch only; deterministic: reads only sim state)

  private readonly aaEye: Vec3Out = { x: 0, y: 0, z: 0 };
  private readonly aaDir: Vec3Out = { x: 0, y: 0, z: 0 };

  /**
   * Slowdown: while the crosshair is within coneDeg of an enemy's chest, look input is
   * scaled by `slowdown`. Pull: while the player is moving or looking, the aim drifts
   * toward that enemy at `pull` x the angular error per second (light magnetism).
   */
  private aimAssist(f: Fighter, fr: InputFrame, dt: number): void {
    const aa = this.t.aimAssist;
    if (!aa.enabled) return;
    const eye = this.eye(f, this.aaEye);
    const d = this.aim(f, this.aaDir);
    const cone = Math.cos((aa.coneDeg * Math.PI) / 180);
    let best = -1;
    let bestDot = cone;
    for (const o of this.fighters) {
      if (!o.alive || !this.enemies(f, o) || o.cloak > 0) continue;
      const cx = o.s.x - eye.x;
      const cy = o.s.y + o.s.height * 0.6 - eye.y;
      const cz = o.s.z - eye.z;
      const dist = Math.hypot(cx, cy, cz);
      if (dist > aa.range || dist < 0.5) continue;
      const dot = (cx * d.x + cy * d.y + cz * d.z) / dist;
      if (dot <= bestDot) continue;
      if (!this.world.lineOfSight(eye.x, eye.y, eye.z, o.s.x, o.s.y + o.s.height * 0.6, o.s.z, this.hit)) continue;
      best = o.id;
      bestDot = dot;
    }
    if (best < 0) return;
    fr.lookYaw *= aa.slowdown;
    fr.lookPitch *= aa.slowdown;
    const active = fr.moveX !== 0 || fr.moveY !== 0 || fr.lookYaw !== 0 || fr.lookPitch !== 0;
    if (!active) return;
    const o = this.fighters[best]!;
    const cx = o.s.x - eye.x;
    const cy = o.s.y + o.s.height * 0.6 - eye.y;
    const cz = o.s.z - eye.z;
    const wantYaw = Math.atan2(-cx, -cz);
    const wantPitch = Math.atan2(cy, Math.hypot(cx, cz));
    let ey = wantYaw - f.s.yaw;
    ey = Math.atan2(Math.sin(ey), Math.cos(ey));
    const ep = wantPitch - f.s.pitch;
    const k = Math.min(1, aa.pull * dt);
    fr.lookYaw += ey * k;
    fr.lookPitch += ep * k;
  }

  // =====================================================================================
  // Damage, frags, respawns

  /**
   * Apply damage to `target` from `attacker` (-1 = environment). Returns damage dealt
   * to health + armour. `kx,ky,kz` is a knockback impulse (m/s) applied regardless of
   * spawn protection.
   */
  damage(target: Fighter, attacker: number, amount: number, weapon: number, flags = 0, kx = 0, ky = 0, kz = 0, armorBreak = 1): number {
    if (!target.alive || amount <= 0) {
      if (target.alive && (kx || ky || kz)) this.controller.impulse(target.s, kx, ky, kz);
      return 0;
    }
    const t = this.t;
    const att = attacker >= 0 ? this.fighters[attacker]! : null;
    let dmg = amount;
    if (att && att.fury > 0) dmg *= t.powerups.furyScale;
    if (att === target) dmg *= t.selfDamageScale;
    else if (att && !this.enemies(att, target)) dmg *= t.friendlyFire;
    if (kx || ky || kz) this.controller.impulse(target.s, kx, ky, kz);
    if (target.protectT > 0 && att !== target) dmg = 0;
    if (dmg <= 0) return 0;

    const absorbed = Math.min(target.armor / armorBreak, dmg * t.armorAbsorb);
    target.armor = Math.max(0, target.armor - absorbed * armorBreak);
    const toHealth = dmg - absorbed;
    target.s.health -= toHealth;
    if (att && att !== target) {
      target.lastAttacker = att.id;
      target.lastAttackT = this.time;
      target.hurtX = att.s.x - target.s.x;
      target.hurtZ = att.s.z - target.s.z;
      target.hurtT = 1;
    }
    this.emit(E.Hit, attacker, target.id, weapon, dmg, flags, target.s.x, target.s.y + target.s.height * 0.6, target.s.z);
    if (target.s.health <= 0) this.frag(target, attacker, weapon, flags);
    return dmg;
  }

  /** Environmental damage (falls, molten floors): credited to a recent attacker if any. */
  private envDamage(f: Fighter, dmg: number): void {
    const credit = f.lastAttacker >= 0 && this.time - f.lastAttackT < CREDIT_WINDOW ? f.lastAttacker : -1;
    if (!f.alive) return;
    f.s.health -= dmg;
    this.emit(E.Hit, -1, f.id, 0, dmg, EventFlag.Env, f.s.x, f.s.y, f.s.z);
    if (f.s.health <= 0) this.frag(f, credit, 0, EventFlag.Env);
  }

  private fellOut(f: Fighter): void {
    const credit = f.lastAttacker >= 0 && this.time - f.lastAttackT < CREDIT_WINDOW ? f.lastAttacker : -1;
    f.s.health = 0;
    this.frag(f, credit, 0, EventFlag.Env);
  }

  frag(victim: Fighter, killer: number, weapon: number, flags: number): void {
    if (!victim.alive) return;
    const t = this.t;
    victim.alive = false;
    victim.deadT = 0;
    victim.deaths++;
    victim.lastStreak = victim.streak;
    victim.streak = 0;
    victim.beam = false;
    victim.shield = false;
    victim.charge = -1;
    victim.s.vx = victim.s.vy = victim.s.vz = 0;
    victim.s.harpoon = false;
    victim.s.blink = 0;
    let f = flags & (EventFlag.Head | EventFlag.Telefrag | EventFlag.Env);
    const k = killer >= 0 ? this.fighters[killer]! : null;
    let multi = 0;
    if (!k || k === victim) {
      victim.frags--;
      f |= EventFlag.Suicide;
    } else {
      k.frags += this.enemies(k, victim) ? 1 : -1;
      k.streak++;
      k.multi = k.multiT > 0 ? k.multi + 1 : 1;
      k.multiT = t.multiKillWindow;
      multi = k.multi;
      if (victim.airT > 0.35 && !(flags & EventFlag.Env)) f |= EventFlag.Air;
      if (!this.firstFragDone) {
        this.firstFragDone = true;
        f |= EventFlag.First;
      }
      if (weapon && WEAPON_INFO[weapon]?.power) f |= EventFlag.Power;
    }
    this.emit(E.Frag, killer, victim.id, weapon, multi, f, victim.s.x, victim.s.y + 0.9, victim.s.z, k ? k.streak : 0, 0, 0);
  }

  /** Respawn at the spawn point farthest from living enemies (ties: lowest index). */
  respawn(f: Fighter): void {
    const sp = this.pickSpawn(f);
    const s = f.s;
    s.x = sp.pos[0];
    s.y = sp.pos[1];
    s.z = sp.pos[2];
    s.yaw = sp.yaw;
    this.level.spawn = { pos: [sp.pos[0], sp.pos[1], sp.pos[2]], yaw: sp.yaw };
    // The controller's respawn resets the movement fields (it reads level.spawn).
    this.controller.respawn(s);
    f.alive = true;
    f.deadT = 0;
    f.protectT = this.t.spawnProtection;
    f.airT = 0;
    f.lastAttacker = -1;
    this.loadout(f);
    Object.assign(f.prev, s);
    this.emit(E.Respawn, f.id, -1, 0, 0, 0, s.x, s.y, s.z);
  }

  pickSpawn(f: Fighter): SpawnDef {
    const spawns = this.setup.spawns;
    let best = spawns[0]!;
    let bestScore = -Infinity;
    for (let i = 0; i < spawns.length; i++) {
      const sp = spawns[i]!;
      if (this.setup.team && sp.team >= 0 && f.team >= 0 && sp.team !== f.team) continue;
      let minD = 1e9;
      let blocked = false;
      for (const o of this.fighters) {
        if (o === f || !o.alive) continue;
        const d = Math.hypot(o.s.x - sp.pos[0], o.s.y - sp.pos[1], o.s.z - sp.pos[2]);
        if (d < 2) blocked = true;
        if (this.enemies(f, o)) minD = Math.min(minD, d);
      }
      const score = (blocked ? -1e6 : 0) + Math.min(minD, 200);
      if (score > bestScore) {
        bestScore = score;
        best = sp;
      }
    }
    return best;
  }

  /** A teleport or Blink landed inside someone: they are telefragged. */
  private telefrag(f: Fighter): void {
    const r = this.mt.radius * 2;
    for (const o of this.fighters) {
      if (o === f || !o.alive) continue;
      if (Math.hypot(o.s.x - f.s.x, o.s.z - f.s.z) < r && Math.abs(o.s.y - f.s.y) < f.s.height) {
        o.s.health = 0;
        this.frag(o, f.id, 0, EventFlag.Telefrag);
      }
    }
  }

  // =====================================================================================
  // Pickups

  private pickups(f: Fighter): void {
    const t = this.t;
    const r2 = t.pickupRadius * t.pickupRadius;
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i]!;
      if (it.respawnT > 0) continue;
      const dx = f.s.x - it.x;
      const dz = f.s.z - it.z;
      const dy = f.s.y - it.y;
      if (dx * dx + dz * dz > r2 || dy < -0.6 || dy > 1.6) continue;
      if (this.take(f, it)) {
        if (it.temp) it.respawnT = Infinity;
        this.emit(E.Pickup, f.id, -1, i, it.code, it.sub, it.x, it.y, it.z);
      }
    }
  }

  /** Apply an item to a fighter. Returns false (item stays) if it would do nothing. */
  private take(f: Fighter, it: ItemState): boolean {
    const t = this.t;
    const rs = t.respawn;
    switch (it.code) {
      case ItemCode.Weapon: {
        const w = it.sub as WeaponId;
        const info = WEAPON_INFO[w]!;
        if (w === WeaponId.Tally) {
          if (f.twin) return false;
          f.twin = true;
        } else if (f.owned & (1 << w)) {
          if (f.ammo[w]! >= info.maxAmmo) return false;
          f.ammo[w] = Math.min(info.maxAmmo, f.ammo[w]! + info.pickupAmmo);
        } else {
          f.owned |= 1 << w;
          f.ammo[w] = Math.min(info.maxAmmo, f.ammo[w]! + info.pickupAmmo);
          this.selectWeapon(f, w);
        }
        it.respawnT = rs.weapon;
        return true;
      }
      case ItemCode.Health:
        if (f.s.health >= t.maxHealth) return false;
        f.s.health = Math.min(t.maxHealth, f.s.health + t.pickups.health);
        it.respawnT = rs.health;
        return true;
      case ItemCode.Mega:
        if (f.s.health >= t.overchargeMax) return false;
        f.s.health = Math.min(t.overchargeMax, f.s.health + t.pickups.mega);
        it.respawnT = rs.mega;
        return true;
      case ItemCode.Armor:
        if (f.armor >= t.maxArmor) return false;
        f.armor = Math.min(t.maxArmor, f.armor + t.pickups.armor);
        it.respawnT = rs.armor;
        return true;
      case ItemCode.Ammo: {
        let gave = false;
        for (let w = 1; w < f.ammo.length; w++) {
          const info = WEAPON_INFO[w];
          if (!info || !info.maxAmmo || !(f.owned & (1 << w)) || f.ammo[w]! >= info.maxAmmo) continue;
          f.ammo[w] = Math.min(info.maxAmmo, f.ammo[w]! + info.packAmmo);
          gave = true;
        }
        if (!gave) return false;
        it.respawnT = rs.ammo;
        return true;
      }
      case ItemCode.Powerup: {
        const p = t.powerups;
        if (it.sub === PowerupId.Fury) f.fury = p.furyTime;
        else if (it.sub === PowerupId.Cloak) f.cloak = p.cloakTime;
        else if (it.sub === PowerupId.Jet) {
          f.jet = p.jetTime;
          f.s.airJumpsMax = p.jetJumps;
          f.s.airJumps = p.jetJumps;
        } else f.armor = Math.min(t.maxArmor, f.armor + t.pickups.overshield);
        it.respawnT = rs.powerup;
        return true;
      }
    }
    return false;
  }

  selectWeapon(f: Fighter, w: WeaponId): void {
    if (!(f.owned & (1 << w)) || f.switchTo === w) return;
    f.lastWeapon = f.switchTo;
    f.switchTo = w;
    f.switchT = this.t.weaponSwitchTime;
    weaponHolsterReset(f);
    this.emit(E.Switch, f.id, -1, w, 0, 0, f.s.x, f.s.y, f.s.z);
  }

  hasAmmo(f: Fighter, w: number, n = 1): boolean {
    const info = WEAPON_INFO[w]!;
    return info.maxAmmo === 0 || f.ammo[w]! >= n - 1e-6;
  }

  // =====================================================================================
  // Traces

  /** Distance to the level along a ray (Infinity if nothing within `far`). Fills this.hit. */
  traceWorld(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, far: number): number {
    return this.world.raycast(ox, oy, oz, dx, dy, dz, far, this.hit) ? this.hit.distance : Infinity;
  }

  /** Nearest fighter hit along a ray within `far`, ignoring `ignore`. Returns id and sets lastT. */
  traceFighters(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, far: number, ignore: number, inflate = 0): number {
    const r = this.t.hitRadius + inflate;
    let best = -1;
    let bestT = far;
    for (const o of this.fighters) {
      if (!o.alive || o.id === ignore) continue;
      const s = o.s;
      const tt = rayCapsule(ox, oy, oz, dx, dy, dz, s.x, s.y + r, s.y + s.height - r, s.z, r);
      if (tt >= 0 && tt <= bestT) {
        bestT = tt;
        best = o.id;
      }
    }
    this.lastT = bestT;
    return best;
  }

  lastT = 0;

  /** Was a hit at height y on fighter f a headshot? */
  isHead(f: Fighter, y: number): boolean {
    return y >= f.s.y + f.s.height - this.t.headshotHeight;
  }

  /**
   * Splash damage centred at (x, y, z): linear falloff to zero at `radius`, needs line
   * of sight from the blast to the target's chest. Knockback pushes away from the blast.
   */
  splash(x: number, y: number, z: number, radius: number, damage: number, owner: number, weapon: number, knock = 0, ignore = -1): void {
    for (const o of this.fighters) {
      if (!o.alive || o.id === ignore) continue;
      const cy = o.s.y + o.s.height * 0.5;
      const dx = o.s.x - x;
      const dy = cy - y;
      const dz = o.s.z - z;
      const d = Math.max(0, Math.hypot(dx, dy, dz) - this.t.hitRadius);
      if (d >= radius) continue;
      if (!this.world.lineOfSight(x, y, z, o.s.x, cy, o.s.z, this.hit)) continue;
      const k = 1 - d / radius;
      const l = Math.hypot(dx, dy, dz) || 1;
      this.damage(o, owner, damage * k, weapon, 0, (dx / l) * knock * k, (dy / l) * knock * k + knock * 0.3 * k, (dz / l) * knock * k);
    }
  }

  // =====================================================================================
  // Projectiles

  spawnProjectile(kind: ProjKind, owner: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, damage: number): Projectile | null {
    let p: Projectile | null = null;
    for (const q of this.projectiles) {
      if (!q.active) {
        p = q;
        break;
      }
    }
    if (!p) return null;
    p.active = true;
    p.kind = kind;
    p.owner = owner;
    p.x = p.px = x;
    p.y = p.py = y;
    p.z = p.pz = z;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.life = life;
    p.bounces = 0;
    p.damage = damage;
    p.stuck = false;
    p.mark = false;
    p.parried = false;
    p.serial = ++this.serial;
    return p;
  }

  /** Projectile radius for collision with the level (inflates the ray test). */
  projRadius(kind: ProjKind): number {
    return kind === ProjKind.Saw ? 0.25 : kind === ProjKind.Orb ? 0.35 : kind === ProjKind.Shard ? 0.12 : 0.1;
  }

  /**
   * Integrate every projectile. Each tick the projectile moves along a segment; the
   * segment is tested against the level (a ray inflated by the projectile radius: the
   * swept-sphere approximation) and against every fighter capsule inflated by the same
   * radius. The earliest contact wins.
   */
  private stepProjectiles(dt: number): void {
    const t = this.t;
    for (const p of this.projectiles) {
      if (!p.active) continue;
      p.px = p.x;
      p.py = p.y;
      p.pz = p.z;
      p.life -= dt;
      if (p.life <= 0) {
        this.expire(p);
        continue;
      }
      if (p.stuck) continue;
      if (p.kind === ProjKind.Saw && p.bounces >= t.buzzhound.homeAfter) this.home(p, dt);
      if (p.kind === ProjKind.Shard) p.vy -= this.mt.gravity * 0.35 * dt;
      const sp = Math.hypot(p.vx, p.vy, p.vz);
      if (sp < 1e-6) continue;
      let remaining = sp * dt;
      // Up to three bounces in one tick.
      for (let iter = 0; iter < 3 && remaining > 1e-6 && p.active; iter++) {
        const r = this.projRadius(p.kind);
        const vl = Math.hypot(p.vx, p.vy, p.vz);
        const ndx = p.vx / vl;
        const ndy = p.vy / vl;
        const ndz = p.vz / vl;
        const wallT = this.traceWorld(p.x, p.y, p.z, ndx, ndy, ndz, remaining + r);
        const wnx = this.hit.nx;
        const wny = this.hit.ny;
        const wnz = this.hit.nz;
        // A projectile can hit its owner only after it has bounced or been parried.
        const ignore = p.bounces > 0 || p.parried ? -1 : p.owner;
        const fid = this.traceFighters(p.x, p.y, p.z, ndx, ndy, ndz, Math.min(remaining, wallT), ignore, r);
        if (fid >= 0) {
          const tt = this.lastT;
          p.x += ndx * tt;
          p.y += ndy * tt;
          p.z += ndz * tt;
          this.projectileHitFighter(p, this.fighters[fid]!, ndx, ndy, ndz);
          break;
        }
        if (wallT < remaining + r) {
          const tt = Math.max(0, wallT - r);
          p.x += ndx * tt;
          p.y += ndy * tt;
          p.z += ndz * tt;
          remaining -= tt;
          this.projectileHitWorld(p, wnx, wny, wnz);
          continue;
        }
        p.x += ndx * remaining;
        p.y += ndy * remaining;
        p.z += ndz * remaining;
        remaining = 0;
      }
      if (p.active && p.y < this.level.killY - 20) p.active = false;
    }
  }

  private projectileHitFighter(p: Projectile, o: Fighter, dx: number, dy: number, dz: number): void {
    const t = this.t;
    switch (p.kind) {
      case ProjKind.Bolt: {
        const head = this.isHead(o, p.y);
        this.damage(o, p.owner, p.damage, WeaponId.Tally, head ? EventFlag.Head : 0, dx * 0.6, 0, dz * 0.6);
        if (p.mark && p.owner >= 0 && o.alive) {
          o.markT = t.tally.markTime;
          o.markBy = p.owner;
          this.emit(E.Mark, p.owner, o.id, WeaponId.Tally, 0, 0, o.s.x, o.s.y, o.s.z);
        }
        this.emit(E.Impact, p.owner, o.id, WeaponId.Tally, 0, 0, p.x, p.y, p.z);
        p.active = false;
        return;
      }
      case ProjKind.Saw: {
        const head = this.isHead(o, p.y);
        this.damage(o, p.owner, p.damage, WeaponId.Buzzhound, head ? EventFlag.Head : 0, dx * 3, 1, dz * 3);
        this.emit(E.Impact, p.owner, o.id, WeaponId.Buzzhound, 0, 0, p.x, p.y, p.z);
        p.active = false;
        return;
      }
      case ProjKind.Orb:
        this.explodeOrb(p);
        return;
      case ProjKind.Shard:
        // Shards are harmless to fighters; they stop on them and drop.
        p.vx = p.vz = 0;
        return;
    }
  }

  private projectileHitWorld(p: Projectile, nx: number, ny: number, nz: number): void {
    const t = this.t;
    switch (p.kind) {
      case ProjKind.Bolt:
        this.emit(E.Impact, p.owner, -1, WeaponId.Tally, 0, 0, p.x, p.y, p.z, nx, ny, nz);
        p.active = false;
        return;
      case ProjKind.Saw: {
        if (p.bounces >= t.buzzhound.bounces) {
          this.emit(E.Impact, p.owner, -1, WeaponId.Buzzhound, 0, 0, p.x, p.y, p.z, nx, ny, nz);
          p.active = false;
          return;
        }
        // Reflect: v' = v - 2 (v.n) n, then speed up.
        const vn = p.vx * nx + p.vy * ny + p.vz * nz;
        const k = t.buzzhound.bounceSpeedup;
        p.vx = (p.vx - 2 * vn * nx) * k;
        p.vy = (p.vy - 2 * vn * ny) * k;
        p.vz = (p.vz - 2 * vn * nz) * k;
        p.x += nx * 0.02;
        p.y += ny * 0.02;
        p.z += nz * 0.02;
        p.bounces++;
        p.damage += t.buzzhound.bounceDamage;
        this.emit(E.Bounce, p.owner, -1, WeaponId.Buzzhound, p.bounces, 0, p.x, p.y, p.z, nx, ny, nz);
        return;
      }
      case ProjKind.Orb:
        this.explodeOrb(p);
        return;
      case ProjKind.Shard:
        p.stuck = true;
        p.vx = p.vy = p.vz = 0;
        p.x += nx * 0.05;
        p.y += ny * 0.05;
        p.z += nz * 0.05;
        this.emit(E.Impact, p.owner, -1, WeaponId.PrismRail, 1, 0, p.x, p.y, p.z, nx, ny, nz);
        return;
    }
  }

  /** Buzzhound homing: after the third bounce, steer toward the nearest enemy within range. */
  private home(p: Projectile, dt: number): void {
    const t = this.t.buzzhound;
    const owner = p.owner >= 0 ? this.fighters[p.owner]! : null;
    let best: Fighter | null = null;
    let bestD = t.homeRange;
    for (const o of this.fighters) {
      if (!o.alive || (owner && !this.enemies(owner, o))) continue;
      const d = Math.hypot(o.s.x - p.x, o.s.y + o.s.height * 0.5 - p.y, o.s.z - p.z);
      if (d < bestD && this.world.lineOfSight(p.x, p.y, p.z, o.s.x, o.s.y + o.s.height * 0.5, o.s.z, this.hit)) {
        bestD = d;
        best = o;
      }
    }
    if (!best) return;
    const sp = Math.hypot(p.vx, p.vy, p.vz);
    const tx = (best.s.x - p.x) / bestD;
    const ty = (best.s.y + best.s.height * 0.5 - p.y) / bestD;
    const tz = (best.s.z - p.z) / bestD;
    // Turn the velocity toward the target at homeTurn rad/s-ish (blend, then renormalise).
    const k = Math.min(1, t.homeTurn * dt);
    let vx = p.vx / sp + (tx - p.vx / sp) * k;
    let vy = p.vy / sp + (ty - p.vy / sp) * k;
    let vz = p.vz / sp + (tz - p.vz / sp) * k;
    const l = Math.hypot(vx, vy, vz) || 1;
    vx /= l;
    vy /= l;
    vz /= l;
    p.vx = vx * sp;
    p.vy = vy * sp;
    p.vz = vz * sp;
  }

  explodeOrb(p: Projectile): void {
    const a = this.t.arc;
    this.splash(p.x, p.y, p.z, a.orbRadius, a.orbDamage, p.owner, WeaponId.ArcLance, 6);
    this.emit(E.Impact, p.owner, -1, WeaponId.ArcLance, 2, 0, p.x, p.y, p.z);
    p.active = false;
  }

  private expire(p: Projectile): void {
    if (p.kind === ProjKind.Orb) {
      this.explodeOrb(p);
      return;
    }
    p.active = false;
  }

  // =====================================================================================
  // Area effects (Overload storm)

  spawnArea(owner: number, x: number, y: number, z: number, radius: number, time: number, dps: number): void {
    for (const a of this.areas) {
      if (a.active) continue;
      Object.assign(a, { active: true, owner, x, y, z, radius, t: time, dps });
      return;
    }
  }

  private stepAreas(dt: number): void {
    for (const a of this.areas) {
      if (!a.active) continue;
      a.t -= dt;
      if (a.t <= 0) {
        a.active = false;
        continue;
      }
      for (const o of this.fighters) {
        if (!o.alive) continue;
        const d = Math.hypot(o.s.x - a.x, o.s.y + o.s.height * 0.5 - a.y, o.s.z - a.z);
        if (d > a.radius + this.t.hitRadius) continue;
        this.damage(o, a.owner, a.dps * dt, WeaponId.ArcLance);
      }
    }
  }

  // =====================================================================================
  // Events

  emit(type: CombatEventType, a: number, b: number, weapon: number, value: number, flags: number, x: number, y: number, z: number, x2 = 0, y2 = 0, z2 = 0): void {
    if (this.eventCount >= MAX_EVENTS) return;
    const e = this.events[this.eventCount++]!;
    e.type = type;
    e.a = a;
    e.b = b;
    e.weapon = weapon;
    e.value = value;
    e.flags = flags;
    e.x = x;
    e.y = y;
    e.z = z;
    e.x2 = x2;
    e.y2 = y2;
    e.z2 = z2;
  }

  /** Is the Fire button held for this fighter this tick (helper for weapons). */
  static fireHeld(fr: InputFrame): boolean {
    return isHeld(fr, Action.Fire);
  }
}

/** Runtime item from a generator ItemDef. Generator weapon slots 1-6 map to weapon ids;
 * slot 1 (the Gauntlet everyone spawns with) becomes a Tally Pistol (Twin Tally). */
export function itemFromDef(d: ItemDef): ItemState {
  const code =
    d.kind === 'weapon' ? ItemCode.Weapon : d.kind === 'health' ? ItemCode.Health : d.kind === 'mega' ? ItemCode.Mega : d.kind === 'armor' ? ItemCode.Armor : d.kind === 'ammo' ? ItemCode.Ammo : ItemCode.Powerup;
  let sub = 0;
  if (code === ItemCode.Weapon) sub = d.slot === 1 ? WeaponId.Tally : d.slot;
  // Which power-up: mixed with the item's nav node so all four kinds turn up across maps.
  else if (code === ItemCode.Powerup) sub = (d.slot + d.node) % POWERUP_COUNT;
  return { code, sub, x: d.pos[0], y: d.pos[1], z: d.pos[2], respawnT: 0 };
}

