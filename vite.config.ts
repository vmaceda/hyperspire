import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the same build works at a domain root, a GitHub Pages
  // project path, a per-PR preview folder, and inside Electron/Capacitor.
  base: './',
  build: {
    target: 'es2022',
    sourcemap: true,
    chunkSizeWarningLimit: 1200,
  },
  worker: { format: 'es' },
  server: { host: true },
  preview: { host: true },
});
