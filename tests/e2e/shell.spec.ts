/**
 * Phase 6 shell: the whole menu flow without a mouse (keyboard only, controller only,
 * touch only), settings persisting in IndexedDB across a reload, Quick Play timing,
 * the pause menu, and offline play through the service worker.
 */
import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 960, height: 540 } });

const H = (page: Page, js: string): Promise<unknown> => page.evaluate(js);
const screen = (page: Page): Promise<string | null> => page.evaluate(() => (window as any).__HYPERSPIRE__.menu.screen);
const focused = (page: Page): Promise<string> => page.evaluate(() => document.querySelector('.menu-row.focused .label')?.textContent ?? '');

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

async function bootToMenu(page: Page, query = 'quality=low'): Promise<void> {
  await page.goto(`./?${query}`);
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.menu?.screen === 'main', null, { timeout: 45_000 });
}

async function focusLabel(page: Page, label: string, key = 'ArrowDown'): Promise<void> {
  for (let i = 0; i < 30 && (await focused(page)) !== label; i++) await page.keyboard.press(key);
  expect(await focused(page)).toBe(label);
}

test('keyboard only: menus, a setting that persists, Quick Play, pause and resume', async ({ page }) => {
  const errors = watchErrors(page);
  await bootToMenu(page);
  expect(await focused(page)).toBe('QUICK PLAY');
  // Settings > Video > Field of view, two steps left.
  await focusLabel(page, 'Settings');
  await page.keyboard.press('Enter');
  expect(await screen(page)).toBe('settings');
  await page.keyboard.press('KeyE'); // Bindings
  await page.keyboard.press('KeyE'); // Video
  await expect(page.locator('.menu-tab.on')).toHaveText('Video');
  await focusLabel(page, 'Field of view');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  expect(await H(page, '__HYPERSPIRE__.settings().fov')).toBe(98);
  expect(await H(page, '__HYPERSPIRE__.config.render.fov')).toBe(98);
  // Accessibility: Reduced Motion on.
  await page.keyboard.press('KeyE');
  await focusLabel(page, 'Reduced Motion');
  await page.keyboard.press('Enter');
  expect(await H(page, '__HYPERSPIRE__.config.render.reducedMotion')).toBe(true);
  await page.keyboard.press('Escape');
  expect(await screen(page)).toBe('main');
  await focusLabel(page, 'QUICK PLAY', 'ArrowUp');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !(window as any).__HYPERSPIRE__.menu.open);
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.ready && (window as any).__HYPERSPIRE__.match?.phase >= 1, null, { timeout: 30_000 });
  // Esc pauses: the sim stops ticking.
  await page.keyboard.press('Escape');
  expect(await screen(page)).toBe('pause');
  const t0 = (await H(page, '__HYPERSPIRE__.tick')) as number;
  await page.waitForTimeout(400);
  expect(await H(page, '__HYPERSPIRE__.tick')).toBe(t0);
  await page.keyboard.press('Enter'); // Resume
  await page.waitForFunction((t) => (window as any).__HYPERSPIRE__.tick > t + 5, t0, { timeout: 30_000 });
  // Saved in IndexedDB: a reload keeps both settings.
  await H(page, '__HYPERSPIRE__.flushProfile()');
  expect(await H(page, '__HYPERSPIRE__.storage')).toBe('indexeddb');
  await bootToMenu(page);
  expect(await H(page, '__HYPERSPIRE__.settings().fov')).toBe(98);
  expect(await H(page, '__HYPERSPIRE__.config.render.reducedMotion')).toBe(true);
  expect(errors).toEqual([]);
});

