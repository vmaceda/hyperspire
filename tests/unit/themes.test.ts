/** Phase 5 theme gameplay: bounce floors, coolant, prisms, lightning. */
import { describe, expect, it } from 'vitest';
import { emptyFrame } from '../../src/input/actions';
import { buildLevelGeometry, type LevelDef } from '../../src/world/level';
import { CollisionWorld } from '../../src/world/collision';
import { makePlayerState, MoveEvent, PlayerController } from '../../src/game/movement/player';
import { CombatSystem } from '../../src/game/combat/combat';
import { combatTunables, WeaponId } from '../../src/game/combat/config';
import { CombatEventType as E } from '../../src/game/combat/types';
import { arena, DT, eyeY, fighter, FIRE, give, level, mt, of, place, spawn, step, sum } from './combatHarness';

function controllerOn(lv: LevelDef): PlayerController {
  return new PlayerController(new CollisionWorld(buildLevelGeometry(lv)), lv, mt);
}

describe('Candy Reactor bounce floors', () => {
  const drop = (bounce: number): { peak: number; padEvent: boolean } => {
    const lv = level();
    lv.zones = bounce ? [{ min: [-80, -0.3, -80], max: [80, 1.5, 80], bounce }] : [];
    const c = controllerOn(lv);
    const s = makePlayerState(lv, mt);
    Object.assign(s, { x: 0, y: 6, z: 0, vy: 0, grounded: false });
    const fr = emptyFrame();
    let landed = false;
    let peak = 0;
    let padEvent = false;
    for (let i = 0; i < 180; i++) {
      c.step(s, fr, DT);
      if (s.events & MoveEvent.Pad) padEvent = true;
      if (s.grounded || padEvent) landed = true;
      if (landed && !s.grounded) peak = Math.max(peak, s.y);
    }
    return { peak, padEvent };
  };

  it('a 6 m drop rebounds most of the way up; a plain floor does not', () => {
    const b = drop(0.85);
    expect(b.padEvent).toBe(true);
    // Rebound speed = 0.85 of landing speed, so height = 0.85^2 of the fall (~4.3 m).
    expect(b.peak).toBeGreaterThan(3);
    expect(drop(0).peak).toBeLessThan(0.1);
  });
});

describe('Flooded Server Farm coolant', () => {
  it('wading is slower', () => {
    const run = (speedScale: number): number => {
      const lv = level();
      lv.zones = speedScale < 1 ? [{ min: [-80, -0.3, -80], max: [80, 0.9, 80], coolant: true, speedScale, accelScale: 0.7 }] : [];
      const c = controllerOn(lv);
      const s = makePlayerState(lv, mt);
      const fr = { ...emptyFrame(), moveY: 1 };
      for (let i = 0; i < 120; i++) c.step(s, fr, DT);
      return Math.hypot(s.vx, s.vz);
    };
    expect(run(0.7)).toBeCloseTo(run(1) * 0.7, 0);
  });

  it('coolant conducts an Arc Lance shock to others wading in it', () => {
    const a = arena();
    a.sys.level.zones = [{ min: [-80, -0.3, -80], max: [80, 0.9, -5], coolant: true, speedScale: 0.7 }];
    const me = fighter(a, 'me', 0, 0);
    const target = fighter(a, 'target', 0, -8);
    const wader = fighter(a, 'wader', 6, -12);
    const dry = fighter(a, 'dry', -6, 2);
    give(a, me, WeaponId.ArcLance);
    me.s.pitch = 0;
    me.s.yaw = 0;
    for (let i = 0; i < 30; i++) step(a, [FIRE]);
    const hit = sum(a.log, target.id);
    expect(hit).toBeGreaterThan(0);
    expect(sum(a.log, wader.id)).toBeCloseTo(hit * combatTunables.themes.conductShare, 1);
    expect(sum(a.log, dry.id)).toBe(0);
  });
});

describe('Orbital Cathedral prisms', () => {
  it('a rail through a theme prism splits and the prism stays', () => {
    const a = arena();
    const me = fighter(a, 'me', 0, 0);
    a.sys.level.prisms = [[0, eyeY(me), -10]];
    const ahead = fighter(a, 'ahead', 0, -40);
    give(a, me, WeaponId.PrismRail);
    me.s.pitch = 0;
    me.s.yaw = 0;
    const fire = (): ReturnType<typeof step> => {
      for (let i = 0; i < 40; i++) step(a, [FIRE]);
      return step(a, [0]);
    };
    let ev = fire();
    expect(of(ev, E.Split)).toHaveLength(1);
    expect(sum(ev, ahead.id)).toBeCloseTo(100 * combatTunables.rail.splitDamageScale, 4);
    for (let i = 0; i < 90; i++) step(a);
    ahead.s.health = 100;
    ev = fire();
    expect(of(ev, E.Split)).toHaveLength(1);
  });
});

describe('Storm Spire lightning', () => {
  it('warns, then strikes the spot after strikeWarn seconds', () => {
    const lv = level();
    lv.strikes = [[0, 0, 0]];
    const world = new CollisionWorld(buildLevelGeometry(lv));
    const c = new PlayerController(world, lv, mt);
    const sys = new CombatSystem(world, c, lv, structuredClone(combatTunables), mt, { spawns: [spawn(0, 0)], items: [], team: false });
    const near = sys.addFighter('near', -1, false, makePlayerState(lv, mt));
    const far = sys.addFighter('far', -1, false, makePlayerState(lv, mt));
    near.protectT = far.protectT = 0;
    place(near, 1, 0, 0);
    place(far, 20, 0, 0);
    const frames = [emptyFrame(), emptyFrame()];
    const th = combatTunables.themes;
    let warnAt = -1;
    let strikeAt = -1;
    for (let i = 0; i < Math.ceil((th.strikeEvery + 1) * 60); i++) {
      sys.step(frames, DT);
      for (let k = 0; k < sys.eventCount; k++) {
        const e = sys.events[k]!;
        if (e.type !== E.Lightning) continue;
        if (e.value === 0 && warnAt < 0) warnAt = i;
        if (e.value === 1 && strikeAt < 0) strikeAt = i;
      }
    }
    expect(warnAt).toBeGreaterThanOrEqual(0);
    expect(strikeAt - warnAt).toBeCloseTo(th.strikeWarn * 60, -1);
    expect(near.s.health).toBeLessThan(100 - th.strikeDamage * 0.5);
    expect(far.s.health).toBe(100);
  });
});
