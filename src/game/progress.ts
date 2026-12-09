/**
 * Lifetime stats and achievement triggers, fed from the combat event stream and match
 * flow. Plain logic over plain data (the profile's Stats record and an Achievements
 * object), so it is unit-tested without a browser.
 */
import { CombatEventType as E, EventFlag, type CombatEvent } from './combat/types';
import { WeaponId } from './combat/config';
import type { Achievements } from '../platform/achievements';
import type { Stats } from '../platform/profile';

/** An on-beat Drop Cannon shot counts for a frag landing within this many seconds. */
const ON_BEAT_GRACE = 0.6;

export class Progress {
  private streak = 0;
  private onBeatShotT = -1e9;
  /** Changed since the last save check. */
  dirty = false;

  constructor(
    private readonly stats: Stats,
    private readonly ach: Achievements,
  ) {}

  /** A new match started: streaks reset. */
  beginMatch(): void {
    this.streak = 0;
  }

  /** One combat event, seen from fighter `me`; `time` is the combat clock (s). */
  onEvent(e: CombatEvent, me: number, time: number): void {
    const s = this.stats;
    switch (e.type) {
      case E.Shot:
        if (e.a !== me) return;
        s.shots++;
        if (e.weapon === WeaponId.DropCannon && e.flags) this.onBeatShotT = time;
        break;
      case E.Hit:
        if (e.a !== me || e.b === me) return;
        s.hits++;
        if (e.flags & EventFlag.Head) {
          s.headshots++;
          if (s.headshots >= 25) this.ach.unlock('HEADSHOTS_25');
        }
        break;
      case E.Frag:
        if (e.b === me) {
          s.deaths++;
          this.streak = 0;
        } else if (e.a === me) {
          s.frags++;
          this.streak++;
          s.bestStreak = Math.max(s.bestStreak, this.streak);
          this.ach.unlock('FIRST_FRAG');
          if (this.streak >= 5) this.ach.unlock('STREAK_5');
          if (this.streak >= 10) this.ach.unlock('STREAK_10');
          if (e.weapon === WeaponId.LastLight) this.ach.unlock('LAST_LIGHT');
          if (e.weapon === WeaponId.DropCannon && time - this.onBeatShotT <= ON_BEAT_GRACE) this.ach.unlock('ON_BEAT');
        } else return;
        break;
      case E.Parry:
        if (e.a !== me) return;
        this.ach.unlock('PARRY');
        break;
      default:
        return;
    }
    this.dirty = true;
  }

  /** A spectacle started in the viewer's match. */
  spectacle(): void {
    this.ach.unlock('SPECTACLE');
  }

  /** An arena match ended. `mutators` is the active mutator count. */
  matchOver(won: boolean, seconds: number, mutators: number): void {
    const s = this.stats;
    s.matches++;
    s.playSeconds += seconds;
    if (won) {
      s.wins++;
      this.ach.unlock('FIRST_WIN');
    }
    if (mutators >= 3) this.ach.unlock('MUTATED');
    this.dirty = true;
  }

  /** A Gauntlet Run ended (cleared or not). `place` is the board place, 0 off the board. */
  gauntletOver(cleared: boolean, assisted: boolean, time: number, par: number, place: number, daily: boolean): void {
    const s = this.stats;
    s.gauntletRuns++;
    s.playSeconds += time;
    if (cleared && !assisted) {
      s.gauntletClears++;
      this.ach.unlock('GAUNTLET_CLEAR');
      if (time <= par) this.ach.unlock('GAUNTLET_PAR');
      if (daily && place === 1) this.ach.unlock('DAILY_TOP');
    }
    this.dirty = true;
  }

  /** A seed was played (the profile keeps the distinct list). */
  seedsPlayed(n: number): void {
    if (n >= 10) this.ach.unlock('SEEDS_10');
  }
}
