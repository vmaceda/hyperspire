/**
 * Hit-test geometry for weapons. Fighters are vertical capsules: a segment from
 * (x, y + r, z) to (x, y + h - r, z) swept by radius r.
 */

/**
 * Ray (origin o, unit direction d) against a vertical capsule. Returns the entry
 * distance t >= 0 or -1 if missed. If the origin is already inside, returns 0.
 *
 * Maths: the capsule surface is the union of an infinite vertical cylinder clipped to
 * [y0, y1] and two spheres at the segment ends. The earliest valid entry over those
 * three primitives is the capsule entry: a sphere hit inside [y0, y1] lies inside the
 * cylinder, so the cylinder hit is earlier and wins the minimum.
 */
export function rayCapsule(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  cx: number,
  cy0: number,
  cy1: number,
  cz: number,
  r: number,
): number {
  const rx = ox - cx;
  const rz = oz - cz;
  // Inside test.
  const cyc = Math.max(cy0, Math.min(cy1, oy));
  if (rx * rx + (oy - cyc) * (oy - cyc) + rz * rz <= r * r) return 0;

  let best = Infinity;
  // Cylinder (xz only).
  const a = dx * dx + dz * dz;
  if (a > 1e-9) {
    const b = 2 * (rx * dx + rz * dz);
    const c = rx * rx + rz * rz - r * r;
    const disc = b * b - 4 * a * c;
    if (disc >= 0) {
      const t = (-b - Math.sqrt(disc)) / (2 * a);
      if (t >= 0) {
        const y = oy + dy * t;
        if (y >= cy0 && y <= cy1) best = t;
      }
    }
  }
  const t0 = raySphere(ox, oy, oz, dx, dy, dz, cx, cy0, cz, r);
  if (t0 >= 0 && t0 < best) best = t0;
  const t1 = raySphere(ox, oy, oz, dx, dy, dz, cx, cy1, cz, r);
  if (t1 >= 0 && t1 < best) best = t1;
  return best === Infinity ? -1 : best;
}

/** Ray (unit direction) against a sphere; entry distance or -1. 0 if starting inside. */
export function raySphere(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, cx: number, cy: number, cz: number, r: number): number {
  const lx = ox - cx;
  const ly = oy - cy;
  const lz = oz - cz;
  const c = lx * lx + ly * ly + lz * lz - r * r;
  if (c <= 0) return 0;
  const b = lx * dx + ly * dy + lz * dz;
  if (b > 0) return -1;
  const disc = b * b - c;
  if (disc < 0) return -1;
  return -b - Math.sqrt(disc);
}

/** Closest distance from point p to a vertical segment. */
export function pointSegmentDistY(px: number, py: number, pz: number, cx: number, cy0: number, cy1: number, cz: number): number {
  const y = Math.max(cy0, Math.min(cy1, py));
  return Math.hypot(px - cx, py - y, pz - cz);
}

/** Unit aim direction from yaw and pitch (yaw 0 looks down -Z, yaw grows turning left). */
export function aimDir(yaw: number, pitch: number, out: { x: number; y: number; z: number }): { x: number; y: number; z: number } {
  const cp = Math.cos(pitch);
  out.x = -Math.sin(yaw) * cp;
  out.y = Math.sin(pitch);
  out.z = -Math.cos(yaw) * cp;
  return out;
}

/**
 * Rotate unit direction d by small angles (a, b) around two axes perpendicular to it.
 * Used for deterministic spread patterns (no RNG): the pattern is fixed, rotated per shot.
 */
export function spreadDir(d: { x: number; y: number; z: number }, a: number, b: number, out: { x: number; y: number; z: number }): void {
  // Basis: right = normalize(d x up), up' = right x d.
  let rx = -d.z;
  let rz = d.x;
  let rl = Math.hypot(rx, rz);
  if (rl < 1e-6) {
    rx = 1;
    rz = 0;
    rl = 1;
  }
  rx /= rl;
  rz /= rl;
  // up' = right x d
  const ux = -rz * d.y;
  const uy = rz * d.x - rx * d.z;
  const uz = rx * d.y;
  const ta = Math.tan(a);
  const tb = Math.tan(b);
  let x = d.x + rx * ta + ux * tb;
  let y = d.y + uy * tb;
  let z = d.z + rz * ta + uz * tb;
  const l = Math.hypot(x, y, z);
  x /= l;
  y /= l;
  z /= l;
  out.x = x;
  out.y = y;
  out.z = z;
}
