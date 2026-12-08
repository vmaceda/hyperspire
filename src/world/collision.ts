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

  constructor(readonly geometry: THREE.BufferGeometry) {
    this.bvh = new MeshBVH(geometry, { targetLeafSize: 8 });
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
    return this.bvh.shapecast(this.overlapCb);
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
    return !this.bvh.shapecast(this.occludedCb);
  }
}
