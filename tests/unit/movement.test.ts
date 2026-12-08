/**
 * Movement acceptance tests: each move hits its PROMPT.md starting values in a small
 * test level, at the fixed 60 Hz tick.
 */
import { describe, expect, it } from 'vitest';
import { Action, bit, emptyFrame, type InputFrame } from '../../src/input/actions';
import { GameSim } from '../../src/game/sim';
import { MoveEvent, type PlayerState } from '../../src/game/movement/player';
import { movementTunables, jumpVelocity, type MovementTunables } from '../../src/game/movement/tunables';
import { SurfaceKind, type BoxDef, type LevelDef } from '../../src/world/level';
import { config } from '../../src/core/config';

const DT = 1 / 60;

function level(extra: Partial<LevelDef> = {}, boxes: BoxDef[] = []): LevelDef {
  return {
    name: 'test',
    boxes: [{ min: [-50, -1, -200], max: [50, 0, 50], kind: SurfaceKind.Floor }, ...boxes],
    ramps: [],
    pads: [],
    rings: [],
    anchors: [],
    teleporters: [],
    signs: [],
    spawn: { pos: [0, 0, 0], yaw: 0 },
    killY: -50,
    ...extra,
  };
}

function sim(def: LevelDef = level(), t: Partial<MovementTunables> = {}): GameSim {
  return new GameSim(def, { ...structuredClone(movementTunables), ...t }, config.flyer);
}

/** Run `ticks` ticks with a frame produced by `input(tick)`. Returns per-tick snapshots. */
function run(s: GameSim, ticks: number, input: (i: number) => Partial<InputFrame> = () => ({})): PlayerState[] {
  const out: PlayerState[] = [];
  let prevHeld = 0;
  for (let i = 0; i < ticks; i++) {
    const f = { ...emptyFrame(), ...input(i) };
    // Derive pressed/released from held when the script did not set them.
    if (input(i).pressed === undefined) f.pressed = f.held & ~prevHeld;
    if (input(i).released === undefined) f.released = prevHeld & ~f.held;
    prevHeld = f.held;
    s.step(f, DT);
    out.push({ ...s.player });
  }
  return out;
}

const held = (...a: Action[]): number => a.reduce<number>((m, x) => m | bit(x), 0);
const hspeed = (p: PlayerState): number => Math.hypot(p.vx, p.vz);

describe('ground movement', () => {
  it('stands still on the floor at spawn', () => {
    const s = sim();
    const tr = run(s, 60);
    const last = tr.at(-1)!;
    expect(last.grounded).toBe(true);
    expect(Math.abs(last.y)).toBeLessThan(0.02);
    expect(hspeed(last)).toBe(0);
  });

  it('runs at 9.5 m/s and reaches it quickly (ground accel 80)', () => {
    const s = sim();
    const tr = run(s, 120, () => ({ moveY: 1 }));
    expect(hspeed(tr.at(-1)!)).toBeCloseTo(9.5, 3);
    // Quake-style accel against friction: top speed within about 0.35 s.
    expect(hspeed(tr[21]!)).toBeGreaterThan(9.4);
    expect(tr.at(-1)!.z).toBeLessThan(-15); // yaw 0 runs toward -Z
  });

  it('stops within about half a second (friction 8)', () => {
    const s = sim();
    run(s, 60, () => ({ moveY: 1 }));
    const tr = run(s, 40);
    expect(hspeed(tr.at(-1)!)).toBe(0);
  });
});

