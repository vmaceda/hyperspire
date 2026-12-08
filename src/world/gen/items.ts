/**
 * Item and spawn placement on the validated nav graph (only nodes in the main strongly
 * connected component, so everything placed is reachable from everywhere).
 *
 *   Weapons     contested spots: nodes with the best closeness (lowest mean path cost
 *               to a spread of probe nodes), kept apart from each other.
 *   Power-ups   high-risk, high-visibility spots: exposed tags (tower roofs, platforms,
 *               ledges, pits, the ring island) weighted by how many sample points can
 *               see them.
 *   Pickups     health, armour and ammo by farthest-point sampling on path distance
 *               (a distance field from everything already placed).
 *   Spawns      chosen inside a band of path distance to the nearest weapon, so the
 *               spread across spawns is at most 15 percent, then spread apart.
 */
import type { Rng } from '../../core/rng';
import { makeRayHit, type CollisionWorld } from '../collision';
import type { ModeRules } from './config';
import { dijkstra, type NavGraph } from '../nav/navGraph';
import { NavEdgeKind, type ItemDef, type ItemKind, type SpawnDef, type WalkRegion } from './types';

export interface ItemInput {
  nav: NavGraph;
  main: Uint8Array;
  world: CollisionWorld;
  regions: WalkRegion[];
  rules: ModeRules;
  rng: Rng;
  team: boolean;
  /** Restrict spawns to these spaces (Gauntlet: the first room). */
  spawnSpaces?: number[];
  fairness: number;
}

export interface ItemResult {
  items: ItemDef[];
  spawns: SpawnDef[];
  fairness: number;
}

const EXPOSED: Record<WalkRegion['tag'], number> = {
  roof: 3,
  platform: 2.2,
  ledge: 2,
  pit: 1.8,
  ring: 1.4,
  balcony: 1.2,
  bridge: 1.2,
  floor: 1,
  perch: 0.6,
  corridor: 0.3,
};

