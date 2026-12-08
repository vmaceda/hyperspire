/**
 * Weapon fire logic for the Phase 3 weapons (slots 1 to 5 and 9; slots 6 to 8 and 10 to
 * 12 plus Last Light live in weapons2.ts). Each weapon has a primary fire, an alt fire
 * and a signature trick:
 *
 *   1 Kinetic Gauntlet  hold to charge a punch (breaks armour and Buzzhound shields,
 *                       launches); alt punches the floor to launch yourself upward.
 *                       Trick: a punch parries incoming projectiles back at 2x speed.
 *   2 Tally Pistol      infinite pulse bolts; alt is a 3-round burst that marks the
 *                       target through walls for 3 s. Trick: a second pickup = Twin Tally.
 *   3 Doorbreaker       12-pellet coil shotgun with heavy knockback; alt is a slug that
 *                       ricochets once and gains damage. Trick: shotgun jump (fire at your
 *                       feet to vault about 4 m).
 *   4 Buzzhound         saw blades bounce up to 5 times, faster each time; alt holds a
 *                       spinning cutting shield that blocks projectiles. Trick: after
 *                       the third bounce a blade homes on the nearest enemy within 8 m.
 *   5 Arc Lance         hitscan lightning chaining to 3 more targets within 6 m; alt is a
 *                       slow Arc Orb. Trick: hit your own orb with the beam -> Overload storm.
 *   9 Prism Rail        hold to charge a hitscan rail that pierces players and thin
 *                       walls; alt fires a prism shard that sticks to surfaces. Trick: a
 *                       rail through a shard splits into five beams.
 *
 * Spread patterns are deterministic (golden-angle discs rotated per shot), never random.
 */
import { Action, isHeld, wasPressed, type InputFrame } from '../../input/actions';
import { WEAPON_INFO, WEAPON_IDS, WeaponId } from './config';
import type { CombatSystem, Vec3Out } from './combat';
import { raySphere, rayCapsule, spreadDir } from './hits';
import { CombatEventType as E, EventFlag, ProjKind, ShotKind, type Fighter } from './types';
import { chronoMortar, dropCannon, echoRepeater, gravityKnot, lastLight, magnetHarpoon, recordShot, swarmHive } from './weapons2';

const GOLDEN = 2.399963229728653;
const eye: Vec3Out = { x: 0, y: 0, z: 0 };
const dir: Vec3Out = { x: 0, y: 0, z: 0 };
const d2: Vec3Out = { x: 0, y: 0, z: 0 };
/** Per-target accumulators for the shotgun (one Hit event per target per shot). */
const pelletDmg = new Float64Array(64);
const pelletHits = new Int32Array(64);
const pelletHead = new Uint8Array(64);

/** Clear per-weapon transient state (on switch, death, respawn). */
export function weaponHolsterReset(f: Fighter): void {
  f.charge = -1;
  f.burstLeft = 0;
  f.beam = false;
  f.shield = false;
  f.chainCount = 0;
  f.lockCount = 0;
}

/** Best owned weapon with ammo, for auto-switching when empty. */
function bestWeapon(sys: CombatSystem, f: Fighter): WeaponId {
  const order: WeaponId[] = [WeaponId.PrismRail, WeaponId.SwarmHive, WeaponId.ArcLance, WeaponId.EchoRepeater, WeaponId.DropCannon, WeaponId.Buzzhound, WeaponId.GravityKnot, WeaponId.Doorbreaker, WeaponId.Tally, WeaponId.Gauntlet];
  for (const w of order) if (f.owned & (1 << w) && sys.hasAmmo(f, w)) return w;
  return WeaponId.Gauntlet;
}

function cycle(f: Fighter, step: number): WeaponId {
  const n = WEAPON_IDS.length;
  let i = WEAPON_IDS.indexOf(f.switchTo);
  for (let k = 0; k < n; k++) {
    i = (i + step + n) % n;
    const w = WEAPON_IDS[i]!;
    if (f.owned & (1 << w)) return w;
  }
  return f.switchTo;
}