describe('jumping', () => {
  it('jump apex is 1.25 m', () => {
    const s = sim();
    run(s, 5);
    const tr = run(s, 60, (i) => ({ held: i === 0 ? held(Action.Jump) : 0 }));
    const apex = Math.max(...tr.map((p) => p.y));
    expect(apex).toBeGreaterThan(1.2);
    expect(apex).toBeLessThan(1.3);
    expect(tr.at(-1)!.grounded).toBe(true);
  });

  it('double jump adds a second, weaker jump and resets on landing', () => {
    const s = sim();
    run(s, 5);
    const tr = run(s, 120, (i) => ({ held: i === 0 || i === 20 ? held(Action.Jump) : 0 }));
    const apex = Math.max(...tr.map((p) => p.y));
    // Second jump at 70% strength adds 0.7^2 * 1.25 = 0.61 m above where it started.
    expect(apex).toBeGreaterThan(1.7);
    expect(tr.some((p) => p.events & MoveEvent.DoubleJump)).toBe(true);
    // A third press in the same airtime does nothing.
    const s2 = sim();
    run(s2, 5);
    const tr2 = run(s2, 60, (i) => ({ held: [0, 15, 30].includes(i) ? held(Action.Jump) : 0 }));
    expect(tr2.filter((p) => p.events & MoveEvent.DoubleJump).length).toBe(1);
  });

  it('coyote time: a jump within 100 ms of walking off a ledge is a full ground jump', () => {
    const lvl = level({ spawn: { pos: [0, 4, 0], yaw: 0 } }, [{ min: [-2, 0, -2], max: [2, 4, 2] }]);
    const s = sim(lvl);
    run(s, 5);
    let leftAt = -1;
    const tr = run(s, 60, (i) => {
      if (leftAt >= 0 && i === leftAt + 4) return { moveY: 1, held: held(Action.Jump) }; // ~67 ms later
      return { moveY: 1 };
    });
    // Find when we left the block, then re-run deterministically with the jump timed after it.
    leftAt = tr.findIndex((p) => !p.grounded);
    expect(leftAt).toBeGreaterThan(0);
    const s2 = sim(lvl);
    run(s2, 5);
    const tr2 = run(s2, 60, (i) => (i === leftAt + 4 ? { moveY: 1, held: held(Action.Jump) } : { moveY: 1 }));
    const jumpTick = tr2[leftAt + 4]!;
    expect(jumpTick.events & MoveEvent.Jump).toBeTruthy();
    // Full jump velocity, minus one tick of gravity already applied by the move.
    expect(jumpTick.vy).toBeCloseTo(jumpVelocity(movementTunables) - movementTunables.gravity * DT, 5);
    // After coyote time has passed, the same press is a double jump instead.
    const s3 = sim(lvl);
    run(s3, 5);
    const tr3 = run(s3, 60, (i) => (i === leftAt + 12 ? { moveY: 1, held: held(Action.Jump) } : { moveY: 1 }));
    expect(tr3[leftAt + 12]!.events & MoveEvent.DoubleJump).toBeTruthy();
  });

  it('jump buffer: pressing up to 120 ms before landing jumps on landing', () => {
    const s = sim();
    run(s, 5);
    // Jump, use the double jump, then press again just before landing.
    const first = run(s, 120, (i) => ({ held: i === 0 || i === 10 ? held(Action.Jump) : 0 }));
    const landing = first.findIndex((p, i) => i > 10 && p.grounded);
    expect(landing).toBeGreaterThan(10);
    const s2 = sim();
    run(s2, 5);
    const pressAt = landing - 5; // ~83 ms before landing
    const tr = run(s2, 120, (i) => ({ held: i === 0 || i === 10 || i === pressAt ? held(Action.Jump) : 0 }));
    const jumped = tr.slice(landing, landing + 3).some((p) => p.events & MoveEvent.Jump);
    expect(jumped).toBe(true);
  });
});

describe('dodge', () => {
  it('ground dodge bursts at 14 m/s with a small hop, then cools down 0.35 s', () => {
    const s = sim();
    run(s, 5);
    const tr = run(s, 60, (i) => ({ pressed: i === 0 || i === 10 ? held(Action.Dodge) : 0, moveX: 1 }));
    expect(tr[0]!.events & MoveEvent.Dodge).toBeTruthy();
    expect(hspeed(tr[0]!)).toBeGreaterThan(13.5);
    expect(tr[0]!.vy).toBeGreaterThan(0);
    // Pressed again at tick 10 (167 ms): still cooling down, ignored.
    expect(tr[10]!.events & MoveEvent.Dodge).toBeFalsy();
    // It went to the right (+X at yaw 0).
    expect(tr[5]!.x).toBeGreaterThan(0.5);
  });

  it('double-tap dodge direction comes from the input frame', () => {
    const s = sim();
    run(s, 5);
    const tr = run(s, 10, (i) => (i === 0 ? { pressed: held(Action.Dodge), dodgeX: -1, dodgeY: 0 } : {}));
    expect(tr[4]!.x).toBeLessThan(-0.5);
  });

  it('variant B is selectable and changes the profile', () => {
    const s = sim(level(), { dodgeVariant: 'B' });
    run(s, 5);
    const tr = run(s, 2, (i) => ({ pressed: i === 0 ? held(Action.Dodge) : 0, moveY: 1 }));
    expect(hspeed(tr[0]!)).toBeCloseTo(12, 0);
  });

  it('wall dodge launches away from a wall once per airtime', () => {
    // Wall at x = 1.0 .. 2.0, player beside it.
    const lvl = level({ spawn: { pos: [0.45, 0, 0], yaw: 0 } }, [{ min: [1, 0, -10], max: [2, 10, 10] }]);
    const s = sim(lvl);
    run(s, 5);
    const tr = run(s, 40, (i) => {
      if (i === 0) return { held: held(Action.Jump) };
      if (i === 15 || i === 25) return { pressed: held(Action.Dodge), moveY: 1 };
      return {};
    });
    const wd = tr.findIndex((p) => p.events & MoveEvent.WallDodge);
    expect(wd).toBe(15);
    expect(tr[15]!.vx).toBeLessThan(-5); // pushed away from the wall (-X)
    expect(tr.filter((p) => p.events & MoveEvent.WallDodge).length).toBe(1);
  });
});

