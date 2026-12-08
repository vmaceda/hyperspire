/**
 * Phase 4: bots and matches.
 *
 * - Traversal: a bot placed on every gap and jump-pad edge of a generated map lands.
 * - Behaviour: in a free-for-all, bots ride pads, cross gaps, dodge, pick things up
 *   and frag each other.
 * - Skill: tier 4 beats tier 1 (novice stand-in) and loses to tier 8 (experienced
 *   stand-in) over a set of duels. Proxy for the human acceptance check.
 * - Match flow: frag limit ends the match, team scores, hype starts a spectacle and the
 *   spectacle ends cleanly; supply drop items expire.
 * - Roster determinism and an 11-bot sim budget.
 */
import { describe, expect, it } from 'vitest';
import { generateMap } from '../../src/world/gen/generate';
import { GameSim, botCount, roster, type MatchSetup } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables } from '../../src/game/combat/config';
import { botTunables, tierParams } from '../../src/ai/bot';
import { PERSONALITIES } from '../../src/ai/personalities';
import { matchTunables, MatchPhase, SpectacleId, type MatchTunables } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { NavEdgeKind } from '../../src/world/gen/types';
import { CombatEventType as E, ItemCode } from '../../src/game/combat/types';
import { edgeRuns } from '../../tools/dev/gaps';
import { pairing } from '../../tools/bot-bench';

type Mode = 'frenzy' | 'duel' | 'team';

function makeSim(seed: string, mode: Mode, opts: { count?: number; tier?: number; match?: Partial<MatchTunables>; noPlayer?: boolean } = {}): GameSim {
  const m = generateMap(seed, { mode });
  const setup: MatchSetup = {
    spawns: m.spawns,
    items: m.items,
    team: mode === 'team',
    combatTunables: structuredClone(combatTunables),
    bots: { ...botTunables, count: opts.count ?? -1, tier: opts.tier ?? 4, taunts: true },
    match: { ...structuredClone(matchTunables), warmup: 0, ...opts.match },
    mode,
    players: m.blueprint.players,
    nav: navFromData(m),
    goals: [...m.items.map((i) => i.node), ...m.spawns.map((s) => s.node)],
    seed,
    noPlayer: opts.noPlayer ?? true,
  };
  return new GameSim(structuredClone(m.level), structuredClone(movementTunables), config.flyer, setup);
}

function run(sim: GameSim, seconds: number, each?: (sim: GameSim) => void): void {
  const f = emptyFrame();
  for (let i = 0; i < seconds * 60; i++) {
    sim.step(f, 1 / 60);
    each?.(sim);
  }
}

describe('bot traversal', () => {
  it('crosses every planned gap edge and rides every jump pad', () => {
    const seed = 'PEBBLE-TITAN-HAWK-18';
    const gaps = edgeRuns(seed, NavEdgeKind.Gap, 'frenzy', 30);
    const pads = edgeRuns(seed, NavEdgeKind.Pad, 'frenzy', 30);
    expect(gaps.total).toBeGreaterThan(5);
    expect(pads.total).toBeGreaterThanOrEqual(2);
    // One miss is tolerated across the measured seeds (see DECISIONS.md); none here.
    expect(gaps.ok / gaps.total).toBeGreaterThanOrEqual(0.95);
    expect(pads.ok).toBe(pads.total);
  }, 60_000);
});

describe('bot behaviour in a free-for-all', () => {
  it('uses pads, dodges and pickups and frags each other', () => {
    const sim = makeSim('NEON-FERRY-ORBIT-77', 'frenzy', { count: 9, match: { frenzy: { fragLimit: 0, timeLimit: 0 } } });
    run(sim, 120);
    const sum = (k: keyof (typeof sim.brains)[0]['stats']): number => sim.brains.reduce((a, b) => a + b.stats[k], 0);
    expect(sum('pads')).toBeGreaterThan(0);
    // Gap edges are rarely the cheapest route in a live match; the traversal test above
    // covers them edge by edge.
    expect(sum('dodges')).toBeGreaterThan(5);
    expect(sum('pickups')).toBeGreaterThan(9);
    expect(sum('evades')).toBeGreaterThan(0);
    expect(sim.fighters.reduce((a, f) => a + f.frags, 0)).toBeGreaterThan(5);
    // Pathing is healthy: few stuck events per bot.
    expect(sum('stuck') / sim.brains.length).toBeLessThan(4);
  }, 60_000);

  it('higher tiers aim better and react faster', () => {
    const lo = tierParams(1);
    const hi = tierParams(8);
    expect(hi.reaction).toBeLessThan(lo.reaction);
    expect(hi.aimError).toBeLessThan(lo.aimError);
    expect(hi.lead).toBeGreaterThan(lo.lead);
    const mid = tierParams(4);
    expect(mid.reaction).toBeLessThan(lo.reaction);
    expect(mid.reaction).toBeGreaterThan(hi.reaction);
  });
});

