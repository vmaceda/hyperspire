/**
 * Navigation graph built from the real collision geometry.
 *
 * Nodes: columns on a 4/3 m lattice (three per 4 m cell) over every cell a room or
 * connector uses. Each column is raycast top to bottom; every upward-facing walkable
 * surface where a standing capsule fits becomes a node. Columns can hold several nodes
 * (a corridor above a hub floor, a tower walkway above a plaza).
 *
 * Edges between side-neighbour columns follow the movement model's limits:
 *   walk   height change within the step-up height (0.45 m), or a ramp or stair whose
 *          midpoint is walkable; clear at knee height
 *   climb  up to CLIMB_MAX (jump + mantle; the controller climbs 2.4 m) with headroom
 *   drop   down any height onto the first surface below; never fatal from full health
 * Pads and gaps are not guessed: the traversal validator simulates the real player
 * controller and adds an edge only if the simulated player lands where intended.
 */
import * as THREE from 'three';
import type { CollisionWorld } from '../collision';
import { makeRayHit } from '../collision';
import type { LevelDef } from '../level';
import { NavEdgeKind, type NavData } from '../gen/types';

/** Lattice spacing: three columns per 4 m cell, centred 2/3 m from cell edges. */
export const NAV_SPACING = 4 / 3;
export const STEP_MAX = 0.45;
export const CLIMB_MAX = 2.2;
const WALKABLE_NY = 0.7;
const RADIUS = 0.4;
const HEIGHT = 1.8;

export interface NavColumns {
  /** Lattice coordinates to node ids (bottom to top). */
  byCol: Map<number, number[]>;
  /** Up-facing surface heights per column, including ones that are not nodes. */
  surfaces: Map<number, number[]>;
}

export class NavGraph implements NavData {
  nodes: number[] = [];
  nodeSpace: number[] = [];
  nodeNy: number[] = [];
  edges: number[] = [];
  cost: number[] = [];
  /** Outgoing edge indices per node (built by finalize). */
  out: number[][] = [];
  cols: NavColumns = { byCol: new Map(), surfaces: new Map() };

  get count(): number {
    return this.nodeSpace.length;
  }

  x(n: number): number {
    return this.nodes[n * 3]!;
  }
  y(n: number): number {
    return this.nodes[n * 3 + 1]!;
  }
  z(n: number): number {
    return this.nodes[n * 3 + 2]!;
  }

  addEdge(a: number, b: number, kind: NavEdgeKind, cost: number): void {
    this.edges.push(a, b, kind);
    this.cost.push(cost);
  }

  finalize(): void {
    this.out = Array.from({ length: this.count }, () => []);
    for (let e = 0; e < this.cost.length; e++) this.out[this.edges[e * 3]!]!.push(e);
  }

  /** Nearest node to a point (horizontal distance, then height), or -1. */
  nearest(x: number, y: number, z: number, maxH = 2, maxV = 1.2): number {
    let best = -1;
    let bd = Infinity;
    const a = Math.floor(x / NAV_SPACING);
    const b = Math.floor(z / NAV_SPACING);
    const r = Math.ceil(maxH / NAV_SPACING) + 1;
    for (let da = -r; da <= r; da++) {
      for (let db = -r; db <= r; db++) {
        const ids = this.cols.byCol.get(colKey(a + da, b + db));
        if (!ids) continue;
        for (const n of ids) {
          const dy = Math.abs(this.y(n) - y);
          if (dy > maxV) continue;
          const dh = Math.hypot(this.x(n) - x, this.z(n) - z);
          if (dh > maxH) continue;
          const d = dh + dy * 2;
          if (d < bd) {
            bd = d;
            best = n;
          }
        }
      }
    }
    return best;
  }

  toData(): NavData {
    return { nodes: this.nodes, nodeSpace: this.nodeSpace, edges: this.edges, cost: this.cost };
  }
}

export const colKey = (a: number, b: number): number => (a + 32768) * 65536 + (b + 32768);

export interface NavInput {
  world: CollisionWorld;
  level: LevelDef;
  /** Cells to sample: [i, k, spaceId or -1]. */
  cells: [number, number, number][];
  topY: number;
  bottomY: number;
}