export function placeItems(inp: ItemInput): ItemResult {
  const { nav, main, rng, rules } = inp;
  const n = nav.count;
  const tagOf = nodeTags(nav, inp.regions);
  // Open interior nodes: on flat ground with four walk neighbours.
  const walkNb = new Uint8Array(n);
  for (let e = 0; e < nav.cost.length; e++) if (nav.edges[e * 3 + 2] === NavEdgeKind.Walk) walkNb[nav.edges[e * 3]!]!++;
  const cand: number[] = [];
  for (let v = 0; v < n; v++) if (main[v] && walkNb[v]! >= 4 && nav.nodeNy[v]! > 0.99) cand.push(v);
  if (cand.length < 20) throw new Error('items: too few open nodes');

  const items: ItemDef[] = [];
  const taken: number[] = [];
  const far = (v: number, minD: number): boolean => taken.every((t) => Math.hypot(nav.x(t) - nav.x(v), nav.y(t) - nav.y(v), nav.z(t) - nav.z(v)) >= minD);
  const put = (kind: ItemKind, v: number, slot: number): void => {
    items.push({ kind, pos: [nav.x(v), nav.y(v), nav.z(v)], slot, node: v });
    taken.push(v);
  };

  // ---- Closeness from probe nodes (farthest-point spread) ----
  const probes = farthestPoints(nav, cand, 14);
  const sum = new Float64Array(n);
  for (const p of probes) {
    const d = dijkstra(nav, [p]);
    for (const v of cand) sum[v] = sum[v]! + Math.min(d[v]!, 1e6);
  }
  const central = cand.slice().sort((a, b) => sum[a]! - sum[b]! || a - b);

  // ---- Weapons ----
  // The slot is the weapon id (1-12). The most central weapon spot holds the power weapon
  // (Prism Rail, slot 9); the others get a seeded shuffle of the standard arsenal, so each
  // seed brings its own subset of the twelve. Slot 2 (Tally Pistol) gives Twin Tally.
  const arsenal = [2, 3, 4, 5, 6, 7, 8, 10, 11, 12];
  rng.shuffle(arsenal);
  const slots = [9, ...arsenal];
  let wi = 0;
  for (const minD of [16, 12, 8]) {
    for (const v of central) {
      if (items.filter((i) => i.kind === 'weapon').length >= rules.weapons) break;
      if (!far(v, minD)) continue;
      // Skip from the very centre occasionally so maps are not all hub-only.
      if (rng.chance(0.25)) continue;
      put('weapon', v, slots[wi % slots.length]!);
      wi++;
    }
    if (items.filter((i) => i.kind === 'weapon').length >= rules.weapons) break;
  }

  // ---- Power-ups and the mega: exposure x visibility ----
  const hit = makeRayHit();
  const viewers = farthestPoints(nav, cand, 40);
  const score = (v: number): number => {
    let vis = 0;
    for (const w of viewers) if (inp.world.lineOfSight(nav.x(v), nav.y(v) + 1, nav.z(v), nav.x(w), nav.y(w) + 1.6, nav.z(w), hit)) vis++;
    return (EXPOSED[tagOf[v]!] ?? 1) * (1 + vis);
  };
  // Evaluate a spread subset (scoring every node would cost too many rays).
  const pool = farthestPoints(nav, cand, 90);
  const scored = pool.map((v) => ({ v, s: score(v) })).sort((a, b) => b.s - a.s || a.v - b.v);
  let pu = 0;
  for (const { v } of scored) {
    if (pu >= rules.powerups + 1) break;
    if (!far(v, 18)) continue;
    if (pu < rules.powerups) put('powerup', v, pu);
    else put('mega', v, 0);
    pu++;
  }

  // ---- Spawns: fair distance band to the nearest weapon ----
  const wNodes = items.filter((i) => i.kind === 'weapon').map((i) => i.node);
  const dW = dijkstra(nav, wNodes);
  let spawnCand = cand.filter((v) => tagOf[v] !== 'ledge' && tagOf[v] !== 'roof' && dW[v]! < 1e6 && dW[v]! >= 0.6);
  if (inp.spawnSpaces) spawnCand = spawnCand.filter((v) => inp.spawnSpaces!.includes(nav.nodeSpace[v]!));
  const sortedD = spawnCand.map((v) => dW[v]!).sort((a, b) => a - b);
  let spawnNodes: number[] = [];
  const want = rules.spawns;
  // Wider bands (in metres) sit further out; spacing relaxes only if no band fits.
  search: for (const spacing of [7, 5.5]) {
    for (const q of [0.5, 0.6, 0.7, 0.4, 0.8, 0.9, 0.3, 0.2]) {
      const d0 = sortedD[Math.floor(q * (sortedD.length - 1))];
      if (d0 === undefined) break search;
      const band = spawnCand.filter((v) => dW[v]! >= d0 && dW[v]! <= d0 * (1 + inp.fairness) && far(v, 4));
      const picked = farthestPoints(nav, band, want, spacing);
      if (picked.length >= want) {
        spawnNodes = picked;
        break search;
      }
      if (picked.length > spawnNodes.length) spawnNodes = picked;
    }
  }
  if (spawnNodes.length < Math.min(want, 1)) throw new Error('spawns: none');
  if (spawnNodes.length < want) throw new Error(`spawns: only ${spawnNodes.length} of ${want} in a fair band`);
  const sd = spawnNodes.map((v) => dW[v]!);
  const fairness = Math.max(...sd) / Math.min(...sd) - 1;
  for (const v of spawnNodes) taken.push(v);

  // ---- Health, armour, ammo: farthest-point on path distance from everything placed ----
  const dField = dijkstra(nav, taken);
  const pickups: [ItemKind, number][] = [
    ['health', rules.health],
    ['armor', rules.armor],
    ['ammo', rules.ammo],
  ];
  const order: ItemKind[] = [];
  for (const [k, c] of pickups) for (let i = 0; i < c; i++) order.push(k);
  // Interleave kinds so each spreads across the map.
  rng.shuffle(order);
  for (const kind of order) {
    let best = -1;
    let bd = -1;
    for (const v of cand) {
      const d = dField[v]!;
      if (d < 1e6 && d > bd) {
        bd = d;
        best = v;
      }
    }
    if (best < 0) break;
    put(kind, best, 0);
    const d = dijkstra(nav, [best], false, undefined, dField);
    for (let v = 0; v < n; v++) if (d[v]! < dField[v]!) dField[v] = d[v]!;
  }

  // ---- Spawn facing: toward the map's centre, preferring a clear view ----
  let cx = 0;
  let cz = 0;
  for (const v of cand) {
    cx += nav.x(v);
    cz += nav.z(v);
  }
  cx /= cand.length;
  cz /= cand.length;
  const yaws = [0, -Math.PI / 2, Math.PI, Math.PI / 2];
  const fw: [number, number][] = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
  const spawns: SpawnDef[] = spawnNodes.map((v) => {
    const x = nav.x(v);
    const y = nav.y(v);
    const z = nav.z(v);
    const opts = [0, 1, 2, 3].sort((a, b) => fw[b]![0] * (cx - x) + fw[b]![1] * (cz - z) - (fw[a]![0] * (cx - x) + fw[a]![1] * (cz - z)));
    const clear = opts.find((o) => inp.world.lineOfSight(x, y + 1.6, z, x + fw[o]![0] * 5, y + 1.6, z + fw[o]![1] * 5, hit)) ?? opts[0]!;
    return { pos: [x, y, z], yaw: yaws[clear]!, node: v, team: -1 };
  });
  if (inp.team) {
    // Two sides along the map's longer axis.
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const s of spawns) {
      minX = Math.min(minX, s.pos[0]);
      maxX = Math.max(maxX, s.pos[0]);
      minZ = Math.min(minZ, s.pos[2]);
      maxZ = Math.max(maxZ, s.pos[2]);
    }
    const axis = maxX - minX >= maxZ - minZ ? 0 : 2;
    const sorted = spawns.slice().sort((a, b) => a.pos[axis]! - b.pos[axis]!);
    sorted.forEach((s, i) => (s.team = i < sorted.length / 2 ? 0 : 1));
  }
  return { items, spawns, fairness };
}

