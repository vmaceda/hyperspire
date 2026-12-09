/**
 * Browser transport: a WebSocket wrapped as a Link (see link.ts). Binary frames arrive
 * as ArrayBuffers and are handed on as Uint8Arrays; text frames are control JSON.
 *
 * WebTransport (unreliable datagrams) would suit snapshots better, but it needs HTTP/3
 * and TLS on the server and is missing from some target browsers; WebSockets work
 * everywhere, so they come first (DECISIONS.md, Phase 7).
 */
import type { Link } from './link';

/** Default server address: same host, path /ws (Vite dev proxies it to the game server). */
export function defaultServerUrl(): string {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${location.host}/ws`;
}

/** Accepts "host:port", "ws://host:port/ws" or an http(s) URL and returns a ws(s) URL. */
export function normalizeServerUrl(s: string): string {
  let u = s.trim();
  if (!u) return defaultServerUrl();
  if (u.startsWith('http://')) u = 'ws://' + u.slice(7);
  else if (u.startsWith('https://')) u = 'wss://' + u.slice(8);
  else if (!/^wss?:\/\//.test(u)) u = (location.protocol === 'https:' ? 'wss://' : 'ws://') + u;
  // A bare host gets the default path.
  if (!/^wss?:\/\/[^/]+\/./.test(u)) u = u.replace(/\/?$/, '/ws');
  return u;
}

/** Opens a WebSocket; resolves once it is open, rejects on failure or after `timeoutMs`. */
export function connectWs(url: string, timeoutMs = 6000): Promise<Link> {
  return new Promise((resolve, reject) => {
    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch (e) {
      reject(e instanceof Error ? e : new Error(String(e)));
      return;
    }
    ws.binaryType = 'arraybuffer';
    let opened = false;
    const link: Link & { open: boolean } = {
      open: false,
      onMessage: null,
      onClose: null,
      send(data) {
        if (ws.readyState === WebSocket.OPEN) ws.send(data as string | Uint8Array<ArrayBuffer>);
      },
      close() {
        ws.close();
      },
    };
    const timer = setTimeout(() => {
      if (!opened) {
        ws.close();
        reject(new Error('Connection timed out'));
      }
    }, timeoutMs);
    ws.onopen = () => {
      opened = true;
      link.open = true;
      clearTimeout(timer);
      resolve(link);
    };
    ws.onmessage = (e: MessageEvent) => {
      const d = e.data as string | ArrayBuffer;
      link.onMessage?.(typeof d === 'string' ? d : new Uint8Array(d));
    };
    ws.onclose = () => {
      clearTimeout(timer);
      const was = link.open;
      link.open = false;
      if (!opened) reject(new Error('Could not reach the server'));
      else if (was) link.onClose?.();
    };
  });
}