/** Sample nodes and add geometric walk / climb / drop edges. */
export function buildNav(inp: NavInput): NavGraph {
  const { world } = inp;
  const nav = new NavGraph();
  const ray = new THREE.Ray();
  const p = new THREE.Vector3();
  const hit = makeRayHit();
  const zones = (inp.level.zones ?? []).filter((z) => z.damagePerSecond);
  const seen = new Set<number>();

  // ---- Nodes ----
  for (const [i, k, space] of inp.cells) {
    for (let sa = 0; sa < 3; sa++) {
      for (let sb = 0; sb < 3; sb++) {
        const a = i * 3 + sa;
        const b = k * 3 + sb;
        const key = colKey(a, b);
        if (seen.has(key)) continue;
        seen.add(key);
        const x = (a + 0.5) * NAV_SPACING;
        const z = (b + 0.5) * NAV_SPACING;
        ray.origin.set(x, inp.topY, z);
        ray.direction.set(0, -1, 0);
        const hits = world.bvh.raycast(ray, THREE.DoubleSide, 0, inp.topY - inp.bottomY);
        hits.sort((u, v) => u.distance - v.distance);
        const surf: number[] = [];
        const ids: number[] = [];
        for (let j = 0; j < hits.length; j++) {
          const h = hits[j]!;
          const ny = h.face?.normal.y ?? 0;
          if (ny < WALKABLE_NY) continue;
          const y = h.point.y;
          if (surf.length && Math.abs(surf[surf.length - 1]! - y) < 0.01) continue;
          // Inside a solid: the nearest face above, seen from below, faces up. The capsule
          // test only catches triangle crossings, not containment (floor under a ramp wedge).
          let above: (typeof hits)[number] | undefined;
          for (let q = j - 1; q >= 0; q--) {
            if (hits[q]!.point.y > y + 0.01) {
              above = hits[q];
              break;
            }
          }
          if (above && (above.face?.normal.y ?? 0) > 0.01) continue;
          surf.push(y);
          // The controller steps up STEP_MAX, so the next stair riser or a curb within the
          // capsule radius is not an obstruction: test the capsule from step height up.
          p.set(x, y + STEP_MAX, z);
          if (world.overlapsCapsule(p, RADIUS, HEIGHT - STEP_MAX + 0.03, 0.02)) continue;
          if (zones.some((zn) => x >= zn.min[0] && x <= zn.max[0] && z >= zn.min[2] && z <= zn.max[2] && y + 0.1 >= zn.min[1] && y + 0.1 <= zn.max[1])) continue;
          const id = nav.count;
          nav.nodes.push(x, y, z);
          nav.nodeSpace.push(space);
          nav.nodeNy.push(ny);
          ids.push(id);
        }
        if (surf.length) nav.cols.surfaces.set(key, surf.reverse());
        if (ids.length) nav.cols.byCol.set(key, ids.reverse());
      }
    }
  }

  // ---- Edges between +x and +z neighbours (both directions handled here) ----
  const clearH = (ax: number, ay: number, az: number, bx: number, bz: number): boolean => world.lineOfSight(ax, ay, az, bx, ay, bz, hit);
  const walkableMid = (mx: number, mz: number, ya: number, yb: number): boolean => {
    const top = Math.max(ya, yb) + 0.6;
    if (!world.raycast(mx, top, mz, 0, -1, 0, Math.abs(ya - yb) + 1.2, hit)) return false;
    const mid = (ya + yb) / 2;
    return hit.ny >= WALKABLE_NY && Math.abs(hit.y - mid) <= STEP_MAX;
  };
  const headroom = (x: number, y: number, z: number, need: number): boolean => !world.raycast(x, y + 0.1, z, 0, 1, 0, need, hit);
  const firstBelow = (key: number, y: number): number => {
    const s = nav.cols.surfaces.get(key);
    if (!s) return NaN;
    for (let i = s.length - 1; i >= 0; i--) {
      if (s[i]! < y + 0.3) return s[i]!;
      // A surface at the drop height (the ramp you are standing on continues there) blocks it.
      if (s[i]! < y + STEP_MAX + 0.01 + HEIGHT) return NaN;
    }
    return NaN;
  };

  for (const [key, ids] of nav.cols.byCol) {
    const a = Math.floor(key / 65536) - 32768;
    const b = (key % 65536) - 32768;
    for (const [na, nb] of [
      [a + 1, b],
      [a, b + 1],
    ] as const) {
      const okey = colKey(na, nb);
      const oids = nav.cols.byCol.get(okey);
      for (const u of ids) {
        const ux = nav.x(u);
        const uy = nav.y(u);
        const uz = nav.z(u);
        // Drops from u into the neighbour column (and from neighbour nodes into ours).
        const land = firstBelow(okey, uy - STEP_MAX - 0.01);
        if (oids && !Number.isNaN(land)) {
          const v = oids.find((o) => Math.abs(nav.y(o) - land) < 0.01);
          if (v !== undefined && clearH(ux, uy + 0.5, uz, nav.x(v), nav.z(v))) nav.addEdge(u, v, NavEdgeKind.Drop, 0.3 + Math.sqrt((uy - land) / 10));
        }
        if (!oids) continue;
        for (const v of oids) {
          const vx = nav.x(v);
          const vy = nav.y(v);
          const vz = nav.z(v);
          const dy = vy - uy;
          const ady = Math.abs(dy);
          if (ady <= STEP_MAX || (ady <= 1.0 && walkableMid((ux + vx) / 2, (uz + vz) / 2, uy, vy))) {
            if (clearH(ux, Math.max(uy, vy) + 0.5, uz, vx, vz)) {
              const c = NAV_SPACING / 9.5;
              nav.addEdge(u, v, NavEdgeKind.Walk, c);
              nav.addEdge(v, u, NavEdgeKind.Walk, c);
            }
            continue;
          }
          if (ady > CLIMB_MAX) continue;
          const [lo, hi] = dy > 0 ? [u, v] : [v, u];
          const lx = nav.x(lo);
          const ly = nav.y(lo);
          const lz = nav.z(lo);
          const hy = nav.y(hi);
          if (headroom(lx, ly, lz, hy - ly + HEIGHT) && clearH(lx, hy + 0.4, lz, nav.x(hi), nav.z(hi))) nav.addEdge(lo, hi, NavEdgeKind.Climb, 0.9);
        }
      }
      // Drops from the neighbour column into ours.
      if (oids) {
        for (const v of oids) {
          const vy = nav.y(v);
          const land = firstBelow(key, vy - STEP_MAX - 0.01);
          if (Number.isNaN(land)) continue;
          const u = ids.find((o) => Math.abs(nav.y(o) - land) < 0.01);
          if (u !== undefined && clearH(nav.x(v), vy + 0.5, nav.z(v), nav.x(u), nav.z(u))) nav.addEdge(v, u, NavEdgeKind.Drop, 0.3 + Math.sqrt((vy - land) / 10));
        }
      }
    }
  }
  return nav;
}

