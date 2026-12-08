/** Dev: top-down SVG of a region of a generated map: boxes, nav nodes by component. */
import { writeFileSync } from 'node:fs';
import { attemptGenerate } from '../../src/world/gen/generate';
import { genTunables } from '../../src/world/gen/config';
import { scc } from '../../src/world/nav/navGraph';
const [seed = 'PEBBLE-TITAN-HAWK-18', att = '0', cxs, czs, rs = '14', y0s = '-1', y1s = '9', out = '/tmp/claude-0/s/231448373723/scratchpad/map.svg'] = process.argv.slice(2);
const lenient: string[] = [];
const cfg = { ...genTunables, maxSightline: 1e5, landmarkVisibility: 0 };
const r = attemptGenerate(seed, Number(att), { lenient, mode: (process.env.MODE as any) ?? 'frenzy' }, cfg);
console.log(lenient.join('\n'));
const nav = r.nav;
const { comp, sizes } = scc(nav);
let mainC = 0;
for (let c = 1; c < sizes.length; c++) if (sizes[c]! > sizes[mainC]!) mainC = c;
const cx = Number(cxs ?? 0), cz = Number(czs ?? 0), R = Number(rs), y0 = Number(y0s), y1 = Number(y1s);
const S = 800 / (2 * R);
const X = (x: number): number => (x - (cx - R)) * S;
const Z = (z: number): number => (z - (cz - R)) * S;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" style="background:#111"><g font-size="9" font-family="monospace">`;
for (const b of r.map.level.boxes) {
  if (b.max[1] < y0 || b.min[1] > y1) continue;
  if (b.max[0] < cx - R || b.min[0] > cx + R || b.max[2] < cz - R || b.min[2] > cz + R) continue;
  svg += `<rect x="${X(b.min[0])}" y="${Z(b.min[2])}" width="${(b.max[0] - b.min[0]) * S}" height="${(b.max[2] - b.min[2]) * S}" fill="rgba(80,120,200,0.12)" stroke="#4a6fa5" stroke-width="0.6"/>`;
  svg += `<text x="${X(b.min[0]) + 2}" y="${Z(b.min[2]) + 9}" fill="#4a6fa5">${b.min[1].toFixed(1)}..${b.max[1].toFixed(1)}</text>`;
}
for (const rp of r.map.level.ramps) {
  if (rp.max[1] < y0 || rp.min[1] > y1) continue;
  svg += `<rect x="${X(rp.min[0])}" y="${Z(rp.min[2])}" width="${(rp.max[0] - rp.min[0]) * S}" height="${(rp.max[2] - rp.min[2]) * S}" fill="rgba(200,200,80,0.15)" stroke="#aa4" stroke-width="0.8"/><text x="${X(rp.min[0]) + 2}" y="${Z(rp.max[2]) - 2}" fill="#aa4">ramp ${rp.rise} ${rp.min[1]}..${rp.max[1]}</text>`;
}
for (let e = 0; e < nav.cost.length; e++) {
  const a = nav.edges[e * 3]!, b = nav.edges[e * 3 + 1]!, k = nav.edges[e * 3 + 2]!;
  if (nav.y(a) < y0 || nav.y(a) > y1) continue;
  if (Math.abs(nav.x(a) - cx) > R || Math.abs(nav.z(a) - cz) > R) continue;
  const col = ['#555', '#ff0', '#08f', '#0ff', '#f0f', '#fff'][k];
  svg += `<line x1="${X(nav.x(a))}" y1="${Z(nav.z(a))}" x2="${X(nav.x(b))}" y2="${Z(nav.z(b))}" stroke="${col}" stroke-width="${k === 0 ? 0.5 : 1}"/>`;
}
for (let v = 0; v < nav.count; v++) {
  if (nav.y(v) < y0 || nav.y(v) > y1) continue;
  if (Math.abs(nav.x(v) - cx) > R || Math.abs(nav.z(v) - cz) > R) continue;
  const col = comp[v] === mainC ? '#9a9' : '#f44';
  svg += `<circle cx="${X(nav.x(v))}" cy="${Z(nav.z(v))}" r="3" fill="${col}"/><text x="${X(nav.x(v)) + 3}" y="${Z(nav.z(v)) - 2}" fill="${col}">${nav.y(v).toFixed(1)}</text>`;
}
svg += `</g></svg>`;
writeFileSync(out, svg);
