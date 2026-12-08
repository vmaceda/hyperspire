/**
 * Render meshes for a LevelDef: faces tessellated to about 2 m and split into 32 m
 * chunks (so the renderer can frustum-cull), with ambient occlusion baked per vertex
 * from a 1 m voxel occupancy grid of the solids. Pure data in and typed arrays out, so
 * it runs in the generator worker and the buffers transfer to the main thread.
 */
import type { BoxDef, LevelDef, RampDef, Vec3 } from '../world/level';
import { SurfaceKind } from '../world/level';

export interface MeshChunk {
  /** Chunk coordinates (32 m squares). */
  cx: number;
  cz: number;
  position: Float32Array;
  normal: Float32Array;
  kind: Float32Array;
  ao: Float32Array;
  index: Uint32Array;
}

export const CHUNK = 32;
const TESS = 2;

/** Solid occupancy on a 1 m grid (voxel centres inside a box or under a ramp's slope). */
class Voxels {
  readonly x0: number;
  readonly y0: number;
  readonly z0: number;
  readonly nx: number;
  readonly ny: number;
  readonly nz: number;
  readonly v: Uint8Array;

  constructor(level: LevelDef) {
    let x0 = Infinity;
    let y0 = Infinity;
    let z0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    let z1 = -Infinity;
    for (const b of [...level.boxes, ...level.ramps]) {
      x0 = Math.min(x0, b.min[0]);
      z0 = Math.min(z0, b.min[2]);
      x1 = Math.max(x1, b.max[0]);
      z1 = Math.max(z1, b.max[2]);
      y1 = Math.max(y1, b.max[1]);
      y0 = Math.min(y0, b.min[1]);
    }
    // Nothing below the kill plane matters for shading.
    y0 = Math.max(y0, level.killY - 2);
    this.x0 = Math.floor(x0) - 2;
    this.y0 = Math.floor(y0) - 2;
    this.z0 = Math.floor(z0) - 2;
    this.nx = Math.ceil(x1) - this.x0 + 3;
    this.ny = Math.ceil(y1) - this.y0 + 3;
    this.nz = Math.ceil(z1) - this.z0 + 3;
    this.v = new Uint8Array(this.nx * this.ny * this.nz);
    for (const b of level.boxes) this.fill(b, null);
    for (const r of level.ramps) this.fill(r, r);
  }

  private fill(b: BoxDef | RampDef, ramp: RampDef | null): void {
    const ia = Math.max(0, Math.ceil(b.min[0] - 0.5 - this.x0));
    const ib = Math.min(this.nx - 1, Math.floor(b.max[0] - 0.5 - this.x0));
    const ja = Math.max(0, Math.ceil(b.min[1] - 0.5 - this.y0));
    const jb = Math.min(this.ny - 1, Math.floor(b.max[1] - 0.5 - this.y0));
    const ka = Math.max(0, Math.ceil(b.min[2] - 0.5 - this.z0));
    const kb = Math.min(this.nz - 1, Math.floor(b.max[2] - 0.5 - this.z0));
    for (let i = ia; i <= ib; i++) {
      for (let k = ka; k <= kb; k++) {
        let top = b.max[1];
        if (ramp) {
          const x = this.x0 + i + 0.5;
          const z = this.z0 + k + 0.5;
          top = rampHeight(ramp, x, z);
        }
        for (let j = ja; j <= jb; j++) {
          if (this.y0 + j + 0.5 > top) break;
          this.v[(j * this.nz + k) * this.nx + i] = 1;
        }
      }
    }
  }

  solid(x: number, y: number, z: number): boolean {
    const i = Math.floor(x - this.x0);
    const j = Math.floor(y - this.y0);
    const k = Math.floor(z - this.z0);
    if (i < 0 || j < 0 || k < 0 || i >= this.nx || j >= this.ny || k >= this.nz) return false;
    return this.v[(j * this.nz + k) * this.nx + i] === 1;
  }
}

function rampHeight(r: RampDef, x: number, z: number): number {
  const [x0, y0, z0] = r.min;
  const [x1, y1, z1] = r.max;
  let u: number;
  switch (r.rise) {
    case '+x':
      u = (x - x0) / (x1 - x0);
      break;
    case '-x':
      u = (x1 - x) / (x1 - x0);
      break;
    case '+z':
      u = (z - z0) / (z1 - z0);
      break;
    default:
      u = (z1 - z) / (z1 - z0);
  }
  return y0 + (y1 - y0) * Math.min(1, Math.max(0, u));
}

class ChunkBuilder {
  pos: number[] = [];
  nrm: number[] = [];
  kind: number[] = [];
  ao: number[] = [];
  idx: number[] = [];
}