describe('skill tiers (duel bench)', () => {
  it('tier 4 beats tier 1 and loses to tier 8', () => {
    const novice = pairing(4, 1, 6, 60);
    expect(novice.winsA).toBeGreaterThan(novice.winsB);
    expect(novice.fragsA).toBeGreaterThan(novice.fragsB);
    const expert = pairing(4, 8, 6, 60);
    expect(expert.winsB).toBeGreaterThan(expert.winsA);
    expect(expert.fragsB).toBeGreaterThan(expert.fragsA);
  }, 120_000);
});

describe('match flow', () => {
  it('ends on the frag limit with a winner, then holds still', () => {
    const sim = makeSim('PEBBLE-TITAN-HAWK-18', 'frenzy', { count: 7, tier: 7, match: { frenzy: { fragLimit: 3, timeLimit: 0 } } });
    const m = sim.matchState!;
    let t = 0;
    while (m.phase !== MatchPhase.Over && t < 60 * 300) {
      sim.step(emptyFrame(), 1 / 60);
      t++;
    }
    expect(m.phase).toBe(MatchPhase.Over);
    const top = Math.max(...sim.fighters.map((f) => f.frags));
    expect(top).toBeGreaterThanOrEqual(3);
    expect(m.winner).toBe(m.standings(sim.combat!)[0]);
    const frozen = sim.fighters.map((f) => [f.s.x, f.s.y, f.s.z, f.frags]);
    run(sim, 2);
    expect(sim.fighters.map((f) => [f.s.x, f.s.y, f.s.z, f.frags])).toEqual(frozen);
  }, 60_000);

  it('warm-up holds everyone still, then goes live', () => {
    const sim = makeSim('PEBBLE-TITAN-HAWK-18', 'frenzy', { count: 3, match: { warmup: 1 } });
    const m = sim.matchState!;
    const start = sim.fighters.map((f) => [f.s.x, f.s.z]);
    run(sim, 0.9);
    expect(m.phase).toBe(MatchPhase.Warmup);
    expect(sim.fighters.map((f) => [f.s.x, f.s.z])).toEqual(start);
    run(sim, 3);
    expect(m.phase).toBe(MatchPhase.Live);
    expect(sim.fighters.some((f, i) => Math.hypot(f.s.x - start[i]![0]!, f.s.z - start[i]![1]!) > 1)).toBe(true);
  });

  it('ends on the time limit', () => {
    const sim = makeSim('PEBBLE-TITAN-HAWK-18', 'duel', { match: { duel: { fragLimit: 0, timeLimit: 5 } } });
    run(sim, 5.2);
    expect(sim.matchState!.phase).toBe(MatchPhase.Over);
    expect(sim.matchState!.remaining).toBe(0);
  });

  it('Duel seats one bot; Team Frenzy splits teams and keeps team scores', () => {
    const duel = makeSim('PEBBLE-TITAN-HAWK-18', 'duel', { noPlayer: false });
    expect(duel.brains.length).toBe(1);
    expect(duel.fighters.length).toBe(2);

    const team = makeSim('NEON-FERRY-ORBIT-77', 'team', { match: { team: { fragLimit: 0, timeLimit: 0 } }, noPlayer: false });
    const teams = team.fighters.map((f) => f.team);
    expect(teams.filter((t) => t === 0).length).toBe(teams.filter((t) => t === 1).length);
    let expected = [0, 0];
    run(team, 90, (s) => {
      const c = s.combat!;
      for (let i = 0; i < c.eventCount; i++) {
        const e = c.events[i]!;
        if (e.type !== E.Frag) continue;
        const v = c.fighters[e.b]!;
        const k = e.a >= 0 ? c.fighters[e.a]! : null;
        if (k && k !== v) expected[k.team]! += k.team !== v.team ? 1 : -1;
        else expected[v.team]! -= 1;
      }
    });
    expected = expected.map((x) => x);
    expect([...team.matchState!.teamScores]).toEqual(expected);
    expect(team.matchState!.teamScores[0]! + team.matchState!.teamScores[1]!).toBeGreaterThan(0);
  }, 60_000);

  it('a full Hype meter starts a spectacle that ends and restores the arena', () => {
    const sim = makeSim('PEBBLE-TITAN-HAWK-18', 'frenzy', { count: 3, match: { hype: { ...matchTunables.hype, spectacleTime: 2, decay: 0 } } });
    const m = sim.matchState!;
    const seen = new Set<number>();
    for (let round = 0; round < 6; round++) {
      m.hypeCooldown = 0;
      m.addHype(100);
      run(sim, 0.1);
      expect(m.spectacle).toBeGreaterThanOrEqual(0);
      seen.add(m.spectacle);
      if (m.spectacle === SpectacleId.LowGravity) expect(sim.controller.gravityScale).toBeLessThan(1);
      if (m.spectacle === SpectacleId.SupplyDrop) expect(sim.combat!.items.filter((i) => i.temp && i.respawnT <= 0).length).toBeGreaterThan(0);
      run(sim, 2.1);
      expect(m.spectacle).toBe(-1);
      expect(sim.controller.gravityScale).toBe(1);
      expect(sim.combat!.items.filter((i) => i.temp && i.respawnT <= 0 && i.code !== ItemCode.Crate && i.code !== ItemCode.Super).length).toBe(0);
    }
    // The temporary item list does not grow without bound: two drop slots reused, plus
    // the two Chaos Crates and one Last Light slot.
    expect(sim.combat!.items.filter((i) => i.temp).length).toBeLessThanOrEqual(5);
    expect(seen.size).toBeGreaterThan(0);
  });

  it('frags fill the Hype meter', () => {
    const sim = makeSim('NEON-FERRY-ORBIT-77', 'frenzy', { count: 9, tier: 7, match: { frenzy: { fragLimit: 0, timeLimit: 0 }, hype: { ...matchTunables.hype, decay: 0 } } });
    let peak = 0;
    let spectacles = 0;
    run(sim, 60, (s) => {
      peak = Math.max(peak, s.matchState!.hype);
      const c = s.combat!;
      for (let i = 0; i < c.eventCount; i++) if (c.events[i]!.type === E.Spectacle && c.events[i]!.flags & 1) spectacles++;
    });
    expect(peak > 10 || spectacles > 0).toBe(true);
  }, 60_000);
});

