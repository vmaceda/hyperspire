/**
 * Connector routing: 3D A* over the 4 m cell grid.
 *
 * Each room reserves the cells (and storeys) it occupies. A connector starts in a free
 * cell just outside one of room A's door slots and must reach a cell just outside one of
 * room B's door slots. Moves:
 *   - step to a side neighbour on the same storey            cost 1 (+0.6 per turn)
 *   - ramp or stairs: two cells straight on, one storey up    cost 3.5
 *     or down (8 m run for a 4 m rise, a 26.6 degree slope, walkable)
 * Ramp cells reserve both storeys they span. Connectors never share cells, but they can
 * cross over each other on different storeys.
 *
 * Lifts are not used inside connectors because a corridor must be walkable both ways;
 * one-way lifts (jump pads) live inside rooms (shafts, towers), where a drop provides
 * the way back down.
 */
import type { Rng } from '../../core/rng';
import { graphBounds } from './layout';
import {
  GenError,
  SIDE_DX,
  SIDE_DZ,
  SpaceType,
  type Connector,
  type Door,
  type MacroGraph,
  type PathCell,
  type Side,
  type SpaceNode,
} from './types';

export const MAX_LEVELS = 9;

export class CellGrid {
  readonly i0: number;
  readonly k0: number;
  readonly nx: number;
  readonly nz: number;
  readonly nl = MAX_LEVELS;
  /** Owner per (cell, level): -1 free, space id, or 1000 + connector index. */
  readonly occ: Int16Array;

  constructor(g: MacroGraph, pad = 5) {
    const b = graphBounds(g);
    this.i0 = b.i0 - pad;
    this.k0 = b.k0 - pad;
    this.nx = b.i1 - b.i0 + pad * 2;
    this.nz = b.k1 - b.k0 + pad * 2;
    this.occ = new Int16Array(this.nx * this.nz * this.nl).fill(-1);
  }

  inside(i: number, k: number, l: number): boolean {
    const x = i - this.i0;
    const z = k - this.k0;
    return x >= 0 && z >= 0 && x < this.nx && z < this.nz && l >= 0 && l < this.nl;
  }

  idx(i: number, k: number, l: number): number {
    return ((l * this.nz + (k - this.k0)) * this.nx + (i - this.i0)) | 0;
  }

  free(i: number, k: number, l: number): boolean {
    return this.inside(i, k, l) && this.occ[this.idx(i, k, l)] === -1;
  }

  set(i: number, k: number, l: number, owner: number): void {
    if (this.inside(i, k, l)) this.occ[this.idx(i, k, l)] = owner;
  }

  /** True if no level of this column is used. */
  columnFree(i: number, k: number): boolean {
    for (let l = 0; l < this.nl; l++) if (this.inside(i, k, l) && !this.free(i, k, l)) return false;
    return this.inside(i, k, 0);
  }
}

/** Storeys [lo, hi) each room reserves (floor fill, interior and airspace for jumps). */
export function reservedLevels(n: SpaceNode): [number, number] {
  const L = n.level;
  switch (n.type) {
    case SpaceType.Hub:
      return [L - 1, L + Math.max(n.storeys, (n.features.tower ?? 0) + 1) + 1];
    case SpaceType.Tower:
      return [L, L + n.storeys + 2];
    case SpaceType.PlatformField:
      return [L - 1, L + 3];
    case SpaceType.RingRun:
      return [L, L + 2];
    default:
      return [L, L + n.storeys];
  }
}

export function reserveSpaces(grid: CellGrid, g: MacroGraph): void {
  for (const n of g.nodes) {
    const [lo, hi] = reservedLevels(n);
    for (let l = Math.max(0, lo); l < hi; l++)
      for (let i = n.x0; i < n.x0 + n.w; i++) for (let k = n.z0; k < n.z0 + n.d; k++) grid.set(i, k, l, n.id);
  }
}

/** Decide room details that routing depends on (balcony sides, shaft landing side). */
export function planSpaces(rng: Rng, g: MacroGraph): void {
  for (const n of g.nodes) {
    if (n.type === SpaceType.Atrium) {
      const s = rng.int(0, 3) as Side;
      n.features.balconies = rng.chance(0.5) ? [s, ((s + 2) % 4) as Side] : [s];
    } else if (n.type === SpaceType.Shaft) {
      // The landing runs along a long side of the 2x3 footprint, or a short one.
      n.features.top = rng.pick([0, 2] as Side[]);
      if (rng.chance(0.5)) {
        const w = n.w;
        n.w = n.d;
        n.d = w;
        n.features.top = rng.pick([1, 3] as Side[]);
      }
    }
  }
}

