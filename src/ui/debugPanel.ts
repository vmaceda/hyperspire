/**
 * Live debug panel (F1 or the backquote key). Binds directly to the tunable objects,
 * so every change takes effect on the next tick.
 */
import type { RemixTunables } from '../game/remix';
import type { GauntletTunables } from '../game/gauntlet/run';
import { MUTATORS } from '../game/mutators';
import GUI from 'lil-gui';
import type { Config } from '../core/config';
import type { MovementTunables } from '../game/movement/tunables';
import type { GenTunables } from '../world/gen/config';
import type { CombatTunables } from '../game/combat/config';
import type { BotTunables } from '../ai/bot';
import type { MatchTunables } from '../game/match';
import type { AudioTunables } from '../audio/audio';

export interface CombatPanel {
  combat: CombatTunables;
  bots: BotTunables;
  match: MatchTunables;
  audio: AudioTunables;
  /** Rebuild the match (bot count, tier, limits). */
  restart: () => void;
  /** Mutator mask for the next match. */
  mutators: { mask: number };
  /** Live Remix schedule (edited live) and an immediate remix. */
  remix: RemixTunables;
  remixNow: () => void;
  /** Gauntlet Run director, scoring and fairness tunables, and a skip for testing. */
  gauntlet: GauntletTunables;
  skipSegment: () => void;
}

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

  constructor(cfg: Config, mv: MovementTunables, actions: DebugActions, onNoclip: (on: boolean) => void, map?: { actions: MapActions; gen: GenTunables }, cp?: CombatPanel) {
    this.gui = new GUI({ title: 'HYPERSPIRE debug (F1)', width: 320 });
    const g = this.gui;

    if (cp) {
      const c = cp.combat;
      const cf = g.addFolder('Combat');
      cf.add(c, 'selfDamageScale', 0, 1, 0.05).name('Self splash damage');
      cf.add(c, 'armorAbsorb', 0, 1, 0.01).name('Armour absorbs');
      cf.add(c, 'respawnDelay', 0, 5, 0.1).name('Respawn delay (s)');
      cf.add(c, 'spawnProtection', 0, 5, 0.1).name('Spawn protection (s)');
      cf.add(c, 'weaponSwitchTime', 0, 0.6, 0.01).name('Weapon switch (s)');
      cf.add(c, 'hitRadius', 0.3, 0.8, 0.01).name('Hitbox radius (m)');
      const aa = cf.addFolder('Aim assist (controller, touch)');
      aa.add(c.aimAssist, 'enabled');
      aa.add(c.aimAssist, 'slowdown', 0.1, 1, 0.05);
      aa.add(c.aimAssist, 'coneDeg', 1, 15, 0.5).name('cone (deg)');
      aa.add(c.aimAssist, 'pull', 0, 6, 0.1).name('pull (1/s)');
      aa.close();
      const wf = g.addFolder('Weapons');
      const num = (folder: GUI, o: Record<string, unknown>, keys: [string, number, number, number][]): void => {
        for (const [k, a, b, st] of keys) folder.add(o, k, a, b, st);
      };
      const w1 = wf.addFolder('1 Kinetic Gauntlet');
      num(w1, c.gauntlet as unknown as Record<string, unknown>, [['tapDamage', 5, 100, 1], ['chargedDamage', 10, 200, 1], ['chargeTime', 0.1, 2, 0.05], ['refire', 0.1, 1.5, 0.05], ['range', 1, 4, 0.1], ['floorLaunch', 4, 25, 0.5], ['parrySpeedScale', 1, 4, 0.1]]);
      const w2 = wf.addFolder('2 Tally Pistol');
      num(w2, c.tally as unknown as Record<string, unknown>, [['damage', 1, 50, 1], ['refire', 0.05, 1, 0.01], ['speed', 20, 300, 5], ['burstDamage', 1, 50, 1], ['markTime', 0, 10, 0.5]]);
      const w3 = wf.addFolder('3 Doorbreaker');
      num(w3, c.doorbreaker as unknown as Record<string, unknown>, [['pellets', 1, 24, 1], ['pelletDamage', 1, 20, 0.5], ['spreadDeg', 0, 15, 0.5], ['refire', 0.2, 2, 0.05], ['pelletKnockback', 0, 4, 0.1], ['slugDamage', 5, 150, 1], ['jumpHeight', 0, 8, 0.25]]);
      const w4 = wf.addFolder('4 Buzzhound');
      num(w4, c.buzzhound as unknown as Record<string, unknown>, [['damage', 5, 100, 1], ['speed', 10, 80, 1], ['refire', 0.1, 2, 0.05], ['bounces', 0, 10, 1], ['bounceSpeedup', 1, 1.5, 0.01], ['homeRange', 0, 20, 0.5], ['shieldDps', 0, 200, 5]]);
      const w5 = wf.addFolder('5 Arc Lance');
      num(w5, c.arc as unknown as Record<string, unknown>, [['dps', 10, 200, 5], ['range', 5, 60, 1], ['chainCount', 0, 6, 1], ['chainRange', 1, 12, 0.5], ['orbDamage', 5, 150, 1], ['overloadDps', 0, 200, 5], ['overloadRadius', 1, 10, 0.5]]);
      const R = (o: object): Record<string, unknown> => o as unknown as Record<string, unknown>;
      const w6 = wf.addFolder('6 Gravity Knot');
      num(w6, R(c.knot), [['speed', 5, 60, 1], ['fuse', 0.2, 3, 0.05], ['life', 0.5, 8, 0.25], ['radius', 2, 15, 0.5], ['pull', 0, 60, 1], ['coreDps', 0, 150, 5], ['collapseDamage', 0, 100, 1], ['repulseKnock', 0, 40, 1], ['refire', 0.2, 3, 0.05]]);
      const w7 = wf.addFolder('7 Swarm Hive');
      num(w7, R(c.swarm), [['paintTime', 0.05, 1, 0.01], ['maxLocks', 1, 8, 1], ['rocketSpeed', 10, 80, 1], ['rocketTurn', 0, 20, 0.5], ['proxRadius', 0, 3, 0.1], ['rocketDamage', 1, 60, 1], ['splashDamage', 0, 40, 1], ['refire', 0.1, 2, 0.05], ['boost', 0, 25, 0.5]]);
      const w8 = wf.addFolder('8 Chrono Mortar');
      num(w8, R(c.mortar), [['domeRadius', 2, 12, 0.5], ['domeTime', 1, 15, 0.5], ['slowProjectiles', 0.05, 1, 0.05], ['slowFighters', 0.1, 1, 0.05], ['haste', 1, 2, 0.05], ['exitBoost', 1, 5, 0.1], ['refire', 0.3, 3, 0.05]]);
      const w9 = wf.addFolder('9 Prism Rail');
      num(w9, R(c.rail), [['minDamage', 1, 150, 1], ['maxDamage', 10, 200, 1], ['chargeTime', 0, 2, 0.05], ['refire', 0.2, 3, 0.05], ['pierceThickness', 0, 2, 0.05], ['splitBeams', 1, 9, 1], ['splitSpreadDeg', 1, 30, 0.5]]);
      const w10 = wf.addFolder('10 Magnet Harpoon');
      num(w10, R(c.harpoon), [['range', 10, 80, 1], ['yankDamage', 0, 60, 1], ['yankSpeed', 0, 40, 1], ['reelRange', 5, 80, 1], ['reelCooldown', 0, 20, 0.5], ['refire', 0.1, 2, 0.05]]);
      const w11 = wf.addFolder('11 Echo Repeater');
      num(w11, R(c.echo), [['damage', 1, 30, 0.5], ['refire', 0.03, 0.5, 0.01], ['spreadDeg', 0, 6, 0.1], ['replay', 0.5, 4, 0.1], ['cooldown', 0, 20, 0.5], ['ammo', 0, 40, 1]]);
      const w12 = wf.addFolder('12 Drop Cannon');
      // The beat window is the Drop Cannon's feel knob: 80 ms (strict) to 200 ms (generous).
      w12.add(c.drop, 'window', 0.08, 0.2, 0.005).name('beat window (s, +/-)');
      w12.add(c, 'bpm', 140, 174, 1).name('BPM (beat clock)');
      num(w12, R(c.drop), [['damage', 1, 80, 1], ['range', 4, 30, 0.5], ['coneDeg', 5, 60, 1], ['onBeat', 1, 3, 0.05], ['refire', 0.1, 1.5, 0.02], ['chargeBeats', 1, 8, 1], ['chargeMax', 1, 5, 0.1], ['dropDamage', 0, 150, 5]]);
      const w13 = wf.addFolder('Last Light and Overclock');
      num(w13, R(c.lastLight), [['speed', 5, 60, 1], ['life', 2, 15, 0.5], ['radius', 5, 40, 1], ['damage', 50, 500, 10], ['timer', 30, 600, 10]]);
      num(w13, R(c.overclock), [['time', 5, 120, 5], ['vampiric', 0, 1, 0.05], ['freezeTime', 0, 5, 0.1], ['giantScale', 1, 4, 0.1], ['rubberBounces', 0, 8, 1], ['respawn', 5, 120, 5]]);
      const w14 = wf.addFolder('Theme hazards');
      num(w14, R(c.themes), [['prismRadius', 0.3, 2, 0.1], ['strikeEvery', 3, 30, 1], ['strikeWarn', 0.4, 3, 0.1], ['strikeDamage', 0, 120, 5], ['strikeRadius', 1, 8, 0.5], ['conductShare', 0, 1, 0.05], ['conductRange', 2, 30, 1]]);
      for (const f of [w1, w2, w3, w4, w5, w6, w7, w8, w9, w10, w11, w12, w13, w14]) f.close();
      wf.close();
      const df = g.addFolder('Bots');
      df.add(cp.bots, 'count', -1, 11, 1).name('Count (-1 = map; restarts)').onFinishChange(cp.restart);
      df.add(cp.bots, 'tier', 1, 8, 1).name('Skill tier (restarts)').onFinishChange(cp.restart);
      df.add(cp.bots, 'mixedTiers').name('Mixed tiers (restarts)').onFinishChange(cp.restart);
      df.add(cp.bots, 'shootBack').name('Shoot back');
      df.add(cp.bots, 'taunts').name('Taunts');
      df.close();
      const rf = g.addFolder('Live Remix');
      rf.add(cp.remix, 'every', 10, 240, 5).name('Every (s)');
      rf.add(cp.remix, 'warn', 1, 20, 1).name('Warning (s)');
      rf.add(cp.remix, 'moveTime', 0.3, 4, 0.1).name('Move time (s)');
      rf.add(cp, 'remixNow').name('Remix now');
      const gf = g.addFolder('Gauntlet Run');
      gf.close();
      const gt = cp.gauntlet as unknown as Record<string, number>;
      for (const [k, lo, hi, st] of [
        ['maxAlive', 2, 18, 1], ['base', 1, 10, 1], ['perSegment', 0, 4, 0.5], ['waves', 1, 5, 1], ['wavesLate', 1, 6, 1],
        ['nextWaveAt', 0, 6, 1], ['waveTimeout', 5, 60, 1], ['spawnMinDist', 4, 24, 1], ['relocateAfter', 5, 60, 1], ['calmRegen', 0, 40, 1],
        ['parSpeed', 2, 12, 0.5], ['parPerWave', 5, 60, 1], ['parBoss', 20, 200, 5], ['parBonus', 0, 60, 1], ['clearBonus', 0, 2000, 50], ['deathPenalty', 0, 1000, 25],
        ['mineRadius', 1, 8, 0.1], ['mineDamage', 5, 100, 1], ['bossRocketEvery', 1, 20, 0.5], ['bossRocketDamage', 1, 40, 1], ['bossDronesEvery', 4, 60, 1],
      ] as const) gf.add(gt, k, lo, hi, st);
      gf.add(cp, 'skipSegment').name('Skip room');
      rf.close();
      const mf2 = g.addFolder('Match and Hype');
      const m = cp.match;
      mf2.add(m.frenzy, 'fragLimit', 0, 100, 1).name('Frenzy frag limit');
      mf2.add(m.duel, 'fragLimit', 0, 100, 1).name('Duel frag limit');
      mf2.add(m.team, 'fragLimit', 0, 200, 1).name('Team frag limit');
      mf2.add(m.frenzy, 'timeLimit', 0, 1800, 30).name('Frenzy time (s)');
      mf2.add(m.duel, 'timeLimit', 0, 1800, 30).name('Duel time (s)');
      mf2.add(m.team, 'timeLimit', 0, 1800, 30).name('Team time (s)');
      mf2.add(m, 'warmup', 0, 10, 0.5).name('Countdown (s)');
      mf2.add(m.hype, 'enabled').name('Hype and Spectacles');
      mf2.add(m.hype, 'decay', 0, 5, 0.1).name('Hype drain (/s)');
      mf2.add(m.hype, 'frag', 0, 30, 1).name('Hype per frag');
      mf2.add(m.hype, 'air', 0, 30, 1).name('Hype air frag');
      mf2.add(m.hype, 'multi', 0, 30, 1).name('Hype multi-kill');
      mf2.add(m.hype, 'spectacleTime', 5, 60, 1).name('Spectacle (s)');
      mf2.add(m.hype, 'lowGravityScale', 0.1, 1, 0.05).name('Low gravity scale');
      mf2.add(cp, 'restart').name('Restart match');
      mf2.close();
      const mu = g.addFolder('Mutators (restart the match)');
      MUTATORS.forEach((m, i) => {
        const o = { on: (cp.mutators.mask & (1 << i)) !== 0 };
        mu.add(o, 'on')
          .name(m.name)
          .onChange((v: boolean) => {
            cp.mutators.mask = v ? cp.mutators.mask | (1 << i) : cp.mutators.mask & ~(1 << i);
          });
      });
      mu.add(cp, 'restart').name('Restart with these');
      mu.close();
      const af = g.addFolder('Audio');
      af.add(cp.audio, 'master', 0, 1, 0.05);
      af.add(cp.audio, 'sfx', 0, 1, 0.05).name('effects');
      af.add(cp.audio, 'music', 0, 1, 0.05).name('music');
      af.add(cp.audio, 'announcer', 0, 1, 0.05);
      af.add(cp.audio, 'voice').name('Announcer voice');
      af.close();
      cf.close();
    }

    if (map) {
      const mf = g.addFolder('Map generator');
      const a = map.actions;
      mf.add(a, 'regenerate').name('Regenerate this seed');
      mf.add(a, 'newSeed').name('New random seed (G)');
      mf.add(a, 'seedScreen').name('Seed screen (M)');
      mf.add(a, 'exportJson').name('Export map JSON');
      mf.add(a, 'nav').name('Nav graph overlay (F6)').listen().onChange(a.onOverlay);
      mf.add(a, 'heatmap').name('Item heatmap (F7)').listen().onChange(a.onOverlay);
      mf.add(a, 'sightlines').name('Sightline lanes (F8)').listen().onChange(a.onOverlay);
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
    comfort.add(cfg.render, 'screenShake', 0, 1, 0.05).name('Screen shake');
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
