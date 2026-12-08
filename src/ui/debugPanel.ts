/**
 * Live debug panel (F1 or the backquote key). Binds directly to the tunable objects in
 * core/config, so every change takes effect on the next tick.
 */
import GUI from 'lil-gui';
import type { Config } from '../core/config';

export interface DebugActions {
  seed: string;
  applySeed: () => void;
  randomSeed: () => void;
  dailySeed: () => void;
  resetCamera: () => void;
}

export class DebugPanel {
  readonly gui: GUI;

  constructor(cfg: Config, actions: DebugActions) {
    this.gui = new GUI({ title: 'HYPERSPIRE debug (F1)', width: 300 });
    const g = this.gui;

    const seed = g.addFolder('Seed');
    seed.add(actions, 'seed').name('Seed').listen();
    seed.add(actions, 'applySeed').name('Apply seed');
    seed.add(actions, 'randomSeed').name('Random seed (R)');
    seed.add(actions, 'dailySeed').name('Daily Seed');

    const loop = g.addFolder('Loop');
    loop.add(cfg.loop, 'timeScale', 0, 2, 0.05).name('Time scale');
    loop.add(cfg.loop, 'maxSubsteps', 1, 16, 1).name('Max substeps / frame');
    loop.add(cfg.render, 'renderCapFps', { Uncapped: 0, '30 fps': 30, '60 fps': 60, '144 fps': 144 }).name('Render cap');
    loop.close();

    const fly = g.addFolder('Debug camera');
    fly.add(cfg.flyer, 'maxSpeed', 1, 40, 0.5).name('Max speed (m/s)');
    fly.add(cfg.flyer, 'accel', 5, 200, 1).name('Accel (m/s²)');
    fly.add(cfg.flyer, 'friction', 0, 20, 0.5).name('Friction');
    fly.add(cfg.flyer, 'boostMultiplier', 1, 5, 0.1).name('Boost (Dodge held)');
    fly.add(actions, 'resetCamera').name('Reset camera');

    const input = g.addFolder('Input');
    input.add(cfg.input, 'mouseCmPer360', 5, 120, 0.5).name('Mouse cm / 360°');
    input.add(cfg.input, 'mouseDpi', 100, 6400, 50).name('Mouse DPI');
    input.add(cfg.input, 'invertY').name('Invert Y');
    input.add(cfg.input, 'padInnerDeadzone', 0, 0.4, 0.01).name('Stick inner deadzone');
    input.add(cfg.input, 'padOuterDeadzone', 0.6, 1, 0.01).name('Stick outer deadzone');
    input.add(cfg.input, 'padCurve', 1, 3, 0.05).name('Stick response curve');
    input.add(cfg.input, 'padYawRate', 60, 600, 5).name('Stick yaw °/s');
    input.add(cfg.input, 'padPitchRate', 60, 400, 5).name('Stick pitch °/s');
    input.add(cfg.input, 'touchLookDegPerPx', 0.05, 1, 0.01).name('Touch look °/px');
    input.add(cfg.input, 'touchStickRadius', 30, 120, 1).name('Touch stick radius');
    input.close();

    const render = g.addFolder('Render');
    render.add(cfg.render, 'fov', 80, 120, 1).name('FOV (horizontal)');
    render.add(cfg.render, 'quality', ['low', 'medium', 'high']).name('Quality tier');
    render.add(cfg.render, 'renderScale', 0.5, 1, 0.05).name('Render scale');
    render.add(cfg.render, 'bloom').name('Bloom');
    render.add(cfg.render, 'bloomStrength', 0, 3, 0.05).name('Bloom strength');
    render.close();

    // Hidden by default on touch-first devices so it does not cover the controls.
    if (window.matchMedia?.('(pointer: coarse)').matches) this.gui.hide();
  }

  toggle(): void {
    if (this.gui._hidden) this.gui.show();
    else this.gui.hide();
  }
}
