/**
 * The authoritative game server (Phase 7), independent of sockets: GameServer takes
 * Links (a ws socket in server/main.ts, an in-memory LinkPair in tests) and is
 * advanced with update(nowMs). Rooms hold a lobby (players, a three-option seed and
 * mode vote, ready flags) and, once everyone is ready, a ServerMatch.
 *
 * ServerMatch runs the same GameSim as the offline game with the humans as fighters
 * 0..n-1 and bots after them:
 *   - Input: each human's commands queue up; every tick takes one. An empty queue
 *     repeats the last held buttons and movement with no look and no new presses, so
 *     a late packet costs a tick of motion, never a phantom shot. A queue longer than
 *     `maxQueue` merges its two oldest commands (look deltas add, presses combine),
 *     so a client that bursts after a stall catches up without the server stepping
 *     anyone twice.
 *   - Lag compensation: the command's viewTick goes to LagHistory, which rewinds the
 *     others for that player's hitscan (lagComp.ts).
 *   - Snapshots every `snapshotEvery` ticks: the shared part is encoded once, then
 *     each client gets its header and self block in front of it (snapshot.ts).
 *   - A player who leaves mid-match is replaced by a bot brain on the same fighter.
 */
import { generateMap } from '../world/gen/generate';
import { GENERATOR_VERSION } from '../world/gen/config';
import { isTeamMode, type GeneratedMap, type ModeId } from '../world/gen/types';
import { navFromData } from '../world/nav/navGraph';
import { GameSim, roster, type HumanSeat, type MatchSetup, type Seat } from '../game/sim';
import { movementTunables, type MovementTunables } from '../game/movement/tunables';
import { combatTunables } from '../game/combat/config';
import { botTunables } from '../ai/bot';
import { matchTunables, MatchPhase } from '../game/match';
import { config } from '../core/config';
import { LagHistory } from '../game/lagComp';
import { emptyFrame, type InputFrame } from '../input/actions';
import type { CombatEvent } from '../game/combat/types';
import { Reader, Writer } from './buffer';
import { Msg, PROTO_VERSION, readInput, writeCommon, writeSnapshot } from './snapshot';
import { CODE_ALPHABET, validName, type ClientMsg, type LobbyState, type MatchStart, type RosterSeat, type ServerMsg, type VoteOption } from './protocol';
import type { Link } from './link';
import { Rng } from '../core/rng';

export interface ServerTunables {
  tickRate: number;
  /** Ticks between snapshots (2 = 30 Hz). */
  snapshotEvery: number;
  /** Commands queued per player before the two oldest are merged. */
  maxQueue: number;
  /** Most humans per room (bots fill the rest of the map's seats, up to 12). */
  maxPlayers: number;
  /** Seconds of "everyone is ready" before the match starts. */
  countdown: number;
  /** Seconds the results show before the room returns to its lobby. */
  results: number;
  /** Seconds to wait for every client to load the map before starting anyway. */
  loadTimeout: number;
  /** Bot skill tier for seats filled by bots. */
  botTier: number;
  /** Modes offered in votes. */
  modes: ModeId[];
}

export const serverTunables: ServerTunables = {
  tickRate: 60,
  snapshotEvery: 2,
  maxQueue: 6,
  maxPlayers: 8,
  countdown: 3,
  results: 8,
  loadTimeout: 15,
  botTier: 4,
  modes: ['frenzy', 'team', 'heist', 'koth'],
};

interface Cmd {
  seq: number;
  viewTick: number;
  frame: InputFrame;
}

export class Peer {
  name = 'PLAYER';
  room: Room | null = null;
  ready = false;
  vote = -1;
  ping = 0;
  /** Seat in the current match (fighter id), -1 when watching or between matches. */
  seat = -1;
  loaded = false;
  readonly queue: Cmd[] = [];
  private readonly pool: Cmd[] = [];
  /** Newest command applied (acknowledged in snapshots). */
  ackSeq = 0;
  /** First command applied after the countdown (0 until then): movement starts with it. */
  liveSeq = 0;
  /** Held state repeated when the queue runs dry. */
  readonly hold: InputFrame = emptyFrame();
  /** Statistics: ticks with no input waiting, and merges. */
  starved = 0;
  merged = 0;
  helloed = false;

  constructor(
    readonly id: number,
    readonly link: Link,
  ) {}

  send(m: ServerMsg): void {
    if (this.link.open) this.link.send(JSON.stringify(m));
  }

