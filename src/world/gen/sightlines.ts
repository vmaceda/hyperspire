/**
 * Sightline rules and the landmark.
 *
 * Sightlines: eye-height sample points are tested pairwise; any clear line of sight
 * longer than the limit (60 m) is a violation unless one end is inside a sniper perch
 * (a designated sniper lane). Samples are column raycasts on a 6 m grid. Each violation
 * is blocked by the first option that fits, centred on the line: a monolith in a free
 * column, a floating monolith over free storeys, a cover pillar inside a room (away from
 * doors and ramps), or a chicane of two staggered baffles in a straight connector. If
 * none fits, the attempt fails and the generator reseeds.
 *
 * Landmark: the Hyperspire itself, a colossal spire with a glowing crown, placed on the
 * best of several free 2x2-cell sites near the middle of the map, scored by how many
 * open-sky rooms can see its beacon.
 */
import * as THREE from 'three';
import { makeRayHit, type CollisionWorld } from '../collision';
import { SurfaceKind as K, type Vec3 } from '../level';
import type { MapBuilder } from './kit';
import type { CellGrid } from './route';
import { CELL, type Door, type SightLine } from './types';

export const EYE = 1.62;

export interface SamplePoint {
  x: number;
  y: number;
  z: number;
  lane: boolean;
  /** Space id of the source point (-1 for connectors), when known. */
  space: number;
}

/**
 * Thin a point set to one per `bucket`-metre bucket (and storey): the point nearest the
 * bucket's centre, so the choice is stable when unrelated points come and go.
 */
export function bucketSample(points: { x: number; y: number; z: number; space?: number }[], bucket: number, lanes: MapBuilder['lanes']): SamplePoint[] {
  const best = new Map<string, { p: (typeof points)[number]; d: number }>();
  for (const p of points) {
    const bx = Math.floor(p.x / bucket);
    const bz = Math.floor(p.z / bucket);
    const k = `${bx},${Math.floor(p.y / 4)},${bz}`;
    const dx = p.x - (bx + 0.5) * bucket;
    const dz = p.z - (bz + 0.5) * bucket;
    const d = dx * dx + dz * dz + (p.y % 4) * 1e-3;
    const cur = best.get(k);
    if (!cur || d < cur.d) best.set(k, { p, d });
  }
  const keys = [...best.keys()].sort();
  const out: SamplePoint[] = [];
  for (const key of keys) {
    const p = best.get(key)!.p;
    const lane = lanes.some((l) => p.x >= l.min[0] && p.x <= l.max[0] && p.z >= l.min[2] && p.z <= l.max[2] && p.y >= l.min[1] - 0.5 && p.y <= l.max[1]);
    out.push({ x: p.x, y: p.y + EYE, z: p.z, lane, space: p.space ?? -1 });
  }
  return out;
}

/**
 * Eye-height sample points for the sightline rules, taken straight from the collision
 * geometry: one column ray per `bucket`-metre square (at its centre, or failing that a
 * quarter point) inside the map's cells, keeping every upward surface a player could
 * stand on, one per storey. Cheap enough to run before the nav graph exists, and stable
 * when blockers are added (only their own tops drop out, via `skip`).
 */
