/** Dev: put a bot at the start of every gap and pad edge of a map and check it lands. */
import { generateMap } from '../../src/world/gen/generate';
import { GameSim } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables } from '../../src/game/combat/config';
import { botTunables } from '../../src/ai/bot';
import { matchTunables } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { NavEdgeKind } from '../../src/world/gen/types';

export function edgeRuns(seed: string, kind: number, mode: 'frenzy' | 'duel' | 'team' = 'frenzy', limit = 40): { ok: number; total: number; fails: string[] } {
  const m = generateMap(seed, { mode });
  const nav = navFromData(m);
  const goals = [...m.items.map((i) => i.node), ...m.spawns.map((s) => s.node)];
  let ok = 0;
  let total = 0;
  const fails: string[] = [];
  for (let e = 0; e < nav.cost.length && total < limit; e++) {
    if (nav.edges[e * 3 + 2] !== kind) continue;
    const a = nav.edges[e * 3]!;
    const b = nav.edges[e * 3 + 1]!;
    total++;
    const sim = new GameSim(structuredClone(m.level), movementTunables, config.flyer, {
      spawns: m.spawns, items: [], team: false, combatTunables, bots: { ...botTunables, shootBack: false },
      match: { ...matchTunables, warmup: 0 }, mode, players: 1, nav, goals, seed, noPlayer: true, seats: [{ tier: 4, personality: 5 }],
    });
    const bot = sim.brains[0]!;
    if (kind === NavEdgeKind.Gap && sim.botNav!.gapPlan.get(a * 1048576 + b) === -1) { total--; continue; }
    const f = bot.f;
    Object.assign(f.s, { x: nav.x(a), y: nav.y(a) + 0.02, z: nav.z(a), vx: 0, vy: 0, vz: 0 });
    f.protectT = 99;
    const fr = emptyFrame();
    sim.step(fr, 1 / 60);
    // Force a one-edge path a -> b.
    (bot as unknown as { path: { nodes: number[]; kinds: number[] }; pi: number }).path = { nodes: [a, b], kinds: [0, kind] };
    (bot as unknown as { pi: number }).pi = 1;
    bot.goal = 6;
    (bot as unknown as { goalScore: number }).goalScore = 99;
    let landed = false;
    for (let t = 0; t < 60 * 8; t++) {
      sim.step(fr, 1 / 60);
      if (process.env.TRACE && t % 6 === 0 && kind === NavEdgeKind.Pad) console.log('   t', t, f.s.x.toFixed(2), f.s.y.toFixed(2), f.s.z.toFixed(2), 'v', f.s.vx.toFixed(1), f.s.vy.toFixed(1), f.s.vz.toFixed(1), 'g', f.s.grounded, (bot as any).edgeMode, f.s.events);
      if (!f.alive) break;
      if (bot.idle) {
        landed = Math.hypot(f.s.x - nav.x(b), f.s.z - nav.z(b)) < 3 && Math.abs(f.s.y - nav.y(b)) < 1.2;
        break;
      }
    }
    if (landed) ok++;
    else fails.push(`e${e} ${nav.x(a).toFixed(1)},${nav.y(a).toFixed(1)},${nav.z(a).toFixed(1)} -> ${nav.x(b).toFixed(1)},${nav.y(b).toFixed(1)},${nav.z(b).toFixed(1)} now ${f.s.x.toFixed(1)},${f.s.y.toFixed(1)},${f.s.z.toFixed(1)} alive ${f.alive}`);
  }
  return { ok, total, fails };
}

if (process.argv[1]?.endsWith('gaps.ts')) {
  for (const seed of (process.argv[2] ?? 'PEBBLE-TITAN-HAWK-18,NEON-FERRY-ORBIT-77').split(',')) {
    for (const [k, name] of [[NavEdgeKind.Gap, 'gap'], [NavEdgeKind.Pad, 'pad']] as const) {
      const r = edgeRuns(seed, k);
      console.log(seed, name, `${r.ok}/${r.total}`);
      for (const f of r.fails.slice(0, 6)) console.log('  ', f);
    }
  }
}
