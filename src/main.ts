/**
 * HYPERSPIRE entry point (Phase 3: combat core).
 *
 * Wires the fixed-step loop, input layer, the simulation (movement, combat, bots and
 * match flow), the renderer, combat visuals, audio, announcer, HUD, debug panel and
 * performance overlay. The map is generated in a Web Worker from the URL's seed
 * (?seed=&mode=&theme=; the Daily Seed by default), or is the hand-built MOVEMENT LAB
 * with ?map=lab (movement sandbox, no combat). Maps swap in place (G new seed, M seed
 * screen). The simulation (`GameSim`) touches only plain data; everything visual and
 * audible reads from it and from its per-tick combat events.
 */
import { Music } from './audio/music';
import { remixRunTunables } from './game/remix';
import { gauntletTunables } from './game/gauntlet/run';
import { GauntletView } from './render/gauntletView';
import { ObjectiveView } from './render/objectiveView';
import { GauntletHud } from './ui/gauntletHud';
import { Leaderboard } from './game/gauntlet/leaderboard';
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
import { loadLighting } from './render/blenderAssets';
import { LevelView } from './render/levelView';
import { BUDGETS, detectPlatform } from './platform/platform';
import { PerfOverlay } from './ui/perfOverlay';
import { DebugPanel, type DebugActions } from './ui/debugPanel';
import { Hud } from './ui/hud';
import * as THREE from 'three';
import { buildChunks, type MeshChunk } from './render/mapMesh';
import { DebugOverlays, ItemsView } from './render/mapOverlays';
import { ThemeView } from './render/themeView';
import { generateInWorker } from './world/gen/client';
import { genTunables } from './world/gen/config';
import { LAB_PALETTE, THEMES, type ThemePalette } from './world/gen/themes';
import { isTeamMode, MODES, type GeneratedMap, type ModeId, type ThemeId } from './world/gen/types';
import type { LevelDef } from './world/level';
import { dailySeed, normalizeSeed, randomSeed } from './core/seed';
import { mapUrl, rememberSeed, SeedScreen, type MapChoice } from './ui/seedScreen';
import type { MapActions } from './ui/debugPanel';
import { combatTunables, PowerupId, WeaponId } from './game/combat/config';
import { has, MUTATORS, MutatorId, parseMutators } from './game/mutators';
import { botTunables } from './ai/bot';
import { matchTunables, MatchPhase } from './game/match';
import { CombatEventType as E, EventFlag, ItemCode, type CombatEvent } from './game/combat/types';
import type { CombatSystem } from './game/combat/combat';
import { CombatView } from './render/combatView';
import { ViewModel } from './render/viewModel';
import { CombatHud, TEAM_NAMES, type SeatInfo } from './ui/combatHud';
import { AudioEngine, audioTunables, type LoopHandle } from './audio/audio';
import { Announcer, FOREMAN_POWERUPS } from './audio/announcer';
import { navFromData } from './render/mapOverlays';
import { bit } from './input/actions';
import { WEAPON_INFO } from './game/combat/config';
import { openKV } from './platform/storage';
import { ProfileStore, sanitizeProfile } from './platform/profile';
import { Achievements } from './platform/achievements';
import { applySettings, type Settings } from './core/settings';
import type { QualityTier } from './core/config';
import { MenuSystem } from './ui/menu/menu';
import { GameMenus, type MatchSetup } from './ui/menu/screens';
import { PALETTES } from './ui/palettes';
import { viewOptions } from './render/combatView';
import { GyroAim } from './input/devices/gyro';
import { TouchEditor } from './ui/touchEditor';
import { defaultTouchLayout } from './input/touchLayout';
import { DynamicResolution, ThermalMonitor, pickTier, stepDown } from './render/scaler';
import { enterFullscreen, fullscreenAvailable, initPwa, installAvailable, installHint, promptInstall, setWakeLock, toggleFullscreen } from './platform/pwa';
import { nativeBridge } from './platform/native';
import { Progress } from './game/progress';
import { seedStore } from './ui/seedScreen';
import { NetClient, netTunables } from './net/client';
import { connectWs, normalizeServerUrl } from './net/wsLink';
import type { MatchStart, RosterSeat } from './net/protocol';
import { OnlineMenus } from './ui/menu/onlineScreens';
import { GENERATOR_VERSION } from './world/gen/config';
import { copyFrame } from './input/actions';
import { MODE_NAMES } from './world/gen/types';

const app = document.getElementById('app')!;
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const platform = detectPlatform();
const params = new URLSearchParams(location.search);
/** Boot clock for the Quick Play timing (ms since navigation start). */
const bootT0 = performance.now();

// ---- Profile (IndexedDB): settings, bindings, stats, seeds, boards, achievements -----
const profileStore = await ProfileStore.load(await openKV());
const prof = (): typeof profileStore.profile => profileStore.profile;
const settings = (): Settings => profileStore.profile.settings;
if (profileStore.isNew) {
  // First run: sensible per-device defaults.
  if (platform.id === 'xbox-edge') prof().settings.tvSafeZone = true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) prof().settings.reducedMotion = true;
  if (platform.id === 'xbox-edge' || platform.id === 'steam-deck') prof().settings.uiScale = 1.1;
}
seedStore.recent = () => prof().recentSeeds;
seedStore.remember = (seed) => {
  profileStore.rememberSeed(seed);
  progress.seedsPlayed(prof().stats.seedsPlayed.length);
};
const native = nativeBridge();
const achievements = new Achievements(prof().achievements, () => {
  profileStore.touch();
  toastAchievements();
});
const progress = new Progress(prof().stats, achievements);

// ---- Rendering ---------------------------------------------------------------------
const qualityParam = params.get('quality');
const qualityOverride: QualityTier | null = qualityParam === 'low' || qualityParam === 'medium' || qualityParam === 'high' ? qualityParam : null;
if (qualityOverride) config.render.quality = qualityOverride;
let renderer!: Renderer;
try {
  renderer = new Renderer(app, config.render);
} catch {
  const err = document.createElement('div');
  err.className = 'loading';
  err.style.display = 'flex';
  err.innerHTML = 'WEBGL2 REQUIRED<small>HYPERSPIRE needs WebGL2 and hardware acceleration enabled in your browser.</small>';
  app.appendChild(err);
  throw new Error('WebGL2 unavailable');
}
renderer.setupEnvironment();

// ---- Simulation --------------------------------------------------------------------
const MOVEMENT_DEFAULTS = structuredClone(movementTunables);
// Replaced on every map load (applyLevel); everything below reads the current ones.
let sim!: GameSim;
/** Online play (Phase 7): the server connection, if any. */
let net: NetClient | null = null;
/** Roster of the online match being built (applyLevel makes a mirror sim from it). */
let onlineRoster: RosterSeat[] | null = null;
/** In an online match: the sim follows the server and never pauses. */
const netOn = (): boolean => net !== null && net.state === 'playing';
/** Generator settings as shipped: online maps must match the server's exactly. */
const GEN_DEFAULTS = structuredClone(genTunables);
const NO_INPUT: InputFrame = emptyFrame();
let levelView!: LevelView;
let themeView: ThemeView | null = null;
let gauntletView: GauntletView | null = null;
let objectiveView: ObjectiveView | null = null;
/** Daily Seed board (local) and whether the current run has been recorded. */
const leaderboard = new Leaderboard(profileStore.boardStorage());
let runRecorded = false;
/** Arena assembly intro: seconds played (INTRO_TIME = done). Skippable with any key or click. */
const INTRO_TIME = 3;
let introT = INTRO_TIME;
const skipIntro = (): void => {
  if (introT < INTRO_TIME) {
    introT = INTRO_TIME;
    levelView.intro(1);
  }
};
window.addEventListener('pointerdown', skipIntro);
let items: ItemsView | null = null;
let overlays: DebugOverlays | null = null;
let currentMap: GeneratedMap | null = null;
let combatView: CombatView | null = null;
const viewModel = new ViewModel();
renderer.scene.add(renderer.camera);
renderer.camera.add(viewModel.root);
const audio = new AudioEngine(audioTunables, !platform.touchFirst);
const music = new Music(audio);
/** Counters for the smoke test and the perf report. */
const combatStats = { shots: 0, hits: 0, frags: 0, deaths: 0, pickups: 0, events: 0 };
let hitstopT = 0;
let shake = 0;
let spawnIndex = 0;
let mapReady = false;
const THEME_IDS = Object.keys(THEMES) as ThemeId[];
const modeParam = params.get('mode') as ModeId | null;
// ?bots=N&tier=T override the bot count and skill tier (also in the debug panel).
if (params.has('bots')) botTunables.count = Math.max(0, Math.min(11, Number(params.get('bots')) || 0));
/** Mutators for the next match: `?mut=lowgrav,turbo` or the debug panel. */
const mutatorChoice = { mask: parseMutators(params.get('mut')) };
if (params.has('tier')) botTunables.tier = Math.max(1, Math.min(8, Number(params.get('tier')) || 4));
const themeParam = params.get('theme') as ThemeId | null;
let choice: MapChoice = {
  seed: normalizeSeed(params.get('seed') ?? '') || dailySeed(),
  mode: modeParam && MODES.includes(modeParam) ? modeParam : 'frenzy',
  theme: themeParam && THEME_IDS.includes(themeParam) ? themeParam : undefined,
};