export function standSamples(
  world: CollisionWorld,
  cellSpace: Map<number, number>,
  bounds: { x0: number; z0: number; x1: number; z1: number },
  topY: number,
  bottomY: number,
  bucket: number,
  lanes: MapBuilder['lanes'],
  skip: (x: number, y: number, z: number) => boolean,
): SamplePoint[] {
  const ray = new THREE.Ray();
  const foot = new THREE.Vector3();
  const out: SamplePoint[] = [];
  const offsets: [number, number][] = [
    [0.5, 0.5],
    [0.25, 0.25],
    [0.75, 0.25],
    [0.25, 0.75],
    [0.75, 0.75],
  ];
  for (let bx = Math.floor(bounds.x0 / bucket); bx * bucket < bounds.x1; bx++) {
    for (let bz = Math.floor(bounds.z0 / bucket); bz * bucket < bounds.z1; bz++) {
      const storeys = new Set<number>();
      for (const [ox, oz] of offsets) {
        const x = (bx + ox) * bucket;
        const z = (bz + oz) * bucket;
        const space = cellSpace.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)));
        if (space === undefined) continue;
        ray.origin.set(x, topY, z);
        ray.direction.set(0, -1, 0);
        const hits = world.bvh.raycast(ray, THREE.DoubleSide, 0, topY - bottomY);
        hits.sort((u, v) => u.distance - v.distance);
        for (let j = 0; j < hits.length; j++) {
          const h = hits[j]!;
          if ((h.face?.normal.y ?? 0) < 0.7) continue;
          const y = h.point.y;
          const st = Math.floor(y / 4);
          if (storeys.has(st)) continue;
          // Inside a solid: the nearest face above faces up (seen from below).
          let above: (typeof hits)[number] | undefined;
          for (let q = j - 1; q >= 0; q--) {
            if (hits[q]!.point.y > y + 0.01) {
              above = hits[q];
              break;
            }
          }
          if (above && (above.face?.normal.y ?? 0) > 0.01) continue;
          foot.set(x, y + 0.45, z);
          if (world.overlapsCapsule(foot, 0.4, 1.4, 0.02)) continue;
          if (skip(x, y, z)) continue;
          storeys.add(st);
          const lane = lanes.some((l) => x >= l.min[0] && x <= l.max[0] && z >= l.min[2] && z <= l.max[2] && y >= l.min[1] - 0.5 && y <= l.max[1]);
          out.push({ x, y: y + EYE, z, lane, space });
        }
      }
    }
  }
  return out;
}

/** Key for a cell column in `standSamples`' cell map. */
export const cellKey = (i: number, k: number): number => (i + 32768) * 65536 + (k + 32768);

export interface SightResult {
  violations: SightLine[];
  lanes: SightLine[];
  longest: number;
}

/**
 * Pairs of sample points known to be blocked. Geometry is only ever added while a map is
 * generated, so a blocked line stays blocked and never needs another ray.
 */
export type BlockedCache = Set<string>;

const pkey = (p: SamplePoint): string => `${Math.round(p.x * 100)},${Math.round(p.y * 100)},${Math.round(p.z * 100)}`;

export function checkSightlines(world: CollisionWorld, pts: SamplePoint[], limit: number, maxViolations = 64, blocked?: BlockedCache): SightResult {
  const hit = makeRayHit();
  const res: SightResult = { violations: [], lanes: [], longest: 0 };
  const lim2 = limit * limit;
  const keys = blocked ? pts.map(pkey) : [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!;
    for (let j = i + 1; j < pts.length; j++) {
      const b = pts[j]!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 <= lim2) continue;
      const key = blocked ? `${keys[i]}|${keys[j]}` : '';
      if (blocked?.has(key)) continue;
      if (!world.lineOfSight(a.x, a.y, a.z, b.x, b.y, b.z, hit)) {
        blocked?.add(key);
        continue;
      }
      const line: SightLine = { a: [a.x, a.y, a.z], b: [b.x, b.y, b.z], lane: a.lane || b.lane };
      const d = Math.sqrt(d2);
      if (line.lane) {
        if (res.lanes.length < 32) res.lanes.push(line);
        continue;
      }
      res.longest = Math.max(res.longest, d);
      res.violations.push(line);
      if (res.violations.length >= maxViolations) return res;
    }
  }
  return res;
}

/**
 * Block a violating line, preferring (in order) a monolith in a free column (no room or
 * connector at any storey), a floating monolith where the storeys around the line are
 * free, then a cover pillar inside a room away from its doors and ramps. Candidates
 * nearer the line's middle win within each kind. Returns false if nothing fits.
 */
