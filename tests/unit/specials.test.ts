/**
 * Phase 5 match specials: the Last Light drop schedule, Chaos Crates, and bots using
 * both (a bot flies the warhead into an enemy).
 */
import { describe, expect, it } from 'vitest';
import { generateMap } from '../../src/world/gen/generate';
import { GameSim } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables, WeaponId } from '../../src/game/combat/config';
import { botTunables } from '../../src/ai/bot';
import { matchTunables, MatchPhase } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { CombatEventType as E, ItemCode } from '../../src/game/combat/types';

const SEED = 'PEBBLE-TITAN-HAWK-18';

function sim(players = 4, timer = 240): GameSim {
  const m = generateMap(SEED, { mode: 'frenzy' });
  const ct = structuredClone(combatTunables);
  ct.lastLight.timer = timer;
  return new GameSim(structuredClone(m.level), structuredClone(movementTunables), config.flyer, {
    spawns: m.spawns,
    items: m.items,
    team: false,
    combatTunables: ct,
    bots: { ...botTunables, taunts: false, tier: 6 },
    match: { ...structuredClone(matchTunables), warmup: 0 },
    mode: 'frenzy',
    players,
    nav: navFromData(m),
    goals: [...m.items.map((x) => x.node), ...m.spawns.map((x) => x.node)],
    seed: SEED,
    noPlayer: true,
  });
}

function run(s: GameSim, seconds: number, each?: (s: GameSim) => void): void {
  const f = emptyFrame();
  for (let i = 0; i < seconds * 60; i++) {
    s.step(f, 1 / 60);
    each?.(s);
  }
}

describe('match specials', () => {
  it('two Chaos Crates appear when the match goes live and come back after being taken', () => {
    const s = sim(2);
    run(s, 0.1);
    expect(s.matchState!.phase).toBe(MatchPhase.Live);
    const c = s.combat!;
    const crates = c.items.filter((it) => it.code === ItemCode.Crate);
    expect(crates).toHaveLength(2);
    const i = c.items.indexOf(crates[0]!);
    expect(c.takeItem(c.fighters[0]!, i)).toBe(true);
    expect(c.fighters[0]!.modT).toBeGreaterThan(0);
    expect(crates[0]!.respawnT).toBeCloseTo(c.t.overclock.respawn);
    run(s, c.t.overclock.respawn + 0.1);
    expect(crates[0]!.respawnT).toBe(0);
  });

  it('the Last Light drops on its timer, is announced, and never doubles up', () => {
    const s = sim(2, 5);
    let drops = 0;
    run(s, 12, (x) => {
      const c = x.combat!;
      for (let k = 0; k < c.eventCount; k++) if (c.events[k]!.type === E.Super && c.events[k]!.value === 0) drops++;
    });
    const c = s.combat!;
    const live = c.items.filter((it) => it.code === ItemCode.Super && it.respawnT === 0).length;
    const held = c.fighters.filter((f) => f.owned & (1 << WeaponId.LastLight) || f.warhead >= 0).length;
    expect(drops).toBeGreaterThanOrEqual(1);
    expect(live + held).toBeLessThanOrEqual(1);
  });

  it('a Spectacle drops a Last Light at once', () => {
    const s = sim(2);
    run(s, 0.1);
    s.matchState!.addHype(100);
    let dropped = false;
    run(s, 0.2, (x) => {
      const c = x.combat!;
      for (let k = 0; k < c.eventCount; k++) if (c.events[k]!.type === E.Super && c.events[k]!.value === 0) dropped = true;
    });
    expect(dropped).toBe(true);
  });

  it('bots go for the Last Light, launch it and fly it into an enemy', () => {
    const s = sim(4, 3);
    let launched = 0;
    let boom = 0;
    let fragged = 0;
    run(s, 150, (x) => {
      const c = x.combat!;
      for (let k = 0; k < c.eventCount; k++) {
        const e = c.events[k]!;
        if (e.type === E.Super && e.value === 2) launched++;
        if (e.type === E.Super && e.value === 4) boom++;
        if (e.type === E.Frag && e.weapon === WeaponId.LastLight && e.a !== e.b) fragged++;
      }
    });
    expect(launched).toBeGreaterThan(0);
    expect(boom).toBeGreaterThan(0);
    expect(fragged).toBeGreaterThan(0);
  }, 60_000);
});
