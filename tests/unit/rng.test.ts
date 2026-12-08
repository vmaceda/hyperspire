import { describe, expect, it } from 'vitest';
import { Rng, RngRoot, cyrb128 } from '../../src/core/rng';

describe('sfc32 Rng', () => {
  it('is deterministic for the same seed', () => {
    const a = Rng.fromString('NEON-FERRY-ORBIT-77');
    const b = Rng.fromString('NEON-FERRY-ORBIT-77');
    for (let i = 0; i < 10_000; i++) expect(a.nextU32()).toBe(b.nextU32());
  });

  it('matches a pinned reference sequence (guards against accidental algorithm changes)', () => {
    const r = Rng.fromString('NEON-FERRY-ORBIT-77');
    const seq = Array.from({ length: 5 }, () => r.nextU32());
    // If this fails, every saved seed and replay changes: bump the generator version instead.
    expect(seq).toMatchInlineSnapshot(`
      [
        3312972083,
        1826369684,
        2327962829,
        3354947478,
        1164945547,
      ]
    `);
  });

  it('differs for different seeds', () => {
    const a = Rng.fromString('A');
    const b = Rng.fromString('B');
    let same = 0;
    for (let i = 0; i < 1000; i++) if (a.nextU32() === b.nextU32()) same++;
    expect(same).toBeLessThan(3);
  });

  it('next() stays in [0, 1) and is roughly uniform', () => {
    const r = Rng.fromString('uniform');
    const buckets = new Array(10).fill(0);
    const n = 100_000;
    for (let i = 0; i < n; i++) {
      const v = r.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
      buckets[Math.floor(v * 10)]++;
    }
    for (const c of buckets) expect(Math.abs(c - n / 10)).toBeLessThan(n / 10 * 0.05);
  });

  it('int() covers the inclusive range and nothing else', () => {
    const r = Rng.fromString('ints');
    const seen = new Set<number>();
    for (let i = 0; i < 5000; i++) {
      const v = r.int(-3, 3);
      expect(Number.isInteger(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(-3);
      expect(v).toBeLessThanOrEqual(3);
      seen.add(v);
    }
    expect(seen.size).toBe(7);
  });

  it('state can be saved and restored', () => {
    const r = Rng.fromString('state');
    for (let i = 0; i < 37; i++) r.next();
    const saved = r.getState();
    const expected = [r.nextU32(), r.nextU32(), r.nextU32()];
    r.setState(saved);
    expect([r.nextU32(), r.nextU32(), r.nextU32()]).toEqual(expected);
  });

  it('shuffle is a deterministic permutation', () => {
    const s1 = Rng.fromString('sh').shuffle([1, 2, 3, 4, 5, 6, 7, 8]);
    const s2 = Rng.fromString('sh').shuffle([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(s1).toEqual(s2);
    expect([...s1].sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('cyrb128 returns four unsigned 32-bit words', () => {
    for (const w of cyrb128('hello')) {
      expect(Number.isInteger(w)).toBe(true);
      expect(w).toBeGreaterThanOrEqual(0);
      expect(w).toBeLessThan(2 ** 32);
    }
  });
});

describe('RngRoot streams', () => {
  it('streams are independent: using one does not shift another', () => {
    const a = new RngRoot('SEED', 1);
    const b = new RngRoot('SEED', 1);
    for (let i = 0; i < 100; i++) a.stream('items').next(); // extra draws on another stream
    const x = Array.from({ length: 20 }, () => a.stream('gen').nextU32());
    const y = Array.from({ length: 20 }, () => b.stream('gen').nextU32());
    expect(x).toEqual(y);
  });

  it('generator version changes the sequence', () => {
    const v1 = new RngRoot('SEED', 1).stream('gen').nextU32();
    const v2 = new RngRoot('SEED', 2).stream('gen').nextU32();
    expect(v1).not.toBe(v2);
  });

  it('fork() is deterministic and separate from the named stream', () => {
    const root = new RngRoot('SEED', 1);
    const f1 = root.fork('gen', 3).nextU32();
    expect(new RngRoot('SEED', 1).fork('gen', 3).nextU32()).toBe(f1);
    expect(root.stream('gen').nextU32()).not.toBe(f1);
  });
});
