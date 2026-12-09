// Launch the Steam build headless (xvfb on Linux) in development mode and run the
// in-process smoke check. Exit code 0 = launched, achievement unlocked, cloud mirrored.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
if (!existsSync(path.join(root, 'web', 'index.html'))) throw new Error('Run `pnpm build:web` first.');
const electron = createRequire(import.meta.url)('electron');
const args = [root, '--dev', '--smoke', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const linuxHeadless = process.platform === 'linux' && !process.env.DISPLAY;
const r = linuxHeadless ? spawnSync('xvfb-run', ['-a', '-s', '-screen 0 1280x800x24', electron, ...args], { stdio: 'inherit' }) : spawnSync(electron, args, { stdio: 'inherit' });
process.exit(r.status ?? 1);
