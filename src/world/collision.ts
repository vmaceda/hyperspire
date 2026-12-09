/**
 * Collision queries against the merged level geometry, using three-mesh-bvh.
 *
 * The player is a vertical capsule: a segment from (feet + r) to (feet + h - r)
 * swept by radius r. Penetration is resolved by finding, for every nearby triangle,
 * the closest pair of points between the triangle and the capsule segment; if they
 * are closer than r, the capsule is pushed out along the line joining them. Repeating
 * this a few times converges for the convex, mostly axis-aligned shapes the kit uses.
 *
 * Callers keep each move step shorter than the radius (the controller sub-steps), so
 * the capsule cannot tunnel through thin walls.
 *
 * All scratch objects are preallocated: queries do not allocate.
 */
import * as THREE from 'three';
import { MeshBVH, type ExtendedTriangle } from 'three-mesh-bvh';

export interface Contact {
  nx: number;
  ny: number;
  nz: number;
  depth: number;
}

/** Fixed-capacity list of contacts from one resolve. */
export class ContactList {
  readonly items: Contact[] = [];
  count = 0;
  constructor(capacity = 24) {
    for (let i = 0; i < capacity; i++) this.items.push({ nx: 0, ny: 0, nz: 0, depth: 0 });
  }
  clear(): void {
    this.count = 0;
  }
  push(nx: number, ny: number, nz: number, depth: number): void {
    if (this.count >= this.items.length) return;
    const c = this.items[this.count++]!;
    c.nx = nx;
    c.ny = ny;
    c.nz = nz;
    c.depth = depth;
  }
}

export interface RayHit {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  distance: number;
}

export function makeRayHit(): RayHit {
  return { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, distance: 0 };
}

const RESOLVE_ITERATIONS = 4;

/**
 * A moving axis-aligned box (Live Remix gates, risers and bridges). Not in the BVH:
 * every query also tests the active movers directly (there are only a handful).
 */
export interface Mover {
  active: boolean;
  min: [number, number, number];
  max: [number, number, number];
  /** Render hint: a glowing gate or seal (not a platform). */
  gate?: boolean;
}

/**
 * Slab test: distance along a unit ray to an AABB, or -1. Writes the entry face's
 * outward normal into n (0 = x, 1 = y, 2 = z axis; sign from the ray).
 */
function rayBox(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, m: Mover, n: number[]): number {
  let t0 = 0;
  let t1 = Infinity;
  let axis = -1;
  const o = [ox, oy, oz];
  const d = [dx, dy, dz];
  for (let a = 0; a < 3; a++) {
    const da = d[a]!;
    const oa = o[a]!;
    if (Math.abs(da) < 1e-12) {
      if (oa < m.min[a]! || oa > m.max[a]!) return -1;
      continue;
    }
    let ta = (m.min[a]! - oa) / da;
    let tb = (m.max[a]! - oa) / da;
    if (ta > tb) [ta, tb] = [tb, ta];
    if (ta > t0) {
      t0 = ta;
      axis = a;
    }
    t1 = Math.min(t1, tb);
    if (t0 > t1) return -1;
  }
  n[0] = n[1] = n[2] = 0;
  if (axis >= 0) n[axis] = d[axis]! > 0 ? -1 : 1;
  return t0;
}

export class CollisionWorld {
  readonly bvh: MeshBVH;

  private readonly seg = new THREE.Line3();
  private readonly box = new THREE.Box3();
  private readonly triPoint = new THREE.Vector3();
  private readonly capPoint = new THREE.Vector3();
  private readonly push = new THREE.Vector3();
  private readonly triNormal = new THREE.Vector3();
  private readonly ray = new THREE.Ray();
  private readonly tmp = new THREE.Vector3();

