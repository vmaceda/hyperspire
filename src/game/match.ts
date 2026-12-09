/**
 * Match flow for the arena modes (Phase 4): Frenzy, Duel and Team Frenzy, plus the
 * Hype meter and The Foreman's Spectacles. Lives in the simulation (deterministic,
 * stepped at 60 Hz after combat), so replays and the later server agree on it.
 *
 * Flow: Warmup (countdown, nobody moves) -> Live -> Over (frag or time limit; the
 * results screen shows until a rematch).
 *
 * Hype: style actions fill one shared meter (0..100) that slowly drains:
 *   every frag +frag, air frag +air, each extra frag of a multi-kill +multi,
 *   telefrag +telefrag, ending a streak of 5+ +streakEnd, a comeback (the bottom of the
 *   table fragging the leader) +comeback, Overload or prism split +combo.
 * At 100 The Foreman starts a Spectacle and the meter resets:
 *   Low Gravity  gravity x lowGravityScale for spectacleTime (jumps about 2.5x higher)
 *   Supply Drop  a Prism Rail and a power-up drop at the item spots
 *                nearest the middle of the map, for spectacleTime
 *   The Drop   the music drops for dropTime: sys.dropT is set, so every Drop Cannon
 *              shot is a screen-wide wave and the soundtrack goes full tilt
 *   Arena Flip an immediate Live Remix (only on arenas that planned one)
 *
 * Phase 5 specials:
 *   Last Light   the super weapon drops at the most central spot every lastLight.timer
 *                seconds of live play, or when a Spectacle starts, if no copy is on the
 *                map, in a hand or in the air. Announced (Super event, value 0); it
 *                stays until taken.
 *   Chaos Crates two crates at the next most central spots once the match goes live;
 *                a crate gives a random Overclock mod and returns overclock.respawn s
 *                after it is taken.
 */
import type { Rng } from '../core/rng';
import type { CombatSystem } from './combat/combat';
import { PowerupId, WeaponId } from './combat/config';
import { CombatEventType as E, EventFlag, ItemCode, type Fighter } from './combat/types';
import type { PlayerController } from './movement/player';
import type { ModeId } from '../world/gen/types';
import type { Objectives } from './objectives';

export const MatchPhase = { Warmup: 0, Live: 1, Over: 2 } as const;
export type MatchPhase = (typeof MatchPhase)[keyof typeof MatchPhase];

export const SpectacleId = { LowGravity: 0, SupplyDrop: 1, Drop: 2, ArenaFlip: 3 } as const;
export type SpectacleId = (typeof SpectacleId)[keyof typeof SpectacleId];
export const SPECTACLE_NAMES = ['LOW GRAVITY', 'SUPPLY DROP', 'THE DROP', 'ARENA FLIP'];

export interface ModeLimits {
  /** Frags to win (team total in Team Frenzy). 0 = none. */
  fragLimit: number;
  /** Seconds. 0 = none. */
  timeLimit: number;
}

export interface MatchTunables {
  warmup: number;
  frenzy: ModeLimits;
  duel: ModeLimits;
  team: ModeLimits;
  hype: {
    enabled: boolean;
    /** Drain per second. */
    decay: number;
    frag: number;
    air: number;
    multi: number;
    telefrag: number;
    streakEnd: number;
    comeback: number;
    combo: number;
    spectacleTime: number;
    lowGravityScale: number;
    /** The Drop spectacle: seconds of music drop (sys.dropT). */
    dropTime: number;
    /** Seconds after a Spectacle before the meter fills again. */
    cooldown: number;
  };
}

export const matchTunables: MatchTunables = {
  warmup: 3,
  frenzy: { fragLimit: 25, timeLimit: 600 },
  duel: { fragLimit: 15, timeLimit: 600 },
  team: { fragLimit: 50, timeLimit: 600 },
  hype: {
    enabled: true,
    decay: 0.4,
    frag: 3,
    air: 8,
    multi: 6,
    telefrag: 15,
    streakEnd: 8,
    comeback: 10,
    combo: 6,
    spectacleTime: 20,
    lowGravityScale: 0.4,
    dropTime: 12,
    cooldown: 8,
  },
};