// ---- Input -------------------------------------------------------------------------
const collector = new InputCollector(prof().bindings ?? defaultBindings(), config.input);
const kbm = new KeyboardMouseDevice(collector, renderer.canvas);
const pad = new GamepadDevice(collector);
const touch = new TouchDevice(collector, renderer.canvas, app);
if (prof().touchLayout) touch.setLayout(prof().touchLayout!);
const gyro = new GyroAim(collector);
const touchCapable = platform.touchFirst || navigator.maxTouchPoints > 0;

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
  if (sim.combat) {
    // Debug respawn (R): back to a spawn point with a fresh loadout, not scored.
    const me = sim.combat.fighters[0]!;
    sim.combat.respawn(me);
    return;
  }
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
  if (net && netOn()) {
    // Online: the client predicts me and draws everyone else from snapshots (src/net/client.ts).
    // Behind a menu the match keeps running and I send no input.
    collector.sampleTick(dt, frame);
    if (menus.open || touchEditor.open) {
      const d = frame.device;
      copyFrame(NO_INPUT, frame);
      frame.device = d;
    }
    net.tick(frame, dt);
    processEvents();
    const p = sim.player;
    events |= p.events;
    if (p.events & MoveEvent.Land) landSpeed = Math.max(landSpeed, p.landSpeed);
    if (p.events & MoveEvent.StepUp) stepUp += p.stepUp;
    return;
  }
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
  if (!playback && !sim.combat && wasPressed(frame, Action.WeaponWheel)) respawn();

  sim.step(frame, dt);
  processEvents();
  const p = sim.player;
  events |= p.events;
  if (p.events & MoveEvent.Land) landSpeed = Math.max(landSpeed, p.landSpeed);
  if (p.events & MoveEvent.StepUp) stepUp += p.stepUp;
}

// ---- UI ----------------------------------------------------------------------------
const hud = new Hud(app);
const combatHud = new CombatHud(app, (slot) => collector.selectWeapon(slot));
const gauntletHud = new GauntletHud(app);
const announcer = new Announcer(audio, (c) => combatHud.banner(c));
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
const panel = new DebugPanel(config, movementTunables, debugActions, (on) => sim.setNoclip(on), { actions: mapActions, gen: genTunables }, {
  combat: combatTunables,
  bots: botTunables,
  match: matchTunables,
  audio: audioTunables,
  restart: () => lastApply && applyLevel(...lastApply),
  mutators: mutatorChoice,
  remix: remixRunTunables,
  remixNow: () => sim.remix?.soon(),
  gauntlet: gauntletTunables,
  skipSegment: () => sim.gauntlet?.skipSegment(),
});
const seedScreen = new SeedScreen(app, () => choice, (c) => {
  seedScreen.toggle(false);
  void loadMap(c);
});

// ---- Settings -> live tunables, CSS and views ---------------------------------------
/** Lowest tier the thermal monitor has stepped down to this session (null = none). */
let thermalTier: QualityTier | null = null;
const TIER_RANK: Record<QualityTier, number> = { low: 0, medium: 1, high: 2 };

function resolveQuality(): QualityTier {
  if (qualityOverride) return qualityOverride;
  const s = settings();
  let q: QualityTier = s.quality !== 'auto' ? s.quality : (prof().benchmark?.tier ?? (platform.id === 'mobile' ? 'medium' : 'high'));
  if (s.quality === 'auto' && thermalTier && TIER_RANK[thermalTier] < TIER_RANK[q]) q = thermalTier;
  return q;
}

function updateUiScale(): void {
  // One UI from phone to TV: scale with the viewport, times the player's UI scale.
  const k = Math.min(innerWidth / 1280, innerHeight / 720);
  const ui = Math.min(2.4, Math.max(0.72, k)) * settings().uiScale;
  document.documentElement.style.setProperty('--ui', ui.toFixed(3));
}
window.addEventListener('resize', updateUiScale);

function applyAll(): void {
  const s = settings();
  applySettings(s, { input: config.input, render: config.render, drop: combatTunables.drop, audio: audioTunables }, resolveQuality());
  // Hold or toggle: crouch, alt fire, scoreboard.
  collector.toggleMask = (s.crouchMode === 'toggle' ? bit(Action.Crouch) : 0) | (s.altFireMode === 'toggle' ? bit(Action.AltFire) : 0) | (s.scoresMode === 'toggle' ? bit(Action.Scores) : 0);
  const root = document.documentElement;
  root.classList.toggle('tv-safe', s.tvSafeZone);
  root.style.setProperty('--sub', String(s.subtitleSize));
  const pal = PALETTES[s.colorBlind];
  for (const [k, v] of Object.entries(pal.css)) root.style.setProperty(k, v);
  viewOptions.team = pal.team;
  root.style.setProperty('--c-team0', `#${pal.team[0].toString(16).padStart(6, '0')}`);
  root.style.setProperty('--c-team1', `#${pal.team[1].toString(16).padStart(6, '0')}`);
  TEAM_NAMES[0] = pal.teamNames[0];
  TEAM_NAMES[1] = pal.teamNames[1];
  viewOptions.enemyGlow = pal.enemyGlow;
  viewOptions.visors = pal.visors;
  viewOptions.outline = s.highContrastOutline;
  viewOptions.outlineColor = pal.outline;
  combatHud.crosshair = s.crosshair;
  combatHud.root.classList.toggle('no-subs', !s.subtitles);
  touch.haptics = s.haptics;
  gyro.speed = s.gyroSpeed;
  dynRes.enabled = s.dynamicResolution && !qualityOverride;
  if (!s.gyroAim) gyro.disable();
  updateUiScale();
  panel?.gui.controllersRecursive().forEach((c) => c.updateDisplay());
}

function settingChanged(key: string): void {
  if (key === 'gyroAim' && settings().gyroAim) {
    // Called inside the tap that flipped the toggle: iOS permission needs that gesture.
    void gyro.enable().then((ok) => {
      if (!ok) {
        settings().gyroAim = false;
        toast('Gyro aim', gyro.status === 'denied' ? 'Motion access was refused.' : 'This device has no gyroscope.');
        menus.refreshValues();
      }
    });
  }
  if (key === 'quality') thermalTier = null;
  applyAll();
  if (key.startsWith('crosshair')) gameMenus.refreshPreview();
  profileStore.touch();
}

function bindingsChanged(): void {
  const b = collector.getBindings();
  collector.setBindings(b); // recompile the lookup tables
  prof().bindings = b;
  profileStore.touch();
}

// ---- Toasts ------------------------------------------------------------------------
const toasts = document.createElement('div');
toasts.className = 'toasts';
document.body.appendChild(toasts);
function toast(title: string, text: string): void {
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = '<small></small><span></span>';
  t.querySelector('small')!.textContent = title;
  t.querySelector('span')!.textContent = text;
  toasts.appendChild(t);
  setTimeout(() => t.remove(), 4200);
}
function toastAchievements(): void {
  while (achievements.fresh.length) {
    const a = achievements.fresh.shift()!;
    toast('ACHIEVEMENT', `${a.name}: ${a.desc}`);
    audio.play('powerup', 0.6);
  }
}

// ---- Menus -------------------------------------------------------------------------
const menus = new MenuSystem(document.body, {
  settings,
  settingChanged,
  showSetting: () => true,
  device: () => collector.lastDevice,
  sound: (k) => audio.play(k === 'accept' ? 'switch' : k === 'back' ? 'dry' : 'lock', 0.35, k === 'move' ? 1.6 : 1),
});
const touchEditor = new TouchEditor(document.body);
/** Seed of an arena generated behind the main menu and not yet played (Quick Play takes it). */
let quickReady: string | null = null;
/** Seconds from boot to the first live match (Quick Play budget: under 10 s). */
let firstLiveAt = -1;
let suppressUnlockPause = false;

const paused = (): boolean => (menus.open || touchEditor.open) && !netOn();

function setupFromChoice(): MatchSetup {
  return { seed: choice.seed, mode: choice.mode, theme: choice.theme, bots: botTunables.count, tier: botTunables.tier };
}