  // Query state + callback objects reused across calls (no per-query closures).
  private qR = 0;
  private qContacts: ContactList | null = null;
  private qHit = false;
  private readonly boundsCb = (b: THREE.Box3): boolean => b.intersectsBox(this.box);
  private readonly resolveCb = {
    intersectsBounds: this.boundsCb,
    intersectsTriangle: (tri: ExtendedTriangle): boolean => {
      const r = this.qR;
      const d = tri.closestPointToSegment(this.seg, this.triPoint, this.capPoint);
      if (d < r) {
        const depth = r - d;
        if (d > 1e-6) {
          this.push.subVectors(this.capPoint, this.triPoint).divideScalar(d);
        } else {
          tri.getNormal(this.triNormal);
          this.push.copy(this.triNormal);
        }
        this.seg.start.addScaledVector(this.push, depth);
        this.seg.end.addScaledVector(this.push, depth);
        this.qContacts?.push(this.push.x, this.push.y, this.push.z, depth);
        this.qHit = true;
      }
      return false;
    },
  };
  private readonly overlapCb = {
    intersectsBounds: this.boundsCb,
    intersectsTriangle: (tri: ExtendedTriangle): boolean =>
      tri.closestPointToSegment(this.seg, this.triPoint, this.capPoint) < this.qR,
  };

  // Any-hit segment query (line of sight): stops at the first triangle it crosses.
  private segFar = 0;
  private readonly segHit = new THREE.Vector3();
  private readonly occludedCb = {
    intersectsBounds: (b: THREE.Box3): boolean => {
      // intersectBox returns the exit point when the origin is inside the box.
      if (b.containsPoint(this.ray.origin)) return true;
      const p = this.ray.intersectBox(b, this.segHit);
      return p !== null && this.ray.origin.distanceToSquared(p) <= this.segFar * this.segFar;
    },
    intersectsTriangle: (tri: ExtendedTriangle): boolean => {
      const p = this.ray.intersectTriangle(tri.a, tri.b, tri.c, false, this.segHit);
      return p !== null && this.ray.origin.distanceTo(p) <= this.segFar;
    },
  };

  /** Live Remix movers (see Mover). Their boxes are updated in place by the sim. */
  readonly movers: Mover[] = [];
  private readonly moverN = [0, 0, 0];

  constructor(readonly geometry: THREE.BufferGeometry) {
    this.bvh = new MeshBVH(geometry, { targetLeafSize: 8 });
  }

  /**
   * Push the vertical capsule segment (this.seg, radius r) out of a mover box.
   * The segment stays vertical, so the closest points split into a horizontal part
   * (segment xz clamped into the box footprint) and a vertical gap between the
   * segment's and the box's y ranges. Inside the box, push out through the face of
   * least penetration (top included, so a body ends up standing on a riser).
   */
  private resolveMover(m: Mover, r: number, contacts: ContactList | null): boolean {
    const s = this.seg;
    const x = s.start.x;
    const z = s.start.z;
    const y0 = s.start.y;
    const y1 = s.end.y;
    const cx = Math.min(Math.max(x, m.min[0]), m.max[0]);
    const cz = Math.min(Math.max(z, m.min[2]), m.max[2]);
    const hx = x - cx;
    const hz = z - cz;
    const gapDown = m.min[1] - y1; // box above the segment
    const gapUp = y0 - m.max[1]; // box below the segment
    const dv = Math.max(0, gapDown, gapUp);
    const dh = Math.hypot(hx, hz);
    if (dh > 1e-6 || dv > 0) {
      const d = Math.hypot(dh, dv);
      if (d >= r) return false;
      const vy = dv > 0 ? (gapUp > 0 ? dv : -dv) : 0;
      const nx = hx / d;
      const ny = vy / d;
      const nz = hz / d;
      const depth = r - d;
      s.start.x += nx * depth;
      s.start.y += ny * depth;
      s.start.z += nz * depth;
      s.end.x = s.start.x;
      s.end.y += ny * depth;
      s.end.z = s.start.z;
      contacts?.push(nx, ny, nz, depth);
      return true;
    }
    // Axis inside the footprint and overlapping in y: least-penetration face.
    const px0 = x - m.min[0] + r;
    const px1 = m.max[0] - x + r;
    const pz0 = z - m.min[2] + r;
    const pz1 = m.max[2] - z + r;
    const py1 = m.max[1] + r - y0;
    let best = py1;
    let nx = 0;
    let ny = 1;
    let nz = 0;
    if (px0 < best) [best, nx, ny, nz] = [px0, -1, 0, 0];
    if (px1 < best) [best, nx, ny, nz] = [px1, 1, 0, 0];
    if (pz0 < best) [best, nx, ny, nz] = [pz0, 0, 0, -1];
    if (pz1 < best) [best, nx, ny, nz] = [pz1, 0, 0, 1];
    s.start.x += nx * best;
    s.start.y += ny * best;
    s.start.z += nz * best;
    s.end.x = s.start.x;
    s.end.y += ny * best;
    s.end.z = s.start.z;
    contacts?.push(nx, ny, nz, best);
    return true;
  }

