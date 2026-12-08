/**
 * Minimal Phase 0 HUD: seed label, crosshair, device-aware control hints and the
 * "click to play" prompt. Hints re-render only when the active device changes.
 */
import { Action, type DeviceKind } from '../input/actions';
import type { Bindings } from '../input/bindings';
import { glyphFor, lookGlyph, moveGlyph } from '../input/glyphs';

export class Hud {
  private readonly seedEl: HTMLDivElement;
  private readonly hintsEl: HTMLDivElement;
  private readonly promptEl: HTMLDivElement;
  private device: DeviceKind | null = null;

  constructor(parent: HTMLElement) {
    const root = document.createElement('div');
    root.className = 'hud';
    root.innerHTML = `
      <div class="hud-brand">HYPERSPIRE <span>Phase 0 test scene</span></div>
      <div class="hud-seed"></div>
      <div class="hud-crosshair"></div>
      <div class="hud-hints"></div>
      <div class="hud-prompt">Click to play</div>`;
    parent.appendChild(root);
    this.seedEl = root.querySelector('.hud-seed')!;
    this.hintsEl = root.querySelector('.hud-hints')!;
    this.promptEl = root.querySelector('.hud-prompt')!;
  }

  setSeed(seed: string): void {
    this.seedEl.textContent = `SEED ${seed}`;
  }

  setPrompt(show: boolean): void {
    this.promptEl.classList.toggle('visible', show);
  }

  updateDevice(device: DeviceKind, b: Bindings): void {
    if (device === this.device) return;
    this.device = device;
    const rows: [string, string][] = [
      ['Move', moveGlyph(device)],
      ['Look', lookGlyph(device)],
      ['Up', glyphFor(Action.Jump, device, b)],
      ['Down', glyphFor(Action.Crouch, device, b)],
      ['Boost', glyphFor(Action.Dodge, device, b)],
    ];
    if (device === 'kbm') rows.push(['Debug / perf', 'F1 / F3'], ['New seed', 'R']);
    if (device === 'gamepad') rows.push(['Perf overlay', 'Hold View 2 s'], ['New seed', 'Y']);
    this.hintsEl.innerHTML = rows.map(([a, g]) => `<div><b>${g}</b> ${a}</div>`).join('');
    this.hintsEl.dataset.device = device;
  }
}
