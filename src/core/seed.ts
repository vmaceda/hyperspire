/**
 * Human-shareable seeds: three words plus a number, e.g. NEON-FERRY-ORBIT-77.
 *
 * Words are short, unambiguous when spoken aloud, and family friendly. Any string is
 * accepted as a seed (custom seeds), but generated seeds always use this format so
 * players can share them by voice. 128^3 * 100 = ~210 million generated seeds.
 */
import { Rng, cyrb128 } from './rng';

export const SEED_WORDS: readonly string[] = [
  'ACORN', 'AMBER', 'ANVIL', 'ARCADE', 'ARROW', 'ATLAS', 'AXLE', 'BADGE',
  'BANJO', 'BEACON', 'BISON', 'BLADE', 'BLAZE', 'BOLT', 'BONGO', 'BRASS',
  'BRICK', 'BRIDGE', 'BUBBLE', 'CACTUS', 'CANDY', 'CANYON', 'CARGO', 'CASTLE',
  'CEDAR', 'CHROME', 'CIRCUS', 'CLOUD', 'COBALT', 'COMET', 'COPPER', 'CORAL',
  'CRANE', 'CRATER', 'CRYSTAL', 'CYCLONE', 'DELTA', 'DIESEL', 'DOLPHIN', 'DRAGON',
  'DYNAMO', 'ECHO', 'EMBER', 'ENGINE', 'FALCON', 'FERRY', 'FIESTA', 'FLARE',
  'FOREST', 'FOSSIL', 'FROST', 'GALAXY', 'GARNET', 'GEYSER', 'GLACIER', 'GOBLIN',
  'GRANITE', 'GRAVITY', 'HARBOR', 'HAWK', 'HELIX', 'HORIZON', 'HYDRA', 'IGLOO',
  'IRON', 'JACKAL', 'JADE', 'JUNGLE', 'KAYAK', 'KETTLE', 'KOALA', 'LAGOON',
  'LANTERN', 'LASER', 'LEMON', 'LOTUS', 'MAGNET', 'MAPLE', 'MARBLE', 'MESA',
  'METEOR', 'MOSAIC', 'NEON', 'NEBULA', 'NOMAD', 'OASIS', 'OCEAN', 'ONYX',
  'ORBIT', 'OTTER', 'PANDA', 'PEBBLE', 'PEPPER', 'PIXEL', 'PLASMA', 'POLAR',
  'PRISM', 'PULSAR', 'QUARTZ', 'RADAR', 'RAPTOR', 'RAVEN', 'REACTOR', 'ROCKET',
  'RUBY', 'SABER', 'SAFARI', 'SIGNAL', 'SOLAR', 'SPARK', 'SPHINX', 'STORM',
  'SUMMIT', 'TANGO', 'THUNDER', 'TIGER', 'TITAN', 'TORNADO', 'TUNDRA', 'TURBO',
  'VALLEY', 'VAPOR', 'VECTOR', 'VELVET', 'VOLCANO', 'VORTEX', 'WALRUS', 'ZENITH',
];

const SEED_RE = /^[A-Z]+-[A-Z]+-[A-Z]+-\d{1,2}$/;

/** Upper-case, trim, collapse spaces/underscores to dashes. Custom seeds are allowed. */
export function normalizeSeed(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isWordSeed(seed: string): boolean {
  if (!SEED_RE.test(seed)) return false;
  const parts = seed.split('-');
  return parts.slice(0, 3).every((w) => SEED_WORDS.includes(w));
}

/** Deterministic seed from an Rng. */
export function seedFromRng(rng: Rng): string {
  const w1 = rng.pick(SEED_WORDS);
  const w2 = rng.pick(SEED_WORDS);
  const w3 = rng.pick(SEED_WORDS);
  return `${w1}-${w2}-${w3}-${rng.int(0, 99)}`;
}

/** A fresh, non-deterministic seed for Quick Play. Uses crypto, never the sim RNG. */
export function randomSeed(): string {
  const buf = new Uint32Array(4);
  globalThis.crypto.getRandomValues(buf);
  return seedFromRng(new Rng(buf[0] ?? 1, buf[1] ?? 2, buf[2] ?? 3, buf[3] ?? 4));
}

/** The Daily Seed: identical for everyone on the same UTC date. */
export function dailySeed(date: Date = new Date()): string {
  const day = date.toISOString().slice(0, 10); // YYYY-MM-DD in UTC
  const [a, b, c, d] = cyrb128(`hyperspire-daily|${day}`);
  return seedFromRng(new Rng(a, b, c, d));
}
