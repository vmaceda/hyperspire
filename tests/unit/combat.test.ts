/**
 * Phase 3 combat acceptance tests.
 *
 * - Time to kill: each weapon's real fire code runs against a pinned dummy at a
 *   typical range, re-aimed every tick, and the time from the first shot to the frag
 *   must sit in band (1.2 to 2.0 s standard weapons, about 0.6 s power weapons).
 * - Hit registration: capsule maths, hitscan, projectile travel, headshots, walls,
 *   piercing.
 * - Every alt fire and signature trick.
 * - Damage rules, pickups, power-ups, frags, respawns, announcer rules, determinism.
 */
import { describe, expect, it } from 'vitest';
import { Action, bit, emptyFrame, type InputFrame } from '../../src/input/actions';
import { buildLevelGeometry, SurfaceKind, type BoxDef, type LevelDef } from '../../src/world/level';
import { CollisionWorld } from '../../src/world/collision';
import { makePlayerState, PlayerController } from '../../src/game/movement/player';
import { movementTunables } from '../../src/game/movement/tunables';
import { CombatSystem, itemFromDef } from '../../src/game/combat/combat';
import { combatTunables, PowerupId, WEAPON_INFO, WeaponId, type CombatTunables } from '../../src/game/combat/config';
import { CombatEventType as E, EventFlag, ItemCode, ProjKind, type CombatEvent, type Fighter } from '../../src/game/combat/types';
import { rayCapsule, raySphere } from '../../src/game/combat/hits';
import type { SpawnDef } from '../../src/world/gen/types';
import { calloutsFor } from '../../src/audio/announcer';
import { PRESETS, renderPreset } from '../../src/audio/synth';
import { generateMap } from '../../src/world/gen/generate';
import { GameSim } from '../../src/game/sim';
import { config } from '../../src/core/config';
import { botTunables } from '../../src/ai/bot';
import { matchTunables } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';

const DT = 1 / 60;
const mt = movementTunables;

// =======================================================================================
// Harness

function level(boxes: BoxDef[] = []): LevelDef {
  return {
    name: 'arena',
    boxes: [{ min: [-80, -1, -80], max: [80, 0, 80], kind: SurfaceKind.Floor }, ...boxes],
    ramps: [],
    pads: [],
    rings: [],
    anchors: [],
    teleporters: [],
    signs: [],
    spawn: { pos: [0, 0, 0], yaw: 0 },
    killY: -50,
  };
}

const spawn = (x: number, z: number): SpawnDef => ({ pos: [x, 0, z], yaw: 0, node: 0, team: -1 });

interface Arena {
  sys: CombatSystem;
  frames: InputFrame[];
  prevHeld: number[];
  /** Every event seen since the arena was made. */
  log: CombatEvent[];
}

function arena(boxes: BoxDef[] = [], t: Partial<CombatTunables> = {}, spawns: SpawnDef[] = [spawn(0, 0)], team = false): Arena {
  const lv = level(boxes);
  const world = new CollisionWorld(buildLevelGeometry(lv));
  const controller = new PlayerController(world, lv, mt);
  const sys = new CombatSystem(world, controller, lv, { ...structuredClone(combatTunables), ...t }, mt, { spawns, items: [], team });
  return { sys, frames: [], prevHeld: [], log: [] };
}

/** Add a fighter standing at (x, z), facing yaw, no spawn protection. */
function fighter(a: Arena, name: string, x: number, z: number, yaw = 0, team = -1): Fighter {
  const f = a.sys.addFighter(name, team, false, makePlayerState(a.sys.level, mt));
  place(f, x, 0, z);
  f.s.yaw = yaw;
  f.protectT = 0;
  a.frames.push(emptyFrame());
  a.prevHeld.push(0);
  return f;
}

function place(f: Fighter, x: number, y: number, z: number): void {
  Object.assign(f.s, { x, y, z, vx: 0, vy: 0, vz: 0, grounded: true });
  Object.assign(f.prev, f.s);
}

function give(a: Arena, f: Fighter, w: WeaponId): void {
  f.owned |= 1 << w;
  f.ammo[w] = WEAPON_INFO[w]!.maxAmmo;
  f.weapon = f.switchTo = w;
  f.switchT = 0;
  f.charge = -1;
}

const eyeY = (f: Fighter): number => f.s.y + f.s.height - 0.18;

/** Point fighter f's view at world point (x, y, z). */
function aimAt(f: Fighter, x: number, y: number, z: number): void {
  const dx = x - f.s.x;
  const dy = y - eyeY(f);
  const dz = z - f.s.z;
  f.s.yaw = Math.atan2(-dx, -dz);
  f.s.pitch = Math.atan2(dy, Math.hypot(dx, dz));
}

const chest = (o: Fighter): [number, number, number] => [o.s.x, o.s.y + o.s.height * 0.55, o.s.z];

