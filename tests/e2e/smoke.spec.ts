/**
 * Smoke test: boot the production build into the movement sandbox, move the player
 * with keyboard, an emulated Xbox controller and emulated touch, check that a live
 * replay reproduces the run, and fail on any console error. Then generate a seeded
 * map in the browser's worker and check it hashes the same as in Node.
 */
import { expect, test, type Page } from '@playwright/test';
import { generateMap } from '../../src/world/gen/generate';

interface Cam {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
}

const cam = (page: Page): Promise<Cam> => page.evaluate(() => (window as any).__HYPERSPIRE__.player as Cam);
const device = (page: Page): Promise<string> => page.evaluate(() => (window as any).__HYPERSPIRE__.device as string);
const dist = (a: Cam, b: Cam): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/**
 * Wait for `n` simulation ticks rather than wall time: CI renders in software at a
 * few fps, so a fixed sleep can begin and end between two ticks.
 */
async function waitTicks(page: Page, n: number): Promise<void> {
  const start = await page.evaluate(() => (window as any).__HYPERSPIRE__.tick as number);
  await page.waitForFunction((t) => (window as any).__HYPERSPIRE__.tick >= t, start + n, { timeout: 45_000 });
}

// Small, low-quality render keeps software WebGL on CI fast enough.
test.use({ viewport: { width: 640, height: 360 } });

test.beforeEach(async ({ page }) => {
  // Emulated standard-mapping gamepad, driven from the test through window.__fakePad.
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
    (window as any).__fakePadOn = false;
    navigator.getGamepads = () => ((window as any).__fakePadOn ? [pad as unknown as Gamepad] : []) as any;
  });
});

test('boots, renders, and all three input devices move the camera', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto('./?map=lab&perf&quality=low');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.tick > 30, null, { timeout: 30_000 });

  // The hand-built sandbox map is loaded and named in the HUD.
  await expect(page.locator('.hud-seed')).toHaveText('MAP MOVEMENT LAB');

  // Something is drawn: draw calls and triangles are non-zero.
  const stats = await page.evaluate(() => (window as any).__HYPERSPIRE__.stats);
  expect(stats.calls).toBeGreaterThan(0);
  expect(stats.triangles).toBeGreaterThan(0);

  // 1) Keyboard: hold W, camera moves.
  let before = await cam(page);
  await page.keyboard.down('KeyW');
  await waitTicks(page, 30);
  await page.keyboard.up('KeyW');
  let after = await cam(page);
  expect(dist(before, after)).toBeGreaterThan(1);
  expect(await device(page)).toBe('kbm');

  // 2) Controller: left stick forward + right stick right.
  before = await cam(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__fakePadOn = true;
    w.__fakePad.axes = [0, -1, 1, 0];
  });
  await waitTicks(page, 30);
  await page.evaluate(() => ((window as any).__fakePad.axes = [0, 0, 0, 0]));
  after = await cam(page);
  expect(dist(before, after)).toBeGreaterThan(1);
  expect(after.yaw).toBeLessThan(before.yaw); // turned right
  expect(await device(page)).toBe('gamepad');

  // Controller button: A (jump) leaves the ground.
  before = await cam(page);
  await page.evaluate(() => {
    const b = (window as any).__fakePad.buttons[0];
    b.pressed = true;
    b.value = 1;
  });
  await page.waitForFunction((y0) => (window as any).__HYPERSPIRE__.player.y > y0 + 0.5, before.y, { timeout: 45_000 });
  await page.evaluate(() => {
    const b = (window as any).__fakePad.buttons[0];
    b.pressed = false;
    b.value = 0;
  });

  // 3) Touch: drag the floating stick on the left half, drag-look on the right half.
  await page.evaluate(() => ((window as any).__fakePadOn = false));
  before = await cam(page);
  const box = (await page.locator('canvas.game-canvas').boundingBox())!;
  await page.evaluate(
    ({ box }) => {
      const canvas = document.querySelector('canvas.game-canvas')!;
      const fire = (type: string, id: number, x: number, y: number): void => {
        canvas.dispatchEvent(
          new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }),
        );
      };
      const sx = box.x + box.width * 0.2;
      const sy = box.y + box.height * 0.7;
      fire('pointerdown', 11, sx, sy);
      fire('pointermove', 11, sx, sy - 80); // full forward deflection
      const lx = box.x + box.width * 0.75;
      const ly = box.y + box.height * 0.5;
      fire('pointerdown', 12, lx, ly);
      fire('pointermove', 12, lx - 120, ly); // look left
    },
    { box },
  );
  await waitTicks(page, 30);
  await page.evaluate(() => {
    const canvas = document.querySelector('canvas.game-canvas')!;
    for (const id of [11, 12])
      canvas.dispatchEvent(new PointerEvent('pointerup', { pointerId: id, pointerType: 'touch', bubbles: true }));
  });
  after = await cam(page);
  expect(dist(before, after)).toBeGreaterThan(1);
  expect(after.yaw).toBeGreaterThan(before.yaw); // turned left
  expect(await device(page)).toBe('touch');
  await expect(page.locator('.touch-ui')).toHaveClass(/visible/);

  // Overlays respond to their hotkeys.
  await expect(page.locator('.perf-overlay')).toHaveClass(/visible/);
  await page.keyboard.press('F3');
  await expect(page.locator('.perf-overlay')).not.toHaveClass(/visible/);

  // R respawns at the map spawn.
  await page.keyboard.press('KeyR');
  await waitTicks(page, 2);
  after = await cam(page);
  expect(Math.hypot(after.x - 0, after.z - 40)).toBeLessThan(0.5);

  expect(errors, errors.join('\n')).toEqual([]);
});