export function blockLine(b: MapBuilder, grid: CellGrid, line: SightLine, doors: Door[], flatCells: Set<string>): Box3 | null {
  interface Cand {
    x: number;
    y: number;
    z: number;
    kind: number;
    lo: number;
    hi: number;
    L: number;
  }
  let best: Cand | null = null;
  let bestScore = Infinity;
  const steps = 96;
  const H = 1.5; // monolith half-width
  const P = 0.8; // pillar half-width
  const cellsUnder = (x: number, z: number, h: number): [number, number][] => {
    const out: [number, number][] = [];
    for (let i = Math.floor((x - h) / CELL); i <= Math.floor((x + h) / CELL); i++) for (let k = Math.floor((z - h) / CELL); k <= Math.floor((z + h) / CELL); k++) out.push([i, k]);
    return out;
  };
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    const x = line.a[0] + (line.b[0] - line.a[0]) * t;
    const y = line.a[1] + (line.b[1] - line.a[1]) * t;
    const z = line.a[2] + (line.b[2] - line.a[2]) * t;
    const dt = Math.abs(t - 0.5);
    const Ly = Math.floor(y / CELL);
    const L = Math.floor((y - EYE + 0.01) / CELL);
    let kind = -1;
    let lo = Ly;
    let hi = Ly;
    const under = cellsUnder(x, z, H);
    if (under.every(([i, k]) => grid.columnFree(i, k))) kind = 0;
    else if (under.every(([i, k]) => grid.free(i, k, Ly))) {
      // Contiguous storeys around the line's height free under the whole footprint.
      while (lo > 0 && under.every(([i, k]) => grid.free(i, k, lo - 1))) lo--;
      while (hi < grid.nl - 1 && under.every(([i, k]) => grid.free(i, k, hi + 1))) hi++;
      if (lo * CELL + 0.8 < y && (hi + 1) * CELL - 0.8 > y) kind = hi - lo >= 2 ? 1 : 1.5;
    }
    if (kind < 0) {
      // A cover pillar inside one room, clear of doors and ramps.
      const pu = cellsUnder(x, z, P);
      const owners = new Set(pu.map(([i, k]) => (grid.inside(i, k, L) ? grid.occ[grid.idx(i, k, L)]! : -2)));
      const owner = owners.size === 1 ? [...owners][0]! : -2;
      const nearDoor = doors.some((d) => d.level === L && pu.some(([i, k]) => Math.abs(d.i - i) <= 1 && Math.abs(d.k - k) <= 1));
      const onRamp = b.ramps.some((r) => r.min[0] < x + P + 1 && r.max[0] > x - P - 1 && r.min[2] < z + P + 1 && r.max[2] > z - P - 1 && r.max[1] > L * CELL - 0.5 && r.min[1] < L * CELL + 4);
      if (owner >= 0 && owner < 1000 && !nearDoor && !onRamp) kind = 2;
      // A chicane in a straight connector cell along the line (its neighbours both ways
      // along the line's axis belong to the same connector at this storey).
      const i = Math.floor(x / CELL);
      const k = Math.floor(z / CELL);
      const alongX = Math.abs(line.b[0] - line.a[0]) > Math.abs(line.b[2] - line.a[2]);
      const own = (ii: number, kk: number): number => (grid.inside(ii, kk, L) ? grid.occ[grid.idx(ii, kk, L)]! : -2);
      const c = own(i, k);
      if (kind < 0 && c >= 1000 && c < 2000 && !flatCells.has(`${i},${k},${L}`)) {
        const straight = alongX ? own(i - 1, k) === c && own(i + 1, k) === c : own(i, k - 1) === c && own(i, k + 1) === c;
        const doorNear = doors.some((d) => d.level === L && Math.abs(d.i - i) <= 1 && Math.abs(d.k - k) <= 1);
        if (straight && !doorNear) kind = 3;
      }
    }
    if (kind < 0) continue;
    const score = kind + dt;
    if (score < bestScore) {
      bestScore = score;
      best = { x, y, z, kind, lo, hi, L };
    }
  }
  if (!best) return null;
  const { x, z, L } = best;
  const before = b.boxes.length;
  if (best.kind === 0) {
    const y0 = Math.floor((Math.min(line.a[1], line.b[1]) - 8) / 4) * 4;
    const y1 = Math.ceil((Math.max(line.a[1], line.b[1]) + 8) / 4) * 4;
    b.box(x - H, y0, z - H, x + H, y1, z + H, K.Tower);
    b.box(x - H - 0.05, y1 - 1.2, z - H - 0.05, x + H + 0.05, y1 - 1.0, z + H + 0.05, K.Trim);
    // Mark the cells used so later monoliths and the landmark do not stack on them.
    for (const [i, k] of cellsUnder(x, z, H)) for (let l = 0; l < grid.nl; l++) grid.set(i, k, l, 2000);
  } else if (best.kind < 2) {
    // Floating monolith filling the free storeys (at most three) around the line.
    const Ly = Math.floor(best.y / CELL);
    const lo = Math.max(best.lo, Ly - 1);
    const hi = Math.min(best.hi, Ly + 1);
    const y0 = lo * CELL + 0.3;
    const y1 = (hi + 1) * CELL - 0.3;
    b.box(x - H, y0, z - H, x + H, y1, z + H, K.Tower);
    if (y1 - y0 > 3) b.box(x - H - 0.05, y1 - 1.2, z - H - 0.05, x + H + 0.05, y1 - 1.0, z + H + 0.05, K.Trim);
    for (const [i, k] of cellsUnder(x, z, H)) for (let l = lo; l <= hi; l++) grid.set(i, k, l, 2000);
  } else if (best.kind >= 3) {
    // Chicane: two staggered half-width baffles, leaving a weaving path of about 1.4 m.
    const i = Math.floor(x / CELL);
    const k = Math.floor(z / CELL);
    const alongX = Math.abs(line.b[0] - line.a[0]) > Math.abs(line.b[2] - line.a[2]);
    const X = i * CELL;
    const Z = k * CELL;
    const y0 = L * CELL;
    const y1 = y0 + 3.4;
    if (alongX) {
      b.box(X + 0.6, y0, Z, X + 1.4, y1, Z + 2.3, K.Block);
      b.box(X + 2.6, y0, Z + 1.7, X + 3.4, y1, Z + CELL, K.Block);
    } else {
      b.box(X, y0, Z + 0.6, X + 2.3, y1, Z + 1.4, K.Block);
      b.box(X + 1.7, y0, Z + 2.6, X + CELL, y1, Z + 3.4, K.Block);
    }
    flatCells.add(`${i},${k},${L}`);
    return { min: [X, y0, Z], max: [X + CELL, y1, Z + CELL] };
  } else {
    const top = Math.max(L * CELL + 3.4, best.y + 1);
    b.box(x - P, L * CELL, z - P, x + P, top, z + P, K.Block);
  }
  const placed = b.boxes[before]!;
  return { min: placed.min, max: placed.max };
}

