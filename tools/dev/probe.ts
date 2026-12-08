import { attemptGenerate } from '../../src/world/gen/generate';
import { genTunables } from '../../src/world/gen/config';
import { makeRayHit } from '../../src/world/collision';
const [seed, att, ...pts] = process.argv.slice(2);
const r = attemptGenerate(seed!, Number(att), { lenient: [], mode: 'frenzy' }, { ...genTunables, maxSightline: 1e5, landmarkVisibility: 0 });
const nav = r.nav, w = r.world; const hit = makeRayHit();
const near = (x: number, y: number, z: number) => { let b = -1, bd = 1e9; for (let v = 0; v < nav.count; v++) { const d = Math.hypot(nav.x(v) - x, nav.y(v) - y, nav.z(v) - z); if (d < bd) { bd = d; b = v; } } return b; };
const P = pts.map((s) => s.split(',').map(Number));
const u = near(...(P[0] as [number, number, number])), v = near(...(P[1] as [number, number, number]));
const f = (n: number) => `${n}(${nav.x(n).toFixed(2)},${nav.y(n).toFixed(2)},${nav.z(n).toFixed(2)})`;
console.log(f(u), f(v));
const ux = nav.x(u), uy = nav.y(u), uz = nav.z(u), vx = nav.x(v), vy = nav.y(v), vz = nav.z(v);
const mx = (ux + vx) / 2, mz = (uz + vz) / 2, top = Math.max(uy, vy) + 0.6;
console.log('mid ray', w.raycast(mx, top, mz, 0, -1, 0, Math.abs(uy - vy) + 1.2, hit), JSON.stringify(hit));
console.log('los', w.lineOfSight(ux, Math.max(uy, vy) + 0.5, uz, vx, Math.max(uy, vy) + 0.5, vz, hit), JSON.stringify(hit));
for (const b of r.map.level.boxes) if (b.min[0] <= Math.max(ux, vx) + 0.5 && b.max[0] >= Math.min(ux, vx) - 0.5 && b.min[2] <= Math.max(uz, vz) + 0.5 && b.max[2] >= Math.min(uz, vz) - 0.5 && b.min[1] < top + 2 && b.max[1] > Math.min(uy, vy) - 1) console.log('box', JSON.stringify(b));
for (const b of r.map.level.ramps) if (b.min[0] <= Math.max(ux, vx) + 0.5 && b.max[0] >= Math.min(ux, vx) - 0.5 && b.min[2] <= Math.max(uz, vz) + 0.5 && b.max[2] >= Math.min(uz, vz) - 0.5) console.log('ramp', JSON.stringify(b));
for (let n = 0; n < nav.count; n++) if (Math.abs(nav.x(n) - ux) < 0.1 && Math.abs(nav.z(n) - uz) < 0.1) console.log('col', f(n));
for (let e = 0; e < nav.cost.length; e++) { const a = nav.edges[e*3]!, b = nav.edges[e*3+1]!; if (a === u || b === u) console.log('edge', f(a), '->', f(b), nav.edges[e*3+2]); }