  /**
   * Push a capsule (feet at p, radius r, height h) out of the level.
   * Writes the corrected feet position back into p and appends contact normals.
   * Returns true if any penetration was found.
   */
  resolveCapsule(p: THREE.Vector3, r: number, h: number, contacts: ContactList | null): boolean {
    const seg = this.seg;
    seg.start.set(p.x, p.y + r, p.z);
    seg.end.set(p.x, p.y + h - r, p.z);
    let hitAny = false;

    for (let iter = 0; iter < RESOLVE_ITERATIONS; iter++) {
      let hitThisIter = false;
      this.box.makeEmpty();
      this.box.expandByPoint(seg.start);
      this.box.expandByPoint(seg.end);
      this.box.min.addScalar(-r);
      this.box.max.addScalar(r);

      this.qR = r;
      this.qContacts = contacts;
      this.qHit = false;
      this.bvh.shapecast(this.resolveCb);
      hitThisIter = this.qHit;
      for (let i = 0; i < this.movers.length; i++) {
        const m = this.movers[i]!;
        if (m.active && this.resolveMover(m, r, contacts)) hitThisIter = true;
      }

      if (!hitThisIter) break;
      hitAny = true;
    }

    p.set(seg.start.x, seg.start.y - r, seg.start.z);
    return hitAny;
  }

  /** True if the capsule overlaps the level by more than `tolerance`. Does not move p. */
  overlapsCapsule(p: THREE.Vector3, r: number, h: number, tolerance = 0.01): boolean {
    const seg = this.seg;
    seg.start.set(p.x, p.y + r, p.z);
    seg.end.set(p.x, p.y + h - r, p.z);
    this.box.makeEmpty();
    this.box.expandByPoint(seg.start);
    this.box.expandByPoint(seg.end);
    this.box.min.addScalar(-r);
    this.box.max.addScalar(r);
    this.qR = r - tolerance;
    if (this.bvh.shapecast(this.overlapCb)) return true;
    for (let i = 0; i < this.movers.length; i++) {
      const m = this.movers[i]!;
      if (!m.active) continue;
      const cx = Math.min(Math.max(p.x, m.min[0]), m.max[0]);
      const cz = Math.min(Math.max(p.z, m.min[2]), m.max[2]);
      const dv = Math.max(0, m.min[1] - seg.end.y, seg.start.y - m.max[1]);
      if (Math.hypot(p.x - cx, p.z - cz, dv) < r - tolerance) return true;
    }
    return false;
  }