/** Every place a connector may attach to a room: (inside cell, side, storey). */
export function doorSlots(n: SpaceNode, g: MacroGraph): Door[] {
  const out: Door[] = [];
  const L = n.level;
  const perim = (level: number, sides: readonly Side[] = [0, 1, 2, 3], filter?: (i: number, k: number, s: Side) => boolean): void => {
    for (const s of sides) {
      const cells: [number, number][] = [];
      if (s === 0 || s === 2) {
        const k = s === 0 ? n.z0 : n.z0 + n.d - 1;
        for (let i = n.x0; i < n.x0 + n.w; i++) cells.push([i, k]);
      } else {
        const i = s === 3 ? n.x0 : n.x0 + n.w - 1;
        for (let k = n.z0; k < n.z0 + n.d; k++) cells.push([i, k]);
      }
      for (const [i, k] of cells) if (!filter || filter(i, k, s)) out.push({ space: n.id, i, k, side: s, level });
    }
  };
  switch (n.type) {
    case SpaceType.Hub: {
      const perch = g.nodes.find((p) => p.perchOf?.hub === n.id);
      const notPerch = (i: number, k: number, s: Side): boolean => {
        if (!perch || s !== perch.perchOf!.side) return true;
        return s === 0 || s === 2 ? i < perch.x0 || i >= perch.x0 + perch.w : k < perch.z0 || k >= perch.z0 + perch.d;
      };
      // Corners are left solid: the ring balcony's access ramps and cover sit there.
      const noCorner = (i: number, k: number, s: Side): boolean => {
        const ci = i === n.x0 || i === n.x0 + n.w - 1;
        const ck = k === n.z0 || k === n.z0 + n.d - 1;
        return !(ci && ck) && notPerch(i, k, s);
      };
      perim(L, undefined, noCorner);
      if (n.features.ring) perim(L + 1, undefined, noCorner);
      break;
    }
    case SpaceType.Atrium:
      perim(L);
      perim(L + 1, n.features.balconies);
      break;
    case SpaceType.Shaft: {
      perim(L);
      const top = n.features.top ?? 0;
      const lt = L + n.storeys - 1;
      // Landing row: the cells along side `top`.
      perim(lt, [0, 1, 2, 3], (i, k) => {
        if (top === 0) return k === n.z0;
        if (top === 2) return k === n.z0 + n.d - 1;
        if (top === 3) return i === n.x0;
        return i === n.x0 + n.w - 1;
      });
      break;
    }
    case SpaceType.PlatformField:
      perim(L);
      perim(L + 1);
      break;
    case SpaceType.Perch:
      perim(L, ([0, 1, 2, 3] as Side[]).filter((s) => s !== ((n.perchOf!.side + 2) % 4)));
      break;
    default:
      perim(L);
  }
  return out;
}

// ---- A* ------------------------------------------------------------------------------

/** Binary min-heap of state ids keyed by f, ties broken by insertion order. */
class Heap {
  private ids: number[] = [];
  private f: number[] = [];
  private ord: number[] = [];
  private n = 0;
  get size(): number {
    return this.ids.length;
  }
  push(id: number, f: number): void {
    this.ids.push(id);
    this.f.push(f);
    this.ord.push(this.n++);
    this.up(this.ids.length - 1);
  }
  pop(): number {
    const top = this.ids[0]!;
    const last = this.ids.length - 1;
    this.swap(0, last);
    this.ids.pop();
    this.f.pop();
    this.ord.pop();
    this.down(0);
    return top;
  }
  private less(a: number, b: number): boolean {
    const fa = this.f[a]!;
    const fb = this.f[b]!;
    return fa < fb || (fa === fb && this.ord[a]! < this.ord[b]!);
  }
  private swap(a: number, b: number): void {
    [this.ids[a], this.ids[b]] = [this.ids[b]!, this.ids[a]!];
    [this.f[a], this.f[b]] = [this.f[b]!, this.f[a]!];
    [this.ord[a], this.ord[b]] = [this.ord[b]!, this.ord[a]!];
  }
  private up(i: number): void {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(i, p)) break;
      this.swap(i, p);
      i = p;
    }
  }
  private down(i: number): void {
    for (;;) {
      const l = i * 2 + 1;
      const r = l + 1;
      let m = i;
      if (l < this.ids.length && this.less(l, m)) m = l;
      if (r < this.ids.length && this.less(r, m)) m = r;
      if (m === i) break;
      this.swap(i, m);
      i = m;
    }
  }
}