/** Step the arena once. `held[i]` is the action mask fighter i holds this tick. */
function step(a: Arena, held: number[] = []): CombatEvent[] {
  for (let i = 0; i < a.frames.length; i++) {
    const fr = a.frames[i]!;
    const h = held[i] ?? 0;
    Object.assign(fr, emptyFrame());
    fr.held = h;
    fr.pressed = h & ~a.prevHeld[i]!;
    fr.released = a.prevHeld[i]! & ~h;
    a.prevHeld[i] = h;
  }
  a.sys.step(a.frames, DT);
  const out: CombatEvent[] = [];
  for (let k = 0; k < a.sys.eventCount; k++) out.push({ ...a.sys.events[k]! });
  a.log.push(...out);
  return out;
}

const FIRE = bit(Action.Fire);
const ALT = bit(Action.AltFire);
const of = (log: CombatEvent[], type: number): CombatEvent[] => log.filter((e) => e.type === type);
const sum = (log: CombatEvent[], target: number): number => of(log, E.Hit).filter((e) => e.b === target).reduce((s, e) => s + e.value, 0);

// =======================================================================================
// Time to kill

interface TtkCase {
  w: WeaponId;
  range: number;
  /** Fire input for tick i (from the start of the attempt). */
  input: (i: number) => number;
}

/**
 * Shooter at the origin, a dummy `range` metres away pinned in place (knockback is
 * cancelled each tick so every shot can land), re-aimed at the dummy's chest each
 * tick. Returns seconds from the first shot to the frag.
 */
function ttk(c: TtkCase): number {
  const a = arena();
  const me = fighter(a, 'me', 0, 0);
  const dummy = fighter(a, 'dummy', 0, -c.range);
  give(a, me, c.w);
  let first = -1;
  for (let i = 0; i < 600; i++) {
    place(dummy, 0, 0, -c.range);
    aimAt(me, ...chest(dummy));
    const input = c.input(i);
    // The clock starts when the trigger is first pulled (charge weapons fire on release).
    if (first < 0 && input) first = i;
    const ev = step(a, [input]);
    if (of(ev, E.Frag).length) return (i - first) * DT;
  }
  return Infinity;
}

/** Tap: press on even ticks, release on odd ones (as fast as the refire allows). */
const tap = (i: number): number => (i % 2 === 0 ? FIRE : 0);
const hold = (): number => FIRE;

describe('time to kill', () => {
  const standard: [string, TtkCase][] = [
    ['Kinetic Gauntlet (taps)', { w: WeaponId.Gauntlet, range: 1.6, input: tap }],
    ['Tally Pistol', { w: WeaponId.Tally, range: 15, input: hold }],
    ['Doorbreaker', { w: WeaponId.Doorbreaker, range: 5, input: hold }],
    ['Buzzhound', { w: WeaponId.Buzzhound, range: 12, input: hold }],
    ['Arc Lance', { w: WeaponId.ArcLance, range: 15, input: hold }],
  ];
  const results: Record<string, number> = {};
  for (const [name, c] of standard) {
    it(`${name} kills in 1.2 to 2.0 s`, () => {
      const s = ttk(c);
      results[name] = s;
      expect(s).toBeGreaterThanOrEqual(1.2);
      expect(s).toBeLessThanOrEqual(2.0);
    });
  }

  it('Prism Rail (power weapon) kills in about 0.6 s: one full charge', () => {
    // Hold for the full charge, then release.
    const s = ttk({ w: WeaponId.PrismRail, range: 30, input: (i) => (i < 36 ? FIRE : 0) });
    expect(s).toBeGreaterThanOrEqual(0.55);
    expect(s).toBeLessThanOrEqual(0.7);
  });

  it('every standard weapon was measured', () => {
    // Printed in the test output for tuning.
    for (const [name] of standard) expect(Number.isFinite(results[name])).toBe(true);
    console.info('TTK (s):', Object.entries(results).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', '));
  });
});

// =======================================================================================
// Hit registration