export interface Box3 {
  min: Vec3;
  max: Vec3;
}

/** Segment-box overlap (slab test), for skipping lines a new blocker already cuts. */
export function segmentHitsBox(a: Vec3, c: Vec3, box: Box3): boolean {
  let t0 = 0;
  let t1 = 1;
  for (let ax = 0; ax < 3; ax++) {
    const d = c[ax]! - a[ax]!;
    if (Math.abs(d) < 1e-9) {
      if (a[ax]! < box.min[ax]! || a[ax]! > box.max[ax]!) return false;
      continue;
    }
    let u = (box.min[ax]! - a[ax]!) / d;
    let v = (box.max[ax]! - a[ax]!) / d;
    if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u);
    t1 = Math.min(t1, v);
    if (t0 > t1) return false;
  }
  return true;
}

/** Free 2x2-cell columns for the landmark, nearest the map centroid first, spread apart. */
export function landmarkSites(grid: CellGrid, cx: number, cz: number, count: number): [number, number][] {
  const all: { i: number; k: number; d: number }[] = [];
  for (let i = grid.i0; i < grid.i0 + grid.nx - 1; i++) {
    for (let k = grid.k0; k < grid.k0 + grid.nz - 1; k++) {
      if (!(grid.columnFree(i, k) && grid.columnFree(i + 1, k) && grid.columnFree(i, k + 1) && grid.columnFree(i + 1, k + 1))) continue;
      const dx = (i + 1) * CELL - cx;
      const dz = (k + 1) * CELL - cz;
      all.push({ i, k, d: dx * dx + dz * dz });
    }
  }
  all.sort((a, b) => a.d - b.d || a.i - b.i || a.k - b.k);
  const out: [number, number][] = [];
  for (const c of all) {
    if (out.length >= count) break;
    if (out.some(([i, k]) => Math.abs(i - c.i) < 4 && Math.abs(k - c.k) < 4)) continue;
    out.push([c.i, c.k]);
  }
  if (!out.length) out.push([grid.i0, grid.k0]);
  return out;
}

