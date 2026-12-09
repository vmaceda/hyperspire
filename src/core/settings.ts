/**
 * Player settings: the persisted, player-facing subset of the tunables.
 *
 * One flat, typed record (`Settings`) with defaults, plus a data-driven schema
 * (`SETTINGS`) that the menu renders and the profile code validates against. Applying
 * settings writes into the live tunable objects (config.input, config.render, combat,
 * audio), so the debug panel and the menus edit the same numbers.
 *
 * No DOM here: unit tests import this directly.
 */
import type { InputTunables, QualityTier, RenderTunables } from './config';

export type ColorBlindMode = 'off' | 'deuteranopia' | 'protanopia' | 'tritanopia';
export type HoldMode = 'hold' | 'toggle';
export type QualitySetting = 'auto' | QualityTier;
export type CrosshairStyle = 'weapon' | 'cross' | 'dot' | 'circle' | 'chevron';

export interface CrosshairSettings {
  /** 'weapon' keeps each weapon's own reticle; the others replace it everywhere. */
  style: CrosshairStyle;
  /** Overall size multiplier. */
  size: number;
  /** Line thickness, CSS px. */
  thickness: number;
  /** Gap from the centre, CSS px. */
  gap: number;
  color: string;
  opacity: number;
  outline: boolean;
  centerDot: boolean;
}

export interface Settings {
  // Controls
  mouseCmPer360: number;
  mouseDpi: number;
  invertY: boolean;
  padLookSpeed: number;
  padDeadzone: number;
  padCurve: number;
  touchLookSpeed: number;
  gyroAim: boolean;
  /** Gyro look multiplier: 1 = the phone turns as far as the view does. */
  gyroSpeed: number;
  doubleTapDodge: boolean;
  touchSwipeDodge: boolean;
  autoMantle: boolean;
  crouchMode: HoldMode;
  altFireMode: HoldMode;
  scoresMode: HoldMode;
  haptics: boolean;
  rumble: number;
  // Video
  fov: number;
  quality: QualitySetting;
  dynamicResolution: boolean;
  renderCapFps: number;
  bloom: boolean;
  // Accessibility
  colorBlind: ColorBlindMode;
  subtitles: boolean;
  subtitleSize: number;
  reducedMotion: boolean;
  screenShake: number;
  highContrastOutline: boolean;
  /** Drop Cannon beat window, +/- ms (80 default, up to 200). */
  beatWindowMs: number;
  uiScale: number;
  /** Keep the UI inside the inner 90% of the screen (TVs that overscan). */
  tvSafeZone: boolean;
  crosshair: CrosshairSettings;
  // Audio
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  announcerVolume: number;
  announcerVoice: boolean;
}

export function defaultSettings(): Settings {
  return {
    mouseCmPer360: 30,
    mouseDpi: 800,
    invertY: false,
    padLookSpeed: 1,
    padDeadzone: 0.12,
    padCurve: 2,
    touchLookSpeed: 1,
    gyroAim: false,
    gyroSpeed: 1,
    doubleTapDodge: true,
    touchSwipeDodge: true,
    autoMantle: true,
    crouchMode: 'hold',
    altFireMode: 'hold',
    scoresMode: 'hold',
    haptics: true,
    rumble: 0.7,
    fov: 100,
    quality: 'auto',
    dynamicResolution: true,
    renderCapFps: 0,
    bloom: true,
    colorBlind: 'off',
    subtitles: true,
    subtitleSize: 1,
    reducedMotion: false,
    screenShake: 1,
    highContrastOutline: false,
    beatWindowMs: 80,
    uiScale: 1,
    tvSafeZone: false,
    crosshair: { style: 'weapon', size: 1, thickness: 2, gap: 4, color: '#ffffff', opacity: 0.9, outline: true, centerDot: false },
    masterVolume: 0.8,
    sfxVolume: 0.8,
    musicVolume: 0.45,
    announcerVolume: 1,
    announcerVoice: true,
  };
}

// ---- Schema ------------------------------------------------------------------------

export type SettingSection = 'controls' | 'video' | 'accessibility' | 'audio';