/** Farthest-point sampling by straight-line distance, deterministic. */
export function farthestPoints(nav: NavGraph, from: number[], count: number, minDist = 0): number[] {
  if (from.length === 0) return [];
  const out = [from[0]!];
  const d = new Float64Array(from.length).fill(Infinity);
  while (out.length < count) {
    const last = out[out.length - 1]!;
    let best = -1;
    let bd = -1;
    for (let i = 0; i < from.length; i++) {
      const v = from[i]!;
      const dd = Math.hypot(nav.x(v) - nav.x(last), nav.y(v) - nav.y(last), nav.z(v) - nav.z(last));
      if (dd < d[i]!) d[i] = dd;
      if (d[i]! > bd) {
        bd = d[i]!;
        best = i;
      }
    }
    if (best < 0 || bd < minDist || bd === 0) break;
    out.push(from[best]!);
  }
  return out;
}

/** Region tag per node: the region whose rectangle and height contain it. */
export function nodeTags(nav: NavGraph, regions: WalkRegion[]): WalkRegion['tag'][] {
  const tags: WalkRegion['tag'][] = [];
  for (let v = 0; v < nav.count; v++) {
    const x = nav.x(v);
    const y = nav.y(v);
    const z = nav.z(v);
    let tag: WalkRegion['tag'] = 'floor';
    let best = Infinity;
    for (const r of regions) {
      if (x < r.min[0] || x > r.max[0] || z < r.min[1] || z > r.max[1]) continue;
      const dy = Math.abs(r.y - y);
      if (dy < 0.3 && dy < best) {
        best = dy;
        tag = r.tag;
      }
    }
    tags.push(tag);
  }
  return tags;
}