describe('roster', () => {
  it('is deterministic per seed and uses the eight personalities first', () => {
    const a = roster('PEBBLE-TITAN-HAWK-18', 11, 4, false, false);
    const b = roster('PEBBLE-TITAN-HAWK-18', 11, 4, false, false);
    expect(a).toEqual(b);
    expect(new Set(a.slice(0, 8).map((s) => s.personality)).size).toBe(8);
    expect(new Set(a.map((s) => s.name ?? PERSONALITIES[s.personality]!.name)).size).toBe(11);
    const mixed = roster('PEBBLE-TITAN-HAWK-18', 7, 4, true, false);
    expect(new Set(mixed.map((s) => s.tier)).size).toBeGreaterThan(1);
  });

  it('auto bot count fills the map, duel seats one, explicit counts win', () => {
    expect(botCount({ bots: { ...botTunables, count: -1 }, mode: 'frenzy', players: 8 })).toBe(7);
    expect(botCount({ bots: { ...botTunables, count: -1 }, mode: 'duel', players: 2 })).toBe(1);
    expect(botCount({ bots: { ...botTunables, count: 11 }, mode: 'frenzy', players: 8 })).toBe(11);
  });

  it('every personality has an original name, a role and taunts', () => {
    expect(PERSONALITIES.length).toBe(8);
    for (const p of PERSONALITIES) {
      expect(p.name.length).toBeGreaterThan(2);
      expect(p.role.length).toBeGreaterThan(2);
      expect(p.taunts.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('a bot match replays identically from the same seed', () => {
    const go = (): number[] => {
      const sim = makeSim('NEON-FERRY-ORBIT-77', 'frenzy', { count: 5, match: { frenzy: { fragLimit: 0, timeLimit: 0 } } });
      run(sim, 20);
      return sim.fighters.flatMap((f) => [f.s.x, f.s.y, f.s.z, f.frags, f.deaths]);
    };
    expect(go()).toEqual(go());
  }, 30_000);
});

describe('performance', () => {
  it('11 bots fit the sim budget', () => {
    const sim = makeSim('NEON-FERRY-ORBIT-77', 'frenzy', { count: 11, match: { frenzy: { fragLimit: 0, timeLimit: 0 } } });
    run(sim, 5); // warm up the JIT and the path cache
    const n = 60 * 20;
    const t0 = performance.now();
    run(sim, n / 60);
    const ms = (performance.now() - t0) / n;
    // A 60 Hz frame is 16.7 ms; the sim (12 fighters) must stay well inside it. The
    // measured figure is about 0.6 ms on the dev container; the bound allows slow CI.
    expect(ms).toBeLessThan(4);
  }, 60_000);
});
