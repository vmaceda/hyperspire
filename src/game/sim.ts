/**
 * GameSim: everything the simulation owns for one session. Pure data plus static
 * level collision; no DOM, renderer or audio. Advanced by the fixed-step loop.
 *
 * Without a match setup (Movement Lab, movement tests) it is the Phase 1 movement
 * sandbox: one player, Fire drives the harpoon. With a match setup (generated maps)
 * it runs combat: the player is fighter 0, target drones are fighters 1..n, and every
 * fighter goes through the same movement controller and weapon code.
 */
import { buildLevelGeometry, type LevelDef } from '../world/level';
import { CollisionWorld } from '../world/collision';
import { emptyFrame, type InputFrame } from '../input/actions';
import { makePlayerState, PlayerController, type PlayerState } from './movement/player';
import type { MovementTunables } from './movement/tunables';
import { DebugFlyer, makeFlyerState } from './debugFlyer';
import type { FlyerTunables } from '../core/config';
import { CombatSystem, type CombatSetup } from './combat/combat';
import type { CombatTunables } from './combat/config';
import type { Fighter } from './combat/types';
import { DRONE_NAMES, DroneBrain, DroneNav, type DroneTunables } from '../ai/drone';
import type { NavGraph } from '../world/nav/navGraph';
import { RngRoot } from '../core/rng';

export interface MatchSetup extends CombatSetup {
  combatTunables: CombatTunables;
  drones: DroneTunables;
  /** Nav graph for drone pathing (null: drones hold position). */
  nav: NavGraph | null;
  /** Nodes drones roam between (items and spawns). */
  goals: number[];
  /** Seeds the drones' decisions. */
  seed: string;
  playerName?: string;
}

export class GameSim {
  readonly world: CollisionWorld;
  readonly controller: PlayerController;
  player: PlayerState;
  /** Player state at the previous tick, for render interpolation. */
  prev: PlayerState;
  tick = 0;
  /** Debug noclip camera (Phase 0 flyer); when on, the player is frozen. */
  noclip = false;
  readonly flyer = new DebugFlyer(makeFlyerState());
  readonly combat: CombatSystem | null = null;
  readonly brains: DroneBrain[] = [];
  private readonly frames: InputFrame[] = [];
  private readonly idle = emptyFrame();

  constructor(
    readonly level: LevelDef,
    readonly tunables: MovementTunables,
    private readonly flyerTunables: FlyerTunables,
    readonly match: MatchSetup | null = null,
  ) {
    this.world = new CollisionWorld(buildLevelGeometry(level));
    this.controller = new PlayerController(this.world, level, tunables);
    this.player = makePlayerState(level, tunables);
    this.prev = { ...this.player };
    if (match) {
      const combat = new CombatSystem(this.world, this.controller, level, match.combatTunables, tunables, match);
      this.combat = combat;
      const me = combat.addFighter(match.playerName ?? 'YOU', match.team ? 0 : -1, false, this.player);
      this.prev = me.prev;
      combat.respawn(me);
      const nav = match.nav && match.goals.length ? new DroneNav(match.nav, match.goals, level.zones) : null;
      const root = new RngRoot(`${match.seed}|drones`, 1);
      const n = Math.min(match.drones.count, DRONE_NAMES.length);
      for (let i = 0; i < n; i++) {
        const team = match.team ? (i + 1) % 2 : -1;
        const f = combat.addFighter(DRONE_NAMES[i]!, team, true, makePlayerState(level, tunables));
        combat.respawn(f);
        this.brains.push(new DroneBrain(f, root.fork('drone', i), nav, match.drones));
      }
      for (let i = 0; i < combat.fighters.length; i++) this.frames.push(emptyFrame());
      // Clear the respawn events from setup so the first frame does not announce them.
      combat.eventCount = 0;
    }
  }

  get fighters(): Fighter[] {
    return this.combat ? this.combat.fighters : [];
  }

  get me(): Fighter | null {
    return this.combat ? this.combat.fighters[0]! : null;
  }

  step(f: InputFrame, dt: number): void {
    this.tick++;
    if (this.combat) {
      const c = this.combat;
      if (this.noclip) this.flyer.step(f, dt, this.flyerTunables);
      this.frames[0] = this.noclip ? this.idle : f;
      for (let i = 0; i < this.brains.length; i++) this.brains[i]!.think(c, this.frames[i + 1]!, dt);
      c.step(this.frames, dt);
      return;
    }
    if (this.noclip) {
      this.flyer.step(f, dt, this.flyerTunables);
      return;
    }
    Object.assign(this.prev, this.player);
    this.controller.step(this.player, f, dt);
    if (this.player.teleported) Object.assign(this.prev, this.player);
  }

  setNoclip(on: boolean): void {
    if (on === this.noclip) return;
    this.noclip = on;
    if (on) {
      const p = this.player;
      Object.assign(this.flyer.cur, { x: p.x, y: p.y + p.height - 0.18, z: p.z, vx: 0, vy: 0, vz: 0, yaw: p.yaw, pitch: p.pitch });
      Object.assign(this.flyer.prev, this.flyer.cur);
    } else {
      const c = this.flyer.cur;
      Object.assign(this.player, { x: c.x, y: c.y - 1.62, z: c.z, vx: 0, vy: 0, vz: 0, yaw: c.yaw, pitch: c.pitch, grounded: false, peakY: c.y });
      Object.assign(this.prev, this.player);
    }
  }

  reset(): void {
    Object.assign(this.player, makePlayerState(this.level, this.tunables));
    Object.assign(this.prev, this.player);
    this.tick = 0;
  }

  /** Snapshot for replays and tests. */
  snapshot(): PlayerState {
    return { ...this.player };
  }
}