export const LANDMARK_TOP = 80;

/** The point visibility is measured against for a landmark on site (i, k). */
export const landmarkCrown = (i: number, k: number): Vec3 => [(i + 1) * CELL, LANDMARK_TOP + 7, (k + 1) * CELL];

/** Build the landmark spire on a 2x2-cell site; returns its crown point. */
export function placeLandmark(b: MapBuilder, grid: CellGrid, site: [number, number], killY: number): Vec3 {
  const [i, k] = site;
  const x = (i + 1) * CELL;
  const z = (k + 1) * CELL;
  const top = LANDMARK_TOP;
  b.box(x - 3, killY - 10, z - 3, x + 3, top - 10, z + 3, K.Tower);
  b.box(x - 2, top - 10, z - 2, x + 2, top - 2, z + 2, K.Tower);
  b.box(x - 1, top - 2, z - 1, x + 1, top + 6, z + 1, K.Trim);
  for (const yy of [16, 28, 40, 52, top - 12]) b.box(x - 3.05, yy, z - 3.05, x + 3.05, yy + 0.4, z + 3.05, K.Trim);
  for (let l = 0; l < grid.nl; l++) {
    grid.set(i, k, l, 2001);
    grid.set(i + 1, k, l, 2001);
    grid.set(i, k + 1, l, 2001);
    grid.set(i + 1, k + 1, l, 2001);
  }
  return landmarkCrown(i, k);
}

export interface LandmarkVisibility {
  /** Fraction of sample points with a clear line to the beacon. */
  points: number;
  /** Fraction of open-sky rooms where at least a quarter of the samples see it. */
  rooms: number;
}

/** How much of the map can see the landmark beacon. */
export function landmarkVisibility(world: CollisionWorld, pts: SamplePoint[], crown: Vec3, openRoom: (space: number) => boolean = () => true): LandmarkVisibility {
  if (pts.length === 0) return { points: 0, rooms: 0 };
  const hit = makeRayHit();
  let seen = 0;
  const perRoom = new Map<number, [number, number]>();
  for (const p of pts) {
    const acc = perRoom.get(p.space) ?? [0, 0];
    acc[1]++;
    perRoom.set(p.space, acc);
    // Aim at the beacon's near face (1.2 m off its axis toward the viewer, 4 m below the
    // crown point): a ray to the axis itself would clip the beacon box from below.
    const dx = p.x - crown[0];
    const dz = p.z - crown[2];
    const d = Math.sqrt(dx * dx + dz * dz) || 1;
    if (world.lineOfSight(p.x, p.y, p.z, crown[0] + (dx / d) * 1.2, crown[1] - 4, crown[2] + (dz / d) * 1.2, hit)) {
      seen++;
      acc[0]++;
    }
  }
  let rooms = 0;
  let seenRooms = 0;
  for (const [space, [a, n]] of perRoom) {
    if (space < 0 || !openRoom(space)) continue;
    rooms++;
    if (a >= n * 0.25) seenRooms++;
  }
  return { points: seen / pts.length, rooms: rooms ? seenRooms / rooms : 0 };
}