  /**
   * Nearest surface within `reach` of the capsule's sides (used for wall dodge).
   * Writes the outward normal of the closest near-vertical surface into `out` and
   * returns its distance from the capsule surface, or -1 if none.
   */
  nearestWall(p: THREE.Vector3, r: number, h: number, reach: number, maxNormalY: number, out: THREE.Vector3): number {
    const seg = this.seg;
    seg.start.set(p.x, p.y + r + 0.1, p.z);
    seg.end.set(p.x, p.y + h - r, p.z);
    const rr = r + reach;
    this.box.makeEmpty();
    this.box.expandByPoint(seg.start);
    this.box.expandByPoint(seg.end);
    this.box.min.addScalar(-rr);
    this.box.max.addScalar(rr);
    let best = Infinity;
    this.bvh.shapecast({
      intersectsBounds: (b) => b.intersectsBox(this.box),
      intersectsTriangle: (tri) => {
        const d = tri.closestPointToSegment(seg, this.triPoint, this.capPoint);
        if (d < rr && d < best) {
          tri.getNormal(this.triNormal);
          if (Math.abs(this.triNormal.y) <= maxNormalY) {
            this.tmp.subVectors(this.capPoint, this.triPoint);
            this.tmp.y = 0;
            if (this.tmp.lengthSq() > 1e-8) {
              best = d;
              out.copy(this.tmp).normalize();
            }
          }
        }
        return false;
      },
    });
    return best === Infinity ? -1 : Math.max(0, best - r);
  }

  /** Raycast; returns true and fills `hit` on a hit within `far`. */
  raycast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, far: number, hit: RayHit): boolean {
    this.ray.origin.set(ox, oy, oz);
    this.ray.direction.set(dx, dy, dz).normalize();
    const res = this.bvh.raycastFirst(this.ray, THREE.DoubleSide, 0, far);
    // Movers: keep the nearer of the BVH hit and any box hit.
    let mt = res ? res.distance : far;
    let mi = -1;
    if (this.movers.length) {
      const L = Math.hypot(dx, dy, dz);
      for (let i = 0; i < this.movers.length; i++) {
        const m = this.movers[i]!;
        if (!m.active) continue;
        const t = rayBox(ox, oy, oz, dx / L, dy / L, dz / L, m, this.moverN);
        if (t >= 0 && t < mt) {
          mt = t;
          mi = i;
        }
      }
      if (mi >= 0) {
        rayBox(ox, oy, oz, dx / L, dy / L, dz / L, this.movers[mi]!, this.moverN);
        hit.x = ox + (dx / L) * mt;
        hit.y = oy + (dy / L) * mt;
        hit.z = oz + (dz / L) * mt;
        hit.distance = mt;
        hit.nx = this.moverN[0]!;
        hit.ny = this.moverN[1]!;
        hit.nz = this.moverN[2]!;
        return true;
      }
    }
    if (!res) return false;
    hit.x = res.point.x;
    hit.y = res.point.y;
    hit.z = res.point.z;
    hit.distance = res.distance;
    const f = res.face;
    if (f) {
      hit.nx = f.normal.x;
      hit.ny = f.normal.y;
      hit.nz = f.normal.z;
      // Face normals from the BVH follow winding; make sure it faces the ray origin.
      if (hit.nx * dx + hit.ny * dy + hit.nz * dz > 0) {
        hit.nx = -hit.nx;
        hit.ny = -hit.ny;
        hit.nz = -hit.nz;
      }
    } else {
      hit.nx = 0;
      hit.ny = 1;
      hit.nz = 0;
    }
    return true;
  }

  /** Clear line of sight between two points. */
  lineOfSight(ax: number, ay: number, az: number, bx: number, by: number, bz: number, hit: RayHit): boolean {
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    const d = Math.hypot(dx, dy, dz);
    if (d < 1e-6) return true;
    void hit;
    this.ray.origin.set(ax, ay, az);
    this.ray.direction.set(dx / d, dy / d, dz / d);
    this.segFar = d - 0.05;
    for (let i = 0; i < this.movers.length; i++) {
      const m = this.movers[i]!;
      if (!m.active) continue;
      const t = rayBox(ax, ay, az, dx / d, dy / d, dz / d, m, this.moverN);
      if (t >= 0 && t <= this.segFar) return false;
    }
    return !this.bvh.shapecast(this.occludedCb);
  }
}