describe('step-up and mantle', () => {
  const blockAt = (h: number): BoxDef => ({ min: [-3, 0, -40], max: [3, h, -2] });

  it('walks up a 0.45 m step without jumping', () => {
    const s = sim(level({}, [blockAt(0.45)]));
    const tr = run(s, 60, () => ({ moveY: 1 }));
    expect(tr.at(-1)!.y).toBeCloseTo(0.45, 1);
    expect(tr.some((p) => p.events & MoveEvent.StepUp)).toBe(true);
  });

  it('is blocked by a 0.6 m step without jumping', () => {
    const s = sim(level({}, [blockAt(0.6)]));
    const tr = run(s, 60, () => ({ moveY: 1 }));
    expect(tr.at(-1)!.y).toBeLessThan(0.05);
    expect(tr.at(-1)!.z).toBeGreaterThan(-2);
  });

  it('mantles a 1.2 m ledge with forward + jump in about 0.25 s', () => {
    const s = sim(level({}, [{ min: [-3, 0, -40], max: [3, 1.2, -2] }]));
    const tr = run(s, 90, (i) => ({ moveY: 1, held: i >= 10 && i < 50 ? held(Action.Jump) : 0 }));
    const m = tr.findIndex((p) => p.events & MoveEvent.Mantle);
    expect(m).toBeGreaterThan(0);
    const done = tr.findIndex((p, i) => i > m && !p.mantling);
    expect((done - m) * DT).toBeLessThanOrEqual(0.27);
    expect(tr.at(-1)!.y).toBeCloseTo(1.2, 1);
    expect(tr.at(-1)!.grounded).toBe(true);
  });

  it('jump plus mantle climbs a 2.4 m ledge', () => {
    const s = sim(level({}, [{ min: [-3, 0, -40], max: [3, 2.4, -2] }]));
    const tr = run(s, 120, (i) => ({ moveY: 1, held: i >= 20 && i < 80 ? held(Action.Jump) : 0 }));
    expect(tr.at(-1)!.y).toBeCloseTo(2.4, 1);
  });
});

describe('slide', () => {
  it('keeps run speed on flat ground for 1.0 s, then ends', () => {
    const s = sim();
    run(s, 40, () => ({ moveY: 1 }));
    const tr = run(s, 90, () => ({ moveY: 1, held: held(Action.Crouch) }));
    expect(tr[0]!.sliding).toBe(true);
    expect(hspeed(tr[30]!)).toBeGreaterThan(9.4); // no friction while sliding
    const end = tr.findIndex((p) => !p.sliding);
    expect(end * DT).toBeGreaterThan(0.95);
    expect(end * DT).toBeLessThan(1.1);
  });

  it('accelerates down a 30 degree ramp', () => {
    // Ramp falls toward -Z: high end at z = 0, low end at z = -20.
    const h = Math.tan(Math.PI / 6) * 20;
    const lvl = level({ spawn: { pos: [0, h, 4], yaw: 0 } }, [{ min: [-3, 0, 0], max: [3, h, 8] }]);
    lvl.ramps.push({ min: [-3, 0, -20], max: [3, h, 0], rise: '+z' });
    const s = sim(lvl);
    run(s, 30, () => ({ moveY: 1 }));
    const tr = run(s, 50, () => ({ moveY: 1, held: held(Action.Crouch) }));
    const speeds = tr.map((p) => Math.hypot(p.vx, p.vy, p.vz));
    expect(tr[5]!.sliding).toBe(true);
    expect(Math.max(...speeds)).toBeGreaterThan(14);
  });
});

