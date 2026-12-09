// Copy the web build (../dist) into desktop/web for the Electron app (no service worker:
// the app serves its own files).
import { cpSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, '..', '..', 'dist');
const web = path.join(here, '..', 'web');
if (!existsSync(path.join(dist, 'index.html'))) throw new Error('Run `pnpm build` in the repo root first.');
rmSync(web, { recursive: true, force: true });
cpSync(dist, web, { recursive: true, filter: (f) => !f.endsWith('.map') && !f.endsWith('sw.js') });
console.log(`web build copied to ${web}`);