export class Match {
  phase: MatchPhase = MatchPhase.Warmup;
  /** Seconds in the current phase. */
  phaseT = 0;
  /** Seconds of live play. */
  time = 0;
  readonly teamScores = [0, 0];
  /** Winning fighter (FFA) or team (Team Frenzy); -1 while undecided or drawn. */
  winner = -1;
  hype = 0;
  hypeCooldown = 0;
  spectacle = -1;
  spectacleT = 0;
  /** Item indices of the current Supply Drop. */
  private dropItems: number[] = [];
  /** Seconds until the next Last Light drop. */
  superT = 0;
  /** Item index of the Last Light on the map (-1 none). */
  superItem = -1;
  /** Chaos Crates and Last Light drops on/off (One-Shot Rails turns them off). */
  specials = true;
  /** Arena Flip: set by the sim when the arena has a Live Remix (triggers one now). */
  flipHook: (() => void) | null = null;
  /** Gravity scale outside Low Gravity spectacles (the Low Gravity mutator lowers it). */
  baseGravity = 1;
  readonly limits: ModeLimits;
  /** Core Heist / King of the Spire state (null in the other modes). */
  objective: Objectives | null = null;

  constructor(
    readonly mode: ModeId,
    readonly team: boolean,
    public t: MatchTunables,
    private readonly rng: Rng,
    private readonly controller: PlayerController,
    /** Candidate drop spots (x, y, z), nearest the map's middle first. */
    private readonly dropSpots: [number, number, number][],
  ) {
    // The Gauntlet Run ends on its own terms (the boss), never on frags or time.
    // Objective modes end on their own score; the time limit comes from the objective tunables (set by the sim).
    this.limits = mode === 'gauntlet' ? { fragLimit: 0, timeLimit: 0 } : mode === 'duel' ? t.duel : mode === 'team' ? t.team : mode === 'heist' || mode === 'koth' ? { fragLimit: 0, timeLimit: 600 } : t.frenzy;
  }

  get live(): boolean {
    return this.phase === MatchPhase.Live;
  }

  /** Seconds left (Infinity with no time limit). */
  get remaining(): number {
    return this.limits.timeLimit > 0 ? Math.max(0, this.limits.timeLimit - this.time) : Infinity;
  }

  /** Advance one tick, after combat stepped; reads this tick's combat events. */
  step(sys: CombatSystem, dt: number): void {
    this.phaseT += dt;
    if (this.phase === MatchPhase.Warmup) {
      if (this.phaseT >= this.t.warmup) this.setPhase(sys, MatchPhase.Live);
      return;
    }
    if (this.phase === MatchPhase.Over) return;
    this.time += dt;
    if (this.specials) {
      this.superT -= dt;
      if (this.superT <= 0) this.dropSuper(sys);
    }

    const h = this.t.hype;
    for (let i = 0; i < sys.eventCount; i++) {
      const e = sys.events[i]!;
      if (e.type === E.Frag) this.onFrag(sys, e.a, e.b, e.value, e.flags);
      else if (e.type === E.Overload || e.type === E.Split) this.addHype(h.combo);
    }
    if (this.hypeCooldown > 0) this.hypeCooldown = Math.max(0, this.hypeCooldown - dt);
    // Check the meter before it decays: addHype clamps at 100, so decaying first would
    // leave it a hair under the threshold and a spectacle could never start.
    if (h.enabled && this.hype >= 100 && this.spectacle < 0) this.startSpectacle(sys);
    else this.hype = Math.max(0, this.hype - h.decay * dt);
    if (this.spectacle >= 0) {
      this.spectacleT -= dt;
      if (this.spectacleT <= 0) this.endSpectacle(sys);
    }

    // Limits.
    const lim = this.limits;
    let over = false;
    if (lim.fragLimit > 0) {
      if (this.team) over = this.teamScores[0]! >= lim.fragLimit || this.teamScores[1]! >= lim.fragLimit;
      else for (const f of sys.fighters) if (f.frags >= lim.fragLimit) over = true;
    }
    if (lim.timeLimit > 0 && this.time >= lim.timeLimit) over = true;
    const obj = this.objective;
    if (obj) {
      obj.step(sys, dt);
      if (obj.over) over = true;
    }
    if (over) {
      this.winner = obj ? (obj.over ? obj.winner : obj.leader(sys)) : this.leader(sys);
      if (this.spectacle >= 0) this.endSpectacle(sys);
      this.setPhase(sys, MatchPhase.Over);
    }
  }