  take(): Cmd {
    return this.pool.pop() ?? { seq: 0, viewTick: NaN, frame: emptyFrame() };
  }

  give(c: Cmd): void {
    this.pool.push(c);
  }

  resetInput(): void {
    while (this.queue.length) this.give(this.queue.pop()!);
    this.ackSeq = 0;
    this.liveSeq = 0;
    Object.assign(this.hold, emptyFrame());
  }
}

/** Merge command b (newer) into a (older): look adds up, presses and releases combine. */
function mergeInto(a: InputFrame, b: InputFrame): void {
  a.lookYaw += b.lookYaw;
  a.lookPitch += b.lookPitch;
  a.pressed |= b.pressed;
  a.released |= b.released;
  a.held = b.held;
  a.moveX = b.moveX;
  a.moveY = b.moveY;
  if (b.dodgeX || b.dodgeY) {
    a.dodgeX = b.dodgeX;
    a.dodgeY = b.dodgeY;
  }
  if (b.weapon) a.weapon = b.weapon;
  a.device = b.device;
}

/** Build a server or client match setup for a generated arena. */
export function netSetup(map: GeneratedMap, opts: { humans?: HumanSeat[]; mirror?: HumanSeat[]; seats?: Seat[] }): MatchSetup {
  const mode = map.blueprint.mode;
  return {
    spawns: map.spawns,
    items: map.items,
    team: isTeamMode(mode),
    combatTunables: structuredClone(combatTunables),
    bots: { ...botTunables },
    match: structuredClone(matchTunables),
    mode,
    players: map.blueprint.players,
    nav: navFromData(map),
    goals: [...map.items.map((i) => i.node), ...map.spawns.map((s) => s.node)],
    seed: map.seed,
    humans: opts.humans,
    mirror: opts.mirror,
    seats: opts.seats ?? [],
  };
}

/** The roster: humans (teams alternating) then bots up to the map's seat count, teams balanced. */
export function makeRoster(map: GeneratedMap, names: string[], tier: number): { roster: RosterSeat[]; seats: Seat[] } {
  const mode = map.blueprint.mode;
  const team = isTeamMode(mode);
  const out: RosterSeat[] = names.map((name, i) => ({ name, team: team ? i % 2 : -1, bot: false }));
  let target = mode === 'duel' ? 2 : map.blueprint.players;
  if (team) target += target % 2;
  target = Math.min(12, Math.max(target, names.length));
  const n = Math.max(0, target - names.length);
  const pool = roster(map.seed, n, tier, true, false);
  const seats: Seat[] = [];
  for (const s of pool) {
    let t = -1;
    if (team) {
      const red = out.filter((r) => r.team === 0).length;
      const blue = out.filter((r) => r.team === 1).length;
      t = red <= blue ? 0 : 1;
    }
    seats.push({ ...s, team: t });
    out.push({ name: s.name ?? 'BOT', team: t, bot: true });
  }
  return { roster: out, seats };
}

export class ServerMatch {
  readonly sim: GameSim;
  readonly lag: LagHistory;
  readonly start: Omit<MatchStart, 'you'>;
  private readonly frames: InputFrame[] = [];
  private readonly events: CombatEvent[] = [];
  private eventCount = 0;
  private readonly common = new Writer(16384);
  private readonly out = new Writer(16384);
  /** Seconds waited for clients to load. */
  private waitT = 0;
  started = false;
  /** Seconds since the match ended. */
  overT = 0;
  bytesSent = 0;
  snapshots = 0;

  constructor(
    readonly map: GeneratedMap,
    readonly peers: Peer[],
    readonly t: ServerTunables,
    tunables: MovementTunables = movementTunables,
  ) {
    const { roster, seats } = makeRoster(map, peers.map((p) => p.name), t.botTier);
    const humans = roster.filter((r) => !r.bot).map((r) => ({ name: r.name, team: r.team }));
    this.sim = new GameSim(structuredClone(map.level), structuredClone(tunables), config.flyer, netSetup(map, { humans, seats }));
    const c = this.sim.combat!;
    // Clients assist their own aim before sending; the server must not assist again.
    c.assistOn = false;
    this.lag = new LagHistory(c.fighters.length, t.tickRate);
    c.lag = this.lag;
    peers.forEach((p, i) => {
      p.seat = i;
      p.loaded = false;
      p.resetInput();
      this.frames.push(emptyFrame());
    });
    this.start = { seed: map.seed, mode: map.blueprint.mode, gen: GENERATOR_VERSION, roster, tickRate: t.tickRate, snapshotEvery: t.snapshotEvery, tick: c.tick };
    for (let i = 0; i < 512; i++) this.events.push({ type: 1, a: -1, b: -1, weapon: 0, value: 0, flags: 0, x: 0, y: 0, z: 0, x2: 0, y2: 0, z2: 0 });
  }