test('a replay recorded live in the browser reproduces the run exactly', async ({ page }) => {
  await page.goto('./?map=lab&quality=low');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.tick > 10, null, { timeout: 30_000 });
  await page.evaluate(() => (window as any).__HYPERSPIRE__.startRecording());
  await page.keyboard.down('KeyW');
  await waitTicks(page, 20);
  await page.keyboard.press('Space');
  await waitTicks(page, 10);
  await page.keyboard.press('ShiftLeft'); // dodge
  await waitTicks(page, 30);
  await page.keyboard.up('KeyW');
  await waitTicks(page, 40);
  const recorded = await page.evaluate(() => {
    const h = (window as any).__HYPERSPIRE__;
    h.stopRecording();
    const p = h.player;
    return { x: p.x, y: p.y, z: p.z, frames: h.lastReplay.frames.length as number };
  });
  expect(recorded.frames).toBeGreaterThan(90);
  await page.evaluate(() => (window as any).__HYPERSPIRE__.playReplay());
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.playbackEnd !== null, null, { timeout: 45_000 });
  const replayed = await page.evaluate(() => (window as any).__HYPERSPIRE__.playbackEnd as Cam);
  expect(replayed.x).toBeCloseTo(recorded.x, 9);
  expect(replayed.y).toBeCloseTo(recorded.y, 9);
  expect(replayed.z).toBeCloseTo(recorded.z, 9);
});

test('simulation keeps a 60 Hz tick rate at a 30 fps render cap', async ({ page }) => {
  await page.goto('./?map=lab&quality=low');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.tick > 10);
  await page.waitForTimeout(1500);
  const fps = await page.evaluate(() => (window as any).__HYPERSPIRE__.stats.fps as number);
  // On a slow software renderer frames take longer than maxSubsteps ticks, and the loop
  // deliberately drops time. The tick-rate check is only meaningful above ~30 fps; the
  // unit test in tests/unit/determinism.test.ts covers frame-rate independence anyway.
  test.skip(fps < 32, `renderer too slow to measure (${fps.toFixed(1)} fps)`);
  await page.evaluate(() => ((window as any).__HYPERSPIRE__.config.render.renderCapFps = 30));
  const t0 = await page.evaluate(() => [(window as any).__HYPERSPIRE__.tick, performance.now()]);
  await page.waitForTimeout(2000);
  const t1 = await page.evaluate(() => [(window as any).__HYPERSPIRE__.tick, performance.now()]);
  const hz = ((t1[0]! - t0[0]!) * 1000) / (t1[1]! - t0[1]!);
  // Software rendering on CI can drop frames; the loop must still keep sim time.
  expect(hz).toBeGreaterThan(50);
  expect(hz).toBeLessThan(66);
});

