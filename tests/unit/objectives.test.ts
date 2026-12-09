/**
 * Phase 7 objective modes on a flat arena: Core Heist take, carry, drop, return and
 * capture; King of the Spire holding, contesting, scoring, moving; and full bot matches
 * on generated arenas that reach a result.
 */
import { describe, expect, it } from 'vitest';
import { arena, DT, fighter, place, spawn } from './combatHarness';
import { CoreState, ObjEvent, Objectives, objectiveTunables } from '../../src/game/objectives';
import { Rng } from '../../src/core/rng';
import { CombatEventType as E } from '../../src/game/combat/types';
import { generateMap } from '../../src/world/gen/generate';
import { GameSim, type MatchSetup } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables } from '../../src/game/combat/config';
import { botTunables } from '../../src/ai/bot';
import { matchTunables, MatchPhase } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { isTeamMode, type ModeId } from '../../src/world/gen/types';

const teamSpawn = (x: number, z: number, team: number) => ({ ...spawn(x, z), team });

function heist() {
  const sp = [teamSpawn(-30, 0, 0), teamSpawn(-32, 2, 0), teamSpawn(30, 0, 1), teamSpawn(32, 2, 1)];
  const a = arena([], {}, sp, true);
  const scores = [0, 0];
  const obj = new Objectives('heist', structuredClone(objectiveTunables), a.sys, sp, null, new Rng(1, 2, 3, 4), scores);
  const red = fighter(a, 'red', -10, 0, 0, 0);
  const blue = fighter(a, 'blue', 10, 0, 0, 1);
  const events: number[] = [];
  const tick = () => {
    a.sys.eventCount = 0;
    obj.step(a.sys, DT);
    for (let i = 0; i < a.sys.eventCount; i++) if (a.sys.events[i]!.type === E.Objective) events.push(a.sys.events[i]!.value);
  };
  return { a, obj, red, blue, scores, events, tick };
}

describe('Core Heist', () => {
  it('puts each core at its team base (a team spawn)', () => {
    const { obj } = heist();
    expect(obj.cores[0]!.homeX).toBeLessThan(0);
    expect(obj.cores[1]!.homeX).toBeGreaterThan(0);
  });

  it('take, carry home and capture; own core must be home', () => {
    const { obj, red, scores, events, tick } = heist();
    const blueCore = obj.cores[1]!;
    place(red, blueCore.x, 0, blueCore.z);
    tick();
    expect(blueCore.state).toBe(CoreState.Carried);
    expect(blueCore.carrier).toBe(red.id);
    expect(events).toContain(ObjEvent.Taken);
    // The core rides above the carrier.
    place(red, 0, 0, 0);
    tick();
    expect(blueCore.x).toBe(0);
    expect(blueCore.y).toBeGreaterThan(red.s.y + 1);
    // Home with our own core out: no capture.
    obj.cores[0]!.state = CoreState.Dropped;
    place(red, obj.cores[0]!.homeX, 0, obj.cores[0]!.homeZ);
    tick();
    expect(scores[0]).toBe(0);
    obj.cores[0]!.state = CoreState.Home;
    tick();
    expect(scores[0]).toBe(1);
    expect(events).toContain(ObjEvent.Captured);
    expect(blueCore.state).toBe(CoreState.Home);
  });

  it('a dead carrier drops the core; a defender returns it; untouched it returns on a timer', () => {
    const { a, obj, red, blue, events, tick } = heist();
    const blueCore = obj.cores[1]!;
    place(red, blueCore.x, 0, blueCore.z);
    tick();
    place(red, 0, 0, 5);
    tick();
    red.alive = false;
    tick();
    expect(blueCore.state).toBe(CoreState.Dropped);
    expect(blueCore.x).toBe(0);
    expect(events).toContain(ObjEvent.Dropped);
    // A blue defender touches it: home.
    place(blue, 0, 0, 5);
    tick();
    expect(blueCore.state).toBe(CoreState.Home);
    // Drop again and wait out the timer.
    red.alive = true;
    place(blue, 20, 0, 20);
    place(red, blueCore.x, 0, blueCore.z);
    tick();
    place(red, 0, 0, -8);
    tick();
    red.alive = false;
    tick();
    expect(blueCore.state).toBe(CoreState.Dropped);
    for (let i = 0; i < objectiveTunables.heist.returnTime * 60 + 2; i++) tick();
    expect(blueCore.state).toBe(CoreState.Home);
    void a;
  });

  it('teleporting drops the core where the carrier left from', () => {
    const { obj, red, tick } = heist();
    const blueCore = obj.cores[1]!;
    place(red, blueCore.x, 0, blueCore.z);
    tick();
    place(red, 5, 0, 5);
    red.s.x = 40;
    red.s.teleported = true;
    tick();
    expect(blueCore.state).toBe(CoreState.Dropped);
    expect(blueCore.x).toBe(5);
  });

  it('the first team to the capture limit wins', () => {
    const { obj, red, tick } = heist();
    for (let k = 0; k < objectiveTunables.heist.captureLimit; k++) {
      const c = obj.cores[1]!;
      place(red, c.x, 0, c.z);
      tick();
      place(red, obj.cores[0]!.homeX, 0, obj.cores[0]!.homeZ);
      tick();
    }
    expect(obj.over).toBe(true);
    expect(obj.winner).toBe(0);
  });
});