/** Leave every menu and play (called from a menu action: a user gesture). */
function playNow(): void {
  menus.close();
  if (platform.touchFirst || collector.lastDevice === 'touch') void enterFullscreen(true);
}

function quickPlay(): void {
  if (quickReady && currentMap?.seed === quickReady) {
    quickReady = null;
    playNow();
    return;
  }
  quickReady = null;
  botTunables.count = -1;
  void loadMap({ seed: randomSeed(), mode: 'frenzy' });
  playNow();
}

function startMatch(m: MatchSetup): void {
  quickReady = null;
  botTunables.count = m.bots;
  botTunables.tier = m.tier;
  void loadMap({ seed: m.seed, mode: m.mode, theme: m.theme });
  playNow();
}

function openPause(): void {
  if (menus.open || touchEditor.open || !mapReady) return;
  suppressUnlockPause = true;
  if (document.pointerLockElement) document.exitPointerLock();
  menus.show(gameMenus.pause());
}

function openMain(): void {
  suppressUnlockPause = true;
  if (document.pointerLockElement) document.exitPointerLock();
  menus.show(gameMenus.main());
}

menus.onClose = () => {
  // Resume: forget anything pressed in the menu and restart the fixed-step clock.
  collector.releaseAll();
  collector.sampleTick(0, scratch);
  loop.reset();
  suppressUnlockPause = false;
  if (collector.lastDevice === 'kbm' && !platform.touchFirst && sim?.combat) void kbm.requestLock();
};

async function shareSeed(): Promise<string> {
  const url = new URL(mapUrl(choice), location.href).toString();
  const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
  try {
    if (nav.share && platform.touchFirst) {
      await nav.share({ title: 'HYPERSPIRE', text: `Play ${choice.seed} (${choice.mode})`, url });
      return 'Shared.';
    }
    await navigator.clipboard.writeText(url);
    return 'Link copied.';
  } catch {
    return url;
  }
}

const gameMenus = new GameMenus(menus, {
  profile: profileStore,
  device: () => collector.lastDevice,
  touchCapable,
  platformLabel: BUDGETS[platform.id].label,
  getBindings: () => collector.getBindings(),
  bindingsChanged,
  settingChanged,
  quickPlay,
  start: startMatch,
  current: setupFromChoice,
  resume: () => menus.close(),
  restart: () => {
    menus.close();
    rematch();
  },
  quitToMenu: () => {
    if (net && net.state !== 'menu' && net.state !== 'offline') net.leave();
    onlineMatch = false;
    openMain();
  },
  share: shareSeed,
  playOnline: () => {
    menus.push(onlineMenus.online());
    void netConnect();
  },
  online: () => netOn(),
  editTouchLayout: () => {
    menus.root.style.display = 'none';
    touch.setVisible(true);
    touchEditor.edit(prof().touchLayout ?? defaultTouchLayout(), (l) => {
      menus.root.style.display = '';
      if (l) {
        prof().touchLayout = l;
        touch.setLayout(l);
        profileStore.touch();
      }
    });
  },
  rerunBenchmark: () => {
    prof().benchmark = null;
    startBenchmark();
    menus.refreshValues();
  },
  videoStatus: () => `${config.render.quality.toUpperCase()} · ${Math.round(config.render.renderScale * 100)}% res${bench ? ' · benchmarking…' : ''}`,
  install: { available: installAvailable, prompt: () => void promptInstall(), hint: installHint },
  fullscreen: {
    available: () => (native ? true : fullscreenAvailable()),
    toggle: () => (native ? native.setFullscreen(!document.fullscreenElement) : void toggleFullscreen()),
  },
  quit: native ? () => void profileStore.flush().then(() => native.quit()) : undefined,
  storageKind: () => (profileStore.backend === 'indexeddb' ? 'IndexedDB' : profileStore.backend === 'localstorage' ? 'localStorage' : 'memory only (private browsing?)'),
});
// ---- Online (Phase 7) -----------------------------------------------------------------
const SERVER_KEY = 'hyperspire.server';
let serverAddr = params.get('server') ?? (() => {
  try {
    return localStorage.getItem(SERVER_KEY) ?? '';
  } catch {
    return '';
  }
})();
let netStatus = 'Not connected';
let netBusy = false;

function refreshOnline(): void {
  const id = menus.top?.id;
  if (id === 'online' || id === 'lobby') menus.refresh();
}

function showLobby(): void {
  suppressUnlockPause = true;
  if (document.pointerLockElement) document.exitPointerLock();
  if (menus.top?.id === 'lobby') return menus.refresh();
  if (menus.top?.id !== 'online') {
    menus.show(gameMenus.main());
    menus.push(onlineMenus.online());
  }
  menus.push(onlineMenus.lobby());
}

async function netConnect(): Promise<void> {
  if ((net && net.link.open) || netBusy) return;
  netBusy = true;
  const url = normalizeServerUrl(serverAddr);
  netStatus = `Connecting to ${url}…`;
  refreshOnline();
  try {
    const link = await connectWs(url);
    const c = new NetClient(link, prof().name || 'PLAYER', netTunables);
    net = c;
    c.onWelcome = () => {
      netStatus = `Connected · ${url}`;
      refreshOnline();
    };
    c.onLobby = () => {
      if (c.state === 'lobby') showLobby();
    };
    c.onStart = (st) => void loadOnline(c, st);
    c.onEnd = () => showLobby();
    c.onError = (msg) => {
      netStatus = msg;
      toast('Online', msg);
      refreshOnline();
    };
    c.onClose = () => {
      if (net !== c) return;
      const wasPlaying = onlineMatch;
      net = null;
      onlineMatch = false;
      netStatus = 'Disconnected';
      toast('Online', 'Disconnected from the server.');
      if (wasPlaying || menus.top?.id === 'lobby') openMain();
      else refreshOnline();
    };
  } catch (e) {
    netStatus = `Could not connect: ${e instanceof Error ? e.message : String(e)}`;
  } finally {
    netBusy = false;
    refreshOnline();
  }
}

/** True while the loaded arena is an online match's mirror. */
let onlineMatch = false;

/** The server started a match: build the same arena from its seed, then play. */
async function loadOnline(c: NetClient, st: MatchStart): Promise<void> {
  const seq = ++loadSeq;
  mapReady = false;
  loading.style.display = 'flex';
  loading.innerHTML = `JOINING MATCH<small>${esc(st.seed)} · ${MODE_NAMES[st.mode].toUpperCase()}</small>`;
  if (st.gen !== GENERATOR_VERSION) {
    loading.innerHTML = `VERSION MISMATCH<small>The server builds arenas with generator v${st.gen}; this build has v${GENERATOR_VERSION}. Update the game.</small>`;
    c.leave();
    setTimeout(() => (loading.style.display = 'none'), 4000);
    return;
  }
  try {
    const r = await generateInWorker(st.seed, st.mode, undefined, structuredClone(GEN_DEFAULTS));
    if (seq !== loadSeq || net !== c || c.state !== 'loading') return;
    const m = r.map;
    const theme = THEMES[m.blueprint.theme];
    onlineRoster = c.localRoster();
    try {
      applyLevel(m.level, r.chunks, theme, m, `${m.seed} · ${m.blueprint.mode.toUpperCase()} · ONLINE`);
    } finally {
      onlineRoster = null;
    }
    choice = { seed: m.seed, mode: m.blueprint.mode };
    onlineMatch = true;
    loading.style.display = 'none';
    mapReady = true;
    c.begin(sim);
    loop.reset();
    if (menus.open) menus.close();
  } catch (e) {
    if (seq !== loadSeq) return;
    loading.innerHTML = `GENERATION FAILED<small>${esc(e instanceof Error ? e.message : String(e))}</small>`;
    c.leave();
    setTimeout(() => (loading.style.display = 'none'), 2500);
  }
}

// Debug panel: net tunables and live connection numbers.
const netStats = { rtt: 0, queued: 0, corrections: 0, lastCorrection: 0, downKBs: 0 };
{
  const nf = panel.gui.addFolder('Net (online)');
  nf.add(netTunables, 'interpDelay', 0, 0.2, 0.005).name('Interp delay (s)');
  nf.add(netTunables, 'smoothing', 0, 0.3, 0.01).name('Correction smoothing (s)');
  nf.add(netTunables, 'targetQueue', 0, 6, 1).name('Target input queue');
  nf.add(netTunables, 'maxDilation', 0, 0.1, 0.005).name('Max clock dilation');
  nf.add(netStats, 'rtt').name('RTT (ms)').listen().disable();
  nf.add(netStats, 'queued').name('Server queue').listen().disable();
  nf.add(netStats, 'corrections').name('Corrections').listen().disable();
  nf.add(netStats, 'lastCorrection').name('Last correction (m)').listen().disable();
  nf.add(netStats, 'downKBs').name('Down (KB/s)').listen().disable();
  nf.close();
}
let netBytesT = 0;
let netBytesWas = 0;
function updateNetStats(dt: number): void {
  if (!net) return;
  netStats.rtt = Math.round(net.rtt);
  netStats.queued = net.queued;
  netStats.corrections = net.corrections;
  netStats.lastCorrection = Math.round(net.lastCorrection * 1000) / 1000;
  netBytesT += dt;
  if (netBytesT >= 1) {
    netStats.downKBs = Math.round((net.bytesIn - netBytesWas) / netBytesT / 102.4) / 10;
    netBytesWas = net.bytesIn;
    netBytesT = 0;
  }
}

