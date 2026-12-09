/**
 * Shared generator types. Everything here is plain, serialisable data so a map can be
 * generated in a worker, posted to the main thread, saved as JSON and (later) synced
 * online by seed and generator version alone.
 */
import type { LevelDef, Vec3 } from '../level';

/** Grid units. A cell is 4 m square; a storey is 4 m tall. */
export const CELL = 4;
export const STOREY = 4;
/** Walls straddle cell boundaries; this is their full thickness. */
export const WALL = 0.5;
/** Floor slabs hang below the walking surface by this much. */
export const SLAB = 0.5;

export type ModeId = 'duel' | 'frenzy' | 'team' | 'gauntlet' | 'heist' | 'koth';

/** Every mode in menu order, with display names. */
export const MODES: readonly ModeId[] = ['frenzy', 'duel', 'team', 'heist', 'koth', 'gauntlet'];
export const MODE_NAMES: Record<ModeId, string> = {
  frenzy: 'Frenzy',
  duel: 'Duel',
  team: 'Team Frenzy',
  heist: 'Core Heist',
  koth: 'King of the Spire',
  gauntlet: 'Gauntlet Run',
};

/** Modes played in two teams (team spawns, team scores). */
export function isTeamMode(mode: ModeId): boolean {
  return mode === 'team' || mode === 'heist';
}
export type SizeClass = 'small' | 'medium' | 'large' | 'linear';
export type ThemeId = 'neon-foundry' | 'orbital-cathedral' | 'glacier-relay' | 'storm-spire' | 'flooded-server-farm' | 'candy-reactor';

export const SpaceType = {
  Hub: 'hub',
  Tower: 'tower',
  PlatformField: 'field',
  Atrium: 'atrium',
  Corridor: 'corridor',
  Bridge: 'bridge',
  Shaft: 'shaft',
  RingRun: 'ring',
  Perch: 'perch',
  Pit: 'pit',
} as const;
export type SpaceType = (typeof SpaceType)[keyof typeof SpaceType];

export interface Blueprint {
  mode: ModeId;
  size: SizeClass;
  theme: ThemeId;
  players: number;
  /** Number of macro-graph rooms (spaces other than connectors). */
  rooms: number;
}

/** A node of the macro graph: one room-like space. */
export interface SpaceNode {
  id: number;
  type: SpaceType;
  /** Footprint in cells. */
  w: number;
  d: number;
  /** Floor storey (y = level * STOREY). */
  level: number;
  /** Interior height in storeys. */
  storeys: number;
  /** Open to the sky (hub, tower plaza, field, ring) rather than roofed. */
  open: boolean;
  /** Footprint origin in cells (set by layout). */
  x0: number;
  z0: number;
  /** Hub features chosen by the grammar. */
  features: { tower?: number; pit?: boolean; ring?: boolean; balconies?: Side[]; top?: Side };
  /** For a perch: the hub it overlooks and the side of the hub it sits on. */
  perchOf?: { hub: number; side: Side };
  /** Gauntlet: index along the spine (-1 for side rooms and arena rooms). */
  spine: number;
}

export type ConnectorKind = 'corridor' | 'bridge';

export interface MacroEdge {
  a: number;
  b: number;
  kind: ConnectorKind;
}

export interface MacroGraph {
  nodes: SpaceNode[];
  edges: MacroEdge[];
}

/** Cell sides: 0 = -z (north), 1 = +x (east), 2 = +z (south), 3 = -x (west). */
export type Side = 0 | 1 | 2 | 3;
export const SIDE_DX = [0, 1, 0, -1] as const;
export const SIDE_DZ = [-1, 0, 1, 0] as const;

/** An opening between a space's perimeter cell and the cell outside it. */
export interface Door {
  space: number;
  /** The cell inside the space. */
  i: number;
  k: number;
  /** Which side of that cell the door is on. */
  side: Side;
  level: number;
}

/** One cell of a routed connector. */
export interface PathCell {
  i: number;
  k: number;
  level: number;
  /** Ramp/stair cells come in pairs: the first rises (or falls) toward the second. */
  ramp?: { dir: Side; up: boolean; part: 0 | 1 };
}

export interface Connector {
  edge: number;
  kind: ConnectorKind;
  cells: PathCell[];
  doors: [Door, Door];
  stairs: boolean;
}

/** A horizontal walkable rectangle the generator knows about (for sampling and items). */
export interface WalkRegion {
  min: [number, number];
  max: [number, number];
  y: number;
  space: number;
  /** Tag used by item placement and sightline rules. */
  tag: 'floor' | 'roof' | 'ledge' | 'balcony' | 'platform' | 'perch' | 'pit' | 'corridor' | 'bridge' | 'ring';
}

export type ItemKind = 'weapon' | 'powerup' | 'mega' | 'health' | 'armor' | 'ammo';

export interface ItemDef {
  kind: ItemKind;
  pos: Vec3;
  /** Weapon slot = weapon id (1-12) for weapons, power-up index for power-ups. */
  slot: number;
  /** Nav node the item sits on. */
  node: number;
}

export interface SpawnDef {
  pos: Vec3;
  yaw: number;
  node: number;
  /** Team spawn side for team modes (0 or 1); -1 otherwise. */
  team: number;
}

export const NavEdgeKind = {
  Walk: 0,
  Climb: 1,
  Drop: 2,
  Pad: 3,
  Gap: 4,
  Teleport: 5,
} as const;
export type NavEdgeKind = (typeof NavEdgeKind)[keyof typeof NavEdgeKind];

/** Navigation graph in flat arrays (cheap to post between threads and to serialise). */
export interface NavData {
  /** x, y, z per node (feet position). */
  nodes: number[];
  /** Space id per node (-1 for connectors). */
  nodeSpace: number[];
  /** a, b, kind per directed edge. */
  edges: number[];
  /** Cost (seconds of travel, roughly) per edge. */
  cost: number[];
}

export interface SightLine {
  a: Vec3;
  b: Vec3;
  /** True if this is a designated sniper lane (allowed to exceed the limit). */
  lane: boolean;
}

export interface GenStats {
  attempts: number;
  failures: string[];
  ms: Record<string, number>;
  totalMs: number;
  triangles: number;
  navNodes: number;
  navEdges: number;
  simulatedEdges: number;
  /** Launch pads added to lead out of one-way pockets. */
  trapRepairs: number;
  loops: number;
  layers: number;
  /** Fraction of open-sky rooms (hub, tower, field, ring) where at least a quarter of the floor sees the landmark beacon. */
  landmarkVisibility: number;
  /** Fraction of all eye-height samples that see it. */
  landmarkPointVisibility: number;
  longestSightline: number;
  spawnFairness: number;
}

export interface GeneratedMap {
  version: number;
  seed: string;
  attempt: number;
  blueprint: Blueprint;
  level: LevelDef;
  spaces: SpaceNode[];
  connectors: { kind: ConnectorKind; cells: PathCell[] }[];
  nav: NavData;
  items: ItemDef[];
  spawns: SpawnDef[];
  landmark: Vec3;
  sightlines: SightLine[];
  stats: GenStats;
  /** FNV-1a hash of the gameplay-relevant output, to compare maps across devices. */
  hash: string;
}

export class GenError extends Error {
  constructor(
    readonly stage: string,
    message: string,
  ) {
    super(`${stage}: ${message}`);
  }
}
