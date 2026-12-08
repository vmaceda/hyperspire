import { describe, expect, it } from 'vitest';
import { FixedStepLoop, DEFAULT_LOOP_SETTINGS } from '../../src/core/loop';

function run(fps: number, seconds: number): { steps: number; alphas: number[] } {
  const loop = new FixedStepLoop({ ...DEFAULT_LOOP_SETTINGS });
  let steps = 0;
  const alphas: number[] = [];
  const frames = Math.round(fps * seconds);
  for (let i = 0; i < frames; i++) {
    const r = loop.advance(1 / fps, () => steps++);
    alphas.push(r.alpha);
  }
  return { steps, alphas };
}

describe('FixedStepLoop', () => {
  it('runs 60 steps per simulated second at any display rate', () => {
    for (const fps of [30, 60, 75, 120, 144, 240]) {
      const { steps } = run(fps, 10);
      expect(Math.abs(steps - 600)).toBeLessThanOrEqual(1);
    }
  });

  it('runs exactly 2 steps per frame at 30 fps and 1 at 60 fps', () => {
    const loop = new FixedStepLoop();
    for (let i = 0; i < 100; i++) expect(loop.advance(1 / 30, () => {}).steps).toBe(2);
    const loop60 = new FixedStepLoop();
    for (let i = 0; i < 100; i++) expect(loop60.advance(1 / 60, () => {}).steps).toBe(1);
  });

  it('alpha is always within [0, 1]', () => {
    const { alphas } = run(144, 5);
    for (const a of alphas) {
      expect(a).toBeGreaterThanOrEqual(0);
      expect(a).toBeLessThanOrEqual(1);
    }
  });

  it('clamps huge frames instead of spiralling (tab was in background)', () => {
    const loop = new FixedStepLoop();
    let steps = 0;
    const r = loop.advance(5, () => steps++);
    expect(steps).toBeLessThanOrEqual(DEFAULT_LOOP_SETTINGS.maxSubsteps);
    expect(r.droppedTime).toBeGreaterThan(4);
    // The next normal frame behaves normally again.
    expect(loop.advance(1 / 60, () => {}).steps).toBeLessThanOrEqual(2);
  });

  it('passes a constant dt and an increasing tick number', () => {
    const loop = new FixedStepLoop();
    const ticks: number[] = [];
    for (let i = 0; i < 50; i++)
      loop.advance(1 / 144, (dt, tick) => {
        expect(dt).toBeCloseTo(1 / 60, 12);
        ticks.push(tick);
      });
    ticks.forEach((t, i) => expect(t).toBe(i));
  });

  it('timeScale slows the simulation', () => {
    const loop = new FixedStepLoop({ ...DEFAULT_LOOP_SETTINGS, timeScale: 0.5 });
    let steps = 0;
    for (let i = 0; i < 600; i++) loop.advance(1 / 60, () => steps++);
    expect(Math.abs(steps - 300)).toBeLessThanOrEqual(1);
  });
});
