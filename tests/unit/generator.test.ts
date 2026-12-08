/**
 * Generator invariants, checked independently of the generator's own checks: the map
 * is rebuilt from its serialised output (level + nav data) and re-validated here.
 */
import { describe, expect, it } from 'vitest';
import { generateMap, hashMap } from '../../src/world/gen/generate';
import { genTunables } from '../../src/world/gen/config';
import type { GeneratedMap, ModeId, ThemeId } from '../../src/world/gen/types';
import { NavEdgeKind } from '../../src/world/gen/types';
import { dijkstra, NavGraph, scc } from '../../src/world/nav/navGraph';
import { TraversalSim } from '../../src/world/nav/traversal';
import { CollisionWorld } from '../../src/world/collision';
import { buildLevelGeometry } from '../../src/world/level';
import { buildChunks } from '../../src/render/mapMesh';

function navOf(map: GeneratedMap): NavGraph {
  const g = new NavGraph();
  g.nodes = map.nav.nodes;
  g.nodeSpace = map.nav.nodeSpace;
  g.edges = map.nav.edges;
  g.cost = map.nav.cost;
  g.finalize();
  return g;
}

const CASES: { seed: string; mode: ModeId; theme?: ThemeId }[] = [
  { seed: 'PEBBLE-TITAN-HAWK-18', mode: 'frenzy' },
  { seed: 'ORBIT-CANYON-WALRUS-7', mode: 'duel', theme: 'neon-foundry' },
  { seed: 'GLACIER-ECHO-BANJO-42', mode: 'team', theme: 'glacier-relay' },
  { seed: 'TITAN-MOSAIC-RAVEN-3', mode: 'gauntlet', theme: 'orbital-cathedral' },
  { seed: 'THUNDER-COBALT-OTTER-9', mode: 'frenzy', theme: 'storm-spire' },
  { seed: 'COOLANT-RIVET-HERON-5', mode: 'duel', theme: 'flooded-server-farm' },
  { seed: 'SUGAR-PISTON-LYNX-21', mode: 'team', theme: 'candy-reactor' },
];

const maps = new Map<string, GeneratedMap>();
const mapFor = (c: (typeof CASES)[number]): GeneratedMap => {
  const key = `${c.seed}|${c.mode}|${c.theme ?? ''}`;
  let m = maps.get(key);
  if (!m) {
    m = generateMap(c.seed, { mode: c.mode, theme: c.theme });
    maps.set(key, m);
  }
  return m;
};

describe('generator determinism', () => {
  it('the same seed gives the same map, and the hash covers the output', () => {
    const a = generateMap('PEBBLE-TITAN-HAWK-18');
    const b = generateMap('PEBBLE-TITAN-HAWK-18');
    expect(a.hash).toBe(b.hash);
    expect(hashMap(a)).toBe(a.hash);
    expect(JSON.stringify(a.level)).toBe(JSON.stringify(b.level));
    expect(generateMap('PEBBLE-TITAN-HAWK-19').hash).not.toBe(a.hash);
  });

  it('golden hashes (a change here means saved seeds now build different maps)', () => {
    // Update deliberately, together with GENERATOR_VERSION, when the generator changes.
    expect(mapFor(CASES[0]!).hash).toMatchInlineSnapshot(`"a59d4625a0d020d5"`);
  });
});

