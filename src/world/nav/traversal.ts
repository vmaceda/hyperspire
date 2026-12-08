/**
 * Traversal validation by simulation: run the real PlayerController (the same code the
 * game uses) with scripted input, and add a nav edge only if the simulated player lands
 * where the generator intended. Used for jump pads and for gaps between platforms.
 *
 * Validation uses a frozen copy of the default movement tunables (dodge A, air A), so a
 * seed's map does not depend on what a player has tuned in their debug panel.
 */
import type { CollisionWorld } from '../collision';
import type { LevelDef } from '../level';
import { Action, emptyFrame } from '../../input/actions';
import { makePlayerState, MoveEvent, PlayerController, type PlayerState } from '../../game/movement/player';
import { movementTunables, type MovementTunables } from '../../game/movement/tunables';
import type { GapCandidate } from '../gen/spaces';
import { NavEdgeKind, type Side } from '../gen/types';
import type { NavGraph } from './navGraph';

export const VALIDATION_TUNABLES: MovementTunables = structuredClone({ ...movementTunables, dodgeVariant: 'A', airVariant: 'A' });

const DT = 1 / 60;
/** Yaw facing each side: forward is (-sin yaw, -cos yaw). */
const YAW: Record<Side, number> = { 0: 0, 1: -Math.PI / 2, 2: Math.PI, 3: Math.PI / 2 };

export class TraversalSim {
  readonly ctl: PlayerController;
  private readonly s: PlayerState;
  private readonly f = emptyFrame();
  ticks = 0;
  runs = 0;

  constructor(world: CollisionWorld, level: LevelDef) {
    this.ctl = new PlayerController(world, level, VALIDATION_TUNABLES);
    this.s = makePlayerState(level, VALIDATION_TUNABLES);
  }

  private reset(x: number, y: number, z: number, yaw: number): PlayerState {
    const s = this.s;
    const fresh = makePlayerState(this.ctl.level, VALIDATION_TUNABLES);
    Object.assign(s, fresh, { x, y, z, yaw, peakY: y });
    this.runs++;
    return s;
  }

  private frame(moveY: number, press: number): void {
    const f = this.f;
    f.moveX = 0;
    f.moveY = moveY;
    f.lookYaw = 0;
    f.lookPitch = 0;
    f.pressed = press;
    f.held = press;
    f.released = 0;
    f.dodgeX = 0;
    f.dodgeY = moveY > 0 ? 1 : 0;
  }

  /** Stand on a pad with no input; return the landing position and airtime, or null. */
  pad(x: number, y: number, z: number): { x: number; y: number; z: number; t: number } | null {
    const s = this.reset(x, y + 0.02, z, 0);
    let airborne = false;
    for (let t = 0; t < 360; t++) {
      this.frame(0, 0);
      this.ctl.step(s, this.f, DT);
      this.ticks++;
      if (s.events & MoveEvent.Respawn) return null;
      if (!s.grounded) airborne = true;
      else if (airborne && t > 5) return { x: s.x, y: s.y, z: s.z, t: t * DT };
      if (s.y < this.ctl.level.killY + 1) return null;
    }
    return null;
  }