describe('hit registration', () => {
  it('rayCapsule: hits the body, misses beside it, returns entry distance', () => {
    // Capsule at x=0,z=-10, from y 0.5 to 1.3, radius 0.5.
    expect(rayCapsule(0, 1, 0, 0, 0, -1, 0, 0.5, 1.3, -10, 0.5)).toBeCloseTo(9.5, 5);
    expect(rayCapsule(0.6, 1, 0, 0, 0, -1, 0, 0.5, 1.3, -10, 0.5)).toBe(-1);
    // Top cap: a ray just over the cylinder part still hits the sphere cap.
    expect(rayCapsule(0, 1.7, 0, 0, 0, -1, 0, 0.5, 1.3, -10, 0.5)).toBeGreaterThan(9.5);
    expect(rayCapsule(0, 1.9, 0, 0, 0, -1, 0, 0.5, 1.3, -10, 0.5)).toBe(-1);
    // Behind the origin: no hit.
    expect(rayCapsule(0, 1, -20, 0, 0, -1, 0, 0.5, 1.3, -10, 0.5)).toBe(-1);
    expect(raySphere(0, 0, 0, 1, 0, 0, 5, 0, 0, 1)).toBeCloseTo(4, 5);
  });

  it('hitscan (Arc Lance) hits a target in the crosshair and not one beside it', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -10);
    give(a, me, WeaponId.ArcLance);
    aimAt(me, 1.2, eyeY(me), -10); // 1.2 m to the side: outside the 0.5 m hit radius
    step(a, [FIRE]);
    expect(sum(a.log, o.id)).toBe(0);
    aimAt(me, ...chest(o));
    step(a, [FIRE]);
    expect(sum(a.log, o.id)).toBeGreaterThan(0);
  });

  it('walls block hitscan', () => {
    const a = arena([{ min: [-3, 0, -6], max: [3, 4, -5], kind: SurfaceKind.Wall }]);
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -10);
    give(a, me, WeaponId.ArcLance);
    for (let i = 0; i < 30; i++) {
      aimAt(me, ...chest(o));
      step(a, [FIRE]);
    }
    expect(sum(a.log, o.id)).toBe(0);
  });

  it('projectiles travel: a Tally bolt at 55 m lands after 0.5 s, not instantly', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -55);
    aimAt(me, ...chest(o));
    let hitTick = -1;
    for (let i = 0; i < 60 && hitTick < 0; i++) {
      const ev = step(a, [i === 0 ? FIRE : 0]);
      if (of(ev, E.Hit).some((e) => e.b === o.id)) hitTick = i;
    }
    // 55 m minus the hit radius at 110 m/s is about 30 ticks.
    expect(hitTick).toBeGreaterThanOrEqual(28);
    expect(hitTick).toBeLessThanOrEqual(31);
    expect(sum(a.log, o.id)).toBe(combatTunables.tally.damage);
  });

  it('fast projectiles do not tunnel through a fighter (swept test)', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -6);
    // A bolt moving 4 m per tick, much more than the 1 m wide target.
    a.sys.spawnProjectile(ProjKind.Bolt, me.id, 0, 1.2, -2, 0, 0, -240, 1, 12);
    step(a);
    step(a);
    expect(sum(a.log, o.id)).toBe(12);
  });

  it('a shot at the top of the head is a headshot', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -10);
    give(a, me, WeaponId.ArcLance);
    aimAt(me, 0, o.s.y + o.s.height - 0.2, -10);
    step(a, [FIRE]);
    const hit = of(a.log, E.Hit).find((e) => e.b === o.id)!;
    expect(hit.flags & EventFlag.Head).toBeTruthy();
    aimAt(me, ...chest(o));
    const ev = step(a, [FIRE]);
    expect(of(ev, E.Hit).find((e) => e.b === o.id)!.flags & EventFlag.Head).toBeFalsy();
  });

  it('a shooter never hits themself with their own fresh projectile', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    me.s.pitch = 0;
    for (let i = 0; i < 20; i++) step(a, [FIRE]);
    expect(sum(a.log, me.id)).toBe(0);
  });
});

// =======================================================================================
// Weapons: alt fires and signature tricks

describe('Kinetic Gauntlet', () => {
  it('charged punch: 70 damage and a launch', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -1.6);
    give(a, me, WeaponId.Gauntlet);
    aimAt(me, ...chest(o));
    for (let i = 0; i < 55; i++) step(a, [FIRE]);
    step(a, [0]);
    expect(sum(a.log, o.id)).toBe(combatTunables.gauntlet.chargedDamage);
    let peak = 0;
    for (let i = 0; i < 60; i++) {
      step(a);
      peak = Math.max(peak, o.s.y);
    }
    expect(peak).toBeGreaterThan(0.5);
    expect(Math.hypot(o.s.x, o.s.z + 1.6)).toBeGreaterThan(3); // knocked well back
  });

  it('breaks armour at double rate', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -1.6);
    o.armor = 100;
    give(a, me, WeaponId.Gauntlet);
    aimAt(me, ...chest(o));
    step(a, [FIRE]);
    step(a, [0]);
    // absorbed = min(100 / 2, 26 * 2/3) = 17.33; armour loses 2x that, health the rest.
    expect(o.armor).toBeCloseTo(100 - (26 * 2) / 3 * 2, 4);
    expect(o.s.health).toBeCloseTo(100 - 26 / 3, 4);
  });

  it('alt: floor punch launches the user upward', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.Gauntlet);
    step(a);
    const ev = step(a, [ALT]);
    expect(of(ev, E.FloorLaunch)).toHaveLength(1);
    let peak = 0;
    for (let i = 0; i < 90; i++) {
      step(a);
      peak = Math.max(peak, me.s.y);
    }
    // v = 13 m/s, g = 20: apex about 13² / 40 = 4.2 m.
    expect(peak).toBeGreaterThan(3.5);
    expect(sum(a.log, me.id)).toBe(0);
  });

  it('trick: a punch parries a projectile back at double speed, and it can hit its shooter', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const enemy = fighter(a, 'enemy', 0, -20);
    give(a, me, WeaponId.Gauntlet);
    aimAt(me, ...chest(enemy));
    const p = a.sys.spawnProjectile(ProjKind.Bolt, enemy.id, 0, eyeY(me), -2, 0, 0, 30, 2, 12)!;
    step(a, [FIRE]);
    const ev = step(a, [0]);
    expect(of(ev, E.Parry)).toHaveLength(1);
    expect(p.owner).toBe(me.id);
    expect(p.vz).toBeLessThan(0);
    expect(Math.hypot(p.vx, p.vy, p.vz)).toBeCloseTo(60, 3);
    for (let i = 0; i < 40; i++) step(a);
    expect(sum(a.log, enemy.id)).toBe(12);
    expect(sum(a.log, me.id)).toBe(0);
  });

  it('a punch breaks a Buzzhound shield', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -1.6, Math.PI);
    give(a, me, WeaponId.Gauntlet);
    give(a, o, WeaponId.Buzzhound);
    aimAt(me, ...chest(o));
    aimAt(o, ...chest(me));
    step(a, [FIRE, ALT]);
    const ev = step(a, [0, ALT]);
    expect(of(ev, E.ShieldBreak)).toHaveLength(1);
    expect(o.shieldBrokenT).toBeGreaterThan(0);
    step(a, [0, ALT]);
    expect(o.shield).toBe(false);
  });

  it('quick melee works with any weapon up', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -1.6);
    aimAt(me, ...chest(o));
    step(a, [bit(Action.Melee)]);
    expect(sum(a.log, o.id)).toBe(combatTunables.gauntlet.tapDamage);
  });
});

