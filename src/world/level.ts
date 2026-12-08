/**
 * Level description and geometry building.
 *
 * A level is plain, serialisable data: solid boxes, ramps (wedges), and traversal
 * objects. `buildLevelGeometry` turns the solids into ONE indexed BufferGeometry used
 * for both collision (via a BVH) and rendering (one draw call). Phase 2's generator
 * emits this same format, so everything built on it here carries over.
 *
 * Uses three.js maths/geometry classes only (no renderer, no DOM), so it runs in the
 * simulation, in a worker, in tests, or on a server.
 */
import * as THREE from 'three';

export type Vec3 = [number, number, number];

/** Surface kinds. Render colour comes from this; gameplay may later too (ice, conveyor). */
export const SurfaceKind = {
  Floor: 0,
  Wall: 1,
  Block: 2,
  Platform: 3,
  Tower: 4,
  Ramp: 5,
  Trim: 6,
  /** Theme surfaces (Phase 2): molten hazard, ice, conveyor belt, accent guide trim. */
  Hazard: 7,
  Ice: 8,
  Conveyor: 9,
  Accent: 10,
} as const;
export type SurfaceKind = (typeof SurfaceKind)[keyof typeof SurfaceKind];

export interface BoxDef {
  min: Vec3;
  max: Vec3;
  kind?: SurfaceKind;
}

/**
 * A ramp is a wedge filling the box [min, max] whose top rises from min.y at one end
 * to max.y at the other. `rise` names the direction of ascent.
 */
export interface RampDef {
  min: Vec3;
  max: Vec3;
  rise: '+x' | '-x' | '+z' | '-z';
}

export interface JumpPadDef {
  /** Centre of the pad's top surface. */
  pos: Vec3;
  /** Point the launch lands on (feet position). */
  target: Vec3;
  /** Apex of the arc, metres above the higher of pad and target. */
  apex: number;
}

export interface BoostRingDef {
  pos: Vec3;
  /** Unit axis the ring pushes along (either direction, matching the player's travel). */
  axis: Vec3;
  radius: number;
}

export interface AnchorDef {
  pos: Vec3;
}

export interface TeleporterDef {
  pos: Vec3;
  /** Exit feet position. */
  exit: Vec3;
  /** Yaw the player faces on exit (radians); velocity is rotated to match. */
  exitYaw: number;
}

export interface SignDef {
  pos: Vec3;
  text: string;
  /** Yaw the sign faces (radians). */
  yaw: number;
}

/**
 * A gameplay volume from a theme (Phase 2). Applies while the player's feet are inside.
 * Ice: low friction and grip. Conveyor: ground movement happens relative to a moving
 * belt. Low gravity: naves where jumps go higher. Molten: damage over time.
 */
export interface ZoneDef {
  min: Vec3;
  max: Vec3;
  gravityScale?: number;
  frictionScale?: number;
  accelScale?: number;
  /** Belt velocity (m/s, horizontal) while grounded in the zone. */
  conveyor?: [number, number];
  damagePerSecond?: number;
  /** Candy Reactor: landing faster than 6 m/s rebounds at this share of the fall speed. */
  bounce?: number;
  /** Ground speed cap scale (Flooded Server Farm coolant: wading is slower). */
  speedScale?: number;
  /** Coolant: conducts Arc Lance damage to everyone standing in coolant nearby. */
  coolant?: boolean;
}

export interface LevelDef {
  name: string;
  boxes: BoxDef[];
  ramps: RampDef[];
  pads: JumpPadDef[];
  rings: BoostRingDef[];
  anchors: AnchorDef[];
  teleporters: TeleporterDef[];
  signs: SignDef[];
  spawn: { pos: Vec3; yaw: number };
  /** Theme gameplay volumes (optional; the hand-built Movement Lab has none). */
  zones?: ZoneDef[];
  /** Orbital Cathedral: floating prisms that split Prism Rail beams (centre points). */
  prisms?: Vec3[];
  /** Storm Spire: open-sky spots where lightning strikes (floor points). */
  strikes?: Vec3[];
  /** Live Remix: moving elements and the validated arena states (generated maps). */
  remix?: RemixPlan;
  /** Falling below this height respawns the player. */
  killY: number;
}

/** Pad trigger: a cylinder this wide and tall above the pad's centre. */
export const PAD_RADIUS = 1.3;
export const PAD_HEIGHT = 1.2;
export const TELEPORTER_RADIUS = 1.1;
export const TELEPORTER_HEIGHT = 2.4;

