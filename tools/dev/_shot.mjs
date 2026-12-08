import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [];
p.on('pageerror', (e) => errs.push(String(e)));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto('http://localhost:5199/?seed=PEBBLE-TITAN-HAWK-18&mode=frenzy&bots=0&quality=low');
await p.waitForFunction(() => window.__HYPERSPIRE__?.ready === true, null, { timeout: 60000 });
await p.waitForTimeout(1500);
await p.evaluate(() => {
  const H = window.__HYPERSPIRE__;
  const c = H.sim.combat;
  const me = c.fighters[0];
  const s = me.s;
  const fx = s.x - Math.sin(s.yaw) * 8, fz = s.z - Math.cos(s.yaw) * 8;
  // A singularity, a slow dome and a haste dome in front of the player, plus an echo.
  c.spawnArea(0, fx, s.y + 1, fz, 7, 30, 0, 1);
  c.spawnArea(0, fx + 6, s.y, fz - 3, 5, 30, 0, 2);
  c.spawnArea(0, fx - 6, s.y, fz - 3, 5, 30, 0, 3);
  me.owned |= (1 << 7) | (1 << 13);
  me.ammo[7] = 60; me.ammo[13] = 1;
  me.switchTo = me.weapon = 7;
  me.giveMod ? 0 : c.giveMod(me, 0);
});
await p.waitForTimeout(800);
await p.screenshot({ path: '/tmp/claude-0/s/231448373723/scratchpad/p5a.png' });
console.log(errs.slice(0, 5));
await b.close();