  get over(): boolean {
    return this.sim.matchState!.phase === MatchPhase.Over;
  }

  /** A client's input message (binary). */
  input(p: Peer, r: Reader): void {
    readInput(r, emptyFrame(), (seq, viewTick, f) => {
      if (seq <= p.ackSeq || p.seat < 0) return;
      const last = p.queue[p.queue.length - 1];
      if (last && seq <= last.seq) return;
      const c = p.take();
      c.seq = seq;
      c.viewTick = viewTick;
      Object.assign(c.frame, f);
      p.queue.push(c);
    });
  }

  leave(p: Peer): void {
    if (p.seat >= 0) this.sim.takeOver(p.seat, this.t.botTier);
    p.seat = -1;
  }

  /** One fixed tick. */
  tick(dt: number): void {
    if (!this.started) {
      this.waitT += dt;
      const live = this.peers.filter((p) => p.seat >= 0);
      if (live.every((p) => p.loaded) || this.waitT >= this.t.loadTimeout) this.started = true;
      else return;
    }
    const c = this.sim.combat!;
    for (const p of this.peers) {
      if (p.seat < 0) continue;
      const fr = this.frames[p.seat]!;
      // Too far behind: merge the two oldest commands.
      while (p.queue.length > this.t.maxQueue) {
        const a = p.queue[0]!;
        const b = p.queue[1]!;
        mergeInto(a.frame, b.frame);
        a.seq = b.seq;
        a.viewTick = b.viewTick;
        p.give(p.queue.splice(1, 1)[0]!);
        p.merged++;
      }
      const cmd = p.queue.shift();
      if (cmd) {
        Object.assign(fr, cmd.frame);
        p.ackSeq = cmd.seq;
        if (!p.liveSeq && this.sim.matchState!.phase !== MatchPhase.Warmup) p.liveSeq = cmd.seq;
        this.lag.viewTick[p.seat] = cmd.viewTick;
        Object.assign(p.hold, cmd.frame);
        p.give(cmd);
      } else {
        // Starved: keep moving and holding as before, but no look and no new presses.
        Object.assign(fr, p.hold);
        fr.lookYaw = fr.lookPitch = 0;
        fr.pressed = fr.released = 0;
        fr.dodgeX = fr.dodgeY = 0;
        fr.weapon = 0;
        p.starved++;
      }
    }
    this.sim.stepHumans(this.frames, dt);
    this.lag.record(c, c.tick);
    // Collect this tick's events for the next snapshot.
    for (let i = 0; i < c.eventCount && this.eventCount < this.events.length; i++) Object.assign(this.events[this.eventCount++]!, c.events[i]!);
    if (this.over) this.overT += dt;
    if (c.tick % this.t.snapshotEvery === 0) this.snapshot();
  }

  private snapshot(): void {
    const c = this.sim.combat!;
    this.common.reset();
    writeCommon(this.common, this.sim, this.events, this.eventCount);
    this.eventCount = 0;
    const shared = this.common.view8();
    for (const p of this.peers) {
      if (!p.loaded || !p.link.open) continue;
      this.out.reset();
      writeSnapshot(this.out, p.ackSeq, p.liveSeq, p.queue.length, p.seat >= 0 ? c.fighters[p.seat]! : null, shared);
      const bytes = this.out.view8();
      this.bytesSent += bytes.byteLength;
      p.link.send(bytes);
    }
    this.snapshots++;
  }
}

export class Room {
  readonly peers: Peer[] = [];
  options: VoteOption[] = [];
  phase: LobbyState['phase'] = 'vote';
  countdown = 0;
  match: ServerMatch | null = null;
  private round = 0;

  constructor(
    readonly code: string,
    readonly t: ServerTunables,
    private readonly rng: Rng,
    /** Map generation (injectable so tests can cache maps). */
    private readonly generate: (seed: string, mode: ModeId) => GeneratedMap,
  ) {
    this.newOptions();
  }

  get full(): boolean {
    return this.peers.length >= this.t.maxPlayers;
  }

