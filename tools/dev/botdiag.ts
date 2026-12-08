/** Dev: per-bot goal histogram and nav-edge usage on one map. */
import { generateMap } from '../../src/world/gen/generate';
import { GameSim } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables } from '../../src/game/combat/config';
import { botTunables, GOAL_NAMES } from '../../src/ai/bot';
import { matchTunables } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { NavEdgeKind } from '../../src/world/gen/types';

const seed = process.argv[2] ?? 'PEBBLE-TITAN-HAWK-18';
const secs = Number(process.argv[3] ?? 60);
const mode = (process.env.MODE ?? 'frenzy') as 'frenzy';
const m = generateMap(seed, { mode });
const nav = navFromData(m);
const kinds = [0, 0, 0, 0, 0, 0];
for (let e = 0; e < nav.cost.length; e++) kinds[nav.edges[e * 3 + 2]!]!++;
console.log('edges walk/climb/drop/pad/gap/tele', kinds.join('/'), 'pads', m.level.pads.length, 'items', m.items.length, 'players', m.blueprint.players);
const goals = [...m.items.map((i) => i.node), ...m.spawns.map((s) => s.node)];
const free = { fragLimit: 0, timeLimit: 0 };
const sim = new GameSim(structuredClone(m.level), movementTunables, config.flyer, {
  spawns: m.spawns, items: m.items, team: mode === ('team' as string), combatTunables, bots: { ...botTunables, count: Number(process.env.BOTS ?? -1), tier: Number(process.env.TIER ?? 4) },
  match: { ...matchTunables, frenzy: free, duel: free, team: free }, mode, players: m.blueprint.players, nav, goals, seed, noPlayer: true,
});
const hist = sim.brains.map(() => new Array(7).fill(0));
const f = emptyFrame();
for (let i = 0; i < secs * 60; i++) {
  sim.step(f, 1 / 60);
  sim.brains.forEach((b, k) => hist[k]![b.goal]++);
}
sim.brains.forEach((b, k) => {
  const h = hist[k]!.map((v: number, g: number) => (v ? `${GOAL_NAMES[g]} ${(v / (secs * 60) * 100).toFixed(0)}%` : '')).filter(Boolean).join(', ');
  console.log(b.f.name.padEnd(22), `acc ${(b.stats.hits / Math.max(1, b.stats.shots) * 100).toFixed(0)}% frags ${b.f.frags} deaths ${b.f.deaths} owned ${b.f.owned.toString(2)} |`, h, '|', JSON.stringify(b.stats));
});
console.log('nav queries', sim.botNav?.queries, 'hits', sim.botNav?.cacheHits, 'gap edge kind', NavEdgeKind.Gap);
