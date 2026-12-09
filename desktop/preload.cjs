/**
 * Preload: the only bridge between the game page and Electron/Steam. Exposes a small,
 * typed API (see src/platform/native.ts) as window.hyperspireNative.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hyperspireNative', {
  info: () => ipcRenderer.invoke('native:info'),
  unlockAchievement: (id) => ipcRenderer.invoke('native:unlock', id),
  setPresence: (key, value) => ipcRenderer.send('native:presence', key, value),
  cloudRead: (name) => ipcRenderer.invoke('native:cloudRead', name),
  cloudWrite: (name, data) => ipcRenderer.invoke('native:cloudWrite', name, data),
  setFullscreen: (on) => ipcRenderer.send('native:fullscreen', on),
  quit: () => ipcRenderer.send('native:quit'),
});
