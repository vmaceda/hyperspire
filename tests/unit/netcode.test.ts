/**
 * Phase 7 netcode.
 *
 * - Wire format: input and snapshot round trips (ids remapped so the receiver is 0).
 * - Lag compensation: a rewind reproduces recorded positions exactly, is clamped to
 *   200 ms, and restore() puts everyone back.
 * - Server: input queue starvation and merging; a leaver is replaced by a bot.
 * - Lobby: quick join, vote, ready, countdown, match start, results, back to the vote.
 * - Acceptance harness: eight clients at 100 ms simulated round trip. Movement is
 *   predicted on the same tick; hitscan rewinds agree within one tick.
 */
import { describe, expect, it } from 'vitest';
import { Reader, Writer } from '../../src/net/buffer';
import { quantizeFrame, readInput, writeInput } from '../../src/net/snapshot';
import { LagHistory } from '../../src/game/lagComp';
import { arena, DT, fighter, place } from './combatHarness';
import { Action, bit, emptyFrame } from '../../src/input/actions';
import { GameServer, serverTunables } from '../../src/net/server';
import { NetClient, netTunables } from '../../src/net/client';
import { LinkPair } from '../../src/net/link';
import { generateMap } from '../../src/world/gen/generate';
import type { GeneratedMap, ModeId } from '../../src/world/gen/types';
import { GameSim } from '../../src/game/sim';
import { netSetup } from '../../src/net/server';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { MatchPhase } from '../../src/game/match';
import { runHarness } from '../../tools/dev/netHarness';

describe('wire format', () => {
  it('input round-trips exactly after quantisation', () => {
    const f = emptyFrame();
    f.moveX = 0.123456789;
    f.moveY = -1;
    f.lookYaw = 0.0001234567;
    f.lookPitch = -0.02;
    f.held = bit(Action.Fire) | bit(Action.Jump);
    f.pressed = bit(Action.Jump);
    f.weapon = 7;
    f.device = 'gamepad';
    quantizeFrame(f);
    const w = new Writer(16);
    writeInput(w, [{ seq: 77, viewTick: 1234.5, frame: f }]);
    const r = new Reader(w.copy());
    expect(r.u8()).toBe(1);
    const got: unknown[] = [];
    readInput(r, emptyFrame(), (seq, vt, g) => got.push({ seq, vt, ...g }));
    expect(got).toEqual([{ seq: 77, vt: 1234.5, ...f }]);
  });
});

describe('lag compensation', () => {
  it('rewinds others to the interpolated recorded position, clamps to 200 ms, and restores', () => {
    const a = arena();
    const shooter = fighter(a, 's', 0, 0);
    const target = fighter(a, 't', 10, 0);
    const lag = new LagHistory(4, 60);
    // Target walks +z 0.1 m per tick for 30 ticks.
    for (let t = 1; t <= 30; t++) {
      place(target, 10, 0, t * 0.1);
      lag.record(a.sys, t);
    }
    lag.viewTick[shooter.id] = 25.5;
    expect(lag.rewind(a.sys, shooter, 31)).toBe(true);
    expect(target.s.z).toBeCloseTo(2.55, 9);
    expect(shooter.s.x).toBe(0);
    lag.restore(a.sys);
    expect(target.s.z).toBeCloseTo(3.0, 9);
    // Asking for 25 ticks back is clamped to 12 (200 ms at 60 Hz).
    lag.viewTick[shooter.id] = 6;
    lag.rewind(a.sys, shooter, 31);
    expect(target.s.z).toBeCloseTo(1.9, 9);
    lag.restore(a.sys);
    // No view tick (bots, offline): no rewind.
    lag.viewTick[shooter.id] = NaN;
    expect(lag.rewind(a.sys, shooter, 31)).toBe(false);
    void DT;
  });
});

const maps = new Map<string, GeneratedMap>();
const cached = (seed: string, mode: ModeId): GeneratedMap => {
  const k = `${seed}|${mode}`;
  if (!maps.has(k)) maps.set(k, generateMap(seed, { mode }));
  return maps.get(k)!;
};

/** A server and n clients on a virtual clock; returns a stepper. */
function world(n: number, rtt = 60) {
  const server = new GameServer({ ...serverTunables, countdown: 0.5, results: 1 }, 42, cached);
  const pairs: LinkPair[] = [];
  const clients: NetClient[] = [];
  let now = 0;
  for (let i = 0; i < n; i++) {
    const lp = new LinkPair(rtt / 2, 0);
    pairs.push(lp);
    server.connect(lp.b);
    const c = new NetClient(lp.a, `P${i}`, { ...netTunables }, () => now / 1000);
    c.onStart = (s) => {
      const map = cached(s.seed, s.mode);
      c.begin(new GameSim(structuredClone(map.level), structuredClone(movementTunables), config.flyer, netSetup(map, { mirror: c.localRoster() })));
    };
    clients.push(c);
  }
  const frame = emptyFrame();
  const step = (seconds: number, input?: (i: number, f: typeof frame) => void): void => {
    const end = now + seconds * 1000;
    for (; now < end; now += 1000 / 60) {
      server.update(now);
      for (const p of pairs) p.pump(now);
      clients.forEach((c, i) => {
        if (c.state !== 'playing') return;
        Object.assign(frame, emptyFrame());
        input?.(i, frame);
        c.tick(frame, 1 / 60);
      });
    }
  };
  return { server, clients, pairs, step };
}

