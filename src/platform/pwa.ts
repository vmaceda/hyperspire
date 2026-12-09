/**
 * Progressive Web App glue: service worker registration (production builds over
 * http(s) only), the install prompt (Chromium's beforeinstallprompt) and the iOS
 * "Add to Home Screen" hint, plus fullscreen, landscape lock and the screen wake lock.
 */

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: InstallPromptEvent | null = null;
let onChange: (() => void) | null = null;

export function initPwa(changed: () => void): void {
  onChange = changed;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    onChange?.();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    onChange?.();
  });
  const sw = navigator.serviceWorker as ServiceWorkerContainer | undefined;
  if (import.meta.env.PROD && sw && /^https?:$/.test(location.protocol) && !/Electron/i.test(navigator.userAgent)) {
    // The worker is emitted by the build (vite.config.ts) next to index.html.
    // main.ts awaits the profile before getting here, so `load` may already have fired.
    const register = (): void => void sw.register('./sw.js').catch(() => undefined);
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }
}

export const installAvailable = (): boolean => deferred !== null;

export async function promptInstall(): Promise<void> {
  const d = deferred;
  if (!d) return;
  deferred = null;
  await d.prompt();
  await d.userChoice.catch(() => undefined);
  onChange?.();
}

export const isStandalone = (): boolean =>
  window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** iOS Safari has no install prompt: explain the Share menu instead. */
export function installHint(): string | null {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return ios && !isStandalone() ? 'To install: tap <b>Share</b>, then <b>Add to Home Screen</b>.' : null;
}

// ---- Fullscreen, orientation, wake lock ---------------------------------------------

export const fullscreenAvailable = (): boolean => !!document.documentElement.requestFullscreen && !isStandalone();

export async function enterFullscreen(landscape: boolean): Promise<void> {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch {
    /* refused (no user gesture, iOS Safari) */
  }
  if (landscape) {
    try {
      await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape');
    } catch {
      /* only allowed in fullscreen / installed apps */
    }
  }
}

export async function toggleFullscreen(): Promise<void> {
  if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
  else await enterFullscreen(false);
}

let wakeLock: WakeLockSentinel | null = null;
let wakeWanted = false;

/** Keep the screen on while a match runs (released on pause and when hidden). */
export function setWakeLock(on: boolean): void {
  if (on === wakeWanted) return;
  wakeWanted = on;
  if (on) void acquire();
  else {
    void wakeLock?.release().catch(() => undefined);
    wakeLock = null;
  }
}

async function acquire(): Promise<void> {
  if (!('wakeLock' in navigator) || wakeLock) return;
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => (wakeLock = null));
  } catch {
    /* denied (battery saver) */
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wakeWanted) void acquire();
});