  /** Three seeds and modes to vote on; Duel is offered when exactly two are here. */
  newOptions(): void {
    const words = ['NEON', 'PEBBLE', 'AMBER', 'COBALT', 'EMBER', 'FROST', 'ORBIT', 'QUILL', 'ROVER', 'TITAN', 'HAWK', 'FERRY', 'SPIRE', 'PRISM', 'VOLT', 'ZEPHYR'];
    const modes = this.peers.length === 2 ? [...this.t.modes, 'duel' as ModeId] : this.t.modes;
    this.round++;
    const picked = new Set<ModeId>();
    this.options = [];
    for (let i = 0; i < 3; i++) {
      let mode = modes[this.rng.int(0, modes.length - 1)]!;
      for (let k = 0; k < 4 && picked.has(mode); k++) mode = modes[this.rng.int(0, modes.length - 1)]!;
      picked.add(mode);
      const seed = `${words[this.rng.int(0, words.length - 1)]}-${words[this.rng.int(0, words.length - 1)]}-${words[this.rng.int(0, words.length - 1)]}-${this.rng.int(10, 99)}`;
      this.options.push({ seed, mode });
    }
    for (const p of this.peers) {
      p.vote = -1;
      p.ready = false;
    }
  }

  lobby(): LobbyState {
    return {
      code: this.code,
      players: this.peers.map((p, i) => ({ id: p.id, name: p.name, ready: p.ready, vote: p.vote, host: i === 0, ping: p.ping })),
      options: this.options,
      phase: this.phase,
      countdown: this.countdown,
      max: this.t.maxPlayers,
    };
  }

  broadcast(): void {
    const m: ServerMsg = { t: 'lobby', lobby: this.lobby() };
    for (const p of this.peers) p.send(m);
  }

  join(p: Peer): void {
    this.peers.push(p);
    p.room = this;
    p.ready = false;
    p.vote = -1;
    p.seat = -1;
    this.broadcast();
  }

  leave(p: Peer): void {
    const i = this.peers.indexOf(p);
    if (i < 0) return;
    this.peers.splice(i, 1);
    this.match?.leave(p);
    p.room = null;
    p.seat = -1;
    if (this.phase === 'countdown' && !this.allReady()) this.phase = 'vote';
    this.broadcast();
  }

  private allReady(): boolean {
    return this.peers.length > 0 && this.peers.every((p) => p.ready);
  }

  control(p: Peer, m: ClientMsg): void {
    if (m.t === 'vote' && this.phase !== 'match') {
      const opt = typeof m.option === 'number' && Number.isInteger(m.option) ? m.option : -1;
      p.vote = opt >= 0 && opt < this.options.length ? opt : -1;
      this.broadcast();
    } else if (m.t === 'ready' && this.phase !== 'match') {
      p.ready = !!m.ready;
      if (this.allReady() && this.phase === 'vote') {
        this.phase = 'countdown';
        this.countdown = this.t.countdown;
      } else if (!this.allReady()) this.phase = 'vote';
      this.broadcast();
    } else if (m.t === 'loaded' && this.match && p.seat >= 0) {
      p.loaded = true;
    }
  }

  /** The winning option: most votes; ties go to the earliest option. */
  winner(): VoteOption {
    const n = this.options.map((_, i) => this.peers.filter((p) => p.vote === i).length);
    let best = 0;
    for (let i = 1; i < n.length; i++) if (n[i]! > n[best]!) best = i;
    return this.options[best]!;
  }

  private lobbyT = 0;

  update(dt: number): void {
    // Refresh the lobby every 2 s while choosing (ping column).
    if (this.phase === 'vote' && (this.lobbyT += dt) >= 2) {
      this.lobbyT = 0;
      this.broadcast();
    }
    if (this.phase === 'countdown') {
      const before = Math.ceil(this.countdown);
      this.countdown -= dt;
      if (this.countdown <= 0) this.startMatch();
      else if (Math.ceil(this.countdown) !== before) this.broadcast();
      return;
    }
    const m = this.match;
    if (!m) return;
    m.tick(dt);
    if (m.over && m.overT >= this.t.results) this.endMatch();
  }

  private startMatch(): void {
    const opt = this.winner();
    const map = this.generate(opt.seed, opt.mode);
    const players = this.peers.slice();
    this.match = new ServerMatch(map, players, this.t);
    this.phase = 'match';
    this.broadcast();
    for (const p of players) p.send({ t: 'start', start: { ...this.match.start, you: p.seat } });
  }

