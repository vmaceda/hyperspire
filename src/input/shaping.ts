/**
 * Analogue stick shaping: radial deadzones and response curves.
 *
 * Radial (not per-axis) deadzones keep diagonals round: we work on the stick's
 * magnitude, remap [inner, outer] to [0, 1], apply the curve to the magnitude, and
 * keep the original direction. Writes into `out` to avoid allocation.
 */
export interface Vec2Out {
  x: number;
  y: number;
}

export function shapeStick(
  x: number,
  y: number,
  inner: number,
  outer: number,
  curve: number,
  out: Vec2Out,
): Vec2Out {
  const mag = Math.hypot(x, y);
  if (mag <= inner || mag === 0) {
    out.x = 0;
    out.y = 0;
    return out;
  }
  const span = Math.max(1e-6, outer - inner);
  const t = Math.min(1, (mag - inner) / span);
  const shaped = Math.pow(t, curve);
  const k = shaped / mag;
  out.x = x * k;
  out.y = y * k;
  return out;
}

/** Clamp a 2D vector to unit length (so keyboard diagonals are not faster). */
export function clampUnit(out: Vec2Out): Vec2Out {
  const m = Math.hypot(out.x, out.y);
  if (m > 1) {
    out.x /= m;
    out.y /= m;
  }
  return out;
}
