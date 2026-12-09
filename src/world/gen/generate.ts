/**
 * The generator pipeline. Same seed + same GENERATOR_VERSION = same map, everywhere.
 *
 *   blueprint -> macro graph (grammar) -> layout -> plan -> reserve + route (3D A*)
 *   -> kit assembly -> landmark -> sightline fixes -> nav graph -> simulated pads and
 *   gaps -> main component and trap check -> layers, sightlines, landmark checks
 *   -> items and spawns -> reachability proof -> hash
 *
 * If any stage fails, the attempt is discarded and the generator reseeds
 * deterministically with `${seed}#${attempt}`. The blueprint (mode, theme, players,
 * room count) always comes from the bare seed, so retries keep the same kind of map.
 */
import { planRemix } from './remix';
import { RngRoot } from '../../core/rng';
import { CollisionWorld } from '../collision';
import { buildLevelGeometry, type LevelDef, type Vec3 } from '../level';
import { dijkstra, buildNav, scc, type NavGraph } from '../nav/navGraph';
import { TraversalSim, validateGaps, validatePads } from '../nav/traversal';
import { GENERATOR_VERSION, genTunables, type GenTunables } from './config';
import { buildMacroGraph, loops, makeBlueprint } from './grammar';
import { placeItems } from './items';
import { MapBuilder } from './kit';
import { layoutGraph } from './layout';
import { CellGrid, planSpaces, reserveSpaces, routeAll } from './route';
import { bucketSample, blockLine, cellKey, landmarkCrown, landmarkSites, segmentHitsBox, standSamples, type Box3, type SamplePoint, type BlockedCache, checkSightlines, landmarkVisibility, placeLandmark } from './sightlines';
import { buildConnector, buildSpace, type BuildCtx } from './spaces';
import { THEMES } from './themes';
import { CELL, GenError, NavEdgeKind, SpaceType, STOREY, type GeneratedMap, type GenStats, type ModeId, type ThemeId, isTeamMode } from './types';

export interface GenOptions {
  mode?: ModeId;
  theme?: ThemeId;
  cfg?: GenTunables;
  /** Dev tools: record failed checks instead of throwing, and keep going. */
  lenient?: string[];
}

export interface Attempt {
  map: GeneratedMap;
  world: CollisionWorld;
  nav: NavGraph;
  main?: Uint8Array;
}

export function generateMap(seed: string, opts: GenOptions = {}): GeneratedMap {
  return generateWithWorld(seed, opts).map;
}

export function generateWithWorld(seed: string, opts: GenOptions = {}): Attempt {
  const cfg = opts.cfg ?? genTunables;
  const failures: string[] = [];
  const t0 = performance.now();
  for (let attempt = 0; attempt < cfg.maxAttempts; attempt++) {
    try {
      const r = attemptGenerate(seed, attempt, opts, cfg);
      r.map.stats.attempts = attempt + 1;
      r.map.stats.failures = failures;
      r.map.stats.totalMs = performance.now() - t0;
      return r;
    } catch (e) {
      failures.push(e instanceof Error ? e.message : String(e));
    }
  }
  throw new GenError('generate', `all ${cfg.maxAttempts} attempts failed for ${seed}: ${failures.slice(-3).join(' | ')}`);
}