const onlineMenus = new OnlineMenus(menus, {
  status: () => netStatus,
  connected: () => !!net && net.link.open && net.state !== 'connecting',
  name: () => prof().name,
  setName: (n) => {
    prof().name = n.slice(0, 16);
    profileStore.touch();
  },
  server: () => serverAddr,
  setServer: (v) => {
    if (v === serverAddr) return;
    serverAddr = v;
    try {
      localStorage.setItem(SERVER_KEY, v);
    } catch {
      /* private mode: keep it for this session only */
    }
    // A new address: drop the old connection; CONNECT uses the new one.
    if (net) {
      const old = net;
      net = null;
      old.link.close();
      netStatus = 'Not connected';
    }
  },
  connect: () => void netConnect(),
  quick: () => net?.quick(),
  create: () => net?.create(),
  join: (code) => net?.join(code),
  lobby: () => net?.lobby ?? null,
  me: () => net?.id ?? -1,
  vote: (i) => net?.vote(i),
  ready: (on) => net?.ready(on),
  leave: () => net?.leave(),
});

initPwa(() => {
  if (menus.top?.id === 'main') menus.refresh();
});

// Touch: a pause button (no Esc or Menu key on a phone).
const pauseBtn = document.createElement('button');
pauseBtn.className = 'pause-btn';
pauseBtn.setAttribute('aria-label', 'Pause');
pauseBtn.textContent = 'II';
pauseBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  e.stopPropagation();
  openPause();
});
touch.element.after(pauseBtn);

document.addEventListener('pointerlockchange', () => {
  // Esc while the mouse is captured releases it without a keydown: treat that as pause.
  if (!document.pointerLockElement && !suppressUnlockPause && sim?.combat && mapReady && !menus.open) openPause();
  if (document.pointerLockElement) suppressUnlockPause = false;
});
let wasAudioRunning = false;
const onHide = (): void => {
  if (sim?.combat && !menus.open) openPause();
  void profileStore.flush();
  wasAudioRunning = audio.running;
  audio.suspend();
  driver.stop();
  renderer.releaseBackgroundMemory();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) onHide();
  else {
    if (wasAudioRunning) audio.resume();
    if (!renderer.contextLost) driver.start();
  }
});
window.addEventListener('pagehide', onHide);
renderer.onContextLost = () => driver.stop();
renderer.onContextRestored = () => {
  if (!document.hidden) driver.start();
};

// ---- Dynamic resolution, thermal step-down, first-run benchmark ----------------------
const budget = BUDGETS[platform.id];
const dynRes = new DynamicResolution(platform.id === 'mobile' ? 0.6 : 0.75, 1000 / budget.targetFps);
const thermal = new ThermalMonitor();
/** Display refresh interval, learned from the first frames (rAF is vsync-paced). */
const refreshSamples: number[] = [];
let bench: { frames: number[]; warm: number; prev: QualityTier } | null = null;
{
  // Debug panel: dynamic resolution and thermal tunables (live).
  const f = panel.gui.addFolder('Scaling (dynamic res, thermal)');
  f.add(dynRes, 'enabled').name('dynamic resolution');
  f.add(dynRes, 'min', 0.4, 1, 0.05).name('min render scale');
  f.add(dynRes, 'targetMs', 4, 40, 0.1).name('target frame ms').listen();
  f.add(dynRes, 'step', 0.01, 0.2, 0.01).name('scale step');
  f.add(dynRes, 'scale', 0.4, 1, 0.01).name('current scale').listen().disable();
  f.add(thermal, 'rise', 1.05, 2, 0.05).name('thermal rise ×');
  f.add(thermal, 'sustainSeconds', 5, 120, 1).name('thermal sustain s');
  f.add({ bench: () => startBenchmark() }, 'bench').name('run benchmark');
  f.close();
}

function startBenchmark(): void {
  if (bench || qualityOverride) return;
  bench = { frames: [], warm: 20, prev: config.render.quality };
  config.render.quality = 'high';
  config.render.renderScale = 1;
}

function benchFrame(ms: number): void {
  const b = bench!;
  if (b.warm > 0) {
    b.warm--;
    return;
  }
  b.frames.push(ms);
  if (b.frames.length < 60) return;
  const sorted = [...b.frames].sort((x, y) => x - y);
  const med = sorted[sorted.length >> 1]!;
  const tier = pickTier(med, 1000 / budget.targetFps);
  prof().benchmark = { tier, ms: Math.round(med * 100) / 100, at: Date.now() };
  profileStore.touch();
  bench = null;
  applyAll();
  menus.refreshValues();
}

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

let lastApply: Parameters<typeof applyLevel> | null = null;

function applyLevel(level: LevelDef, chunks: MeshChunk[], palette: ThemePalette, map: GeneratedMap | null, label: string): void {
  lastApply = [level, chunks, palette, map, label];
  if (levelView) {
    renderer.scene.remove(levelView.root);
    levelView.dispose();
  }
  if (items) {
    renderer.scene.remove(items.root);
    items.dispose();
  }
  if (overlays) {
    renderer.scene.remove(overlays.root);
    overlays.dispose();
  }
  if (combatView) {
    renderer.scene.remove(combatView.root);
    combatView.dispose();
    combatView = null;
  }
  stopAllLoops();
  music.reset();
  playback = null;
  // Generated maps run an arena match against bots; the Movement Lab stays a sandbox.
  const match = map
    ? {
        spawns: map.spawns,
        items: map.items,
        team: isTeamMode(map.blueprint.mode),
        combatTunables,
        bots: botTunables,
        match: matchTunables,
        mode: map.blueprint.mode,
        players: map.blueprint.players,
        nav: navFromData(map),
        goals: [...map.items.map((i) => i.node), ...map.spawns.map((s) => s.node)],
        seed: map.seed,
        mutators: onlineRoster ? 0 : mutatorChoice.mask,
        mirror: onlineRoster ?? undefined,
        gauntlet: map.blueprint.mode === 'gauntlet' ? { spaces: map.spaces, connectors: map.connectors, nodeSpace: map.nav.nodeSpace } : undefined,
        gauntletTunables,
      }
    : null;
  sim = new GameSim(structuredClone(level), movementTunables, config.flyer, match);
  // Floor is Lava: a glowing plane that follows the sim's lava height.
  if (lavaMesh) {
    renderer.scene.remove(lavaMesh);
    lavaMesh.geometry.dispose();
    lavaMesh = null;
  }
  if (sim.mutators && has(sim.mutators.mask, MutatorId.FloorIsLava)) {
    lavaMesh = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), lavaMat);
    lavaMesh.visible = false;
    renderer.scene.add(lavaMesh);
  }
  combatHud.setMutators(sim.mutators ? MUTATORS.filter((_, i) => sim.mutators!.mask & (1 << i)).map((m) => m.name) : []);
  if (gauntletView) {
    renderer.scene.remove(gauntletView.root);
    gauntletView.dispose();
    gauntletView = null;
  }
  if (sim.gauntlet) {
    gauntletView = new GauntletView(sim.gauntlet);
    renderer.scene.add(gauntletView.root);
  }
  if (objectiveView) {
    renderer.scene.remove(objectiveView.root);
    objectiveView.dispose();
    objectiveView = null;
  }
  if (sim.matchState?.objective) {
    objectiveView = new ObjectiveView(sim.matchState.objective, 0);
    renderer.scene.add(objectiveView.root);
  }
  runRecorded = false;
  matchCounted = false;
  lastSpectacle = -1;
  progress.beginMatch();
  thermal.relearn();
  gauntletHud.setVisible(!!sim.gauntlet);
  gauntletHud.hideEnd();
  combatHud.root.classList.toggle('gauntlet', !!sim.gauntlet);
  if (sim.combat) {
    combatView = new CombatView(sim.combat, 0);
    combatView.onStep = (x, y, z) => audio.play('step', 0.35, 0.9 + ((x * 13) % 1) * 0.2, { x, y, z });
    renderer.scene.add(combatView.root);
  }
  const seats = new Map<number, SeatInfo>();
  for (const b of sim.brains) seats.set(b.f.id, { role: b.personality.role, tier: b.tier, taunts: b.personality.taunts });
  combatHud.seat = (id) => seats.get(id) ?? null;
  combatHud.setVisible(!!sim.combat);
  hud.setCombat(!!sim.combat);
  viewModel.root.visible = !!sim.combat;
  debugActions.noclip = false;
  levelView = new LevelView(level, chunks, movementTunables.gravity, palette);
  if (themeView) {
    renderer.scene.remove(themeView.root);
    themeView.dispose();
  }
  themeView = new ThemeView(sim.level, sim.world.movers, palette.line);
  // Generated arenas assemble in (render only: the sim's warmup countdown runs meanwhile).
  introT = map ? 0 : INTRO_TIME;
  levelView.intro(introT / INTRO_TIME);
  renderer.scene.add(themeView.root);
  renderer.scene.add(levelView.root);
  items = map ? new ItemsView(map, (slot) => WEAPON_INFO[slot === 1 ? WeaponId.Tally : slot]?.color ?? 0xffd23a) : null;
  overlays = map ? new DebugOverlays(map) : null;
  if (items) renderer.scene.add(items.root);
  if (overlays) {
    renderer.scene.add(overlays.root);
    overlays.set(mapActions);
  }
  renderer.scene.background = new THREE.Color(palette.sky);
  if (renderer.scene.fog instanceof THREE.FogExp2) renderer.scene.fog.color.setHex(palette.fog);
  void loadLighting().then((all) => {
    const key = map?.blueprint.theme ?? 'movement-lab';
    if (all?.[key]) renderer.applyLighting(all[key]);
  });
  currentMap = map;
  spawnIndex = 0;
  hud.setMap(label);
  if (sim.gauntlet) announcer.say(`Welcome to the Gauntlet, contestant. ${sim.gauntlet.segmentCount} rooms. Par is ${Math.round(sim.gauntlet.par / 60)} minutes.`);
  else if (sim.combat) announcer.say(`The Foreman welcomes ${sim.fighters.length} contestants to ${map ? map.seed.replace(/-/g, ' ') : 'the arena'}.`);
}

