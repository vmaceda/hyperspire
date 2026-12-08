/** Dev: generate one attempt leniently (no sightline or landmark checks) and print the first failures. */
import { attemptGenerate } from '../../src/world/gen/generate';
import { genTunables } from '../../src/world/gen/config';
const [seed = 'PEBBLE-TITAN-HAWK-18', att = '0'] = process.argv.slice(2);
const lenient: string[] = [];
const r = attemptGenerate(seed, Number(att), { lenient, mode: (process.env.MODE as any) ?? 'frenzy' }, { ...genTunables, maxSightline: Number(process.env.SIGHT ?? 1e5), landmarkVisibility: 0 });
console.log(lenient.slice(0, 5).join('\n'));
const m = r.map as any;
for (const n of m.spaces) console.log(n.id, n.type, 'cells', n.x0, n.z0, n.w, n.d, 'm', n.x0 * 4, n.z0 * 4, (n.x0 + n.w) * 4, (n.z0 + n.d) * 4, 'L', n.level, 'st', n.storeys, JSON.stringify(n.features), n.perchOf ? JSON.stringify(n.perchOf) : '');
for (const c of m.connectors ?? []) console.log('con', c.kind, c.cells.map((p: any) => `${p.i},${p.k},${p.level}${p.ramp ? 'r' + p.ramp.dir + (p.ramp.up ? 'u' : 'd') + p.ramp.part : ''}`).join(' '));