const TURN_COST = 0.6;
const RAMP_COST = 3.5;
const MAX_EXPANSIONS = 120_000;

/**
 * Route one connector between two rooms. Returns the path cells (first cell is outside
 * a door of `a`, last cell outside a door of `b`) and the two doors used.
 */
export function routeConnector(grid: CellGrid, g: MacroGraph, a: SpaceNode, b: SpaceNode, usedDoors: Set<string>): { cells: PathCell[]; doors: [Door, Door] } | null {
  const doorKey = (d: Door): string => `${d.space}:${d.i}:${d.k}:${d.side}:${d.level}`;
  const startDoors = doorSlots(a, g).filter((d) => !usedDoors.has(doorKey(d)));
  const goalDoors = doorSlots(b, g).filter((d) => !usedDoors.has(doorKey(d)));
  if (startDoors.length === 0 || goalDoors.length === 0) return null;

  const nState = grid.nx * grid.nz * grid.nl * 4;
  const gScore = new Float64Array(nState).fill(Infinity);
  const prev = new Int32Array(nState).fill(-1);
  const how = new Int8Array(nState); // 0 = step, 1 = ramp up, 2 = ramp down
  const closed = new Uint8Array(nState);
  const heap = new Heap();
  const sid = (i: number, k: number, l: number, dir: number): number => grid.idx(i, k, l) * 4 + dir;

  const goals = new Map<number, Door>();
  for (const d of goalDoors) {
    const oi = d.i + SIDE_DX[d.side];
    const ok = d.k + SIDE_DZ[d.side];
    if (grid.free(oi, ok, d.level)) goals.set(grid.idx(oi, ok, d.level), d);
  }
  if (goals.size === 0) return null;
  let hi = 0;
  let hk = 0;
  let hl = 0;
  for (const d of goalDoors) {
    hi += d.i;
    hk += d.k;
    hl += d.level;
  }
  hi /= goalDoors.length;
  hk /= goalDoors.length;
  hl /= goalDoors.length;
  const h = (i: number, k: number, l: number): number => Math.abs(i - hi) + Math.abs(k - hk) + Math.abs(l - hl) * 2;

  const startDoorOf = new Map<number, Door>();
  for (const d of startDoors) {
    const oi = d.i + SIDE_DX[d.side];
    const ok = d.k + SIDE_DZ[d.side];
    if (!grid.free(oi, ok, d.level)) continue;
    const s = sid(oi, ok, d.level, d.side);
    if (gScore[s]! === 0) continue;
    gScore[s] = 0;
    startDoorOf.set(s, d);
    heap.push(s, h(oi, ok, d.level));
  }

  let found = -1;
  let expansions = 0;
  while (heap.size > 0) {
    const s = heap.pop();
    if (closed[s]) continue;
    closed[s] = 1;
    if (++expansions > MAX_EXPANSIONS) break;
    const dir = s & 3;
    const cellIdx = s >> 2;
    const ii = cellIdx % grid.nx;
    const rest = (cellIdx - ii) / grid.nx;
    const kk = rest % grid.nz;
    const l = (rest - kk) / grid.nz;
    const i = ii + grid.i0;
    const k = kk + grid.k0;
    // A ramp's top (or foot) cell is sloped at its sides, so the path must carry straight
    // on after a ramp before it may turn or end at a door.
    const afterRamp = prev[s]! >= 0 && how[s] !== 0;
    if (goals.has(cellIdx) && !afterRamp) {
      found = s;
      break;
    }
    const g0 = gScore[s]!;
    for (let nd = 0; nd < 4; nd++) {
      if (nd === (dir + 2) % 4) continue;
      if (afterRamp && nd !== dir) continue;
      const dx = SIDE_DX[nd as Side];
      const dz = SIDE_DZ[nd as Side];
      const turn = nd === dir ? 0 : TURN_COST;
      // Step.
      const si = i + dx;
      const sk = k + dz;
      if (grid.free(si, sk, l)) {
        const t = sid(si, sk, l, nd);
        const cost = g0 + 1 + turn;
        if (cost < gScore[t]!) {
          gScore[t] = cost;
          prev[t] = s;
          how[t] = 0;
          heap.push(t, cost + h(si, sk, l));
        }
      }
      // Ramp up / down: two cells straight on.
      const ri = i + dx * 2;
      const rk = k + dz * 2;
      for (const up of [true, false]) {
        const lo = up ? l : l - 1;
        if (lo < 0 || lo + 1 >= grid.nl) continue;
        if (!(grid.free(si, sk, lo) && grid.free(si, sk, lo + 1) && grid.free(ri, rk, lo) && grid.free(ri, rk, lo + 1))) continue;
        const nl = up ? l + 1 : l - 1;
        const t = sid(ri, rk, nl, nd);
        const cost = g0 + RAMP_COST + turn;
        if (cost < gScore[t]!) {
          gScore[t] = cost;
          prev[t] = s;
          how[t] = up ? 1 : 2;
          heap.push(t, cost + h(ri, rk, nl));
        }
      }
    }
  }
  if (found < 0) return null;

  // Reconstruct.
  const decode = (s: number): [number, number, number, number] => {
    const dir = s & 3;
    const cellIdx = s >> 2;
    const ii = cellIdx % grid.nx;
    const rest = (cellIdx - ii) / grid.nx;
    const kk = rest % grid.nz;
    const l = (rest - kk) / grid.nz;
    return [ii + grid.i0, kk + grid.k0, l, dir];
  };
  const chain: number[] = [];
  for (let s = found; s >= 0; s = prev[s]!) chain.push(s);
  chain.reverse();
  const cells: PathCell[] = [];
  for (let c = 0; c < chain.length; c++) {
    const [i, k, l, dir] = decode(chain[c]!);
    const mv = c === 0 ? 0 : how[chain[c]!]!;
    if (mv === 0) {
      cells.push({ i, k, level: l });
    } else {
      const up = mv === 1;
      const lo = up ? l - 1 : l;
      const d = dir as Side;
      const mi = i - SIDE_DX[d];
      const mk = k - SIDE_DZ[d];
      // `ramp.dir` is the direction of ascent; part 0 is the low cell.
      const rise: Side = up ? d : (((d + 2) % 4) as Side);
      cells.push({ i: mi, k: mk, level: lo, ramp: { dir: rise, up, part: up ? 0 : 1 } });
      cells.push({ i, k, level: lo, ramp: { dir: rise, up, part: up ? 1 : 0 } });
    }
  }
  const startDoor = startDoorOf.get(chain[0]!)!;
  const endDoor = goals.get(found >> 2)!;
  return { cells, doors: [startDoor, endDoor] };
}