interface Base {
  /** Dotted path into Settings, e.g. "fov" or "crosshair.size". */
  key: string;
  label: string;
  section: SettingSection;
  /** Short help line shown under the focused item. */
  help?: string;
  /** Only show on these input styles (undefined = always). */
  only?: 'touch' | 'pad' | 'kbm';
}
export interface ToggleDef extends Base {
  kind: 'toggle';
}
export interface SliderDef extends Base {
  kind: 'slider';
  min: number;
  max: number;
  step: number;
  format?: (v: number) => string;
}
export interface ChoiceDef extends Base {
  kind: 'choice';
  options: { value: string | number; label: string }[];
}
export type SettingDef = ToggleDef | SliderDef | ChoiceDef;

const pct = (v: number): string => `${Math.round(v * 100)}%`;
const x = (v: number): string => `${v.toFixed(2)}×`;
const HOLD = [
  { value: 'hold', label: 'Hold' },
  { value: 'toggle', label: 'Toggle' },
];

export const SETTINGS: SettingDef[] = [
  // Controls
  { key: 'mouseCmPer360', label: 'Mouse sensitivity (cm/360)', section: 'controls', kind: 'slider', min: 5, max: 80, step: 1, format: (v) => `${v} cm`, only: 'kbm', help: 'Centimetres of mouse travel for a full turn. Lower is faster.' },
  { key: 'mouseDpi', label: 'Mouse DPI', section: 'controls', kind: 'slider', min: 200, max: 6400, step: 50, only: 'kbm' },
  { key: 'invertY', label: 'Invert look Y', section: 'controls', kind: 'toggle' },
  { key: 'padLookSpeed', label: 'Stick look speed', section: 'controls', kind: 'slider', min: 0.3, max: 2.5, step: 0.05, format: x },
  { key: 'padDeadzone', label: 'Stick deadzone', section: 'controls', kind: 'slider', min: 0.02, max: 0.3, step: 0.01, format: pct },
  { key: 'padCurve', label: 'Stick response curve', section: 'controls', kind: 'slider', min: 1, max: 3, step: 0.1, format: (v) => (v <= 1.01 ? 'Linear' : v.toFixed(1)) },
  { key: 'rumble', label: 'Controller rumble', section: 'controls', kind: 'slider', min: 0, max: 1, step: 0.1, format: pct },
  { key: 'touchLookSpeed', label: 'Touch look speed', section: 'controls', kind: 'slider', min: 0.3, max: 3, step: 0.05, format: x, only: 'touch' },
  { key: 'gyroAim', label: 'Gyro aim', section: 'controls', kind: 'toggle', only: 'touch', help: 'Turn the phone to aim. iOS asks for motion permission the first time.' },
  { key: 'gyroSpeed', label: 'Gyro speed', section: 'controls', kind: 'slider', min: 0.3, max: 3, step: 0.05, format: x, only: 'touch' },
  { key: 'touchSwipeDodge', label: 'Swipe to dodge', section: 'controls', kind: 'toggle', only: 'touch' },
  { key: 'autoMantle', label: 'Auto-mantle assist', section: 'controls', kind: 'toggle', only: 'touch', help: 'Climb ledges by moving into them in the air, without holding Jump.' },
  { key: 'haptics', label: 'Haptics', section: 'controls', kind: 'toggle', only: 'touch' },
  { key: 'doubleTapDodge', label: 'Double-tap to dodge', section: 'controls', kind: 'toggle', only: 'kbm' },
  { key: 'crouchMode', label: 'Slide / crouch', section: 'controls', kind: 'choice', options: HOLD },
  { key: 'altFireMode', label: 'Alt fire', section: 'controls', kind: 'choice', options: HOLD, help: 'Toggle keeps charge-and-hold alt fires going without holding the button.' },
  { key: 'scoresMode', label: 'Scoreboard', section: 'controls', kind: 'choice', options: HOLD },
  // Video
  { key: 'fov', label: 'Field of view', section: 'video', kind: 'slider', min: 80, max: 120, step: 1, format: (v) => `${v}°` },
  {
    key: 'quality',
    label: 'Quality',
    section: 'video',
    kind: 'choice',
    options: [
      { value: 'auto', label: 'Auto' },
      { value: 'low', label: 'Low' },
      { value: 'medium', label: 'Medium' },
      { value: 'high', label: 'High' },
    ],
    help: 'Auto starts from the first-run benchmark and steps down if the device heats up.',
  },
  { key: 'dynamicResolution', label: 'Dynamic resolution', section: 'video', kind: 'toggle', help: 'Lowers render resolution under load to hold the frame rate.' },
  {
    key: 'renderCapFps',
    label: 'Frame rate cap',
    section: 'video',
    kind: 'choice',
    options: [
      { value: 0, label: 'Display' },
      { value: 30, label: '30' },
      { value: 60, label: '60' },
      { value: 144, label: '144' },
    ],
  },
  { key: 'bloom', label: 'Bloom', section: 'video', kind: 'toggle' },
  // Accessibility
  {
    key: 'colorBlind',
    label: 'Colour-blind palette',
    section: 'accessibility',
    kind: 'choice',
    options: [
      { value: 'off', label: 'Off' },
      { value: 'deuteranopia', label: 'Deuteranopia' },
      { value: 'protanopia', label: 'Protanopia' },
      { value: 'tritanopia', label: 'Tritanopia' },
    ],
    help: 'Swaps team, enemy, health and hit colours for ones that stay distinct.',
  },
  { key: 'highContrastOutline', label: 'High-contrast enemy outline', section: 'accessibility', kind: 'toggle' },
  { key: 'subtitles', label: 'Subtitles', section: 'accessibility', kind: 'toggle', help: 'Announcer and Foreman lines as text.' },
  { key: 'subtitleSize', label: 'Subtitle size', section: 'accessibility', kind: 'slider', min: 0.8, max: 2, step: 0.1, format: x },
  { key: 'reducedMotion', label: 'Reduced Motion', section: 'accessibility', kind: 'toggle', help: 'No camera shake, landing dip, FOV kick or weapon bob; softer flashes.' },
  { key: 'screenShake', label: 'Screen shake', section: 'accessibility', kind: 'slider', min: 0, max: 1, step: 0.1, format: pct },
  { key: 'beatWindowMs', label: 'Drop Cannon beat window', section: 'accessibility', kind: 'slider', min: 80, max: 200, step: 10, format: (v) => `±${v} ms` },
  { key: 'uiScale', label: 'UI scale', section: 'accessibility', kind: 'slider', min: 0.8, max: 1.6, step: 0.05, format: pct },
  { key: 'tvSafeZone', label: 'TV safe zone (5%)', section: 'accessibility', kind: 'toggle', help: 'Keeps HUD and menus inside the area every TV shows.' },
  // Audio
  { key: 'masterVolume', label: 'Master volume', section: 'audio', kind: 'slider', min: 0, max: 1, step: 0.05, format: pct },
  { key: 'sfxVolume', label: 'Effects', section: 'audio', kind: 'slider', min: 0, max: 1, step: 0.05, format: pct },
  { key: 'musicVolume', label: 'Music', section: 'audio', kind: 'slider', min: 0, max: 1, step: 0.05, format: pct },
  { key: 'announcerVolume', label: 'Announcer', section: 'audio', kind: 'slider', min: 0, max: 1, step: 0.05, format: pct },
  { key: 'announcerVoice', label: 'Announcer voice (speech)', section: 'audio', kind: 'toggle' },
];

