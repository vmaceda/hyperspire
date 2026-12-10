/**
 * HYPERSPIRE game server (Phase 7): an HTTP server with a WebSocket endpoint that
 * hosts lobbies and authoritative matches (src/net/server.ts does the work).
 *
 *   pnpm server                       port 8787 (or PORT)
 *   PORT=9000 pnpm server
 *
 * Endpoints:
 *   GET /healthz   JSON: rooms, players, matches, uptime
 *   WS  /ws        the game protocol (src/net/protocol.ts, src/net/snapshot.ts)
 *
 * One process runs every room on one thread at 60 Hz. A 12-fighter room costs about
 * 1 ms per tick (tools/dev/netHarness.ts), so a single core holds roughly ten busy
 * rooms; run more processes behind a load balancer with sticky sessions beyond that.
 */
import { createServer } from 'node:http';
import { WebSocketServer, type WebSocket } from 'ws';
import { GameServer, serverTunables } from '../src/net/server';
import type { Link } from '../src/net/link';

const port = Number(process.env.PORT ?? 8787);
const maxConnections = Number(process.env.MAX_CONNECTIONS ?? 400);
const game = new GameServer(serverTunables);
const started = Date.now();

const http = createServer((req, res) => {
  if (req.url === '/healthz' || req.url === '/') {
    const rooms = [...game.rooms.values()];
    res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
    res.end(
      JSON.stringify({
        ok: true,
        rooms: rooms.length,
        matches: rooms.filter((r) => r.match).length,
        players: game.peers.size,
        uptime: Math.round((Date.now() - started) / 1000),
      }),
    );
    return;
  }
  res.writeHead(404);
  res.end();
});
http.requestTimeout = 10_000;
http.headersTimeout = 5_000;
http.keepAliveTimeout = 5_000;

// Small messages only: inputs are ~50 bytes, control messages a few hundred.
const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 4096, perMessageDeflate: false });

function wrap(ws: WebSocket): Link {
  const link: Link = {
    open: true,
    onMessage: null,
    onClose: null,
    send(data) {
      if (ws.readyState === ws.OPEN) ws.send(data);
    },
    close() {
      ws.close();
    },
  };
  let winStart = Date.now();
  let winCount = 0;
  ws.on('message', (data, isBinary) => {
    const now = Date.now();
    if (now - winStart >= 1000) {
      winStart = now;
      winCount = 0;
    }
    if (++winCount > 240) return;
    if (isBinary) {
      const buf = Array.isArray(data) ? Buffer.concat(data) : Buffer.isBuffer(data) ? data : Buffer.from(data as ArrayBuffer);
      link.onMessage?.(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength));
    } else link.onMessage?.(data.toString());
  });
  ws.on('close', () => {
    (link as { open: boolean }).open = false;
    link.onClose?.();
  });
  ws.on('error', () => ws.close());
  return link;
}

wss.on('connection', (ws) => {
  if (game.peers.size >= maxConnections) {
    ws.close(1013, 'server full');
    return;
  }
  // Low latency over throughput: snapshots must not sit in Nagle's buffer.
  (ws as unknown as { _socket?: { setNoDelay?: (on: boolean) => void } })._socket?.setNoDelay?.(true);
  game.connect(wrap(ws));
});

// The fixed-step loop: update() runs as many 60 Hz ticks as real time requires.
setInterval(() => game.update(performance.now()), 4);

http.listen(port, () => {
  console.log(`HYPERSPIRE server on :${port} (ws path /ws)`);
});
