/**
 * Gauntlet Run: course setup (segments, seals), enemy rules (front shields), the
 * local Daily Seed leaderboard, determinism, and full runs by the runner bot that
 * must finish (no stranded runs: unreachable or hidden enemies redeploy).
 */
import { describe, expect, it } from 'vitest';
import { gauntletSim, runGauntlet } from '../../tools/dev/gauntlet';
import { emptyFrame } from '../../src/input/actions';
import { Leaderboard, BOARD_SIZE, type RunRecord, type StorageLike } from '../../src/game/gauntlet/leaderboard';
import { EnemyKind, ENEMIES, makeEnemy } from '../../src/game/gauntlet/enemies';
import { WeaponId } from '../../src/game/combat/config';

class MemStore implements StorageLike {
  data = new Map<string, string>();
  getItem(k: string): string | null {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.data.set(k, v);
  }
}

const rec = (score: number, time: number, at = 0): RunRecord => ({ seed: 'S', score, time, par: 400, kills: 1, deaths: 0, at, name: 'YOU' });

describe('leaderboard', () => {
  it('ranks by score, then time, then age, and keeps the top entries', () => {
    const b = new Leaderboard(new MemStore());
    expect(b.submit(rec(100, 300))).toBe(1);
    expect(b.submit(rec(200, 500))).toBe(1);
    expect(b.submit(rec(100, 250))).toBe(2);
    expect(b.submit(rec(100, 250, 5))).toBe(3);
    expect(b.list('S').map((r) => [r.score, r.time])).toEqual([
      [200, 500],
      [100, 250],
      [100, 250],
      [100, 300],
    ]);
    for (let i = 0; i < BOARD_SIZE; i++) b.submit(rec(1000 + i, 100));
    expect(b.list('S')).toHaveLength(BOARD_SIZE);
    expect(b.submit(rec(1, 999))).toBe(0);
    expect(b.best('S')!.score).toBe(1000 + BOARD_SIZE - 1);
    expect(b.list('OTHER')).toEqual([]);
  });

  it('reads corrupt or missing storage as an empty board', () => {
    const s = new MemStore();
    s.setItem('hyperspire.gauntlet.S', '{not json');
    expect(new Leaderboard(s).list('S')).toEqual([]);
    expect(new Leaderboard(null).submit(rec(5, 5))).toBe(1);
  });
});

describe('gauntlet course', () => {
  it('builds sealed segments that open in order', () => {
    const s = gauntletSim('GAUNTLET-UNIT-1');
    const run = s.gauntlet!;
    expect(run.segmentCount).toBeGreaterThanOrEqual(4);
    expect(run.segments[0]!.seals.length).toBe(0);
    for (let j = 1; j < run.segmentCount; j++) expect(run.segments[j]!.seals.every((m) => m.active)).toBe(true);
    expect(run.par).toBeGreaterThan(120);
    // Skipping the first room opens the second room's seals only.
    const f = emptyFrame();
    for (let i = 0; i < 60; i++) s.step(f, 1 / 60);
    run.skipSegment();
    for (let i = 0; i < 30; i++) s.step(f, 1 / 60);
    expect(run.segments[1]!.seals.every((m) => !m.active)).toBe(true);
    expect(run.segments[2]!.seals.every((m) => m.active)).toBe(true);
    expect(run.assisted).toBe(true);
  });

  it('front shields block most frontal damage and none from behind', () => {
    const s = gauntletSim('GAUNTLET-UNIT-1');
    const sys = s.combat!;
    const run = s.gauntlet!;
    const brute = run.enemies[0]!;
    const hero = run.hero;
    // Facing the hero (yaw 0 faces -Z; the hero is at +Z): turned around.
    makeEnemy(sys, brute, EnemyKind.Brute, hero.s.x, hero.s.y, hero.s.z - 5, Math.PI);
    brute.alive = true;
    brute.armor = 0;
    const hp0 = brute.s.health;
    sys.damage(brute, hero.id, 40, WeaponId.Tally);
    const front = hp0 - brute.s.health;
    expect(front).toBeCloseTo(40 * (1 - ENEMIES[EnemyKind.Brute].frontShield), 3);
    brute.s.yaw = 0;
    const hp1 = brute.s.health;
    sys.damage(brute, hero.id, 20, WeaponId.Tally);
    expect(hp1 - brute.s.health).toBeCloseTo(20, 3);
  });

  it('is deterministic for a seed', () => {
    const a = runGauntlet('GAUNTLET-UNIT-2', 6, 90);
    const b = runGauntlet('GAUNTLET-UNIT-2', 6, 90);
    expect(a).toEqual(b);
  });
});

describe('gauntlet runs', () => {
  // The runner bot must finish whole courses: every room clears, the boss falls. Run
  // lengths are reported by tools/dev/gauntlet.ts; here only completion is required.
  for (const seed of ['DAILY-TEST-3', 'DAILY-TEST-8']) {
    it(`the runner bot clears ${seed}`, () => {
      const r = runGauntlet(seed, 6, 1200);
      expect(r.done).toBe(true);
      expect(r.reached).toBe(r.segments - 1);
      expect(r.kills).toBeGreaterThan(10);
      expect(r.time).toBeGreaterThan(180);
    }, 60000);
  }
});