export const CROSSHAIR_SETTINGS: SettingDef[] = [
  {
    key: 'crosshair.style',
    label: 'Style',
    section: 'accessibility',
    kind: 'choice',
    options: [
      { value: 'weapon', label: 'Per weapon' },
      { value: 'cross', label: 'Cross' },
      { value: 'dot', label: 'Dot' },
      { value: 'circle', label: 'Circle' },
      { value: 'chevron', label: 'Chevron' },
    ],
  },
  { key: 'crosshair.size', label: 'Size', section: 'accessibility', kind: 'slider', min: 0.5, max: 2.5, step: 0.05, format: x },
  { key: 'crosshair.thickness', label: 'Thickness', section: 'accessibility', kind: 'slider', min: 1, max: 6, step: 0.5, format: (v) => `${v} px` },
  { key: 'crosshair.gap', label: 'Gap', section: 'accessibility', kind: 'slider', min: 0, max: 16, step: 1, format: (v) => `${v} px` },
  {
    key: 'crosshair.color',
    label: 'Colour',
    section: 'accessibility',
    kind: 'choice',
    options: [
      { value: '#ffffff', label: 'White' },
      { value: '#3affb0', label: 'Mint' },
      { value: '#ffe23a', label: 'Yellow' },
      { value: '#22e6ff', label: 'Cyan' },
      { value: '#ff3af0', label: 'Magenta' },
      { value: '#ff4a3a', label: 'Red' },
    ],
  },
  { key: 'crosshair.opacity', label: 'Opacity', section: 'accessibility', kind: 'slider', min: 0.2, max: 1, step: 0.05, format: pct },
  { key: 'crosshair.outline', label: 'Outline', section: 'accessibility', kind: 'toggle' },
  { key: 'crosshair.centerDot', label: 'Centre dot', section: 'accessibility', kind: 'toggle' },
];