// ---- Combat events -> visuals, HUD, announcer, audio, feel -------------------------
function processEvents(): void {
  const c = sim.combat;
  if (!c) return;
  const me = 0;
  for (let i = 0; i < c.eventCount; i++) {
    const e = c.events[i]!;
    combatStats.events++;
    progress.onEvent(e, me, c.time);
    feel(e, me);
    combatView?.onEvent(e);
    gauntletView?.onEvent(e);
    combatHud.onEvent(e, c, me);
    announcer.onEvent(e, me);
    eventAudio(e, c, me);
    switch (e.type) {
      case E.Shot:
        if (e.a === me) {
          combatStats.shots++;
          viewModel.kick(KICK[e.weapon] ?? 0.2);
          if (e.weapon === WeaponId.Doorbreaker || e.weapon === WeaponId.PrismRail || e.weapon === WeaponId.DropCannon) addShake(0.35);
        }
        break;
      case E.Hit:
        if (e.a === me && e.b !== me) combatStats.hits++;
        if (e.b === me && e.a !== me && e.value > 0.5) addShake(Math.min(1, e.value / 40));
        break;
      case E.Frag:
        if (e.a === me && e.b !== me) {
          combatStats.frags++;
          // Hitstop: power-weapon frags freeze the game for 30 ms.
          if (e.flags & EventFlag.Power) hitstopT = 0.03;
        }
        if (e.b === me) combatStats.deaths++;
        break;
      case E.Super:
        if (e.value === 4) {
          const d = Math.hypot(e.x - eyePos.x, e.y - eyePos.y, e.z - eyePos.z);
          whiteT = Math.max(whiteT, Math.max(0, 1 - d / (c.t.lastLight.radius * 4)));
          addShake(nearMe(e, c.t.lastLight.radius * 2) ? 1 : 0.3);
        }
        break;
      case E.Overload:
      case E.Split:
        addShake(nearMe(e, 14) ? 0.6 : 0);
        break;
      case E.Lightning:
        if (e.value === 1) addShake(nearMe(e, 20) ? 0.9 : 0.15);
        break;
      case E.ShotgunJump:
      case E.FloorLaunch:
        if (e.a === me) addShake(0.4);
        break;
      case E.Pickup:
        if (e.a === me) {
          combatStats.pickups++;
          if (e.value === ItemCode.Powerup) announcer.say(FOREMAN_POWERUPS[e.flags] ?? '');
        }
        break;
    }
  }
}

/** Controller rumble and phone haptics for the local player's big moments. */
function feel(e: CombatEvent, me: number): void {
  const s = settings();
  const dev = collector.lastDevice;
  const padOn = dev === 'gamepad' && s.rumble > 0;
  const buzz = dev === 'touch' && s.haptics && typeof navigator.vibrate === 'function';
  if (!padOn && !buzz) return;
  const r = s.rumble;
  if (e.type === E.Shot && e.a === me) {
    const heavy = e.weapon === WeaponId.Doorbreaker || e.weapon === WeaponId.PrismRail || e.weapon === WeaponId.DropCannon || e.weapon === WeaponId.ChronoMortar;
    if (heavy && padOn) pad.rumble(0.5 * r, 0.3 * r, 70);
    else if (padOn) pad.rumble(0, 0.15 * r, 30);
  } else if (e.type === E.Hit && e.b === me && e.a !== me && e.value > 0.5) {
    const k = Math.min(1, e.value / 50);
    if (padOn) pad.rumble(0.7 * k * r, 0.4 * k * r, 110);
    if (buzz) navigator.vibrate(Math.round(10 + 25 * k));
  } else if (e.type === E.Frag) {
    if (e.b === me) {
      if (padOn) pad.rumble(r, r, 320);
      if (buzz) navigator.vibrate([40, 40, 80]);
    } else if (e.a === me) {
      if (padOn) pad.rumble(0.2 * r, 0.6 * r, 90);
      if (buzz) navigator.vibrate(15);
    }
  }
}

/** View-model recoil by weapon id. */
const KICK: Record<number, number> = {
  [WeaponId.Gauntlet]: 0.5,
  [WeaponId.Tally]: 0.2,
  [WeaponId.Doorbreaker]: 0.75,
  [WeaponId.Buzzhound]: 0.3,
  [WeaponId.ArcLance]: 0.15,
  [WeaponId.GravityKnot]: 0.45,
  [WeaponId.SwarmHive]: 0.25,
  [WeaponId.ChronoMortar]: 0.55,
  [WeaponId.PrismRail]: 0.9,
  [WeaponId.MagnetHarpoon]: 0.3,
  [WeaponId.EchoRepeater]: 0.12,
  [WeaponId.DropCannon]: 0.8,
  [WeaponId.LastLight]: 1,
};

let whiteT = 0;
let lavaMesh: THREE.Mesh | null = null;
const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff4a1a, transparent: true, opacity: 0.85, toneMapped: false });

/** Colour of a temporary drop: Last Light white, Chaos Crate mint, weapons in their colour. */
function tempColor(code: number, sub: number): number {
  if (code === ItemCode.Super) return 0xffffff;
  if (code === ItemCode.Crate) return 0x3affb0;
  if (code === ItemCode.Weapon) return WEAPON_INFO[sub]?.color ?? 0xfff27a;
  return 0xfff27a;
}
const c0 = (): CombatSystem | null => sim.combat ?? null;

function addShake(a: number): void {
  shake = Math.min(1, shake + a);
}

function nearMe(e: CombatEvent, r: number): boolean {
  const p = sim.player;
  return Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z) < r;
}

const PICKUP_SOUNDS: Record<number, string> = { [ItemCode.Weapon]: 'weapon', [ItemCode.Health]: 'health', [ItemCode.Mega]: 'mega', [ItemCode.Armor]: 'armor', [ItemCode.Ammo]: 'ammo', [ItemCode.Powerup]: 'powerup' };

