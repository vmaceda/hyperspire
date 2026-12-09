/**
 * On-screen touch button layout: pure data, edited by the touch layout editor and
 * saved in the profile. Positions are measured from the bottom-right corner in CSS px
 * (before safe-area insets), so a layout survives rotation and different phone sizes.
 */
import { Action, ACTION_COUNT } from './actions';

export interface TouchButtonSpec {
  action: Action;
  label: string;
  right: number;
  bottom: number;
  size: number;
  /** 0.15 .. 1 */
  opacity: number;
}

export function defaultTouchLayout(): TouchButtonSpec[] {
  return [
    { action: Action.Fire, label: 'FIRE', right: 120, bottom: 150, size: 84, opacity: 0.8 },
    { action: Action.Jump, label: 'JUMP', right: 32, bottom: 60, size: 76, opacity: 0.8 },
    { action: Action.Crouch, label: 'SLIDE', right: 128, bottom: 40, size: 60, opacity: 0.8 },
    { action: Action.AltFire, label: 'ALT', right: 220, bottom: 110, size: 60, opacity: 0.8 },
    { action: Action.Dodge, label: 'DODGE', right: 36, bottom: 160, size: 60, opacity: 0.8 },
    { action: Action.Blink, label: 'BLINK', right: 216, bottom: 196, size: 56, opacity: 0.8 },
    { action: Action.NextWeapon, label: 'WPN', right: 300, bottom: 40, size: 54, opacity: 0.8 },
  ];
}

export const TOUCH_LIMITS = { minSize: 40, maxSize: 140, minOpacity: 0.15, maxOpacity: 1 };

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

/** Validate a stored layout; anything unusable falls back to the default entry. */
export function sanitizeTouchLayout(raw: unknown): TouchButtonSpec[] {
  const def = defaultTouchLayout();
  if (!Array.isArray(raw)) return def;
  return def.map((d) => {
    const r = raw.find((e: unknown) => !!e && typeof e === 'object' && (e as TouchButtonSpec).action === d.action) as Partial<TouchButtonSpec> | undefined;
    if (!r) return d;
    const num = (v: unknown, fb: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : fb);
    return {
      action: d.action,
      label: d.label,
      right: clamp(num(r.right, d.right), 0, 4000),
      bottom: clamp(num(r.bottom, d.bottom), 0, 4000),
      size: clamp(num(r.size, d.size), TOUCH_LIMITS.minSize, TOUCH_LIMITS.maxSize),
      opacity: clamp(num(r.opacity, d.opacity), TOUCH_LIMITS.minOpacity, TOUCH_LIMITS.maxOpacity),
    };
  });
}

/** Keep a button fully on a screen of the given size (CSS px). */
export function clampToScreen(b: TouchButtonSpec, w: number, h: number): void {
  b.right = clamp(b.right, 0, Math.max(0, w - b.size));
  b.bottom = clamp(b.bottom, 0, Math.max(0, h - b.size));
}

export const isAction = (v: unknown): v is Action => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < ACTION_COUNT;