export function stepWeapon(sys: CombatSystem, f: Fighter, fr: InputFrame, dt: number): void {
  // Snap tiny remainders to zero: 0.1 s minus six 1/60 s ticks leaves ~1e-17 in floating
  // point, which would otherwise cost a whole extra tick per shot.
  f.refireT = f.refireT - dt > 1e-6 ? f.refireT - dt : 0;
  f.altRefireT = f.altRefireT - dt > 1e-6 ? f.altRefireT - dt : 0;
  f.beam = false;
  f.shield = false;
  f.chainCount = 0;

  // ---- Switching ----
  // Holding Last Light: it stays up until fired (switching is locked).
  if (f.switchTo === WeaponId.LastLight) {
    f.weapon = WeaponId.LastLight;
    lastLight(sys, f, fr);
    return;
  }
  if (fr.weapon > 0 && fr.weapon <= 12) sys.selectWeapon(f, fr.weapon as WeaponId);
  else if (wasPressed(fr, Action.NextWeapon)) sys.selectWeapon(f, cycle(f, 1));
  else if (wasPressed(fr, Action.PrevWeapon)) sys.selectWeapon(f, cycle(f, -1));
  else if (wasPressed(fr, Action.WeaponWheel) && f.lastWeapon) sys.selectWeapon(f, f.lastWeapon);
  if (f.switchT > 0) {
    f.switchT -= dt;
    if (f.switchT > 0) return;
    f.weapon = f.switchTo;
  }
  f.weapon = f.switchTo;

  // ---- Quick melee (V / right stick click): a tap punch with any weapon up ----
  if (wasPressed(fr, Action.Melee) && f.refireT <= 0 && f.weapon !== WeaponId.Gauntlet) {
    punch(sys, f, false);
    f.refireT = sys.t.gauntlet.refire;
    return;
  }

  // ---- Out of ammo ----
  const w = f.weapon;
  if ((wasPressed(fr, Action.Fire) || wasPressed(fr, Action.AltFire)) && !sys.hasAmmo(f, w)) {
    sys.emit(E.Dry, f.id, -1, w, 0, 0, f.s.x, f.s.y, f.s.z);
    sys.selectWeapon(f, bestWeapon(sys, f));
    return;
  }

  switch (w) {
    case WeaponId.Gauntlet:
      gauntlet(sys, f, fr, dt);
      break;
    case WeaponId.Tally:
      tally(sys, f, fr, dt);
      break;
    case WeaponId.Doorbreaker:
      doorbreaker(sys, f, fr);
      break;
    case WeaponId.Buzzhound:
      buzzhound(sys, f, fr, dt);
      break;
    case WeaponId.ArcLance:
      arcLance(sys, f, fr, dt);
      break;
    case WeaponId.GravityKnot:
      gravityKnot(sys, f, fr);
      break;
    case WeaponId.SwarmHive:
      swarmHive(sys, f, fr, dt);
      break;
    case WeaponId.ChronoMortar:
      chronoMortar(sys, f, fr);
      break;
    case WeaponId.PrismRail:
      prismRail(sys, f, fr, dt);
      break;
    case WeaponId.MagnetHarpoon:
      magnetHarpoon(sys, f, fr);
      break;
    case WeaponId.EchoRepeater:
      echoRepeater(sys, f, fr);
      break;
    case WeaponId.DropCannon:
      dropCannon(sys, f, fr, dt);
      break;
  }
}

// =======================================================================================
// 1. Kinetic Gauntlet

function gauntlet(sys: CombatSystem, f: Fighter, fr: InputFrame, dt: number): void {
  const g = sys.t.gauntlet;
  if (f.charge < 0 && f.refireT <= 0 && wasPressed(fr, Action.Fire)) f.charge = 0;
  if (f.charge >= 0) {
    if (isHeld(fr, Action.Fire)) {
      f.charge = Math.min(g.chargeTime, f.charge + dt);
    } else {
      punch(sys, f, f.charge >= g.chargeTime - 1e-6);
      f.charge = -1;
      f.refireT = g.refire;
    }
    return;
  }
  // Alt: punch the floor to launch upward (needs a surface close below).
  if (wasPressed(fr, Action.AltFire) && f.floorCdT <= 0 && f.refireT <= 0) {
    const s = f.s;
    const below = s.grounded ? 0 : sys.traceWorld(s.x, s.y + 0.1, s.z, 0, -1, 0, 2.5);
    if (below < 2.5) {
      sys.controller.impulse(s, 0, Math.max(0, g.floorLaunch - Math.max(0, s.vy)), 0);
      f.floorCdT = g.floorCooldown;
      f.refireT = g.refire;
      sys.splash(s.x, s.y + 0.3, s.z, 3, 15, f.id, WeaponId.Gauntlet, 7, f.id);
      sys.emit(E.FloorLaunch, f.id, -1, WeaponId.Gauntlet, 0, 0, s.x, s.y, s.z);
    }
  }
}

