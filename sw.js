/*
 * HYPERSPIRE service worker (template; the build fills in VERSION and FILES).
 *
 * - Install: precache every file of this build, so the game and its map generator
 *   worker run offline against bots.
 * - Navigations: network first (fresh deploys win), falling back to the cached
 *   index.html, so share links (?seed=...) open offline too.
 * - Everything else under our scope: cache first (build files are content-hashed).
 * - Activate: drop caches from older builds.
 */
const VERSION = '89f7b7d3';
const CACHE = `hyperspire-${VERSION}`;
const FILES = ["./","index.html","manifest.webmanifest","favicon.svg","icons/icon-192.png","icons/icon-512.png","icons/maskable-192.png","icons/maskable-512.png","icons/apple-touch-icon.png","assets/index-BM346TX7.js","assets/debug-gui-BXMV4iHi.js","assets/three-B1bEyE4N.js","assets/index-BOz83fLf.css","assets/worker-C7mZspgv.js"];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('hyperspire-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          if (res.ok) void caches.open(CACHE).then((c) => c.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html', { ignoreSearch: true, ignoreVary: true }).then((r) => r || caches.match('./'))),
    );
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && url.pathname.includes('/assets/')) {
            const copy = res.clone();
            void caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
