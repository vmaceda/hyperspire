/**
 * Blueprint and macro graph.
 *
 * The macro graph is grown by a small graph grammar over space types. Arena modes:
 *
 *   START      -> Hub + two rooms in a triangle            (one loop)
 *   SUBDIVIDE  edge X-Y -> X-A-Y                            (adds a room, keeps loops)
 *   CHORD      Hub, room R (not adjacent) -> Hub-R          (adds a loop)
 *   PERCH      Hub -> Hub + Perch overlooking it, linked by a corridor to a room
 *
 * Rules are applied until the room count is reached and there are at least two
 * independent loops (cyclomatic number E - V + 1). Because every room other than the
 * perch sits on a cycle, every room has at least two exits, and the only dead end is
 * the perch, which is one room deep and also has a drop-down exit into the hub.
 *
 * Gauntlet: a spine of rooms climbing through stacked layers, with side rooms that
 * each form a loop with two spine rooms.
 */
import type { Rng } from '../../core/rng';
import type { GenTunables } from './config';
import {
  SpaceType,
  type Blueprint,
  type ConnectorKind,
  type MacroEdge,
  type MacroGraph,
  type ModeId,
  type SpaceNode,
  type ThemeId,
} from './types';

export function makeBlueprint(rng: Rng, cfg: GenTunables, mode: ModeId, theme?: ThemeId): Blueprint {
  const rules = cfg.modes[mode];
  return {
    mode,
    size: rules.size,
    theme: theme ?? rng.pick(cfg.themes),
    players: rng.int(rules.players[0], rules.players[1]),
    rooms: rng.int(rules.rooms[0], rules.rooms[1]),
  };
}

const OPEN: ReadonlySet<SpaceType> = new Set([SpaceType.Hub, SpaceType.Tower, SpaceType.PlatformField, SpaceType.RingRun]);

/** Create a room of a type with randomised size and height. Layout fills x0/z0/level. */
export function makeSpace(rng: Rng, id: number, type: SpaceType, size: Blueprint['size']): SpaceNode {
  const big = size === 'large' ? 1 : 0;
  const n: SpaceNode = {
    id,
    type,
    w: 4,
    d: 4,
    level: 0,
    storeys: 1,
    open: OPEN.has(type),
    x0: 0,
    z0: 0,
    features: {},
    spine: -1,
  };
  switch (type) {
    case SpaceType.Hub: {
      const s = (size === 'small' ? 7 : 9) + big;
      n.w = s;
      n.d = s + rng.int(-1, 0);
      n.storeys = 2;
      const roll = rng.next();
      if (size === 'small' || roll < 0.4) n.features.pit = true;
      else n.features.tower = rng.int(3, 5);
      n.features.ring = size !== 'small' && rng.chance(0.6);
      if (n.features.ring) n.storeys = 3;
      break;
    }
    case SpaceType.Tower:
      n.w = 6;
      n.d = 6;
      n.storeys = rng.int(3, size === 'small' ? 4 : 6);
      break;
    case SpaceType.PlatformField:
      n.w = rng.int(7, 8) + big;
      n.d = rng.int(7, 8);
      n.storeys = 2;
      break;
    case SpaceType.Atrium:
      n.w = rng.int(4, 6);
      n.d = rng.int(4, 6);
      n.storeys = rng.int(2, 4);
      break;
    case SpaceType.Shaft:
      n.w = 2;
      n.d = 3;
      n.storeys = rng.int(2, 3);
      break;
    case SpaceType.RingRun:
      n.w = rng.int(5, 7);
      n.d = rng.int(5, 7);
      n.storeys = 1;
      break;
    case SpaceType.Perch:
      n.w = 3;
      n.d = 2;
      n.storeys = 1;
      break;
    default:
      break;
  }
  return n;
}

function connectorKind(a: SpaceNode, b: SpaceNode): ConnectorKind {
  return a.open && b.open ? 'bridge' : 'corridor';
}

/** Room types available per size class (the hub is always added separately). */
function roomBag(rng: Rng, size: Blueprint['size'], count: number): SpaceType[] {
  const core: SpaceType[] = [SpaceType.Atrium, SpaceType.PlatformField, SpaceType.Tower, SpaceType.Shaft, SpaceType.RingRun];
  const extra: SpaceType[] = [SpaceType.Atrium, SpaceType.Tower, SpaceType.PlatformField, SpaceType.Atrium, SpaceType.RingRun, SpaceType.Shaft];
  const bag = rng.shuffle(core.slice());
  if (size === 'small') bag.splice(bag.indexOf(SpaceType.PlatformField), 1);
  const extras = rng.shuffle(extra.slice());
  while (bag.length < count) bag.push(extras[bag.length % extras.length]!);
  return bag.slice(0, count);
}

function hasEdge(edges: MacroEdge[], a: number, b: number): boolean {
  return edges.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a));
}

export function loops(g: MacroGraph): number {
  return g.edges.length - g.nodes.length + 1;
}

