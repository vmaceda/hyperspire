/**
 * Live Remix at match time (Phase 5). The generator planned the elements and proved
 * every arena state safe (src/world/gen/remix.ts); this class runs the schedule:
 *
 *   every `every` seconds of live play: a "Remix in N" warning `warn` seconds ahead,
 *   then the next state; each element moves to its new extension over `moveTime`.
 *
 * While elements move, the bots' nav blocks the edges of BOTH the old and the new
 * state (the generator validated that union), then only the new state's once settled.
 *
 * Bodies are never crushed or stranded:
 *   - a closing gate first pushes anyone in its slot out along the corridor, to the
 *     nearer side;
 *   - a riser carries whoever stands on it, up or down, with the top;
 *   - a retracting bridge just lets riders drop into the pit (it has ramps out).
 * Everything is a function of match time, so replays and lockstep stay deterministic.
 */
import type { CollisionWorld, Mover } from '../world/collision';
import { RemixKind, type RemixPlan } from '../world/level';
import type { CombatSystem } from './combat/combat';
import { CombatEventType as E } from './combat/types';

export interface RemixTunables {
  /** Seconds of live play between remixes. */
  every: number;
  /** Warning lead time ("Remix in 10"). */
  warn: number;
  /** Seconds an element takes to move fully. */
  moveTime: number;
}

export const remixRunTunables: RemixTunables = { every: 60, warn: 10, moveTime: 1.2 };

export class LiveRemix {
  /** Current extension per element, 0 (inactive) to 1 (active). */
  readonly ext: Float64Array;
  private readonly target: Float64Array;
  readonly movers: Mover[] = [];
  /** Index into plan.states of the current (or arriving) state. */
  state = 0;
  private prevMask = 0;
  private t = 0;
  private warned = false;
  /** Seconds until the elements settle (0 when still). */
  moving = 0;
  /** Edge mask the bots plan with (1 = blocked). Rebuilt on each change. */
  readonly blocked: Uint8Array;
  /** Bumped whenever `blocked` changes (bots re-path). */
  version = 0;
  /** Number of remixes applied this match. */
  count = 0;

  constructor(
    readonly plan: RemixPlan,
    private readonly world: CollisionWorld,
    private readonly sys: CombatSystem,
    public tun: RemixTunables,
    edgeCount: number,
  ) {
    const n = plan.elements.length;
    this.ext = new Float64Array(n);
    this.target = new Float64Array(n);
    this.blocked = new Uint8Array(edgeCount);
    for (const el of plan.elements) {
      const m: Mover = { active: false, min: [el.min[0], el.min[1], el.min[2]], max: [el.max[0], el.max[1], el.max[2]] };
      this.movers.push(m);
      world.movers.push(m);
    }
    this.apply(plan.states[0]!);
    for (let i = 0; i < n; i++) this.place(i, this.target[i]!);
    this.rebuildBlocked(plan.states[0]!);
  }

  /** Seconds until the next remix lands. */
  get untilNext(): number {
    return Math.max(0, this.tun.every - this.t);
  }

  get mask(): number {
    return this.plan.states[this.state]!;
  }

  /** Step during live play. Emits Remix events into the combat stream. */
  step(dt: number): void {
    this.t += dt;
    if (!this.warned && this.t >= this.tun.every - this.tun.warn) {
      this.warned = true;
      this.sys.emit(E.Remix, -1, -1, 0, 0, 0, this.tun.warn, 0, 0);
    }
    if (this.t >= this.tun.every) {
      this.t -= this.tun.every;
      this.warned = false;
      this.next();
    }
    if (this.moving > 0) {
      this.moving = Math.max(0, this.moving - dt);
      const step = dt / this.tun.moveTime;
      for (let i = 0; i < this.ext.length; i++) {
        const cur = this.ext[i]!;
        const tgt = this.target[i]!;
        if (cur === tgt) continue;
        this.place(i, cur < tgt ? Math.min(tgt, cur + step) : Math.max(tgt, cur - step));
      }
      if (this.moving === 0) this.rebuildBlocked(this.mask);
    }
  }

