/** Dev: run attempt 0 of N random seeds leniently; tally failure stages and sample messages. */
import { attemptGenerate } from '../../src/world/gen/generate';
import { genTunables } from '../../src/world/gen/config';
import { Rng } from '../../src/core/rng';
import { seedFromRng } from '../../src/core/seed';
const n = Number(process.argv[2] ?? 20);
const cfg = { ...genTunables, maxSightline: Number(process.env.SIGHT ?? 60), landmarkVisibility: Number(process.env.LM ?? 0.5) };
const rng = new Rng(Number(process.env.START ?? 7), 1, 2, 3);
const tally = new Map<string, number>();
const samples = new Map<string, string[]>();
let ok = 0;
for (let i = 0; i < n; i++) {
  const seed = seedFromRng(rng);
  const lenient: string[] = [];
  try {
    attemptGenerate(seed, 0, { lenient, mode: (process.env.MODE as any) ?? 'frenzy' }, cfg);
  } catch (e) { lenient.push((e as Error).message); }
  if (!lenient.length) ok++;
  const stages = new Set(lenient.map((m) => m.split(':')[0]!));
  for (const s of stages) {
    tally.set(s, (tally.get(s) ?? 0) + 1);
    const arr = samples.get(s) ?? [];
    if (arr.length < 4) arr.push(`${seed}: ${lenient.find((m) => m.startsWith(s))!.slice(0, 170)}`);
    samples.set(s, arr);
  }
}
console.log('ok', ok, '/', n);
for (const [s, c] of tally) { console.log(s, c); for (const m of samples.get(s)!) console.log('   ', m); }