// ---- Graph algorithms --------------------------------------------------------------

/** Dijkstra from a set of sources; returns cost per node (Infinity if unreachable). */
/**
 * Dijkstra from a set of sources; returns cost per node (Infinity if unreachable).
 * With `bound`, a node is only settled while its new cost is below bound[node] (an
 * incremental update of an existing distance field stops where it cannot improve it).
 */
export function dijkstra(nav: NavGraph, sources: number[], reverse = false, inEdges?: number[][], bound?: Float64Array): Float64Array {
  const n = nav.count;
  const dist = new Float64Array(n).fill(Infinity);
  // Binary heap in flat typed arrays (entries may be stale; skipped on pop).
  let cap = Math.max(64, sources.length * 4);
  let hn = new Int32Array(cap);
  let hd = new Float64Array(cap);
  let size = 0;
  const push = (v: number, d: number): void => {
    if (size === cap) {
      cap *= 2;
      const nn = new Int32Array(cap);
      nn.set(hn);
      hn = nn;
      const nd = new Float64Array(cap);
      nd.set(hd);
      hd = nd;
    }
    let i = size++;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (hd[p]! <= d) break;
      hn[i] = hn[p]!;
      hd[i] = hd[p]!;
      i = p;
    }
    hn[i] = v;
    hd[i] = d;
  };
  const edges = nav.edges;
  const cost = nav.cost;
  for (const s of sources) {
    dist[s] = 0;
    push(s, 0);
  }
  const adj = reverse ? inEdges! : nav.out;
  while (size > 0) {
    const v = hn[0]!;
    const d = hd[0]!;
    // Pop: move the last entry down from the root.
    size--;
    if (size > 0) {
      const lv = hn[size]!;
      const ld = hd[size]!;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        if (l >= size) break;
        const r = l + 1;
        const m = r < size && hd[r]! < hd[l]! ? r : l;
        if (hd[m]! >= ld) break;
        hn[i] = hn[m]!;
        hd[i] = hd[m]!;
        i = m;
      }
      hn[i] = lv;
      hd[i] = ld;
    }
    if (d > dist[v]!) continue;
    const list = adj[v]!;
    for (let q = 0; q < list.length; q++) {
      const e = list[q]!;
      const w = reverse ? edges[e * 3]! : edges[e * 3 + 1]!;
      const nd = d + cost[e]!;
      if (nd < dist[w]! && (!bound || nd < bound[w]!)) {
        dist[w] = nd;
        push(w, nd);
      }
    }
  }
  return dist;
}

