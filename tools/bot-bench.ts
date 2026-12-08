/**
 * Bot duel bench: headless Duel matches between two skill tiers on generated Duel maps.
 *
 *   pnpm bench:bots                     tier 4 vs tier 1 and tier 4 vs tier 8, 20 seeds
 *   pnpm bench:bots --a 4 --b 2 --seeds 40 --minutes 3
 *
 * Both seats get the same personality (rotated per seed, sides swapped every other
 * seed) so only the tier differs. Prints wins, frags and accuracy per pairing.
 *
 * This is the automated stand-in for the Phase 4 acceptance check ("a tier 4 bot beats
 * a novice and loses to an experienced player"): tier 1 plays the novice and tier 8 the
 * experienced player. The real check is a human playtest; see DECISIONS.md.
 */
import { generateMap } from '../src/world/gen/generate';
import { GameSim } from '../src/game/sim';
import { movementTunables } from '../src/game/movement/tunables';
import { config } from '../src/core/config';
import { combatTunables } from '../src/game/combat/config';
import { botTunables } from '../src/ai/bot';
import { matchTunables } from '../src/game/match';
import { navFromData } from '../src/render/mapOverlays';
import { emptyFrame } from '../src/input/actions';
import { seedFromRng } from '../src/core/seed';
import { Rng } from '../src/core/rng';

/** Bench seed i: a fixed word seed so runs are reproducible. */
export function seedFromIndex(i: number): string {
  return seedFromRng(new Rng(0xb07 + i, 17, 29, 31));
}

export interface DuelResult {
  aFrags: number;
  bFrags: number;
  aAcc: number;
  bAcc: number;
}

/** Personalities that play a plain duel (no deliberate pratfalls). */
const DUEL_PERSONALITIES = [0, 1, 2, 3, 4, 5, 6];

export function duel(seed: string, tierA: number, tierB: number, seconds: number, personality: number, swap: boolean): DuelResult {
  const m = generateMap(seed, { mode: 'duel' });
  const nav = navFromData(m);
  const goals = [...m.items.map((i) => i.node), ...m.spawns.map((s) => s.node)];
  const seats = [
    { tier: tierA, personality, name: 'A' },
    { tier: tierB, personality, name: 'B' },
  ];
  if (swap) seats.reverse();
  const sim = new GameSim(structuredClone(m.level), structuredClone(movementTunables), config.flyer, {
    spawns: m.spawns,
    items: m.items,
    team: false,
    combatTunables: structuredClone(combatTunables),
    bots: { ...botTunables, taunts: false },
    match: { ...structuredClone(matchTunables), warmup: 0, duel: { fragLimit: 0, timeLimit: seconds } },
    mode: 'duel',
    players: 2,
    nav,
    goals,
    seed,
    noPlayer: true,
    seats,
  });
  const f = emptyFrame();
  for (let i = 0; i < seconds * 60 + 2; i++) sim.step(f, 1 / 60);
  const a = sim.brains.find((b) => b.f.name === 'A')!;
  const b = sim.brains.find((x) => x.f.name === 'B')!;
  const acc = (x: typeof a): number => x.stats.hits / Math.max(1, x.stats.shots);
  return { aFrags: a.f.frags, bFrags: b.f.frags, aAcc: acc(a), bAcc: acc(b) };
}

export function pairing(tierA: number, tierB: number, seeds: number, seconds: number, start = 0): { winsA: number; winsB: number; draws: number; fragsA: number; fragsB: number; accA: number; accB: number } {
  let winsA = 0;
  let winsB = 0;
  let draws = 0;
  let fragsA = 0;
  let fragsB = 0;
  let accA = 0;
  let accB = 0;
  for (let i = 0; i < seeds; i++) {
    const seed = seedFromIndex(start + i);
    const r = duel(seed, tierA, tierB, seconds, DUEL_PERSONALITIES[i % DUEL_PERSONALITIES.length]!, i % 2 === 1);
    fragsA += r.aFrags;
    fragsB += r.bFrags;
    accA += r.aAcc / seeds;
    accB += r.bAcc / seeds;
    if (r.aFrags > r.bFrags) winsA++;
    else if (r.bFrags > r.aFrags) winsB++;
    else draws++;
  }
  return { winsA, winsB, draws, fragsA, fragsB, accA, accB };
}

if (process.argv[1]?.endsWith('bot-bench.ts')) {
  const arg = (k: string, d: number): number => {
    const i = process.argv.indexOf(`--${k}`);
    return i >= 0 ? Number(process.argv[i + 1]) : d;
  };
  const seeds = arg('seeds', 20);
  const seconds = arg('minutes', 2) * 60;
  const a = arg('a', 4);
  const pairs = process.argv.includes('--b') ? [arg('b', 1)] : [1, 8];
  for (const b of pairs) {
    const t0 = performance.now();
    const r = pairing(a, b, seeds, seconds);
    console.log(
      `tier ${a} vs tier ${b}: ${a} wins ${r.winsA}, ${b} wins ${r.winsB}, draws ${r.draws} | frags ${r.fragsA}-${r.fragsB} | accuracy ${(r.accA * 100).toFixed(0)}% vs ${(r.accB * 100).toFixed(0)}% | ${((performance.now() - t0) / 1000).toFixed(1)} s`,
    );
  }
}
