/**
 * Headless generator batch: generate N seeds and report failures, retries and timings.
 *
 *   pnpm seeds                      1,000 Frenzy seeds
 *   pnpm seeds --count 200 --mode duel --theme glacier-relay
 *   pnpm seeds --budget 300         also fail if p95 time exceeds 300 ms
 *   pnpm seeds --out report.json    write the full report
 *
 * Exit code 1 if any seed fails, if more than 1% of seeds need more than five retries,
 * or if a --budget is given and the p95 generation time exceeds it.
 */
import { writeFileSync } from 'node:fs';
import { Rng } from '../src/core/rng';
import { seedFromRng } from '../src/core/seed';
import { generateMap } from '../src/world/gen/generate';
import { GENERATOR_VERSION } from '../src/world/gen/config';
import type { ModeId, ThemeId } from '../src/world/gen/types';

const args = process.argv.slice(2);
const arg = (name: string, def: string): string => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : def;
};
const count = Number(arg('count', '1000'));
const mode = arg('mode', 'frenzy') as ModeId;
const theme = arg('theme', '') as ThemeId | '';
const budget = Number(arg('budget', '0'));
const out = arg('out', '');
const start = Number(arg('start', '0'));
const verbose = args.includes('--verbose');

// Seeds come from a fixed stream so every run tests the same 1,000 maps.
const seedRng = Rng.fromString(`hyperspire-batch|${mode}`);
const seeds: string[] = [];
for (let i = 0; i < start + count; i++) {
  const s = seedFromRng(seedRng);
  if (i >= start) seeds.push(s);
}

interface Row {
  seed: string;
  ok: boolean;
  attempts: number;
  ms: number;
  error?: string;
  failures?: string[];
  stages?: Record<string, number>;
}
const rows: Row[] = [];
const failureKinds = new Map<string, number>();
const t0 = Date.now();
for (const seed of seeds) {
  try {
    const m = generateMap(seed, { mode, theme: theme || undefined });
    rows.push({ seed, ok: true, attempts: m.stats.attempts, ms: m.stats.totalMs, failures: m.stats.failures, stages: m.stats.ms });
    for (const f of m.stats.failures) {
      const k = f.split(':')[0]!;
      failureKinds.set(k, (failureKinds.get(k) ?? 0) + 1);
    }
    if (verbose) console.log(`${seed} ok attempts=${m.stats.attempts} ${m.stats.totalMs.toFixed(0)}ms ${m.stats.failures.join(' | ')}`);
  } catch (e) {
    rows.push({ seed, ok: false, attempts: -1, ms: 0, error: e instanceof Error ? e.message : String(e) });
    console.log(`FAIL ${seed}: ${e instanceof Error ? e.message : String(e)}`);
  }
  if (!verbose && rows.length % 100 === 0) console.log(`  ${rows.length}/${seeds.length} ...`);
}

const ok = rows.filter((r) => r.ok);
const failed = rows.filter((r) => !r.ok);
const times = ok.map((r) => r.ms).sort((a, b) => a - b);
const pct = (p: number): number => times[Math.min(times.length - 1, Math.floor(p * times.length))] ?? 0;
const over5 = ok.filter((r) => r.attempts > 6).length; // attempts = retries + 1
const hist = new Map<number, number>();
for (const r of ok) hist.set(r.attempts, (hist.get(r.attempts) ?? 0) + 1);
const stageAvg: Record<string, number> = {};
for (const r of ok) for (const [k, v] of Object.entries(r.stages ?? {})) stageAvg[k] = (stageAvg[k] ?? 0) + v / ok.length;

const report = {
  generatorVersion: GENERATOR_VERSION,
  mode,
  theme: theme || 'by seed',
  seeds: rows.length,
  failed: failed.length,
  needMoreThanFiveRetries: over5,
  needMoreThanFiveRetriesPct: (over5 / rows.length) * 100,
  attemptsHistogram: Object.fromEntries([...hist.entries()].sort((a, b) => a[0] - b[0])),
  retryReasons: Object.fromEntries([...failureKinds.entries()].sort((a, b) => b[1] - a[1])),
  timeMs: { mean: times.reduce((a, b) => a + b, 0) / Math.max(1, times.length), p50: pct(0.5), p95: pct(0.95), max: times[times.length - 1] ?? 0 },
  lastAttemptStageMeanMs: Object.fromEntries(Object.entries(stageAvg).map(([k, v]) => [k, Math.round(v * 10) / 10])),
  wallSeconds: (Date.now() - t0) / 1000,
  failures: failed.map((r) => ({ seed: r.seed, error: r.error })),
};
console.log(JSON.stringify({ ...report, failures: report.failures.slice(0, 10) }, null, 2));
if (out) writeFileSync(out, JSON.stringify({ ...report, rows }, null, 2));

let exit = 0;
if (failed.length > 0) {
  console.error(`✗ ${failed.length} seed(s) failed`);
  exit = 1;
}
if (over5 / rows.length >= 0.01) {
  console.error(`✗ ${report.needMoreThanFiveRetriesPct.toFixed(2)}% of seeds needed more than five retries (limit: under 1%)`);
  exit = 1;
}
if (budget > 0 && pct(0.95) > budget) {
  console.error(`✗ p95 generation time ${pct(0.95).toFixed(0)} ms exceeds the ${budget} ms budget`);
  exit = 1;
}
if (exit === 0) console.log('✓ batch passed');
process.exit(exit);