describe('King of the Spire', () => {
  function koth() {
    const sp = [spawn(-20, 0), spawn(20, 0), spawn(0, 25), spawn(0, -25)];
    const a = arena([], {}, sp);
    const obj = new Objectives('koth', structuredClone(objectiveTunables), a.sys, sp, null, new Rng(5, 6, 7, 8), [0, 0]);
    const p = fighter(a, 'p', 0, 0);
    const q = fighter(a, 'q', 50, 50);
    return { a, obj, p, q, tick: () => obj.step(a.sys, DT) };
  }

  it('one fighter alone on the hill scores a point a second; two contest it', () => {
    const { obj, p, q, tick } = koth();
    place(p, obj.hillX + 1, obj.hillY, obj.hillZ);
    for (let i = 0; i < 120; i++) tick();
    expect(obj.holder).toBe(p.id);
    expect(obj.points[p.id]).toBeCloseTo(2, 1);
    place(q, obj.hillX - 1, obj.hillY, obj.hillZ);
    for (let i = 0; i < 120; i++) tick();
    expect(obj.holder).toBe(-2);
    expect(obj.points[p.id]).toBeCloseTo(2, 1);
    expect(obj.points[q.id]).toBe(0);
  });

  it('the hill moves on its timer and on a remix, always to a different site', () => {
    const { a, obj, tick } = koth();
    expect(obj.sites.length).toBeGreaterThan(1);
    const first = obj.hill;
    for (let i = 0; i < objectiveTunables.koth.moveEvery * 60 + 1; i++) tick();
    expect(obj.hill).not.toBe(first);
    const second = obj.hill;
    obj.onRemix(a.sys);
    expect(obj.hill).not.toBe(second);
  });

  it('reaching the score limit wins', () => {
    const { obj, p, tick } = koth();
    obj.t.koth.moveEvery = 1e9;
    obj.moveT = 1e9;
    place(p, obj.hillX, obj.hillY, obj.hillZ);
    for (let i = 0; i < objectiveTunables.koth.scoreLimit * 60 + 5; i++) tick();
    expect(obj.over).toBe(true);
    expect(obj.winner).toBe(p.id);
  });
});

describe('objective modes with bots', () => {
  function run(mode: ModeId, seed: string, minutes: number): GameSim {
    const m = generateMap(seed, { mode });
    const setup: MatchSetup = {
      spawns: m.spawns,
      items: m.items,
      team: isTeamMode(mode),
      combatTunables: structuredClone(combatTunables),
      bots: { ...botTunables, count: -1, tier: 5, taunts: false },
      match: { ...structuredClone(matchTunables), warmup: 0 },
      mode,
      players: m.blueprint.players,
      nav: navFromData(m),
      goals: [...m.items.map((i) => i.node), ...m.spawns.map((s) => s.node)],
      seed,
      noPlayer: true,
    };
    const sim = new GameSim(structuredClone(m.level), structuredClone(movementTunables), config.flyer, setup);
    const f = emptyFrame();
    for (let i = 0; i < minutes * 3600 && sim.matchState!.phase !== MatchPhase.Over; i++) sim.step(f, DT);
    return sim;
  }

  it('Core Heist: bots capture cores and a team wins', () => {
    const sim = run('heist', 'NEON-FERRY-ORBIT-77', 6);
    expect(sim.matchState!.phase).toBe(MatchPhase.Over);
    expect(Math.max(...sim.matchState!.teamScores)).toBe(objectiveTunables.heist.captureLimit);
  });

  it('King of the Spire: bots take the hill and score', () => {
    const sim = run('koth', 'NEON-FERRY-ORBIT-77', 3);
    const o = sim.matchState!.objective!;
    expect(o.sites.length).toBe(objectiveTunables.koth.sites);
    const total = [...o.points].reduce((s, p) => s + p, 0);
    expect(total).toBeGreaterThan(60);
  });
});