test('a seeded map generates in the worker with the same hash as in Node', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  const seed = 'PEBBLE-TITAN-HAWK-18';
  const golden = generateMap(seed, { mode: 'frenzy' });

  await page.goto(`./?seed=${seed}&mode=frenzy&quality=low`);
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.ready === true, null, { timeout: 60_000 });
  const map = await page.evaluate(() => (window as any).__HYPERSPIRE__.map);
  expect(map.seed).toBe(seed);
  expect(map.hash).toBe(golden.hash);
  expect(map.items).toBe(golden.items.length);
  expect(map.spawns).toBe(golden.spawns.length);
  await expect(page.locator('.hud-seed')).toContainText(seed);

  // The player stands at a spawn point and, once the countdown ends, can move.
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.match?.phase === 1, null, { timeout: 45_000 });
  await waitTicks(page, 5);
  const before = await cam(page);
  const near = Math.min(...golden.spawns.map((sp) => Math.hypot(before.x - sp.pos[0], before.z - sp.pos[2])));
  expect(near).toBeLessThan(1.5);
  await page.keyboard.down('KeyW');
  await waitTicks(page, 30);
  await page.keyboard.up('KeyW');
  expect(dist(before, await cam(page))).toBeGreaterThan(0.5);

  // G swaps to a new random seed in place; M opens the seed screen.
  await page.keyboard.press('KeyG');
  await page.waitForFunction((s) => (window as any).__HYPERSPIRE__.ready && (window as any).__HYPERSPIRE__.map?.seed !== s, seed, { timeout: 60_000 });
  expect(new URL(page.url()).searchParams.get('seed')).not.toBe(seed);
  await page.keyboard.press('KeyM');
  await expect(page.locator('.seed-screen')).toHaveClass(/open/);
  expect(errors).toEqual([]);
});

