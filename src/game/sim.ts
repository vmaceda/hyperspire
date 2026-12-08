/**
 * GameSim: everything the simulation owns for one session. Pure data plus static
 * level collision; no DOM, renderer or audio. Advanced by the fixed-step loop.
 */
import { buildLevelGeometry, type LevelDef } from '../world/level';
import { CollisionWorld } from '../world/collision';
import type { InputFrame } from '../input/actions';
import { makePlayerState, PlayerController, type PlayerState } from './movement/player';
import type { MovementTunables } from './movement/tunables';
import { DebugFlyer, makeFlyerState } from './debugFlyer';
import type { FlyerTunables } from '../core/config';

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

  constructor(
    readonly level: LevelDef,
    readonly tunables: MovementTunables,
    private readonly flyerTunables: FlyerTunables,
  ) {
    this.world = new CollisionWorld(buildLevelGeometry(level));
    this.controller = new PlayerController(this.world, level, tunables);
    this.player = makePlayerState(level, tunables);
    this.prev = { ...this.player };
  }

  step(f: InputFrame, dt: number): void {
    this.tick++;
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
    this.player = makePlayerState(this.level, this.tunables);
    this.prev = { ...this.player };
    this.tick = 0;
  }

  /** Snapshot for replays and tests. */
  snapshot(): PlayerState {
    return { ...this.player };
  }
}
