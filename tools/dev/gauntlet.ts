/**
 * Gauntlet Run bench: a runner bot plays generated courses headless and reports the
 * run length, segments, kills and deaths.
 *   pnpm exec tsx tools/dev/gauntlet.ts [seed ...] [--tier 6] [--max 1200]
 *   pnpm exec tsx tools/dev/gauntlet.ts --daily 20      (Daily Seed run-length bench)
 */
import { generateMap } from '../../src/world/gen/generate';
import { GameSim } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables } from '../../src/game/combat/config';
import { botTunables } from '../../src/ai/bot';
import { matchTunables } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { dailySeed } from '../../src/core/seed';

export interface RunResult {
  seed: string;
  time: number;
  done: boolean;
  segments: number;
  reached: number;
  kills: number;
  deaths: number;
  score: number;
  par: number;
}

export function gauntletSim(seed: string, tier = 6): GameSim {
  const m = generateMap(seed, { mode: 'gauntlet' });
  return new GameSim(structuredClone(m.level), movementTunables, config.flyer, {
    spawns: m.spawns,
    items: m.items,
    team: false,
    combatTunables,
    bots: { ...botTunables, taunts: false, tier },
    match: { ...structuredClone(matchTunables), warmup: 0 },
    mode: 'gauntlet',
    players: 1,
    nav: navFromData(m),
    goals: [...m.items.map((x) => x.node), ...m.spawns.map((x) => x.node)],
    seed,
    noPlayer: true,
    gauntlet: { spaces: m.spaces, connectors: m.connectors, nodeSpace: m.nav.nodeSpace },
  });
}

export function runGauntlet(seed: string, tier = 6, maxSeconds = 1200, log = false): RunResult {
  const s = gauntletSim(seed, tier);
  const run = s.gauntlet!;
  const f = emptyFrame();
  let last = -1;
  for (let i = 0; i < maxSeconds * 60 && !run.done; i++) {
    s.step(f, 1 / 60);
    if (log && run.current !== last) {
      last = run.current;
      console.log(`  t=${run.time.toFixed(0)}s segment ${run.current}/${run.segmentCount - 1} (${run.segments[run.current]!.space.type}) kills ${run.kills} deaths ${run.deaths}`);
    }
    if (log && i % (60 * 60) === 0 && i > 0) {
      const h = run.hero.s;
      console.log(`    t=${run.time.toFixed(0)} hero ${h.x.toFixed(0)},${h.y.toFixed(0)},${h.z.toFixed(0)} alive=${run.alive} wave ${run.segments[run.current]!.wave}/${run.segments[run.current]!.waves} unlocked ${run.unlocked}`);
      for (const e of run.enemies)
        if (e.alive && e !== run.boss)
          console.log(`      ${e.name} ${e.s.x.toFixed(0)},${e.s.y.toFixed(0)},${e.s.z.toFixed(0)} hp ${e.s.health.toFixed(0)} los ${s.world.lineOfSight(h.x, h.y + 1.5, h.z, e.s.x, e.s.y + 1, e.s.z, s.combat!.hit)}`);
    }
  }
  return { seed, time: run.time, done: run.done, segments: run.segmentCount, reached: run.current, kills: run.kills, deaths: run.deaths, score: run.score, par: run.par };
}

if (process.argv[1]?.endsWith('gauntlet.ts')) {
  const args = process.argv.slice(2);
  const opt = (k: string, d: number): number => {
    const i = args.indexOf(`--${k}`);
    return i >= 0 ? Number(args[i + 1]) : d;
  };
  const seeds = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
  const daily = opt('daily', 0);
  if (daily > 0) {
    // Daily Seed bench: N consecutive days from 2026-12-01 (UTC), one line each, then a summary.
    const times: number[] = [];
    for (let d = 0; d < daily; d++) {
      const seed = dailySeed(new Date(Date.UTC(2026, 11, 1 + d)));
      const r = runGauntlet(seed, opt('tier', 6), opt('max', 1500));
      if (r.done) times.push(r.time / 60);
      console.log(`${seed.padEnd(26)} ${r.done ? 'cleared' : 'STALLED'} ${(r.time / 60).toFixed(1)} min  rooms ${r.segments}  deaths ${r.deaths}  par ${(r.par / 60).toFixed(1)}`);
    }
    times.sort((a, b) => a - b);
    const med = times.length ? times[times.length >> 1]! : NaN;
    console.log(`cleared ${times.length}/${daily}  median ${med.toFixed(1)} min  in 8-12 min: ${times.filter((t) => t >= 8 && t <= 12).length}  range ${times[0]?.toFixed(1)}-${times[times.length - 1]?.toFixed(1)}`);
  } else {
    for (const seed of seeds.length ? seeds : ['DAILY-TEST-1']) {
      const t0 = performance.now();
      const r = runGauntlet(seed, opt('tier', 6), opt('max', 1200), true);
      console.log(JSON.stringify(r), `${((performance.now() - t0) / 1000).toFixed(1)}s wall`);
    }
  }
}