test('a combat match runs: scripted fire hits bots, HUD and kill feed work, no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('./?seed=PEBBLE-TITAN-HAWK-18&mode=frenzy&quality=low');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.ready === true, null, { timeout: 60_000 });
  await expect(page.locator('.chud')).toBeVisible();
  const fighters = await page.evaluate(() => (window as any).__HYPERSPIRE__.combat.fighters.length as number);
  const bots = await page.evaluate(() => (window as any).__HYPERSPIRE__.match.bots.length as number);
  expect(bots).toBeGreaterThan(0);
  expect(fighters).toBe(bots + 1);
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.match.phase === 1, null, { timeout: 45_000 });

  // About 30 s of sim time: every 10 ticks, turn toward the nearest living bot and
  // hold the controller's right trigger (Fire). Pointer lock is not available headless,
  // so the emulated pad drives the weapon; aim assist is active for it.
  await page.evaluate(() => ((window as any).__fakePadOn = true));
  const end = (await page.evaluate(() => (window as any).__HYPERSPIRE__.tick as number)) + 1800;
  let round = 0;
  while ((await page.evaluate(() => (window as any).__HYPERSPIRE__.tick as number)) < end) {
    await page.evaluate((r) => {
      const w = window as any;
      const c = w.__HYPERSPIRE__.sim.combat;
      const me = c.fighters[0];
      let best = null;
      let bd = 1e9;
      for (const f of c.fighters) {
        if (f === me || !f.alive) continue;
        const d = Math.hypot(f.s.x - me.s.x, f.s.y - me.s.y, f.s.z - me.s.z);
        if (d < bd) {
          bd = d;
          best = f;
        }
      }
      if (best && me.alive) {
        const dx = best.s.x - me.s.x;
        const dz = best.s.z - me.s.z;
        const dy = best.s.y + best.s.height * 0.55 - (me.s.y + me.s.height - 0.18);
        me.s.yaw = Math.atan2(-dx, -dz);
        me.s.pitch = Math.atan2(dy, Math.hypot(dx, dz));
      }
      // Alternate between holding fire and a short release (so taps and respawns happen).
      const rt = w.__fakePad.buttons[7];
      rt.pressed = r % 4 !== 3;
      rt.value = rt.pressed ? 1 : 0;
    }, round++);
    await waitTicks(page, 10);
  }
  await page.evaluate(() => {
    const rt = (window as any).__fakePad.buttons[7];
    rt.pressed = false;
    rt.value = 0;
  });
  const stats = await page.evaluate(() => (window as any).__HYPERSPIRE__.combat.stats);
  expect(stats.shots).toBeGreaterThan(20);
  expect(stats.hits).toBeGreaterThan(0);
  expect(stats.events).toBeGreaterThan(100);
  // The scoreboard opens on its key.
  await page.keyboard.down('Tab');
  await expect(page.locator('.ch-board')).toBeVisible();
  await page.keyboard.up('Tab');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('a full bot match: 11 bots, countdown, match strip, results and rematch, no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('./?seed=NEON-FERRY-ORBIT-77&mode=frenzy&quality=low&bots=11&tier=5');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.ready === true, null, { timeout: 60_000 });
  const m0 = await page.evaluate(() => (window as any).__HYPERSPIRE__.match);
  expect(m0.bots.length).toBe(11);
  expect(m0.bots.every((b: { tier: number }) => b.tier === 5)).toBe(true);
  await expect(page.locator('.ch-match')).toBeVisible();
  // Warm-up, then live; bots move and shoot.
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.match.phase === 1, null, { timeout: 45_000 });
  await waitTicks(page, 900);
  const m1 = await page.evaluate(() => (window as any).__HYPERSPIRE__.match);
  const shots = m1.bots.reduce((a: number, b: { stats: { shots: number } }) => a + b.stats.shots, 0);
  expect(shots).toBeGreaterThan(0);
  await expect(page.locator('.ch-clock')).toContainText('FIRST TO');
  // End the match now: the results screen shows, then Enter starts a rematch.
  await page.evaluate(() => {
    const s = (window as any).__HYPERSPIRE__.sim.matchState;
    s.limits.timeLimit = s.time + 0.05;
  });
  await expect(page.locator('.ch-results.show')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.ch-results tr')).toHaveCount(13);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.match.phase === 0, null, { timeout: 20_000 });
  await expect(page.locator('.ch-results.show')).toHaveCount(0);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('a Gauntlet Run: HUD, enemies, rooms open in order, the boss, the end screen, no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('./?seed=DAILY-TEST-1&mode=gauntlet&quality=low');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.ready === true, null, { timeout: 60_000 });
  await expect(page.locator('.gh-top')).toBeVisible();
  await expect(page.locator('.ch-match')).toBeHidden();
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.sim.gauntlet.alive > 0, null, { timeout: 45_000 });
  await expect(page.locator('.gh-room')).toContainText('ROOM 1/');
  // Debug skip through every room (each skip carries the hero into the next room).
  for (let i = 0; i < 12; i++) {
    const last = await page.evaluate(() => {
      const r = (window as any).__HYPERSPIRE__.sim.gauntlet;
      if (r.current < r.segmentCount - 1) r.skipSegment();
      return r.current === r.segmentCount - 1;
    });
    if (last) break;
    await waitTicks(page, 20);
  }
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.sim.gauntlet.boss?.alive === true, null, { timeout: 30_000 });
  await expect(page.locator('.gh-boss')).toBeVisible();
  await page.evaluate(() => (window as any).__HYPERSPIRE__.sim.gauntlet.skipSegment());
  await expect(page.locator('.gh-end.show')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('.gh-end')).toContainText('GAUNTLET CLEARED');
  await expect(page.locator('.gh-end')).toContainText('not recorded');
  expect(errors, errors.join('\n')).toEqual([]);
});