describe('Tally Pistol', () => {
  it('alt: 3-round burst marks the target for 3 s', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -10);
    aimAt(me, ...chest(o));
    for (let i = 0; i < 20; i++) step(a, [i === 0 ? ALT : 0]);
    expect(of(a.log, E.Shot).filter((e) => e.a === me.id)).toHaveLength(3);
    expect(sum(a.log, o.id)).toBe(3 * combatTunables.tally.burstDamage);
    expect(of(a.log, E.Mark).length).toBeGreaterThan(0);
    expect(o.markT).toBeGreaterThan(2.5);
    expect(o.markBy).toBe(me.id);
  });

  it('trick: a second Tally pickup makes Twin Tally (double fire rate)', () => {
    const count = (twin: boolean): number => {
      const a = arena();
      const me = fighter(a, 'me', 0, 0);
      if (twin) {
        a.sys.items.push(itemFromDef({ kind: 'weapon', pos: [0, 0, 0], slot: 1, node: 0 }));
        step(a);
        expect(me.twin).toBe(true);
      }
      for (let i = 0; i < 60; i++) step(a, [FIRE]);
      return of(a.log, E.Shot).filter((e) => e.a === me.id).length;
    };
    expect(count(false)).toBe(5);
    expect(count(true)).toBe(10);
  });
});

describe('Doorbreaker', () => {
  it('pellets on one target are one Hit event', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -3);
    give(a, me, WeaponId.Doorbreaker);
    aimAt(me, ...chest(o));
    const ev = step(a, [FIRE]);
    const hits = of(ev, E.Hit).filter((e) => e.b === o.id);
    expect(hits).toHaveLength(1);
    expect(hits[0]!.value).toBeCloseTo(12 * combatTunables.doorbreaker.pelletDamage, 5);
    expect(me.ammo[WeaponId.Doorbreaker]).toBe(WEAPON_INFO[WeaponId.Doorbreaker]!.maxAmmo - 1);
  });

  it('trick: shotgun jump vaults about 4 m', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.Doorbreaker);
    me.s.pitch = -1.45;
    step(a);
    const ev = step(a, [FIRE]);
    expect(of(ev, E.ShotgunJump)).toHaveLength(1);
    let peak = 0;
    for (let i = 0; i < 90; i++) {
      step(a);
      peak = Math.max(peak, me.s.y);
    }
    expect(peak).toBeGreaterThan(3.5);
    expect(peak).toBeLessThan(4.5);
  });

  it('alt: slug ricochets once and gains 50% damage', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    // Aim at 45 degrees down: the slug hits the floor 1.62 m ahead and bounces up at
    // 45 degrees; at 1.2 m further on it is at chest height.
    const e = eyeY(me);
    const o = fighter(a, 'o', 0, -(e + 1.15));
    give(a, me, WeaponId.Doorbreaker);
    me.s.yaw = 0;
    me.s.pitch = -Math.PI / 4;
    const ev = step(a, [ALT]);
    expect(of(ev, E.Impact)).toHaveLength(1);
    const hit = of(ev, E.Hit).find((x) => x.b === o.id)!;
    expect(hit.value).toBeCloseTo(combatTunables.doorbreaker.slugDamage * 1.5, 5);
  });
});

