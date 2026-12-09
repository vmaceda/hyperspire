/**
 * HYPERSPIRE Steam build: Electron main process.
 *
 * - Serves the web build (desktop/web, copied from ../dist) over a privileged app://
 *   scheme, so module workers, IndexedDB and fetch behave as on https.
 * - Owns steamworks.js: achievements, rich presence, Steam Cloud, overlay, Steam Deck
 *   detection. The page reaches it only through preload.cjs (window.hyperspireNative).
 * - Development mode (`--dev`, or not packaged): uses steam_appid.txt (480, Valve's
 *   Spacewar test app, unless replaced) and also writes every unlock to
 *   <userData>/dev-achievements.json and the console. When the Steam client is not
 *   running, Steam calls fall back to that local mock so the build still launches.
 * - Controller-first window: 1280x800 (Steam Deck), fullscreen on the Deck and with
 *   --fullscreen.
 */
const { app, BrowserWindow, ipcMain, protocol, net } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const url = require('node:url');

const DEV = process.argv.includes('--dev') || !app.isPackaged;
const FULLSCREEN = process.argv.includes('--fullscreen');
const SMOKE = process.argv.includes('--smoke');
const WEB = path.join(__dirname, 'web');

function readAppId() {
  try {
    return Number(fs.readFileSync(path.join(__dirname, 'steam_appid.txt'), 'utf8').trim()) || 480;
  } catch {
    return 480;
  }
}
const APP_ID = readAppId();

// ---- Steam ------------------------------------------------------------------------
let steam = null;
let steamError = '';
try {
  const sw = require('steamworks.js');
  // Released builds launched outside Steam restart through Steam (required for DRM-free
  // launches to still get achievements). Skipped in development.
  if (!DEV && sw.restartAppIfNecessary(APP_ID)) app.exit(0);
  steam = sw.init(DEV ? APP_ID : undefined);
  sw.electronEnableSteamOverlay();
} catch (e) {
  steamError = String(e && e.message ? e.message : e);
  steam = null;
}

const devLogPath = () => path.join(app.getPath('userData'), 'dev-achievements.json');
function devLog(id) {
  let log = {};
  try {
    log = JSON.parse(fs.readFileSync(devLogPath(), 'utf8'));
  } catch {
    /* first unlock */
  }
  if (!log[id]) log[id] = new Date().toISOString();
  fs.mkdirSync(path.dirname(devLogPath()), { recursive: true });
  fs.writeFileSync(devLogPath(), JSON.stringify(log, null, 2));
  console.log(`[steam${steam ? '' : '-mock'}] achievement ${id}`);
}

/** Local stand-in for Steam Cloud when Steam is not running (dev only). */
const mockCloudDir = () => path.join(app.getPath('userData'), 'mock-cloud');

ipcMain.handle('native:info', () => ({
  steam: !!steam,
  dev: DEV,
  appId: APP_ID,
  persona: steam ? safe(() => steam.localplayer.getName(), null) : null,
  steamDeck: steam ? safe(() => steam.utils.isSteamRunningOnSteamDeck(), false) : process.env.SteamDeck === '1',
  error: steamError || undefined,
}));

ipcMain.handle('native:unlock', (_e, id) => {
  if (typeof id !== 'string' || !/^[A-Z0-9_]{1,64}$/.test(id)) return false;
  let ok = false;
  if (steam) ok = safe(() => steam.achievement.activate(id), false);
  if (DEV || !steam) devLog(id);
  return ok || !steam;
});

ipcMain.on('native:presence', (_e, key, value) => {
  if (typeof key !== 'string' || typeof value !== 'string') return;
  if (steam) safe(() => steam.localplayer.setRichPresence(key.slice(0, 64), value.slice(0, 256)));
  if (SMOKE) console.log(`[presence] ${key}=${value}`);
});

const cloudName = (n) => (typeof n === 'string' && /^[\w.-]{1,64}$/.test(n) ? n : null);

ipcMain.handle('native:cloudRead', (_e, name) => {
  const n = cloudName(name);
  if (!n) return null;
  if (steam && safe(() => steam.cloud.isEnabledForApp(), false)) return safe(() => (steam.cloud.fileExists(n) ? steam.cloud.readFile(n) : null), null);
  try {
    return fs.readFileSync(path.join(mockCloudDir(), n), 'utf8');
  } catch {
    return null;
  }
});

ipcMain.handle('native:cloudWrite', (_e, name, data) => {
  const n = cloudName(name);
  if (!n || typeof data !== 'string' || data.length > 1_000_000) return false;
  if (steam && safe(() => steam.cloud.isEnabledForApp(), false)) return safe(() => steam.cloud.writeFile(n, data), false);
  fs.mkdirSync(mockCloudDir(), { recursive: true });
  fs.writeFileSync(path.join(mockCloudDir(), n), data);
  return true;
});

ipcMain.on('native:fullscreen', (e, on) => BrowserWindow.fromWebContents(e.sender)?.setFullScreen(!!on));
ipcMain.on('native:quit', () => app.quit());

function safe(fn, fallback) {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

// ---- Window -----------------------------------------------------------------------
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    // app://hyperspire/<path> -> desktop/web/<path>, never outside it.
    const { pathname } = new URL(req.url);
    const file = path.normalize(path.join(WEB, decodeURIComponent(pathname)));
    if (!file.startsWith(WEB)) return new Response('forbidden', { status: 403 });
    const target = fs.existsSync(file) && fs.statSync(file).isFile() ? file : path.join(WEB, 'index.html');
    return net.fetch(url.pathToFileURL(target).toString());
  });

  const deck = steam ? safe(() => steam.utils.isSteamRunningOnSteamDeck(), false) : false;
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 540,
    backgroundColor: '#05060c',
    title: 'HYPERSPIRE',
    fullscreen: deck || FULLSCREEN,
    autoHideMenuBar: true,
    show: !SMOKE,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });
  win.removeMenu();
  // Only our own pages: no navigation away, no new windows.
  win.webContents.on('will-navigate', (e, u) => {
    if (!u.startsWith('app://')) e.preventDefault();
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  if (DEV) win.webContents.on('console-message', (_e, ...args) => {
    const m = args.find((a) => typeof a === 'string') ?? args[0]?.message;
    if (m) console.log(`[page] ${m}`);
  });
  const query = process.argv.find((a) => a.startsWith('--query='))?.slice(8) ?? '';
  void win.loadURL(`app://hyperspire/index.html${query ? `?${query}` : ''}`);

  // steamworks.js needs its callbacks pumped.
  if (steam) setInterval(() => safe(() => steam.runCallbacks?.()), 100);

  if (SMOKE) require('./scripts/smoke-main.cjs')(win);
});

app.on('window-all-closed', () => app.quit());
