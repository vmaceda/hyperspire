/** Dev: generate one seed with optional overrides (SIGHT, ATT, LM, MODE env vars) and print its stats. */
import { generateMap } from '../../src/world/gen/generate';
import { genTunables } from '../../src/world/gen/config';
import { GenError } from '../../src/world/gen/types';
const seed = process.argv[2] ?? 'PEBBLE-TITAN-HAWK-18';
const cfg = { ...genTunables, maxSightline: Number(process.env.SIGHT ?? 60), maxAttempts: Number(process.env.ATT ?? 6), landmarkVisibility: Number(process.env.LM ?? 0.5) };
try {
  const m = generateMap(seed, { cfg, mode: (process.env.MODE as any) ?? 'frenzy' });
  console.log('ok', m.stats.attempts, m.stats.totalMs.toFixed(0), JSON.stringify(m.stats.ms), 'tris', m.stats.triangles, 'nodes', m.stats.navNodes, 'edges', m.stats.navEdges, 'layers', m.stats.layers, 'lm', m.stats.landmarkVisibility.toFixed(2), 'fair', m.stats.spawnFairness.toFixed(3), 'items', m.items.length, 'spawns', m.spawns.length, 'hash', m.hash);
  console.log(m.stats.failures.join('\n'));
  console.log(m.spaces.map((s) => `${s.type}@${s.x0},${s.z0} ${s.w}x${s.d} L${s.level}`).join('; '));
} catch (e) { console.log((e as GenError).message); }