/** Build tessellated, AO-shaded, chunked render meshes for a level. */
export function buildChunks(level: LevelDef): MeshChunk[] {
  const vox = new Voxels(level);
  const chunks = new Map<string, ChunkBuilder & { cx: number; cz: number }>();
  const chunkFor = (x: number, z: number): ChunkBuilder => {
    const cx = Math.floor(x / CHUNK);
    const cz = Math.floor(z / CHUNK);
    const key = `${cx},${cz}`;
    let c = chunks.get(key);
    if (!c) {
      c = Object.assign(new ChunkBuilder(), { cx, cz });
      chunks.set(key, c);
    }
    return c;
  };

  /** Occlusion at a surface point: fraction of nearby probe points inside solids. */
  const occlusion = (p: Vec3, n: Vec3): number => {
    // Two tangents perpendicular to n.
    const t: Vec3 = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const bx = n[1] * t[2] - n[2] * t[1];
    const by = n[2] * t[0] - n[0] * t[2];
    const bz = n[0] * t[1] - n[1] * t[0];
    const cx = by * n[2] - bz * n[1];
    const cy = bz * n[0] - bx * n[2];
    const cz = bx * n[1] - by * n[0];
    let hits = 0;
    let total = 0;
    for (const d of [0.55, 1.3]) {
      const r = d * 0.9;
      for (const [a, c] of [
        [0, 0],
        [r, 0],
        [-r, 0],
        [0, r],
        [0, -r],
      ] as const) {
        if (d > 1 && a === 0 && c === 0) continue;
        const x = p[0] + n[0] * d + bx * a + cx * c;
        const y = p[1] + n[1] * d + by * a + cy * c;
        const z = p[2] + n[2] * d + bz * a + cz * c;
        total++;
        if (vox.solid(x, y, z)) hits++;
      }
    }
    return hits / total;
  };

  const vertex = (ch: ChunkBuilder, p: Vec3, n: Vec3, k: number): number => {
    const id = ch.pos.length / 3;
    ch.pos.push(p[0], p[1], p[2]);
    ch.nrm.push(n[0], n[1], n[2]);
    ch.kind.push(k);
    // Emissive kinds are not darkened.
    const glow = k === SurfaceKind.Trim || k === SurfaceKind.Accent || k === SurfaceKind.Hazard;
    ch.ao.push(glow ? 1 : 1 - 0.6 * occlusion(p, n));
    return id;
  };

  /** Quad a-b-c-d (counter-clockwise from outside), tessellated to about TESS metres. */
  const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, k: number): void => {
    const n = normalOf(a, b, c);
    const mid: Vec3 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
    const ch = chunkFor(mid[0], mid[2]);
    const lu = dist(a, b);
    const lv = dist(a, d);
    const nu = Math.max(1, Math.min(24, Math.ceil(lu / TESS)));
    const nv = Math.max(1, Math.min(24, Math.ceil(lv / TESS)));
    const ids: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const v = j / nv;
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        // Bilinear between the four corners.
        const p: Vec3 = [0, 0, 0];
        for (let q = 0; q < 3; q++) p[q] = (1 - u) * (1 - v) * a[q]! + u * (1 - v) * b[q]! + u * v * c[q]! + (1 - u) * v * d[q]!;
        ids.push(vertex(ch, p, n, k));
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const p0 = ids[j * (nu + 1) + i]!;
        const p1 = p0 + 1;
        const p3 = ids[(j + 1) * (nu + 1) + i]!;
        const p2 = p3 + 1;
        ch.idx.push(p0, p1, p2, p0, p2, p3);
      }
    }
  };
  const tri = (a: Vec3, b: Vec3, c: Vec3, k: number): void => {
    const n = normalOf(a, b, c);
    const ch = chunkFor((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3);
    const i0 = vertex(ch, a, n, k);
    const i1 = vertex(ch, b, n, k);
    const i2 = vertex(ch, c, n, k);
    ch.idx.push(i0, i1, i2);
  };

  for (const b of level.boxes) {
    const [x0, y0, z0] = b.min;
    const [x1, y1, z1] = b.max;
    const k = b.kind ?? SurfaceKind.Block;
    quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], k); // top
    if (y0 > level.killY) quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], k); // bottom
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], k); // +z
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], k); // -z
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], k); // +x
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], k); // -x
  }
  for (const r of level.ramps) {
    const [x0, y0, z0] = r.min;
    const [x1, y1, z1] = r.max;
    const P = (u: number, y: number, w: number): Vec3 => {
      switch (r.rise) {
        case '+x':
          return [x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * w];
        case '-x':
          return [x1 - (x1 - x0) * u, y, z1 - (z1 - z0) * w];
        case '+z':
          return [x1 - (x1 - x0) * w, y, z0 + (z1 - z0) * u];
        case '-z':
          return [x0 + (x1 - x0) * w, y, z1 - (z1 - z0) * u];
      }
    };
    const k = SurfaceKind.Ramp;
    const a0 = P(0, y0, 0);
    const a1 = P(0, y0, 1);
    const b0 = P(1, y0, 0);
    const b1 = P(1, y0, 1);
    const c0 = P(1, y1, 0);
    const c1 = P(1, y1, 1);
    quad(a0, a1, c1, c0, k);
    quad(a0, b0, b1, a1, k);
    quad(b0, c0, c1, b1, k);
    tri(a0, c0, b0, k);
    tri(a1, b1, c1, k);
  }

  const out: MeshChunk[] = [];
  const keys = [...chunks.keys()].sort();
  for (const key of keys) {
    const c = chunks.get(key)!;
    out.push({
      cx: c.cx,
      cz: c.cz,
      position: new Float32Array(c.pos),
      normal: new Float32Array(c.nrm),
      kind: new Float32Array(c.kind),
      ao: new Float32Array(c.ao),
      index: new Uint32Array(c.idx),
    });
  }
  return out;
}

/** Typed-array buffers of the chunks, for postMessage transfer lists. */
export function chunkBuffers(chunks: MeshChunk[]): ArrayBuffer[] {
  return chunks.flatMap((c) => [c.position.buffer, c.normal.buffer, c.kind.buffer, c.ao.buffer, c.index.buffer] as ArrayBuffer[]);
}

function dist(a: Vec3, b: Vec3): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
}

function normalOf(a: Vec3, b: Vec3, c: Vec3): Vec3 {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const uz = b[2] - a[2];
  const vx = c[0] - a[0];
  const vy = c[1] - a[1];
  const vz = c[2] - a[2];
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  const l = Math.hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}
