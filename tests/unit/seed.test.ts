import { describe, expect, it } from 'vitest';
import { Rng } from '../../src/core/rng';
import { SEED_WORDS, dailySeed, isWordSeed, normalizeSeed, randomSeed, seedFromRng } from '../../src/core/seed';

describe('seeds', () => {
  it('word list has 128 unique, upper-case, short words', () => {
    expect(SEED_WORDS.length).toBe(128);
    expect(new Set(SEED_WORDS).size).toBe(SEED_WORDS.length);
    for (const w of SEED_WORDS) {
      expect(w).toMatch(/^[A-Z]{3,8}$/);
    }
  });

  it('generated seeds have the WORD-WORD-WORD-NN format', () => {
    const r = Rng.fromString('x');
    for (let i = 0; i < 200; i++) {
      const s = seedFromRng(r);
      expect(isWordSeed(s)).toBe(true);
    }
    expect(isWordSeed(randomSeed())).toBe(true);
  });

  it('normalizes spoken or typed variants to one canonical seed', () => {
    expect(normalizeSeed('  neon ferry orbit 77 ')).toBe('NEON-FERRY-ORBIT-77');
    expect(normalizeSeed('neon_ferry--orbit-77')).toBe('NEON-FERRY-ORBIT-77');
    expect(normalizeSeed('my custom seed!')).toBe('MY-CUSTOM-SEED!');
  });

  it('daily seed is the same all day (UTC) and changes the next day', () => {
    const a = dailySeed(new Date('2026-12-08T00:00:01Z'));
    const b = dailySeed(new Date('2026-12-08T23:59:59Z'));
    const c = dailySeed(new Date('2026-12-09T00:00:01Z'));
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(isWordSeed(a)).toBe(true);
  });
});