/**
 * Build the merged solid geometry. Attributes: position, normal, and `kind`
 * (float per vertex) for render colouring. Faces are flat-shaded (unshared vertices).
 */
export function buildLevelGeometry(def: LevelDef): THREE.BufferGeometry {
  const pos: number[] = [];
  const nrm: number[] = [];
  const kind: number[] = [];
  const idx: number[] = [];

  const quad = (a: Vec3, b: Vec3, c: Vec3, d: Vec3, k: number): void => {
    // Counter-clockwise when seen from outside. Normal from the winding.
    const n = faceNormal(a, b, c);
    const base = pos.length / 3;
    for (const v of [a, b, c, d]) {
      pos.push(v[0], v[1], v[2]);
      nrm.push(n[0], n[1], n[2]);
      kind.push(k);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  const tri = (a: Vec3, b: Vec3, c: Vec3, k: number): void => {
    const n = faceNormal(a, b, c);
    const base = pos.length / 3;
    for (const v of [a, b, c]) {
      pos.push(v[0], v[1], v[2]);
      nrm.push(n[0], n[1], n[2]);
      kind.push(k);
    }
    idx.push(base, base + 1, base + 2);
  };

  for (const b of def.boxes) {
    const [x0, y0, z0] = b.min;
    const [x1, y1, z1] = b.max;
    const k = b.kind ?? SurfaceKind.Block;
    quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], k); // top
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], k); // bottom
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], k); // +z
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], k); // -z
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], k); // +x
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], k); // -x
  }

  for (const r of def.ramps) {
    // Build as if rising along +x, then rotate the corner points into place.
    const [x0, y0, z0] = r.min;
    const [x1, y1, z1] = r.max;
    const P = (u: number, y: number, w: number): Vec3 => {
      // u in [0,1] along rise axis, w in [0,1] across it.
      switch (r.rise) {
        case '+x':
          return [x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * w];
        case '-x':
          return [x1 - (x1 - x0) * u, y, z1 - (z1 - z0) * w];
        case '+z':
          return [x1 - (x1 - x0) * w, y, z0 + (z1 - z0) * u];
        case '-z':
          return [x0 + (x1 - x0) * w, y, z1 - (z1 - z0) * u];
      }
    };
    const k = SurfaceKind.Ramp;
    // Corners: low edge at u=0 (y0), high edge at u=1 (y1).
    const a0 = P(0, y0, 0);
    const a1 = P(0, y0, 1);
    const b0 = P(1, y0, 0);
    const b1 = P(1, y0, 1);
    const c0 = P(1, y1, 0);
    const c1 = P(1, y1, 1);
    quad(a0, a1, c1, c0, k); // slope
    quad(a0, b0, b1, a1, k); // bottom
    quad(b0, c0, c1, b1, k); // back wall (high end)
    tri(a0, c0, b0, k); // sides
    tri(a1, b1, c1, k);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1));
  g.setIndex(idx);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

function faceNormal(a: Vec3, b: Vec3, c: Vec3): Vec3 {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const uz = b[2] - a[2];
  const vx = c[0] - a[0];
  const vy = c[1] - a[1];
  const vz = c[2] - a[2];
  let nx = uy * vz - uz * vy;
  let ny = uz * vx - ux * vz;
  let nz = ux * vy - uy * vx;
  const l = Math.hypot(nx, ny, nz) || 1;
  nx /= l;
  ny /= l;
  nz /= l;
  return [nx, ny, nz];
}

/** Live Remix element kinds. */
export const RemixKind = { Gate: 0, Riser: 1, Bridge: 2 } as const;
export type RemixKind = (typeof RemixKind)[keyof typeof RemixKind];

/**
 * One moving element. `min`/`max` is its box when active (gate closed, riser up,
 * bridge extended). Inactive, a gate or riser sinks `travel` metres into the floor and
 * a bridge retracts to nothing along its long axis.
 */
export interface RemixElement {
  kind: RemixKind;
  min: Vec3;
  max: Vec3;
  travel: number;
  /** Nav edges this element blocks while active (gates, risers). */
  edges: number[];
  /** Nav nodes on a riser's footprint (not targets while it is up). */
  nodes: number[];
}

export interface RemixPlan {
  elements: RemixElement[];
  /** Arena states as element bitmasks; states[0] is the starting layout (all inactive). */
  states: number[];
}

