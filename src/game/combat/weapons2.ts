/**
 * Phase 5 weapons (slots 6 to 12) and the Last Light super weapon.
 *
 *   6  Gravity Knot     lobbed knot that opens into a 3 s singularity pulling fighters,
 *                       projectiles and pickups; alt detonates it early as a repulse
 *                       blast. Trick: saws thrown into a knot orbit it as a buzzsaw ring.
 *   7  Swarm Hive       hold to paint up to six locks, release for a salvo of seeking
 *                       micro-rockets; alt holds rockets orbiting you as a shield, release
 *                       fires them forward. Trick: rocket jumps, and releasing the orbit
 *                       while airborne and looking down spends it as a second boost.
 *   8  Chrono Mortar    grenade that opens a 5 m slow-time dome (projectiles 25%, players
 *                       60%); alt is a haste dome (130%). Trick: rockets parked in a slow
 *                       dome leave it at triple speed.
 *   9  Prism Rail       (weapons.ts)
 *   10 Magnet Harpoon   grapple anchors and surfaces, or yank a light enemy to you; alt
 *                       reels in a distant pickup. Trick: release mid-swing to slingshot.
 *   11 Echo Repeater    mid-rate energy SMG; alt spawns an echo that replays your last 2 s
 *                       of shots from where you fired them. Trick: echo + Arc Orb gives a
 *                       delayed Overload trap (the echo re-fires the orb and the beam).
 *   12 Drop Cannon      shockwave blast; inside the beat window it deals bonus damage
 *                       ("ON THE ONE"); alt charges across a bar; during a music drop a
 *                       shot is a screen-wide wave.
 *   Last Light          guided warhead flown from its own camera; enemies can shoot it
 *                       down; 18 m blast with a white-out.
 *
 * Everything is deterministic: no Math.random; spreads are fixed patterns.
 */
import { Action, isHeld, wasPressed, type InputFrame } from '../../input/actions';
import { ModId, WeaponId } from './config';
import type { CombatSystem, Vec3Out } from './combat';
import { aimDir, spreadDir } from './hits';
import { AreaKind, CombatEventType as E, EventFlag, ItemCode, ProjKind, SHOT_CAP, SHOT_REC, ShotKind, type Fighter, type Projectile } from './types';
import { beamFrom } from './weapons';

const GOLDEN = 2.399963229728653;
const eye: Vec3Out = { x: 0, y: 0, z: 0 };
const dir: Vec3Out = { x: 0, y: 0, z: 0 };
const d2: Vec3Out = { x: 0, y: 0, z: 0 };

// =======================================================================================
// 6. Gravity Knot