describe('Buzzhound', () => {
  it('blades bounce, speed up by 12% and gain damage per bounce', () => {
    const a = arena([{ min: [-5, 0, -11], max: [5, 4, -10], kind: SurfaceKind.Wall }]);
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.Buzzhound);
    me.s.pitch = 0;
    step(a, [FIRE]);
    const p = a.sys.projectiles.find((q) => q.active && q.kind === ProjKind.Saw)!;
    const v0 = Math.hypot(p.vx, p.vy, p.vz);
    let bounced = false;
    for (let i = 0; i < 30 && !bounced; i++) bounced = of(step(a), E.Bounce).length > 0;
    expect(bounced).toBe(true);
    expect(p.vz).toBeGreaterThan(0);
    expect(Math.hypot(p.vx, p.vy, p.vz)).toBeCloseTo(v0 * 1.12, 3);
    expect(p.damage).toBe(combatTunables.buzzhound.damage + combatTunables.buzzhound.bounceDamage);
  });

  it('trick: after the third bounce a blade homes on an enemy within 8 m', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 5, -20);
    // A blade that has bounced three times, flying straight past the target's side.
    const p = a.sys.spawnProjectile(ProjKind.Saw, me.id, 0, 1, -14, 0, 0, -30, 3, 28)!;
    p.bounces = 3;
    for (let i = 0; i < 60 && p.active; i++) step(a);
    expect(sum(a.log, o.id)).toBe(28);
    // Without homing (two bounces) it flies past.
    const b = arena();
    fighter(b, 'me', 0, 0);
    const o2 = fighter(b, 'o', 5, -20);
    const q = b.sys.spawnProjectile(ProjKind.Saw, 0, 0, 1, -14, 0, 0, -30, 3, 28)!;
    q.bounces = 2;
    for (let i = 0; i < 60 && q.active; i++) step(b);
    expect(sum(b.log, o2.id)).toBe(0);
  });

  it('alt: the spinning shield blocks projectiles and cuts enemies in front', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -1.5, Math.PI);
    give(a, me, WeaponId.Buzzhound);
    aimAt(me, ...chest(o));
    const p = a.sys.spawnProjectile(ProjKind.Bolt, o.id, 0, eyeY(me), -1.2, 0, 0, 30, 2, 12)!;
    const ev = step(a, [ALT]);
    expect(of(ev, E.Block)).toHaveLength(1);
    expect(p.active).toBe(false);
    for (let i = 0; i < 29; i++) step(a, [ALT]);
    expect(sum(a.log, me.id)).toBe(0);
    // Half a second at 60 dps.
    expect(sum(a.log, o.id)).toBeCloseTo(30, 3);
  });
});

describe('Arc Lance', () => {
  it('chains to up to 3 more enemies within 6 m', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const t0 = fighter(a, 't0', 0, -10);
    const chain = [fighter(a, 'c1', 3, -10), fighter(a, 'c2', 6, -10), fighter(a, 'c3', 9, -10), fighter(a, 'c4', 12, -10)];
    const far = fighter(a, 'far', -8, -10);
    give(a, me, WeaponId.ArcLance);
    aimAt(me, ...chest(t0));
    step(a, [FIRE]);
    expect(me.chainCount).toBe(4);
    expect(me.chain[0]).toBe(t0.id);
    expect(sum(a.log, t0.id)).toBeCloseTo(70 / 60, 5);
    for (const c of chain.slice(0, 3)) expect(sum(a.log, c.id)).toBeCloseTo((70 * 0.6) / 60, 5);
    expect(sum(a.log, chain[3]!.id)).toBe(0);
    expect(sum(a.log, far.id)).toBe(0);
  });

  it('trick: beaming your own Arc Orb sets off an Overload storm', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 1, -12);
    give(a, me, WeaponId.ArcLance);
    me.s.pitch = 0;
    step(a, [ALT]);
    expect(a.sys.projectiles.some((p) => p.active && p.kind === ProjKind.Orb)).toBe(true);
    for (let i = 0; i < 50; i++) step(a); // the orb drifts out to about 9 m
    const ev = step(a, [FIRE]);
    expect(of(ev, E.Overload)).toHaveLength(1);
    expect(a.sys.areas.some((x) => x.active)).toBe(true);
    const before = sum(a.log, o.id);
    expect(before).toBeGreaterThan(0); // burst
    for (let i = 0; i < 60; i++) step(a);
    expect(sum(a.log, o.id)).toBeGreaterThan(before); // storm damage over time
  });

  it('alt: an orb splashes on impact and hurts its owner at half damage', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.ArcLance);
    me.s.pitch = -1.2;
    step(a, [ALT]);
    for (let i = 0; i < 30; i++) step(a);
    const self = sum(a.log, me.id);
    expect(self).toBeGreaterThan(0);
    expect(self).toBeLessThanOrEqual(combatTunables.arc.orbDamage * 0.5 + 1e-6);
  });
});

