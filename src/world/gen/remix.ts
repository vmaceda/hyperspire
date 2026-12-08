/**
 * Live Remix planning (Phase 5). Picks moving elements for a generated arena and a few
 * arena states (which elements are active), and proves every state safe on the nav
 * graph before the match ever sees it:
 *
 *   Gate    a slab that rises out of a corridor floor and blocks the corridor.
 *   Riser   a 4 x 4 m block in an open floor that lifts 2.4 m (cover, or a perch).
 *   Bridge  a deck that slides out across a hub pit (a new route; it blocks nothing).
 *
 * Safety ("a remix never strands a player or bot"): every node that is mutually
 * reachable with the spawns in the base layout must stay mutually reachable in each
 * state, AND in the union of each pair of consecutive states (elements move for about
 * a second, so mid-transition both layouts' blockers can be up at once). Nodes on top
 * of a raised riser are the one exception: they are sources only (you can always drop
 * off a 2.4 m block), never targets.
 *
 * Elements that would break this are dropped from the state, greedily. Uses its own
 * RNG stream, so the rest of the map is unchanged by it.
 */
import type { Rng } from '../../core/rng';
import { RemixKind, type LevelDef, type RemixElement, type RemixPlan, type Vec3 } from '../level';
import type { NavGraph } from '../nav/navGraph';
import { CELL, STOREY, type ItemDef, type PathCell, type SpawnDef, type WalkRegion } from './types';

export const remixTunables = {
  /** Number of arena states, including the starting layout. */
  states: 4,
  maxGatesPerState: 2,
  maxRisersPerState: 2,
  riserHeight: 2.4,
  riserHalf: 2,
  gateHeight: 3.4,
  gateThickness: 0.6,
  bridgeHalfWidth: 1.5,
  /** Keep elements this far (m, horizontal) from items, spawns, pads and teleporters. */
  clearance: 4,
  /** Chance each element is considered for a state (before the caps and safety). */
  activeChance: 0.5,
};

export interface RemixInput {
  nav: NavGraph;
  level: LevelDef;
  items: ItemDef[];
  spawns: SpawnDef[];
  connectors: { kind: string; cells: PathCell[] }[];
  regions: WalkRegion[];
  /** Space type per space id (hub/field floors get risers). */
  spaceType: (space: number) => string;
  rng: Rng;
}

interface Candidate {
  el: RemixElement;
}