  /** Remix on the next live tick, without a warning (debug panel). */
  soon(): void {
    this.t = this.tun.every;
    this.warned = true;
  }

  /** Advance to the next state now (the schedule calls this; so can tests and debug). */
  next(): void {
    this.prevMask = this.mask;
    this.state = (this.state + 1) % this.plan.states.length;
    this.apply(this.mask);
    this.moving = this.tun.moveTime + 0.05;
    this.count++;
    // Mid-move, both layouts' blockers may stand: plan around the union.
    this.rebuildBlocked(this.mask | this.prevMask);
    this.sys.emit(E.Remix, -1, -1, 0, 1, 0, this.state, 0, 0);
  }

  private apply(mask: number): void {
    for (let i = 0; i < this.target.length; i++) this.target[i] = mask & (1 << i) ? 1 : 0;
  }

  private rebuildBlocked(mask: number): void {
    this.blocked.fill(0);
    this.plan.elements.forEach((el, i) => {
      if (mask & (1 << i)) for (const e of el.edges) this.blocked[e] = 1;
    });
    this.version++;
  }

  /** Move element i to extension k, pushing or carrying fighters as it goes. */
  /** Online client: set an element's extension from a snapshot (geometry only, nobody is pushed). */
  setExt(i: number, k: number): void {
    if (this.ext[i] !== k) this.place(i, k, false);
  }

  private place(i: number, k: number, push = true): void {
    const el = this.plan.elements[i]!;
    const m = this.movers[i]!;
    const old = this.ext[i]!;
    this.ext[i] = k;
    if (el.kind === RemixKind.Bridge) {
      // Slides out along +x from its anchored end.
      m.min[0] = el.min[0];
      m.max[0] = el.min[0] + (el.max[0] - el.min[0]) * k;
      m.active = k > 0.001;
      return;
    }
    const dy = -(1 - k) * el.travel;
    const oldTop = el.max[1] - (1 - old) * el.travel;
    m.min[1] = el.min[1] + dy;
    m.max[1] = el.max[1] + dy;
    m.active = k > 0.001;
    const lift = m.max[1] - oldTop;
    if (!push) return;
    const r = 0.45;
    for (const f of this.sys.fighters) {
      if (!f.alive) continue;
      const s = f.s;
      const inX = s.x > el.min[0] - r && s.x < el.max[0] + r;
      const inZ = s.z > el.min[2] - r && s.z < el.max[2] + r;
      if (!inX || !inZ) continue;
      if (el.kind === RemixKind.Riser) {
        // Standing on (or just above) the top: ride it.
        if (Math.abs(s.y - oldTop) < 0.2 && s.vy <= 0.5) {
          s.y += lift;
          f.prev.y += lift;
        }
        continue;
      }
      // Gate: only bodies within its height matter; push them out along the corridor.
      if (s.y > m.max[1] || s.y + s.height < m.min[1] || lift <= 0) continue;
      const thinX = el.max[0] - el.min[0] < el.max[2] - el.min[2];
      if (thinX) {
        const c = (el.min[0] + el.max[0]) / 2;
        s.x = s.x < c ? el.min[0] - r - 0.05 : el.max[0] + r + 0.05;
        f.prev.x = s.x;
      } else {
        const c = (el.min[2] + el.max[2]) / 2;
        s.z = s.z < c ? el.min[2] - r - 0.05 : el.max[2] + r + 0.05;
        f.prev.z = s.z;
      }
    }
  }

  /** Detach the movers from the world (match teardown). */
  dispose(): void {
    for (const m of this.movers) {
      const j = this.world.movers.indexOf(m);
      if (j >= 0) this.world.movers.splice(j, 1);
    }
  }
}