describe('Prism Rail', () => {
  it('damage scales with charge: a quick tap is 45, a full charge is 100', () => {
    const run = (ticks: number): number => {
      const a = arena();
      const me = fighter(a, 'me', 0, 0);
      const o = fighter(a, 'o', 0, -20);
      give(a, me, WeaponId.PrismRail);
      o.s.health = 500;
      aimAt(me, ...chest(o));
      for (let i = 0; i < ticks; i++) step(a, [FIRE]);
      step(a, [0]);
      return sum(a.log, o.id);
    };
    expect(run(1)).toBeCloseTo(45 + 55 / 36, 4);
    expect(run(40)).toBe(100);
  });

  it('pierces every player on the line', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o1 = fighter(a, 'o1', 0, -10);
    const o2 = fighter(a, 'o2', 0, -20);
    give(a, me, WeaponId.PrismRail);
    aimAt(me, ...chest(o1));
    for (let i = 0; i < 40; i++) step(a, [FIRE]);
    step(a, [0]);
    expect(o1.alive).toBe(false);
    expect(o2.alive).toBe(false);
  });

  it('pierces one thin wall but not a thick one', () => {
    const shoot = (thick: number): number => {
      const a = arena([{ min: [-3, 0, -6 - thick], max: [3, 4, -6], kind: SurfaceKind.Wall }]);
      const me = fighter(a, 'me', 0, 0);
      const o = fighter(a, 'o', 0, -15);
      give(a, me, WeaponId.PrismRail);
      aimAt(me, ...chest(o));
      for (let i = 0; i < 40; i++) step(a, [FIRE]);
      step(a, [0]);
      return sum(a.log, o.id);
    };
    expect(shoot(0.5)).toBe(100);
    expect(shoot(1.5)).toBe(0);
  });

  it('trick: a rail through a prism shard splits into five beams', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.PrismRail);
    me.s.pitch = 0;
    me.s.yaw = 0;
    step(a, [ALT]);
    const shard = a.sys.projectiles.find((p) => p.active && p.kind === ProjKind.Shard)!;
    expect(shard).toBeTruthy();
    // Pin the shard in the air 10 m ahead, at eye height.
    Object.assign(shard, { x: 0, y: eyeY(me), z: -10, vx: 0, vy: 0, vz: 0, stuck: true });
    // Targets dead ahead and on the first fanned beam (splitSpreadDeg to the right, 30 m past the shard).
    const ahead = fighter(a, 'ahead', 0, -40);
    const side = fighter(a, 'side', Math.tan((combatTunables.rail.splitSpreadDeg * Math.PI) / 180) * 30, -40);
    for (let i = 0; i < 60; i++) step(a); // let the alt refire pass
    me.s.pitch = 0;
    me.s.yaw = 0;
    for (let i = 0; i < 40; i++) step(a, [FIRE]);
    const ev = step(a, [0]);
    expect(of(ev, E.Split)).toHaveLength(1);
    expect(of(ev, E.Split)[0]!.value).toBe(5);
    expect(of(ev, E.Tracer).filter((e) => e.value === 1)).toHaveLength(5);
    expect(sum(ev, ahead.id)).toBeCloseTo(100 * combatTunables.rail.splitDamageScale, 4);
    expect(sum(ev, side.id)).toBeGreaterThan(0);
    expect(shard.active).toBe(false);
  });

  it('keeps at most two shards per fighter', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.PrismRail);
    for (let k = 0; k < 3; k++) {
      me.s.yaw = k;
      for (let i = 0; i < 40; i++) step(a, [i === 0 ? ALT : 0]);
    }
    expect(a.sys.projectiles.filter((p) => p.active && p.kind === ProjKind.Shard)).toHaveLength(2);
  });
});

describe('switching and ammo', () => {
  it('weapon keys switch after 0.2 s; empty weapons auto-switch', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.Doorbreaker);
    give(a, me, WeaponId.Tally);
    a.frames[0]!.weapon = 0;
    step(a);
    const fr = a.frames[0]!;
    Object.assign(fr, emptyFrame(), { weapon: WeaponId.Doorbreaker });
    a.sys.step(a.frames, DT);
    expect(me.switchTo).toBe(WeaponId.Doorbreaker);
    for (let i = 0; i < 13; i++) step(a);
    expect(me.weapon).toBe(WeaponId.Doorbreaker);
    me.ammo[WeaponId.Doorbreaker] = 0;
    step(a, [FIRE]);
    expect(me.switchTo).not.toBe(WeaponId.Doorbreaker);
  });
});

// =======================================================================================
// Damage rules, pickups, power-ups

