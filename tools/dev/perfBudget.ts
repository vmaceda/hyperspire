/**
 * Budget check: for each mode and quality tier, load a seed, let the match run with
 * bots for a few seconds and record peak draw calls, triangles, JS heap and the median
 * frame time, then compare with the platform budgets (src/platform/platform.ts).
 * Frame times from headless software WebGL are not device numbers; calls, triangles
 * and memory are.
 *   pnpm exec tsx tools/dev/perfBudget.ts --url http://localhost:5199/
 */
import { chromium } from '@playwright/test';
import { BUDGETS } from '../../src/platform/platform';

const urlAt = process.argv.indexOf('--url');
const url = urlAt >= 0 ? process.argv[urlAt + 1] : 'http://localhost:5199/';
const runs: [string, string][] = [
  ['frenzy', 'NEON-FERRY-ORBIT-77'],
  ['team', 'PEBBLE-TITAN-HAWK-18'],
  ['duel', 'QUIET-MOLE-RIVER-12'],
  ['gauntlet', 'DAILY-TEST-1'],
];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
const rows: string[] = [];
for (const q of ['low', 'medium', 'high']) {
  for (const [mode, seed] of runs) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(`${url}?seed=${seed}&mode=${mode}&quality=${q}`);
    await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.match?.phase >= 1, null, { timeout: 90000 });
    const r = await page.evaluate(async () => {
      const h = (window as any).__HYPERSPIRE__;
      let calls = 0, tris = 0;
      const ft: number[] = [];
      let last = performance.now();
      const end = last + 5000;
      while (performance.now() < end) {
        await new Promise((r) => requestAnimationFrame(r));
        const n = performance.now();
        ft.push(n - last);
        last = n;
        calls = Math.max(calls, h.stats.calls);
        tris = Math.max(tris, h.stats.triangles);
      }
      ft.sort((a, b) => a - b);
      const mem = (performance as any).memory?.usedJSHeapSize ?? 0;
      return { calls, tris, heapMB: Math.round(mem / 1048576), ms: ft[ft.length >> 1]!, geos: h.stats.geometries, tex: h.stats.textures };
    });
    rows.push(`${q.padEnd(6)} ${mode.padEnd(8)} calls ${String(r.calls).padStart(4)}  tris ${String(r.tris).padStart(7)}  heap ${String(r.heapMB).padStart(4)} MB  geos ${r.geos}  median ${r.ms.toFixed(1)} ms`);
    console.log(rows[rows.length - 1]);
    await page.close();
  }
}
console.log('\nBudgets:');
for (const b of Object.values(BUDGETS)) console.log(`${b.label.padEnd(32)} ≤${b.maxDrawCalls} calls  ≤${b.maxTriangles} tris  ≤${b.maxMemoryMB} MB`);
await browser.close();