  /** End the match now (the Gauntlet Run's victory). */
  finish(sys: CombatSystem, winner: number): void {
    if (this.phase === MatchPhase.Over) return;
    this.winner = winner;
    if (this.spectacle >= 0) this.endSpectacle(sys);
    this.setPhase(sys, MatchPhase.Over);
  }

  private setPhase(sys: CombatSystem, p: MatchPhase): void {
    this.phase = p;
    this.phaseT = 0;
    if (p === MatchPhase.Live && this.specials) {
      this.superT = sys.t.lastLight.timer;
      // Crates at the 3rd and 4th most central spots (the first two take drops).
      const n = this.dropSpots.length;
      for (const k of [2, 3]) {
        if (n === 0) break;
        const spot = this.dropSpots[Math.min(k, n - 1)]!;
        const at: [number, number, number] = k >= n ? [spot[0] + (k - 1) * 2, spot[1], spot[2] + 2] : spot;
        const i = this.addTemp(sys, ItemCode.Crate, 0, at, Infinity);
        sys.items[i]!.respawn = sys.t.overclock.respawn;
      }
    }
    sys.emit(E.MatchPhase, this.winner, -1, 0, p, this.team ? 1 : 0, 0, 0, 0);
  }

  /** Current leader: fighter id (FFA) or team (Team Frenzy); -1 on a tie. */
  leader(sys: CombatSystem): number {
    if (this.objective) return this.objective.leader(sys);
    if (this.team) {
      const [a, b] = this.teamScores;
      return a! > b! ? 0 : b! > a! ? 1 : -1;
    }
    const order = this.standings(sys);
    const a = sys.fighters[order[0]!];
    const b = sys.fighters[order[1]!];
    if (!a) return -1;
    if (b && a.frags === b.frags && a.deaths === b.deaths) return -1;
    return a.id;
  }

  /** Fighter ids sorted by frags (desc), then deaths (asc), then id. */
  standings(sys: CombatSystem): number[] {
    const ids = sys.fighters.map((f) => f.id);
    const pts = this.mode === 'koth' ? this.objective?.points : undefined;
    ids.sort((x, y) => {
      const a = sys.fighters[x]!;
      const b = sys.fighters[y]!;
      if (pts) {
        const d = Math.floor(pts[y]!) - Math.floor(pts[x]!);
        if (d) return d;
      }
      return b.frags - a.frags || a.deaths - b.deaths || a.id - b.id;
    });
    return ids;
  }

  private onFrag(sys: CombatSystem, killer: number, victim: number, multi: number, flags: number): void {
    const h = this.t.hype;
    const v = sys.fighters[victim]!;
    const k = killer >= 0 ? sys.fighters[killer]! : null;
    // Team Frenzy scores frags; Core Heist scores captures (objectives.ts).
    if (this.team && this.mode === 'team') {
      if (k && k !== v) {
        if (k.team !== v.team) this.teamScores[k.team]! += 1;
        else this.teamScores[k.team]! -= 1;
      } else if (v.team >= 0) this.teamScores[v.team]! -= 1;
    }
    if (!k || k === v || flags & EventFlag.Suicide) return;
    let add = h.frag;
    if (flags & EventFlag.Air) add += h.air;
    if (flags & EventFlag.Telefrag) add += h.telefrag;
    if (multi >= 2) add += h.multi * (multi - 1);
    if (this.victimStreak(v) >= 5) add += h.streakEnd;
    if (this.isComeback(sys, k, v)) add += h.comeback;
    this.addHype(add);
  }

