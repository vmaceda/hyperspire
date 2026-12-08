/**
 * Traversal maths: jump pad launch solving, arc sampling and boost ring crossing.
 *
 * Jump pads: we want a ballistic arc from start S to target T whose apex is a chosen
 * height H (absolute) above both. Under constant gravity g:
 *   rising:  vy = sqrt(2 g (H - S.y)),          time up   t1 = vy / g
 *   falling: from H down to T.y takes            time down t2 = sqrt(2 (H - T.y) / g)
 *   total flight time T = t1 + t2, so horizontal velocity = (T.xz - S.xz) / T.
 * The controller integrates gravity with the exact constant-acceleration step
 * (p += v dt - g dt^2 / 2; v -= g dt), which samples this parabola exactly, so with no
 * player input the arc lands on the target at any tick rate. Air control can still
 * bend it, which is a feature.
 */
import type { Vec3 } from '../../world/level';

export interface Launch {
  vx: number;
  vy: number;
  vz: number;
  /** Total flight time in seconds. */
  time: number;
}

export function solveLaunch(sx: number, sy: number, sz: number, target: Vec3, apex: number, g: number, out: Launch): Launch {
  const H = Math.max(sy, target[1]) + Math.max(0.1, apex);
  const vy = Math.sqrt(2 * g * (H - sy));
  const t1 = vy / g;
  const t2 = Math.sqrt((2 * (H - target[1])) / g);
  const T = t1 + t2;
  out.vx = (target[0] - sx) / T;
  out.vz = (target[2] - sz) / T;
  out.vy = vy;
  out.time = T;
  return out;
}

/** Sample n+1 points along a launch arc (for the first-use arc preview). */
export function sampleArc(sx: number, sy: number, sz: number, l: Launch, g: number, n: number): number[] {
  const pts: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = (l.time * i) / n;
    pts.push(sx + l.vx * t, sy + l.vy * t - 0.5 * g * t * t, sz + l.vz * t);
  }
  return pts;
}

/**
 * Did the segment a->b pass through a ring (disc of radius r at c with unit normal n)?
 * Returns the sign of travel along n (+1 / -1), or 0 if not crossed.
 */
export function ringCrossing(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  c: Vec3,
  n: Vec3,
  r: number,
): number {
  const da = (ax - c[0]) * n[0] + (ay - c[1]) * n[1] + (az - c[2]) * n[2];
  const db = (bx - c[0]) * n[0] + (by - c[1]) * n[1] + (bz - c[2]) * n[2];
  if ((da > 0 && db > 0) || (da < 0 && db < 0) || da === db) return 0;
  const t = da / (da - db);
  const px = ax + (bx - ax) * t - c[0];
  const py = ay + (by - ay) * t - c[1];
  const pz = az + (bz - az) * t - c[2];
  if (px * px + py * py + pz * pz > r * r) return 0;
  return db > da ? 1 : -1;
}

export function normalize3(v: Vec3): Vec3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