test('controller only: D-pad, A/B, LB/RB tabs, rebinding, Quick Play and the Menu button', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript(() => {
    const pad = {
      id: 'Emulated Xbox Controller (STANDARD GAMEPAD)',
      index: 0,
      connected: true,
      mapping: 'standard',
      timestamp: 0,
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
    };
    (window as any).__fakePad = pad;
    navigator.getGamepads = () => [pad as unknown as Gamepad] as any;
  });
  await bootToMenu(page);
  // Press a button for a few rendered frames, then release it for a few. Counting frames
  // (not milliseconds) keeps this reliable when CI frames are slow.
  const tap = async (b: number): Promise<void> => {
    await page.evaluate(async (b) => {
      const frames = (n: number) => new Promise<void>((r) => {
        const step = () => (--n <= 0 ? r() : requestAnimationFrame(step));
        requestAnimationFrame(step);
      });
      const x = (window as any).__fakePad.buttons[b];
      x.pressed = true;
      x.value = 1;
      await frames(2);
      x.pressed = false;
      x.value = 0;
      await frames(3);
    }, b);
  };
  const A = 0, B = 1, X = 2, RB = 5, MENU = 9, DOWN = 13, UP = 12;
  // Step until the row is focused (a slow CI frame can still trigger the hold repeat).
  const padFocus = async (label: string, dir: number): Promise<void> => {
    for (let i = 0; i < 30 && (await focused(page)) !== label; i++) await tap(dir);
    expect(await focused(page)).toBe(label);
  };
  await padFocus('Settings', DOWN);
  await tap(A);
  expect(await screen(page)).toBe('settings');
  await tap(RB); // Bindings
  await expect(page.locator('.menu-tab.on')).toHaveText('Bindings');
  // Rebind Blink on the controller to X... it already is; rebind Jump (controller) to X.
  const jumpRow = page.locator('.menu-row.value', { hasText: 'Jump' }).last();
  for (let i = 0; i < 40 && !(await jumpRow.evaluate((e) => e.classList.contains('focused'))); i++) await tap(DOWN);
  await tap(A);
  await expect(page.locator('.menu-capture')).toHaveClass(/open/);
  await tap(X);
  await expect(page.locator('.menu-capture')).not.toHaveClass(/open/);
  expect(await H(page, '__HYPERSPIRE__.profile().bindings.padButtons[2]')).toBe(2); // X -> Jump
  await tap(B);
  expect(await screen(page)).toBe('main');
  await padFocus('QUICK PLAY', UP);
  const t = Date.now();
  await tap(A);
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.ready && (window as any).__HYPERSPIRE__.match?.phase >= 1, null, { timeout: 30_000 });
  // Quick Play budget: under 10 s from the press to a live match (software rendering on CI).
  expect(Date.now() - t).toBeLessThan(10_000);
  await tap(MENU);
  expect(await screen(page)).toBe('pause');
  await tap(B);
  expect(await H(page, '__HYPERSPIRE__.menu.open')).toBe(false);
  expect(errors).toEqual([]);
});

test.describe('touch only', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  test('tap Quick Play, the pause button, settings and the touch layout editor', async ({ page }) => {
    const errors = watchErrors(page);
    await bootToMenu(page);
    await page.locator('.menu-row[data-id="quick"]').tap();
    await page.waitForFunction(() => (window as any).__HYPERSPIRE__.ready && (window as any).__HYPERSPIRE__.match?.phase >= 1, null, { timeout: 30_000 });
    await expect(page.locator('.pause-btn')).toBeVisible();
    await page.locator('.pause-btn').dispatchEvent('pointerdown', { pointerType: 'touch' });
    expect(await screen(page)).toBe('pause');
    await page.locator('.menu-row[data-id="settings"]').tap();
    await page.locator('.menu-tab', { hasText: 'Touch' }).tap();
    await page.locator('.menu-row[data-id="edit-touch"]').tap();
    await expect(page.locator('.touch-editor')).toHaveClass(/open/);
    // Drag FIRE 60 px left, then Done: saved in the profile.
    const fire = page.locator('.te-btn[data-action="0"]');
    const box = (await fire.boundingBox())!;
    await fire.dispatchEvent('pointerdown', { pointerId: 7, clientX: box.x + 10, clientY: box.y + 10, pointerType: 'touch' });
    await fire.dispatchEvent('pointermove', { pointerId: 7, clientX: box.x - 50, clientY: box.y + 10, pointerType: 'touch' });
    await fire.dispatchEvent('pointerup', { pointerId: 7, clientX: box.x - 50, clientY: box.y + 10, pointerType: 'touch' });
    await page.locator('.te-bar button[data-a="done"]').tap();
    expect(await H(page, '__HYPERSPIRE__.profile().touchLayout[0].right')).toBe(180);
    await expect(page.locator('.touch-ui .touch-btn[data-action="0"]')).toHaveCSS('width', '84px');
    expect(errors).toEqual([]);
  });
});

test('a share link skips the menu; ?play reaches a live match quickly', async ({ page }) => {
  await page.goto('./?seed=PEBBLE-TITAN-HAWK-18&mode=frenzy&quality=low');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.ready, null, { timeout: 45_000 });
  expect(await H(page, '__HYPERSPIRE__.menu.open')).toBe(false);
  await page.goto('./?play&quality=low');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.firstLiveAt > 0, null, { timeout: 45_000 });
  const s = (await H(page, '__HYPERSPIRE__.firstLiveAt')) as number;
  console.log(`?play: live ${s.toFixed(2)} s after boot`);
  expect(s).toBeLessThan(10);
});

test('offline: the service worker serves the game and a share link with the network off', async ({ page, context }) => {
  await page.goto('./?seed=NEON-FERRY-ORBIT-77&mode=duel&quality=low');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.ready, null, { timeout: 45_000 });
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
    return !!reg.active;
  });
  await context.setOffline(true);
  await page.goto('./?seed=QUIET-MOLE-RIVER-12&mode=frenzy&quality=low');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.ready && (window as any).__HYPERSPIRE__.map?.seed === 'QUIET-MOLE-RIVER-12', null, { timeout: 45_000 });
  expect(await H(page, '__HYPERSPIRE__.combat.fighters.length')).toBeGreaterThan(1);
  await context.setOffline(false);
});
