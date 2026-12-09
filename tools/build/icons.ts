/**
 * Render the PWA icons (any + maskable, 192 and 512 px) and the Apple touch icon from
 * the spire mark, with the browser so no image tooling is needed:
 *   pnpm exec tsx tools/build/icons.ts
 * Output goes to public/icons/ (committed).
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

// Same mark as favicon.svg. `pad` insets it for maskable icons (safe zone = inner 80%).
const svg = (pad: number, round: boolean): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%">
  <rect width="64" height="64" rx="${round ? 12 : 0}" fill="#05060c"/>
  <g transform="translate(${pad} ${pad}) scale(${(64 - 2 * pad) / 64})">
    <path d="M32 6 L40 58 H24 Z" fill="#2a2f3d" stroke="#22e6ff" stroke-width="3"/>
    <rect x="30" y="10" width="4" height="46" fill="#fff27a"/>
  </g></svg>`;

const out = 'public/icons';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad, round] of [
  ['icon-192.png', 192, 0, true],
  ['icon-512.png', 512, 0, true],
  ['maskable-192.png', 192, 8, false],
  ['maskable-512.png', 512, 8, false],
  ['apple-touch-icon.png', 180, 4, false],
] as const) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg(pad, round)}</body></html>`);
  await page.screenshot({ path: `${out}/${name}`, omitBackground: true });
  console.log(name);
}
await browser.close();