describe('damage rules', () => {
  it('armour absorbs two thirds while it lasts', () => {
    const a = arena();
    const o = fighter(a, 'o', 0, 0);
    const att = fighter(a, 'a', 5, 0);
    o.armor = 30;
    a.sys.damage(o, att.id, 30, WeaponId.Tally);
    expect(o.armor).toBeCloseTo(10, 6);
    expect(o.s.health).toBeCloseTo(90, 6);
    a.sys.damage(o, att.id, 30, WeaponId.Tally);
    // Only 10 armour left: absorbs 10, health takes 20.
    expect(o.armor).toBe(0);
    expect(o.s.health).toBeCloseTo(70, 6);
  });

  it('self damage is halved; spawn protection blocks others but not yourself', () => {
    const a = arena();
    const o = fighter(a, 'o', 0, 0);
    const att = fighter(a, 'a', 5, 0);
    a.sys.damage(o, o.id, 40, WeaponId.ArcLance);
    expect(o.s.health).toBe(80);
    o.protectT = 1;
    a.sys.damage(o, att.id, 40, WeaponId.ArcLance);
    expect(o.s.health).toBe(80);
  });

  it('friendly fire is off in team modes by default', () => {
    const a = arena([], {}, [spawn(0, 0)], true);
    const o = fighter(a, 'o', 0, 0, 0, 0);
    const mate = fighter(a, 'mate', 5, 0, 0, 0);
    const foe = fighter(a, 'foe', 9, 0, 0, 1);
    a.sys.damage(o, mate.id, 40, WeaponId.Tally);
    expect(o.s.health).toBe(100);
    a.sys.damage(o, foe.id, 40, WeaponId.Tally);
    expect(o.s.health).toBe(60);
  });

  it('overcharge from a Mega decays 1 per second back to 100', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    a.sys.items.push(itemFromDef({ kind: 'mega', pos: [0, 0, 0], slot: 0, node: 0 }));
    step(a);
    expect(me.s.health).toBeCloseTo(199, 1);
    for (let i = 0; i < 600; i++) step(a);
    expect(me.s.health).toBeCloseTo(189, 0);
  });

  it('pickups: health is refused at full health, armour caps at 150, items respawn', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    a.sys.items.push(itemFromDef({ kind: 'health', pos: [0, 0, 0], slot: 0, node: 0 }));
    a.sys.items.push(itemFromDef({ kind: 'armor', pos: [0, 0, 0], slot: 0, node: 0 }));
    me.armor = 140;
    step(a);
    expect(a.sys.items[0]!.respawnT).toBe(0); // still there
    expect(me.armor).toBe(150);
    expect(a.sys.items[1]!.respawnT).toBeGreaterThan(0);
    me.s.health = 50;
    step(a);
    expect(me.s.health).toBe(75);
  });

  it('weapon pickups give the weapon, ammo and switch to it', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    a.sys.items.push(itemFromDef({ kind: 'weapon', pos: [0, 0, 0], slot: 9, node: 0 }));
    step(a);
    expect(me.owned & (1 << WeaponId.PrismRail)).toBeTruthy();
    expect(me.ammo[WeaponId.PrismRail]).toBe(WEAPON_INFO[WeaponId.PrismRail]!.pickupAmmo);
    expect(me.switchTo).toBe(WeaponId.PrismRail);
  });

  it('power-ups: Fury doubles damage, Jet Boots add air jumps, Overshield adds armour, Cloak hides', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -10);
    const kinds = [PowerupId.Fury, PowerupId.Cloak, PowerupId.Jet, PowerupId.Overshield];
    for (const k of kinds) a.sys.items.push({ code: ItemCode.Powerup, sub: k, x: 0, y: 0, z: 0, respawnT: 0 });
    step(a);
    expect(me.fury).toBeGreaterThan(29);
    expect(me.cloak).toBeGreaterThan(19);
    expect(me.jet).toBeGreaterThan(29);
    expect(me.s.airJumpsMax).toBe(4);
    expect(me.armor).toBe(100);
    a.sys.damage(o, me.id, 10, WeaponId.Tally);
    expect(o.s.health).toBe(80);
  });

  it('generator item mapping: slot 1 becomes a Tally (Twin), power-ups cover all four kinds', () => {
    expect(itemFromDef({ kind: 'weapon', pos: [0, 0, 0], slot: 1, node: 3 }).sub).toBe(WeaponId.Tally);
    expect(itemFromDef({ kind: 'weapon', pos: [0, 0, 0], slot: 5, node: 3 }).sub).toBe(WeaponId.ArcLance);
    const subs = new Set([0, 1, 2, 3].map((n) => itemFromDef({ kind: 'powerup', pos: [0, 0, 0], slot: 0, node: n }).sub));
    expect(subs.size).toBe(4);
  });
});

// =======================================================================================
// Frags and respawns

describe('frags and respawns', () => {
  it('counts frags, multi-kills inside 3 s, streaks, and the first frag of the match', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const vs = [fighter(a, 'v1', 0, -5), fighter(a, 'v2', 3, -5), fighter(a, 'v3', 6, -5)];
    for (const v of vs) a.sys.damage(v, me.id, 200, WeaponId.PrismRail);
    const frags = of(a.sys.events.slice(0, a.sys.eventCount), E.Frag);
    expect(frags.map((e) => e.value)).toEqual([1, 2, 3]);
    expect(frags.map((e) => e.x2)).toEqual([1, 2, 3]);
    expect(frags[0]!.flags & EventFlag.First).toBeTruthy();
    expect(frags[1]!.flags & EventFlag.First).toBeFalsy();
    expect(frags[0]!.flags & EventFlag.Power).toBeTruthy();
    expect(me.frags).toBe(3);
    expect(vs[0]!.deaths).toBe(1);
  });

  it('suicide and falls cost a frag; a recent hitter gets the credit for a knock-off', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -5);
    a.sys.damage(me, me.id, 300, WeaponId.ArcLance);
    expect(me.frags).toBe(-1);
    // o is hit by "me" then falls out of the world.
    a.sys.respawn(me);
    me.protectT = 0;
    a.sys.damage(o, me.id, 10, WeaponId.Tally);
    place(o, 0, -60, -5);
    o.s.grounded = false;
    step(a);
    expect(o.alive).toBe(false);
    expect(me.frags).toBe(0);
    const frag = of(a.log, E.Frag).at(-1)!;
    expect(frag.a).toBe(me.id);
    expect(frag.flags & EventFlag.Env).toBeTruthy();
  });

  it('telefrag: blinking into someone frags them', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', 0, -0.3);
    (a.sys as unknown as { telefrag(f: Fighter): void }).telefrag(me);
    expect(o.alive).toBe(false);
    expect(of(a.sys.events.slice(0, a.sys.eventCount), E.Frag)[0]!.flags & EventFlag.Telefrag).toBeTruthy();
  });

  it('respawn after the delay at the spawn farthest from enemies, with the starting loadout', () => {
    const a = arena([], {}, [spawn(0, 0), spawn(40, 40), spawn(-40, -40)]);
    const me = fighter(a, 'me', 0, 0);
    const o = fighter(a, 'o', -38, -38);
    give(a, me, WeaponId.PrismRail);
    a.sys.damage(me, o.id, 200, WeaponId.Tally);
    expect(me.alive).toBe(false);
    for (let i = 0; i < 60; i++) step(a); // 1 s: still dead
    expect(me.alive).toBe(false);
    for (let i = 0; i < 20; i++) step(a); // bots respawn on their own; the player after 4 s or a press
    step(a, [FIRE]);
    expect(me.alive).toBe(true);
    expect(me.s.x).toBe(40);
    expect(me.s.z).toBe(40);
    expect(me.owned).toBe((1 << WeaponId.Gauntlet) | (1 << WeaponId.Tally));
    expect(me.s.health).toBe(100);
    expect(me.protectT).toBeGreaterThan(0);
  });
});

