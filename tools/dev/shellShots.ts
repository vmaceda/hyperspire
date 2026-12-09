/**
 * Phase 6 screenshots: the main menu and settings at phone, Steam Deck and TV sizes
 * (Xbox user agent turns on the 5% TV safe zone), plus an in-match pause with the
 * high-contrast outline and a colour-blind palette. Needs a server on --url.
 *   pnpm exec tsx tools/dev/shellShots.ts --url http://localhost:5199/ --out shots/
 */
import { chromium, devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const arg = (k: string, d: string): string => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1]! : d;
};
const url = arg('url', 'http://localhost:5199/');
const out = arg('out', 'shots/');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const XBOX_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; Xbox; Xbox Series X) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0';

const targets = [
  { name: 'phone', ctx: { ...devices['Pixel 7 landscape'] } },
  { name: 'deck', ctx: { viewport: { width: 1280, height: 800 } } },
  { name: 'tv', ctx: { viewport: { width: 1920, height: 1080 }, userAgent: XBOX_UA } },
];
for (const t of targets) {
  const ctx = await browser.newContext(t.ctx);
  const page = await ctx.newPage();
  await page.goto(`${url}?quality=low`);
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.menu?.screen === 'main', null, { timeout: 60000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}${t.name}-main.png` });
  await page.evaluate(() => {
    const m = (window as any).__HYPERSPIRE__.menu;
    for (let i = 0; i < 3; i++) m.command('down');
    m.command('accept');
    m.command('nextTab');
    m.command('nextTab');
    m.command('nextTab');
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}${t.name}-settings.png` });
  console.log(t.name, await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ui')), await page.evaluate(() => document.documentElement.classList.contains('tv-safe')));
  await ctx.close();
}
// In a match: outline + deuteranopia palette, paused.
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await ctx.newPage();
await page.goto(`${url}?seed=NEON-FERRY-ORBIT-77&mode=team&quality=medium&bots=7`);
await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.match?.phase >= 1, null, { timeout: 60000 });
await page.evaluate(() => {
  const h = (window as any).__HYPERSPIRE__;
  const s = h.settings();
  s.highContrastOutline = true;
  s.colorBlind = 'deuteranopia';
  s.crosshair.style = 'circle';
  h.applySettings();
});
await page.waitForTimeout(4000);
await page.screenshot({ path: `${out}match-outline-deut.png` });
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}match-pause.png` });
await browser.close();
