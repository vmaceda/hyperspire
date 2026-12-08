/**
 * Platform detection and per-platform performance budgets.
 *
 * The browser build is the source of truth; adapters for Steam (Electron),
 * Xbox (Edge browser) and mobile (Capacitor) only add storage, achievements, input
 * quirks and window behaviour. Phase 0 only needs detection, to pick the budget the
 * performance overlay measures against.
 */

export type PlatformId = 'desktop' | 'steam' | 'steam-deck' | 'xbox-edge' | 'mobile';

export interface PerfBudget {
  label: string;
  targetFps: number;
  minFps: number;
  maxDrawCalls: number;
  maxTriangles: number;
  maxMemoryMB: number;
}

/** Budgets from PROMPT.md "Performance budgets". Desktop uses the integrated-GPU row (stricter). */
export const BUDGETS: Record<PlatformId, PerfBudget> = {
  desktop: { label: 'Desktop, integrated GPU', targetFps: 60, minFps: 60, maxDrawCalls: 400, maxTriangles: 1_500_000, maxMemoryMB: 1024 },
  steam: { label: 'Desktop, discrete GPU / Steam', targetFps: 144, minFps: 120, maxDrawCalls: 400, maxTriangles: 2_000_000, maxMemoryMB: 1536 },
  'steam-deck': { label: 'Steam Deck', targetFps: 60, minFps: 60, maxDrawCalls: 300, maxTriangles: 1_000_000, maxMemoryMB: 1024 },
  'xbox-edge': { label: 'Xbox, Edge browser', targetFps: 60, minFps: 60, maxDrawCalls: 300, maxTriangles: 1_000_000, maxMemoryMB: 600 },
  mobile: { label: 'Mid-range phone', targetFps: 60, minFps: 30, maxDrawCalls: 150, maxTriangles: 400_000, maxMemoryMB: 400 },
};

export interface PlatformInfo {
  id: PlatformId;
  touchFirst: boolean;
  userAgent: string;
}

export function detectPlatform(nav: Navigator = navigator, win: Window = window): PlatformInfo {
  const ua = nav.userAgent;
  const touchFirst = win.matchMedia?.('(pointer: coarse)').matches ?? false;
  let id: PlatformId = 'desktop';
  const isElectron = /Electron/i.test(ua);
  if (/Xbox/i.test(ua)) id = 'xbox-edge';
  else if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (touchFirst && Math.min(win.screen.width, win.screen.height) < 900))
    id = 'mobile';
  else if (isElectron && win.screen.width === 1280 && win.screen.height === 800) id = 'steam-deck';
  else if (isElectron) id = 'steam';
  return { id, touchFirst, userAgent: ua };
}
