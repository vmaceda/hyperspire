/**
 * HYPERSPIRE entry point (Phase 0: foundation test scene).
 *
 * Wires the fixed-step loop, seeded RNG, input layer, renderer, debug panel and
 * performance overlay. The simulation step (`simStep`) touches only plain data.
 */
import './style.css';
import { config } from './core/config';
import { FixedStepLoop, FrameDriver } from './core/loop';
import { dailySeed, normalizeSeed, randomSeed } from './core/seed';
import { Action, emptyFrame, wasPressed, type InputFrame } from './input/actions';
import { defaultBindings, PadButton } from './input/bindings';
import { InputCollector } from './input/collector';
import { GamepadDevice } from './input/devices/gamepad';
import { KeyboardMouseDevice } from './input/devices/keyboardMouse';
import { TouchDevice } from './input/devices/touch';
import { DebugFlyer, makeFlyerState, type FlyerState } from './game/debugFlyer';
import { Renderer } from './render/renderer';
import { buildTestScene } from './render/testScene';
import { BUDGETS, detectPlatform } from './platform/platform';
import { PerfOverlay } from './ui/perfOverlay';
import { DebugPanel } from './ui/debugPanel';
import { Hud } from './ui/hud';

export const GENERATOR_VERSION = 0;

const app = document.getElementById('app')!;
const platform = detectPlatform();

// ---- Seed --------------------------------------------------------------------------
function seedFromUrl(): string {
  const params = new URLSearchParams(location.search);
  if (params.has('daily')) return dailySeed();
  const s = params.get('seed');
  return s ? normalizeSeed(s) || randomSeed() : randomSeed();
}
let seed = seedFromUrl();

function publishSeedInUrl(): void {
  const url = new URL(location.href);
  url.searchParams.delete('daily');
  url.searchParams.set('seed', seed);
  history.replaceState(null, '', url);
}

// ---- Rendering ---------------------------------------------------------------------
const qualityParam = new URLSearchParams(location.search).get('quality');
if (qualityParam === 'low' || qualityParam === 'medium' || qualityParam === 'high') config.render.quality = qualityParam;
const renderer = new Renderer(app, config.render);
const SPAWN: FlyerState = makeFlyerState(0, 6, 60);

function loadSeed(next: string): void {
  seed = next;
  renderer.clearScene();
  buildTestScene(renderer.scene, seed);
  hud.setSeed(seed);
  debugActions.seed = seed;
  publishSeedInUrl();
}

// ---- Input -------------------------------------------------------------------------
const collector = new InputCollector(defaultBindings(), config.input);
const kbm = new KeyboardMouseDevice(collector, renderer.canvas);
const pad = new GamepadDevice(collector);
const touch = new TouchDevice(collector, renderer.canvas, app);

// ---- Simulation --------------------------------------------------------------------
const loop = new FixedStepLoop(config.loop);
const flyer = new DebugFlyer(SPAWN);
const frame: InputFrame = emptyFrame();
let pendingSeedChange = false;

function simStep(dt: number): void {
  collector.sampleTick(dt, frame);
  if (wasPressed(frame, Action.WeaponWheel)) pendingSeedChange = true;
  flyer.step(frame, dt, config.flyer);
}

function resetCamera(): void {
  Object.assign(flyer.cur, SPAWN);
  Object.assign(flyer.prev, SPAWN);
}

// ---- UI ----------------------------------------------------------------------------
const hud = new Hud(app);
const perf = new PerfOverlay(app, BUDGETS[platform.id]);
const debugActions = {
  seed,
  applySeed: () => loadSeed(normalizeSeed(debugActions.seed) || randomSeed()),
  randomSeed: () => loadSeed(randomSeed()),
  dailySeed: () => loadSeed(dailySeed()),
  resetCamera,
};
const panel = new DebugPanel(config, debugActions);

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement) return;
  if (e.code === 'F3') {
    e.preventDefault();
    perf.toggle();
  } else if (e.code === 'F1' || e.code === 'Backquote') {
    e.preventDefault();
    panel.toggle();
  } else if (e.code === 'KeyR' && !e.repeat) {
    loadSeed(randomSeed());
  }
});

// ---- Frame -------------------------------------------------------------------------
const pose: FlyerState = makeFlyerState();
const pending = { yaw: 0, pitch: 0 };
let viewHeld = 0;
let viewToggled = false;
const MAX_PITCH = (89 * Math.PI) / 180;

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
  if (pendingSeedChange) {
    pendingSeedChange = false;
    loadSeed(randomSeed());
  }

  // Interpolate position; add look input not yet consumed by a tick, so aiming has no
  // added latency even when the display runs faster than the simulation.
  flyer.lerp(r.alpha, pose);
  collector.pendingLook(pending);
  pose.yaw = flyer.cur.yaw + pending.yaw;
  pose.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, flyer.cur.pitch + pending.pitch));
  renderer.render(pose);

  const device = collector.lastDevice;
  if (device === 'touch') touch.setVisible(true);
  hud.updateDevice(device, collector.getBindings());
  hud.setPrompt(device === 'kbm' && !kbm.locked && !platform.touchFirst);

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

loadSeed(seed);
driver.start();
if (new URLSearchParams(location.search).has('perf')) perf.toggle(true);

// Debug/test hook: read-only view of live state for the smoke test and console poking.
Object.assign(window, {
  __HYPERSPIRE__: {
    get seed() {
      return seed;
    },
    get tick() {
      return loop.tick;
    },
    get camera() {
      return { ...flyer.cur };
    },
    get device() {
      return collector.lastDevice;
    },
    get stats() {
      return { ...renderer.stats, ...perf.summary() };
    },
    platform,
    loadSeed,
    resetCamera,
    config,
  },
});