export function planRemix(inp: RemixInput): RemixPlan | null {
  const T = remixTunables;
  const { nav, level, rng } = inp;
  const points: [number, number, number][] = [
    ...inp.items.map((i) => i.pos),
    ...inp.spawns.map((s) => s.pos),
    ...level.pads.map((p) => p.pos),
    ...level.teleporters.map((t) => t.pos),
    ...level.teleporters.map((t) => t.exit),
  ];
  const clear = (x: number, y: number, z: number, r: number): boolean =>
    points.every((p) => Math.abs(p[1] - y) > 4 || Math.hypot(p[0] - x, p[2] - z) > r);
  /** True when no static box or ramp intersects the volume (open interval on y). */
  const empty = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean => {
    for (const b of level.boxes) if (b.min[0] < x1 && b.max[0] > x0 && b.min[1] < y1 && b.max[1] > y0 && b.min[2] < z1 && b.max[2] > z0) return false;
    for (const b of level.ramps) if (b.min[0] < x1 && b.max[0] > x0 && b.min[1] < y1 && b.max[1] > y0 && b.min[2] < z1 && b.max[2] > z0) return false;
    return true;
  };
  const floorAt = (x: number, y: number, z: number): boolean =>
    level.boxes.some((b) => Math.abs(b.max[1] - y) < 0.01 && x >= b.min[0] && x <= b.max[0] && z >= b.min[2] && z <= b.max[2]);

  const cands: Candidate[] = [];

  // ---- Gates: the middle cell of each corridor long enough to have one ----
  for (const c of inp.connectors) {
    if (c.cells.length < 3) continue;
    const m = Math.floor(c.cells.length / 2);
    const a = c.cells[m - 1]!;
    const p = c.cells[m]!;
    const b = c.cells[m + 1]!;
    if (p.ramp || a.ramp || b.ramp || a.level !== p.level || b.level !== p.level) continue;
    const alongX = a.k === p.k && b.k === p.k;
    const alongZ = a.i === p.i && b.i === p.i;
    if (!alongX && !alongZ) continue; // a corner: no clean slab
    const y = p.level * STOREY;
    const cx = (p.i + 0.5) * CELL;
    const cz = (p.k + 0.5) * CELL;
    if (!clear(cx, y, cz, T.clearance)) continue;
    const t = T.gateThickness / 2;
    const min: Vec3 = alongX ? [cx - t, y - 0.2, p.k * CELL] : [p.i * CELL, y - 0.2, cz - t];
    const max: Vec3 = alongX ? [cx + t, y + T.gateHeight, (p.k + 1) * CELL] : [(p.i + 1) * CELL, y + T.gateHeight, cz + t];
    cands.push({ el: { kind: RemixKind.Gate, min, max, travel: T.gateHeight + 0.2, edges: [], nodes: [] } });
  }

  // ---- Risers: open hub and field floors, on a 4 m grid, clear of everything ----
  const h = T.riserHalf;
  for (const r of inp.regions) {
    if (r.tag !== 'floor') continue;
    const st = inp.spaceType(r.space);
    if (st !== 'hub' && st !== 'field') continue;
    const spots: [number, number][] = [];
    for (let x = r.min[0] + h + 3; x <= r.max[0] - h - 3; x += 4) for (let z = r.min[1] + h + 3; z <= r.max[1] - h - 3; z += 4) spots.push([x, z]);
    rng.shuffle(spots);
    let took = 0;
    for (const [x, z] of spots) {
      if (took >= 2) break;
      const y = r.y;
      if (!clear(x, y, z, T.clearance + h)) continue;
      if (!empty(x - h - 0.4, y + 0.05, z - h - 0.4, x + h + 0.4, y + T.riserHeight + 0.8, z + h + 0.4)) continue;
      if (![[-h, -h], [h, -h], [-h, h], [h, h]].every(([dx, dz]) => floorAt(x + dx!, y, z + dz!))) continue;
      cands.push({ el: { kind: RemixKind.Riser, min: [x - h, y - 3, z - h], max: [x + h, y + T.riserHeight, z + h], travel: T.riserHeight, edges: [], nodes: [] } });
      took++;
    }
  }

  // ---- Bridges: a deck across each hub pit, at hub floor height ----
  for (const r of inp.regions) {
    if (r.tag !== 'pit') continue;
    const y = r.y + STOREY;
    const cz = (r.min[1] + r.max[1]) / 2;
    const w = T.bridgeHalfWidth;
    if (!empty(r.min[0], y - 0.4, cz - w, r.max[0], y + 3, cz + w)) continue;
    cands.push({ el: { kind: RemixKind.Bridge, min: [r.min[0], y - 0.4, cz - w], max: [r.max[0], y, cz + w], travel: r.max[0] - r.min[0], edges: [], nodes: [] } });
  }
  if (!cands.length) return null;
  // Masks are 31-bit: keep a random 30 when a big map offers more.
  if (cands.length > 30) {
    rng.shuffle(cands);
    cands.length = 30;
  }

  // ---- Nav effect of each candidate when active ----
  // An edge is blocked if the straight line between its ends (at chest height) passes
  // through the element's box grown by a body radius. Arced jumps are tested on the
  // same straight line, which errs towards blocking (stricter validation, never looser).
  const E = nav.cost.length;
  const R = 0.45;
  for (const { el } of cands) {
    const x0 = el.min[0] - R;
    const z0 = el.min[2] - R;
    const x1 = el.max[0] + R;
    const z1 = el.max[2] + R;
    // Whole swept volume, so a moving element is covered too (bridges slide sideways).
    const y0 = el.kind === RemixKind.Bridge ? el.min[1] - 0.1 : el.max[1] - el.travel - 0.1;
    const y1 = el.max[1] + 0.1;
    for (let e = 0; e < E; e++) {
      const a = nav.edges[e * 3]!;
      const b = nav.edges[e * 3 + 1]!;
      for (let s = 0; s <= 8; s++) {
        const t = s / 8;
        const x = nav.x(a) + (nav.x(b) - nav.x(a)) * t;
        const y = nav.y(a) + (nav.y(b) - nav.y(a)) * t + 0.9;
        const z = nav.z(a) + (nav.z(b) - nav.z(a)) * t;
        if (x > x0 && x < x1 && z > z0 && z < z1 && y > y0 && y < y1) {
          el.edges.push(e);
          break;
        }
      }
    }
    if (el.kind !== RemixKind.Bridge) {
      // Nodes on the footprint: on top of a raised riser, or inside a closed gate's slot
      // (a body there is pushed out as it closes). Neither is a target while active.
      for (let v = 0; v < nav.count; v++) {
        const x = nav.x(v);
        const z = nav.z(v);
        if (x > x0 && x < x1 && z > z0 && z < z1 && Math.abs(nav.y(v) - el.max[1] + el.travel) < 0.8) el.nodes.push(v);
      }
      // Riser: edges leaving the top stay usable (you can always step or drop off).
      if (el.kind === RemixKind.Riser) {
        const on = new Set(el.nodes);
        el.edges = el.edges.filter((e) => !on.has(nav.edges[e * 3]!));
      }
    }
    // A bridge only adds a route: it blocks nothing the nav graph knows about, except
    // what passes through its deck (drops into the pit under it).
  }

  // ---- Validation ----
  const blocked = new Uint8Array(E);
  const excluded = new Uint8Array(nav.count);
  const fwd = new Uint8Array(nav.count);
  const rev = new Uint8Array(nav.count);
  const inEdges: number[][] = Array.from({ length: nav.count }, () => []);
  for (let e = 0; e < E; e++) inEdges[nav.edges[e * 3 + 1]!]!.push(e);
  const root = inp.spawns[0]?.node ?? 0;
  const stack: number[] = [];
  const flood = (seen: Uint8Array, forward: boolean): void => {
    seen.fill(0);
    stack.length = 0;
    stack.push(root);
    seen[root] = 1;
    while (stack.length) {
      const v = stack.pop()!;
      const list = forward ? nav.out[v]! : inEdges[v]!;
      for (const e of list) {
        if (blocked[e]) continue;
        const w = nav.edges[e * 3 + (forward ? 1 : 0)]!;
        if (!seen[w]) {
          seen[w] = 1;
          stack.push(w);
        }
      }
    }
  };
  const elements = cands.map((c) => c.el);
  const apply = (mask: number): void => {
    blocked.fill(0);
    excluded.fill(0);
    for (let i = 0; i < elements.length; i++) {
      if (!(mask & (1 << i))) continue;
      for (const e of elements[i]!.edges) blocked[e] = 1;
      for (const v of elements[i]!.nodes) excluded[v] = 1;
    }
  };
  apply(0);
  flood(fwd, true);
  flood(rev, false);
  const base = new Uint8Array(nav.count);
  for (let v = 0; v < nav.count; v++) base[v] = fwd[v]! & rev[v]!;
  const safe = (mask: number): boolean => {
    apply(mask);
    flood(fwd, true);
    flood(rev, false);
    for (let v = 0; v < nav.count; v++) if (base[v] && !excluded[v] && !(fwd[v] && rev[v])) return false;
    return true;
  };

  // ---- States: greedy random subsets, each safe alone and with its predecessor ----
  const states = [0];
  const idx = elements.map((_, i) => i);
  for (let s = 1; s < T.states; s++) {
    rng.shuffle(idx);
    const prev = states[s - 1]!;
    let mask = 0;
    let gates = 0;
    let risers = 0;
    for (const i of idx) {
      // About half the elements change per state, so each remix reads as a new layout.
      if (!rng.chance(T.activeChance)) continue;
      const k = elements[i]!.kind;
      if (k === RemixKind.Gate && gates >= T.maxGatesPerState) continue;
      if (k === RemixKind.Riser && risers >= T.maxRisersPerState) continue;
      const m = mask | (1 << i);
      // The last state also hands back to the first (the cycle wraps).
      if (!safe(m) || !safe(m | prev) || (s === T.states - 1 && !safe(m | states[0]!))) continue;
      mask = m;
      if (k === RemixKind.Gate) gates++;
      if (k === RemixKind.Riser) risers++;
    }
    // Never a no-op remix: flip one element if the draw repeated the previous state.
    if (mask === prev) {
      for (const i of idx) {
        const m = mask ^ (1 << i);
        if (safe(m) && safe(m | prev) && (s < T.states - 1 || safe(m | states[0]!))) {
          mask = m;
          break;
        }
      }
    }
    states.push(mask);
  }

  // Keep only elements some state uses; renumber the masks.
  const used = elements.map((_, i) => states.some((m) => m & (1 << i)));
  const remap = new Map<number, number>();
  const kept: RemixElement[] = [];
  elements.forEach((el, i) => {
    if (!used[i]) return;
    remap.set(i, kept.length);
    kept.push(el);
  });
  if (!kept.length) return null;
  const out = states.map((m) => {
    let r = 0;
    for (const [from, to] of remap) if (m & (1 << from)) r |= 1 << to;
    return r;
  });
  return { elements: kept, states: out };
}
