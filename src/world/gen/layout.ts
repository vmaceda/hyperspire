/**
 * Layout: place macro-graph rooms on the 4 m grid.
 *
 * 1. Force-directed placement in continuous space: edges are springs whose rest length
 *    leaves room for a short connector; overlapping rooms repel.
 * 2. Snap each room's footprint to whole cells.
 * 3. Resolve any remaining overlap (plus a margin of free cells for connectors) by
 *    pushing rooms apart along the axis of least penetration.
 * 4. Assign floor storeys so the map spans several height layers.
 *
 * Determinism: only +, -, *, / and sqrt (all correctly rounded in IEEE 754) and
 * Math.round are used, so the result is identical on every JS engine. No trig.
 */
import type { Rng } from '../../core/rng';
import type { GenTunables } from './config';
import { GenError, SpaceType, type MacroGraph, type SpaceNode } from './types';

export interface Bounds {
  i0: number;
  k0: number;
  i1: number;
  k1: number;
}

export function layoutGraph(rng: Rng, g: MacroGraph, cfg: GenTunables, gauntlet: boolean): void {
  const free = g.nodes.filter((n) => n.type !== SpaceType.Perch);
  const px = new Float64Array(g.nodes.length);
  const pz = new Float64Array(g.nodes.length);
  const rad = g.nodes.map((n) => 0.5 * Math.sqrt(n.w * n.w + n.d * n.d));

  // Initial positions: a jittered square spiral (arena) or a line (gauntlet).
  const spread = 4 + 2 * Math.sqrt(g.nodes.length) * 4;
  for (const n of free) {
    if (gauntlet && n.spine >= 0) {
      px[n.id] = n.spine * 14 + rng.range(-2, 2);
      pz[n.id] = rng.range(-4, 4);
    } else {
      px[n.id] = rng.range(-spread, spread);
      pz[n.id] = rng.range(-spread, spread);
    }
  }
  if (!gauntlet) {
    px[0] = 0;
    pz[0] = 0;
  }

  const margin = cfg.spaceMargin;
  for (let it = 0; it < cfg.forceIterations; it++) {
    const cool = 1 - it / cfg.forceIterations;
    for (const e of g.edges) {
      const a = g.nodes[e.a]!;
      const b = g.nodes[e.b]!;
      if (a.type === SpaceType.Perch || b.type === SpaceType.Perch) continue;
      const dx = px[b.id]! - px[a.id]!;
      const dz = pz[b.id]! - pz[a.id]!;
      const dist = Math.sqrt(dx * dx + dz * dz) + 1e-9;
      const rest = rad[a.id]! + rad[b.id]! + 2.5;
      const f = ((dist - rest) * 0.08 * cool) / dist;
      px[a.id] = px[a.id]! + dx * f;
      pz[a.id] = pz[a.id]! + dz * f;
      px[b.id] = px[b.id]! - dx * f;
      pz[b.id] = pz[b.id]! - dz * f;
    }
    for (let i = 0; i < free.length; i++) {
      for (let j = i + 1; j < free.length; j++) {
        const a = free[i]!;
        const b = free[j]!;
        let dx = px[b.id]! - px[a.id]!;
        let dz = pz[b.id]! - pz[a.id]!;
        let dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 1e-6) {
          dx = 1;
          dz = 0;
          dist = 1;
        }
        const min = rad[a.id]! + rad[b.id]! + margin;
        if (dist < min) {
          const f = ((min - dist) * 0.5) / dist;
          px[a.id] = px[a.id]! - dx * f;
          pz[a.id] = pz[a.id]! - dz * f;
          px[b.id] = px[b.id]! + dx * f;
          pz[b.id] = pz[b.id]! + dz * f;
        }
      }
    }
  }

  for (const n of free) {
    n.x0 = Math.round(px[n.id]! - n.w / 2);
    n.z0 = Math.round(pz[n.id]! - n.d / 2);
  }
  for (const n of g.nodes) if (n.perchOf) gluePerch(n, g.nodes[n.perchOf.hub]!);
  resolveOverlaps(g, margin);
  assignLevels(rng, g, gauntlet);
}

/** Put the perch outside the hub, centred on the chosen side, sharing the hub's wall. */
function gluePerch(p: SpaceNode, hub: SpaceNode): void {
  const side = p.perchOf!.side;
  if (side === 0 || side === 2) {
    p.w = 3;
    p.d = 2;
    p.x0 = hub.x0 + Math.floor((hub.w - p.w) / 2);
    p.z0 = side === 0 ? hub.z0 - p.d : hub.z0 + hub.d;
  } else {
    p.w = 2;
    p.d = 3;
    p.z0 = hub.z0 + Math.floor((hub.d - p.d) / 2);
    p.x0 = side === 3 ? hub.x0 - p.w : hub.x0 + hub.w;
  }
}

