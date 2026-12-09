/**
 * All live-tunable values. Every number here is a starting value (see DESIGN.md);
 * the debug panel edits these objects in place and systems read them every tick.
 * Keep this module free of DOM/renderer imports so the simulation can use it anywhere.
 */
import { DEFAULT_LOOP_SETTINGS, type LoopSettings } from './loop';

export interface InputTunables {
  /** Mouse sensitivity expressed as centimetres of mouse travel per 360-degree turn. */
  mouseCmPer360: number;
  /** Assumed mouse resolution, counts per inch, used to convert cm/360 into radians per count. */
  mouseDpi: number;
  invertY: boolean;
  /** Gamepad stick deadzones (radial), as a fraction of full deflection. */
  padInnerDeadzone: number;
  padOuterDeadzone: number;
  /** Response curve exponent applied after deadzone (1 = linear, 2 = quadratic). */
  padCurve: number;
  /** Max look rate at full stick deflection, degrees per second. */
  padYawRate: number;
  padPitchRate: number;
  /** Trigger value treated as "pressed". */
  padTriggerThreshold: number;
  /** Touch look sensitivity, degrees per CSS pixel of drag. */
  touchLookDegPerPx: number;
  /** Floating stick radius in CSS pixels. */
  touchStickRadius: number;
  touchStickDeadzone: number;
  /** Hold the View button this long (seconds) to toggle the performance overlay. */
  viewHoldForOverlay: number;
  /** Double-tap a direction key to dodge. */
  doubleTapDodge: boolean;
  /** Max time between the two taps, ms. */
  doubleTapWindowMs: number;
  /** A quick swipe on the right (look) half of the screen dodges in the swipe direction. */
  touchSwipeDodge: boolean;
  /** Swipe must cover this many CSS px within touchSwipeMaxMs. */
  touchSwipeMinPx: number;
  touchSwipeMaxMs: number;
  /** Touch: Jump counts as held while airborne so ledges mantle without holding it. */
  autoMantle: boolean;
}

export interface FlyerTunables {
  maxSpeed: number;
  accel: number;
  friction: number;
  /** Speed multiplier while Dodge is held (debug camera only). */
  boostMultiplier: number;
}

export type QualityTier = 'low' | 'medium' | 'high';

export interface RenderTunables {
  fov: number;
  quality: QualityTier;
  /** 0.5 .. 1.0 of native resolution (dynamic resolution will drive this later). */
  renderScale: number;
  maxPixelRatio: number;
  bloom: boolean;
  bloomStrength: number;
  /** 0 = uncapped. Use 30 / 60 / 144 to check frame-rate independence. */
  renderCapFps: number;
  /** Removes all camera shake, landing dip and FOV kick. */
  reducedMotion: boolean;
  /** Max speed-based FOV kick, degrees. */
  fovKickMax: number;
  /** Speed (m/s) at which the FOV kick is at its max. */
  fovKickFullSpeed: number;
  /** Small camera dip on landing. */
  landingDip: boolean;
  /** Screen shake amount, 0 (off) to 1 (full). Reduced Motion also turns it off. */
  screenShake: number;
}

export const config = {
  loop: { ...DEFAULT_LOOP_SETTINGS } as LoopSettings,
  input: {
    mouseCmPer360: 30,
    mouseDpi: 800,
    invertY: false,
    padInnerDeadzone: 0.12,
    padOuterDeadzone: 0.95,
    padCurve: 2,
    padYawRate: 260,
    padPitchRate: 180,
    padTriggerThreshold: 0.3,
    touchLookDegPerPx: 0.25,
    touchStickRadius: 64,
    touchStickDeadzone: 0.08,
    viewHoldForOverlay: 2,
    doubleTapDodge: true,
    doubleTapWindowMs: 250,
    touchSwipeDodge: true,
    touchSwipeMinPx: 60,
    touchSwipeMaxMs: 180,
    autoMantle: true,
  } as InputTunables,
  flyer: {
    maxSpeed: 12,
    accel: 70,
    friction: 8,
    boostMultiplier: 2.5,
  } as FlyerTunables,
  render: {
    fov: 100,
    quality: 'high',
    renderScale: 1,
    maxPixelRatio: 2,
    bloom: true,
    bloomStrength: 0.9,
    renderCapFps: 0,
    reducedMotion: false,
    fovKickMax: 6,
    fovKickFullSpeed: 20,
    landingDip: true,
    screenShake: 1,
  } as RenderTunables,
};

export type Config = typeof config;

/** Radians of turn per mouse count for a given cm/360 and DPI. */
export function mouseRadiansPerCount(cmPer360: number, dpi: number): number {
  const countsPer360 = (cmPer360 / 2.54) * dpi;
  return (Math.PI * 2) / countsPer360;
}