  private endMatch(): void {
    for (const p of this.peers) {
      p.seat = -1;
      p.send({ t: 'end' });
    }
    this.match = null;
    this.phase = 'vote';
    this.newOptions();
    this.broadcast();
  }
}

export class GameServer {
  readonly rooms = new Map<string, Room>();
  readonly peers = new Set<Peer>();
  private nextId = 1;
  private acc = 0;
  private last = -1;
  private readonly reader = new Reader(new Uint8Array(0));
  readonly rng: Rng;

  constructor(
    readonly t: ServerTunables = serverTunables,
    seed = Date.now(),
    readonly generate: (seed: string, mode: ModeId) => GeneratedMap = (s, mode) => generateMap(s, { mode }),
  ) {
    this.rng = new Rng(seed >>> 0, (seed / 4294967296) >>> 0, 0x9e3779b9, 7);
  }

  /** A new connection. */
  connect(link: Link): Peer {
    const p = new Peer(this.nextId++, link);
    this.peers.add(p);
    link.onMessage = (data) => this.message(p, data);
    link.onClose = () => this.disconnect(p);
    return p;
  }

  disconnect(p: Peer): void {
    p.room?.leave(p);
    this.peers.delete(p);
    this.prune();
  }

  private prune(): void {
    for (const [code, r] of this.rooms) if (r.peers.length === 0) this.rooms.delete(code);
  }

  private newCode(): string {
    for (;;) {
      let c = '';
      for (let i = 0; i < 4; i++) c += CODE_ALPHABET[this.rng.int(0, CODE_ALPHABET.length - 1)];
      if (!this.rooms.has(c)) return c;
    }
  }

  private createRoom(): Room {
    const code = this.newCode();
    const r = new Room(code, this.t, new Rng(this.rng.nextU32(), this.rng.nextU32(), this.rng.nextU32(), this.rng.nextU32()), this.generate);
    this.rooms.set(code, r);
    return r;
  }

  private message(p: Peer, data: string | Uint8Array): void {
    if (typeof data !== 'string') {
      // Binary: the input stream.
      if (data.byteLength < 2) return;
      const r = this.reader.load(data);
      if (r.u8() === Msg.Input && p.room?.match) p.room.match.input(p, r);
      return;
    }
    let m: ClientMsg;
    try {
      m = JSON.parse(data) as ClientMsg;
    } catch {
      return;
    }
    if (!m || typeof m !== 'object') return;
    switch (m.t) {
      case 'hello':
        if (m.proto !== PROTO_VERSION) {
          p.send({ t: 'error', msg: `Version mismatch: the server speaks protocol ${PROTO_VERSION}. Reload the game.` });
          return;
        }
        p.name = validName(m.name);
        p.helloed = true;
        p.send({ t: 'welcome', id: p.id, proto: PROTO_VERSION, gen: GENERATOR_VERSION });
        return;
      case 'ping':
        if (typeof m.c !== 'number' || !Number.isFinite(m.c)) return;
        p.send({ t: 'pong', c: m.c });
        if (typeof (m as { rtt?: number }).rtt === 'number' && Number.isFinite((m as { rtt?: number }).rtt)) p.ping = Math.round((m as { rtt?: number }).rtt!);
        return;
      default:
        break;
    }
    if (!p.helloed) return;
    switch (m.t) {
      case 'quick': {
        if (p.room) return;
        let room = [...this.rooms.values()].find((r) => !r.full && r.phase !== 'match');
        room ??= this.createRoom();
        room.join(p);
        return;
      }
      case 'create':
        if (!p.room) this.createRoom().join(p);
        return;
      case 'join': {
        if (p.room || typeof m.code !== 'string') return;
        const room = this.rooms.get(m.code.toUpperCase());
        if (!room) p.send({ t: 'error', msg: 'No room with that code.' });
        else if (room.full) p.send({ t: 'error', msg: 'That room is full.' });
        else room.join(p);
        return;
      }
      case 'leave':
        p.room?.leave(p);
        p.send({ t: 'left' });
        this.prune();
        return;
      default:
        p.room?.control(p, m);
    }
  }

  /** Advance to `nowMs`: fixed ticks for every room. */
  update(nowMs: number): void {
    if (this.last < 0) this.last = nowMs;
    this.acc += Math.min(250, nowMs - this.last) / 1000;
    this.last = nowMs;
    const dt = 1 / this.t.tickRate;
    while (this.acc >= dt) {
      this.acc -= dt;
      for (const r of this.rooms.values()) r.update(dt);
    }
  }
}
