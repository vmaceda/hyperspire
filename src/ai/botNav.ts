/**
 * Shared navigation for every bot on a map, built on the generator's nav graph.
 *
 * - A* over walk, climb, drop, jump-pad, gap and teleport edges. Every pad and gap edge
 *   was proven by simulating the real player controller when the map was generated,
 *   so a bot that reproduces the technique lands where the edge says.
 * - Paths come back with the edge kind used to reach each node, so the brain knows
 *   when to run, jump a gap, stand still on a pad or walk into a teleporter.
 * - Path queries are cached (bounded, oldest out): bots mostly travel between the same
 *   item, spawn and perch nodes.
 * - Nodes inside damaging zones (molten pools) cost 30 s extra, so paths avoid them.
 *
 * Costs are seconds of travel (the generator's estimate); the heuristic is straight-line
 * distance at 12 m/s, which never overestimates (top ground speed is 9.5 m/s, so only
 * pads and dodges beat it, and those edges cost their real airtime).
 */
import { NavEdgeKind } from '../world/gen/types';
import type { NavGraph } from '../world/nav/navGraph';
import type { JumpPadDef, ZoneDef } from '../world/level';

/** Spatial hash over nav nodes for nearest-node queries (4 m buckets). */
export class NodeIndex {
  private readonly buckets = new Map<number, number[]>();
  constructor(private readonly nav: NavGraph) {
    for (let v = 0; v < nav.count; v++) {
      const k = this.key(Math.floor(nav.x(v) / 4), Math.floor(nav.z(v) / 4));
      let b = this.buckets.get(k);
      if (!b) this.buckets.set(k, (b = []));
      b.push(v);
    }
  }
  private key(a: number, b: number): number {
    return (a + 32768) * 65536 + (b + 32768);
  }
  /** Nearest node to a point, preferring nodes at or just below the feet. -1 if none within ~6 m. */
  nearest(x: number, y: number, z: number): number {
    const a = Math.floor(x / 4);
    const b = Math.floor(z / 4);
    let best = -1;
    let bd = Infinity;
    for (let da = -1; da <= 1; da++) {
      for (let db = -1; db <= 1; db++) {
        const ids = this.buckets.get(this.key(a + da, b + db));
        if (!ids) continue;
        for (const v of ids) {
          const dy = this.nav.y(v) - y;
          if (dy > 1.5 || dy < -3) continue;
          const d = Math.hypot(this.nav.x(v) - x, this.nav.z(v) - z) + Math.abs(dy) * 2;
          if (d < bd) {
            bd = d;
            best = v;
          }
        }
      }
    }
    return best;
  }
}

export interface NavPath {
  nodes: number[];
  /** Edge kind used to arrive at nodes[i] (kinds[0] is unused). */
  kinds: number[];
}

const EMPTY: NavPath = { nodes: [], kinds: [] };
const CACHE_SIZE = 512;

export class BotNav {
  readonly index: NodeIndex;
  /** 1 for nodes inside a damaging zone (molten pools). */
  readonly hazard: Uint8Array;
  /** Live Remix: edges blocked by the current arena state (null = none). */
  private blocked: Uint8Array | null = null;
  /** Bumped when the blocked set changes, so brains know to re-path. */
  version = 0;
  /** High, open nodes worth holding (tower roofs, perches): top of the height range. */
  readonly perches: number[] = [];
  private readonly g: Float64Array;
  private readonly came: Int32Array;
  private readonly cameKind: Int8Array;
  private readonly closed: Uint8Array;
  private readonly stamp: Uint32Array;
  private gen = 0;
  // Binary heap storage, reused between queries (no allocation per query beyond the result).
  private heap = new Int32Array(1024);
  private heapF = new Float64Array(1024);
  private heapN = 0;
  private readonly cache = new Map<number, NavPath>();
  /**
   * Gap technique per gap edge (key a * 2^20 + b): 0 hop, 1 jump + double jump,
   * 2 dodge + double jump, -1 none landed. Planned once by simulation (bot.ts planGap).
   */
  readonly gapPlan = new Map<number, number>();
  /** Query statistics (for the perf overlay and tests). */
  queries = 0;
  cacheHits = 0;

  constructor(
    readonly nav: NavGraph,
    /** Nodes worth visiting: items and spawns (all in the main component). */
    readonly goals: number[],
    zones: ZoneDef[] = [],
    /** Jump pads: a pad edge starts at the node nearest the pad, the bot walks to the pad itself. */
    readonly pads: JumpPadDef[] = [],
  ) {
    this.index = new NodeIndex(nav);
    const n = nav.count;
    this.hazard = new Uint8Array(n);
    for (const z of zones) {
      if (!z.damagePerSecond) continue;
      for (let v = 0; v < n; v++) {
        const x = nav.x(v);
        const y = nav.y(v) + 0.1;
        const zz = nav.z(v);
        if (x >= z.min[0] - 0.5 && x <= z.max[0] + 0.5 && y >= z.min[1] && y <= z.max[1] + 0.5 && zz >= z.min[2] - 0.5 && zz <= z.max[2] + 0.5) this.hazard[v] = 1;
      }
    }
    this.g = new Float64Array(n);
    this.came = new Int32Array(n);
    this.cameKind = new Int8Array(n);
    this.closed = new Uint8Array(n);
    this.stamp = new Uint32Array(n);
    // Perches: nodes in the top 15% of heights that are reachable (have an outgoing edge).
    if (n) {
      const ys: number[] = [];
      for (let v = 0; v < n; v++) if (nav.out[v]!.length) ys.push(nav.y(v));
      ys.sort((a, b) => a - b);
      const cut = ys[Math.floor(ys.length * 0.85)] ?? Infinity;
      for (let v = 0; v < n; v++) if (nav.out[v]!.length && nav.y(v) >= cut && !this.hazard[v]) this.perches.push(v);
    }
  }

