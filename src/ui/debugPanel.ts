/**
 * Live debug panel (F1 or the backquote key). Binds directly to the tunable objects,
 * so every change takes effect on the next tick.
 */
import GUI from 'lil-gui';
import type { Config } from '../core/config';
import type { MovementTunables } from '../game/movement/tunables';
import type { GenTunables } from '../world/gen/config';

export interface MapActions {
  regenerate: () => void;
  newSeed: () => void;
  seedScreen: () => void;
  exportJson: () => void;
  nav: boolean;
  heatmap: boolean;
  sightlines: boolean;
  onOverlay: () => void;
}

export interface DebugActions {
  respawn: () => void;
  noclip: boolean;
  record: () => void;
  stopRecord: () => void;
  play: () => void;
  exportReplay: () => void;
  resetMovement: () => void;
}

export class DebugPanel {
  readonly gui: GUI;

  constructor(cfg: Config, mv: MovementTunables, actions: DebugActions, onNoclip: (on: boolean) => void, map?: { actions: MapActions; gen: GenTunables }) {
    this.gui = new GUI({ title: 'HYPERSPIRE debug (F1)', width: 320 });
    const g = this.gui;

    if (map) {
      const mf = g.addFolder('Map generator');
      const a = map.actions;
      mf.add(a, 'regenerate').name('Regenerate this seed');
      mf.add(a, 'newSeed').name('New random seed (G)');
      mf.add(a, 'seedScreen').name('Seed screen (M)');
      mf.add(a, 'exportJson').name('Export map JSON');
      mf.add(a, 'nav').name('Nav graph overlay (7)').listen().onChange(a.onOverlay);
      mf.add(a, 'heatmap').name('Item heatmap (8)').listen().onChange(a.onOverlay);
      mf.add(a, 'sightlines').name('Sightline lanes (9)').listen().onChange(a.onOverlay);
      const gt = mf.addFolder('Generator tunables (apply on regenerate)');
      gt.add(map.gen, 'maxSightline', 30, 120, 1).name('Max sightline (m)');
      gt.add(map.gen, 'spawnFairness', 0.05, 0.5, 0.01).name('Spawn fairness band');
      gt.add(map.gen, 'landmarkVisibility', 0, 1, 0.05).name('Landmark visibility (rooms)');
      gt.add(map.gen, 'minLayers', 1, 5, 1).name('Min height layers');
      gt.add(map.gen, 'forceIterations', 20, 400, 10).name('Layout iterations');
      gt.add(map.gen, 'spaceMargin', 1, 4, 1).name('Room margin (cells)');
      gt.add(map.gen, 'maxAttempts', 1, 48, 1).name('Max attempts');
      gt.close();
    }

    const sandbox = g.addFolder('Sandbox');
    sandbox.add(actions, 'respawn').name('Respawn (R)');
    sandbox.add(actions, 'noclip').name('Noclip fly (N)').listen().onChange(onNoclip);
    sandbox.add(actions, 'record').name('● Record replay');
    sandbox.add(actions, 'stopRecord').name('■ Stop recording');
    sandbox.add(actions, 'play').name('▶ Play last replay');
    sandbox.add(actions, 'exportReplay').name('Export replay JSON');

    const feel = g.addFolder('Feel variants (A/B)');
    feel.add(mv, 'dodgeVariant', ['A', 'B']).name('Dodge (A 14 m/s low, B 12 m/s floaty)');
    feel.add(mv, 'airVariant', ['A', 'B']).name('Air (A strafe gains, B steering)');

    const ground = g.addFolder('Movement: ground and air');
    ground.add(mv, 'runSpeed', 4, 16, 0.1).name('Run speed (m/s)');
    ground.add(mv, 'groundAccel', 10, 200, 1).name('Ground accel (m/s²)');
    ground.add(mv, 'friction', 0, 20, 0.1).name('Friction');
    ground.add(mv, 'stopSpeed', 0, 6, 0.1).name('Stop speed');
    ground.add(mv, 'crouchSpeed', 1, 8, 0.1).name('Crouch speed');
    ground.add(mv, 'airAccelFraction', 0, 1, 0.01).name('Air accel (× ground)');
    ground.add(mv, 'airSpeedCap', 9.5, 20, 0.1).name('Air gain cap (m/s)');
    ground.add(mv, 'gravity', 5, 40, 0.5).name('Gravity (m/s²)');
    ground.close();

    const jump = g.addFolder('Movement: jump');
    jump.add(mv, 'jumpApex', 0.5, 3, 0.05).name('Jump apex (m)');
    jump.add(mv, 'doubleJumpStrength', 0, 1.2, 0.05).name('Double jump strength');
    jump.add(mv, 'coyoteTime', 0, 0.3, 0.01).name('Coyote time (s)');
    jump.add(mv, 'jumpBuffer', 0, 0.3, 0.01).name('Jump buffer (s)');
    jump.close();

    const dodge = g.addFolder('Movement: dodge and slide');
    dodge.add(mv.dodgeA, 'speed', 6, 24, 0.5).name('A burst (m/s)');
    dodge.add(mv.dodgeA, 'hop', 0, 8, 0.25).name('A hop (m/s)');
    dodge.add(mv.dodgeA, 'wallHop', 0, 10, 0.25).name('A wall hop (m/s)');
    dodge.add(mv.dodgeB, 'speed', 6, 24, 0.5).name('B burst (m/s)');
    dodge.add(mv.dodgeB, 'hop', 0, 8, 0.25).name('B hop (m/s)');
    dodge.add(mv.dodgeB, 'wallHop', 0, 10, 0.25).name('B wall hop (m/s)');
    dodge.add(mv, 'dodgeCooldown', 0, 1, 0.01).name('Dodge cooldown (s)');
    dodge.add(mv, 'wallDodgeReach', 0.05, 1, 0.05).name('Wall dodge reach (m)');
    dodge.add(cfg.input, 'doubleTapDodge').name('Double-tap dodge');
    dodge.add(cfg.input, 'doubleTapWindowMs', 100, 400, 10).name('Double-tap window (ms)');
    dodge.add(mv, 'slideMinSpeed', 2, 12, 0.25).name('Slide min speed');
    dodge.add(mv, 'slideMaxFlatTime', 0.2, 3, 0.05).name('Slide max on flat (s)');
    dodge.add(mv, 'slideSteer', 0, 20, 0.5).name('Slide steering');
    dodge.close();

    const climb = g.addFolder('Movement: climb and traversal');
    climb.add(mv, 'mantleMaxHeight', 0.6, 2, 0.05).name('Mantle max (m)');
    climb.add(mv, 'mantleDuration', 0.1, 0.6, 0.01).name('Mantle time (s)');
    climb.add(mv, 'stepHeight', 0.1, 0.6, 0.01).name('Step-up (m)');
    climb.add(mv, 'boostRingImpulse', 0, 15, 0.5).name('Boost ring (m/s)');
    climb.add(mv, 'harpoonPull', 10, 100, 1).name('Harpoon pull (m/s²)');
    climb.add(mv, 'harpoonReel', 0, 20, 0.5).name('Harpoon reel (m/s)');
    climb.add(mv, 'harpoonSlingshot', 1, 1.5, 0.01).name('Slingshot ×');
    climb.add(mv, 'harpoonAnchorConeDeg', 2, 20, 0.5).name('Anchor aim cone (°)');
    climb.add(mv, 'blinkThrowSpeed', 10, 60, 1).name('Blink throw (m/s)');
    climb.add(mv, 'fallDamageMinHeight', 2, 20, 0.5).name('Fall damage above (m)');
    climb.add(actions, 'resetMovement').name('Reset movement to defaults');
    climb.close();

    const comfort = g.addFolder('Camera and comfort');
    comfort.add(cfg.render, 'fov', 80, 120, 1).name('FOV (horizontal)');
    comfort.add(cfg.render, 'reducedMotion').name('Reduced Motion');
    comfort.add(cfg.render, 'fovKickMax', 0, 12, 0.5).name('Speed FOV kick (°)');
    comfort.add(cfg.render, 'landingDip').name('Landing dip');
    comfort.close();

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
    input.add(cfg.input, 'touchSwipeDodge').name('Touch swipe dodge');
    input.close();

    const render = g.addFolder('Render and loop');
    render.add(cfg.render, 'quality', ['low', 'medium', 'high']).name('Quality tier');
    render.add(cfg.render, 'renderScale', 0.5, 1, 0.05).name('Render scale');
    render.add(cfg.render, 'bloom').name('Bloom');
    render.add(cfg.render, 'bloomStrength', 0, 3, 0.05).name('Bloom strength');
    render.add(cfg.render, 'renderCapFps', { Uncapped: 0, '30 fps': 30, '60 fps': 60, '144 fps': 144 }).name('Render cap');
    render.add(cfg.loop, 'timeScale', 0, 2, 0.05).name('Time scale');
    render.close();

    // Hidden by default so it does not cover the HUD; F1 or ?debug opens it.
    if (!new URLSearchParams(location.search).has('debug')) this.gui.hide();
  }

  toggle(): void {
    if (this.gui._hidden) this.gui.show();
    else this.gui.hide();
  }
}
