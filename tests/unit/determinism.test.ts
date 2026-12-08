/**
 * Frame-rate independence: the same physical input, delivered by displays running at
 * 30, 60 and 144 fps, must produce bit-identical simulation state.
 */
import { describe, expect, it } from 'vitest';
import { FixedStepLoop } from '../../src/core/loop';
import { InputCollector } from '../../src/input/collector';
import { defaultBindings } from '../../src/input/bindings';
import { config } from '../../src/core/config';
import { emptyFrame } from '../../src/input/actions';
import { DebugFlyer, makeFlyerState } from '../../src/game/debugFlyer';

/** A scripted "player": which keys are down at time t (seconds), and mouse speed. */
function script(t: number): { keys: string[]; mouseCountsPerSec: number } {
  if (t < 1) return { keys: ['KeyW'], mouseCountsPerSec: 0 };
  if (t < 2) return { keys: ['KeyW', 'KeyD', 'ShiftLeft'], mouseCountsPerSec: 600 };
  if (t < 3) return { keys: ['Space', 'KeyA'], mouseCountsPerSec: -300 };
  return { keys: [], mouseCountsPerSec: 0 };
}

function simulate(fps: number, seconds = 4): ReturnType<typeof makeFlyerState> {
  const c = new InputCollector(defaultBindings(), { ...config.input });
  const loop = new FixedStepLoop({ ...config.loop });
  const flyer = new DebugFlyer(makeFlyerState(0, 2, 0));
  const frame = emptyFrame();
  let simTime = 0;
  const frames = Math.round(fps * seconds);
  for (let i = 0; i < frames; i++) {
    loop.advance(1 / fps, (dt) => {
      // Inputs are applied per simulation tick, as the real game samples them.
      const s = script(simTime);
      for (const k of ['KeyW', 'KeyA', 'KeyD', 'Space', 'ShiftLeft']) {
        if (s.keys.includes(k)) c.keyDown(k);
        else c.keyUp(k);
      }
      c.mouseMove(s.mouseCountsPerSec * dt, 0);
      c.sampleTick(dt, frame);
      flyer.step(frame, dt, config.flyer);
      simTime += dt;
    });
  }
  return flyer.cur;
}

describe('frame-rate independence', () => {
  it('produces identical state at 30, 60 and 144 fps', () => {
    const a = simulate(30);
    const b = simulate(60);
    const c = simulate(144);
    // Same number of ticks, same inputs per tick => bit-identical.
    expect(b).toEqual(a);
    expect(c).toEqual(a);
    expect(Math.hypot(a.x, a.z)).toBeGreaterThan(5); // it actually moved
  });
});