export function inEdges(nav: NavGraph): number[][] {
  const res: number[][] = Array.from({ length: nav.count }, () => []);
  for (let e = 0; e < nav.cost.length; e++) res[nav.edges[e * 3 + 1]!]!.push(e);
  return res;
}

/** Strongly connected components (iterative Tarjan). Returns component id per node. */
export function scc(nav: NavGraph): { comp: Int32Array; sizes: number[] } {
  const n = nav.count;
  const index = new Int32Array(n).fill(-1);
  const low = new Int32Array(n);
  const onStack = new Uint8Array(n);
  const comp = new Int32Array(n).fill(-1);
  const stack: number[] = [];
  const sizes: number[] = [];
  let idx = 0;
  const callV: number[] = [];
  const callE: number[] = [];
  for (let s = 0; s < n; s++) {
    if (index[s] !== -1) continue;
    callV.push(s);
    callE.push(0);
    index[s] = low[s] = idx++;
    stack.push(s);
    onStack[s] = 1;
    while (callV.length) {
      const v = callV[callV.length - 1]!;
      const ei = callE[callE.length - 1]!;
      const outs = nav.out[v]!;
      if (ei < outs.length) {
        callE[callE.length - 1] = ei + 1;
        const w = nav.edges[outs[ei]! * 3 + 1]!;
        if (index[w] === -1) {
          index[w] = low[w] = idx++;
          stack.push(w);
          onStack[w] = 1;
          callV.push(w);
          callE.push(0);
        } else if (onStack[w]) {
          low[v] = Math.min(low[v]!, index[w]!);
        }
      } else {
        callV.pop();
        callE.pop();
        if (callV.length) {
          const u = callV[callV.length - 1]!;
          low[u] = Math.min(low[u]!, low[v]!);
        }
        if (low[v] === index[v]) {
          const c = sizes.length;
          let size = 0;
          for (;;) {
            const w = stack.pop()!;
            onStack[w] = 0;
            comp[w] = c;
            size++;
            if (w === v) break;
          }
          sizes.push(size);
        }
      }
    }
  }
  return { comp, sizes };
}

/** Rebuild a NavGraph (with adjacency) from a generated map's serialised nav data. */
export function navFromData(map: { nav: { nodes: number[]; nodeSpace: number[]; edges: number[]; cost: number[] } }): NavGraph {
  const g = new NavGraph();
  g.nodes = map.nav.nodes;
  g.nodeSpace = map.nav.nodeSpace;
  g.edges = map.nav.edges;
  g.cost = map.nav.cost;
  g.finalize();
  return g;
}
