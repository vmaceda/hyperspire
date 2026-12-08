/**
 * HYPERSPIRE entry point (Phase 2: generated maps).
 *
 * Wires the fixed-step loop, input layer, the movement simulation, the renderer, HUD,
 * debug panel and performance overlay. The map is generated in a Web Worker from the
 * URL's seed (?seed=&mode=&theme=; the Daily Seed by default), or is the hand-built
 * MOVEMENT LAB with ?map=lab. Maps swap in place (G new seed, M seed screen). The
 * simulation (`GameSim`) touches only plain data; everything visual reads from it.
 */
import './style.css';
import { config } from './core/config';
import { FixedStepLoop, FrameDriver } from './core/loop';
import { Action, emptyFrame, wasPressed, type InputFrame } from './input/actions';
import { defaultBindings, PadButton } from './input/bindings';
import { InputCollector } from './input/collector';
import { GamepadDevice } from './input/devices/gamepad';
import { KeyboardMouseDevice } from './input/devices/keyboardMouse';
import { TouchDevice } from './input/devices/touch';
import { makeFlyerState } from './game/debugFlyer';
import { GameSim } from './game/sim';
import { MoveEvent } from './game/movement/player';
import { movementTunables } from './game/movement/tunables';
import { ReplayPlayer, ReplayRecorder, type Replay } from './game/replay';
import { MOVEMENT_LAB } from './world/maps/movementLab';
import { Renderer, type CameraPose } from './render/renderer';
import { LevelView } from './render/levelView';
import { BUDGETS, detectPlatform } from './platform/platform';
import { PerfOverlay } from './ui/perfOverlay';
import { DebugPanel, type DebugActions } from './ui/debugPanel';
import { Hud } from './ui/hud';
import * as THREE from 'three';
import { buildChunks, type MeshChunk } from './render/mapMesh';
import { DebugOverlays, ItemsView } from './render/mapOverlays';
import { generateInWorker } from './world/gen/client';
import { genTunables } from './world/gen/config';
import { LAB_PALETTE, THEMES, type ThemePalette } from './world/gen/themes';
import type { GeneratedMap, ModeId, ThemeId } from './world/gen/types';
import type { LevelDef } from './world/level';
import { dailySeed, normalizeSeed, randomSeed } from './core/seed';
import { mapUrl, rememberSeed, SeedScreen, type MapChoice } from './ui/seedScreen';
import type { MapActions } from './ui/debugPanel';

const app = document.getElementById('app')!;
const platform = detectPlatform();
const params = new URLSearchParams(location.search);

// ---- Rendering ---------------------------------------------------------------------
const qualityParam = params.get('quality');
if (qualityParam === 'low' || qualityParam === 'medium' || qualityParam === 'high') config.render.quality = qualityParam;
const renderer = new Renderer(app, config.render);
renderer.setupEnvironment();

// ---- Simulation --------------------------------------------------------------------
const MOVEMENT_DEFAULTS = structuredClone(movementTunables);
// Replaced on every map load (applyLevel); everything below reads the current ones.
let sim!: GameSim;
let levelView!: LevelView;
let items: ItemsView | null = null;
let overlays: DebugOverlays | null = null;
let currentMap: GeneratedMap | null = null;
let spawnIndex = 0;
let mapReady = false;
const MODES: ModeId[] = ['duel', 'frenzy', 'team', 'gauntlet'];
const THEME_IDS = Object.keys(THEMES) as ThemeId[];
const modeParam = params.get('mode') as ModeId | null;
const themeParam = params.get('theme') as ThemeId | null;
let choice: MapChoice = {
  seed: normalizeSeed(params.get('seed') ?? '') || dailySeed(),
  mode: modeParam && MODES.includes(modeParam) ? modeParam : 'frenzy',
  theme: themeParam && THEME_IDS.includes(themeParam) ? themeParam : undefined,
};

// ---- Input -------------------------------------------------------------------------
const collector = new InputCollector(defaultBindings(), config.input);
const kbm = new KeyboardMouseDevice(collector, renderer.canvas);
const pad = new GamepadDevice(collector);
const touch = new TouchDevice(collector, renderer.canvas, app);

// ---- Replays -----------------------------------------------------------------------
const recorder = new ReplayRecorder();
let lastReplay: Replay | null = null;
/** Player state at the moment the last playback finished (tests compare it to the recording). */
let playbackEnd: ReturnType<GameSim['snapshot']> | null = null;
let playback: ReplayPlayer | null = null;