  /** The victim's streak before this frag (frag() has already reset it; read deaths gap). */
  private victimStreak(v: Fighter): number {
    return v.lastStreak;
  }

  private isComeback(sys: CombatSystem, k: Fighter, v: Fighter): boolean {
    let top = -Infinity;
    let bottom = Infinity;
    for (const f of sys.fighters) {
      top = Math.max(top, f === k ? f.frags - 1 : f.frags);
      bottom = Math.min(bottom, f === k ? f.frags - 1 : f.frags);
    }
    return v.frags === top && k.frags - 1 === bottom && top - bottom >= 4;
  }

  addHype(n: number): void {
    if (this.spectacle >= 0 || this.hypeCooldown > 0 || !this.t.hype.enabled) return;
    this.hype = Math.min(100, this.hype + n);
  }

  private startSpectacle(sys: CombatSystem): void {
    const h = this.t.hype;
    // Arena Flip only where a Live Remix can run.
    const n = this.flipHook ? SPECTACLE_NAMES.length : SPECTACLE_NAMES.length - 1;
    const id = this.rng.int(0, n - 1) as SpectacleId;
    this.spectacle = id;
    this.spectacleT = h.spectacleTime;
    this.hype = 0;
    if (id === SpectacleId.LowGravity) this.controller.gravityScale = h.lowGravityScale * this.baseGravity;
    else if (id === SpectacleId.SupplyDrop) this.supplyDrop(sys);
    else if (id === SpectacleId.Drop) {
      this.spectacleT = Math.min(h.spectacleTime, h.dropTime);
      sys.dropT = this.spectacleT;
    } else {
      this.flipHook!();
      this.spectacleT = Math.min(h.spectacleTime, 3);
    }
    sys.emit(E.Spectacle, -1, -1, 0, id, 1, 0, 0, 0);
    if (this.specials) this.dropSuper(sys);
  }

  /** Is a Last Light anywhere: on the map, held, or in flight? */
  superAlive(sys: CombatSystem): boolean {
    const it = this.superItem >= 0 ? sys.items[this.superItem] : undefined;
    if (it && it.code === ItemCode.Super && it.respawnT === 0) return true;
    for (const f of sys.fighters) if (f.owned & (1 << WeaponId.LastLight) || f.warhead >= 0) return true;
    return false;
  }

  private dropSuper(sys: CombatSystem): void {
    this.superT = sys.t.lastLight.timer;
    if (this.superAlive(sys) || !this.dropSpots.length) return;
    const p = this.dropSpots[0]!;
    this.superItem = this.addTemp(sys, ItemCode.Super, 0, p, Infinity);
    sys.emit(E.Super, -1, -1, WeaponId.LastLight, 0, 0, p[0], p[1], p[2]);
  }

  private endSpectacle(sys: CombatSystem): void {
    if (this.spectacle === SpectacleId.LowGravity) this.controller.gravityScale = this.baseGravity;
    for (const i of this.dropItems) {
      const it = sys.items[i];
      if (it) it.respawnT = Infinity;
    }
    this.dropItems = [];
    sys.emit(E.Spectacle, -1, -1, 0, this.spectacle, 0, 0, 0, 0);
    this.spectacle = -1;
    this.hypeCooldown = this.t.hype.cooldown;
  }

  private supplyDrop(sys: CombatSystem): void {
    const life = this.t.hype.spectacleTime;
    const spots = this.dropSpots;
    if (!spots.length) return;
    const a = spots[0]!;
    const b = spots[Math.min(1, spots.length - 1)]!;
    const power = this.rng.int(0, 3) as PowerupId;
    this.dropItems = [
      this.addTemp(sys, ItemCode.Weapon, WeaponId.PrismRail, a, life),
      this.addTemp(sys, ItemCode.Powerup, power, b === a ? [a[0] + 2, a[1], a[2]] : b, life),
    ];
  }

  private addTemp(sys: CombatSystem, code: number, sub: number, p: [number, number, number], life: number): number {
    return sys.addTempItem(code, sub, p[0], p[1], p[2], life);
  }
}