export function buildMacroGraph(rng: Rng, bp: Blueprint): MacroGraph {
  return bp.mode === 'gauntlet' ? gauntletGraph(rng, bp) : arenaGraph(rng, bp);
}

function arenaGraph(rng: Rng, bp: Blueprint): MacroGraph {
  const nodes: SpaceNode[] = [];
  const edges: MacroEdge[] = [];
  const add = (type: SpaceType): SpaceNode => {
    const n = makeSpace(rng, nodes.length, type, bp.size);
    nodes.push(n);
    return n;
  };
  const link = (a: SpaceNode, b: SpaceNode): void => {
    edges.push({ a: a.id, b: b.id, kind: connectorKind(a, b) });
  };

  const wantPerch = bp.size !== 'small' && rng.chance(0.75);
  const roomCount = bp.rooms - 1 - (wantPerch ? 1 : 0);
  const bag = roomBag(rng, bp.size, roomCount);

  // START: hub + two rooms in a triangle.
  const hub = add(SpaceType.Hub);
  const a = add(bag.shift()!);
  const b = add(bag.shift()!);
  link(hub, a);
  link(a, b);
  link(b, hub);

  // Grow: SUBDIVIDE edges (preferring the ring around the hub) and add CHORDs to the hub
  // until the bag is empty. Keep the hub's degree between 2 and 4 so it stays central.
  while (bag.length > 0) {
    const hubDeg = edges.filter((e) => e.a === hub.id || e.b === hub.id).length;
    const rooms = nodes.filter((n) => n !== hub && n.type !== SpaceType.Perch);
    const chordable = rooms.filter((r) => !hasEdge(edges, hub.id, r.id));
    if (hubDeg < 4 && chordable.length > 0 && loops({ nodes, edges }) < 2 + (bp.size === 'large' ? 1 : 0) && rng.chance(0.5)) {
      link(hub, rng.pick(chordable)); // CHORD
      continue;
    }
    // SUBDIVIDE a non-hub edge if possible (lengthens the outer ring), else any edge.
    const outer = edges.filter((e) => e.a !== hub.id && e.b !== hub.id);
    const pool = outer.length > 0 && rng.chance(0.7) ? outer : edges;
    const e = rng.pick(pool);
    const x = nodes[e.a]!;
    const y = nodes[e.b]!;
    const r = add(bag.shift()!);
    edges.splice(edges.indexOf(e), 1);
    link(x, r);
    link(r, y);
  }
  // Guarantee two loops.
  while (loops({ nodes, edges }) < 2) {
    const rooms = nodes.filter((n) => n !== hub && !hasEdge(edges, hub.id, n.id));
    if (rooms.length === 0) break;
    link(hub, rng.pick(rooms));
  }

  // PERCH: overlooks the hub, linked by a corridor to a ring room.
  if (wantPerch) {
    const p = add(SpaceType.Perch);
    p.perchOf = { hub: hub.id, side: rng.int(0, 3) as 0 | 1 | 2 | 3 };
    // Not a shaft: its few door slots are usually taken, and the perch must route out.
    const rooms = nodes.filter((n) => n !== hub && n !== p);
    const open = rooms.filter((n) => n.type !== SpaceType.Shaft);
    link(p, rng.pick(open.length ? open : rooms));
  }
  return { nodes, edges };
}

function gauntletGraph(rng: Rng, bp: Blueprint): MacroGraph {
  const nodes: SpaceNode[] = [];
  const edges: MacroEdge[] = [];
  const add = (type: SpaceType): SpaceNode => {
    const n = makeSpace(rng, nodes.length, type, 'medium');
    nodes.push(n);
    return n;
  };
  const link = (a: SpaceNode, b: SpaceNode): void => {
    edges.push({ a: a.id, b: b.id, kind: connectorKind(a, b) });
  };
  const sides = Math.max(2, Math.floor(bp.rooms / 4));
  const spineLen = bp.rooms - sides;
  const bag = roomBag(rng, 'medium', spineLen - 2);
  const spine: SpaceNode[] = [add(SpaceType.Atrium)];
  for (const t of bag) spine.push(add(t));
  const finale = add(SpaceType.Hub); // the boss arena at the end of the course
  finale.features = { tower: undefined, pit: true, ring: false };
  finale.storeys = 2;
  spine.push(finale);
  spine.forEach((n, i) => {
    n.spine = i;
    if (i > 0) link(spine[i - 1]!, n);
  });
  // Side loops: a side room joined to spine i and i + 2.
  const starts = rng.shuffle(Array.from({ length: spine.length - 2 }, (_, i) => i)).slice(0, sides).sort((x, y) => x - y);
  for (const i of starts) {
    const s = add(rng.pick([SpaceType.Atrium, SpaceType.Shaft, SpaceType.RingRun]));
    link(spine[i]!, s);
    link(s, spine[i + 2]!);
  }
  return { nodes, edges };
}