export const ALL_SETTINGS = [...SETTINGS, ...CROSSHAIR_SETTINGS];

export function getSetting(s: Settings, key: string): unknown {
  let o: unknown = s;
  for (const k of key.split('.')) o = (o as Record<string, unknown>)[k];
  return o;
}

export function setSetting(s: Settings, key: string, v: unknown): void {
  const parts = key.split('.');
  let o = s as unknown as Record<string, unknown>;
  for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]!] as Record<string, unknown>;
  o[parts[parts.length - 1]!] = v;
}

/**
 * Merge stored (possibly old, partial or tampered) settings over the defaults. Every
 * value is checked against its schema entry: wrong types are dropped, numbers clamped
 * and snapped to the slider range, choices must be one of the options.
 */
export function sanitizeSettings(raw: unknown): Settings {
  const s = defaultSettings();
  if (!raw || typeof raw !== 'object') return s;
  for (const def of ALL_SETTINGS) {
    let v: unknown;
    try {
      v = getSetting(raw as Settings, def.key);
    } catch {
      continue;
    }
    if (v === undefined) continue;
    if (def.kind === 'toggle') {
      if (typeof v === 'boolean') setSetting(s, def.key, v);
    } else if (def.kind === 'slider') {
      if (typeof v === 'number' && Number.isFinite(v)) setSetting(s, def.key, Math.min(def.max, Math.max(def.min, v)));
    } else if (def.options.some((o) => o.value === v)) {
      setSetting(s, def.key, v);
    }
  }
  return s;
}

// ---- Applying ----------------------------------------------------------------------

export interface SettingTargets {
  input: InputTunables;
  render: RenderTunables;
  /** combatTunables.drop: only the beat window is written. */
  drop: { window: number };
  audio: { master: number; sfx: number; music: number; announcer: number; voice: boolean };
}

/** Base stick look rates (deg/s) that padLookSpeed multiplies. */
export const PAD_BASE = { yaw: 260, pitch: 180 };
/** Base touch look rate (deg/px) that touchLookSpeed multiplies. */
export const TOUCH_BASE = 0.25;

/**
 * Write settings into the live tunables. `quality` is resolved by the caller (auto =
 * benchmark result), so it is passed in.
 */
export function applySettings(s: Settings, t: SettingTargets, quality: QualityTier): void {
  const i = t.input;
  i.mouseCmPer360 = s.mouseCmPer360;
  i.mouseDpi = s.mouseDpi;
  i.invertY = s.invertY;
  i.padYawRate = PAD_BASE.yaw * s.padLookSpeed;
  i.padPitchRate = PAD_BASE.pitch * s.padLookSpeed;
  i.padInnerDeadzone = s.padDeadzone;
  i.padCurve = s.padCurve;
  i.touchLookDegPerPx = TOUCH_BASE * s.touchLookSpeed;
  i.doubleTapDodge = s.doubleTapDodge;
  i.touchSwipeDodge = s.touchSwipeDodge;
  i.autoMantle = s.autoMantle;
  const r = t.render;
  r.fov = s.fov;
  r.quality = quality;
  r.renderCapFps = s.renderCapFps;
  r.bloom = s.bloom;
  r.reducedMotion = s.reducedMotion;
  r.screenShake = s.screenShake;
  t.drop.window = s.beatWindowMs / 1000;
  const a = t.audio;
  a.master = s.masterVolume;
  a.sfx = s.sfxVolume;
  a.music = s.musicVolume;
  a.announcer = s.announcerVolume;
  a.voice = s.announcerVoice;
}
