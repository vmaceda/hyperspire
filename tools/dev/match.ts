/** Dev: run a headless match on a generated map (idle player + bots) and print the scores. */
import { generateMap } from '../../src/world/gen/generate';
import { GameSim } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables } from '../../src/game/combat/config';
import { botTunables } from '../../src/ai/bot';
import { matchTunables } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { CombatEventType } from '../../src/game/combat/types';

const seed = process.argv[2] ?? 'PEBBLE-TITAN-HAWK-18';
const secs = Number(process.argv[3] ?? 60);
const mode = (process.env.MODE ?? 'frenzy') as 'frenzy';
const m = generateMap(seed, { mode });
const nav = navFromData(m);
const goals = [...m.items.map((i) => i.node), ...m.spawns.map((s) => s.node)];
const sim = new GameSim(structuredClone(m.level), movementTunables, config.flyer, {
  spawns: m.spawns, items: m.items, team: mode === ('team' as string), combatTunables, bots: { ...botTunables, count: Number(process.env.BOTS ?? -1), tier: Number(process.env.TIER ?? 4) }, match: { ...matchTunables, frenzy: { fragLimit: 0, timeLimit: 0 }, team: { fragLimit: 0, timeLimit: 0 }, duel: { fragLimit: 0, timeLimit: 0 } }, mode, players: m.blueprint.players, nav, goals, seed, noPlayer: process.env.NOPLAYER === '1',
});
const f = emptyFrame();
const counts = new Map<number, number>();
const t0 = performance.now();
let pickups = 0;
for (let i = 0; i < secs * 60; i++) {
  sim.step(f, 1 / 60);
  const c = sim.combat!;
  for (let k = 0; k < c.eventCount; k++) {
    const e = c.events[k]!;
    counts.set(e.type, (counts.get(e.type) ?? 0) + 1);
    if (e.type === CombatEventType.Frag) console.log(`y=${e.y.toFixed(1)} killY=${sim.level.killY} ${(i / 60).toFixed(1)}s ${e.a >= 0 ? c.fighters[e.a]!.name : 'world'} fragged ${c.fighters[e.b]!.name} w${e.weapon} flags=${e.flags}`);
    if (e.type === CombatEventType.Pickup) pickups++;
  }
}
const ms = performance.now() - t0;
console.log('events', Object.fromEntries([...counts].map(([k, v]) => [Object.entries(CombatEventType).find(([, x]) => x === k)![0], v])));
for (const fi of sim.fighters) {
  const b = sim.brains.find((x) => x.f === fi);
  console.log(fi.name.padEnd(22), 'frags', fi.frags, 'deaths', fi.deaths, 'weapon', fi.weapon, b ? `tier ${b.tier} ${JSON.stringify(b.stats)}` : '');
}
console.log('nav queries', sim.botNav?.queries, 'cache hits', sim.botNav?.cacheHits, 'hype', sim.matchState?.hype.toFixed(1));
console.log(`sim ${(ms / (secs * 60)).toFixed(3)} ms/tick, pickups ${pickups}`);
