/**
 * Phase 5 arsenal tests: every new weapon's primary, alt fire and signature trick, the
 * Last Light super weapon, the beat clock and the Overclock mods.
 */
import { describe, expect, it } from 'vitest';
import { SurfaceKind } from '../../src/world/level';
import { ModId, WeaponId } from '../../src/game/combat/config';
import { AreaKind, CombatEventType as E, ItemCode, ProjKind, type Fighter } from '../../src/game/combat/types';
import { onBeat } from '../../src/game/combat/weapons2';
import { itemFromDef } from '../../src/game/combat/combat';
import { ALT, DT, FIRE, aimAt, arena, chest, fighter, give, of, place, step, sum, type Arena } from './combatHarness';

const run = (a: Arena, n: number, held: (i: number) => number[] = () => []): void => {
  for (let i = 0; i < n; i++) step(a, held(i));
};
const dist = (a: Fighter, b: Fighter): number => Math.hypot(a.s.x - b.s.x, a.s.z - b.s.z);
const areas = (a: Arena, kind: number) => a.sys.areas.filter((x) => x.active && x.kind === kind);
const projs = (a: Arena, kind: number) => a.sys.projectiles.filter((p) => p.active && p.kind === kind);

describe('Gravity Knot', () => {
  it('lobs a knot that opens into a singularity and pulls an enemy toward its core', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const foe = fighter(a, 'foe', 4, -12);
    give(a, me, WeaponId.GravityKnot);
    aimAt(me, 0, 0, -10);
    step(a, [FIRE]);
    expect(projs(a, ProjKind.Knot)).toHaveLength(1);
    run(a, 70);
    const s = areas(a, AreaKind.Singularity);
    expect(s).toHaveLength(1);
    const core = s[0]!;
    const before = Math.hypot(foe.s.x - core.x, foe.s.z - core.z);
    run(a, 30);
    expect(Math.hypot(foe.s.x - core.x, foe.s.z - core.z)).toBeLessThan(before - 1);
  });

  it('alt detonates the singularity as a repulse blast that throws enemies out', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const foe = fighter(a, 'foe', 2, -12);
    give(a, me, WeaponId.GravityKnot);
    aimAt(me, 0, 0, -10);
    step(a, [FIRE]);
    run(a, 75);
    const core = areas(a, AreaKind.Singularity)[0]!;
    step(a, [ALT]);
    expect(areas(a, AreaKind.Singularity)).toHaveLength(0);
    expect(sum(a.log, foe.id)).toBeGreaterThan(0);
    const away = (foe.s.vx * (foe.s.x - core.x) + foe.s.vz * (foe.s.z - core.z)) / (Math.hypot(foe.s.x - core.x, foe.s.z - core.z) || 1);
    expect(away).toBeGreaterThan(5);
  });

  it('trick: a Buzzhound saw thrown into a singularity is captured into an orbit', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.GravityKnot);
    aimAt(me, 0, 0, -10);
    step(a, [FIRE]);
    run(a, 75);
    const core = areas(a, AreaKind.Singularity)[0]!;
    give(a, me, WeaponId.Buzzhound);
    aimAt(me, core.x, core.y, core.z);
    step(a, [FIRE]);
    run(a, 40);
    expect(a.sys.projectiles.some((p) => p.active && p.kind === ProjKind.Saw && p.orbit >= 0)).toBe(true);
  });
});

describe('Swarm Hive', () => {
  it('paints locks while held and releases a seeking salvo that tracks the target', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const foe = fighter(a, 'foe', 0, -20);
    give(a, me, WeaponId.SwarmHive);
    for (let i = 0; i < 40; i++) {
      aimAt(me, ...chest(foe));
      step(a, [FIRE]);
    }
    expect(me.lockCount).toBeGreaterThanOrEqual(3);
    expect(of(a.log, E.Lock).length).toBe(me.lockCount);
    // Look away on release: the rockets still find the target.
    me.s.yaw += 0.6;
    step(a, [0]);
    run(a, 90, () => [0]);
    expect(sum(a.log, foe.id)).toBeGreaterThan(40);
  });

  it('alt raises orbiting shield rockets; releasing fires them forward', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.SwarmHive);
    run(a, 60, () => [ALT]);
    const orbit = a.sys.projectiles.filter((p) => p.active && p.kind === ProjKind.Rocket && p.alt);
    expect(orbit.length).toBe(a.sys.t.swarm.orbitMax);
    step(a, [0]);
    expect(a.sys.projectiles.filter((p) => p.active && p.kind === ProjKind.Rocket && p.alt)).toHaveLength(0);
    expect(a.sys.projectiles.filter((p) => p.active && p.kind === ProjKind.Rocket).every((p) => p.vz < -10)).toBe(true);
  });

  it('trick: releasing the orbit airborne while looking down spends it as a boost', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.SwarmHive);
    run(a, 60, () => [ALT]);
    place(me, 0, 6, 0);
    me.s.grounded = false;
    me.s.pitch = -1.3;
    step(a, [0]);
    expect(me.s.vy).toBeGreaterThan(5);
  });
});