/** A punch: hit the first fighter in reach, and parry any projectile in front. */
function punch(sys: CombatSystem, f: Fighter, charged: boolean): void {
  const g = sys.t.gauntlet;
  sys.eye(f, eye);
  sys.aim(f, dir);
  sys.emit(E.Shot, f.id, -1, WeaponId.Gauntlet, charged ? 1 : 0, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);

  // Parry: projectiles within reach and inside the cone go back the way we aim, at 2x.
  const cone = Math.cos((g.parryConeDeg * Math.PI) / 180);
  for (const p of sys.projectiles) {
    if (!p.active || p.stuck || p.owner === f.id || p.kind === ProjKind.Shard) continue;
    const dx = p.x - eye.x;
    const dy = p.y - eye.y;
    const dz = p.z - eye.z;
    const d = Math.hypot(dx, dy, dz);
    if (d > g.parryRange || (d > 0.3 && (dx * dir.x + dy * dir.y + dz * dir.z) / d < cone)) continue;
    const sp = Math.hypot(p.vx, p.vy, p.vz) * g.parrySpeedScale;
    p.vx = dir.x * sp;
    p.vy = dir.y * sp;
    p.vz = dir.z * sp;
    p.owner = f.id;
    p.parried = true;
    sys.emit(E.Parry, f.id, -1, WeaponId.Gauntlet, p.kind, 0, p.x, p.y, p.z);
  }

  const reach = Math.min(g.range, sys.traceWorld(eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, g.range));
  const id = sys.traceFighters(eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, reach, f.id, 0.35);
  if (id < 0) return;
  const o = sys.fighters[id]!;
  const dmg = charged ? g.chargedDamage : g.tapDamage;
  let kx = dir.x * g.knockback;
  let ky = dir.y * g.knockback + 2;
  let kz = dir.z * g.knockback;
  if (charged) {
    kx += dir.x * g.chargedLaunch;
    ky += Math.max(0, dir.y) * g.chargedLaunch + 5;
    kz += dir.z * g.chargedLaunch;
  }
  if (o.shield) {
    o.shield = false;
    o.shieldBrokenT = 1.5;
    sys.emit(E.ShieldBreak, f.id, o.id, WeaponId.Gauntlet, 0, 0, o.s.x, o.s.y + 1, o.s.z);
  }
  const head = sys.isHead(o, eye.y + dir.y * sys.lastT);
  sys.damage(o, f.id, dmg, WeaponId.Gauntlet, head ? EventFlag.Head : 0, kx, ky, kz, g.armorBreak);
}

// =======================================================================================
// 2. Tally Pistol

function tally(sys: CombatSystem, f: Fighter, fr: InputFrame, dt: number): void {
  const t = sys.t.tally;
  if (f.burstLeft > 0) {
    f.burstT -= dt;
    while (f.burstLeft > 0 && f.burstT <= 1e-9) {
      bolt(sys, f, t.burstDamage, true);
      f.burstLeft--;
      f.burstT += t.burstGap;
    }
    if (f.burstLeft === 0) {
      f.altRefireT = t.burstCooldown;
      f.refireT = Math.max(f.refireT, 0.15);
    }
    return;
  }
  if (wasPressed(fr, Action.AltFire) && f.altRefireT <= 0 && f.refireT <= 0) {
    f.burstLeft = 3;
    f.burstT = 0;
    bolt(sys, f, t.burstDamage, true);
    f.burstLeft--;
    f.burstT = t.burstGap;
    return;
  }
  if (isHeld(fr, Action.Fire) && f.refireT <= 0) {
    const twin = f.twin;
    bolt(sys, f, t.damage * (twin ? t.twinDamageScale : 1), false);
    f.refireT = t.refire * (twin ? t.twinRefireScale : 1);
  }
}

