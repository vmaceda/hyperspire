/** Shared harness for combat tests: a flat arena, fighters driven by action masks. */
import { emptyFrame, type InputFrame } from '../../src/input/actions';
import { buildLevelGeometry, SurfaceKind, type BoxDef, type LevelDef } from '../../src/world/level';
import { CollisionWorld } from '../../src/world/collision';
import { makePlayerState, PlayerController } from '../../src/game/movement/player';
import { movementTunables } from '../../src/game/movement/tunables';
import { CombatSystem } from '../../src/game/combat/combat';
import { combatTunables, WEAPON_INFO, WeaponId, type CombatTunables } from '../../src/game/combat/config';
import { Action, bit } from '../../src/input/actions';
import { CombatEventType as E, type CombatEvent, type Fighter } from '../../src/game/combat/types';
import type { SpawnDef } from '../../src/world/gen/types';

export const DT = 1 / 60;
export const mt = movementTunables;

// =======================================================================================
// Harness

export function level(boxes: BoxDef[] = []): LevelDef {
  return {
    name: 'arena',
    boxes: [{ min: [-80, -1, -80], max: [80, 0, 80], kind: SurfaceKind.Floor }, ...boxes],
    ramps: [],
    pads: [],
    rings: [],
    anchors: [],
    teleporters: [],
    signs: [],
    spawn: { pos: [0, 0, 0], yaw: 0 },
    killY: -50,
  };
}

export const spawn = (x: number, z: number): SpawnDef => ({ pos: [x, 0, z], yaw: 0, node: 0, team: -1 });

export interface Arena {
  sys: CombatSystem;
  frames: InputFrame[];
  prevHeld: number[];
  /** Every event seen since the arena was made. */
  log: CombatEvent[];
}

export function arena(boxes: BoxDef[] = [], t: Partial<CombatTunables> = {}, spawns: SpawnDef[] = [spawn(0, 0)], team = false): Arena {
  const lv = level(boxes);
  const world = new CollisionWorld(buildLevelGeometry(lv));
  const controller = new PlayerController(world, lv, mt);
  const sys = new CombatSystem(world, controller, lv, { ...structuredClone(combatTunables), ...t }, mt, { spawns, items: [], team });
  return { sys, frames: [], prevHeld: [], log: [] };
}

/** Add a fighter standing at (x, z), facing yaw, no spawn protection. */
export function fighter(a: Arena, name: string, x: number, z: number, yaw = 0, team = -1): Fighter {
  const f = a.sys.addFighter(name, team, false, makePlayerState(a.sys.level, mt));
  place(f, x, 0, z);
  f.s.yaw = yaw;
  f.protectT = 0;
  a.frames.push(emptyFrame());
  a.prevHeld.push(0);
  return f;
}

export function place(f: Fighter, x: number, y: number, z: number): void {
  Object.assign(f.s, { x, y, z, vx: 0, vy: 0, vz: 0, grounded: true });
  Object.assign(f.prev, f.s);
}

export function give(a: Arena, f: Fighter, w: WeaponId): void {
  f.owned |= 1 << w;
  f.ammo[w] = WEAPON_INFO[w]!.maxAmmo;
  f.weapon = f.switchTo = w;
  f.switchT = 0;
  f.charge = -1;
}

export const eyeY = (f: Fighter): number => f.s.y + f.s.height - 0.18;

/** Point fighter f's view at world point (x, y, z). */
export function aimAt(f: Fighter, x: number, y: number, z: number): void {
  const dx = x - f.s.x;
  const dy = y - eyeY(f);
  const dz = z - f.s.z;
  f.s.yaw = Math.atan2(-dx, -dz);
  f.s.pitch = Math.atan2(dy, Math.hypot(dx, dz));
}

export const chest = (o: Fighter): [number, number, number] => [o.s.x, o.s.y + o.s.height * 0.55, o.s.z];

/** Step the arena once. `held[i]` is the action mask fighter i holds this tick. */
export function step(a: Arena, held: number[] = [], look: [number, number][] = []): CombatEvent[] {
  for (let i = 0; i < a.frames.length; i++) {
    const fr = a.frames[i]!;
    const h = held[i] ?? 0;
    Object.assign(fr, emptyFrame());
    fr.held = h;
    fr.lookYaw = look[i]?.[0] ?? 0;
    fr.lookPitch = look[i]?.[1] ?? 0;
    fr.pressed = h & ~a.prevHeld[i]!;
    fr.released = a.prevHeld[i]! & ~h;
    a.prevHeld[i] = h;
  }
  a.sys.step(a.frames, DT);
  const out: CombatEvent[] = [];
  for (let k = 0; k < a.sys.eventCount; k++) out.push({ ...a.sys.events[k]! });
  a.log.push(...out);
  return out;
}

export const FIRE = bit(Action.Fire);
export const ALT = bit(Action.AltFire);
export const of = (log: CombatEvent[], type: number): CombatEvent[] => log.filter((e) => e.type === type);
export const sum = (log: CombatEvent[], target: number): number => of(log, E.Hit).filter((e) => e.b === target).reduce((s, e) => s + e.value, 0);