// =======================================================================================
// Announcer and audio

describe('announcer rules', () => {
  const frag = (p: Partial<CombatEvent>): CombatEvent => ({ type: E.Frag, a: 0, b: 1, weapon: 2, value: 1, flags: 0, x: 0, y: 0, z: 0, x2: 1, y2: 0, z2: 0, ...p });
  const texts = (e: CombatEvent, viewer = 0): string[] => calloutsFor(e, viewer).map((c) => c.text);

  it('multi-kills, streaks, air, telefrag and the opening frag', () => {
    expect(texts(frag({ value: 2 }))).toContain('DOUBLE TAP');
    expect(texts(frag({ value: 3 }))).toContain('HAT TRICK');
    expect(texts(frag({ value: 4 }))).toContain('OVERCLOCKED');
    expect(texts(frag({ value: 6 }))).toContain('SUPERNOVA');
    expect(texts(frag({ x2: 5 }))).toContain('ON A TEAR');
    expect(texts(frag({ x2: 10 }))).toContain('UNTOUCHABLE');
    expect(texts(frag({ flags: EventFlag.Air }))).toEqual(['AIR MAIL']);
    expect(texts(frag({ flags: EventFlag.Telefrag }))[0]).toBe('WRONG PLACE, WRONG TIME');
    expect(texts(frag({ flags: EventFlag.First }), 5)).toEqual(['OPENING ACT']);
  });

  it('other people\'s multi-kills are not announced to you; your falls get The Foreman', () => {
    expect(texts(frag({ a: 3, value: 2 }))).toEqual([]);
    const fall = calloutsFor(frag({ a: -1, b: 0, flags: EventFlag.Suicide | EventFlag.Env }), 0);
    expect(fall).toHaveLength(1);
    expect(fall[0]!.voice).toBe('foreman');
  });

  it('every synth preset renders finite, bounded, deterministic audio', () => {
    for (const [name, p] of Object.entries(PRESETS)) {
      const a = renderPreset(p, 22050);
      const b = renderPreset(p, 22050);
      expect(a.length, name).toBeGreaterThan(100);
      let peak = 0;
      for (let i = 0; i < a.length; i++) {
        expect(Number.isFinite(a[i]!)).toBe(true);
        peak = Math.max(peak, Math.abs(a[i]!));
      }
      expect(peak, name).toBeGreaterThan(0.01);
      expect(peak, name).toBeLessThanOrEqual(1);
      expect(a).toEqual(b);
    }
  });
});

// =======================================================================================
// Determinism of a whole match

describe('match determinism', () => {
  function runMatch(seconds: number): string {
    const seed = 'PEBBLE-TITAN-HAWK-18';
    const m = generateMap(seed, { mode: 'frenzy' });
    const nav = navFromData(m);
    const goals = [...m.items.map((i) => i.node), ...m.spawns.map((s) => s.node)];
    const sim = new GameSim(structuredClone(m.level), structuredClone(movementTunables), config.flyer, {
      spawns: m.spawns,
      items: m.items,
      team: false,
      combatTunables: structuredClone(combatTunables),
      bots: { ...botTunables, count: 5 },
      match: structuredClone(matchTunables),
      mode: 'frenzy',
      players: 6,
      nav,
      goals,
      seed,
    });
    const f = emptyFrame();
    let events = 0;
    for (let i = 0; i < seconds * 60; i++) {
      sim.step(f, DT);
      events += sim.combat!.eventCount;
    }
    const fs = sim.fighters.map((x) => [x.frags, x.deaths, x.s.x.toFixed(4), x.s.y.toFixed(4), x.s.z.toFixed(4), x.s.health.toFixed(3), x.weapon].join(','));
    return `${events}|${fs.join(';')}`;
  }

  it('the same seed and inputs give the same match, and bots fight', () => {
    const a = runMatch(45);
    expect(runMatch(45)).toBe(a);
    const events = Number(a.split('|')[0]);
    expect(events).toBeGreaterThan(100);
  }, 60_000);
});