describe('Chrono Mortar', () => {
  it('opens a slow dome: projectiles at 25%, fighters at 60%; alt is a haste dome', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.ChronoMortar);
    aimAt(me, 0, 0, -8);
    step(a, [FIRE]);
    run(a, 200);
    const slow = areas(a, AreaKind.SlowDome)[0]!;
    expect(slow).toBeDefined();
    expect(a.sys.timeScaleAt(slow.x, slow.y, slow.z, true)).toBeCloseTo(0.25);
    expect(a.sys.timeScaleAt(slow.x, slow.y, slow.z, false)).toBeCloseTo(0.6);
    me.refireT = 0;
    me.s.yaw = Math.PI;
    me.s.pitch = -0.3;
    step(a, [ALT]);
    run(a, 200);
    const haste = areas(a, AreaKind.HasteDome)[0]!;
    expect(haste).toBeDefined();
    expect(a.sys.timeScaleAt(haste.x, haste.y, haste.z, false)).toBeCloseTo(1.3);
  });

  it('trick: a rocket parked in a slow dome leaves it faster than it entered', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.ChronoMortar);
    aimAt(me, 0, 0, -8);
    step(a, [FIRE]);
    run(a, 200);
    const dome = areas(a, AreaKind.SlowDome)[0]!;
    give(a, me, WeaponId.SwarmHive);
    aimAt(me, dome.x, dome.y + 1, dome.z);
    step(a, [FIRE]);
    step(a, [0]);
    const rocket = projs(a, ProjKind.Rocket)[0]!;
    const v0 = Math.hypot(rocket.vx, rocket.vy, rocket.vz);
    let max = 0;
    for (let i = 0; i < 120 && rocket.active; i++) {
      step(a);
      if (Math.hypot(rocket.x - dome.x, rocket.y - dome.y, rocket.z - dome.z) > dome.radius) max = Math.max(max, Math.hypot(rocket.vx, rocket.vy, rocket.vz));
    }
    expect(max).toBeGreaterThan(v0 * 1.5);
  });
});

describe('Magnet Harpoon', () => {
  it('yanks a light enemy toward you; a heavy one does not move', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const foe = fighter(a, 'foe', 0, -20);
    give(a, me, WeaponId.MagnetHarpoon);
    aimAt(me, ...chest(foe));
    const d0 = dist(me, foe);
    step(a, [FIRE]);
    expect(of(a.log, E.Hook).some((e) => e.value === 1 && e.b === foe.id)).toBe(true);
    run(a, 20);
    expect(dist(me, foe)).toBeLessThan(d0 - 4);

    const b = arena();
    const me2 = fighter(b, 'me', 0, 0);
    const heavy = fighter(b, 'heavy', 0, -20);
    heavy.heavy = true;
    give(b, me2, WeaponId.MagnetHarpoon);
    aimAt(me2, ...chest(heavy));
    step(b, [FIRE]);
    run(b, 20);
    expect(of(b.log, E.Hook).some((e) => e.value === 1)).toBe(false);
    expect(dist(me2, heavy)).toBeGreaterThan(19);
  });

  it('grapples a surface and swings; alt reels in a distant pickup', () => {
    const a = arena([{ min: [-6, 0, -26], max: [6, 30, -24], kind: SurfaceKind.Wall }]);
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.MagnetHarpoon);
    aimAt(me, 0, 14, -24);
    step(a, [FIRE]);
    expect(me.s.harpoon).toBe(true);
    run(a, 10, () => [FIRE]);
    expect(me.s.harpoon).toBe(true);
    step(a, [0]);
    expect(me.s.harpoon).toBe(false);

    const b = arena();
    const me2 = fighter(b, 'me', 0, 0);
    give(b, me2, WeaponId.MagnetHarpoon);
    const it = itemFromDef({ kind: 'health', slot: 0, pos: [0, 0, -30], node: 0, amount: 25 } as never);
    b.sys.items.push(it);
    me2.s.health = 50;
    aimAt(me2, 0, 0.9, -30);
    step(b, [ALT]);
    expect(me2.s.health).toBeGreaterThan(50);
    expect(me2.reelCdT).toBeGreaterThan(0);
  });
});