/** Route every macro edge; shortest edges first so long ones route around them. */
export function routeAll(grid: CellGrid, g: MacroGraph): Connector[] {
  const order = g.edges.map((e, idx) => ({ e, idx }));
  const dist = (e: (typeof order)[number]['e']): number => {
    const a = g.nodes[e.a]!;
    const b = g.nodes[e.b]!;
    return Math.abs(a.x0 + a.w / 2 - (b.x0 + b.w / 2)) + Math.abs(a.z0 + a.d / 2 - (b.z0 + b.d / 2));
  };
  order.sort((x, y) => dist(x.e) - dist(y.e) || x.idx - y.idx);
  const used = new Set<string>();
  const out: Connector[] = [];
  for (const { e, idx } of order) {
    const a = g.nodes[e.a]!;
    const b = g.nodes[e.b]!;
    const r = routeConnector(grid, g, a, b, used);
    if (!r) throw new GenError('route', `no path ${a.type}#${a.id} -> ${b.type}#${b.id}`);
    const owner = 1000 + out.length;
    for (const c of r.cells) {
      grid.set(c.i, c.k, c.level, owner);
      if (c.ramp) grid.set(c.i, c.k, c.level + 1, owner);
    }
    for (const d of r.doors) used.add(`${d.space}:${d.i}:${d.k}:${d.side}:${d.level}`);
    out.push({ edge: idx, kind: e.kind, cells: r.cells, doors: r.doors, stairs: false });
  }
  return out;
}