function startRecording(): void {
  playback = null;
  recorder.begin(sim.level.name, sim.snapshot());
}
function stopRecording(): void {
  const r = recorder.end();
  if (r) lastReplay = r;
}
function playReplay(): void {
  stopRecording();
  if (!lastReplay) return;
  sim.setNoclip(false);
  debugActions.noclip = false;
  Object.assign(sim.player, lastReplay.start);
  Object.assign(sim.prev, lastReplay.start);
  playbackEnd = null;
  playback = new ReplayPlayer(lastReplay);
}
function exportReplay(): void {
  if (!lastReplay) return;
  const blob = new Blob([JSON.stringify(lastReplay)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `hyperspire-replay-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ---- Fixed step --------------------------------------------------------------------
const loop = new FixedStepLoop(config.loop);
const frame: InputFrame = emptyFrame();
const scratch: InputFrame = emptyFrame();
let events = 0;
let landSpeed = 0;
let stepUp = 0;

function respawn(next = false): void {
  playback = null;
  sim.setNoclip(false);
  debugActions.noclip = false;
  // Generated maps: R cycles through the spawn points.
  if (next && currentMap && currentMap.spawns.length) {
    spawnIndex = (spawnIndex + 1) % currentMap.spawns.length;
    const sp = currentMap.spawns[spawnIndex]!;
    sim.level.spawn = { pos: [sp.pos[0], sp.pos[1], sp.pos[2]], yaw: sp.yaw };
  }
  sim.controller.respawn(sim.player);
  Object.assign(sim.prev, sim.player);
}

function simStep(dt: number): void {
  if (playback) {
    collector.sampleTick(dt, scratch); // keep live input drained while watching
    if (!playback.next(frame)) {
      playback = null;
      playbackEnd = sim.snapshot();
      collector.sampleTick(dt, frame);
    }
  } else {
    collector.sampleTick(dt, frame);
  }
  if (recorder.recording) recorder.record(frame);
  if (!playback && wasPressed(frame, Action.WeaponWheel)) respawn();

  sim.step(frame, dt);
  const p = sim.player;
  events |= p.events;
  if (p.events & MoveEvent.Land) landSpeed = Math.max(landSpeed, p.landSpeed);
  if (p.events & MoveEvent.StepUp) stepUp += p.stepUp;
}

// ---- UI ----------------------------------------------------------------------------
const hud = new Hud(app);
const perf = new PerfOverlay(app, BUDGETS[platform.id]);
const debugActions: DebugActions = {
  respawn: () => respawn(),
  noclip: false,
  record: startRecording,
  stopRecord: stopRecording,
  play: playReplay,
  exportReplay,
  resetMovement: () => {
    Object.assign(movementTunables, structuredClone(MOVEMENT_DEFAULTS));
    panel.gui.controllersRecursive().forEach((c) => c.updateDisplay());
  },
};
const mapActions: MapActions = {
  regenerate: () => void loadMap(choice),
  newSeed: () => void loadMap({ ...choice, seed: randomSeed() }),
  seedScreen: () => seedScreen.toggle(),
  exportJson,
  nav: false,
  heatmap: false,
  sightlines: false,
  onOverlay: () => overlays?.set(mapActions),
};
const panel = new DebugPanel(config, movementTunables, debugActions, (on) => sim.setNoclip(on), { actions: mapActions, gen: genTunables });
const seedScreen = new SeedScreen(app, () => choice, (c) => {
  seedScreen.toggle(false);
  void loadMap(c);
});

function exportJson(): void {
  if (!currentMap) return;
  const blob = new Blob([JSON.stringify(currentMap)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `hyperspire-${currentMap.seed}-${currentMap.blueprint.mode}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ---- Map loading -------------------------------------------------------------------
const loading = document.createElement('div');
loading.className = 'loading';
app.appendChild(loading);

function applyLevel(level: LevelDef, chunks: MeshChunk[], palette: ThemePalette, map: GeneratedMap | null, label: string): void {
  if (levelView) {
    renderer.scene.remove(levelView.root);
    levelView.dispose();
  }
  if (items) renderer.scene.remove(items.root);
  if (overlays) renderer.scene.remove(overlays.root);
  playback = null;
  sim = new GameSim(level, movementTunables, config.flyer);
  debugActions.noclip = false;
  levelView = new LevelView(level, chunks, movementTunables.gravity, palette);
  renderer.scene.add(levelView.root);
  items = map ? new ItemsView(map) : null;
  overlays = map ? new DebugOverlays(map) : null;
  if (items) renderer.scene.add(items.root);
  if (overlays) {
    renderer.scene.add(overlays.root);
    overlays.set(mapActions);
  }
  renderer.scene.background = new THREE.Color(palette.sky);
  if (renderer.scene.fog instanceof THREE.FogExp2) renderer.scene.fog.color.setHex(palette.fog);
  currentMap = map;
  spawnIndex = 0;
  hud.setMap(label);
}

let loadSeq = 0;
async function loadMap(c: MapChoice, push = true): Promise<void> {
  const seq = ++loadSeq;
  choice = c;
  mapReady = false;
  loading.style.display = 'flex';
  loading.innerHTML = `GENERATING<small>${c.seed} · ${c.mode.toUpperCase()}</small>`;
  if (push) history.replaceState(null, '', mapUrl(c));
  try {
    const r = await generateInWorker(c.seed, c.mode, c.theme, structuredClone(genTunables));
    if (seq !== loadSeq) return;
    const m = r.map;
    const theme = THEMES[m.blueprint.theme];
    applyLevel(m.level, r.chunks, theme, m, `${m.seed} · ${m.blueprint.mode.toUpperCase()} · ${theme.name}`);
    m.stats.totalMs = r.genMs;
    genTimes = { genMs: r.genMs, meshMs: r.meshMs };
    rememberSeed(m.seed);
    loading.style.display = 'none';
    mapReady = true;
  } catch (e) {
    if (seq !== loadSeq) return;
    loading.innerHTML = `GENERATION FAILED<small>${e instanceof Error ? e.message : String(e)} · loading MOVEMENT LAB</small>`;
    loadLab();
    setTimeout(() => (loading.style.display = 'none'), 2500);
  }
}
let genTimes = { genMs: 0, meshMs: 0 };

function loadLab(): void {
  applyLevel(MOVEMENT_LAB, buildChunks(MOVEMENT_LAB), LAB_PALETTE, null, 'MAP MOVEMENT LAB');
  mapReady = true;
}

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement) return;
  if (e.code === 'F3') {
    e.preventDefault();
    perf.toggle();
  } else if (e.code === 'F1' || e.code === 'Backquote') {
    e.preventDefault();
    panel.toggle();
  } else if (e.repeat) {
    return;
  } else if (seedScreen.open) {
    return;
  } else if (e.code === 'KeyR') {
    respawn(true);
  } else if (e.code === 'KeyG') {
    void loadMap({ ...choice, seed: randomSeed() });
  } else if (e.code === 'KeyM') {
    e.preventDefault();
    seedScreen.toggle();
  } else if (e.code === 'Digit7' || e.code === 'Digit8' || e.code === 'Digit9') {
    const k = e.code === 'Digit7' ? 'nav' : e.code === 'Digit8' ? 'heatmap' : 'sightlines';
    mapActions[k] = !mapActions[k];
    overlays?.set(mapActions);
  } else if (e.code === 'KeyN') {
    debugActions.noclip = !debugActions.noclip;
    sim.setNoclip(debugActions.noclip);
  } else if (e.code === 'KeyH') {
    hud.toggleHints();
  }
});

