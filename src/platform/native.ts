/**
 * The bridge the Steam build's preload script exposes (desktop/preload.cjs) as
 * `window.hyperspireNative`. Absent in browsers. The game only talks to Steam through
 * this narrow interface; the Electron main process owns steamworks.js.
 */

export interface NativeInfo {
  /** Steam client running and the app id accepted. */
  steam: boolean;
  /** Development build (steam_appid.txt / --dev): achievements also go to a local log. */
  dev: boolean;
  appId: number;
  /** Persona name from Steam, if available. */
  persona: string | null;
  steamDeck: boolean;
}

export interface NativeBridge {
  info(): Promise<NativeInfo>;
  unlockAchievement(id: string): Promise<boolean>;
  /** Steam rich presence: key "status" is shown in the friends list; "steam_display" uses localised tokens. */
  setPresence(key: string, value: string): void;
  cloudRead(name: string): Promise<string | null>;
  cloudWrite(name: string, data: string): Promise<boolean>;
  setFullscreen(on: boolean): void;
  quit(): void;
}

export function nativeBridge(): NativeBridge | null {
  return (globalThis as { hyperspireNative?: NativeBridge }).hyperspireNative ?? null;
}
