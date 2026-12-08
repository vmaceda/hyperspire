/**
 * The modular kit: floors, walls (plain, with doors, with windows), pillars, ramps,
 * stairs, catwalks, railings, arches, pipes, tower rings and trim lines. Every piece
 * is built from axis-aligned boxes and ramp wedges, so the output is ordinary LevelDef
 * data that the collision world, renderer and validator already understand.
 *
 * Coordinates are metres. Values are derived from integer cells times 4 plus a few
 * exact binary fractions (0.25, 0.5, ...), so geometry is bit-identical everywhere.
 */
import {
  SurfaceKind as K,
  type AnchorDef,
  type BoostRingDef,
  type BoxDef,
  type JumpPadDef,
  type RampDef,
  type SignDef,
  type SurfaceKind,
  type TeleporterDef,
  type Vec3,
  type ZoneDef,
} from '../level';
import { WALL, type WalkRegion } from './types';

/** An opening in a wall segment: [u0, u1] along the wall, [y0, y1] vertically. */
export interface Opening {
  u0: number;
  u1: number;
  y0: number;
  y1: number;
}

export class MapBuilder {
  readonly boxes: BoxDef[] = [];
  readonly ramps: RampDef[] = [];
  readonly pads: JumpPadDef[] = [];
  readonly rings: BoostRingDef[] = [];
  readonly anchors: AnchorDef[] = [];
  readonly teleporters: TeleporterDef[] = [];
  readonly signs: SignDef[] = [];
  readonly zones: ZoneDef[] = [];
  /** Orbital Cathedral rail prisms and Storm Spire lightning spots (Phase 5 themes). */
  readonly prisms: Vec3[] = [];
  readonly strikes: Vec3[] = [];
  readonly regions: WalkRegion[] = [];
  /** Sniper-perch windows: sightlines starting inside these boxes are allowed lanes. */
  readonly lanes: { min: Vec3; max: Vec3 }[] = [];
  /** Pads the map needs for connectivity (the validator must confirm each). */
  readonly requiredPads = new Set<number>();

  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, kind: SurfaceKind = K.Block): void {
    if (x1 - x0 < 1e-6 || y1 - y0 < 1e-6 || z1 - z0 < 1e-6) return;
    this.boxes.push({ min: [x0, y0, z0], max: [x1, y1, z1], kind });
  }

  /** Floor slab with its walking surface at y. */
  slab(x0: number, z0: number, x1: number, z1: number, y: number, kind: SurfaceKind = K.Floor, thick = 0.5): void {
    this.box(x0, y - thick, z0, x1, y, z1, kind);
  }

  /**
   * Wall along x (constant z) or along z (constant x), centred on the line, from a to b,
   * between y0 and y1, with rectangular openings cut out. `u` coordinates are absolute
   * positions along the wall (x for an x-wall, z for a z-wall).
   */
  wall(axis: 'x' | 'z', line: number, a: number, b: number, y0: number, y1: number, openings: Opening[] = [], kind: SurfaceKind = K.Wall, thick = WALL): void {
    const h = thick / 2;
    const put = (u0: number, u1: number, v0: number, v1: number): void => {
      if (u1 - u0 < 1e-6 || v1 - v0 < 1e-6) return;
      if (axis === 'x') this.box(u0, v0, line - h, u1, v1, line + h, kind);
      else this.box(line - h, v0, u0, line + h, v1, u1, kind);
    };
    const ops = openings
      .map((o) => ({ u0: Math.max(a, o.u0), u1: Math.min(b, o.u1), y0: Math.max(y0, o.y0), y1: Math.min(y1, o.y1) }))
      .filter((o) => o.u1 > o.u0 && o.y1 > o.y0)
      .sort((p, q) => p.u0 - q.u0);
    // Split the span at opening edges; each slice is solid except where an opening is.
    const cuts = [a, b];
    for (const o of ops) cuts.push(o.u0, o.u1);
    cuts.sort((p, q) => p - q);
    for (let c = 0; c + 1 < cuts.length; c++) {
      const u0 = cuts[c]!;
      const u1 = cuts[c + 1]!;
      if (u1 - u0 < 1e-6) continue;
      const mid = (u0 + u1) / 2;
      const holes = ops.filter((o) => o.u0 <= mid && o.u1 >= mid).sort((p, q) => p.y0 - q.y0);
      let v = y0;
      for (const o of holes) {
        put(u0, u1, v, o.y0);
        v = Math.max(v, o.y1);
      }
      put(u0, u1, v, y1);
    }
  }

  /** Wedge whose top rises from y0 to y1 in direction `rise`; solid down to `bottom`. */
  ramp(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, rise: RampDef['rise'], bottom = y0 - 0.5): void {
    this.ramps.push({ min: [x0, bottom, z0], max: [x1, y1, z1], rise });
    // RampDef wedges start their slope at min.y; lift the low edge to y0 with a block so
    // the walking surface goes from y0 to y1 exactly.
    if (y0 - bottom > 1e-6) {
      this.ramps.pop();
      this.box(x0, bottom, z0, x1, y0, z1, K.Ramp);
      this.ramps.push({ min: [x0, y0, z0], max: [x1, y1, z1], rise });
    }
  }

  /** Stairs: `steps` boxes from y0 up to y1 in direction `rise` (riser <= step-up). */
  stairs(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, rise: RampDef['rise'], steps: number): void {
    const len = rise === '+x' || rise === '-x' ? x1 - x0 : z1 - z0;
    const tread = len / steps;
    const riser = (y1 - y0) / steps;
    for (let s = 0; s < steps; s++) {
      const top = y0 + riser * (s + 1);
      const a = tread * s;
      const b = len;
      // Each step is a block from its tread start to the far (high) end.
      switch (rise) {
        case '+x':
          this.box(x0 + a, y0 - 0.5, z0, x0 + b, top, z1, K.Ramp);
          break;
        case '-x':
          this.box(x1 - b, y0 - 0.5, z0, x1 - a, top, z1, K.Ramp);
          break;
        case '+z':
          this.box(x0, y0 - 0.5, z0 + a, x1, top, z0 + b, K.Ramp);
          break;
        case '-z':
          this.box(x0, y0 - 0.5, z1 - b, x1, top, z1 - a, K.Ramp);
          break;
      }
    }
  }

  pillar(cx: number, cz: number, size: number, y0: number, y1: number, kind: SurfaceKind = K.Block): void {
    const h = size / 2;
    this.box(cx - h, y0, cz - h, cx + h, y1, cz + h, kind);
  }

  /** Low railing along x or z. */
  railing(axis: 'x' | 'z', line: number, a: number, b: number, y: number, height = 1.05): void {
    this.wall(axis, line, a, b, y, y + height, [], K.Trim, 0.12);
  }

  /** Thin emissive strip flush on a surface: along x or z at (line, y). */
  trim(axis: 'x' | 'z', line: number, a: number, b: number, y: number, out: number, kind: SurfaceKind = K.Trim): void {
    // `out` is the signed offset of the strip's face from the wall line.
    const t = 0.05;
    const lo = Math.min(line, line + out);
    const hi = Math.max(line, line + out) + (out === 0 ? t : 0);
    if (axis === 'x') this.box(a, y, lo, b, y + 0.12, hi, kind);
    else this.box(lo, y, a, hi, y + 0.12, b, kind);
  }

  /** Horizontal pipe along the ceiling corner (decor, out of reach). */
  pipe(axis: 'x' | 'z', a: number, b: number, c: number, y: number): void {
    if (axis === 'x') this.box(a, y - 0.3, c - 0.15, b, y, c + 0.15, K.Block);
    else this.box(c - 0.15, y - 0.3, a, c + 0.15, y, b, K.Block);
  }

  region(x0: number, z0: number, x1: number, z1: number, y: number, space: number, tag: WalkRegion['tag']): void {
    this.regions.push({ min: [x0, z0], max: [x1, z1], y, space, tag });
  }

  pad(pos: Vec3, target: Vec3, apex: number, required = false): void {
    if (required) this.requiredPads.add(this.pads.length);
    this.pads.push({ pos, target, apex });
  }
}
