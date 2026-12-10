import { defineConfig, type Plugin } from 'vite';
import { readFileSync } from 'node:fs';

/**
 * Emits dist/sw.js: the service worker template (src/platform/sw-template.js) with the
 * build's file list and a version hash filled in, so offline play gets exactly the
 * files this build produced. Source maps are left out of the precache.
 */
function serviceWorker(): Plugin {
  return {
    name: 'hyperspire-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const publicFiles = ['./', 'index.html', 'manifest.webmanifest', 'favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
      const list = [...new Set([...publicFiles, ...files])];
      // Version = hash of the hashed file names: any code change ships a new cache.
      let h = 0x811c9dc5;
      for (const ch of list.join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
      const src = readFileSync('src/platform/sw-template.js', 'utf8')
        .replace('__VERSION__', (h >>> 0).toString(16))
        .replace('__FILES__', JSON.stringify(list));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src });
    },
  };
}

export default defineConfig({
  // Relative base so the same build works at a domain root, a GitHub Pages
  // project path, a per-PR preview folder, and inside Electron/Capacitor.
  base: './',
  build: {
    target: 'es2022',
    sourcemap: true,
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three') || id.includes('node_modules/three-mesh-bvh')) return 'three';
          if (id.includes('node_modules/lil-gui')) return 'debug-gui';
        },
      },
    },
  },
  plugins: [serviceWorker()],
  worker: { format: 'es' },
  // /ws goes to the game server in development (pnpm server, port 8787), so the default
  // server address (same host, path /ws) works with `pnpm dev` too.
  server: { host: true, proxy: { '/ws': { target: 'ws://localhost:8787', ws: true } } },
  preview: { host: true, proxy: { '/ws': { target: 'ws://localhost:8787', ws: true } } },
});