  /** Jump pad nearest a nav node (within 2 m), or null. */
  padNear(v: number): JumpPadDef | null {
    const x = this.nav.x(v);
    const y = this.nav.y(v);
    const z = this.nav.z(v);
    let best: JumpPadDef | null = null;
    let bd = 2;
    for (const p of this.pads) {
      const d = Math.hypot(p.pos[0] - x, p.pos[2] - z) + Math.abs(p.pos[1] - y);
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
    return best;
  }

  private push(v: number, f: number): void {
    if (this.heapN === this.heap.length) {
      const h = new Int32Array(this.heap.length * 2);
      h.set(this.heap);
      const hf = new Float64Array(this.heap.length * 2);
      hf.set(this.heapF);
      this.heap = h;
      this.heapF = hf;
    }
    const heap = this.heap;
    const hf = this.heapF;
    let i = this.heapN++;
    heap[i] = v;
    hf[i] = f;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (hf[p]! <= hf[i]!) break;
      const tv = heap[p]!;
      heap[p] = heap[i]!;
      heap[i] = tv;
      const tf = hf[p]!;
      hf[p] = hf[i]!;
      hf[i] = tf;
      i = p;
    }
  }

  private pop(): number {
    const heap = this.heap;
    const hf = this.heapF;
    const top = heap[0]!;
    const n = --this.heapN;
    if (n > 0) {
      heap[0] = heap[n]!;
      hf[0] = hf[n]!;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < n && hf[l]! < hf[m]!) m = l;
        if (r < n && hf[r]! < hf[m]!) m = r;
        if (m === i) break;
        const tv = heap[m]!;
        heap[m] = heap[i]!;
        heap[i] = tv;
        const tf = hf[m]!;
        hf[m] = hf[i]!;
        hf[i] = tf;
        i = m;
      }
    }
    return top;
  }

  /** Live Remix: plan around these blocked edges from now on (drops cached paths). */
  setBlocked(blocked: Uint8Array | null): void {
    this.blocked = blocked;
    this.cache.clear();
    this.version++;
  }

  /** Shortest path a -> b. The result is shared (cached): do not modify it. */
  path(a: number, b: number): NavPath {
    this.queries++;
    if (a < 0 || b < 0) return EMPTY;
    const key = a * 1048576 + b;
    const hit = this.cache.get(key);
    if (hit) {
      this.cacheHits++;
      return hit;
    }
    const p = this.search(a, b);
    if (this.cache.size >= CACHE_SIZE) this.cache.delete(this.cache.keys().next().value!);
    this.cache.set(key, p);
    return p;
  }

  private search(a: number, b: number): NavPath {
    const nav = this.nav;
    const gen = ++this.gen;
    this.heapN = 0;
    const bx = nav.x(b);
    const by = nav.y(b);
    const bz = nav.z(b);
    const h = (v: number): number => Math.hypot(nav.x(v) - bx, nav.y(v) - by, nav.z(v) - bz) / 12;
    this.stamp[a] = gen;
    this.g[a] = 0;
    this.came[a] = -1;
    this.cameKind[a] = 0;
    this.closed[a] = 0;
    this.push(a, h(a));
    let expanded = 0;
    while (this.heapN > 0 && expanded < 30000) {
      const v = this.pop();
      if (this.closed[v] && this.stamp[v] === gen) continue;
      this.closed[v] = 1;
      expanded++;
      if (v === b) break;
      const outs = nav.out[v]!;
      for (let k = 0; k < outs.length; k++) {
        const e = outs[k]!;
        if (this.blocked && this.blocked[e]) continue;
        const w = nav.edges[e * 3 + 1]!;
        // Gap edges no technique could land from a standing start are skipped.
        if (nav.edges[e * 3 + 2] === NavEdgeKind.Gap && this.gapPlan.get(v * 1048576 + w) === -1) continue;
        const ng = this.g[v]! + nav.cost[e]! + (this.hazard[w] ? 30 : 0);
        if (this.stamp[w] !== gen) {
          this.stamp[w] = gen;
          this.g[w] = Infinity;
          this.closed[w] = 0;
        }
        if (ng < this.g[w]!) {
          this.g[w] = ng;
          this.came[w] = v;
          this.cameKind[w] = nav.edges[e * 3 + 2]!;
          this.push(w, ng + h(w));
        }
      }
    }
    if (this.stamp[b] !== gen || this.g[b] === Infinity) return EMPTY;
    const nodes: number[] = [];
    const kinds: number[] = [];
    for (let v = b; v !== -1; v = this.came[v]!) {
      nodes.push(v);
      kinds.push(this.cameKind[v]!);
    }
    nodes.reverse();
    kinds.reverse();
    return { nodes, kinds };
  }

  /** Travel-time estimate between two nodes without a search (seconds). */
  roughTime(a: number, b: number): number {
    const nav = this.nav;
    return Math.hypot(nav.x(a) - nav.x(b), (nav.y(a) - nav.y(b)) * 2, nav.z(a) - nav.z(b)) / 7;
  }
}

export { NavEdgeKind };
