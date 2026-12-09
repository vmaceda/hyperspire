/**
 * GameSim: everything the simulation owns for one session. Pure data plus static
 * level collision; no DOM, renderer or audio. Advanced by the fixed-step loop.
 *
 * Without a match setup (Movement Lab, movement tests) it is the Phase 1 movement
 * sandbox: one player, Fire drives the harpoon. With a match setup (generated maps)
 * it runs an arena match: the player is fighter 0 and bots are fighters 1..n; every
 * fighter goes through the same movement controller and weapon code, and the Match
 * (modes, limits, Hype) steps after combat.
 */
import { GauntletRun, gauntletTunables, type GauntletSetup, type GauntletTunables } from './gauntlet/run';
import { LiveRemix, remixRunTunables, type RemixTunables } from './remix';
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
import { BotBrain, planGap, type BotTunables } from '../ai/bot';
import { NavEdgeKind } from '../world/gen/types';
import { BotNav } from '../ai/botNav';
import { EXTRA_BOTS, PERSONALITIES, type Personality } from '../ai/personalities';
import type { NavGraph } from '../world/nav/navGraph';
import { isTeamMode, type ModeId } from '../world/gen/types';
import { RngRoot } from '../core/rng';
import { Match, MatchPhase, type MatchTunables } from './match';
import { Objectives, objectiveTunables, type ModeGoal, type ObjectiveTunables } from './objectives';
import { has, mutateMovement, MutatorId, Mutators, mutatorTunables, type MutatorTunables } from './mutators';

/** One bot seat, for benches and tests that pick the line-up themselves. */
export interface Seat {
  tier: number;
  /** Index into PERSONALITIES. */
  personality: number;
  name?: string;
  team?: number;
}

export interface MatchSetup extends CombatSetup {
  combatTunables: CombatTunables;
  bots: BotTunables;
  match: MatchTunables;
  mode: ModeId;
  /** Player count from the map blueprint (bots = players - 1 unless overridden). */
  players: number;
  /** Nav graph for bot pathing (null: bots hold position). */
  nav: NavGraph | null;
  /** Nodes bots roam between (items and spawns). */
  goals: number[];
  /** Seeds the bots' decisions and the roster. */
  seed: string;
  playerName?: string;
  /** Headless: no human seat; every fighter is a bot (benches and tests). */
  noPlayer?: boolean;
  /** Explicit line-up instead of the seeded roster. */
  seats?: Seat[];
  /** Mutator bitmask (see mutators.ts) and its tunables. */
  mutators?: number;
  mutatorTunables?: MutatorTunables;
  /** Gauntlet Run course data (rooms, connectors, node spaces); gauntlet mode only. */
  gauntlet?: GauntletSetup;
  gauntletTunables?: GauntletTunables;
  /** Live Remix: false turns it off; tunables default to remixRunTunables. */
  remix?: boolean;
  remixTunables?: RemixTunables;
  /** Core Heist / King of the Spire tunables (default objectiveTunables). */
  objectiveTunables?: ObjectiveTunables;
}

/** How many bots a match gets: explicit count, else Duel 1, else the map's players - 1 (team: even sides). */
export function botCount(setup: Pick<MatchSetup, 'bots' | 'mode' | 'players' | 'noPlayer'>): number {
  // Gauntlet Run: solo; with no player, one runner bot plays it (tests, benches).
  if (setup.mode === 'gauntlet') return setup.noPlayer ? 1 : 0;
  if (setup.bots.count >= 0) return Math.min(11, setup.bots.count);
  if (setup.mode === 'duel') return 1;
  // Team Frenzy rounds an odd blueprint up so the two teams are even (player + bots).
  const players = isTeamMode(setup.mode) ? Math.min(12, setup.players + (setup.players % 2)) : setup.players;
  return Math.max(1, Math.min(11, players - 1));
}

/** The seeded roster: a shuffle of the eight personalities, then the three extras. */
export function roster(seed: string, n: number, tier: number, mixed: boolean, team: boolean): Seat[] {
  const rng = new RngRoot(`${seed}|roster`, 1).stream('order');
  const order = PERSONALITIES.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const spread = [0, -1, 1, -2, 2, 0, -1, 1, -2, 2, 0];
  const seats: Seat[] = [];
  for (let i = 0; i < n; i++) {
    const extra = i >= PERSONALITIES.length ? EXTRA_BOTS[i - PERSONALITIES.length] : undefined;
    const pi = extra ? extra.personality : order[i]!;
    const seat: Seat = { tier: Math.max(1, Math.min(8, tier + (mixed ? spread[i]! : 0))), personality: pi, name: extra ? extra.name : PERSONALITIES[pi]!.name };
    // Team Frenzy: the player is on team 0; bots alternate starting with team 1.
    if (team) seat.team = (i + 1) % 2;
    seats.push(seat);
  }
  return seats;
}