function bolt(sys: CombatSystem, f: Fighter, damage: number, mark: boolean): void {
  const t = sys.t.tally;
  sys.eye(f, eye);
  sys.aim(f, dir);
  const p = sys.spawnProjectile(ProjKind.Bolt, f.id, eye.x, eye.y, eye.z, dir.x * t.speed, dir.y * t.speed, dir.z * t.speed, 2, damage);
  if (p) p.mark = mark;
  f.twinSide = f.twin ? -f.twinSide : 1;
  sys.emit(E.Shot, f.id, -1, WeaponId.Tally, mark ? 1 : 0, f.twinSide, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
}

// =======================================================================================
// 3. Doorbreaker

function doorbreaker(sys: CombatSystem, f: Fighter, fr: InputFrame): void {
  const t = sys.t.doorbreaker;
  if (isHeld(fr, Action.Fire) && f.refireT <= 0 && f.ammo[WeaponId.Doorbreaker]! >= 1) {
    f.ammo[WeaponId.Doorbreaker]! -= 1;
    f.refireT = t.refire;
    f.altRefireT = Math.max(f.altRefireT, t.refire);
    shotgun(sys, f);
    return;
  }
  if (isHeld(fr, Action.AltFire) && f.altRefireT <= 0 && f.refireT <= 0 && f.ammo[WeaponId.Doorbreaker]! >= t.slugAmmo) {
    f.ammo[WeaponId.Doorbreaker]! -= t.slugAmmo;
    f.altRefireT = t.slugRefire;
    f.refireT = t.slugRefire;
    slug(sys, f);
  }
}

function shotgun(sys: CombatSystem, f: Fighter): void {
  const t = sys.t.doorbreaker;
  sys.eye(f, eye);
  sys.aim(f, dir);
  sys.emit(E.Shot, f.id, -1, WeaponId.Doorbreaker, 0, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  const n = sys.fighters.length;
  pelletDmg.fill(0, 0, n);
  pelletHits.fill(0, 0, n);
  pelletHead.fill(0, 0, n);
  const spread = (t.spreadDeg * Math.PI) / 180;
  const rot = sys.tick * 0.7;
  for (let i = 0; i < t.pellets; i++) {
    // Golden-angle disc: pellet i at radius spread*sqrt(i/n), angle i*golden + rot.
    const r = spread * Math.sqrt(i / t.pellets);
    const a = i * GOLDEN + rot;
    spreadDir(dir, r * Math.cos(a), r * Math.sin(a), d2);
    const w = sys.traceWorld(eye.x, eye.y, eye.z, d2.x, d2.y, d2.z, t.range);
    const end = Math.min(w, t.range);
    const id = sys.traceFighters(eye.x, eye.y, eye.z, d2.x, d2.y, d2.z, end, f.id);
    const len = id >= 0 ? sys.lastT : end;
    if (id >= 0) {
      pelletDmg[id] = pelletDmg[id]! + t.pelletDamage;
      pelletHits[id] = pelletHits[id]! + 1;
      if (sys.isHead(sys.fighters[id]!, eye.y + d2.y * len)) pelletHead[id] = 1;
    } else if (w < t.range) {
      sys.emit(E.Impact, f.id, -1, WeaponId.Doorbreaker, 0, 0, eye.x + d2.x * len, eye.y + d2.y * len, eye.z + d2.z * len, sys.hit.nx, sys.hit.ny, sys.hit.nz);
    }
    if (i % 2 === 0) sys.emit(E.Tracer, f.id, -1, WeaponId.Doorbreaker, 0, 0, eye.x, eye.y, eye.z, eye.x + d2.x * len, eye.y + d2.y * len, eye.z + d2.z * len);
  }
  for (let id = 0; id < n; id++) {
    if (!pelletHits[id]) continue;
    const k = t.pelletKnockback * pelletHits[id]!;
    sys.damage(sys.fighters[id]!, f.id, pelletDmg[id]!, WeaponId.Doorbreaker, pelletHead[id] ? EventFlag.Head : 0, dir.x * k, dir.y * k + k * 0.25, dir.z * k);
  }

  // Shotgun jump: aiming steeply down at a surface within reach vaults you about 4 m.
  if (f.s.pitch < -0.8) {
    const w = sys.traceWorld(eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, t.jumpReach);
    if (w < t.jumpReach) {
      const g = sys.mt.gravity;
      const v = Math.sqrt(2 * g * t.jumpHeight);
      sys.controller.impulse(f.s, -dir.x * 4, Math.max(0, v - Math.max(0, f.s.vy)), -dir.z * 4);
      sys.emit(E.ShotgunJump, f.id, -1, WeaponId.Doorbreaker, 0, 0, f.s.x, f.s.y, f.s.z);
    }
  }
}

function slug(sys: CombatSystem, f: Fighter): void {
  const t = sys.t.doorbreaker;
  sys.eye(f, eye);
  sys.aim(f, dir);
  sys.emit(E.Shot, f.id, -1, WeaponId.Doorbreaker, 1, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  let ox = eye.x;
  let oy = eye.y;
  let oz = eye.z;
  let dx = dir.x;
  let dy = dir.y;
  let dz = dir.z;
  let range = t.range * 2;
  let damage = t.slugDamage;
  let ignore = f.id;
  for (let bounce = 0; bounce < 2; bounce++) {
    const w = sys.traceWorld(ox, oy, oz, dx, dy, dz, range);
    const nx = sys.hit.nx;
    const ny = sys.hit.ny;
    const nz = sys.hit.nz;
    const id = sys.traceFighters(ox, oy, oz, dx, dy, dz, Math.min(w, range), ignore);
    const len = id >= 0 ? sys.lastT : Math.min(w, range);
    sys.emit(E.Tracer, f.id, -1, WeaponId.Doorbreaker, 1, 0, ox, oy, oz, ox + dx * len, oy + dy * len, oz + dz * len);
    if (id >= 0) {
      const o = sys.fighters[id]!;
      const head = sys.isHead(o, oy + dy * len);
      sys.damage(o, f.id, damage, WeaponId.Doorbreaker, head ? EventFlag.Head : 0, dx * 5, 2, dz * 5);
      return;
    }
    if (w >= range) return;
    const hx = ox + dx * w;
    const hy = oy + dy * w;
    const hz = oz + dz * w;
    sys.emit(E.Impact, f.id, -1, WeaponId.Doorbreaker, 1, 0, hx, hy, hz, nx, ny, nz);
    // Ricochet once: reflect off the surface, gain damage. The shooter can be hit now.
    const vn = dx * nx + dy * ny + dz * nz;
    dx -= 2 * vn * nx;
    dy -= 2 * vn * ny;
    dz -= 2 * vn * nz;
    ox = hx + nx * 0.02;
    oy = hy + ny * 0.02;
    oz = hz + nz * 0.02;
    range -= w;
    damage *= 1 + t.slugBounceBonus;
    ignore = -1;
  }
}

// =======================================================================================
// 4. Buzzhound

function buzzhound(sys: CombatSystem, f: Fighter, fr: InputFrame, dt: number): void {
  const t = sys.t.buzzhound;
  const W = WeaponId.Buzzhound;
  if (isHeld(fr, Action.AltFire) && f.shieldBrokenT <= 0 && f.ammo[W]! > 0) {
    f.shield = true;
    f.ammo[W] = Math.max(0, f.ammo[W]! - t.shieldAmmoPerSec * dt);
    sys.eye(f, eye);
    sys.aim(f, dir);
    const cone = Math.cos(Math.PI / 3);
    // Cut enemies in front.
    for (const o of sys.fighters) {
      if (!o.alive || !sys.enemies(f, o)) continue;
      const dx = o.s.x - eye.x;
      const dy = o.s.y + o.s.height * 0.5 - eye.y;
      const dz = o.s.z - eye.z;
      const d = Math.hypot(dx, dy, dz);
      if (d > t.shieldRange + sys.t.hitRadius || (dx * dir.x + dy * dir.y + dz * dir.z) / d < cone) continue;
      sys.damage(o, f.id, t.shieldDps * dt, W, 0, (dx / d) * 0.3, 0, (dz / d) * 0.3);
    }
    // Block enemy projectiles in front.
    for (const p of sys.projectiles) {
      if (!p.active || p.owner === f.id || p.stuck) continue;
      const dx = p.x - eye.x;
      const dy = p.y - eye.y;
      const dz = p.z - eye.z;
      const d = Math.hypot(dx, dy, dz);
      if (d > t.shieldRange + 0.5 || (d > 0.2 && (dx * dir.x + dy * dir.y + dz * dir.z) / d < cone)) continue;
      p.active = false;
      sys.emit(E.Block, f.id, p.owner, W, p.kind, 0, p.x, p.y, p.z);
    }
    return;
  }
  if (isHeld(fr, Action.Fire) && f.refireT <= 0 && f.ammo[W]! >= 1) {
    f.ammo[W]! -= 1;
    f.refireT = t.refire;
    sys.eye(f, eye);
    sys.aim(f, dir);
    sys.spawnProjectile(ProjKind.Saw, f.id, eye.x, eye.y - 0.1, eye.z, dir.x * t.speed, dir.y * t.speed, dir.z * t.speed, t.life, t.damage);
    sys.emit(E.Shot, f.id, -1, W, 0, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  }
}

// =======================================================================================
// 5. Arc Lance

function arcLance(sys: CombatSystem, f: Fighter, fr: InputFrame, dt: number): void {
  const a = sys.t.arc;
  const W = WeaponId.ArcLance;
  if (isHeld(fr, Action.Fire) && f.ammo[W]! > 0) {
    if (wasPressed(fr, Action.Fire) || !f.beam) sys.emit(E.Shot, f.id, -1, W, 0, 0, f.s.x, f.s.y + 1.5, f.s.z);
    f.ammo[W] = Math.max(0, f.ammo[W]! - a.ammoPerSec * dt);
    beam(sys, f, dt);
    return;
  }
  if (isHeld(fr, Action.AltFire) && f.altRefireT <= 0 && f.ammo[W]! >= a.orbAmmo) {
    f.ammo[W]! -= a.orbAmmo;
    f.altRefireT = a.orbRefire;
    sys.eye(f, eye);
    sys.aim(f, dir);
    sys.spawnProjectile(ProjKind.Orb, f.id, eye.x + dir.x * 0.6, eye.y + dir.y * 0.6 - 0.1, eye.z + dir.z * 0.6, dir.x * a.orbSpeed, dir.y * a.orbSpeed, dir.z * a.orbSpeed, a.orbLife, a.orbDamage);
    recordShot(sys, f, ShotKind.Orb, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
    sys.emit(E.Shot, f.id, -1, W, 1, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  }
}

function beam(sys: CombatSystem, f: Fighter, dt: number): void {
  sys.eye(f, eye);
  sys.aim(f, dir);
  recordShot(sys, f, ShotKind.Beam, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  beamFrom(sys, f, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, dt, false);
}

/**
 * One tick of Arc Lance beam from (ox, oy, oz) along (dx, dy, dz). `echo` = replayed by an
 * Echo Repeater hologram: same damage and Overload rules, but it does not move the
 * owner's own beam visuals (a Tracer is emitted instead).
 */
export function beamFrom(sys: CombatSystem, f: Fighter, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, dt: number, echo: boolean): void {
  const a = sys.t.arc;
  const W = WeaponId.ArcLance;
  if (!echo) f.beam = true;
  const w = sys.traceWorld(ox, oy, oz, dx, dy, dz, a.range);
  let end = Math.min(w, a.range);
  // Own orbs on the beam: Overload.
  let orb = -1;
  for (let i = 0; i < sys.projectiles.length; i++) {
    const p = sys.projectiles[i]!;
    if (!p.active || p.kind !== ProjKind.Orb || p.owner !== f.id) continue;
    const tt = raySphere(ox, oy, oz, dx, dy, dz, p.x, p.y, p.z, 0.7);
    if (tt >= 0 && tt < end) {
      end = tt;
      orb = i;
    }
  }
  const id = sys.traceFighters(ox, oy, oz, dx, dy, dz, end, f.id);
  if (id >= 0) {
    end = sys.lastT;
    orb = -1;
  }
  const bx = ox + dx * end;
  const by = oy + dy * end;
  const bz = oz + dz * end;
  if (echo) sys.emit(E.Tracer, f.id, -1, W, 2, 0, ox, oy, oz, bx, by, bz);
  else {
    f.beamX = bx;
    f.beamY = by;
    f.beamZ = bz;
  }
  if (orb >= 0) {
    const p = sys.projectiles[orb]!;
    p.active = false;
    sys.splash(p.x, p.y, p.z, a.overloadRadius, a.overloadBurst, f.id, W, 8);
    sys.spawnArea(f.id, p.x, p.y, p.z, a.overloadRadius, a.overloadTime, a.overloadDps);
    sys.emit(E.Overload, f.id, -1, W, echo ? 1 : 0, 0, p.x, p.y, p.z);
    return;
  }
  if (id < 0) return;
  const o = sys.fighters[id]!;
  const head = sys.isHead(o, by);
  sys.damage(o, f.id, a.dps * dt, W, head ? EventFlag.Head : 0);
  if (echo) return;
  // Chain to up to chainCount more enemies, each within chainRange of the previous link.
  let prev = o;
  const used = (1 << o.id) | (1 << f.id);
  let mask = used;
  for (let k = 0; k < a.chainCount; k++) {
    let best: Fighter | null = null;
    let bestD = a.chainRange;
    for (const c of sys.fighters) {
      if (!c.alive || mask & (1 << c.id) || !sys.enemies(f, c)) continue;
      const d = Math.hypot(c.s.x - prev.s.x, c.s.y - prev.s.y, c.s.z - prev.s.z);
      if (d >= bestD) continue;
      if (!sys.world.lineOfSight(prev.s.x, prev.s.y + 1, prev.s.z, c.s.x, c.s.y + 1, c.s.z, sys.hit)) continue;
      best = c;
      bestD = d;
    }
    if (!best) break;
    mask |= 1 << best.id;
    f.chain[f.chainCount++] = best.id;
    sys.damage(best, f.id, a.dps * a.chainScale * dt, W);
    prev = best;
  }
  // Keep the first link at index 0 for rendering: the beam end is the primary target.
  for (let k = f.chainCount; k > 0; k--) f.chain[k] = f.chain[k - 1]!;
  f.chain[0] = o.id;
  f.chainCount++;
}

// =======================================================================================
// 9. Prism Rail

function prismRail(sys: CombatSystem, f: Fighter, fr: InputFrame, dt: number): void {
  const r = sys.t.rail;
  const W = WeaponId.PrismRail;
  if (f.charge < 0 && f.refireT <= 0 && wasPressed(fr, Action.Fire) && f.ammo[W]! >= 1) f.charge = 0;
  if (f.charge >= 0) {
    if (isHeld(fr, Action.Fire)) {
      f.charge = Math.min(r.chargeTime, f.charge + dt);
      return;
    }
    const k = f.charge / r.chargeTime;
    f.charge = -1;
    f.ammo[W]! -= 1;
    f.refireT = r.refire;
    sys.eye(f, eye);
    sys.aim(f, dir);
    sys.emit(E.Shot, f.id, -1, W, k, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
    rail(sys, f, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, r.minDamage + (r.maxDamage - r.minDamage) * k, true, 0);
    return;
  }
  if (wasPressed(fr, Action.AltFire) && f.altRefireT <= 0 && f.ammo[W]! >= r.shardAmmo) {
    f.ammo[W]! -= r.shardAmmo;
    f.altRefireT = 0.5;
    // At most two shards per fighter: the oldest is removed.
    let count = 0;
    let oldest = -1;
    let oldestSerial = Infinity;
    for (let i = 0; i < sys.projectiles.length; i++) {
      const p = sys.projectiles[i]!;
      if (!p.active || p.kind !== ProjKind.Shard || p.owner !== f.id) continue;
      count++;
      if (p.serial < oldestSerial) {
        oldestSerial = p.serial;
        oldest = i;
      }
    }
    if (count >= 2 && oldest >= 0) sys.projectiles[oldest]!.active = false;
    sys.eye(f, eye);
    sys.aim(f, dir);
    sys.spawnProjectile(ProjKind.Shard, f.id, eye.x, eye.y, eye.z, dir.x * r.shardSpeed, dir.y * r.shardSpeed, dir.z * r.shardSpeed, r.shardLife, 0);
    sys.emit(E.Shot, f.id, -1, W, -1, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  }
}

/**
 * Fire one rail beam. Pierces every fighter on its path and up to one thin wall
 * (thickness <= pierceThickness, found by a second ray from just inside the wall).
 * If it passes through a prism shard (and `split`), it ends there and five beams fan
 * out from the shard: one straight on and four on a cone of splitSpreadDeg.
 * `hitMask` keeps a fighter from being hit twice by the same shot.
 */
function rail(sys: CombatSystem, f: Fighter, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, damage: number, split: boolean, hitMask: number): number {
  const r = sys.t.rail;
  const W = WeaponId.PrismRail;
  let range = r.range;
  let pierced = 0;
  for (let seg = 0; seg < 3; seg++) {
    const w = sys.traceWorld(ox, oy, oz, dx, dy, dz, range);
    const nx = sys.hit.nx;
    const ny = sys.hit.ny;
    const nz = sys.hit.nz;
    let end = Math.min(w, range);
    let shard = -1;
    let prism = -1;
    if (split) {
      // Theme prisms split a beam like a shard but are never used up.
      const prisms = sys.level.prisms;
      if (prisms) {
        for (let i = 0; i < prisms.length; i++) {
          const q = prisms[i]!;
          const tt = raySphere(ox, oy, oz, dx, dy, dz, q[0], q[1], q[2], sys.t.themes.prismRadius);
          if (tt >= 0 && tt < end) {
            end = tt;
            prism = i;
          }
        }
      }
      for (let i = 0; i < sys.projectiles.length; i++) {
        const p = sys.projectiles[i]!;
        if (!p.active || p.kind !== ProjKind.Shard) continue;
        const tt = raySphere(ox, oy, oz, dx, dy, dz, p.x, p.y, p.z, r.shardHitRadius);
        if (tt >= 0 && tt < end) {
          end = tt;
          shard = i;
          prism = -1;
        }
      }
    }
    // Pierce players: every fighter along [0, end].
    for (const o of sys.fighters) {
      if (!o.alive || o.id === f.id || hitMask & (1 << o.id)) continue;
      const rr = sys.t.hitRadius * o.hitScale;
      const tt = rayCapsule(ox, oy, oz, dx, dy, dz, o.s.x, o.s.y + rr, o.s.y + o.s.height - rr, o.s.z, rr);
      if (tt < 0 || tt > end) continue;
      hitMask |= 1 << o.id;
      const head = sys.isHead(o, oy + dy * tt);
      sys.damage(o, f.id, damage, W, head ? EventFlag.Head : 0, dx * 3, 1.5, dz * 3);
    }
    sys.emit(E.Tracer, f.id, -1, W, split ? 0 : 1, 0, ox, oy, oz, ox + dx * end, oy + dy * end, oz + dz * end);
    if (shard >= 0 || prism >= 0) {
      // Split point: the shard (used up) or a theme prism (kept).
      const sp = shard >= 0 ? sys.projectiles[shard]! : null;
      const q = prism >= 0 ? sys.level.prisms![prism]! : null;
      if (sp) sp.active = false;
      const p = sp ?? { x: q![0], y: q![1], z: q![2] };
      sys.emit(E.Split, f.id, -1, W, r.splitBeams, 0, p.x, p.y, p.z);
      const spread = (r.splitSpreadDeg * Math.PI) / 180;
      const base = { x: dx, y: dy, z: dz };
      for (let b = 0; b < r.splitBeams; b++) {
        const ang = b === 0 ? 0 : ((b - 1) / (r.splitBeams - 1)) * Math.PI * 2;
        const rad = b === 0 ? 0 : spread;
        spreadDir(base, rad * Math.cos(ang), rad * Math.sin(ang), d2);
        const bx = d2.x;
        const by = d2.y;
        const bz = d2.z;
        hitMask = rail(sys, f, p.x + bx * 0.1, p.y + by * 0.1, p.z + bz * 0.1, bx, by, bz, damage * r.splitDamageScale, false, hitMask);
      }
      return hitMask;
    }
    if (w >= range) return hitMask;
    const hx = ox + dx * w;
    const hy = oy + dy * w;
    const hz = oz + dz * w;
    sys.emit(E.Impact, f.id, -1, W, 0, 0, hx, hy, hz, nx, ny, nz);
    if (pierced >= 1) return hitMask;
    // Thin wall? Look for the exit face from just inside.
    const e = sys.traceWorld(hx + dx * 0.02, hy + dy * 0.02, hz + dz * 0.02, dx, dy, dz, r.pierceThickness);
    if (e >= r.pierceThickness) return hitMask;
    pierced++;
    const step = 0.04 + e;
    ox = hx + dx * step;
    oy = hy + dy * step;
    oz = hz + dz * step;
    range -= w + step;
    if (range <= 0) return hitMask;
  }
  return hitMask;
}

export { WEAPON_INFO };
