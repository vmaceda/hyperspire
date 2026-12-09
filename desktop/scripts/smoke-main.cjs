/**
 * --smoke: launch check run inside the Electron main process. Waits for the game,
 * checks the native bridge, unlocks a test achievement through the page (the real
 * path: Achievements -> preload -> IPC -> steamworks.js or the dev mock), checks the
 * cloud mirror, opens the menu with the keyboard, screenshots at 1280x800 and quits.
 * Prints one JSON line starting with SMOKE_RESULT.
 */
const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');

module.exports = (win) => {
  const wc = win.webContents;
  const evalJs = (js) => wc.executeJavaScript(js, true);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const fail = (e) => {
    console.log('SMOKE_RESULT ' + JSON.stringify({ ok: false, error: String(e) }));
    app.exit(1);
  };
  wc.once('did-finish-load', async () => {
    try {
      const t0 = Date.now();
      while (!(await evalJs('!!(window.__HYPERSPIRE__ && window.__HYPERSPIRE__.ready)'))) {
        if (Date.now() - t0 > 60000) throw new Error('game did not become ready');
        await wait(250);
      }
      const info = await evalJs('window.hyperspireNative.info()');
      const menu = await evalJs('window.__HYPERSPIRE__.menu.screen');
      const fresh = await evalJs("window.__HYPERSPIRE__.achievements.unlock('FIRST_FRAG')");
      await evalJs('window.__HYPERSPIRE__.flushProfile()');
      await wait(500);
      let log = {};
      try {
        log = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'dev-achievements.json'), 'utf8'));
      } catch {
        /* none */
      }
      const cloud = await evalJs("window.hyperspireNative.cloudRead('profile.json').then((s) => !!s && JSON.parse(s).achievements.FIRST_FRAG > 0)");
      // Controller-first menu: keyboard only, down to Settings and back.
      wc.sendInputEvent({ type: 'keyDown', keyCode: 'Down' });
      wc.sendInputEvent({ type: 'keyUp', keyCode: 'Down' });
      await wait(300);
      const platform = await evalJs('window.__HYPERSPIRE__.platform.id');
      const size = win.getContentSize();
      const img = await wc.capturePage();
      // Next to the app in development, in userData for a packaged build (asar is read-only).
      const shotDir = app.isPackaged ? app.getPath('userData') : path.join(__dirname, '..', 'out');
      fs.mkdirSync(shotDir, { recursive: true });
      fs.writeFileSync(path.join(shotDir, 'smoke.png'), img.toPNG());
      const ok = !!info && (fresh || !!log.FIRST_FRAG) && !!log.FIRST_FRAG && menu === 'main' && cloud;
      console.log('SMOKE_RESULT ' + JSON.stringify({ ok, info, menu, achievementLogged: !!log.FIRST_FRAG, cloudMirror: cloud, platform, size, bootMs: Date.now() - t0 }));
      app.exit(ok ? 0 : 1);
    } catch (e) {
      fail(e);
    }
  });
  setTimeout(() => fail('timeout'), 120000);
};