describe('Echo Repeater', () => {
  it('alt spawns an echo that replays the last 2 s of shots from where they were fired', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const foe = fighter(a, 'foe', 0, -20);
    foe.s.health = 1000;
    give(a, me, WeaponId.EchoRepeater);
    for (let i = 0; i < 60; i++) {
      aimAt(me, ...chest(foe));
      step(a, [FIRE]);
    }
    const live = sum(a.log, foe.id);
    expect(live).toBeGreaterThan(0);
    // Walk away and turn around: the echo still fires down the old lines.
    place(me, 30, 0, 0);
    me.s.yaw = 0;
    step(a, [ALT]);
    step(a, [0]);
    const mark = a.log.length;
    run(a, 140);
    const echo = a.log.slice(mark).filter((e) => e.type === E.Hit && e.b === foe.id).reduce((s, e) => s + e.value, 0);
    expect(echo).toBeGreaterThan(live * 0.6);
    expect(me.echo.active).toBe(false);
  });

  it('trick: an echo re-fires Arc Lance orbs (delayed Overload trap)', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    give(a, me, WeaponId.ArcLance);
    me.s.yaw = 0;
    step(a, [ALT]);
    run(a, 30);
    give(a, me, WeaponId.EchoRepeater);
    step(a, [ALT]);
    const mark = a.log.length;
    // Replays keep their timing: an orb fired 1.5 s before the echo fires 0.5 s after it.
    run(a, 125);
    expect(a.log.slice(mark).some((e) => e.type === E.Shot && e.weapon === WeaponId.ArcLance && e.flags === 1)).toBe(true);
  });
});

describe('Drop Cannon and the beat clock', () => {
  it('beats fall every 60 / bpm seconds; the window is +/- window seconds', () => {
    const a = arena();
    fighter(a, 'me', 0, 0);
    const L = 60 / a.sys.t.bpm;
    expect(a.sys.beatLen).toBeCloseTo(L);
    a.sys.time = L * 7;
    expect(onBeat(a.sys)).toBe(true);
    a.sys.time = L * 7 + a.sys.t.drop.window * 0.9;
    expect(onBeat(a.sys)).toBe(true);
    a.sys.time = L * 7 + L / 2;
    expect(onBeat(a.sys)).toBe(false);
  });

  it('a blast on the beat deals onBeat x the damage of one off the beat', () => {
    const hit = (offset: number): number => {
      const a = arena();
      const me = fighter(a, 'me', 0, 0);
      const foe = fighter(a, 'foe', 0, -6);
      give(a, me, WeaponId.DropCannon);
      aimAt(me, ...chest(foe));
      // The blast runs inside step(), after the clock advances one tick.
      a.sys.time = 20 * a.sys.beatLen + offset - DT;
      step(a, [FIRE]);
      return sum(a.log, foe.id);
    };
    const on = hit(0);
    const off = hit(a2().beatLen / 2);
    expect(off).toBeGreaterThan(0);
    expect(on / off).toBeCloseTo(arena().sys.t.drop.onBeat, 1);
  });

  it('alt charges across beats for a bigger blast; a music drop makes it a wave that hits behind', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const foe = fighter(a, 'foe', 0, -6);
    give(a, me, WeaponId.DropCannon);
    aimAt(me, ...chest(foe));
    a.sys.time = 0.2;
    run(a, 120, () => [ALT]);
    step(a, [0]);
    expect(sum(a.log, foe.id)).toBeGreaterThan(a.sys.t.drop.damage * 1.5);

    const b = arena();
    const me2 = fighter(b, 'me', 0, 0);
    const behind = fighter(b, 'behind', 0, 30);
    give(b, me2, WeaponId.DropCannon);
    me2.s.yaw = 0;
    b.sys.dropT = 2;
    b.sys.time = 0.2;
    step(b, [FIRE]);
    expect(sum(b.log, behind.id)).toBeGreaterThan(0);
  });
});
function a2() {
  return arena().sys;
}

