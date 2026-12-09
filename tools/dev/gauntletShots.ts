/**
 * Screenshots of a Gauntlet Run in the browser: the opening room, a fight (the camera
 * turned to the nearest enemy), the boss and the end screen with the local board.
 *   pnpm exec vite --port 5199 --strictPort &   then   pnpm exec tsx tools/dev/gauntletShots.ts [outDir]
 */
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? '/tmp';
const url = 'http://localhost:5199/?seed=DAILY-TEST-1&mode=gauntlet';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(url);
await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.ready, null, { timeout: 60000 });
await page.waitForTimeout(6000);
await page.screenshot({ path: `${out}/g-start.png` });
// Look at the nearest enemy (the hero is the player, fighter 0).
const look = (): Promise<string> =>
  page.evaluate(() => {
    const sim = (window as any).__HYPERSPIRE__.sim;
    const run = sim.gauntlet;
    const h = run.hero.s;
    let best: any = null;
    let bd = 1e9;
    for (const f of run.boss?.alive ? [run.boss] : run.enemies) if (f.alive) {
      const d = Math.hypot(f.s.x - h.x, f.s.z - h.z);
      if (d < bd) { bd = d; best = f; }
    }
    if (!best) return 'none';
    h.yaw = Math.atan2(-(best.s.x - h.x), -(best.s.z - h.z));
    h.pitch = Math.atan2(best.s.y + best.s.height * 0.4 - h.y - 1.6, bd);
    return `${best.name} at ${bd.toFixed(1)} m`;
  });
await page.waitForTimeout(4000);
console.log('look', await look());
await page.waitForTimeout(100);
await page.screenshot({ path: `${out}/g-fight.png` });
// Skip room by room (the debug skip carries the hero into the next room) to the boss.
for (let i = 0; i < 12; i++) {
  const cur = await page.evaluate(() => {
    const run = (window as any).__HYPERSPIRE__.sim.gauntlet;
    if (run.current < run.segmentCount - 1) run.skipSegment();
    return run.current;
  });
  await page.waitForTimeout(400);
  if (cur >= 0 && (await page.evaluate(() => { const r = (window as any).__HYPERSPIRE__.sim.gauntlet; return r.current === r.segmentCount - 1; }))) break;
}
// Stand back from the Construct so it fits in frame.
await page.evaluate(() => {
  const sim = (window as any).__HYPERSPIRE__.sim;
  const run = sim.gauntlet;
  const b = run.boss.s;
  const h = run.hero.s;
  const dx = h.x - b.x;
  const dz = h.z - b.z;
  const d = Math.hypot(dx, dz) || 1;
  h.x = b.x + (dx / d) * 24;
  h.z = b.z + (dz / d) * 24;
  h.y = b.y + 0.1;
  sim.prev.x = h.x; sim.prev.y = h.y; sim.prev.z = h.z;
});
await page.waitForTimeout(300);
console.log('look', await look(), await page.evaluate(() => { const r = (window as any).__HYPERSPIRE__.sim.gauntlet; return `seg ${r.current} boss ${!!r.boss?.alive}`; }));
await page.waitForTimeout(200);
await page.screenshot({ path: `${out}/g-boss.png` });
await page.evaluate(() => (window as any).__HYPERSPIRE__.sim.gauntlet.skipSegment());
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}/g-end.png` });
console.log('errors', errors.slice(0, 5));
await browser.close();