interface Group {
  members: SpaceNode[];
}

function groupRect(gr: Group): Bounds {
  let i0 = Infinity;
  let k0 = Infinity;
  let i1 = -Infinity;
  let k1 = -Infinity;
  for (const n of gr.members) {
    i0 = Math.min(i0, n.x0);
    k0 = Math.min(k0, n.z0);
    i1 = Math.max(i1, n.x0 + n.w);
    k1 = Math.max(k1, n.z0 + n.d);
  }
  return { i0, k0, i1, k1 };
}

function resolveOverlaps(g: MacroGraph, m: number): void {
  const groups: Group[] = [];
  const byNode = new Map<number, Group>();
  for (const n of g.nodes) {
    if (n.perchOf) continue;
    const gr = { members: [n] };
    groups.push(gr);
    byNode.set(n.id, gr);
  }
  for (const n of g.nodes) if (n.perchOf) byNode.get(n.perchOf.hub)!.members.push(n);

  for (let iter = 0; iter < 600; iter++) {
    let moved = false;
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        const A = groupRect(groups[i]!);
        const B = groupRect(groups[j]!);
        if (!(A.i0 < B.i1 + m && B.i0 < A.i1 + m && A.k0 < B.k1 + m && B.k0 < A.k1 + m)) continue;
        const pxR = A.i1 + m - B.i0; // push B right
        const pxL = B.i1 + m - A.i0; // push B left
        const pzD = A.k1 + m - B.k0;
        const pzU = B.k1 + m - A.k0;
        const best = Math.min(pxR, pxL, pzD, pzU);
        let di = 0;
        let dk = 0;
        if (best === pxR) di = pxR;
        else if (best === pxL) di = -pxL;
        else if (best === pzD) dk = pzD;
        else dk = -pzU;
        for (const n of groups[j]!.members) {
          n.x0 += di;
          n.z0 += dk;
        }
        moved = true;
      }
    }
    if (!moved) return;
  }
  throw new GenError('layout', 'could not separate rooms');
}

function assignLevels(rng: Rng, g: MacroGraph, gauntlet: boolean): void {
  const adj: number[][] = g.nodes.map(() => []);
  for (const e of g.edges) {
    adj[e.a]!.push(e.b);
    adj[e.b]!.push(e.a);
  }
  const clampLevel = (n: SpaceNode, l: number): number => {
    let lo = 0;
    let hi = 2;
    if (n.type === SpaceType.PlatformField) lo = 1;
    if (n.type === SpaceType.Tower || n.type === SpaceType.Shaft) hi = 1;
    if (n.type === SpaceType.Hub) lo = 1;
    return Math.max(lo, Math.min(hi, l));
  };
  const seen = new Set<number>();
  const start = gauntlet ? g.nodes.find((n) => n.spine === 0)! : g.nodes[0]!;
  start.level = 1;
  seen.add(start.id);
  const queue = [start.id];
  while (queue.length) {
    const id = queue.shift()!;
    const n = g.nodes[id]!;
    for (const o of adj[id]!) {
      if (seen.has(o)) continue;
      seen.add(o);
      const m = g.nodes[o]!;
      if (gauntlet && m.spine >= 0) m.level = Math.min(3, 1 + Math.floor((m.spine * 3) / (g.nodes.length + 1)));
      else m.level = clampLevel(m, n.level + rng.pick([-1, 0, 0, 1]));
      if (m.type === SpaceType.Hub) m.level = Math.max(1, m.level);
      queue.push(o);
    }
  }
  for (const n of g.nodes) if (n.perchOf) n.level = g.nodes[n.perchOf.hub]!.level + 1;
}

export function graphBounds(g: MacroGraph): Bounds {
  let i0 = Infinity;
  let k0 = Infinity;
  let i1 = -Infinity;
  let k1 = -Infinity;
  for (const n of g.nodes) {
    i0 = Math.min(i0, n.x0);
    k0 = Math.min(k0, n.z0);
    i1 = Math.max(i1, n.x0 + n.w);
    k1 = Math.max(k1, n.z0 + n.d);
  }
  return { i0, k0, i1, k1 };
}