export function gravityKnot(sys: CombatSystem, f: Fighter, fr: InputFrame): void {
  const k = sys.t.knot;
  const W = WeaponId.GravityKnot;
  if (wasPressed(fr, Action.AltFire) && f.altRefireT <= 0) {
    if (sys.repulse(f.id)) f.altRefireT = 0.3;
    return;
  }
  if (isHeld(fr, Action.Fire) && f.refireT <= 0 && f.ammo[W]! >= 1) {
    f.ammo[W]! -= 1;
    f.refireT = k.refire;
    sys.eye(f, eye);
    sys.aim(f, dir);
    // Lobbed: aim velocity plus a little lift; gravity (knot.gravity x world) curves it.
    sys.spawnProjectile(ProjKind.Knot, f.id, eye.x + dir.x * 0.5, eye.y + dir.y * 0.5 - 0.1, eye.z + dir.z * 0.5, dir.x * k.speed, dir.y * k.speed + 3, dir.z * k.speed, k.fuse, 0);
    sys.emit(E.Shot, f.id, -1, W, 0, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  }
}

// =======================================================================================
// 7. Swarm Hive

export function swarmHive(sys: CombatSystem, f: Fighter, fr: InputFrame, dt: number): void {
  const sw = sys.t.swarm;
  const W = WeaponId.SwarmHive;
  // Salvo in progress: rockets leave one every salvoGap.
  if (f.salvoLeft > 0) {
    f.salvoT -= dt;
    while (f.salvoLeft > 0 && f.salvoT <= 1e-9 && f.ammo[W]! >= 1) {
      const i = f.lockCount - f.salvoLeft;
      const target = f.lockCount > 0 ? f.locks[Math.max(0, i)]! : -1;
      fireRocket(sys, f, target, f.salvoLeft);
      f.salvoLeft--;
      f.salvoT += sw.salvoGap;
    }
    if (f.salvoLeft === 0 || f.ammo[W]! < 1) {
      f.salvoLeft = 0;
      f.lockCount = 0;
    }
    return;
  }

  // Alt: hold to raise orbiting shield rockets; release to fire them forward, or, in
  // the air looking down, to spend them as a boost.
  const orbiting = countOrbit(sys, f.id);
  if (isHeld(fr, Action.AltFire)) {
    if (orbiting < sw.orbitMax && f.altRefireT <= 0 && f.ammo[W]! >= 1) {
      f.ammo[W]! -= 1;
      f.altRefireT = 0.15;
      const p = sys.spawnProjectile(ProjKind.Rocket, f.id, f.s.x, f.s.y + 1.2, f.s.z, 0, 0, 0, 30, sw.rocketDamage);
      if (p) {
        p.alt = true;
        p.ang = (orbiting / sw.orbitMax) * Math.PI * 2 + sys.tick * 0.1;
      }
    }
    return;
  }
  if (orbiting > 0 && fr.released & (1 << Action.AltFire)) {
    releaseOrbit(sys, f, orbiting);
    return;
  }

  // Primary: hold to paint, release to fire.
  if (isHeld(fr, Action.Fire) && f.refireT <= 0) {
    if (f.charge < 0) {
      f.charge = 0;
      f.lockCount = 0;
      f.lockT = 0;
    }
    f.charge += dt;
    f.lockT += dt;
    if (f.lockT >= sw.paintTime && f.lockCount < sw.maxLocks && f.lockCount < f.ammo[W]!) {
      const id = paintTarget(sys, f);
      if (id >= 0) {
        f.locks[f.lockCount++] = id;
        f.lockT = 0;
        sys.emit(E.Lock, f.id, id, W, f.lockCount, 0, sys.fighters[id]!.s.x, sys.fighters[id]!.s.y + 1, sys.fighters[id]!.s.z);
      } else f.lockT = sw.paintTime;
    }
    return;
  }
  if (f.charge >= 0) {
    // Released: a salvo of one rocket per lock, or a single dumbfire with none.
    f.charge = -1;
    if (f.ammo[W]! < 1) return;
    f.salvoLeft = Math.min(Math.max(1, f.lockCount), Math.floor(f.ammo[W]!));
    if (f.lockCount === 0) f.lockCount = 0;
    f.salvoT = 0;
    f.refireT = sw.refire;
    swarmHive(sys, f, fr, 0);
  }
}

function fireRocket(sys: CombatSystem, f: Fighter, target: number, n: number): void {
  const sw = sys.t.swarm;
  const W = WeaponId.SwarmHive;
  f.ammo[W]! -= 1;
  sys.eye(f, eye);
  sys.aim(f, dir);
  // Fan the salvo slightly (golden-angle offsets) so rockets do not stack in one line.
  const a = n * GOLDEN;
  const r = target >= 0 ? 0.12 : 0;
  spreadDir(dir, r * Math.cos(a), r * Math.sin(a), d2);
  const p = sys.spawnProjectile(ProjKind.Rocket, f.id, eye.x + d2.x * 0.5, eye.y - 0.15 + d2.y * 0.5, eye.z + d2.z * 0.5, d2.x * sw.rocketSpeed, d2.y * sw.rocketSpeed, d2.z * sw.rocketSpeed, 4, sw.rocketDamage);
  if (p) p.target = target;
  sys.emit(E.Shot, f.id, -1, W, target >= 0 ? 1 : 0, 0, eye.x, eye.y, eye.z, d2.x, d2.y, d2.z);
}

/** Enemy nearest the crosshair inside the paint cone, in range, in sight (or -1). */
function paintTarget(sys: CombatSystem, f: Fighter): number {
  const sw = sys.t.swarm;
  sys.eye(f, eye);
  sys.aim(f, dir);
  const cone = Math.cos((sw.paintConeDeg * Math.PI) / 180);
  let best = -1;
  let bestDot = cone;
  for (const o of sys.fighters) {
    if (!o.alive || !sys.enemies(f, o) || o.cloak > 0) continue;
    const cx = o.s.x - eye.x;
    const cy = o.s.y + o.s.height * 0.55 - eye.y;
    const cz = o.s.z - eye.z;
    const d = Math.hypot(cx, cy, cz);
    if (d > sw.paintRange || d < 1) continue;
    const dot = (cx * dir.x + cy * dir.y + cz * dir.z) / d;
    if (dot <= bestDot) continue;
    if (!sys.world.lineOfSight(eye.x, eye.y, eye.z, o.s.x, o.s.y + o.s.height * 0.55, o.s.z, sys.hit)) continue;
    best = o.id;
    bestDot = dot;
  }
  return best;
}

function countOrbit(sys: CombatSystem, owner: number): number {
  let n = 0;
  for (const p of sys.projectiles) if (p.active && p.kind === ProjKind.Rocket && p.alt && p.owner === owner) n++;
  return n;
}

function releaseOrbit(sys: CombatSystem, f: Fighter, n: number): void {
  const sw = sys.t.swarm;
  sys.eye(f, eye);
  sys.aim(f, dir);
  const boost = !f.s.grounded && f.s.pitch < -0.7;
  let i = 0;
  for (const p of sys.projectiles) {
    if (!p.active || p.kind !== ProjKind.Rocket || !p.alt || p.owner !== f.id) continue;
    if (boost) {
      sys.deactivate(p);
      sys.emit(E.Impact, f.id, -1, WeaponId.SwarmHive, 0, 0, p.x, f.s.y, p.z);
      continue;
    }
    p.alt = false;
    const a = i++ * GOLDEN;
    spreadDir(dir, 0.05 * Math.cos(a), 0.05 * Math.sin(a), d2);
    p.x = eye.x + d2.x * 0.8;
    p.y = eye.y - 0.2 + d2.y * 0.8;
    p.z = eye.z + d2.z * 0.8;
    p.vx = d2.x * sw.rocketSpeed;
    p.vy = d2.y * sw.rocketSpeed;
    p.vz = d2.z * sw.rocketSpeed;
    p.life = 4;
  }
  if (boost) {
    // Second boost: an upward kick scaled by how many rockets were spent.
    const k = Math.sqrt(n / sw.orbitMax);
    sys.controller.impulse(f.s, 0, Math.max(0, sw.boost * k - Math.min(0, f.s.vy)), 0);
    sys.damage(f, f.id, 3 * n, WeaponId.SwarmHive);
  }
  sys.emit(E.Shot, f.id, -1, WeaponId.SwarmHive, boost ? 3 : 2, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
}

// =======================================================================================
// 8. Chrono Mortar

export function chronoMortar(sys: CombatSystem, f: Fighter, fr: InputFrame): void {
  const m = sys.t.mortar;
  const W = WeaponId.ChronoMortar;
  const alt = isHeld(fr, Action.AltFire);
  if ((isHeld(fr, Action.Fire) || alt) && f.refireT <= 0 && f.ammo[W]! >= 1) {
    f.ammo[W]! -= 1;
    f.refireT = m.refire;
    sys.eye(f, eye);
    sys.aim(f, dir);
    const p = sys.spawnProjectile(ProjKind.Grenade, f.id, eye.x + dir.x * 0.5, eye.y + dir.y * 0.5 - 0.1, eye.z + dir.z * 0.5, dir.x * m.speed, dir.y * m.speed + 4, dir.z * m.speed, m.fuse, 0);
    if (p) p.alt = alt;
    sys.emit(E.Shot, f.id, -1, W, alt ? 1 : 0, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  }
}

// =======================================================================================
// 10. Magnet Harpoon

export function magnetHarpoon(sys: CombatSystem, f: Fighter, fr: InputFrame): void {
  const h = sys.t.harpoon;
  const W = WeaponId.MagnetHarpoon;
  const s = f.s;
  if (s.harpoon) {
    // Hold to stay on the rope; release mid-swing to slingshot (the controller scales
    // velocity on release when moving fast in the air).
    if (!isHeld(fr, Action.Fire)) {
      s.hookHeld = false;
      sys.controller.ungrapple(s);
      sys.emit(E.Hook, f.id, -1, W, 3, 0, s.x, s.y, s.z);
    }
    return;
  }
  if (wasPressed(fr, Action.Fire) && f.refireT <= 0) {
    f.refireT = h.refire;
    sys.eye(f, eye);
    sys.aim(f, dir);
    const wall = sys.traceWorld(eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, h.range);
    const id = sys.traceFighters(eye.x, eye.y, eye.z, dir.x, dir.y, dir.z, Math.min(wall, h.range), f.id, 0.2);
    sys.emit(E.Shot, f.id, -1, W, 0, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
    if (id >= 0) {
      const o = sys.fighters[id]!;
      if (sys.enemies(f, o) && !o.heavy) {
        // Yank: the enemy flies toward you at yankSpeed (with a little lift).
        const dx = s.x - o.s.x;
        const dz = s.z - o.s.z;
        const d = Math.hypot(dx, dz) || 1;
        o.s.vx = 0;
        o.s.vz = 0;
        sys.damage(o, f.id, h.yankDamage, W, 0, (dx / d) * h.yankSpeed, 5, (dz / d) * h.yankSpeed);
        sys.emit(E.Hook, f.id, o.id, W, 1, 0, eye.x, eye.y, eye.z, o.s.x, o.s.y + 1, o.s.z);
        return;
      }
    }
    if (sys.controller.grapple(s)) {
      s.hookHeld = true;
      sys.emit(E.Hook, f.id, -1, W, 0, 0, eye.x, eye.y, eye.z, s.hax, s.hay, s.haz);
    }
    return;
  }
  // Alt: reel in the pickup nearest the crosshair.
  if (wasPressed(fr, Action.AltFire) && f.reelCdT <= 0) {
    sys.eye(f, eye);
    sys.aim(f, dir);
    const cone = Math.cos((h.reelConeDeg * Math.PI) / 180);
    let best = -1;
    let bestDot = cone;
    for (let i = 0; i < sys.items.length; i++) {
      const it = sys.items[i]!;
      if (it.respawnT > 0 || it.code === ItemCode.Super) continue;
      const cx = it.x - eye.x;
      const cy = it.y + 0.9 - eye.y;
      const cz = it.z - eye.z;
      const d = Math.hypot(cx, cy, cz);
      if (d > h.reelRange || d < 1) continue;
      const dot = (cx * dir.x + cy * dir.y + cz * dir.z) / d;
      if (dot <= bestDot || !sys.world.lineOfSight(eye.x, eye.y, eye.z, it.x, it.y + 0.9, it.z, sys.hit)) continue;
      best = i;
      bestDot = dot;
    }
    if (best < 0) return;
    const it = sys.items[best]!;
    sys.emit(E.Hook, f.id, -1, W, 2, best, eye.x, eye.y, eye.z, it.x, it.y + 0.9, it.z);
    if (sys.takeItem(f, best)) f.reelCdT = h.reelCooldown;
  }
}

// =======================================================================================
// 11. Echo Repeater

export function echoRepeater(sys: CombatSystem, f: Fighter, fr: InputFrame): void {
  const e = sys.t.echo;
  const W = WeaponId.EchoRepeater;
  if (wasPressed(fr, Action.AltFire) && f.echoCdT <= 0 && f.ammo[W]! >= e.ammo) {
    f.ammo[W]! -= e.ammo;
    f.echoCdT = e.cooldown;
    spawnEcho(sys, f);
    return;
  }
  if (isHeld(fr, Action.Fire) && f.refireT <= 0 && f.ammo[W]! >= 1) {
    f.ammo[W]! -= 1;
    f.refireT = e.refire;
    sys.eye(f, eye);
    sys.aim(f, dir);
    // Small deterministic wobble: a golden-angle walk of radius spreadDeg.
    const r = ((e.spreadDeg * Math.PI) / 180) * Math.sqrt(((sys.tick * 7) % 10) / 10);
    const a = sys.tick * GOLDEN;
    spreadDir(dir, r * Math.cos(a), r * Math.sin(a), d2);
    recordShot(sys, f, ShotKind.Bullet, eye.x, eye.y, eye.z, d2.x, d2.y, d2.z);
    bullet(sys, f, eye.x, eye.y, eye.z, d2.x, d2.y, d2.z, e.damage, W);
    sys.emit(E.Shot, f.id, -1, W, 0, 0, eye.x, eye.y, eye.z, d2.x, d2.y, d2.z);
  }
}

/**
 * An energy round: hitscan. Ricochet and Rubber mods bounce it off walls, Split Shot adds
 * two half-damage rounds at +/- splitDeg, Giant widens the hit radius.
 */
export function bullet(sys: CombatSystem, f: Fighter, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, damage: number, weapon: number, split = true): void {
  const e = sys.t.echo;
  const mods = sys.modsFor(f, weapon);
  const inflate = mods & (1 << ModId.Giant) ? 0.4 : 0;
  let bounces = (mods & (1 << ModId.Ricochet) ? sys.modLevel(f, weapon, ModId.Ricochet) : 0) + (mods & (1 << ModId.Rubber) ? 1 : 0);
  let ignore = f.id;
  let range = e.range;
  for (let seg = 0; seg < 4; seg++) {
    const w = sys.traceWorld(ox, oy, oz, dx, dy, dz, range);
    const nx = sys.hit.nx;
    const ny = sys.hit.ny;
    const nz = sys.hit.nz;
    const end = Math.min(w, range);
    const id = sys.traceFighters(ox, oy, oz, dx, dy, dz, end, ignore, inflate);
    const len = id >= 0 ? sys.lastT : end;
    sys.emit(E.Tracer, f.id, -1, weapon, 0, 0, ox, oy, oz, ox + dx * len, oy + dy * len, oz + dz * len);
    if (id >= 0) {
      const o = sys.fighters[id]!;
      sys.damage(o, f.id, damage, weapon, sys.isHead(o, oy + dy * len) ? EventFlag.Head : 0, dx * 0.4, 0, dz * 0.4);
      break;
    }
    if (w >= range) break;
    const hx = ox + dx * w;
    const hy = oy + dy * w;
    const hz = oz + dz * w;
    sys.emit(E.Impact, f.id, -1, weapon, 0, 0, hx, hy, hz, nx, ny, nz);
    if (bounces-- <= 0) break;
    const vn = dx * nx + dy * ny + dz * nz;
    dx -= 2 * vn * nx;
    dy -= 2 * vn * ny;
    dz -= 2 * vn * nz;
    ox = hx + nx * 0.02;
    oy = hy + ny * 0.02;
    oz = hz + nz * 0.02;
    range -= w;
    ignore = -1;
  }
  if (split && mods & (1 << ModId.SplitShot)) {
    const s = (sys.t.overclock.splitDeg * Math.PI) / 180;
    const base = { x: dx, y: dy, z: dz };
    for (const side of [-1, 1]) {
      spreadDir(base, s * side, 0, d2);
      bullet(sys, f, ox, oy, oz, d2.x, d2.y, d2.z, damage * 0.5, weapon, false);
    }
  }
}

/** Remember a shot for the echo: ring buffer of [tick, kind, x, y, z, dx, dy, dz]. */
export function recordShot(sys: CombatSystem, f: Fighter, kind: number, x: number, y: number, z: number, dx: number, dy: number, dz: number): void {
  const o = f.shotHead * SHOT_REC;
  const b = f.shots;
  b[o] = sys.tick;
  b[o + 1] = kind;
  b[o + 2] = x;
  b[o + 3] = y;
  b[o + 4] = z;
  b[o + 5] = dx;
  b[o + 6] = dy;
  b[o + 7] = dz;
  f.shotHead = (f.shotHead + 1) % SHOT_CAP;
}

function spawnEcho(sys: CombatSystem, f: Fighter): void {
  const e = sys.t.echo;
  const ec = f.echo;
  const span = Math.round(e.replay * 60);
  const from = sys.tick - span;
  // Copy the last `replay` seconds of shots, oldest first.
  let n = 0;
  for (let k = 0; k < SHOT_CAP; k++) {
    const i = ((f.shotHead + k) % SHOT_CAP) * SHOT_REC;
    const tk = f.shots[i]!;
    if (tk <= from || tk === 0) continue;
    ec.buf.set(f.shots.subarray(i, i + SHOT_REC), n * SHOT_REC);
    n++;
  }
  ec.active = true;
  ec.t = 0;
  ec.tick0 = from;
  ec.span = span;
  ec.count = n;
  ec.next = 0;
  ec.x = f.s.x;
  ec.y = f.s.y;
  ec.z = f.s.z;
  ec.yaw = f.s.yaw;
  sys.emit(E.Echo, f.id, -1, WeaponId.EchoRepeater, 1, n, f.s.x, f.s.y, f.s.z);
}

/** Replay due shots: shot k fires when the echo is as old as the shot was late in the window. */
export function stepEcho(sys: CombatSystem, f: Fighter, dt: number): void {
  const ec = f.echo;
  ec.t += dt;
  const now = ec.t * 60;
  const e = sys.t.echo;
  while (ec.next < ec.count) {
    const o = ec.next * SHOT_REC;
    const b = ec.buf;
    if (b[o]! - ec.tick0 > now) break;
    const kind = b[o + 1]!;
    const x = b[o + 2]!;
    const y = b[o + 3]!;
    const z = b[o + 4]!;
    const dx = b[o + 5]!;
    const dy = b[o + 6]!;
    const dz = b[o + 7]!;
    if (kind === ShotKind.Bullet) {
      bullet(sys, f, x, y, z, dx, dy, dz, e.damage, WeaponId.EchoRepeater);
      sys.emit(E.Shot, f.id, -1, WeaponId.EchoRepeater, 1, 1, x, y, z, dx, dy, dz);
    } else if (kind === ShotKind.Orb) {
      const a = sys.t.arc;
      sys.spawnProjectile(ProjKind.Orb, f.id, x + dx * 0.6, y + dy * 0.6 - 0.1, z + dz * 0.6, dx * a.orbSpeed, dy * a.orbSpeed, dz * a.orbSpeed, a.orbLife, a.orbDamage);
      sys.emit(E.Shot, f.id, -1, WeaponId.ArcLance, 1, 1, x, y, z, dx, dy, dz);
    } else if (kind === ShotKind.Beam) {
      beamFrom(sys, f, x, y, z, dx, dy, dz, 1 / 60, true);
    }
    ec.next++;
  }
  if (ec.t * 60 > ec.span + 6) {
    ec.active = false;
    sys.emit(E.Echo, f.id, -1, WeaponId.EchoRepeater, 0, 0, ec.x, ec.y, ec.z);
  }
}

// =======================================================================================
// 12. Drop Cannon

export function dropCannon(sys: CombatSystem, f: Fighter, fr: InputFrame, dt: number): void {
  const d = sys.t.drop;
  const W = WeaponId.DropCannon;
  if (isHeld(fr, Action.AltFire) && f.refireT <= 0 && f.ammo[W]! >= 3) {
    f.charge = f.charge < 0 ? 0 : f.charge + dt;
    return;
  }
  if (f.charge >= 0) {
    // Released a charge: up to chargeMax x damage and range across chargeBeats beats.
    const k = Math.min(1, f.charge / (d.chargeBeats * sys.beatLen));
    f.charge = -1;
    f.ammo[W]! -= 3;
    f.refireT = d.refire * 2;
    blast(sys, f, 1 + (d.chargeMax - 1) * k);
    return;
  }
  if (isHeld(fr, Action.Fire) && f.refireT <= 0 && f.ammo[W]! >= 1) {
    f.ammo[W]! -= 1;
    f.refireT = d.refire;
    blast(sys, f, 1);
  }
}

/** Is now inside the beat window (+/- window seconds of a beat)? */
export function onBeat(sys: CombatSystem): boolean {
  return Math.abs(sys.beatOffset()) <= sys.t.drop.window + 1e-9;
}

/**
 * A shockwave cone: every enemy within range inside the cone, in sight, takes damage
 * falling off to half at the edge of range, plus knockback. On the beat it deals
 * onBeat x damage. During a music drop it is a wave that hits every enemy in sight.
 */
function blast(sys: CombatSystem, f: Fighter, scale: number): void {
  const d = sys.t.drop;
  const W = WeaponId.DropCannon;
  sys.eye(f, eye);
  sys.aim(f, dir);
  const beat = onBeat(sys);
  const drop = sys.dropT > 0;
  const range = drop ? d.dropRange : d.range * (1 + (scale - 1) * 0.5);
  const cone = drop ? -1 : Math.cos((d.coneDeg * Math.PI) / 180);
  const dmg = (drop ? d.dropDamage : d.damage * scale) * (beat ? d.onBeat : 1);
  sys.emit(E.Beat, f.id, -1, W, scale, (beat ? 1 : 0) | (drop ? 2 : 0), eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  sys.emit(E.Shot, f.id, -1, W, scale, beat ? 1 : 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  for (const o of sys.fighters) {
    if (!o.alive || !sys.enemies(f, o)) continue;
    const cx = o.s.x - eye.x;
    const cy = o.s.y + o.s.height * 0.5 - eye.y;
    const cz = o.s.z - eye.z;
    const dist = Math.hypot(cx, cy, cz);
    if (dist > range + sys.t.hitRadius || dist < 1e-3) continue;
    // Point-blank targets count as inside the cone.
    if (dist > 1.2 && (cx * dir.x + cy * dir.y + cz * dir.z) / dist < cone) continue;
    if (!sys.world.lineOfSight(eye.x, eye.y, eye.z, o.s.x, o.s.y + o.s.height * 0.5, o.s.z, sys.hit)) continue;
    const fall = drop ? 1 : 1 - 0.5 * Math.min(1, dist / range);
    const k = d.knock * scale * fall;
    sys.damage(o, f.id, dmg * fall, W, beat ? EventFlag.Power : 0, (cx / dist) * k, 2 + k * 0.2, (cz / dist) * k);
  }
}

// =======================================================================================
// Last Light

export function lastLight(sys: CombatSystem, f: Fighter, fr: InputFrame): void {
  const L = sys.t.lastLight;
  const W = WeaponId.LastLight;
  if (!wasPressed(fr, Action.Fire) || f.ammo[W]! < 1) return;
  f.ammo[W] = 0;
  f.owned &= ~(1 << W);
  sys.eye(f, eye);
  sys.aim(f, dir);
  const p = sys.spawnProjectile(ProjKind.Warhead, f.id, eye.x + dir.x * 1.2, eye.y + dir.y * 1.2, eye.z + dir.z * 1.2, dir.x * L.speed, dir.y * L.speed, dir.z * L.speed, L.life, L.damage);
  if (p) f.warhead = sys.projectiles.indexOf(p);
  sys.emit(E.Super, f.id, -1, W, 2, 0, eye.x, eye.y, eye.z, dir.x, dir.y, dir.z);
  // The launcher is spent: back to the previous weapon (raised while steering).
  const back = f.lastWeapon && f.owned & (1 << f.lastWeapon) ? f.lastWeapon : WeaponId.Tally;
  f.switchTo = back;
  f.weapon = back;
}

/**
 * Fly the warhead from its own camera: look input turns its heading (yaw/pitch derived
 * from the velocity), Fire detonates early. The steering fighter's body stands still.
 */
export function steerWarhead(sys: CombatSystem, f: Fighter, fr: InputFrame): void {
  const p = sys.projectiles[f.warhead];
  if (!p || !p.active || p.kind !== ProjKind.Warhead) {
    f.warhead = -1;
    return;
  }
  if (wasPressed(fr, Action.Fire)) {
    explodeWarhead(sys, p);
    return;
  }
  const sp = Math.hypot(p.vx, p.vy, p.vz) || 1;
  let yaw = Math.atan2(-p.vx, -p.vz);
  let pitch = Math.asin(Math.max(-1, Math.min(1, p.vy / sp)));
  yaw += fr.lookYaw;
  pitch = Math.max(-1.45, Math.min(1.45, pitch + fr.lookPitch));
  aimDir(yaw, pitch, dir);
  p.vx = dir.x * sp;
  p.vy = dir.y * sp;
  p.vz = dir.z * sp;
}

export function explodeWarhead(sys: CombatSystem, p: Projectile): void {
  const L = sys.t.lastLight;
  const owner = p.owner;
  sys.deactivate(p);
  sys.splash(p.x, p.y, p.z, L.radius, L.damage, owner, WeaponId.LastLight, 30);
  sys.emit(E.Super, owner, -1, WeaponId.LastLight, 4, 0, p.x, p.y, p.z);
  const o = sys.fighters[owner];
  if (o) o.warhead = -1;
}

/** Areas a fighter is standing in (for HUD and bots). */
export function inDome(sys: CombatSystem, x: number, y: number, z: number): number {
  for (const a of sys.areas) {
    if (!a.active || (a.kind !== AreaKind.SlowDome && a.kind !== AreaKind.HasteDome)) continue;
    if (Math.hypot(x - a.x, y - a.y, z - a.z) <= a.radius) return a.kind;
  }
  return -1;
}