function eventAudio(e: CombatEvent, c: CombatSystem, me: number): void {
  if (!audio.running) return;
  const at = { x: e.x, y: e.y, z: e.z };
  const own = e.a === me;
  const pos = own ? undefined : at;
  switch (e.type) {
    case E.Shot: {
      const w = e.weapon;
      const name =
        w === WeaponId.Gauntlet ? (e.value ? 'gauntletCharged' : 'gauntlet')
        : w === WeaponId.Tally ? (e.value ? 'tallyBurst' : 'tally')
        : w === WeaponId.Doorbreaker ? (e.value ? 'slug' : 'shotgun')
        : w === WeaponId.Buzzhound ? 'saw'
        : w === WeaponId.ArcLance ? (e.value ? 'arcOrb' : '')
        : w === WeaponId.GravityKnot ? 'knot'
        : w === WeaponId.SwarmHive ? 'rocket'
        : w === WeaponId.ChronoMortar ? 'mortar'
        : w === WeaponId.MagnetHarpoon ? 'hook'
        : w === WeaponId.EchoRepeater ? 'echo'
        : w === WeaponId.DropCannon ? (e.flags ? 'dropOnBeat' : 'drop')
        : w === WeaponId.LastLight ? ''
        : e.value === -1 ? 'shard' : 'rail';
      if (name) audio.play(name, own ? 0.7 : 1, 1, pos);
      break;
    }
    case E.Impact:
      if (e.weapon === WeaponId.ArcLance && e.value === 2) audio.play('arcBoom', 1, 1, at);
      else audio.play('impact', 0.4, 0.8 + (e.weapon % 3) * 0.15, at);
      break;
    case E.Knot:
      audio.play(e.value === 1 ? 'knotOpen' : 'knotBurst', 1, 1, at);
      if (e.value !== 1 && nearMe(e, 12)) addShake(0.5);
      break;
    case E.Lock:
      if (own) audio.play('lock', 0.6, 1 + e.value * 0.08);
      break;
    case E.Dome:
      audio.play(e.value ? 'haste' : 'dome', 1, 1, at);
      break;
    case E.Hook:
      if (e.value === 1) audio.play('yank', 0.9, 1, pos);
      break;
    case E.Echo:
      if (e.value === 1) audio.play('echoCast', 0.8, 1, pos);
      break;
    case E.Super:
      if (e.value === 2) audio.play('superLaunch', 1, 1, pos);
      else if (e.value === 4) audio.play('superBoom', 1.2, 1, at);
      break;
    case E.Mod:
      if (own) audio.play('crate', 0.8);
      break;
    case E.Bounce:
      audio.play('sawBounce', 0.6, 1 + e.value * 0.06, at);
      break;
    case E.Hit:
      if (own && e.b !== me) audio.play(e.flags & EventFlag.Head ? 'hitHead' : 'hit', 0.7);
      else if (e.b === me && e.a !== me) audio.play('hurt', 0.6);
      break;
    case E.Frag:
      if (own && e.b !== me) audio.play('fragMarker', 0.9);
      if (e.b === me) audio.play('death', 0.8);
      audio.play('shatter', 0.8, 1, at);
      break;
    case E.Pickup:
      audio.play(PICKUP_SOUNDS[e.value] ?? 'ammo', own ? 0.7 : 0.3, 1, pos);
      break;
    case E.Respawn:
      audio.play('respawn', own ? 0.5 : 0.4, 1, pos);
      break;
    case E.Parry:
      audio.play('parry', 0.9, 1, pos);
      break;
    case E.Split:
      audio.play('split', 1, 1, at);
      break;
    case E.Remix:
      audio.play(e.value === 1 ? 'remix' : 'remixWarn', 1, 1);
      break;
    case E.Gauntlet:
      // Seals opening, waves, tells, blinks, mines and the boss share existing voices.
      if (e.value === 1) audio.play('remix', 0.8, 1.2);
      else if (e.value === 8 || e.value === 0) audio.play('remixWarn', 0.5, 0.8);
      else if (e.value === 2) audio.play('railCharge', 0.8, 1.6, at);
      else if (e.value === 3) audio.play('teleport', 0.7, 1.3, at);
      else if (e.value === 4) audio.play('lock', 0.5, 1.4, at);
      else if (e.value === 5) audio.play('rocket', 1, 0.8, at);
      else if (e.value === 6 || e.value === 9) audio.play('superBoom', 0.7, 0.6, at);
      else if (e.value === 7) audio.play('superLaunch', 1, 1);
      break;
    case E.Lightning:
      audio.play(e.value === 1 ? 'thunder' : 'lock', e.value === 1 ? 1 : 0.6, e.value === 1 ? 1 : 0.7, at);
      break;
    case E.Overload:
      audio.play('overload', 1, 1, at);
      break;
    case E.Block:
    case E.ShieldBreak:
      audio.play('block', 0.8, 1, at);
      break;
    case E.Dry:
      if (own) audio.play('dry', 0.6);
      break;
    case E.Switch:
      if (own) audio.play('switch', 0.5);
      break;
    case E.ShotgunJump:
    case E.FloorLaunch:
      audio.play('floorLaunch', own ? 0.7 : 0.9, 1, pos);
      break;
  }
  void c;
}

// Looping sounds: Arc Lance beams and Buzzhound shields, one per fighter.
const beamLoops = new Map<number, LoopHandle | null>();
const shieldLoops = new Map<number, LoopHandle | null>();
let railChargeWas = -1;

function updateLoops(): void {
  const c = sim.combat;
  if (!c || !audio.running) return;
  for (const f of c.fighters) {
    const pos = f.id === 0 ? undefined : { x: f.s.x, y: f.s.y + 1.2, z: f.s.z };
    for (const [map, on, name] of [
      [beamLoops, f.beam && f.alive, 'arcLoop'],
      [shieldLoops, f.shield && f.alive, 'shieldLoop'],
    ] as const) {
      const h = map.get(f.id) ?? null;
      if (on && !h) map.set(f.id, audio.loop(name, f.id === 0 ? 0.5 : 0.8, pos));
      else if (!on && h) {
        audio.stopLoop(h);
        map.set(f.id, null);
      } else if (on && h && pos) audio.moveLoop(h, pos.x, pos.y, pos.z);
    }
  }
  const me = c.fighters[0]!;
  const railCharging = me.alive && me.weapon === WeaponId.PrismRail && me.charge >= 0;
  if (railCharging && railChargeWas < 0) audio.play('railCharge', 0.6);
  railChargeWas = railCharging ? me.charge : -1;
}

function stopAllLoops(): void {
  for (const m of [beamLoops, shieldLoops]) {
    for (const h of m.values()) audio.stopLoop(h);
    m.clear();
  }
  audio.stopLoop(crowdLoop);
  crowdLoop = null;
}

// Crowd bed: a quiet murmur that swells with the Hype meter and roars in a spectacle.
let crowdLoop: LoopHandle | null = null;
let crowdGain = 0;
function updateCrowd(dt: number): void {
  const m = sim.matchState;
  if (!m || !audio.running) return;
  crowdLoop ??= audio.loop('crowd', 0);
  if (!crowdLoop) return;
  const target = m.phase === MatchPhase.Over ? 0.5 : m.spectacle >= 0 ? 0.55 : 0.06 + (m.hype / 100) * 0.34;
  crowdGain += (target - crowdGain) * (1 - Math.exp(-2 * dt));
  crowdLoop.gain.gain.value = crowdGain;
}

/** Restart the current arena with the same seed and roster. */
function rematch(): void {
  if (lastApply) applyLevel(...lastApply);
}

let matchCounted = false;
let lastSpectacle = -1;
let presenceT = 0;

/** Stats, achievements and Steam rich presence from the match state, once per frame. */
function trackMatch(dt: number): void {
  const ms = sim.matchState;
  const c = sim.combat;
  if (ms && c && !sim.gauntlet) {
    if (ms.spectacle >= 0 && lastSpectacle < 0 && ms.live) progress.spectacle();
    lastSpectacle = ms.spectacle;
    if (ms.phase === MatchPhase.Over && !matchCounted) {
      matchCounted = true;
      const order = ms.standings(c);
      const me = c.fighters[0]!;
      const won = ms.team ? me.team === ms.winner : order[0] === 0;
      progress.matchOver(won, ms.time, sim.mutators ? popcount(sim.mutators.mask) : 0);
      profileStore.touch();
    }
  }
  if (progress.dirty) {
    progress.dirty = false;
    profileStore.touch();
  }
  presenceT -= dt;
  if (native && presenceT <= 0) {
    presenceT = 5;
    const m = currentMap;
    const what = menus.top?.id === 'main' ? 'In the menus' : sim.gauntlet ? `Gauntlet Run · room ${sim.gauntlet.current + 1}/${sim.gauntlet.segmentCount}` : m ? `${m.blueprint.mode.toUpperCase()} · ${m.seed}` : 'Movement Lab';
    native.setPresence('status', what);
  }
}

function popcount(n: number): number {
  let k = 0;
  for (; n; n &= n - 1) k++;
  return k;
}

