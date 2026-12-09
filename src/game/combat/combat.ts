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
import type { LagHistory } from '../lagComp';
import * as THREE from 'three';
import { Action, isHeld, wasPressed, type InputFrame } from '../../input/actions';
import { makeRayHit, type CollisionWorld, type RayHit } from '../../world/collision';
import type { LevelDef } from '../../world/level';
import type { ItemDef, SpawnDef } from '../../world/gen/types';
import { MoveEvent, type PlayerController, type PlayerState } from '../movement/player';
import type { MovementTunables } from '../movement/tunables';
import { MOD_COUNT, ModId, POWERUP_COUNT, PowerupId, WEAPON_INFO, WeaponId, type CombatTunables } from './config';
import { aimDir, rayCapsule, raySphere } from './hits';
import {
  AreaKind,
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
import { explodeWarhead, stepEcho, steerWarhead } from './weapons2';
import { Rng } from '../../core/rng';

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
  /** Seconds left of a music drop (Drop Cannon fires a screen-wide wave while > 0). */
  dropT = 0;
  /** Deterministic stream for Chaos Crate mods and similar picks (seeded by the match). */
  rng = new Rng(1, 2, 3, 4);
  /** Mutator hooks (set by the match): extra heal per damage dealt, frag side effects. */
  vampire = 0;
  /** Online server: hitscan lag compensation (null offline). */
  lag: LagHistory | null = null;
  /** Aim assist for humans on non-mouse devices. Off on the server: online clients assist their own input before sending it. */
  assistOn = true;
  onFragHook: ((victim: Fighter, killer: Fighter | null) => void) | null = null;
  /** Gauntlet Run and other modes: extra hook after damage to non-contestant fighters. */
  onDamageHook: ((target: Fighter, attacker: number, dmg: number) => void) | null = null;
  /** Storm Spire: seconds to the next strike, and the pending strike (-1 when none). */
  private strikeT = 0;
  private strikeAt = -1;
  /** Coolant conduction guard (a shared shock must not conduct again). */
  private conducting = false;
  /** Idle input for fighters steering a warhead (their body stands still). */
  private readonly still: InputFrame = { moveX: 0, moveY: 0, lookYaw: 0, lookPitch: 0, held: 0, pressed: 0, released: 0, dodgeX: 0, dodgeY: 0, weapon: 0, device: 'kbm' };

  constructor(
    readonly world: CollisionWorld,
    readonly controller: PlayerController,
    readonly level: LevelDef,
    public t: CombatTunables,
    readonly mt: MovementTunables,
    readonly setup: CombatSetup,
  ) {
    for (let i = 0; i < MAX_PROJECTILES; i++) {
      this.projectiles.push({ active: false, kind: ProjKind.Bolt, owner: -1, x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0, life: 0, bounces: 0, damage: 0, stuck: false, mark: false, parried: false, serial: 0, target: -1, alt: false, orbit: -1, ang: 0, slowed: false, mod: 0, extraBounces: 0, weapon: 0 });
    }
    for (let i = 0; i < MAX_AREAS; i++) this.areas.push({ active: false, kind: AreaKind.Storm, age: 0, owner: -1, x: 0, y: 0, z: 0, radius: 0, t: 0, dps: 0 });
    for (let i = 0; i < MAX_EVENTS; i++) this.events.push({ type: E.Shot, a: -1, b: -1, weapon: 0, value: 0, flags: 0, x: 0, y: 0, z: 0, x2: 0, y2: 0, z2: 0 });
    for (const it of setup.items) {
      const st = itemFromDef(it);
      st.hx = st.x;
      st.hy = st.y;
      st.hz = st.z;
      this.items.push(st);
    }
    // The first Storm Spire strike comes a full interval in (warning included).
    this.strikeT = t.themes.strikeEvery;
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
    f.freezeT = 0;
    f.modMask = 0;
    f.modT = 0;
    f.salvoLeft = 0;
    weaponHolsterReset(f);
    this.applyLoadoutHook?.(f);
  }

  /** Mutators override the spawn loadout (One-Shot Rails, Mirror Match, Glass Cannons). */
  applyLoadoutHook: ((f: Fighter) => void) | null = null;
  /** Height under which the floor is deadly (Floor is Lava); bots avoid it. */
  hazardY = -Infinity;
  /** Mutators can rule out spawns (Floor is Lava). */
  spawnOk: ((sp: SpawnDef) => boolean) | null = null;

  /**
   * Add a temporary item (Supply Drops, Last Light, crates, pinata drops), reusing an
   * expired temporary slot so the list does not grow over a long match. Returns its index.
   */
  addTempItem(code: number, sub: number, x: number, y: number, z: number, life: number): number {
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i]!;
      if (it.temp && it.respawnT === Infinity) {
        Object.assign(it, { code, sub, x, y, z, respawnT: 0, life, respawn: undefined, hx: x, hy: y, hz: z });
        return i;
      }
    }
    this.items.push({ code, sub, x, y, z, respawnT: 0, temp: true, life, hx: x, hy: y, hz: z });
    return this.items.length - 1;
  }

  // =====================================================================================
  // Beat clock: the sim owns musical time so the Drop Cannon is deterministic; the
  // music sequencer follows it. Beat n happens at t = n * 60 / bpm.

  get beatLen(): number {
    return 60 / this.t.bpm;
  }

  /** Signed seconds from the nearest beat (negative: just before it). */
  beatOffset(): number {
    const L = this.beatLen;
    const ph = this.time - Math.floor(this.time / L) * L;
    return ph <= L / 2 ? ph : ph - L;
  }

  // =====================================================================================
  // Overclock mods

  /** Mods active on a shot from weapon w: the arena crate mod plus Gauntlet perm mods. */
  modsFor(f: Fighter, w: number): number {
    let m = f.modT > 0 && f.modWeapon === w ? f.modMask : 0;
    const p = f.perm;
    for (let i = 0; i < MOD_COUNT; i++) if (p[i]! > 0) m |= 1 << i;
    return m;
  }

  /** Stack level of a mod for a shot (Gauntlet Run stacks; arena crates give 1). */
  modLevel(f: Fighter, w: number, mod: number): number {
    let n = f.perm[mod]!;
    if (f.modT > 0 && f.modWeapon === w && f.modMask & (1 << mod)) n++;
    return n;
  }

  /** Attach a random Overclock mod to the held weapon (Chaos Crate). */
  giveMod(f: Fighter, mod: number): void {
    f.modMask = 1 << mod;
    f.modWeapon = f.switchTo;
    f.modT = this.t.overclock.time;
    this.emit(E.Mod, f.id, -1, f.switchTo, mod, 0, f.s.x, f.s.y, f.s.z);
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
        if (f.noRespawn) continue;
        Object.assign(f.prev, f.s);
        const wants = wasPressed(fr, Action.Fire) || wasPressed(fr, Action.Jump);
        if (f.deadT >= this.t.respawnDelay && (f.bot || wants || f.deadT >= this.t.respawnForce)) this.respawn(f);
        continue;
      }
      if (f.warhead >= 0) {
        // Steering Last Light: look input flies the warhead; the body stands still.
        steerWarhead(this, f, fr);
        Object.assign(f.prev, f.s);
        this.stepping = f;
        this.controller.step(f.s, this.still, dt);
        this.stepping = null;
        this.timers(f, dt);
        continue;
      }
      if (!f.bot && fr.device !== 'kbm' && this.assistOn) this.aimAssist(f, fr, dt);
      Object.assign(f.prev, f.s);
      f.timeScale = this.timeScaleAt(f.s.x, f.s.y + 1, f.s.z, false) * (f.freezeT > 0 ? this.t.overclock.freezeScale : 1);
      this.stepping = f;
      // Chrono domes: movement runs on scaled time (60% in a slow dome, 130% in haste).
      if (f.flyer) this.fly(f, dt * f.timeScale);
      else if (!f.anchored) this.controller.step(f.s, fr, dt * f.timeScale);
      else {
        // Anchored: only the view turns (weapons read yaw and pitch).
        f.s.yaw += fr.lookYaw;
        f.s.pitch = Math.max(-1.5, Math.min(1.5, f.s.pitch + fr.lookPitch));
      }
      this.stepping = null;
      if (!f.alive) continue;
      if (f.s.teleported && f.s.events & (MoveEvent.Teleport | MoveEvent.BlinkTeleport)) this.telefrag(f);
      if (f.s.teleported) Object.assign(f.prev, f.s);
      f.airT = f.s.grounded ? 0 : f.airT + dt;
      // Online: trace this player's shots against the world they saw (lagComp.ts).
      const rewound = this.lag !== null && !f.bot && this.lag.rewind(this, f, this.tick);
      stepWeapon(this, f, fr, dt);
      if (rewound) this.lag!.restore(this);
      this.pickups(f);
      this.timers(f, dt);
    }
    this.stepProjectiles(dt);
    this.stepAreas(dt);
    for (const f of this.fighters) if (f.echo.active) stepEcho(this, f, dt);
    if (this.dropT > 0) this.dropT = Math.max(0, this.dropT - dt);
    if (this.level.strikes) this.stepLightning(dt);
    for (const it of this.items) {
      if (it.temp) {
        // Temporary drops expire after `life` seconds; respawning ones (crates) count back.
        if (it.respawnT === 0 && (it.life = (it.life ?? 0) - dt) <= 0) it.respawnT = Infinity;
        else if (it.respawnT > 0 && it.respawnT !== Infinity) it.respawnT = Math.max(0, it.respawnT - dt);
        continue;
      }
      if (it.respawnT > 0) it.respawnT = Math.max(0, it.respawnT - dt);
    }
  }

  /**
   * Storm Spire lightning. Every `strikeEvery` seconds a strike spot is drawn from the
   * level's list with the combat RNG (so replays agree); a warning ring shows for
   * `strikeWarn` seconds, then the bolt lands as an environmental splash.
   */
  private stepLightning(dt: number): void {
    const th = this.t.themes;
    const spots = this.level.strikes!;
    if (!spots.length) return;
    this.strikeT -= dt;
    if (this.strikeAt < 0 && this.strikeT <= th.strikeWarn) {
      this.strikeAt = this.rng.int(0, spots.length - 1);
      const s = spots[this.strikeAt]!;
      this.emit(E.Lightning, -1, -1, 0, 0, 0, s[0], s[1], s[2], th.strikeRadius);
    }
    if (this.strikeAt >= 0 && this.strikeT <= 0) {
      const s = spots[this.strikeAt]!;
      this.emit(E.Lightning, -1, -1, 0, 1, 0, s[0], s[1], s[2], th.strikeRadius);
      for (const f of this.fighters) {
        if (!f.alive) continue;
        const dx = f.s.x - s[0];
        const dy = f.s.y - s[1];
        const dz = f.s.z - s[2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d >= th.strikeRadius) continue;
        // Linear falloff to half damage at the edge.
        this.envDamage(f, th.strikeDamage * (1 - 0.5 * (d / th.strikeRadius)));
      }
      this.strikeAt = -1;
      this.strikeT = th.strikeEvery;
    }
  }

  private readonly flyP = new THREE.Vector3();
  /**
   * Kinematic flight (Gauntlet drones): the brain sets velocity and view; integrate and
   * push the body out of the level. Knockback still works (impulses add to velocity),
   * and drag returns it to the brain's chosen speed.
   */
  private fly(f: Fighter, dt: number): void {
    const s = f.s;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
    const p = this.flyP.set(s.x, s.y, s.z);
    this.world.resolveCapsule(p, 0.35 * f.hitScale, s.height, null);
    s.x = p.x;
    s.y = p.y;
    s.z = p.z;
    s.grounded = false;
    s.events = 0;
    s.teleported = false;
    if (s.y < this.level.killY) this.fellOut(f);
  }

  /** True when the fighter's feet are in a coolant zone (Flooded Server Farm). */
  inCoolant(f: Fighter): boolean {
    const zones = this.level.zones;
    if (!zones) return false;
    const x = f.s.x;
    const y = f.s.y + 0.1;
    const z = f.s.z;
    for (let i = 0; i < zones.length; i++) {
      const q = zones[i]!;
      if (q.coolant && x >= q.min[0] && x <= q.max[0] && y >= q.min[1] && y <= q.max[1] && z >= q.min[2] && z <= q.max[2]) return true;
    }
    return false;
  }

  private timers(f: Fighter, dt: number): void {
    const t = this.t;
    f.protectT = Math.max(0, f.protectT - dt);
    f.markT = Math.max(0, f.markT - dt);
    f.hurtT = Math.max(0, f.hurtT - dt);
    f.shieldBrokenT = Math.max(0, f.shieldBrokenT - dt);
    f.floorCdT = Math.max(0, f.floorCdT - dt);
    f.freezeT = Math.max(0, f.freezeT - dt);
    f.reelCdT = Math.max(0, f.reelCdT - dt);
    f.echoCdT = Math.max(0, f.echoCdT - dt);
    if (f.modT > 0) f.modT = Math.max(0, f.modT - dt);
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
  aimAssist(f: Fighter, fr: InputFrame, dt: number): void {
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
    if (att) dmg *= att.dmgScale;
    if (att === target) dmg *= t.selfDamageScale;
    else if (att && !this.enemies(att, target)) dmg *= t.friendlyFire;
    if (kx || ky || kz) this.controller.impulse(target.s, kx, ky, kz);
    if (target.protectT > 0 && att !== target) dmg = 0;
    if (target.frontShield > 0 && att && att !== target) {
      // Front shield: the attacker inside the 120° cone the target faces is blocked.
      const ax = att.s.x - target.s.x;
      const az = att.s.z - target.s.z;
      const l = Math.hypot(ax, az) || 1;
      const facing = (-Math.sin(target.s.yaw) * ax - Math.cos(target.s.yaw) * az) / l;
      if (facing > 0.5) {
        dmg *= 1 - target.frontShield;
        this.emit(E.Block, attacker, target.id, weapon, 0, 0, target.s.x, target.s.y + target.s.height * 0.6, target.s.z);
      }
    }
    if (dmg <= 0) return 0;

    const absorbed = Math.min(target.armor / armorBreak, dmg * t.armorAbsorb);
    target.armor = Math.max(0, target.armor - absorbed * armorBreak);
    const toHealth = dmg - absorbed;
    target.s.health -= toHealth;
    if (att && att !== target && att.alive) {
      // Vampiric mod (per stack) and the Vampire mutator heal the attacker.
      const mods = this.modsFor(att, weapon);
      let heal = this.vampire;
      if (mods & (1 << ModId.Vampiric)) heal += t.overclock.vampiric * this.modLevel(att, weapon, ModId.Vampiric);
      if (heal > 0) att.s.health = Math.min(t.overchargeMax, att.s.health + dmg * heal);
      if (mods & (1 << ModId.Freeze)) target.freezeT = t.overclock.freezeTime;
    }
    if (att && att !== target) {
      target.lastAttacker = att.id;
      target.lastAttackT = this.time;
      target.hurtX = att.s.x - target.s.x;
      target.hurtZ = att.s.z - target.s.z;
      target.hurtT = 1;
    }
    this.emit(E.Hit, attacker, target.id, weapon, dmg, flags, target.s.x, target.s.y + target.s.height * 0.6, target.s.z);
    this.onDamageHook?.(target, attacker, dmg);
    if (target.s.health <= 0) this.frag(target, attacker, weapon, flags);
    // Coolant conducts Arc Lance shocks: everyone else wading within range takes a share.
    if (weapon === WeaponId.ArcLance && !this.conducting && this.inCoolant(target)) this.conduct(target, attacker, dmg);
    return dmg;
  }

  private conduct(target: Fighter, attacker: number, dmg: number): void {
    const th = this.t.themes;
    this.conducting = true;
    for (const o of this.fighters) {
      if (o === target || !o.alive || o.id === attacker || !this.inCoolant(o)) continue;
      const dx = o.s.x - target.s.x;
      const dz = o.s.z - target.s.z;
      if (dx * dx + dz * dz > th.conductRange * th.conductRange) continue;
      this.damage(o, attacker, dmg * th.conductShare, WeaponId.ArcLance, 0);
    }
    this.conducting = false;
  }

  /** Environmental damage (falls, molten floors): credited to a recent attacker if any. */
  envDamage(f: Fighter, dmg: number): void {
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
    if (victim.warhead >= 0) {
      const w = this.projectiles[victim.warhead];
      if (w?.active && w.kind === ProjKind.Warhead) explodeWarhead(this, w);
      victim.warhead = -1;
    }
    let f = flags & (EventFlag.Head | EventFlag.Telefrag | EventFlag.Env | EventFlag.Power);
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
    // Chain Reaction mod: the killer's frags explode.
    if (k && k !== victim && this.modsFor(k, weapon) & (1 << ModId.ChainReaction) && !this.chaining) {
      const o = this.t.overclock;
      this.chaining = true;
      this.splash(victim.s.x, victim.s.y + 1, victim.s.z, o.chainRadius, o.chainDamage, k.id, weapon, 8, victim.id);
      this.emit(E.Impact, k.id, -1, WeaponId.SwarmHive, 3, 0, victim.s.x, victim.s.y + 1, victim.s.z);
      this.chaining = false;
    }
    this.onFragHook?.(victim, k && k !== victim ? k : null);
  }

  private chaining = false;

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

  /** Gauntlet Run checkpoints: a fixed respawn point for contestants (null = normal). */
  spawnFor: ((f: Fighter) => SpawnDef | null) | null = null;

  pickSpawn(f: Fighter): SpawnDef {
    const forced = this.spawnFor?.(f);
    if (forced) return forced;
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
      // Unsafe spawns (under the lava of Floor is Lava) only when nothing else is left.
      const unsafe = this.spawnOk && !this.spawnOk(sp) ? -1e7 : 0;
      const score = unsafe + (blocked ? -1e6 : 0) + Math.min(minD, 200);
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
        if (it.temp) it.respawnT = it.respawn ?? Infinity;
        this.emit(E.Pickup, f.id, -1, i, it.code, it.sub, it.x, it.y, it.z);
      }
    }
  }

  /** Give item i to a fighter from anywhere (Magnet Harpoon reel). */
  takeItem(f: Fighter, i: number): boolean {
    const it = this.items[i];
    if (!it || it.respawnT > 0 || !this.take(f, it)) return false;
    if (it.temp) it.respawnT = it.respawn ?? Infinity;
    this.emit(E.Pickup, f.id, -1, i, it.code, it.sub, it.x, it.y, it.z);
    return true;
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
          if (!info || !info.maxAmmo || !info.packAmmo || !(f.owned & (1 << w)) || f.ammo[w]! >= info.maxAmmo) continue;
          f.ammo[w] = Math.min(info.maxAmmo, f.ammo[w]! + info.packAmmo);
          gave = true;
        }
        if (!gave) return false;
        it.respawnT = rs.ammo;
        return true;
      }
      case ItemCode.Crate: {
        // Chaos Crate: a random Overclock mod on the held weapon for 30 s.
        this.giveMod(f, this.rng.int(0, MOD_COUNT - 1));
        it.respawnT = t.overclock.respawn;
        return true;
      }
      case ItemCode.Super: {
        // Last Light: replaces the held weapon until fired.
        f.owned |= 1 << WeaponId.LastLight;
        f.ammo[WeaponId.LastLight] = 1;
        f.lastWeapon = f.switchTo;
        f.switchTo = WeaponId.LastLight;
        f.weapon = WeaponId.LastLight;
        f.switchT = 0;
        weaponHolsterReset(f);
        it.respawnT = Infinity;
        this.emit(E.Super, f.id, -1, WeaponId.LastLight, 1, 0, f.s.x, f.s.y, f.s.z);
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
    let best = -1;
    let bestT = far;
    for (const o of this.fighters) {
      if (!o.alive || o.id === ignore) continue;
      const s = o.s;
      // Gauntlet enemies scale their hit capsule (drones small, the Construct huge).
      const r = this.t.hitRadius * o.hitScale + inflate;
      const tt = rayCapsule(ox, oy, oz, dx, dy, dz, s.x, s.y + r, s.y + s.height - r, s.z, r);
      if (tt >= 0 && tt <= bestT) {
        bestT = tt;
        best = o.id;
      }
    }
    this.lastT = bestT;
    // Enemies can shoot Last Light down: any shot crossing a warhead before it stops.
    if (this.warheadsLive > 0 && ignore >= 0) this.shootWarheads(ox, oy, oz, dx, dy, dz, bestT, ignore);
    return best;
  }

  /** Number of warheads in flight (skips the check in the common case). */
  warheadsLive = 0;

  private shootWarheads(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, far: number, shooter: number): void {
    const sh = this.fighters[shooter];
    for (const p of this.projectiles) {
      if (!p.active || p.kind !== ProjKind.Warhead || p.owner === shooter) continue;
      const owner = this.fighters[p.owner];
      if (sh && owner && !this.enemies(sh, owner)) continue;
      const tt = raySphere(ox, oy, oz, dx, dy, dz, p.x, p.y, p.z, 0.8);
      if (tt < 0 || tt > far) continue;
      p.active = false;
      this.warheadsLive--;
      if (owner) owner.warhead = -1;
      this.emit(E.Super, shooter, p.owner, WeaponId.LastLight, 3, 0, p.x, p.y, p.z);
    }
  }

  /**
   * Time scale at a point from Chrono domes: slow domes multiply by slowFighters (or
   * slowProjectiles), haste domes by haste. Overlapping domes multiply.
   */
  timeScaleAt(x: number, y: number, z: number, projectile: boolean): number {
    let k = 1;
    const m = this.t.mortar;
    for (const a of this.areas) {
      if (!a.active || (a.kind !== AreaKind.SlowDome && a.kind !== AreaKind.HasteDome)) continue;
      const dx = x - a.x;
      const dy = y - a.y;
      const dz = z - a.z;
      if (dx * dx + dy * dy + dz * dz > a.radius * a.radius) continue;
      k *= a.kind === AreaKind.HasteDome ? m.haste : projectile ? m.slowProjectiles : m.slowFighters;
    }
    return k;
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
      const d = Math.max(0, Math.hypot(dx, dy, dz) - this.t.hitRadius * o.hitScale);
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
    p.target = -1;
    p.alt = false;
    p.orbit = -1;
    p.ang = 0;
    p.slowed = false;
    p.weapon = PROJ_WEAPON[kind] ?? 0;
    // Overclock mods ride on the projectile from the moment it is fired.
    const f = owner >= 0 ? this.fighters[owner] : undefined;
    p.mod = f ? this.modsFor(f, p.weapon) : 0;
    p.extraBounces = 0;
    if (f && p.mod) {
      const o = this.t.overclock;
      if (p.mod & (1 << ModId.Rubber)) p.extraBounces += o.rubberBounces * this.modLevel(f, p.weapon, ModId.Rubber);
      if (p.mod & (1 << ModId.Ricochet)) p.extraBounces += this.modLevel(f, p.weapon, ModId.Ricochet);
    }
    if (kind === ProjKind.Warhead) this.warheadsLive++;
    return p;
  }

  /** Projectile radius for collision with the level (inflates the ray test). */
  projRadius(kind: ProjKind): number {
    return kind === ProjKind.Saw ? 0.25 : kind === ProjKind.Orb || kind === ProjKind.Knot ? 0.35 : kind === ProjKind.Shard ? 0.12 : kind === ProjKind.Warhead ? 0.5 : kind === ProjKind.Grenade ? 0.2 : kind === ProjKind.Rocket ? 0.15 : 0.1;
  }

  /** Radius including the Giant Projectiles mod. */
  private radiusOf(p: Projectile): number {
    const r = this.projRadius(p.kind);
    return p.mod & (1 << ModId.Giant) ? r * this.t.overclock.giantScale : r;
  }

  /**
   * Integrate every projectile. Each tick the projectile moves along a segment; the
   * segment is tested against the level (a ray inflated by the projectile radius: the
   * swept-sphere approximation) and against every fighter capsule inflated by the same
   * radius. The earliest contact wins.
   */
  private stepProjectiles(dt: number): void {
    const t = this.t;
    for (let pi = 0; pi < this.projectiles.length; pi++) {
      const p = this.projectiles[pi]!;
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
      if (p.orbit >= 0) {
        this.orbitKnot(p, dt);
        continue;
      }
      if (p.kind === ProjKind.Rocket && p.alt) {
        this.orbitOwner(p, dt);
        continue;
      }
      if (p.kind === ProjKind.Saw && p.bounces >= t.buzzhound.homeAfter) this.home(p, dt, t.buzzhound.homeRange, t.buzzhound.homeTurn);
      else if (p.kind === ProjKind.Rocket && p.target >= 0) this.homeOn(p, this.fighters[p.target]!, dt, t.swarm.rocketTurn);
      else if (p.mod & (1 << ModId.Homing)) this.home(p, dt, t.overclock.homingRange, 4);
      if (!p.active) continue; // proximity fuse
      if (p.kind === ProjKind.Shard) p.vy -= this.mt.gravity * 0.35 * dt;
      else if (p.kind === ProjKind.Knot) p.vy -= this.mt.gravity * this.controller.gravityScale * t.knot.gravity * dt;
      else if (p.kind === ProjKind.Grenade) p.vy -= this.mt.gravity * this.controller.gravityScale * dt;
      if (this.singularities > 0) this.bend(p, dt);
      // Chrono domes: projectiles inside move at 25% (slow) or 130% (haste). A rocket
      // leaving a slow dome exits at triple speed (the signature trick).
      let k = 1;
      if (this.domes > 0) {
        k = this.timeScaleAt(p.x, p.y, p.z, true);
        const inSlow = k < 1;
        if (p.slowed && !inSlow && p.kind === ProjKind.Rocket) {
          p.vx *= t.mortar.exitBoost;
          p.vy *= t.mortar.exitBoost;
          p.vz *= t.mortar.exitBoost;
          p.life = Math.max(p.life, 2);
        }
        p.slowed = inSlow;
      }
      if (p.kind === ProjKind.Saw && this.singularities > 0 && this.captureSaw(p, pi)) continue;
      const sp = Math.hypot(p.vx, p.vy, p.vz);
      if (sp < 1e-6) continue;
      let remaining = sp * dt * k;
      // Up to three bounces in one tick.
      for (let iter = 0; iter < 3 && remaining > 1e-6 && p.active; iter++) {
        const r = this.radiusOf(p);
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
        if (!p.active) break; // a warhead shot down by this very trace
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
          // Rubber / Ricochet: anything bounces a few extra times before it acts.
          if (p.extraBounces > 0 && p.kind !== ProjKind.Saw && p.kind !== ProjKind.Shard && p.kind !== ProjKind.Warhead) {
            p.extraBounces--;
            this.reflect(p, wnx, wny, wnz, 1);
            this.emit(E.Bounce, p.owner, -1, p.weapon, p.bounces, 0, p.x, p.y, p.z, wnx, wny, wnz);
            continue;
          }
          this.projectileHitWorld(p, wnx, wny, wnz);
          continue;
        }
        p.x += ndx * remaining;
        p.y += ndy * remaining;
        p.z += ndz * remaining;
        remaining = 0;
      }
      if (p.active && p.y < this.level.killY - 20) this.deactivate(p);
    }
  }

  /** Reflect a projectile's velocity off a surface: v' = (v - 2 (v.n) n) * k. */
  private reflect(p: Projectile, nx: number, ny: number, nz: number, k: number): void {
    const vn = p.vx * nx + p.vy * ny + p.vz * nz;
    p.vx = (p.vx - 2 * vn * nx) * k;
    p.vy = (p.vy - 2 * vn * ny) * k;
    p.vz = (p.vz - 2 * vn * nz) * k;
    p.x += nx * 0.02;
    p.y += ny * 0.02;
    p.z += nz * 0.02;
    p.bounces++;
  }

  /** Deactivate a projectile, keeping the warhead count right. */
  deactivate(p: Projectile): void {
    if (!p.active) return;
    p.active = false;
    if (p.kind === ProjKind.Warhead) {
      this.warheadsLive--;
      const o = this.fighters[p.owner];
      if (o && o.warhead >= 0 && this.projectiles[o.warhead] === p) o.warhead = -1;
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
      case ProjKind.Knot:
        this.damage(o, p.owner, t.knot.directDamage, WeaponId.GravityKnot, 0, dx * 2, 1, dz * 2);
        this.openKnot(p);
        return;
      case ProjKind.Rocket:
        this.damage(o, p.owner, t.swarm.rocketDamage, WeaponId.SwarmHive, this.isHead(o, p.y) ? EventFlag.Head : 0);
        this.explodeRocket(p, o.id);
        return;
      case ProjKind.Grenade:
        this.damage(o, p.owner, t.mortar.directDamage, WeaponId.ChronoMortar, 0, dx * 3, 1, dz * 3);
        this.openDome(p);
        return;
      case ProjKind.Warhead:
        explodeWarhead(this, p);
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
        if (p.bounces >= t.buzzhound.bounces + p.extraBounces) {
          this.emit(E.Impact, p.owner, -1, WeaponId.Buzzhound, 0, 0, p.x, p.y, p.z, nx, ny, nz);
          p.active = false;
          return;
        }
        // Reflect: v' = v - 2 (v.n) n, then speed up.
        this.reflect(p, nx, ny, nz, t.buzzhound.bounceSpeedup);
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
      case ProjKind.Knot:
        p.x += nx * 0.3;
        p.y += ny * 0.3;
        p.z += nz * 0.3;
        this.openKnot(p);
        return;
      case ProjKind.Rocket:
        this.explodeRocket(p, -1);
        return;
      case ProjKind.Grenade:
        // Grenades skid on floors and bounce off walls, then open on the next floor touch.
        if (ny > 0.6 && p.bounces > 0) {
          p.y += 0.2;
          this.openDome(p);
          return;
        }
        this.reflect(p, nx, ny, nz, 0.45);
        this.emit(E.Bounce, p.owner, -1, WeaponId.ChronoMortar, p.bounces, 0, p.x, p.y, p.z, nx, ny, nz);
        return;
      case ProjKind.Warhead:
        explodeWarhead(this, p);
        return;
    }
  }

  // ---- Gravity Knot -----------------------------------------------------------------

  /** Active singularities and domes (skip the per-projectile checks when there are none). */
  singularities = 0;
  domes = 0;

  /** A knot lands (or its fuse runs out): it becomes a singularity for `life` seconds. */
  openKnot(p: Projectile): void {
    const k = this.t.knot;
    this.deactivate(p);
    this.spawnArea(p.owner, p.x, p.y, p.z, k.radius, k.life, k.coreDps, AreaKind.Singularity);
    this.emit(E.Knot, p.owner, -1, WeaponId.GravityKnot, 1, 0, p.x, p.y, p.z);
  }

  /** Alt fire: detonate the owner's newest singularity as a repulse blast. */
  repulse(owner: number): boolean {
    const k = this.t.knot;
    let best: AreaEffect | null = null;
    for (const a of this.areas) if (a.active && a.kind === AreaKind.Singularity && a.owner === owner && (!best || a.age < best.age)) best = a;
    // A knot still in flight opens and repulses at once.
    if (!best) {
      for (const p of this.projectiles) {
        if (p.active && p.kind === ProjKind.Knot && p.owner === owner) {
          this.deactivate(p);
          this.repulseAt(owner, p.x, p.y, p.z);
          return true;
        }
      }
      return false;
    }
    this.closeArea(best, false);
    this.repulseAt(owner, best.x, best.y, best.z);
    void k;
    return true;
  }

  private repulseAt(owner: number, x: number, y: number, z: number): void {
    const k = this.t.knot;
    // Not a plain splash: a singularity has pulled its victims onto the core, where the
    // chest-from-blast vector is nearly vertical. The repulse throws them out sideways:
    // horizontal direction from the core (away from the owner when dead centre), knock
    // scaled by 1 - d / radius, plus a fixed lift.
    const own = owner >= 0 ? this.fighters[owner] : undefined;
    for (const o of this.fighters) {
      if (!o.alive) continue;
      const cy = o.s.y + o.s.height * 0.5;
      let dx = o.s.x - x;
      let dz = o.s.z - z;
      const d = Math.max(0, Math.hypot(dx, cy - y, dz) - this.t.hitRadius);
      if (d >= k.repulseRadius || !this.world.lineOfSight(x, y, z, o.s.x, cy, o.s.z, this.hit)) continue;
      let h = Math.hypot(dx, dz);
      if (h < 0.3) {
        dx = own && own !== o ? x - own.s.x : 1;
        dz = own && own !== o ? z - own.s.z : 0;
        h = Math.hypot(dx, dz) || 1;
      }
      const f = 1 - d / k.repulseRadius;
      const kn = k.repulseKnock * (0.5 + 0.5 * f);
      this.damage(o, owner, k.repulseDamage * f, WeaponId.GravityKnot, 0, (dx / h) * kn, 5, (dz / h) * kn);
    }
    this.emit(E.Knot, owner, -1, WeaponId.GravityKnot, 3, 0, x, y, z);
  }

  /** Bend projectiles toward singularities: acceleration ~ bend * speed toward the core. */
  private bend(p: Projectile, dt: number): void {
    if (p.kind === ProjKind.Warhead || p.kind === ProjKind.Knot) return;
    const kb = this.t.knot.projectileBend;
    for (const a of this.areas) {
      if (!a.active || a.kind !== AreaKind.Singularity) continue;
      const dx = a.x - p.x;
      const dy = a.y - p.y;
      const dz = a.z - p.z;
      const d = Math.hypot(dx, dy, dz);
      if (d > a.radius || d < 0.3) continue;
      const sp = Math.hypot(p.vx, p.vy, p.vz);
      const g = (kb * sp * (1 - d / a.radius) * dt) / d;
      p.vx += dx * g;
      p.vy += dy * g;
      p.vz += dz * g;
    }
  }

  /** The signature trick: a saw entering a knot is captured and orbits it as a buzzsaw ring. */
  private captureSaw(p: Projectile, pi: number): boolean {
    void pi;
    const k = this.t.knot;
    for (let i = 0; i < this.areas.length; i++) {
      const a = this.areas[i]!;
      if (!a.active || a.kind !== AreaKind.Singularity) continue;
      const dx = p.x - a.x;
      const dz = p.z - a.z;
      if (Math.hypot(dx, p.y - a.y, dz) > k.orbitRadius + 0.8) continue;
      p.orbit = i;
      p.ang = Math.atan2(dz, dx);
      p.life = Math.max(p.life, a.t + 0.5);
      this.emit(E.Bounce, p.owner, -1, WeaponId.GravityKnot, 9, 0, p.x, p.y, p.z);
      return true;
    }
    return false;
  }

  /** Orbiting saw: ride a ring around the knot, cutting anyone it touches. */
  private orbitKnot(p: Projectile, dt: number): void {
    const k = this.t.knot;
    const a = this.areas[p.orbit]!;
    if (!a.active || a.kind !== AreaKind.Singularity) {
      // The knot closed: fling the saw outward along its tangent.
      const sp = this.t.buzzhound.speed;
      p.vx = -Math.sin(p.ang) * sp;
      p.vz = Math.cos(p.ang) * sp;
      p.vy = 0;
      p.orbit = -1;
      return;
    }
    p.ang += k.orbitSpeed * dt;
    p.x = a.x + Math.cos(p.ang) * k.orbitRadius;
    p.z = a.z + Math.sin(p.ang) * k.orbitRadius;
    p.y = a.y;
    for (const o of this.fighters) {
      if (!o.alive || o.id === p.owner) continue;
      const d = Math.hypot(o.s.x - p.x, o.s.z - p.z);
      if (d > this.t.hitRadius + 0.3 || p.y < o.s.y || p.y > o.s.y + o.s.height) continue;
      this.damage(o, p.owner, p.damage * 2 * dt * 4, WeaponId.Buzzhound, 0, 0, 0.5, 0);
    }
  }

  // ---- Swarm Hive -------------------------------------------------------------------

  /** Orbiting shield rocket: circles its owner and blocks enemy projectiles it touches. */
  private orbitOwner(p: Projectile, dt: number): void {
    const sw = this.t.swarm;
    const o = this.fighters[p.owner]!;
    if (!o.alive) {
      this.deactivate(p);
      return;
    }
    p.ang += sw.orbitSpeed * dt;
    p.x = o.s.x + Math.cos(p.ang) * sw.orbitRadius;
    p.z = o.s.z + Math.sin(p.ang) * sw.orbitRadius;
    p.y = o.s.y + 1.2;
    p.life = Math.max(p.life, 1);
    for (const q of this.projectiles) {
      if (!q.active || q === p || q.owner === p.owner || q.stuck || q.kind === ProjKind.Warhead) continue;
      if (Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) > 0.7) continue;
      q.active = false;
      this.emit(E.Block, p.owner, q.owner, WeaponId.SwarmHive, q.kind, 0, q.x, q.y, q.z);
      this.explodeRocket(p, -1);
      return;
    }
  }

  explodeRocket(p: Projectile, direct: number): void {
    const sw = this.t.swarm;
    this.deactivate(p);
    this.splash(p.x, p.y, p.z, sw.splashRadius, sw.splashDamage, p.owner, WeaponId.SwarmHive, sw.knock, direct);
    this.emit(E.Impact, p.owner, -1, WeaponId.SwarmHive, 0, 0, p.x, p.y, p.z);
  }

  private homeOn(p: Projectile, o: Fighter, dt: number, turn: number): void {
    if (!o.alive) {
      p.target = -1;
      return;
    }
    const tx = o.s.x - p.x;
    const ty = o.s.y + o.s.height * 0.5 - p.y;
    const tz = o.s.z - p.z;
    // Proximity fuse for seeking rockets: a homing missile with a finite turn radius
    // (speed / turn, about 4 m) can circle a dodging target forever; inside proxRadius
    // of the chest it counts as a direct hit.
    if (p.kind === ProjKind.Rocket && tx * tx + ty * ty + tz * tz < this.t.swarm.proxRadius ** 2) {
      this.damage(o, p.owner, this.t.swarm.rocketDamage, WeaponId.SwarmHive);
      this.explodeRocket(p, o.id);
      return;
    }
    this.steer(p, tx, ty, tz, Math.min(1, turn * dt));
  }

  private steer(p: Projectile, tx: number, ty: number, tz: number, k: number): void {
    const d = Math.hypot(tx, ty, tz) || 1;
    const sp = Math.hypot(p.vx, p.vy, p.vz);
    let vx = p.vx / sp + (tx / d - p.vx / sp) * k;
    let vy = p.vy / sp + (ty / d - p.vy / sp) * k;
    let vz = p.vz / sp + (tz / d - p.vz / sp) * k;
    const l = Math.hypot(vx, vy, vz) || 1;
    vx /= l;
    vy /= l;
    vz /= l;
    p.vx = vx * sp;
    p.vy = vy * sp;
    p.vz = vz * sp;
  }

  // ---- Chrono Mortar ----------------------------------------------------------------

  openDome(p: Projectile): void {
    const m = this.t.mortar;
    this.deactivate(p);
    // At most maxDomes per owner: the oldest closes.
    let count = 0;
    let oldest: AreaEffect | null = null;
    for (const a of this.areas) {
      if (!a.active || a.owner !== p.owner || (a.kind !== AreaKind.SlowDome && a.kind !== AreaKind.HasteDome)) continue;
      count++;
      if (!oldest || a.age > oldest.age) oldest = a;
    }
    if (count >= m.maxDomes && oldest) this.closeArea(oldest, false);
    this.spawnArea(p.owner, p.x, p.y, p.z, m.domeRadius, m.domeTime, 0, p.alt ? AreaKind.HasteDome : AreaKind.SlowDome);
    this.emit(E.Dome, p.owner, -1, WeaponId.ChronoMortar, p.alt ? 1 : 0, 0, p.x, p.y, p.z);
  }

  /** Homing (Buzzhound after the third bounce, Homing mod): steer to the nearest enemy in range. */
  private home(p: Projectile, dt: number, range: number, turn: number): void {
    const owner = p.owner >= 0 ? this.fighters[p.owner]! : null;
    let best: Fighter | null = null;
    let bestD = range;
    for (const o of this.fighters) {
      if (!o.alive || (owner && !this.enemies(owner, o))) continue;
      const d = Math.hypot(o.s.x - p.x, o.s.y + o.s.height * 0.5 - p.y, o.s.z - p.z);
      if (d < bestD && this.world.lineOfSight(p.x, p.y, p.z, o.s.x, o.s.y + o.s.height * 0.5, o.s.z, this.hit)) {
        bestD = d;
        best = o;
      }
    }
    if (!best) return;
    // Turn the velocity toward the target at `turn` per second (blend, then renormalise).
    this.steer(p, best.s.x - p.x, best.s.y + best.s.height * 0.5 - p.y, best.s.z - p.z, Math.min(1, turn * dt));
  }

  explodeOrb(p: Projectile): void {
    const a = this.t.arc;
    this.splash(p.x, p.y, p.z, a.orbRadius, a.orbDamage, p.owner, WeaponId.ArcLance, 6);
    this.emit(E.Impact, p.owner, -1, WeaponId.ArcLance, 2, 0, p.x, p.y, p.z);
    p.active = false;
  }

  private expire(p: Projectile): void {
    if (p.kind === ProjKind.Orb) this.explodeOrb(p);
    else if (p.kind === ProjKind.Knot) this.openKnot(p);
    else if (p.kind === ProjKind.Grenade) this.openDome(p);
    else if (p.kind === ProjKind.Rocket) this.explodeRocket(p, -1);
    else if (p.kind === ProjKind.Warhead) explodeWarhead(this, p);
    else this.deactivate(p);
  }

  // =====================================================================================
  // Area effects (Overload storm)

  spawnArea(owner: number, x: number, y: number, z: number, radius: number, time: number, dps: number, kind: AreaKind = AreaKind.Storm): void {
    for (const a of this.areas) {
      if (a.active) continue;
      a.active = true;
      a.kind = kind;
      a.age = 0;
      a.owner = owner;
      a.x = x;
      a.y = y;
      a.z = z;
      a.radius = radius;
      a.t = time;
      a.dps = dps;
      if (kind === AreaKind.Singularity) this.singularities++;
      else if (kind === AreaKind.SlowDome || kind === AreaKind.HasteDome) this.domes++;
      return;
    }
  }

  /** End an area. A singularity that runs its course collapses with a burst. */
  closeArea(a: AreaEffect, natural: boolean): void {
    if (!a.active) return;
    a.active = false;
    if (a.kind === AreaKind.Singularity) {
      this.singularities--;
      if (natural) {
        const k = this.t.knot;
        this.splash(a.x, a.y, a.z, k.collapseRadius, k.collapseDamage, a.owner, WeaponId.GravityKnot, -6);
        this.emit(E.Knot, a.owner, -1, WeaponId.GravityKnot, 2, 0, a.x, a.y, a.z);
      }
      // Pulled pickups drift home.
      for (const it of this.items) {
        if (it.hx === undefined) continue;
        it.x = it.hx;
        it.y = it.hy!;
        it.z = it.hz!;
      }
    } else if (a.kind === AreaKind.SlowDome || a.kind === AreaKind.HasteDome) this.domes--;
  }

  private stepAreas(dt: number): void {
    const kn = this.t.knot;
    for (const a of this.areas) {
      if (!a.active) continue;
      a.t -= dt;
      a.age += dt;
      if (a.t <= 0) {
        this.closeArea(a, true);
        continue;
      }
      if (a.kind === AreaKind.SlowDome || a.kind === AreaKind.HasteDome) continue;
      if (a.kind === AreaKind.Singularity) {
        // Pull: acceleration toward the core, `pull` at the rim rising to 2x at the core,
        // applied as a velocity change. The core cuts at coreDps.
        for (const o of this.fighters) {
          if (!o.alive) continue;
          const dx = a.x - o.s.x;
          const dy = a.y - (o.s.y + o.s.height * 0.5);
          const dz = a.z - o.s.z;
          const d = Math.hypot(dx, dy, dz);
          if (d > a.radius || d < 1e-3) continue;
          const acc = kn.pull * (2 - d / a.radius) * dt;
          this.controller.impulse(o.s, (dx / d) * acc, (dy / d) * acc + (o.s.grounded ? 0 : this.mt.gravity * 0.5 * dt), (dz / d) * acc);
          if (d < kn.coreRadius + this.t.hitRadius) this.damage(o, a.owner, a.dps * dt, WeaponId.GravityKnot);
        }
        // Pickups drift toward the core.
        for (const it of this.items) {
          if (it.respawnT > 0) continue;
          const dx = a.x - it.x;
          const dz = a.z - it.z;
          const d = Math.hypot(dx, dz);
          if (d > a.radius || d < 0.5) continue;
          const step = Math.min(d - 0.5, kn.itemPull * dt);
          it.x += (dx / d) * step;
          it.z += (dz / d) * step;
        }
        continue;
      }
      for (const o of this.fighters) {
        if (!o.alive) continue;
        const d = Math.hypot(o.s.x - a.x, o.s.y + o.s.height * 0.5 - a.y, o.s.z - a.z);
        if (d > a.radius + this.t.hitRadius * o.hitScale) continue;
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

/** Weapon credited for each projectile kind. */
const PROJ_WEAPON: Record<number, number> = {
  [ProjKind.Bolt]: WeaponId.Tally,
  [ProjKind.Saw]: WeaponId.Buzzhound,
  [ProjKind.Orb]: WeaponId.ArcLance,
  [ProjKind.Shard]: WeaponId.PrismRail,
  [ProjKind.Knot]: WeaponId.GravityKnot,
  [ProjKind.Rocket]: WeaponId.SwarmHive,
  [ProjKind.Grenade]: WeaponId.ChronoMortar,
  [ProjKind.Warhead]: WeaponId.LastLight,
};

/** Runtime item from a generator ItemDef. The generator's weapon slot is the weapon id;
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