export class GameSim {
  readonly world: CollisionWorld;
  readonly controller: PlayerController;
  player: PlayerState;
  /** Player state at the previous tick, for render interpolation. */
  prev: PlayerState;
  tick = 0;
  /** Active mutators (null when none). */
  readonly mutators: Mutators | null = null;
  /** Debug noclip camera (Phase 0 flyer); when on, the player is frozen. */
  noclip = false;
  readonly flyer = new DebugFlyer(makeFlyerState());
  readonly combat: CombatSystem | null = null;
  readonly matchState: Match | null = null;
  readonly brains: BotBrain[] = [];
  readonly botNav: BotNav | null = null;
  /** Gauntlet Run state (gauntlet mode only). */
  readonly gauntlet: GauntletRun | null = null;
  /** Live Remix schedule (generated arenas that planned one; null otherwise). */
  readonly remix: LiveRemix | null = null;
  /** Fighter index of each brain (brains[i] drives fighters[brainOf[i]]). */
  private readonly brainOf: number[] = [];
  private readonly frames: InputFrame[] = [];
  private readonly idle = emptyFrame();
  private readonly lookOnly = emptyFrame();

  constructor(
    readonly level: LevelDef,
    public tunables: MovementTunables,
    private readonly flyerTunables: FlyerTunables,
    readonly match: MatchSetup | null = null,
  ) {
    this.world = new CollisionWorld(buildLevelGeometry(level));
    const mask = match?.mutators ?? 0;
    const mutT = match?.mutatorTunables ?? mutatorTunables;
    // Mutators edit tunables, so a mutated match works on copies (the debug panel's
    // live objects stay as they were for the next match).
    this.tunables = tunables = mutateMovement(mask, tunables, mutT);
    this.controller = new PlayerController(this.world, level, tunables);
    this.player = makePlayerState(level, tunables);
    this.prev = { ...this.player };
    if (!match) return;

    const combat = new CombatSystem(this.world, this.controller, level, mask ? structuredClone(match.combatTunables) : match.combatTunables, tunables, match);
    this.combat = combat;
    const nav = match.nav && match.goals.length ? new BotNav(match.nav, match.goals, level.zones, level.pads) : null;
    this.botNav = nav;
    if (nav) {
      // Plan every gap edge once (which technique lands it); unlandable ones are skipped.
      const g = nav.nav;
      for (let e = 0; e < g.cost.length; e++) {
        if (g.edges[e * 3 + 2] !== NavEdgeKind.Gap) continue;
        const a = g.edges[e * 3]!;
        const b = g.edges[e * 3 + 1]!;
        nav.gapPlan.set(a * 1048576 + b, planGap(combat, nav, a, b));
      }
    }
    // Live Remix: on unless the setup turns it off (tests, the Movement Lab has no plan).
    if (level.remix && match.remix !== false && match.nav) {
      const rx = new LiveRemix(level.remix, this.world, combat, match.remixTunables ?? remixRunTunables, match.nav.edges.length / 3);
      this.remix = rx;
      nav?.setBlocked(rx.blocked);
    }
    const itemNodes = match.items.map((it) => it.node);
    const root = new RngRoot(`${match.seed}|bots`, 1);
    const seats = match.seats ?? roster(match.seed, botCount(match), match.bots.tier, match.bots.mixedTiers, match.team);
    if (!match.noPlayer) {
      const me = combat.addFighter(match.playerName ?? 'YOU', match.team ? 0 : -1, false, this.player);
      this.prev = me.prev;
    }
    seats.forEach((seat, i) => {
      const pers: Personality = PERSONALITIES[seat.personality]!;
      const s = match.noPlayer && i === 0 ? this.player : makePlayerState(level, tunables);
      const team = match.team ? (seat.team ?? (i + 1) % 2) : -1;
      const f = combat.addFighter(seat.name ?? pers.name, team, true, s);
      if (match.noPlayer && i === 0) this.prev = f.prev;
      this.brains.push(new BotBrain(f, pers, seat.tier, root.fork('bot', i), nav, match.bots, itemNodes));
      this.brainOf.push(f.id);
    });
    for (const f of combat.fighters) combat.respawn(f);
    for (let i = 0; i < combat.fighters.length; i++) this.frames.push(emptyFrame());

    // Supply Drop spots: item spots nearest the middle of the map.
    const items = match.items;
    let cx = 0;
    let cz = 0;
    for (const it of items) {
      cx += it.pos[0] / Math.max(1, items.length);
      cz += it.pos[2] / Math.max(1, items.length);
    }
    const spots = items
      .map((it) => [it.pos[0], it.pos[1], it.pos[2]] as [number, number, number])
      .sort((a, b) => Math.hypot(a[0] - cx, a[2] - cz) - Math.hypot(b[0] - cx, b[2] - cz))
      .slice(0, 4);
    this.matchState = new Match(match.mode, match.team, match.match, new RngRoot(`${match.seed}|match`, 1).stream('hype'), this.controller, spots);
    if (this.remix) {
      const rx = this.remix;
      this.matchState.flipHook = () => rx.soon();
    }
    if (match.mode === 'heist' || match.mode === 'koth') {
      const ot = match.objectiveTunables ?? objectiveTunables;
      const obj = new Objectives(match.mode, ot, combat, match.spawns, match.nav, new RngRoot(`${match.seed}|objective`, 1).stream('hill'), this.matchState.teamScores);
      this.matchState.objective = obj;
      this.matchState.limits.timeLimit = match.mode === 'heist' ? ot.heist.timeLimit : ot.koth.timeLimit;
      if (nav) {
        const near = (x: number, y: number, z: number): number => nav.index.nearest(x, y, z);
        for (const b of this.brains) b.modeGoal = (out: ModeGoal) => obj.botGoal(combat, b.f, near, out);
      }
    }
    if (match.mode === 'gauntlet' && match.gauntlet) {
      const run = new GauntletRun(combat, this.world, level, match.gauntlet, nav, new RngRoot(`${match.seed}|gauntlet`, 1).stream('run'), tunables, match.gauntletTunables ?? gauntletTunables);
      this.gauntlet = run;
      for (let i = this.frames.length; i < combat.fighters.length; i++) this.frames.push(emptyFrame());
      this.matchState.specials = false;
      for (const b of this.brains) if (b.f === run.hero) b.objective = () => run.objective();
    }
    if (mask) {
      let lowest = Infinity;
      if (match.nav) for (let n = 0; n < match.nav.nodes.length / 3; n++) lowest = Math.min(lowest, match.nav.nodes[n * 3 + 1]!);
      if (!Number.isFinite(lowest)) lowest = Math.min(...match.spawns.map((s) => s.pos[1]));
      const mut = new Mutators(mask, mutT, combat, new RngRoot(`${match.seed}|mutators`, 1).stream('mut'), match.spawns, lowest);
      this.mutators = mut;
      this.matchState.baseGravity = mut.gravity;
      this.controller.gravityScale = mut.gravity;
      if (has(mask, MutatorId.OneShotRails)) this.matchState.specials = false;
      // The loadout hook arrived after the first spawns: apply it now.
      for (const f of combat.fighters) combat.applyLoadoutHook?.(f);
    }
    // Clear the setup's respawn events so the first frame does not announce them.
    combat.eventCount = 0;
  }