let loadSeq = 0;
async function loadMap(c: MapChoice, push = true): Promise<void> {
  const seq = ++loadSeq;
  // An offline arena replaces any online match: leave its room.
  if (onlineMatch && net && net.state !== 'menu' && net.state !== 'offline') net.leave();
  onlineMatch = false;
  choice = c;
  mapReady = false;
  loading.style.display = 'flex';
  loading.innerHTML = `GENERATING<small>${esc(c.seed)} · ${c.mode.toUpperCase()}</small>`;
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
    loading.innerHTML = `GENERATION FAILED<small>${esc(e instanceof Error ? e.message : String(e))} · loading MOVEMENT LAB</small>`;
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
  if (menus.open || touchEditor.open) return;
  skipIntro();
  if (e.code === 'Escape' && !seedScreen.open && !e.repeat) {
    openPause();
    return;
  }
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
  } else if (netOn() && (e.code === 'Enter' || e.code === 'KeyR' || e.code === 'KeyG' || e.code === 'KeyM' || e.code === 'KeyN')) {
    // Online: no rematch, respawn, new seed, seed screen or noclip (the server decides).
    return;
  } else if (e.code === 'Enter' && sim.matchState?.phase === MatchPhase.Over) {
    rematch();
  } else if (e.code === 'KeyR') {
    respawn(true);
  } else if (e.code === 'KeyG') {
    void loadMap({ ...choice, seed: randomSeed() });
  } else if (e.code === 'KeyM') {
    e.preventDefault();
    seedScreen.toggle();
  } else if (e.code === 'F6' || e.code === 'F7' || e.code === 'F8') {
    e.preventDefault();
    const k = e.code === 'F6' ? 'nav' : e.code === 'F7' ? 'heatmap' : 'sightlines';
    mapActions[k] = !mapActions[k];
    overlays?.set(mapActions);
    if (items) items.spawnRoot.visible = mapActions.nav;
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
let lastAlpha = 0;

/** The local player's movement sounds (flat, not positional). */
function moveSounds(ev: number, land: number): void {
  if (!audio.running || !sim.combat) return;
  if (ev & (MoveEvent.Jump | MoveEvent.DoubleJump)) audio.play('jump', 0.6, ev & MoveEvent.DoubleJump ? 1.3 : 1);
  if (ev & (MoveEvent.Dodge | MoveEvent.WallDodge)) audio.play('dodge', 0.6);
  if (ev & MoveEvent.Land && land > 6) audio.play('land', Math.min(1, land / 20));
  if (ev & MoveEvent.Pad) audio.play('pad', 0.7);
  if (ev & (MoveEvent.Teleport | MoveEvent.BlinkTeleport)) audio.play('teleport', 0.6);
}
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

let prevPadButtons = 0;
let netScaled = false;
const driver = new FrameDriver((frameDt, now) => {
  pad.poll();
  // Menus: D-pad / stick navigation; Menu (Start) pauses during play.
  const pb = collector.padButtons;
  const menuEdge = pb & ~prevPadButtons & (1 << PadButton.Menu);
  prevPadButtons = pb;
  if (menus.open) menus.update(frameDt, pb, collector.padAxes[0]!, collector.padAxes[1]!);
  else if (menuEdge && !touchEditor.open) openPause();
  const isPaused = paused();
  gyro.paused = isPaused;
  setWakeLock(!isPaused && !!sim.matchState?.live && !document.hidden);
  if (firstLiveAt < 0 && !isPaused && sim.matchState?.live) firstLiveAt = (performance.now() - bootT0) / 1000;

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
  // Online: dilate the fixed-step clock a few percent to keep the server's input queue short.
  // (Offline, the debug panel's slow motion owns timeScale.)
  if (netOn()) {
    config.loop.timeScale = net!.timeScale;
    netScaled = true;
  } else if (netScaled) {
    config.loop.timeScale = 1;
    netScaled = false;
  }
  net?.idle(frameDt);
  updateNetStats(frameDt);
  // Hitstop: hold the simulation for a few frames (render keeps going).
  let r: { steps: number; alpha: number };
  if (isPaused) {
    // Offline play pauses the whole simulation behind menus (render keeps going).
    r = { steps: 0, alpha: lastAlpha };
  } else if (hitstopT > 0 && !netOn()) {
    hitstopT -= frameDt;
    r = { steps: 0, alpha: lastAlpha };
  } else r = loop.advance(frameDt, simStep);
  lastAlpha = r.alpha;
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
  const landSpeedFrame = landSpeed;
  landSpeed = 0;
  // Critically damped spring back to zero.
  const k = 160;
  dipVel += (-k * dip - 2 * Math.sqrt(k) * dipVel) * frameDt;
  dip = Math.max(-0.35, dip + dipVel * frameDt);
  if (!motion || !rc.landingDip) dip = dipVel = 0;
  const hSpeed = Math.hypot(p.vx, p.vz);
  const kickTarget = motion ? Math.min(1, Math.max(0, (hSpeed - 9.5) / (rc.fovKickFullSpeed - 9.5))) * rc.fovKickMax : 0;
  fovKick = lerp(fovKick, kickTarget, 1 - Math.exp(-6 * frameDt));
  moveSounds(events, landSpeedFrame);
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
  // Death cam: rise slowly over the spot where you were fragged.
  const meF = sim.me;
  if (meF && !meF.alive && !sim.noclip) {
    pose.y += Math.min(2.5, meF.deadT * 2);
    pose.pitch = Math.max(-0.9, pose.pitch - Math.min(0.5, meF.deadT * 0.4));
  }
  // Last Light: fly the camera on the warhead (heading from its velocity).
  if (meF && meF.warhead >= 0 && c0()) {
    const w = c0()!.projectiles[meF.warhead];
    if (w?.active) {
      pose.x = lerp(w.px, w.x, a);
      pose.y = lerp(w.py, w.y, a);
      pose.z = lerp(w.pz, w.z, a);
      const sp = Math.hypot(w.vx, w.vy, w.vz) || 1;
      pose.yaw = Math.atan2(-w.vx, -w.vz);
      pose.pitch = Math.asin(Math.max(-1, Math.min(1, w.vy / sp)));
    }
  }
  // White-out after a Last Light blast: full white inside the radius, fading with distance
  // and over ~1.2 s (softened in Reduced Motion).
  whiteT = Math.max(0, whiteT - frameDt / 1.2);
  combatHud.whiteOut(whiteT * whiteT * (motion ? 1 : 0.4));
  // Screen shake: decays fast; scaled by the comfort slider, off in Reduced Motion.
  shake *= Math.exp(-9 * frameDt);
  const shakeAmt = motion ? shake * rc.screenShake : 0;
  if (shakeAmt > 0.001) {
    pose.yaw += (Math.random() - 0.5) * shakeAmt * 0.035;
    pose.pitch += (Math.random() - 0.5) * shakeAmt * 0.035;
    pose.y += (Math.random() - 0.5) * shakeAmt * 0.05;
  }
  pose.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pose.pitch));
  // Online: a reconciliation moves me at once in the sim but the camera eases over (offset decays).
  if (netOn() && meF?.alive) {
    pose.x += net!.offset.x;
    pose.y += net!.offset.y;
    pose.z += net!.offset.z;
  }
  eyePos.set(pose.x, pose.y, pose.z);
  const anchor = sim.noclip ? -1 : sim.controller.harpoonTarget(p);
  // Soundtrack and beat pulse, both on the sim's beat clock (the lab uses its tick clock).
  {
    const simT = sim.combat ? sim.combat.time : sim.tick / 60;
    const beatLen = 60 / (sim.combat ? sim.combat.t.bpm : combatTunables.bpm);
    const msx = sim.matchState;
    let lvl = 0;
    const gr = sim.gauntlet;
    if (gr && msx?.live) {
      // Gauntlet: calm between rooms, up with the fight, the drop for the boss.
      const n = gr.alive;
      lvl = gr.boss?.alive ? 4 : n === 0 ? 1 : n < 5 ? 2 : 3;
    } else if (msx?.live) {
      lvl = 1 + (msx.hype >= 20 ? 1 : 0) + (msx.hype >= 55 || msx.spectacle >= 0 ? 1 : 0);
      if (sim.combat!.dropT > 0) lvl = 4;
    }
    music.level = lvl;
    music.hype = msx?.live ? msx.hype : 0;
    music.update(simT, beatLen);
    levelView.setBeat((((simT / beatLen) % 1) + 1) % 1);
  }
  levelView.update(p, eyePos, now / 1000, anchor);
  if (introT < INTRO_TIME) {
    introT = Math.min(INTRO_TIME, introT + frameDt);
    levelView.intro(introT / INTRO_TIME);
  }
  items?.update(now / 1000);
  themeView?.update(now / 1000);
  gauntletView?.update(now / 1000, frameDt);
  objectiveView?.update(now / 1000);
  const run = sim.gauntlet;
  if (run) {
    gauntletHud.update(run);
    if (run.done && !runRecorded) {
      // Record the finished run on the seed's local board and show the end screen.
      runRecorded = true;
      const rec = { seed: currentMap?.seed ?? sim.level.name, score: run.score, time: run.time, par: run.par, kills: run.kills, deaths: run.deaths, at: Date.now(), name: 'YOU' };
      const place = run.assisted ? -1 : leaderboard.submit(rec);
      progress.gauntletOver(true, run.assisted, run.time, run.par, place, rec.seed === dailySeed());
      gauntletHud.showEnd(rec, leaderboard.list(rec.seed), place, true);
    }
  }
  const c = sim.combat;
  if (c && items) {
    for (let i = 0; i < c.items.length; i++) {
      const it = c.items[i]!;
      if (it.temp) items.setTemp(i, it.x, it.y, it.z, it.respawnT <= 0, tempColor(it.code, it.sub));
      else items.setAvailable(i, it.respawnT <= 0);
    }
  }
  combatView?.update(a, now / 1000, frameDt);
  if (lavaMesh && sim.mutators) {
    const y = sim.mutators.lavaY;
    lavaMesh.visible = Number.isFinite(y);
    if (lavaMesh.visible) lavaMesh.position.y = y;
    lavaMat.color.setHSL(0.03, 1, 0.5 + 0.08 * Math.sin(now / 300));
  }
  if (meF) viewModel.update(meF, frameDt, now / 1000, rc.reducedMotion);
  viewModel.root.visible = !!meF && meF.alive && !sim.noclip;
  audio.listener(pose.x, pose.y, pose.z, pose.yaw, pose.pitch);
  updateLoops();
  announcer.update(now / 1000);
  // Performance scaling: benchmark (first run), dynamic resolution, thermal step-down.
  const fms = frameDt * 1000;
  if (refreshSamples.length < 90) {
    refreshSamples.push(fms);
    if (refreshSamples.length === 90) {
      // Snap the median frame interval to a common refresh rate (else assume 60 Hz).
      const med = [...refreshSamples].sort((x, y) => x - y)[45]!;
      const hz = [60, 75, 90, 120, 144, 165, 240].find((h) => Math.abs(1000 / h - med) / (1000 / h) < 0.08) ?? 60;
      const cap = config.render.renderCapFps;
      dynRes.targetMs = Math.max(1000 / budget.targetFps, 1000 / hz, cap ? 1000 / cap : 0);
    }
  }
  if (bench) {
    const t0 = performance.now();
    renderer.render(pose);
    renderer.sync();
    benchFrame(performance.now() - t0);
  } else {
    if (!qualityOverride && !isPaused) config.render.renderScale = dynRes.update(fms);
    if (platform.id === 'mobile' && settings().quality === 'auto' && !isPaused && thermal.update(fms, dynRes.atFloor || !dynRes.enabled)) {
      const from = config.render.quality;
      const to = stepDown(from);
      if (to !== from) {
        thermalTier = to;
        applyAll();
        toast('DEVICE IS HOT', `Quality lowered to ${to.toUpperCase()} to keep the frame rate.`);
      }
    }
    renderer.render(pose);
  }
  trackMatch(frameDt);

  const ms = sim.matchState;
  if (c && meF) {
    const over = ms?.phase === MatchPhase.Over;
    combatHud.update(c, meF, frameDt, !over && (collector.heldActions() & bit(Action.Scores)) !== 0);
    if (ms) combatHud.updateMatch(ms, c, meF, frameDt);
    const rx = sim.remix;
    combatHud.setRemix(rx && ms?.live ? (rx.untilNext <= rx.tun.warn ? rx.untilNext : rx.moving > 0 ? 0 : -1) : -1);
    // Results screen: fire (any device) starts a rematch on the same arena.
    if (over && ms.phaseT >= 2 && collector.heldActions() & bit(Action.Fire)) rematch();
  }
  updateCrowd(frameDt);
  const device = collector.lastDevice;
  if (device === 'touch') touch.setVisible(true);
  hud.updateDevice(device, collector.getBindings());
  hud.setPrompt(device === 'kbm' && !kbm.locked && !platform.touchFirst && !isPaused && sim.matchState?.phase !== MatchPhase.Over);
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

// ---- Boot ---------------------------------------------------------------------------
// Steam build: restore the Steam Cloud profile when it is newer than the local one, and
// mirror achievements and later saves to Steam.
if (native) {
  try {
    const raw = await native.cloudRead('profile.json');
    if (raw) {
      const cloud = sanitizeProfile(JSON.parse(raw));
      if (cloud.updated > prof().updated) await profileStore.replace(cloud);
    }
  } catch {
    /* no cloud file yet */
  }
  achievements.syncTo({ unlock: (id) => void native.unlockAchievement(id) });
  profileStore.onSaved = (p) => void native.cloudWrite('profile.json', JSON.stringify(p));
}
applyAll();
if (settings().gyroAim) void gyro.enable(); // Android grants without a prompt; iOS waits for the toggle

// Share links (?seed=, ?map=) and ?play drop straight into the match; a bare launch shows
// the main menu over an arena generated in the background, so Quick Play is instant.
const direct = params.has('seed') || params.has('map') || params.has('play');
if (!direct) choice = { seed: randomSeed(), mode: 'frenzy' };
// ?play (Quick Play shortcut): a new arena; with &daily, today's Daily Seed.
else if (params.has('play') && !params.has('seed')) choice = { ...choice, seed: params.has('daily') ? dailySeed() : randomSeed() };
if (params.get('map') === 'lab') loadLab();
else await loadMap(choice, direct);
loading.style.display = mapReady && currentMap ? 'none' : loading.style.display;
if (!direct) {
  quickReady = (currentMap as GeneratedMap | null)?.seed ?? null;
  openMain();
}
driver.start();
if (params.has('perf')) perf.toggle(true);
if (!prof().benchmark && settings().quality === 'auto') startBenchmark();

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
    menu: {
      get open() {
        return menus.open;
      },
      get screen() {
        return menus.top?.id ?? null;
      },
      command: (c: Parameters<MenuSystem['command']>[0]) => menus.command(c),
    },
    get paused() {
      return paused();
    },
    /** Online client state for tests (null when not connected). */
    get net() {
      const c = net;
      if (!c) return null;
      return {
        state: c.state,
        id: c.id,
        /** My server fighter id, and server id -> local fighter index for every seat. */
        seat: c.start?.you ?? -1,
        local: c.start ? c.start.roster.map((_, i) => c.perm(i)) : [],
        lobby: c.lobby,
        rtt: c.rtt,
        corrections: c.corrections,
        correctionMax: c.correctionMax,
        snapshotsIn: c.snapshotsIn,
        queued: c.queued,
        fighters: sim?.fighters.length ?? 0,
        fightersAt: sim?.combat ? sim.combat.fighters.map((f) => ({ x: f.s.x, y: f.s.y, z: f.s.z, alive: f.alive })) : [],
      };
    },
    get firstLiveAt() {
      return firstLiveAt;
    },
    get bootMs() {
      return performance.now() - bootT0;
    },
    profile: () => prof(),
    flushProfile: () => profileStore.flush(),
    get storage() {
      return profileStore.backend;
    },
    settings,
    applySettings: () => applyAll(),
    quickPlay,
    get scaler() {
      return { scale: dynRes.scale, avgMs: dynRes.avgMs, targetMs: dynRes.targetMs, quality: config.render.quality, benchmarking: !!bench, thermal: { baseline: thermal.baselineMs, recent: thermal.recentMs, steps: thermal.steps } };
    },
    achievements,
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
    get combat() {
      const c = sim.combat;
      if (!c) return null;
      return {
        fighters: c.fighters.map((f) => ({ name: f.name, alive: f.alive, health: f.s.health, armor: f.armor, frags: f.frags, deaths: f.deaths, weapon: f.weapon, owned: f.owned, x: f.s.x, y: f.s.y, z: f.s.z })),
        stats: { ...combatStats },
      };
    },
    get match() {
      const m = sim.matchState;
      const c = sim.combat;
      if (!m || !c) return null;
      return { mode: m.mode, phase: m.phase, time: m.time, remaining: m.remaining, hype: m.hype, spectacle: m.spectacle, teamScores: [...m.teamScores], winner: m.winner, standings: m.standings(c), bots: sim.brains.map((b) => ({ name: b.f.name, tier: b.tier, personality: b.personality.id, goal: b.goal, stats: { ...b.stats } })) };
    },
    rematch,
    selectWeapon: (slot: number) => collector.selectWeapon(slot),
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