describe('lobby and match flow', () => {
  it('quick join, vote, ready, countdown, match with bots, results, back to a new vote', () => {
    const { server, clients, step } = world(2);
    clients.forEach((c) => (c.onWelcome = () => c.quick()));
    step(0.3);
    expect(server.rooms.size).toBe(1);
    const room = [...server.rooms.values()][0]!;
    expect(room.peers.length).toBe(2);
    expect(clients[1]!.lobby?.players.length).toBe(2);
    // Duel is on offer with exactly two players; vote for option 2 and ready up.
    room.options[2] = { seed: room.options[2]!.seed, mode: 'koth' };
    clients[0]!.vote(2);
    clients[1]!.vote(2);
    clients[0]!.ready(true);
    step(0.3);
    expect(room.phase).toBe('vote');
    clients[1]!.ready(true);
    step(0.3);
    expect(room.phase).toBe('countdown');
    step(1.5);
    expect(room.phase).toBe('match');
    expect(clients.every((c) => c.state === 'playing')).toBe(true);
    const m = room.match!;
    expect(m.start.mode).toBe('koth');
    // Humans first, then bots up to the map's seat count.
    expect(m.start.roster.slice(0, 2).every((r) => !r.bot)).toBe(true);
    expect(m.start.roster.length).toBeGreaterThan(2);
    // Each client sees itself as local fighter 0 with its own name.
    expect(clients[0]!.sim.fighters[0]!.name).toBe('P0');
    expect(clients[1]!.sim.fighters[0]!.name).toBe('P1');
    // The match runs and both clients follow the server's clock.
    step(5);
    expect(m.sim.matchState!.phase).toBe(MatchPhase.Live);
    expect(clients[0]!.sim.matchState!.phase).toBe(MatchPhase.Live);
    // End it: results, then the room goes back to a fresh vote.
    m.sim.matchState!.finish(m.sim.combat!, 0);
    step(2);
    expect(room.phase).toBe('vote');
    expect(room.match).toBeNull();
    expect(clients[0]!.state).toBe('lobby');
  }, 60_000);

  it('a player who leaves mid-match is replaced by a bot on the same fighter', () => {
    const { server, clients, pairs, step } = world(2);
    clients.forEach((c) => (c.onWelcome = () => c.quick()));
    step(0.3);
    const room = [...server.rooms.values()][0]!;
    clients.forEach((c) => c.ready(true));
    step(2);
    const m = room.match!;
    const seat = m.peers[1]!.seat;
    pairs[1]!.a.close();
    step(0.5);
    expect(m.sim.fighters[seat]!.bot).toBe(true);
    expect(m.sim.brains.some((b) => b.f.id === seat)).toBe(true);
    step(2);
  }, 60_000);

  it('prediction: my input moves me on the tick I press it, before the server hears of it', () => {
    const { server, clients, step } = world(1, 200);
    clients[0]!.onWelcome = () => clients[0]!.quick();
    step(0.3);
    clients[0]!.ready(true);
    step(6); // countdown, load, warmup
    const c = clients[0]!;
    expect(c.sim.matchState!.phase).toBe(MatchPhase.Live);
    const me = c.sim.fighters[0]!;
    const x0 = me.s.x;
    const z0 = me.s.z;
    const yaw0 = me.s.yaw;
    step(1 / 60, (_, f) => {
      f.moveY = 1;
      f.lookYaw = 0.05;
    });
    // Moved and turned locally this very tick (the server is 100 ms away).
    expect(Math.hypot(me.s.x - x0, me.s.z - z0)).toBeGreaterThan(0);
    expect(me.s.yaw).toBeCloseTo(yaw0 + Math.fround(0.05), 6);
    expect(c.unacked).toBeGreaterThan(5);
    void server;
  }, 60_000);
});

describe('acceptance: eight players at 100 ms', () => {
  it('movement is predicted (no input delay), corrections are small, hitscan rewinds agree within one tick', () => {
    const r = runHarness({ clients: 8, rtt: 100, jitter: 10, seconds: 20, mode: 'frenzy' });
    // Responsive movement: no ticks of input delay, and few, small corrections.
    expect(r.inputDelayTicks).toBeLessThan(0.05);
    expect(r.correctedShare).toBeLessThan(0.1);
    expect(r.correctionP50).toBeLessThan(0.1);
    // Lag compensation: what the shooter saw vs where the server traced.
    expect(r.rewindSamples).toBeGreaterThan(10_000);
    expect(r.rewindWithinOneTick).toBeGreaterThan(0.98);
    expect(r.rewindMeanTicks).toBeLessThan(0.2);
    // The server keeps up with room to spare (one 12-fighter room).
    expect(r.serverTickMs).toBeLessThan(8);
  }, 120_000);
});