  get fighters(): Fighter[] {
    return this.combat ? this.combat.fighters : [];
  }

  /** The local player's fighter (null in sandbox or headless matches). */
  get me(): Fighter | null {
    return this.combat && !this.match?.noPlayer ? this.combat.fighters[0]! : null;
  }

  step(f: InputFrame, dt: number): void {
    this.tick++;
    // Turbo: each tick covers more game time (the fixed tick rate is unchanged).
    if (this.mutators) dt *= this.mutators.timeScale;
    const c = this.combat;
    const m = this.matchState;
    if (c && m) {
      if (this.noclip) this.flyer.step(f, dt, this.flyerTunables);
      if (m.phase === MatchPhase.Over) {
        // Results screen: the world holds still.
        c.eventCount = 0;
        m.step(c, dt);
        return;
      }
      const warm = m.phase === MatchPhase.Warmup;
      if (!this.match!.noPlayer) {
        if (this.noclip) this.frames[0] = this.idle;
        else if (warm) {
          // Countdown: look around, but nobody moves or shoots yet.
          this.lookOnly.lookYaw = f.lookYaw;
          this.lookOnly.lookPitch = f.lookPitch;
          this.lookOnly.device = f.device;
          this.frames[0] = this.lookOnly;
        } else this.frames[0] = f;
      }
      for (let i = 0; i < this.brains.length; i++) {
        const fr = this.frames[this.brainOf[i]!]!;
        if (warm) Object.assign(fr, this.idle);
        else this.brains[i]!.think(c, fr, dt);
      }
      const run = this.gauntlet;
      if (run) {
        if (warm) for (const f of run.enemies) Object.assign(this.frames[f.id]!, this.idle);
        else run.think(this.frames, dt);
      }
      c.step(this.frames, dt);
      m.step(c, dt);
      if (this.mutators && m.live) this.mutators.step(dt);
      if (run) {
        run.step(dt, m.live);
        if (run.done && m.live) m.finish(c, run.hero.id);
      }
      if (this.remix && m.live) {
        const v = this.remix.version;
        this.remix.step(dt);
        if (v !== this.remix.version) {
          this.botNav?.setBlocked(this.remix.blocked);
          m.objective?.onRemix(c);
        }
      }
      // Brains hear about frags, pickups and respawns.
      for (let k = 0; k < c.eventCount; k++) {
        const e = c.events[k]!;
        for (let i = 0; i < this.brains.length; i++) this.brains[i]!.onEvent(c, e);
      }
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
