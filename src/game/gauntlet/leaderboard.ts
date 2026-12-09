/**
 * Daily Seed leaderboard, local first: the best Gauntlet Runs per seed, kept in
 * localStorage (any Storage-like object in tests). Online boards can sync these same
 * records later; nothing here talks to a network.
 *
 * Ranking: score (higher first), then time (lower first), then the older entry first.
 */

export interface RunRecord {
  seed: string;
  score: number;
  /** Run time in seconds. */
  time: number;
  par: number;
  kills: number;
  deaths: number;
  /** ms since epoch, when the run finished. */
  at: number;
  name: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Entries kept per seed. */
export const BOARD_SIZE = 10;
const PREFIX = 'hyperspire.gauntlet.';

function rank(a: RunRecord, b: RunRecord): number {
  return b.score - a.score || a.time - b.time || a.at - b.at;
}

export class Leaderboard {
  constructor(private readonly store: StorageLike | null = typeof localStorage !== 'undefined' ? localStorage : null) {}

  /** The board for a seed, best first. Corrupt or missing data reads as empty. */
  list(seed: string): RunRecord[] {
    if (!this.store) return [];
    try {
      const raw = JSON.parse(this.store.getItem(PREFIX + seed) ?? '[]') as unknown;
      if (!Array.isArray(raw)) return [];
      return (raw as RunRecord[]).filter((r) => r && typeof r.score === 'number' && typeof r.time === 'number').sort(rank);
    } catch {
      return [];
    }
  }

  /**
   * Add a finished run. Returns its 1-based place on the board, or 0 if it did not make
   * the top BOARD_SIZE.
   */
  submit(r: RunRecord): number {
    const board = this.list(r.seed);
    board.push(r);
    board.sort(rank);
    const place = board.indexOf(r) + 1;
    const kept = board.slice(0, BOARD_SIZE);
    try {
      this.store?.setItem(PREFIX + r.seed, JSON.stringify(kept));
    } catch {
      // Storage full or blocked (private mode): the run still shows, just not saved.
    }
    return place <= BOARD_SIZE ? place : 0;
  }

  /** Best record for a seed (null if none). */
  best(seed: string): RunRecord | null {
    return this.list(seed)[0] ?? null;
  }
}