// ---- Camera feel (render-only; never feeds back into the simulation) ---------------
const pose: CameraPose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fovKick: 0 };
const flyPose = makeFlyerState();
const pending = { yaw: 0, pitch: 0 };
const eyePos = new THREE.Vector3();
const MAX_PITCH = (89 * Math.PI) / 180;
let eyeHeight = movementTunables.eyeStand;
let stepOffset = 0;
let dip = 0;
let dipVel = 0;
let fovKick = 0;
let viewHeld = 0;
let viewToggled = false;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function movementState(): string {
  const p = sim.player;
  if (sim.noclip) return 'NOCLIP';
  if (p.mantling) return 'MANTLE';
  if (p.harpoon) return 'HARPOON';
  if (p.sliding) return 'SLIDE';
  if (!p.grounded) return 'AIR';
  if (p.crouched) return 'CROUCH';
  return 'GROUND';
}

const driver = new FrameDriver((frameDt, now) => {
  pad.poll();

  // Hold View for 2 s toggles the performance overlay (controller-only players).
  if (collector.padButtons & (1 << PadButton.View)) {
    viewHeld += frameDt;
    if (viewHeld >= config.input.viewHoldForOverlay && !viewToggled) {
      perf.toggle();
      viewToggled = true;
    }
  } else {
    viewHeld = 0;
    viewToggled = false;
  }

  driver.renderCapFps = config.render.renderCapFps;
  const r = loop.advance(frameDt, simStep);
  const p = sim.player;
  const a = r.alpha;
  const t = movementTunables;
  const rc = config.render;
  const motion = !rc.reducedMotion;

  // Camera effects, framerate-independent exponential smoothing.
  const eyeTarget = p.crouched || p.sliding ? t.eyeCrouch : t.eyeStand;
  eyeHeight = lerp(eyeHeight, eyeTarget, 1 - Math.exp(-18 * frameDt));
  if (stepUp) {
    stepOffset -= stepUp;
    stepUp = 0;
  }
  stepOffset *= Math.exp(-14 * frameDt);
  if (landSpeed > 0 && motion && rc.landingDip) dipVel -= Math.min(landSpeed, 22) * 0.025;
  landSpeed = 0;
  // Critically damped spring back to zero.
  const k = 160;
  dipVel += (-k * dip - 2 * Math.sqrt(k) * dipVel) * frameDt;
  dip = Math.max(-0.35, dip + dipVel * frameDt);
  if (!motion || !rc.landingDip) dip = dipVel = 0;
  const hSpeed = Math.hypot(p.vx, p.vz);
  const kickTarget = motion ? Math.min(1, Math.max(0, (hSpeed - 9.5) / (rc.fovKickFullSpeed - 9.5))) * rc.fovKickMax : 0;
  fovKick = lerp(fovKick, kickTarget, 1 - Math.exp(-6 * frameDt));
  events = 0;

  // Interpolated pose plus look input not yet consumed by a tick (no added latency).
  collector.pendingLook(pending);
  if (sim.noclip) {
    sim.flyer.lerp(a, flyPose);
    Object.assign(pose, { x: flyPose.x, y: flyPose.y, z: flyPose.z });
    pose.yaw = sim.flyer.cur.yaw + pending.yaw;
    pose.pitch = sim.flyer.cur.pitch + pending.pitch;
    pose.fovKick = 0;
  } else {
    const q = sim.prev;
    pose.x = lerp(q.x, p.x, a);
    pose.y = lerp(q.y, p.y, a) + eyeHeight + stepOffset + dip;
    pose.z = lerp(q.z, p.z, a);
    pose.yaw = p.yaw + (playback ? 0 : pending.yaw);
    pose.pitch = p.pitch + (playback ? 0 : pending.pitch);
    pose.fovKick = fovKick;
  }
  pose.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pose.pitch));
  eyePos.set(pose.x, pose.y, pose.z);
  const anchor = sim.noclip ? -1 : sim.controller.harpoonTarget(p);
  levelView.update(p, eyePos, now / 1000, anchor);
  items?.update(now / 1000);
  renderer.render(pose);

  const device = collector.lastDevice;
  if (device === 'touch') touch.setVisible(true);
  hud.updateDevice(device, collector.getBindings());
  hud.setPrompt(device === 'kbm' && !kbm.locked && !platform.touchFirst);
  hud.update({
    speed: hSpeed,
    state: movementState(),
    health: p.health,
    dodgeReady: p.dodgeCooldownT <= 0,
    doubleJump: !p.doubleJumpUsed,
    wallDodge: !p.wallDodgeUsed,
    blink: p.blink !== 0 ? 'out' : p.blinkCooldownT > 0 ? 'cooldown' : 'ready',
    harpoonTarget: anchor >= 0,
    variant: `dodge ${t.dodgeVariant} · air ${t.airVariant}`,
    replay: playback
      ? `▶ REPLAY ${Math.round(playback.progress * 100)}%`
      : recorder.recording
        ? `● REC ${(recorder.length / config.loop.stepHz).toFixed(1)} s`
        : '',
  });

  const st = renderer.stats;
  perf.record(
    {
      frameMs: frameDt * 1000,
      simSteps: r.steps,
      calls: st.calls,
      triangles: st.triangles,
      geometries: st.geometries,
      textures: st.textures,
      width: st.width,
      height: st.height,
      device,
    },
    now,
  );
});