describe('Last Light', () => {
  it('is flown from its own camera: look input steers it, the body stands still, fire detonates', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const foe = fighter(a, 'foe', 20, -40);
    give(a, me, WeaponId.LastLight);
    me.s.yaw = 0;
    step(a, [FIRE]);
    expect(me.warhead).toBeGreaterThanOrEqual(0);
    const w = a.sys.projectiles[me.warhead]!;
    const vx0 = w.vx;
    // Turn right a little each tick.
    for (let i = 0; i < 10; i++) step(a, [0], [[-0.03, 0]]);
    expect(w.vx).not.toBeCloseTo(vx0, 1);
    expect(Math.hypot(me.s.vx, me.s.vz)).toBeLessThan(0.01);
    w.x = foe.s.x;
    w.y = foe.s.y + 1;
    w.z = foe.s.z + 3;
    step(a, [FIRE]);
    expect(w.active).toBe(false);
    expect(foe.alive).toBe(false);
    expect(of(a.log, E.Super).some((e) => e.value === 4)).toBe(true);
  });

  it('enemies can shoot the warhead down', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const foe = fighter(a, 'foe', 0, -60);
    give(a, me, WeaponId.LastLight);
    give(a, foe, WeaponId.Tally);
    me.s.yaw = 0;
    step(a, [FIRE]);
    const w = a.sys.projectiles[me.warhead]!;
    for (let i = 0; i < 60 && w.active; i++) {
      aimAt(foe, w.x, w.y, w.z);
      step(a, [0, FIRE]);
    }
    expect(w.active).toBe(false);
    expect(foe.alive).toBe(true);
  });

  it('a Super pickup grants it', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    const it = itemFromDef({ kind: 'weapon', slot: 9, pos: [0, 0, 0], node: 0 } as never);
    it.code = ItemCode.Super;
    a.sys.items.push(it);
    step(a);
    expect(me.owned & (1 << WeaponId.LastLight)).toBeTruthy();
  });
});

describe('Overclock mods', () => {
  const setup = (mod: number) => {
    const a = arena([{ min: [-10, 0, -31], max: [10, 10, -30], kind: SurfaceKind.Wall }]);
    const me = fighter(a, 'me', 0, 0);
    const foe = fighter(a, 'foe', 0, -15);
    foe.s.health = 1000;
    give(a, me, WeaponId.EchoRepeater);
    a.sys.giveMod(me, mod);
    aimAt(me, ...chest(foe));
    return { a, me, foe };
  };

  it('Vampiric heals the shooter by a share of the damage dealt', () => {
    const { a, me } = setup(ModId.Vampiric);
    me.s.health = 50;
    run(a, 30, () => [FIRE]);
    expect(me.s.health).toBeGreaterThan(50);
  });

  it('Freeze slows the victim', () => {
    const { a, foe } = setup(ModId.Freeze);
    step(a, [FIRE]);
    expect(foe.freezeT).toBeGreaterThan(0);
  });

  it('Split Shot fires two extra half-damage rounds', () => {
    const { a } = setup(ModId.SplitShot);
    step(a, [FIRE]);
    expect(of(a.log, E.Tracer).length).toBe(3);
  });

  it('Ricochet bounces rounds off walls', () => {
    const { a, me, foe } = setup(ModId.Ricochet);
    place(foe, 40, 0, 40);
    aimAt(me, 0, 1.5, -30);
    step(a, [FIRE]);
    expect(of(a.log, E.Tracer).length).toBeGreaterThanOrEqual(2);
  });

  it('Giant widens the hit radius', () => {
    const plain = setup(-1 as never);
    plain.me.modT = 0;
    const giant = setup(ModId.Giant);
    for (const s of [plain, giant]) {
      // Aim just past the edge of the capsule.
      aimAt(s.me, s.foe.s.x + s.a.sys.t.hitRadius + 0.25, s.foe.s.y + 1, s.foe.s.z);
      step(s.a, [FIRE]);
    }
    expect(sum(plain.a.log, plain.foe.id)).toBe(0);
    expect(sum(giant.a.log, giant.foe.id)).toBeGreaterThan(0);
  });

  it('Chain Reaction: a frag detonates the victim', () => {
    const { a, me, foe } = setup(ModId.ChainReaction);
    const near = fighter(a, 'near', 1.5, -15);
    foe.s.health = 5;
    aimAt(me, ...chest(foe));
    step(a, [FIRE]);
    expect(foe.alive).toBe(false);
    expect(sum(a.log, near.id)).toBeGreaterThan(0);
  });

  it('mods expire after overclock.time seconds and apply only to the modded weapon', () => {
    const { a, me } = setup(ModId.Vampiric);
    expect(a.sys.modsFor(me, WeaponId.EchoRepeater)).toBe(1 << ModId.Vampiric);
    expect(a.sys.modsFor(me, WeaponId.Tally)).toBe(0);
    me.modT = DT;
    step(a);
    expect(a.sys.modsFor(me, WeaponId.EchoRepeater)).toBe(0);
  });
});
