/**
 * Phase 7 online: two browsers against a real game server (pnpm server, proxied at /ws).
 * One creates a room, the other joins by code, both ready up, the match starts from the
 * voted seed, and each sees the other move.
 */
import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 960, height: 540 } });

type Net = { state: string; id: number; lobby: { code: string; players: { ready: boolean }[]; phase: string } | null; snapshotsIn: number; fighters: number; seat: number; local: number[]; fightersAt: { x: number; y: number; z: number; alive: boolean }[] } | null;
const net = (page: Page): Promise<Net> => page.evaluate(() => (window as any).__HYPERSPIRE__.net);

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

async function toOnline(page: Page, name: string): Promise<void> {
  await page.goto('./?quality=low');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__?.menu?.screen === 'main', null, { timeout: 45_000 });
  await page.click('[data-id="online"]');
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.menu.screen === 'online');
  await page.locator('[data-id="net-name"] input').fill(name);
  await page.waitForFunction(() => (window as any).__HYPERSPIRE__.net?.state === 'menu', null, { timeout: 15_000 });
  await page.waitForSelector('[data-id="net-create"]');
}

test('two players: create, join by code, vote, ready, play and see each other', async ({ browser }) => {
  test.setTimeout(120_000);
  const a = await (await browser.newContext()).newPage();
  const b = await (await browser.newContext()).newPage();
  const errA = watchErrors(a);
  const errB = watchErrors(b);
  await Promise.all([toOnline(a, 'ALPHA'), toOnline(b, 'BRAVO')]);

  await a.click('[data-id="net-create"]');
  await a.waitForFunction(() => (window as any).__HYPERSPIRE__.menu.screen === 'lobby');
  const code = (await net(a))!.lobby!.code;
  expect(code).toMatch(/^[A-Z0-9]{4,6}$/);

  await b.locator('[data-id="net-code"] input').fill(code);
  await b.click('[data-id="net-join"]');
  await b.waitForFunction(() => (window as any).__HYPERSPIRE__.net?.lobby?.players.length === 2);
  await a.waitForFunction(() => (window as any).__HYPERSPIRE__.net?.lobby?.players.length === 2);
  await expect(a.locator('.lobby-players li')).toHaveCount(2);

  // Both vote for the second option and ready up: a countdown, then the match.
  await a.click('[data-id="vote-1"]');
  await b.click('[data-id="vote-1"]');
  await a.click('[data-id="net-ready"]');
  await b.click('[data-id="net-ready"]');
  await a.waitForFunction(() => (window as any).__HYPERSPIRE__.net?.lobby?.phase !== 'vote', null, { timeout: 10_000 });
  for (const p of [a, b]) await p.waitForFunction(() => (window as any).__HYPERSPIRE__.net?.state === 'playing' && (window as any).__HYPERSPIRE__.net.snapshotsIn > 30, null, { timeout: 60_000 });
  const [na, nb] = [(await net(a))!, (await net(b))!];
  expect(na.fighters).toBe(nb.fighters);
  expect(na.fighters).toBeGreaterThanOrEqual(2);
  expect(await a.evaluate(() => (window as any).__HYPERSPIRE__.menu.open)).toBe(false);

  // Wait for the countdown to finish, then A runs forward: B sees A's fighter move.
  await a.waitForFunction(() => (window as any).__HYPERSPIRE__.match?.phase >= 1, null, { timeout: 15_000 });
  await a.waitForTimeout(3500);
  // A's fighter as B draws it: A's server id mapped to B's local index.
  const seatA = na.seat;
  const meOnB = async (): Promise<{ x: number; z: number }> => {
    const n = (await net(b))!;
    const f = n.fightersAt[n.local[seatA]!]!;
    return { x: f.x, z: f.z };
  };
  const before = await a.evaluate(() => (window as any).__HYPERSPIRE__.player);
  const seenBefore = await meOnB();
  expect(Math.hypot(seenBefore.x - before.x, seenBefore.z - before.z)).toBeLessThan(1.5);
  await a.bringToFront();
  await a.keyboard.down('KeyW');
  await a.waitForTimeout(1200);
  await a.keyboard.up('KeyW');
  await a.waitForTimeout(400);
  const after = await a.evaluate(() => (window as any).__HYPERSPIRE__.player);
  expect(Math.hypot(after.x - before.x, after.z - before.z)).toBeGreaterThan(2);
  const seenAfter = await meOnB();
  // B draws A where A is (A stands still now; interpolation is 50 ms behind). A bot may
  // have fragged A meanwhile: B then shows the same respawn, so the check still holds.
  expect(Math.hypot(seenAfter.x - after.x, seenAfter.z - after.z)).toBeLessThan(1);

  const ignore = (e: string): boolean => /GPU stall|WebGL|favicon|404/.test(e);
  expect(errA.filter((e) => !ignore(e))).toEqual([]);
  expect(errB.filter((e) => !ignore(e))).toEqual([]);
});
