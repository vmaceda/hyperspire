/**
 * Performance overlay (F3, or hold the controller View button for 2 s).
 * Measures frame rate, frame time, simulation rate, draw calls, triangles and memory,
 * and colours each against the detected platform's budget.
 */
import type { PerfBudget } from '../platform/platform';

export interface PerfSample {
  frameMs: number;
  simSteps: number;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  width: number;
  height: number;
  device: string;
}

const WINDOW = 120; // frames in the rolling window

export class PerfOverlay {
  readonly el: HTMLDivElement;
  private readonly frameMs = new Float32Array(WINDOW);
  private idx = 0;
  private filled = 0;
  private stepsAcc = 0;
  private timeAcc = 0;
  private simHz = 0;
  private lastUpdate = 0;
  private visible = false;
  private last: PerfSample | null = null;

  constructor(
    parent: HTMLElement,
    private budget: PerfBudget,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'perf-overlay';
    this.el.setAttribute('aria-live', 'off');
    parent.appendChild(this.el);
  }

  get shown(): boolean {
    return this.visible;
  }

  toggle(force?: boolean): void {
    this.visible = force ?? !this.visible;
    this.el.classList.toggle('visible', this.visible);
  }

  setBudget(b: PerfBudget): void {
    this.budget = b;
  }

  /** Record one display frame. Cheap; DOM is only touched 4 times per second. */
  record(s: PerfSample, now: number): void {
    this.frameMs[this.idx] = s.frameMs;
    this.idx = (this.idx + 1) % WINDOW;
    this.filled = Math.min(WINDOW, this.filled + 1);
    this.stepsAcc += s.simSteps;
    this.timeAcc += s.frameMs;
    this.last = s;
    if (this.timeAcc >= 500) {
      this.simHz = (this.stepsAcc * 1000) / this.timeAcc;
      this.stepsAcc = 0;
      this.timeAcc = 0;
    }
    if (this.visible && now - this.lastUpdate > 250) {
      this.lastUpdate = now;
      this.draw();
    }
  }

  /** Average and worst frame time over the window, and average fps. */
  summary(): { fps: number; avgMs: number; worstMs: number; simHz: number } {
    let sum = 0;
    let worst = 0;
    for (let i = 0; i < this.filled; i++) {
      const v = this.frameMs[i]!;
      sum += v;
      if (v > worst) worst = v;
    }
    const avg = this.filled ? sum / this.filled : 0;
    return { fps: avg > 0 ? 1000 / avg : 0, avgMs: avg, worstMs: worst, simHz: this.simHz };
  }

  private draw(): void {
    const s = this.last;
    if (!s) return;
    const b = this.budget;
    const sum = this.summary();
    const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    const memMB = mem ? mem.usedJSHeapSize / 1048576 : NaN;
    const row = (label: string, value: string, ok: boolean | null): string =>
      `<div class="row"><span>${label}</span><b class="${ok === null ? '' : ok ? 'ok' : 'bad'}">${value}</b></div>`;
    this.el.innerHTML =
      `<div class="title">PERF · ${b.label}</div>` +
      row('FPS', `${sum.fps.toFixed(0)} / ${b.targetFps}`, sum.fps >= b.minFps - 1) +
      row('Frame avg / worst', `${sum.avgMs.toFixed(1)} / ${sum.worstMs.toFixed(1)} ms`, sum.worstMs < 1000 / b.minFps + 8) +
      row('Sim rate', `${sum.simHz.toFixed(1)} Hz`, Math.abs(sum.simHz - 60) < 2) +
      row('Draw calls', `${s.calls} / ${b.maxDrawCalls}`, s.calls <= b.maxDrawCalls) +
      row('Triangles', `${fmt(s.triangles)} / ${fmt(b.maxTriangles)}`, s.triangles <= b.maxTriangles) +
      row('JS heap', Number.isNaN(memMB) ? 'n/a' : `${memMB.toFixed(0)} / ${b.maxMemoryMB} MB`, Number.isNaN(memMB) ? null : memMB <= b.maxMemoryMB) +
      row('Geometries / textures', `${s.geometries} / ${s.textures}`, null) +
      row('Render size', `${s.width}x${s.height}`, null) +
      row('Input device', s.device, null);
  }
}

function fmt(n: number): string {
  return n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(0)}k` : String(n);
}