if (params.get('map') === 'lab') loadLab();
else await loadMap(choice);
loading.style.display = mapReady && currentMap ? 'none' : loading.style.display;
driver.start();
if (params.has('perf')) perf.toggle(true);

// Debug/test hook: live state for the smoke test and console poking.
Object.assign(window, {
  __HYPERSPIRE__: {
    get tick() {
      return loop.tick;
    },
    get player() {
      return sim.snapshot();
    },
    get camera() {
      return { ...pose };
    },
    get device() {
      return collector.lastDevice;
    },
    get stats() {
      return { ...renderer.stats, ...perf.summary() };
    },
    platform,
    config,
    tunables: movementTunables,
    respawn: () => respawn(),
    get sim() {
      return sim;
    },
    get ready() {
      return mapReady;
    },
    get map() {
      const m = currentMap;
      if (!m) return null;
      return { seed: m.seed, mode: m.blueprint.mode, theme: m.blueprint.theme, hash: m.hash, attempt: m.attempt, stats: m.stats, items: m.items.length, spawns: m.spawns.length, ...genTimes };
    },
    loadMap: (c: MapChoice) => loadMap(c),
    startRecording,
    stopRecording,
    playReplay,
    get lastReplay() {
      return lastReplay;
    },
    get playbackEnd() {
      return playbackEnd;
    },
  },
});
