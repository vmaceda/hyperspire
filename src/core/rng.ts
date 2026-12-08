/**
 * Seeded randomness for HYPERSPIRE.
 *
 * - `sfc32` is a small, fast, well-distributed 128-bit-state PRNG. It uses only
 *   32-bit integer maths (`| 0`, `>>> 0`, `Math.imul`-free adds and shifts), so it
 *   produces bit-identical sequences on every JS engine and CPU.
 * - `cyrb128` hashes an arbitrary string into four 32-bit words to seed sfc32.
 * - `RngRoot` hands out independent named streams ("gen", "items", "bots", ...)
 *   so adding a random call in one system never shifts the sequence of another.
 *
 * Never use Math.random() in simulation or generation code.
 */

/** cyrb128 string hash -> four 32-bit unsigned words. */
export function cyrb128(str: string): [number, number, number, number] {
  let h1 = 1779033703;
  let h2 = 3144134277;
  let h3 = 1013904242;
  let h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4;
  h2 ^= h1;
  h3 ^= h1;
  h4 ^= h1;
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
}

/** A single deterministic random stream (sfc32). */
export class Rng {
  private a: number;
  private b: number;
  private c: number;
  private d: number;

  constructor(a: number, b: number, c: number, d: number) {
    this.a = a >>> 0;
    this.b = b >>> 0;
    this.c = c >>> 0;
    this.d = d >>> 0;
    // Warm up: discard the first outputs, which correlate with weak seeds.
    for (let i = 0; i < 15; i++) this.nextU32();
  }

  static fromString(seed: string): Rng {
    const [a, b, c, d] = cyrb128(seed);
    return new Rng(a, b, c, d);
  }

  /** Next unsigned 32-bit integer. */
  nextU32(): number {
    const t = (((this.a + this.b) | 0) + this.d) | 0;
    this.d = (this.d + 1) | 0;
    this.a = this.b ^ (this.b >>> 9);
    this.b = (this.c + (this.c << 3)) | 0;
    this.c = (this.c << 21) | (this.c >>> 11);
    this.c = (this.c + t) | 0;
    return t >>> 0;
  }

  /** Float in [0, 1). */
  next(): number {
    return this.nextU32() / 4294967296;
  }

  /** Float in [min, max). */
  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }

  /** Integer in [min, max] inclusive. Uses rejection sampling to avoid modulo bias. */
  int(min: number, max: number): number {
    const span = max - min + 1;
    if (span <= 0 || span > 4294967296) throw new RangeError(`bad int range ${min}..${max}`);
    const limit = 4294967296 - (4294967296 % span);
    let x = this.nextU32();
    while (x >= limit) x = this.nextU32();
    return min + (x % span);
  }

  chance(p: number): boolean {
    return this.next() < p;
  }

  pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new RangeError('pick from empty array');
    return items[this.int(0, items.length - 1)] as T;
  }

  /** In-place Fisher-Yates shuffle. */
  shuffle<T>(items: T[]): T[] {
    for (let i = items.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      const tmp = items[i] as T;
      items[i] = items[j] as T;
      items[j] = tmp;
    }
    return items;
  }

  /** Snapshot of internal state, for replays and save files. */
  getState(): [number, number, number, number] {
    return [this.a >>> 0, this.b >>> 0, this.c >>> 0, this.d >>> 0];
  }

  setState(s: readonly [number, number, number, number]): void {
    this.a = s[0] >>> 0;
    this.b = s[1] >>> 0;
    this.c = s[2] >>> 0;
    this.d = s[3] >>> 0;
  }
}

/** Root of all randomness for one match/map: one independent stream per system. */
export class RngRoot {
  private readonly streams = new Map<string, Rng>();

  constructor(
    readonly seed: string,
    readonly version: number,
  ) {}

  /** Same (seed, version, name) always yields the same sequence. */
  stream(name: string): Rng {
    let s = this.streams.get(name);
    if (!s) {
      s = Rng.fromString(`${this.seed}|v${this.version}|${name}`);
      this.streams.set(name, s);
    }
    return s;
  }

  /** A fresh stream that does not advance or share state with stream(name). */
  fork(name: string, index: number): Rng {
    return Rng.fromString(`${this.seed}|v${this.version}|${name}#${index}`);
  }
}
