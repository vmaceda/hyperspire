import { attemptGenerate } from '../../src/world/gen/generate';
import { genTunables } from '../../src/world/gen/config';
const seed = process.argv[2] ?? 'PEBBLE-TITAN-HAWK-18';
const n = Number(process.argv[3] ?? 6);
const cfg = { ...genTunables, maxSightline: Number(process.env.SIGHT ?? 60), landmarkVisibility: Number(process.env.LM ?? 0.5) };
const tally = new Map<string, number>();
for (let a = 0; a < n; a++) {
  try {
    const r = attemptGenerate(seed, a, { mode: (process.env.MODE as any) ?? 'frenzy' }, cfg);
    console.log(a, 'OK', JSON.stringify(r.map.stats.ms), 'nodes', r.map.stats.navNodes, 'lm', r.map.stats.landmarkVisibility.toFixed(2), 'layers', r.map.stats.layers);
    tally.set('ok', (tally.get('ok') ?? 0) + 1);
  } catch (e) { const msg = (e as Error).message; console.log(a, msg); const k = msg.split(':')[0]!; tally.set(k, (tally.get(k) ?? 0) + 1); }
}
console.log([...tally.entries()]);