describe('traversal objects', () => {
  it('a jump pad lands on its target with no input', () => {
    const lvl = level({ pads: [{ pos: [0, 0, -3], target: [0, 6, -20], apex: 2 }] }, [
      { min: [-4, 0, -24], max: [4, 6, -16] },
    ]);
    const s = sim(lvl);
    const tr = run(s, 200, (i) => (i < 12 ? { moveY: 1 } : {}));
    expect(tr.some((p) => p.events & MoveEvent.Pad)).toBe(true);
    const last = tr.at(-1)!;
    expect(last.grounded).toBe(true);
    expect(last.y).toBeCloseTo(6, 1);
    expect(Math.abs(last.z + 20)).toBeLessThan(1.5);
  });

  it('a boost ring adds 6 m/s along its axis', () => {
    const lvl = level({ rings: [{ pos: [0, 1, -6], axis: [0, 0, -1], radius: 2 }] });
    const s = sim(lvl);
    const tr = run(s, 60, () => ({ moveY: 1 }));
    const i = tr.findIndex((p) => p.events & MoveEvent.Ring);
    expect(i).toBeGreaterThan(0);
    expect(hspeed(tr[i]!) - hspeed(tr[i - 1]!)).toBeGreaterThan(5.5);
  });

  it('a teleporter keeps momentum, rotated to the exit facing', () => {
    const lvl = level({ teleporters: [{ pos: [0, 0, -4], exit: [20, 0, -20], exitYaw: Math.PI / 2 }] });
    const s = sim(lvl);
    const tr = run(s, 40, () => ({ moveY: 1 }));
    const i = tr.findIndex((p) => p.events & MoveEvent.Teleport);
    expect(i).toBeGreaterThan(0);
    const p = tr[i]!;
    expect(p.yaw).toBeCloseTo(Math.PI / 2);
    // Facing yaw +90 degrees = looking toward -X; momentum follows.
    expect(p.vx).toBeLessThan(-8);
    expect(Math.abs(p.vz)).toBeLessThan(1);
  });

  it('the harpoon snaps to an anchor in the aim cone and pulls the player', () => {
    const lvl = level({ anchors: [{ pos: [0, 10, -10] }] });
    const s = sim(lvl);
    s.player.pitch = Math.atan2(10 - 1.62, 10); // aim at the anchor
    const tr = run(s, 40, () => ({ held: held(Action.Fire) }));
    expect(tr[0]!.events & MoveEvent.HarpoonAttach).toBeTruthy();
    expect(tr[0]!.hay).toBe(10);
    expect(tr.at(-1)!.y).toBeGreaterThan(2);
  });

  it('the Blink Disc teleports the player to where it landed', () => {
    const s = sim();
    s.player.pitch = -0.3;
    const tr = run(s, 60, (i) => ({ pressed: i === 0 || i === 50 ? held(Action.Blink) : 0 }));
    expect(tr[0]!.events & MoveEvent.BlinkThrow).toBeTruthy();
    const tp = tr[50]!;
    expect(tp.events & MoveEvent.BlinkTeleport).toBeTruthy();
    expect(tp.z).toBeLessThan(-3);
    expect(tp.y).toBeLessThan(0.3);
  });
});

describe('fall damage', () => {
  it('no damage from 8 m, damage above, never fatal from full health', () => {
    for (const [h, expectDamage] of [
      [7.5, false],
      [12, true],
      [60, true],
    ] as const) {
      const lvl = level({ spawn: { pos: [0, h, 0], yaw: 0 } });
      // Spawn mid-air above the floor.
      const s = sim(lvl);
      s.player.grounded = false;
      const tr = run(s, 300);
      const dmg = tr.find((p) => p.events & MoveEvent.Damage);
      expect(Boolean(dmg)).toBe(expectDamage);
      expect(tr.some((p) => p.events & MoveEvent.Respawn)).toBe(false);
      expect(tr.at(-1)!.health).toBeGreaterThan(0);
    }
  });
});

describe('air control', () => {
  it('strafe gains can exceed run speed but cap at 13 m/s (variant A)', () => {
    const s = sim();
    run(s, 40, () => ({ moveY: 1 }));
    // Jump, then hold strafe while turning: a classic strafe jump.
    let maxSpeed = 0;
    for (let k = 0; k < 6; k++) {
      const tr = run(s, 45, (i) => ({
        held: i === 0 ? held(Action.Jump) : 0,
        moveX: 1,
        moveY: 1,
        lookYaw: -0.035,
      }));
      maxSpeed = Math.max(maxSpeed, ...tr.map(hspeed));
    }
    expect(maxSpeed).toBeGreaterThan(9.6);
    expect(maxSpeed).toBeLessThanOrEqual(13.0001);
  });

  it('variant B steers without gaining speed', () => {
    const s = sim(level(), { airVariant: 'B' });
    run(s, 40, () => ({ moveY: 1 }));
    const tr = run(s, 45, (i) => ({ held: i === 0 ? held(Action.Jump) : 0, moveX: 1, moveY: 1, lookYaw: -0.035 }));
    const air = tr.filter((p) => !p.grounded);
    expect(air.length).toBeGreaterThan(20);
    expect(Math.max(...air.map(hspeed))).toBeLessThanOrEqual(9.5001);
  });
});
