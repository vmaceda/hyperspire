/**
 * Movement sandbox HUD: map name, crosshair (lights up when the harpoon has an anchor),
 * speedometer, movement state, health, ability readiness, device-aware control hints
 * and the "click to play" prompt. DOM writes happen only when a value changes.
 */
import { Action, type DeviceKind } from '../input/actions';
import type { Bindings } from '../input/bindings';
import { glyphFor, lookGlyph, moveGlyph } from '../input/glyphs';

export interface HudStats {
  speed: number;
  state: string;
  health: number;
  dodgeReady: boolean;
  doubleJump: boolean;
  wallDodge: boolean;
  blink: 'ready' | 'out' | 'cooldown';
  harpoonTarget: boolean;
  variant: string;
  replay: string;
}

export class Hud {
  private readonly mapEl: HTMLDivElement;
  private readonly hintsEl: HTMLDivElement;
  private readonly promptEl: HTMLDivElement;
  private readonly crossEl: HTMLDivElement;
  private readonly speedEl: HTMLDivElement;
  private readonly stateEl: HTMLDivElement;
  private readonly healthEl: HTMLDivElement;
  private readonly healthBar: HTMLDivElement;
  private readonly pipsEl: HTMLDivElement;
  private readonly replayEl: HTMLDivElement;
  private device: DeviceKind | null = null;
  private readonly root: HTMLDivElement;
  private combat = false;
  private readonly last: Record<string, string> = {};

  constructor(parent: HTMLElement) {
    const root = document.createElement('div');
    root.className = 'hud';
    root.innerHTML = `
      <div class="hud-brand">HYPERSPIRE <span>Phase 6 platforms and accessibility</span></div>
      <div class="hud-seed"></div>
      <div class="hud-crosshair"></div>
      <div class="hud-hints"></div>
      <div class="hud-prompt">Click to play</div>
      <div class="hud-replay"></div>
      <div class="hud-move">
        <div class="hud-speed"></div>
        <div class="hud-state"></div>
        <div class="hud-pips"></div>
        <div class="hud-health"><div class="bar"></div><span></span></div>
      </div>`;
    parent.appendChild(root);
    this.root = root;
    const q = <T extends HTMLElement>(sel: string): T => root.querySelector(sel) as T;
    this.mapEl = q('.hud-seed');
    this.hintsEl = q('.hud-hints');
    this.promptEl = q('.hud-prompt');
    this.crossEl = q('.hud-crosshair');
    this.speedEl = q('.hud-speed');
    this.stateEl = q('.hud-state');
    this.pipsEl = q('.hud-pips');
    this.healthEl = q('.hud-health span');
    this.healthBar = q('.hud-health .bar');
    this.replayEl = q('.hud-replay');
  }

  /** Combat layout: hides the sandbox crosshair and health (the combat HUD has its own). */
  setCombat(on: boolean): void {
    this.combat = on;
    this.root.classList.toggle('combat', on);
    this.device = null; // rebuild hints
  }

  setMap(name: string): void {
    this.mapEl.textContent = name;
  }

  setPrompt(show: boolean): void {
    this.promptEl.classList.toggle('visible', show);
  }

  private set(key: string, value: string, apply: () => void): void {
    if (this.last[key] === value) return;
    this.last[key] = value;
    apply();
  }

  update(s: HudStats): void {
    const speed = s.speed.toFixed(1);
    this.set('speed', speed, () => (this.speedEl.innerHTML = `${speed}<small> m/s</small>`));
    this.set('state', s.state, () => (this.stateEl.textContent = s.state));
    const hp = String(Math.max(0, Math.ceil(s.health)));
    this.set('hp', hp, () => {
      this.healthEl.textContent = hp;
      this.healthBar.style.width = `${Math.min(100, Number(hp))}%`;
    });
    const pips = `${s.dodgeReady}|${s.doubleJump}|${s.wallDodge}|${s.blink}|${s.variant}`;
    this.set('pips', pips, () => {
      const pip = (on: boolean, label: string): string => `<span class="${on ? 'on' : ''}">${label}</span>`;
      this.pipsEl.innerHTML =
        pip(s.dodgeReady, 'DODGE') +
        pip(s.doubleJump, '2×JUMP') +
        pip(s.wallDodge, 'WALL') +
        pip(s.blink !== 'cooldown', s.blink === 'out' ? 'BLINK ▸' : 'BLINK') +
        `<span class="variant">${s.variant}</span>`;
    });
    this.set('cross', String(s.harpoonTarget), () => this.crossEl.classList.toggle('target', s.harpoonTarget));
    this.set('replay', s.replay, () => {
      this.replayEl.textContent = s.replay;
      this.replayEl.classList.toggle('visible', s.replay !== '');
    });
  }

  updateDevice(device: DeviceKind, b: Bindings): void {
    if (device === this.device) return;
    this.device = device;
    const rows: [string, string][] = [
      ['Move', moveGlyph(device)],
      ['Look', lookGlyph(device)],
      ['Jump / double jump', glyphFor(Action.Jump, device, b)],
      ['Slide / crouch', glyphFor(Action.Crouch, device, b)],
      ['Dodge', device === 'kbm' ? `${glyphFor(Action.Dodge, device, b)} or double-tap` : glyphFor(Action.Dodge, device, b)],
      ['Mantle', 'Forward + jump at a ledge'],
    ];
    if (this.combat) {
      rows.push(
        ['Fire / alt fire', `${glyphFor(Action.Fire, device, b)} / ${glyphFor(Action.AltFire, device, b)}`],
        ['Weapons', device === 'kbm' ? '1-9, 0, -, = or wheel' : device === 'gamepad' ? 'RB next · Y last' : 'WPN or tap a slot'],
        ['Quick punch', glyphFor(Action.Melee, device, b)],
        ['Blink Disc', glyphFor(Action.Blink, device, b)],
        ['Scores', glyphFor(Action.Scores, device, b)],
      );
    } else {
      rows.push(['Harpoon (hold)', glyphFor(Action.Fire, device, b)], ['Blink Disc', glyphFor(Action.Blink, device, b)]);
    }
    if (device === 'kbm') rows.push(['Respawn', 'R'], ['New seed / seed screen', 'G / M'], ['Overlays: nav, heat, sight', 'F6 / F7 / F8'], ['Debug / perf', 'F1 / F3'], ['Noclip', 'N'], ['Hide help', 'H']);
    if (device === 'gamepad') {
      if (!this.combat) rows.push(['Respawn', 'Y']);
      rows.push(['Perf overlay', 'Hold View 2 s']);
    }
    this.hintsEl.innerHTML = rows.map(([a, g]) => `<div><b>${g}</b> ${a}</div>`).join('');
    this.hintsEl.dataset.device = device;
  }

  toggleHints(): void {
    this.hintsEl.classList.toggle('hidden');
  }
}
