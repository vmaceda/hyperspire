/**
 * Online screens (Phase 7): Play Online (name, server, Quick Match, Create Room, Join
 * by code) and the room lobby (code, players with ready state and ping, three seed
 * votes, Ready, Leave, countdown). main.ts owns the connection; these screens only call
 * through `OnlineContext` and redraw when it reports a change.
 */
import { MODE_NAMES } from '../../world/gen/types';
import type { LobbyState } from '../../net/protocol';
import type { MenuSystem, Row, Screen } from './menu';

export interface OnlineContext {
  /** Connection status line ("Connected", "Connecting…", an error). */
  status: () => string;
  connected: () => boolean;
  name: () => string;
  setName: (n: string) => void;
  server: () => string;
  setServer: (s: string) => void;
  connect: () => void;
  quick: () => void;
  create: () => void;
  join: (code: string) => void;
  lobby: () => LobbyState | null;
  /** My lobby player id. */
  me: () => number;
  vote: (i: number) => void;
  ready: (on: boolean) => void;
  leave: () => void;
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export class OnlineMenus {
  private code = '';

  constructor(
    private readonly m: MenuSystem,
    private readonly ctx: OnlineContext,
  ) {}

  /** Play Online: identity, server and how to find a room. */
  online(): Screen {
    const c = this.ctx;
    return {
      id: 'online',
      title: 'Play online',
      rows: () => {
        const rows: Row[] = [
          { kind: 'text', html: `<span class="net-status">${esc(c.status())}</span>` },
          { kind: 'input', id: 'net-name', label: 'Name', value: c.name(), placeholder: 'PLAYER', onChange: (v) => c.setName(v) },
        ];
        if (c.connected()) {
          rows.push(
            { kind: 'button', id: 'net-quick', label: 'QUICK MATCH', sub: 'Join an open room or start one', primary: true, action: () => c.quick() },
            { kind: 'button', id: 'net-create', label: 'Create room', sub: 'Private room with a code to share', action: () => c.create() },
            { kind: 'input', id: 'net-code', label: 'Room code', value: this.code, placeholder: 'ABCD', onChange: (v) => (this.code = v), onEnter: () => c.join(this.code) },
            { kind: 'button', id: 'net-join', label: 'Join by code', action: () => c.join(this.code) },
          );
        } else rows.push({ kind: 'button', id: 'net-connect', label: 'CONNECT', primary: true, action: () => c.connect() });
        rows.push({ kind: 'input', id: 'net-server', label: 'Server', value: c.server(), placeholder: 'host:8787', onChange: (v) => c.setServer(v), onEnter: () => c.connect() });
        return rows;
      },
    };
  }

  /** The room: who is here, what to play, and when it starts. */
  lobby(): Screen {
    const c = this.ctx;
    return {
      id: 'lobby',
      title: 'Lobby',
      className: 'lobby',
      onBack: () => {
        c.leave();
        return true;
      },
      rows: () => {
        const l = c.lobby();
        if (!l) return [{ kind: 'text', html: 'Joining…' }];
        const me = l.players.find((p) => p.id === c.me());
        const counts = l.options.map((_, i) => l.players.filter((p) => p.vote === i).length);
        const head =
          l.phase === 'countdown'
            ? `Starting in <b>${Math.ceil(l.countdown)}</b>`
            : l.phase === 'match'
              ? 'Match in progress · you join the next one'
              : `${l.players.filter((p) => p.ready).length}/${l.players.length} ready · bots fill empty seats`;
        const rows: Row[] = [
          { kind: 'text', html: `<div class="lobby-code">ROOM <b>${esc(l.code)}</b> <small>${l.players.length}/${l.max}</small></div><div class="lobby-head">${head}</div>` },
          { kind: 'header', label: 'Vote' },
          ...l.options.map(
            (o, i): Row => ({
              kind: 'button',
              id: `vote-${i}`,
              label: `${me?.vote === i ? '● ' : ''}${MODE_NAMES[o.mode]} · ${o.seed}`,
              sub: `${counts[i]} vote${counts[i] === 1 ? '' : 's'}`,
              action: () => c.vote(i),
              disabled: l.phase === 'match',
            }),
          ),
          { kind: 'header', label: 'Players' },
          {
            kind: 'text',
            html: `<ul class="lobby-players">${l.players
              .map((p) => `<li class="${p.ready ? 'ready' : ''}${p.id === c.me() ? ' me' : ''}"><span>${esc(p.name)}${p.host ? ' ★' : ''}</span><em>${p.ready ? 'READY' : '…'}</em><small>${Math.round(p.ping)} ms</small></li>`)
              .join('')}</ul>`,
          },
          { kind: 'button', id: 'net-ready', label: me?.ready ? 'NOT READY' : 'READY', primary: !me?.ready, action: () => c.ready(!me?.ready), disabled: l.phase === 'match' },
          {
            kind: 'button',
            id: 'net-leave',
            label: 'Leave room',
            // pop() runs onBack, which leaves the room.
            action: () => this.m.pop(),
          },
        ];
        return rows;
      },
    };
  }
}
