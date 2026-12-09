/**
 * Build the Steam depots.
 *
 *   node scripts/build-depots.mjs [--platforms linux,win32,darwin] [--app-id N]
 *        [--depots win=N,linux=N,mac=N] [--version X]
 *
 * 1. builds the web game (../dist) and copies it into desktop/web;
 * 2. packages Electron for each platform with @electron/packager into desktop/out
 *    (steamworks.js ships its native redistributables per OS; steam_appid.txt is
 *    left out of release builds, Steam supplies the app id);
 * 3. writes desktop/steam/output/*.vdf with the real app and depot ids, ready for
 *    `steamcmd +login <builder> +run_app_build <abs path>/steam/output/app_build.vdf +quit`.
 *
 * Uploading needs a Steamworks partner account and steamcmd; nothing here talks to Steam.
 */
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packager } from '@electron/packager';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const platforms = arg('platforms', 'linux,win32,darwin').split(',');
const appId = arg('app-id', '480');
const depots = Object.fromEntries(arg('depots', 'win=481,linux=482,mac=483').split(',').map((kv) => kv.split('=')));
const pkg = JSON.parse(readFileSync(path.join(root, '..', 'package.json'), 'utf8'));
const version = arg('version', pkg.version);

execSync('pnpm --dir .. build', { cwd: root, stdio: 'inherit' });
execSync('node scripts/copy-web.mjs', { cwd: root, stdio: 'inherit' });

for (const platform of platforms) {
  const arch = platform === 'darwin' ? 'universal' : 'x64';
  const out = await packager({
    dir: root,
    out: path.join(root, 'out'),
    name: 'HYPERSPIRE',
    platform,
    arch,
    overwrite: true,
    asar: { unpackDir: 'node_modules/steamworks.js' },
    appVersion: version,
    // Dev-only files stay out of the depot.
    ignore: [/^\/out($|\/)/, /^\/steam($|\/)/, /^\/scripts\/(build-depots|smoke)\.mjs$/, /^\/steam_appid\.txt$/],
    prune: true,
  });
  console.log(`packaged ${out.join(', ')}`);
}

const outDir = path.join(root, 'steam', 'output');
mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(path.join(root, 'steam')).filter((f) => f.endsWith('.vdf'))) {
  const v = readFileSync(path.join(root, 'steam', f), 'utf8')
    .replaceAll('__APP_ID__', appId)
    .replaceAll('__VERSION__', version)
    .replaceAll('__DEPOT_WINDOWS__', depots.win)
    .replaceAll('__DEPOT_LINUX__', depots.linux)
    .replaceAll('__DEPOT_MAC__', depots.mac)
    .replaceAll('"ContentRoot" "../out/', '"ContentRoot" "../../out/')
    .replaceAll('"BuildOutput" "./output/"', '"BuildOutput" "./"');
  writeFileSync(path.join(outDir, f), v);
}
console.log(`depot scripts in ${outDir}; upload with steamcmd +run_app_build ${path.join(outDir, 'app_build.vdf')}`);