  /**
   * Run off platform a toward platform b and try two techniques: jump + double jump, and
   * dodge + double jump. Returns the landing point on b and travel time, or null.
   */
  gap(gp: GapCandidate): { x: number; y: number; z: number; t: number; sx: number; sz: number } | null {
    const { a, b, dir } = gp;
    const ovA = dir === 1 || dir === 3 ? [Math.max(a.z0, b.z0), Math.min(a.z1, b.z1)] : [Math.max(a.x0, b.x0), Math.min(a.x1, b.x1)];
    const lat = (ovA[0]! + ovA[1]!) / 2;
    // Take-off edge and run-up start (up to 6 m back, at least 0.6 m inside a).
    let edge: number;
    let sx: number;
    let sz: number;
    if (dir === 1) {
      edge = a.x1;
      sx = Math.max(a.x0 + 0.6, edge - 6);
      sz = lat;
    } else if (dir === 3) {
      edge = a.x0;
      sx = Math.min(a.x1 - 0.6, edge + 6);
      sz = lat;
    } else if (dir === 2) {
      edge = a.z1;
      sz = Math.max(a.z0 + 0.6, edge - 6);
      sx = lat;
    } else {
      edge = a.z0;
      sz = Math.min(a.z1 - 0.6, edge + 6);
      sx = lat;
    }
    // Past b's near edge by a metre: brake (air control backwards) to stop on small targets.
    const over = (x: number, z: number): boolean =>
      dir === 1 ? x > b.x0 + 1 : dir === 3 ? x < b.x1 - 1 : dir === 2 ? z > b.z0 + 1 : z < b.z1 - 1;
    const gapLen = dir === 1 ? b.x0 - a.x1 : dir === 3 ? a.x0 - b.x1 : dir === 2 ? b.z0 - a.z1 : a.z0 - b.z1;
    // A single hop first (short gaps), then the double-jump techniques.
    const techniques = gapLen <= 5 && b.y <= a.y + 1 ? (['hop', 'jump', 'dodge'] as const) : (['jump', 'dodge'] as const);
    for (const technique of techniques) {
      const s = this.reset(sx, a.y + 0.02, sz, YAW[dir]);
      let phase = 0; // 0 run-up, 1 airborne (waiting for apex), 2 done pressing
      let airborne = false;
      for (let t = 0; t < 240; t++) {
        const toEdge = dir === 1 ? edge - s.x : dir === 3 ? s.x - edge : dir === 2 ? edge - s.z : s.z - edge;
        let press = 0;
        if (phase === 0 && (toEdge < 0.5 || !s.grounded)) {
          press = technique === 'dodge' && s.grounded ? 1 << Action.Dodge : 1 << Action.Jump;
          phase = technique === 'hop' ? 2 : 1;
        } else if (phase === 1 && !s.grounded && s.vy <= 0.5) {
          press = 1 << Action.Jump; // double jump at the top of the arc
          phase = 2;
        }
        this.frame(airborne && over(s.x, s.z) ? -1 : 1, press);
        this.ctl.step(s, this.f, DT);
        this.ticks++;
        if (!s.grounded) airborne = true;
        // Falling below the target with no jump left: this attempt cannot land on b.
        if (phase === 2 && airborne && s.vy < 0 && s.y < b.y - 0.6) break;
        if (airborne && s.grounded) {
          const onB = s.x >= b.x0 - 0.05 && s.x <= b.x1 + 0.05 && s.z >= b.z0 - 0.05 && s.z <= b.z1 + 0.05 && Math.abs(s.y - b.y) < 0.35;
          if (onB) return { x: s.x, y: s.y, z: s.z, t: t * DT, sx, sz };
          break;
        }
      }
    }
    return null;
  }
}

/** Validate pads: add Pad edges for pads that land on a node; return failing pad indices. */
export function validatePads(sim: TraversalSim, nav: NavGraph, level: LevelDef): number[] {
  const failed: number[] = [];
  level.pads.forEach((pad, i) => {
    const r = sim.pad(pad.pos[0], pad.pos[1], pad.pos[2]);
    const tgt = pad.target;
    if (!r || Math.hypot(r.x - tgt[0], r.z - tgt[2]) > 2 || Math.abs(r.y - tgt[1]) > 0.5) {
      failed.push(i);
      return;
    }
    const to = nav.nearest(r.x, r.y, r.z, 2.5, 0.6);
    const from = nav.nearest(pad.pos[0], pad.pos[1], pad.pos[2], 1.2, 0.6);
    if (to < 0 || from < 0) {
      failed.push(i);
      return;
    }
    nav.addEdge(from, to, NavEdgeKind.Pad, r.t + 0.2);
  });
  return failed;
}

/** Simulate gap candidates and add Gap edges. Equal-height pairs are simulated once. */
export function validateGaps(sim: TraversalSim, nav: NavGraph, gaps: GapCandidate[]): number {
  const done = new Map<string, boolean>();
  let added = 0;
  for (const gp of gaps) {
    const key = (r: GapCandidate['a']): string => `${r.x0},${r.z0},${r.x1},${r.z1},${r.y}`;
    const k = `${key(gp.a)}>${key(gp.b)}`;
    if (done.has(k)) continue;
    // Shapes that never validate in practice (long and level-or-up, or high and wide).
    const len = gp.dir === 1 ? gp.b.x0 - gp.a.x1 : gp.dir === 3 ? gp.a.x0 - gp.b.x1 : gp.dir === 2 ? gp.b.z0 - gp.a.z1 : gp.a.z0 - gp.b.z1;
    const rise = gp.b.y - gp.a.y;
    if ((len > 10 && rise > -0.5) || (rise > 1 && len > 6)) {
      done.set(k, false);
      continue;
    }
    const r = sim.gap(gp);
    done.set(k, r !== null);
    if (!r) continue;
    const from = nav.nearest(r.sx, gp.a.y, r.sz, 2.5, 0.6);
    const to = nav.nearest(r.x, r.y, r.z, 2.5, 0.6);
    if (from < 0 || to < 0) continue;
    nav.addEdge(from, to, NavEdgeKind.Gap, r.t + 0.5);
    added++;
    // Mirror for equal heights: the same jump works the other way.
    if (Math.abs(gp.a.y - gp.b.y) < 1e-6) {
      const back = `${key(gp.b)}>${key(gp.a)}`;
      if (!done.has(back)) {
        done.set(back, true);
        const f2 = nav.nearest(r.x, r.y, r.z, 2.5, 0.6);
        const t2 = nav.nearest(r.sx, gp.a.y, r.sz, 2.5, 0.6);
        if (f2 >= 0 && t2 >= 0) {
          nav.addEdge(f2, t2, NavEdgeKind.Gap, r.t + 0.5);
          added++;
        }
      }
    }
  }
  return added;
}