describe.each(CASES)('invariants: $seed ($mode)', (c) => {
  const map = (): GeneratedMap => mapFor(c);

  it('has the requested mode and theme', () => {
    expect(map().blueprint.mode).toBe(c.mode);
    if (c.theme) expect(map().blueprint.theme).toBe(c.theme);
  });

  it('nav: one main component, no one-way traps out of it, every space covered', () => {
    const g = navOf(map());
    const { comp, sizes } = scc(g);
    let mainC = 0;
    for (let k = 1; k < sizes.length; k++) if (sizes[k]! > sizes[mainC]!) mainC = k;
    for (let e = 0; e < g.cost.length; e++) {
      const u = g.edges[e * 3]!;
      const v = g.edges[e * 3 + 1]!;
      if (comp[u] === mainC) expect(comp[v]).toBe(mainC);
    }
    for (const s of map().spaces) {
      let n = 0;
      for (let v = 0; v < g.count; v++) if (comp[v] === mainC && g.nodeSpace[v] === s.id) n++;
      expect(n, `${s.type}#${s.id}`).toBeGreaterThanOrEqual(4);
    }
  });

  it('every item is reachable from every spawn', () => {
    const g = navOf(map());
    expect(map().items.length).toBeGreaterThan(0);
    for (const s of map().spawns) {
      const d = dijkstra(g, [s.node]);
      for (const it of map().items) expect(d[it.node]).toBeLessThan(Infinity);
    }
  });

  it('spawn-to-nearest-weapon path costs agree within 15 percent', () => {
    const g = navOf(map());
    const weapons = map().items.filter((i) => i.kind === 'weapon').map((i) => i.node);
    expect(weapons.length).toBe(genTunables.modes[c.mode].weapons);
    const d = dijkstra(g, weapons);
    const ds = map().spawns.map((s) => d[s.node]!);
    expect(Math.max(...ds) / Math.min(...ds) - 1).toBeLessThanOrEqual(genTunables.spawnFairness + 1e-9);
    expect(map().spawns.length).toBe(genTunables.modes[c.mode].spawns);
  });

  it('meets the layout rules: loops, layers, sightlines, landmark', () => {
    const st = map().stats;
    if (c.mode !== 'gauntlet') expect(st.loops).toBeGreaterThanOrEqual(2);
    expect(st.layers).toBeGreaterThanOrEqual(genTunables.minLayers);
    expect(st.longestSightline).toBeLessThanOrEqual(genTunables.maxSightline);
    expect(st.landmarkVisibility).toBeGreaterThanOrEqual(genTunables.landmarkVisibility);
  });

  it('carries its theme gameplay as zones', () => {
    const z = map().level.zones ?? [];
    const t = map().blueprint.theme;
    if (t === 'glacier-relay') expect(z.some((q) => q.frictionScale !== undefined)).toBe(true);
    if (t === 'orbital-cathedral') expect(z.some((q) => q.gravityScale !== undefined)).toBe(true);
    if (t === 'neon-foundry') expect(z.some((q) => q.conveyor !== undefined || q.damagePerSecond !== undefined)).toBe(true);
    if (t === 'storm-spire') expect(map().level.strikes?.length ?? 0).toBeGreaterThan(0);
    if (t === 'flooded-server-farm') expect(z.some((q) => q.coolant && (q.speedScale ?? 1) < 1)).toBe(true);
    if (t === 'candy-reactor') expect(z.some((q) => (q.bounce ?? 0) > 0)).toBe(true);
    if (t !== 'storm-spire') expect(map().level.strikes).toBeUndefined();
  });

  it('pads and gaps re-simulate to their nav edges (spot check)', () => {
    const m = map();
    const world = new CollisionWorld(buildLevelGeometry(m.level));
    const sim = new TraversalSim(world, m.level);
    for (const pad of m.level.pads) {
      const r = sim.pad(pad.pos[0], pad.pos[1], pad.pos[2]);
      expect(r, `pad at ${pad.pos.join(',')}`).not.toBeNull();
      expect(Math.hypot(r!.x - pad.target[0], r!.z - pad.target[2])).toBeLessThanOrEqual(2);
    }
    const g = navOf(m);
    let gaps = 0;
    for (let e = 0; e < g.cost.length; e++) if (g.edges[e * 3 + 2] === NavEdgeKind.Gap) gaps++;
    expect(gaps + m.level.pads.length).toBe(m.stats.simulatedEdges);
  });

  it('builds render chunks with AO for every solid', () => {
    const chunks = buildChunks(map().level);
    expect(chunks.length).toBeGreaterThan(1);
    for (const ch of chunks) {
      expect(ch.ao.length * 3).toBe(ch.position.length);
      for (const a of ch.ao) expect(a).toBeGreaterThan(0.3);
    }
  });

  it('serialises to JSON and back with the same hash', () => {
    const back = JSON.parse(JSON.stringify(map())) as GeneratedMap;
    expect(hashMap(back)).toBe(map().hash);
  });
});
