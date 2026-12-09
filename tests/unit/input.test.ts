import { describe, expect, it } from 'vitest';
import { Action, emptyFrame, isHeld, wasPressed, wasReleased } from '../../src/input/actions';
import { defaultBindings, PadButton, rebindKey } from '../../src/input/bindings';
import { InputCollector } from '../../src/input/collector';
import { config, mouseRadiansPerCount } from '../../src/core/config';
import { shapeStick } from '../../src/input/shaping';
import { glyphFor } from '../../src/input/glyphs';

const DT = 1 / 60;
const make = (): InputCollector => new InputCollector(defaultBindings(), { ...config.input });

describe('stick shaping', () => {
  const out = { x: 0, y: 0 };
  it('zeroes input inside the inner deadzone', () => {
    shapeStick(0.1, 0.05, 0.12, 0.95, 2, out);
    expect(out).toEqual({ x: 0, y: 0 });
  });
  it('reaches full magnitude at the outer deadzone and keeps direction', () => {
    shapeStick(0.96 * Math.SQRT1_2, 0.96 * Math.SQRT1_2, 0.12, 0.95, 2, out);
    expect(Math.hypot(out.x, out.y)).toBeCloseTo(1, 5);
    expect(out.x).toBeCloseTo(out.y, 6);
  });
  it('is continuous just outside the inner deadzone', () => {
    shapeStick(0.121, 0, 0.12, 0.95, 1, out);
    expect(out.x).toBeLessThan(0.01);
  });
});

describe('InputCollector', () => {
  it('maps WASD to a unit-clamped move vector', () => {
    const c = make();
    const f = emptyFrame();
    c.keyDown('KeyW');
    c.keyDown('KeyD');
    c.sampleTick(DT, f);
    expect(f.moveY).toBeCloseTo(Math.SQRT1_2);
    expect(f.moveX).toBeCloseTo(Math.SQRT1_2);
    expect(f.device).toBe('kbm');
  });

  it('reports pressed once, then held, then released', () => {
    const c = make();
    const f = emptyFrame();
    c.keyDown('Space');
    c.sampleTick(DT, f);
    expect(wasPressed(f, Action.Jump)).toBe(true);
    expect(isHeld(f, Action.Jump)).toBe(true);
    c.sampleTick(DT, f);
    expect(wasPressed(f, Action.Jump)).toBe(false);
    expect(isHeld(f, Action.Jump)).toBe(true);
    c.keyUp('Space');
    c.sampleTick(DT, f);
    expect(wasReleased(f, Action.Jump)).toBe(true);
    expect(isHeld(f, Action.Jump)).toBe(false);
  });

  it('never loses a tap that starts and ends between two ticks', () => {
    const c = make();
    const f = emptyFrame();
    c.mouseDown(0);
    c.mouseUp(0);
    c.sampleTick(DT, f);
    expect(wasPressed(f, Action.Fire)).toBe(true);
    expect(wasReleased(f, Action.Fire)).toBe(true);
    expect(isHeld(f, Action.Fire)).toBe(false);
  });

  it('accumulates mouse movement between ticks and converts cm/360 correctly', () => {
    const c = make();
    const f = emptyFrame();
    const countsPer360 = (c.tunables.mouseCmPer360 / 2.54) * c.tunables.mouseDpi;
    // Move exactly one full turn to the right, split over several events.
    c.mouseMove(countsPer360 / 4, 0);
    c.mouseMove(countsPer360 / 4, 0);
    c.mouseMove(countsPer360 / 2, 0);
    c.sampleTick(DT, f);
    expect(f.lookYaw).toBeCloseTo(-Math.PI * 2, 6);
    c.sampleTick(DT, f);
    expect(Math.abs(f.lookYaw)).toBe(0); // consumed
    expect(mouseRadiansPerCount(30, 800)).toBeGreaterThan(0);
  });

  it('pendingLook exposes unconsumed mouse look for zero-latency rendering', () => {
    const c = make();
    const p = { yaw: 0, pitch: 0 };
    c.mouseMove(100, -50);
    c.pendingLook(p);
    expect(p.yaw).toBeLessThan(0);
    expect(p.pitch).toBeGreaterThan(0);
    c.sampleTick(DT, emptyFrame());
    c.pendingLook(p);
    expect(p.yaw === 0 || Object.is(p.yaw, -0)).toBe(true);
  });

  it('maps gamepad buttons and sticks, and switches device', () => {
    const c = make();
    const f = emptyFrame();
    c.keyDown('KeyW');
    c.keyUp('KeyW');
    c.padState([0, -1, 1, 0], (1 << PadButton.A) | (1 << PadButton.RT), true);
    c.sampleTick(DT, f);
    expect(f.device).toBe('gamepad');
    expect(f.moveY).toBeCloseTo(1, 3);
    expect(isHeld(f, Action.Jump)).toBe(true);
    expect(isHeld(f, Action.Fire)).toBe(true);
    // Full right stick turns right at padYawRate deg/s.
    expect(f.lookYaw).toBeCloseTo((-c.tunables.padYawRate * Math.PI) / 180 * DT, 4);
  });

  it('maps touch stick, look drag and buttons', () => {
    const c = make();
    const f = emptyFrame();
    c.touchMove(0.5, 0.5);
    c.touchLook(10, 0);
    c.touchButton(Action.Jump, true);
    c.sampleTick(DT, f);
    expect(f.device).toBe('touch');
    expect(f.moveX).toBeCloseTo(0.5);
    expect(f.lookYaw).toBeLessThan(0);
    expect(wasPressed(f, Action.Jump)).toBe(true);
  });

  it('rebinding a key moves the action and updates its glyph', () => {
    const b = defaultBindings();
    rebindKey(b, Action.Blink, 'KeyE');
    const c = new InputCollector(b, { ...config.input });
    const f = emptyFrame();
    c.keyDown('KeyQ');
    c.sampleTick(DT, f);
    expect(isHeld(f, Action.Blink)).toBe(false);
    c.keyDown('KeyE');
    c.sampleTick(DT, f);
    expect(isHeld(f, Action.Blink)).toBe(true);
    expect(glyphFor(Action.Blink, 'kbm', b)).toBe('E');
    expect(glyphFor(Action.Blink, 'gamepad', b)).toBe('X');
  });

  it('releaseAll clears held state (window blur)', () => {
    const c = make();
    const f = emptyFrame();
    c.keyDown('KeyW');
    c.mouseDown(0);
    c.releaseAll();
    c.sampleTick(DT, f);
    expect(f.held).toBe(0);
    expect(f.moveY).toBe(0);
  });

  it('wheel produces one weapon-switch press per tick', () => {
    const c = make();
    const f = emptyFrame();
    c.wheel(2);
    c.sampleTick(DT, f);
    expect(wasPressed(f, Action.NextWeapon)).toBe(true);
    c.sampleTick(DT, f);
    expect(wasPressed(f, Action.NextWeapon)).toBe(true);
    c.sampleTick(DT, f);
    expect(wasPressed(f, Action.NextWeapon)).toBe(false);
  });
});
