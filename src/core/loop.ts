/**
 * Fixed-timestep simulation loop with render interpolation.
 *
 * The simulation always advances in exact steps of 1/stepHz seconds, no matter how
 * fast the display refreshes. Each display frame we add the real elapsed time to an
 * accumulator and run as many whole steps as fit. The remainder, as a fraction of a
 * step (alpha in [0, 1)), tells the renderer how far to blend between the previous
 * and the current simulation state. Result: movement is identical at 30, 60 and
 * 144 fps, and rendering stays smooth.
 *
 * "Spiral of death" guard: if a frame takes very long (tab in background, debugger),
 * we clamp the elapsed time and cap the number of steps per frame, dropping time
 * rather than freezing while trying to catch up.
 */

export interface LoopSettings {
  /** Simulation rate. 60 Hz per the design. */
  stepHz: number;
  /** Max simulation steps run in one display frame. */
  maxSubsteps: number;
  /** Elapsed frame time is clamped to this (seconds). */
  maxFrameTime: number;
  /** Debug: scales real time fed to the simulation (1 = normal). */
  timeScale: number;
}

export const DEFAULT_LOOP_SETTINGS: LoopSettings = {
  stepHz: 60,
  maxSubsteps: 8,
  maxFrameTime: 0.25,
  timeScale: 1,
};

export interface AdvanceResult {
  steps: number;
  alpha: number;
  droppedTime: number;
}

export class FixedStepLoop {
  accumulator = 0;
  tick = 0;
  private readonly result: AdvanceResult = { steps: 0, alpha: 0, droppedTime: 0 };

  constructor(readonly settings: LoopSettings = { ...DEFAULT_LOOP_SETTINGS }) {}

  get stepDt(): number {
    return 1 / this.settings.stepHz;
  }

  /**
   * Feed `frameDt` seconds of real time. Calls `step(dt, tick)` for each whole step.
   * The returned object is reused between calls (no per-frame allocation).
   */
  advance(frameDt: number, step: (dt: number, tick: number) => void): AdvanceResult {
    const s = this.settings;
    const dt = this.stepDt;
    let elapsed = Math.max(0, frameDt) * s.timeScale;
    let dropped = 0;
    if (elapsed > s.maxFrameTime) {
      dropped += elapsed - s.maxFrameTime;
      elapsed = s.maxFrameTime;
    }
    this.accumulator += elapsed;

    let steps = 0;
    // Small epsilon so that e.g. exactly 2 frames at 30 fps yields exactly 4 steps
    // despite floating-point error in repeated addition.
    const eps = 1e-9;
    while (this.accumulator + eps >= dt && steps < s.maxSubsteps) {
      step(dt, this.tick);
      this.tick++;
      this.accumulator -= dt;
      steps++;
    }
    if (this.accumulator < 0) this.accumulator = 0;
    if (steps === s.maxSubsteps && this.accumulator >= dt) {
      // Could not catch up: drop whole steps, keep the fractional remainder.
      const keep = this.accumulator % dt;
      dropped += this.accumulator - keep;
      this.accumulator = keep;
    }

    this.result.steps = steps;
    this.result.alpha = Math.min(1, this.accumulator / dt);
    this.result.droppedTime = dropped;
    return this.result;
  }

  reset(): void {
    this.accumulator = 0;
    this.tick = 0;
  }
}

/**
 * Drives a FixedStepLoop from requestAnimationFrame. `renderCapFps` > 0 skips display
 * frames to emulate a slower display (used to verify frame-rate independence).
 */
export class FrameDriver {
  renderCapFps = 0;
  private last = -1;
  private lastRendered = -1;
  private handle = 0;
  private running = false;

  constructor(private readonly onFrame: (frameDt: number, now: number) => void) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = -1;
    this.lastRendered = -1;
    const loop = (now: number): void => {
      if (!this.running) return;
      this.handle = requestAnimationFrame(loop);
      if (this.renderCapFps > 0 && this.lastRendered >= 0) {
        const minInterval = 1000 / this.renderCapFps;
        // 0.5 ms tolerance so a 60 Hz display can still render a 60 fps cap.
        if (now - this.lastRendered < minInterval - 0.5) return;
      }
      const dt = this.last < 0 ? 0 : (now - this.last) / 1000;
      this.last = now;
      this.lastRendered = now;
      this.onFrame(dt, now);
    };
    this.handle = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.handle);
  }
}