export function attemptGenerate(seed: string, attempt: number, opts: GenOptions, cfg: GenTunables): Attempt {
  const ms: Record<string, number> = {};
  let tick = performance.now();
  const lap = (name: string): void => {
    const now = performance.now();
    ms[name] = (ms[name] ?? 0) + now - tick;
    tick = now;
  };

  const fail = (stage: string, msg: string): void => {
    if (opts.lenient) opts.lenient.push(`${stage}: ${msg}`);
    else throw new GenError(stage, msg);
  };
  const mode = opts.mode ?? 'frenzy';
  const base = new RngRoot(seed, GENERATOR_VERSION);
  const bp = makeBlueprint(base.stream('blueprint'), cfg, mode, opts.theme);
  const root = attempt === 0 ? base : new RngRoot(`${seed}#${attempt}`, GENERATOR_VERSION);
  const gauntlet = mode === 'gauntlet';

  // ---- Macro graph and layout ----
  const g = buildMacroGraph(root.stream('grammar'), bp);
  layoutGraph(root.stream('layout'), g, cfg, gauntlet);
  planSpaces(root.stream('plan'), g);
  lap('layout');

  const grid = new CellGrid(g);
  reserveSpaces(grid, g);
  const connectors = routeAll(grid, g);
  lap('route');

  // ---- Kit assembly ----
  const b = new MapBuilder();
  const ctx: BuildCtx = { b, rng: root.stream('kit'), theme: bp.theme, g, doors: connectors.flatMap((c) => c.doors), gaps: [] };
  for (const n of g.nodes) buildSpace({ ...ctx, rng: root.fork('space', n.id) }, n);
  const hub = g.nodes.find((n) => n.type === SpaceType.Hub);
  connectors.forEach((c, i) => {
    const e = g.edges[c.edge]!;
    const towardHub = hub !== undefined && (e.a === hub.id || e.b === hub.id);
    buildConnector({ ...ctx, rng: root.fork('connector', i) }, c, i, towardHub);
  });
  const minLevel = Math.min(...g.nodes.map((n) => n.level));
  const maxLevel = Math.max(...g.nodes.map((n) => n.level + n.storeys + (n.features.tower ?? 0)), ...connectors.flatMap((c) => c.cells.map((p) => p.level + 2)));
  const killY = (minLevel - 1) * STOREY - 14;
  let cx = 0;
  let cz = 0;
  for (const n of g.nodes) {
    cx += (n.x0 + n.w / 2) * CELL;
    cz += (n.z0 + n.d / 2) * CELL;
  }
  cx /= g.nodes.length;
  cz /= g.nodes.length;
  let landmark: Vec3 = [cx, 0, cz];
  lap('kit');

  const toLevel = (): LevelDef => ({
    name: `${seed}`,
    boxes: b.boxes,
    ramps: b.ramps,
    pads: b.pads,
    rings: b.rings,
    anchors: b.anchors,
    teleporters: b.teleporters,
    signs: b.signs,
    spawn: { pos: [cx, 0, cz], yaw: 0 },
    killY,
    zones: b.zones,
    // Only present on themes that use them, so older themes hash as before.
    ...(b.prisms.length ? { prisms: b.prisms } : {}),
    ...(b.strikes.length ? { strikes: b.strikes } : {}),
  });
  let level = toLevel();
  let world = new CollisionWorld(buildLevelGeometry(level));
  lap('collision');

  // ---- Landmark: the free site (of a few near the centre) seen from the most rooms ----
  // Roofed interiors (atriums, shafts, perches) never see the sky; they do not count.
  const openRoom = (space: number): boolean => {
    const t = g.nodes[space]?.type;
    return t === SpaceType.Hub || t === SpaceType.Tower || t === SpaceType.PlatformField || t === SpaceType.RingRun;
  };


  // ---- Sightlines: block long open views (monoliths, cover pillars, chicanes) ----
  const cells: [number, number, number][] = [];
  for (const n of g.nodes) for (let i = n.x0; i < n.x0 + n.w; i++) for (let k = n.z0; k < n.z0 + n.d; k++) cells.push([i, k, n.id]);
  for (const c of connectors) for (const p of c.cells) cells.push([p.i, p.k, -1]);
  const cellSpace = new Map<number, number>();
  for (const n of g.nodes) for (let i = n.x0; i < n.x0 + n.w; i++) for (let k = n.z0; k < n.z0 + n.d; k++) cellSpace.set(cellKey(i, k), n.id);
  for (const c of connectors) for (const p of c.cells) if (!cellSpace.has(cellKey(p.i, p.k))) cellSpace.set(cellKey(p.i, p.k), -1);
  const sampleBounds = { x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
  for (const [i, k] of cells) {
    sampleBounds.x0 = Math.min(sampleBounds.x0, i * CELL);
    sampleBounds.z0 = Math.min(sampleBounds.z0, k * CELL);
    sampleBounds.x1 = Math.max(sampleBounds.x1, (i + 1) * CELL);
    sampleBounds.z1 = Math.max(sampleBounds.z1, (k + 1) * CELL);
  }
  const topY = (maxLevel + 3) * STOREY + 8;
  // Connector cells that are not plain straight floor: ramps, plus ones already given a chicane.
  const usedCells = new Set<string>();
  const blockedPairs: BlockedCache = new Set();
  // Blocker boxes: their tops are not play space, so they are never sample points.
  const blockers: { min: Vec3; max: Vec3 }[] = [];
  const onBlocker = (x: number, y: number, z: number): boolean => blockers.some((q) => Math.abs(q.max[1] - y) < 0.1 && x >= q.min[0] - 0.5 && x <= q.max[0] + 0.5 && z >= q.min[2] - 0.5 && z <= q.max[2] + 0.5);
  for (const c of connectors) for (const p of c.cells) if (p.ramp) usedCells.add(`${p.i},${p.k},${p.level}`);
  /** Block long views between sample points; returns true if anything was added. */
  const blockViews = (samples: SamplePoint[], rounds: number): boolean => {
    let changed = false;
    for (let round = 0; round <= rounds; round++) {
      const res = checkSightlines(world, samples, cfg.maxSightline, 600, blockedPairs);
      if (res.violations.length === 0) break;
      if (round === rounds) fail('sightline', `could not block long views (${res.violations.length} left)`);
      const placed: Box3[] = [];
      for (const v of res.violations) {
        if (placed.some((p) => segmentHitsBox(v.a, v.b, p))) continue;
        const nb = b.boxes.length;
        const box = blockLine(b, grid, v, ctx.doors, usedCells);
        for (let q = nb; q < b.boxes.length; q++) blockers.push(b.boxes[q]!);
        if (box) placed.push(box);
      }
      if (!placed.length) {
        fail('sightline', 'open view through rooms');
        break;
      }
      changed = true;
      level = toLevel();
      world = new CollisionWorld(buildLevelGeometry(level));
    }
    return changed;
  };
  const samples = (): SamplePoint[] => standSamples(world, cellSpace, sampleBounds, topY, killY, 6, b.lanes, onBlocker);
  {
    const pre = samples();
    let best: [number, number] | null = null;
    let bestVis = -1;
    for (const site of landmarkSites(grid, cx, cz, 6)) {
      const v = landmarkVisibility(world, pre, landmarkCrown(site[0], site[1]), openRoom);
      if (v.rooms > bestVis + 1e-9) {
        bestVis = v.rooms;
        best = site;
      }
    }
    landmark = placeLandmark(b, grid, best!, killY);
    level = toLevel();
    world = new CollisionWorld(buildLevelGeometry(level));
  }
  lap('landmark');
  for (let pass = 0; pass < 3 && blockViews(samples(), 4); pass++);
  lap('sightlines');

  // ---- Nav graph and simulated traversal ----
  const nav = buildNav({ world, level, cells, topY, bottomY: killY });
  lap('nav');
  const sim = new TraversalSim(world, level);
  const failedPads = validatePads(sim, nav, level);
  for (const i of failedPads) if (b.requiredPads.has(i)) throw new GenError('pads', `required pad ${i} does not land`);
  if (failedPads.length) {
    level.pads = level.pads.filter((_, i) => !failedPads.includes(i));
  }
  const gapEdges = validateGaps(sim, nav, ctx.gaps);
  nav.finalize();
  lap('simulate');

  // ---- Trap repair: a launch pad out of each one-way pocket ----
  let { comp, sizes } = scc(nav);
  let mainC = 0;
  let repairs = 0;
  for (let round = 0; ; round++) {
    mainC = 0;
    for (let c = 1; c < sizes.length; c++) if (sizes[c]! > sizes[mainC]!) mainC = c;
    if (round === 3) break;
    const pockets = new Map<number, number>();
    for (let e = 0; e < nav.cost.length; e++) {
      const u = nav.edges[e * 3]!;
      const v = nav.edges[e * 3 + 1]!;
      if (comp[u] === mainC && comp[v] !== mainC && !pockets.has(comp[v]!)) pockets.set(comp[v]!, u);
    }
    if (!pockets.size) break;
    let added = 0;
    for (const [c, src] of pockets) if (padOut(c, src)) added++;
    if (!added) break;
    repairs += added;
    nav.finalize();
    ({ comp, sizes } = scc(nav));
  }
  /** Interior node: at least four level walk neighbours in its own component. */
  function interior(v: number): boolean {
    let k = 0;
    for (const e of nav.out[v]!) {
      const w = nav.edges[e * 3 + 1]!;
      if (nav.edges[e * 3 + 2] === NavEdgeKind.Walk && comp[w] === comp[v] && Math.abs(nav.y(w) - nav.y(v)) < 0.05) k++;
    }
    return k >= 4;
  }
  function padOut(c: number, src: number): boolean {
    const sx = nav.x(src);
    const sz = nav.z(src);
    const from: number[] = [];
    const to: number[] = [];
    for (let v = 0; v < nav.count; v++) {
      if (comp[v] === c && interior(v)) from.push(v);
      else if (comp[v] === mainC && Math.hypot(nav.x(v) - sx, nav.z(v) - sz) < 24 && interior(v)) to.push(v);
    }
    if (!from.length || !to.length) return false;
    const hd = (a: number, b: number): number => Math.hypot(nav.x(a) - nav.x(b), nav.z(a) - nav.z(b));
    // Neither end may sit on an existing pad (landing on one relaunches the player).
    const onPad = (v: number): boolean => level.pads.some((q) => Math.hypot(q.pos[0] - nav.x(v), q.pos[2] - nav.z(v)) < 3 && Math.abs(q.pos[1] - nav.y(v)) < 1.5);
    const fromOk = from.filter((v) => !onPad(v));
    const toOk = to.filter((v) => !onPad(v));
    from.length = 0;
    from.push(...fromOk);
    to.length = 0;
    to.push(...toOk);
    from.sort((a, b) => hd(a, src) - hd(b, src) || a - b);
    let tries = 0;
    for (const p of from.slice(0, 5)) {
      const ts = to
        .filter((t) => hd(p, t) >= 3 && hd(p, t) <= 26 && nav.y(t) - nav.y(p) <= 10 && nav.y(t) > nav.y(p) - 6)
        .sort((a, b) => hd(a, src) - hd(b, src) || a - b);
      for (const t of ts.slice(0, 3)) {
        if (++tries > 14) return false;
        const pad = { pos: [nav.x(p), nav.y(p), nav.z(p)] as [number, number, number], target: [nav.x(t), nav.y(t), nav.z(t)] as [number, number, number], apex: 2.5 };
        level.pads.push(pad);
        const r = sim.pad(pad.pos[0], pad.pos[1], pad.pos[2]);
        if (r && Math.hypot(r.x - pad.target[0], r.z - pad.target[2]) <= 2 && Math.abs(r.y - pad.target[1]) <= 0.5) {
          const land = nav.nearest(r.x, r.y, r.z, 2.5, 0.6);
          if (land >= 0 && comp[land] === mainC) {
            nav.addEdge(p, land, NavEdgeKind.Pad, r.t + 0.2);
            return true;
          }
        }
        level.pads.pop();
      }
    }
    return false;
  }
  const main = new Uint8Array(nav.count);
  for (let v = 0; v < nav.count; v++) if (comp[v] === mainC) main[v] = 1;
  for (let e = 0; e < nav.cost.length; e++) {
    const u = nav.edges[e * 3]!;
    const v = nav.edges[e * 3 + 1]!;
    if (main[u] && !main[v]) {
      const f = (n: number): string => `(${nav.x(n).toFixed(1)}, ${nav.y(n).toFixed(1)}, ${nav.z(n).toFixed(1)})`;
      const sp = (n: number): string => { const id = nav.nodeSpace[n]!; return id < 0 ? 'connector' : `${g.nodes[id]!.type}#${id}`; };
      fail('traps', `one-way ${['walk', 'climb', 'drop', 'pad', 'gap', 'tele'][nav.edges[e * 3 + 2]!]} from ${sp(u)} ${f(u)} to ${sp(v)} ${f(v)} (component of ${sizes[comp[v]!]} nodes)`);
    }
  }
  for (const n of g.nodes) {
    let count = 0;
    for (let v = 0; v < nav.count; v++) if (main[v] && nav.nodeSpace[v] === n.id) count++;
    if (count < 4) fail('coverage', `${n.type}#${n.id} is not part of the playable map`);
  }
  const layerSet = new Map<number, number>();
  for (let v = 0; v < nav.count; v++) if (main[v]) layerSet.set(Math.round(nav.y(v) / STOREY), (layerSet.get(Math.round(nav.y(v) / STOREY)) ?? 0) + 1);
  const layers = [...layerSet.values()].filter((c) => c >= 12).length;
  if (layers < cfg.minLayers) fail('layers', `only ${layers} height layers`);

  // ---- Final sightline proof and landmark visibility on nav samples ----
  const navPts: { x: number; y: number; z: number; space: number }[] = [];
  for (let v = 0; v < nav.count; v++) if (main[v]) navPts.push({ x: nav.x(v), y: nav.y(v), z: nav.z(v), space: nav.nodeSpace[v]! });
  const navSamples = bucketSample(navPts, 6, b.lanes);
  // Same samples the blocking pass used, so known-blocked pairs need no new rays.
  const finalSight = checkSightlines(world, samples(), cfg.maxSightline, 1, blockedPairs);
  if (finalSight.violations.length) {
    fail('sightline', 'long open view remains');
  }
  const vis = landmarkVisibility(world, navSamples, landmark, openRoom);
  if (vis.rooms < cfg.landmarkVisibility) fail('landmark', `visible from only ${(vis.rooms * 100).toFixed(0)}% of open rooms (${(vis.points * 100).toFixed(0)}% of samples)`);
  lap('checks');

  // ---- Items and spawns ----
  const rules = cfg.modes[mode];
  const spine0 = g.nodes.find((n) => n.spine === 0);
  let placed;
  try {
    placed = placeItems({
      nav,
      main,
      world,
      regions: b.regions,
      rules,
      rng: root.stream('items'),
      team: isTeamMode(mode),
      spawnSpaces: gauntlet && spine0 ? [spine0.id] : undefined,
      fairness: cfg.spawnFairness,
    });
  } catch (e) {
    if (!opts.lenient) throw new GenError('items', e instanceof Error ? e.message : String(e));
    opts.lenient.push(`items: ${e instanceof Error ? e.message : String(e)}`);
    const v = main.indexOf(1);
    placed = { items: [], spawns: [{ pos: [nav.x(v), nav.y(v), nav.z(v)] as [number, number, number], yaw: 0, node: v, team: -1 }], fairness: 0 };
  }
  // Reachability proof: every item from every spawn.
  for (const s of placed.spawns) {
    const d = dijkstra(nav, [s.node]);
    for (const it of placed.items) if (!(d[it.node]! < Infinity)) throw new GenError('reach', `${it.kind} unreachable from a spawn`);
  }
  lap('items');

  // ---- Live Remix: moving elements and validated arena states (arena modes only) ----
  if (!gauntlet) {
    const plan = planRemix({
      nav,
      level,
      items: placed.items,
      spawns: placed.spawns,
      connectors,
      regions: b.regions,
      spaceType: (id) => g.nodes[id]?.type ?? '',
      rng: root.stream('remix'),
    });
    if (plan) level.remix = plan;
  }
  lap('remix');

  const sp = placed.spawns[0]!;
  level.spawn = { pos: [sp.pos[0], sp.pos[1], sp.pos[2]], yaw: sp.yaw };
  level.name = `${THEMES[bp.theme].name}`;

  const stats: GenStats = {
    attempts: attempt + 1,
    failures: [],
    ms,
    totalMs: 0,
    triangles: (world.geometry.index?.count ?? 0) / 3,
    navNodes: nav.count,
    navEdges: nav.cost.length,
    simulatedEdges: gapEdges + (level.pads.length),
    trapRepairs: repairs,
    loops: loops(g),
    layers,
    landmarkVisibility: vis.rooms,
    landmarkPointVisibility: vis.points,
    longestSightline: finalSight.longest,
    spawnFairness: placed.fairness,
  };
  const map: GeneratedMap = {
    version: GENERATOR_VERSION,
    seed,
    attempt,
    blueprint: bp,
    level,
    spaces: g.nodes,
    connectors: connectors.map((c) => ({ kind: c.kind, cells: c.cells })),
    nav: nav.toData(),
    items: placed.items,
    spawns: placed.spawns,
    landmark,
    sightlines: [...finalSight.lanes],
    stats,
    hash: '',
  };
  map.hash = hashMap(map);
  return { map, world, nav, main };
}

/** FNV-1a (two 32-bit lanes) over the gameplay-relevant output. */
export function hashMap(map: GeneratedMap): string {
  const s = JSON.stringify([map.version, map.level, map.items, map.spawns]);
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ c, 0x5bd1e995) ^ (h2 >>> 15);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}
