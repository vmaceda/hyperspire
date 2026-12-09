/**
 * Performance scaling, all pure logic driven by frame times (unit-tested):
 *
 * - `DynamicResolution`: nudges the render scale between `min` and 1 to hold the
 *   target frame time. It compares a smoothed frame time with the budget; above it
 *   (by 8%) for 0.5 s it steps down, comfortably below (under 80%) for 2 s it steps
 *   up. The asymmetry (fast down, slow up) avoids oscillating at the edge.
 * - `ThermalMonitor`: mobile only. Learns a baseline (median frame time over the first
 *   60 s at the current tier) and watches a 20 s rolling median. When that stays 30%
 *   above the baseline for 20 s while dynamic resolution is already at its floor, the
 *   device is throttling: step the quality tier down once, then relearn.
 * - `pickTier`: the first-run benchmark's decision from median frame time at high.
 *
 * Frame times in rAF are vsync-quantised (16.7 ms at 60 Hz), so "over budget" only
 * shows once frames are actually missed; that is the signal we want.
 */
import type { QualityTier } from '../core/config';

/** Exponential moving average with a time constant, frame-rate independent. */
function ema(prev: number, x: number, dt: number, tau: number): number {
  return prev + (x - prev) * (1 - Math.exp(-dt / tau));
}

export class DynamicResolution {
  scale = 1;
  enabled = true;
  /** Smoothed frame time, ms. */
  avgMs = 0;
  private overT = 0;
  private underT = 0;

  constructor(
    /** Lowest render scale (0.6 on mobile, 0.75 elsewhere). */
    public min: number,
    /** Target frame time, ms (1000 / target fps). */
    public targetMs: number,
    public step = 0.05,
  ) {}

  /** Feed one frame; returns the render scale to use. */
  update(frameMs: number): number {
    // Ignore hitches (tab switches, GC, loading) for the average.
    const ms = Math.min(frameMs, this.targetMs * 3);
    const dt = ms / 1000;
    this.avgMs = this.avgMs === 0 ? ms : ema(this.avgMs, ms, dt, 0.25);
    if (!this.enabled) {
      this.scale = 1;
      return 1;
    }
    if (this.avgMs > this.targetMs * 1.08) {
      this.overT += dt;
      this.underT = 0;
      if (this.overT >= 0.5 && this.scale > this.min) {
        this.scale = Math.max(this.min, round2(this.scale - this.step));
        this.overT = 0;
      }
    } else if (this.avgMs < this.targetMs * 0.8) {
      this.underT += dt;
      this.overT = 0;
      if (this.underT >= 2 && this.scale < 1) {
        this.scale = Math.min(1, round2(this.scale + this.step));
        this.underT = 0;
      }
    } else {
      this.overT = Math.max(0, this.overT - dt);
      this.underT = 0;
    }
    return this.scale;
  }

  get atFloor(): boolean {
    return this.scale <= this.min + 1e-6;
  }
}

const round2 = (v: number): number => Math.round(v * 100) / 100;

/** Median of a ring buffer's filled part (copies; called a few times a second at most). */
function median(buf: Float32Array, n: number): number {
  const a = Array.from(buf.subarray(0, n)).sort((x, y) => x - y);
  return a.length ? a[a.length >> 1]! : 0;
}

export class ThermalMonitor {
  /** Baseline median frame time, ms (0 until learned). */
  baselineMs = 0;
  /** Rolling median of recent frames, ms. */
  recentMs = 0;
  private learnT = 0;
  private hotT = 0;
  private readonly learn = new Float32Array(4096);
  private learnN = 0;
  private readonly ring = new Float32Array(1200);
  private ringN = 0;
  private ringI = 0;
  private sampleT = 0;
  private checkT = 0;
  /** Number of step-downs done (for the report). */
  steps = 0;

  constructor(
    public learnSeconds = 60,
    public windowSeconds = 20,
    public rise = 1.3,
    public sustainSeconds = 20,
  ) {}

  /**
   * Feed one frame. Samples are taken every 50 ms to keep the buffers time-based.
   * Returns true when quality should step down.
   */
  update(frameMs: number, atFloor: boolean): boolean {
    const dt = Math.min(frameMs, 250) / 1000;
    this.sampleT += dt;
    if (this.sampleT < 0.05) return false;
    this.sampleT = 0;
    const ms = Math.min(frameMs, 250);
    if (this.learnT < this.learnSeconds) {
      this.learnT += 0.05;
      if (this.learnN < this.learn.length) this.learn[this.learnN++] = ms;
      if (this.learnT >= this.learnSeconds) this.baselineMs = median(this.learn, this.learnN);
      return false;
    }
    const cap = Math.min(this.ring.length, Math.round(this.windowSeconds / 0.05));
    this.ring[this.ringI] = ms;
    this.ringI = (this.ringI + 1) % cap;
    this.ringN = Math.min(cap, this.ringN + 1);
    this.checkT += 0.05;
    if (this.checkT < 1) return false;
    // Once a second: is the recent median well above the learned baseline?
    this.checkT = 0;
    this.recentMs = median(this.ring, this.ringN);
    const hot = this.ringN >= cap && this.recentMs > this.baselineMs * this.rise && atFloor;
    this.hotT = hot ? this.hotT + 1 : 0;
    if (this.hotT >= this.sustainSeconds) {
      this.steps++;
      this.relearn();
      return true;
    }
    return false;
  }

  /** Start over (after a quality change or a new map). */
  relearn(): void {
    this.learnT = 0;
    this.learnN = 0;
    this.ringN = 0;
    this.ringI = 0;
    this.hotT = 0;
    this.baselineMs = 0;
  }
}

export const TIERS: QualityTier[] = ['low', 'medium', 'high'];

export function stepDown(t: QualityTier): QualityTier {
  return TIERS[Math.max(0, TIERS.indexOf(t) - 1)]!;
}

/**
 * Benchmark decision. `highMs` is the median frame time rendering the arena at the
 * high tier, uncapped by our own limiter. Headroom thresholds keep the target rate with
 * margin for combat effects: high needs under 70% of the budget, medium under 140%
 * (medium roughly halves the pixel and bloom cost of high), else low.
 */
export function pickTier(highMs: number, targetMs: number): QualityTier {
  if (highMs <= targetMs * 0.7) return 'high';
  if (highMs <= targetMs * 1.4) return 'medium';
  return 'low';
}
