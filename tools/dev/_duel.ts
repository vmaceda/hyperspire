import { generateMap } from '../../src/world/gen/generate';
import { GameSim } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables } from '../../src/game/combat/config';
import { botTunables } from '../../src/ai/bot';
import { matchTunables } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { seedFromIndex } from '../bot-bench';
import { CombatEventType as E } from '../../src/game/combat/types';
const tally = new Map<string, number>();
for (let i = 0; i < 20; i++) {
  const seed = seedFromIndex(i);
  const m = generateMap(seed, { mode: 'duel' });
  const sim = new GameSim(structuredClone(m.level), structuredClone(movementTunables), config.flyer, {
    spawns: m.spawns, items: m.items, team: false, combatTunables: structuredClone(combatTunables), bots: { ...botTunables, taunts: false },
    match: { ...structuredClone(matchTunables), warmup: 0, duel: { fragLimit: 0, timeLimit: 120 } }, mode: 'duel', players: 2, nav: navFromData(m),
    goals: [...m.items.map((x) => x.node), ...m.spawns.map((x) => x.node)], seed, noPlayer: true, seats: [{ tier: 4, personality: i % 7, name: 'A' }, { tier: 1, personality: i % 7, name: 'B' }],
  });
  const f = emptyFrame();
  const weapons = m.items.filter((x) => x.kind === 'weapon').map((x) => x.slot).join(',');
  for (let t = 0; t < 120 * 60; t++) {
    sim.step(f, 1 / 60);
    const c = sim.combat!;
    for (let k = 0; k < c.eventCount; k++) {
      const e = c.events[k]!;
      if (e.type !== E.Frag) continue;
      const key = `${e.a >= 0 ? c.fighters[e.a]!.name : 'world'}>${c.fighters[e.b]!.name} w${e.weapon} f${e.flags & 80}`;
      tally.set(key, (tally.get(key) ?? 0) + 1);
    }
  }
  console.log(seed, weapons, sim.fighters.map((x) => `${x.name}:${x.frags}`).join(' '));
}
console.log([...tally].sort((a, b) => b[1] - a[1]));
