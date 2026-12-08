/**
 * Live Remix: planned states are safe on the nav graph, the elements move, push and
 * carry bodies, and a long bot match across many remixes never strands anyone.
 */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { generateMap } from '../../src/world/gen/generate';
import { GameSim } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables } from '../../src/game/combat/config';
import { botTunables } from '../../src/ai/bot';
import { BotNav } from '../../src/ai/botNav';
import { matchTunables } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { CombatEventType as E } from '../../src/game/combat/types';
import { RemixKind } from '../../src/world/level';
import type { ModeId } from '../../src/world/gen/types';

const SEEDS: [string, ModeId][] = [
  ['REMIX-TEST-SEED-3', 'frenzy'],
  ['REMIX-TEST-SEED-5', 'team'],
  ['REMIX-TEST-SEED-1', 'duel'],
];

function sim(seed: string, mode: ModeId, bots = 5): GameSim {
  const m = generateMap(seed, { mode });
  return new GameSim(structuredClone(m.level), movementTunables, config.flyer, {
    spawns: m.spawns,
    items: m.items,
    team: mode === 'team',
    combatTunables,
    bots: { ...botTunables, taunts: false, count: bots },
    match: { ...structuredClone(matchTunables), warmup: 0 },
    mode: mode as 'frenzy',
    players: bots + 1,
    nav: navFromData(m),
    goals: [...m.items.map((x) => x.node), ...m.spawns.map((x) => x.node)],
    seed,
    noPlayer: true,
    remixTunables: { every: 8, warn: 3, moveTime: 1.2 },
  });
}

describe('Live Remix planning', () => {
  it.each(SEEDS)('%s (%s): every state and transition keeps every spawn-item route', (seed, mode) => {
    const m = generateMap(seed, { mode });
    const plan = m.level.remix!;
    expect(plan).toBeTruthy();
    expect(plan.states[0]).toBe(0);
    expect(plan.states.length).toBeGreaterThanOrEqual(3);
    // Consecutive states differ (a remix always changes something).
    for (let s = 1; s < plan.states.length; s++) expect(plan.states[s]).not.toBe(plan.states[s - 1]);
    const nav = new BotNav(navFromData(m), []);
    const E2 = m.nav.edges.length / 3;
    const masks = plan.states.flatMap((s, i) => [s, s | plan.states[(i + 1) % plan.states.length]!]);
    for (const mask of masks) {
      const blocked = new Uint8Array(E2);
      plan.elements.forEach((el, i) => {
        if (mask & (1 << i)) for (const e of el.edges) blocked[e] = 1;
      });
      nav.setBlocked(blocked);
      for (const sp of m.spawns) {
        for (const it of m.items) {
          expect(nav.path(sp.node, it.node).nodes.length, `state ${mask.toString(2)}: spawn ${sp.node} -> item ${it.node}`).toBeGreaterThan(0);
          expect(nav.path(it.node, sp.node).nodes.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('plans gates, risers and bridges across a batch, never in the Gauntlet', () => {
    const kinds = [0, 0, 0];
    for (let i = 0; i < 12; i++) {
      const m = generateMap(`REMIX-TEST-SEED-${i}`, { mode: (['frenzy', 'duel', 'team'] as const)[i % 3] });
      for (const el of m.level.remix?.elements ?? []) kinds[el.kind]!++;
    }
    expect(kinds[RemixKind.Gate]).toBeGreaterThan(0);
    expect(kinds[RemixKind.Riser]).toBeGreaterThan(0);
    expect(kinds[RemixKind.Bridge]).toBeGreaterThan(0);
    expect(generateMap('REMIX-TEST-SEED-0', { mode: 'gauntlet' }).level.remix).toBeUndefined();
  });
});

describe('Live Remix at runtime', () => {
  it('warns, then remixes on schedule, and moves the elements', () => {
    const s = sim('REMIX-TEST-SEED-3', 'frenzy', 2);
    const rx = s.remix!;
    const seen: number[][] = [];
    const f = emptyFrame();
    for (let i = 0; i < 60 * 10; i++) {
      s.step(f, 1 / 60);
      const c = s.combat!;
      for (let k = 0; k < c.eventCount; k++) if (c.events[k]!.type === E.Remix) seen.push([i, c.events[k]!.value]);
    }
    expect(seen.map((x) => x[1])).toEqual([0, 1]);
    expect(seen[1]![0]! - seen[0]![0]!).toBe(3 * 60);
    const mask = rx.mask;
    for (let i = 0; i < rx.ext.length; i++) expect(rx.ext[i]).toBe(mask & (1 << i) ? 1 : 0);
    for (let i = 0; i < rx.movers.length; i++) expect(rx.movers[i]!.active).toBe(!!(mask & (1 << i)));
  });

  it('a riser carries a fighter up; a closing gate pushes one out of its slot', () => {
    // Find a map with both a riser and a gate.
    let seed = '';
    for (let i = 0; i < 30 && !seed; i++) {
      const m = generateMap(`REMIX-TEST-SEED-${i}`, { mode: 'frenzy' });
      const k = m.level.remix?.elements.map((e) => e.kind) ?? [];
      if (k.includes(RemixKind.Riser) && k.includes(RemixKind.Gate)) seed = `REMIX-TEST-SEED-${i}`;
    }
    expect(seed).not.toBe('');
    const s = sim(seed, 'frenzy', 2);
    const rx = s.remix!;
    const els = rx.plan.elements;
    const riser = els.findIndex((e) => e.kind === RemixKind.Riser);
    const gate = els.findIndex((e) => e.kind === RemixKind.Gate);
    // Force both active in a custom state and put a fighter on each.
    rx.plan.states.push((1 << riser) | (1 << gate));
    rx.state = rx.plan.states.length - 2;
    const [a, b] = s.fighters;
    const R = els[riser]!;
    const G = els[gate]!;
    const floor = R.max[1] - R.travel;
    Object.assign(a!.s, { x: (R.min[0] + R.max[0]) / 2, y: floor, z: (R.min[2] + R.max[2]) / 2, vx: 0, vy: 0, vz: 0, grounded: true });
    const gy = G.max[1] - G.travel + 0.2;
    Object.assign(b!.s, { x: (G.min[0] + G.max[0]) / 2, y: gy, z: (G.min[2] + G.max[2]) / 2, vx: 0, vy: 0, vz: 0, grounded: true });
    for (const brain of s.brains) brain.f.protectT = 99;
    rx.next();
    const f = emptyFrame();
    // Hold the bots still: step only the remix and the controller.
    for (let i = 0; i < 90; i++) {
      rx.step(1 / 60);
      for (const x of [a!, b!]) s.controller.step(x.s, f, 1 / 60);
    }
    expect(a!.s.y).toBeCloseTo(floor + R.travel, 1);
    const inGate = b!.s.x > G.min[0] - 0.3 && b!.s.x < G.max[0] + 0.3 && b!.s.z > G.min[2] - 0.3 && b!.s.z < G.max[2] + 0.3;
    expect(inGate).toBe(false);
    // The closed gate blocks a shot through it.
    const cx = (G.min[0] + G.max[0]) / 2;
    const cz = (G.min[2] + G.max[2]) / 2;
    const thinX = G.max[0] - G.min[0] < G.max[2] - G.min[2];
    const hit = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, distance: 0 };
    const ox = thinX ? cx - 3 : cx;
    const oz = thinX ? cz : cz - 3;
    expect(s.world.raycast(ox, gy + 1.2, oz, thinX ? 1 : 0, 0, thinX ? 0 : 1, 10, hit)).toBe(true);
    expect(hit.distance).toBeLessThan(3);
  });

  it.each(SEEDS)('%s (%s): a bot match across many remixes strands nobody and keeps fighting', (seed, mode) => {
    const s = sim(seed, mode, 5);
    const rx = s.remix!;
    const nav = s.botNav!;
    const p = new THREE.Vector3();
    const f = emptyFrame();
    let frags = 0;
    let stuckChecks = 0;
    const lastMoved = new Map<number, { x: number; z: number; t: number }>();
    for (let i = 0; i < 60 * 70; i++) {
      s.step(f, 1 / 60);
      const c = s.combat!;
      for (let k = 0; k < c.eventCount; k++) if (c.events[k]!.type === E.Frag) frags++;
      if (i % 30 !== 0) continue;
      for (const x of c.fighters) {
        if (!x.alive) continue;
        // Never inside a mover.
        p.set(x.s.x, x.s.y, x.s.z);
        for (const m of rx.movers) {
          if (!m.active) continue;
          const inside = x.s.x > m.min[0] + 0.05 && x.s.x < m.max[0] - 0.05 && x.s.z > m.min[2] + 0.05 && x.s.z < m.max[2] - 0.05 && x.s.y + 0.5 > m.min[1] && x.s.y + 0.5 < m.max[1];
          expect(inside, `${x.name} inside a mover at t=${(i / 60).toFixed(1)}`).toBe(false);
        }
        // Not stranded: from where they stand there is a route back to a spawn.
        const v = x.s.grounded ? nav.index.nearest(x.s.x, x.s.y, x.s.z) : -1;
        if (v >= 0) {
          stuckChecks++;
          const sp = s.match!.spawns[0]!.node;
          if (!(nav.path(v, sp).nodes.length > 0 || v === sp)) {
            // Only a failure if the remix caused it (the base graph had a way out).
            nav.setBlocked(null);
            const base = nav.path(v, sp).nodes.length > 0;
            nav.setBlocked(rx.blocked);
            expect(base, `${x.name} stranded by the remix at node ${v}, t=${(i / 60).toFixed(1)}, state ${rx.state}`).toBe(false);
          }
        }
        const lm = lastMoved.get(x.id);
        if (!lm || Math.hypot(lm.x - x.s.x, lm.z - x.s.z) > 1) lastMoved.set(x.id, { x: x.s.x, z: x.s.z, t: i / 60 });
      }
    }
    expect(rx.count).toBeGreaterThanOrEqual(7);
    expect(stuckChecks).toBeGreaterThan(0);
    expect(frags).toBeGreaterThan(0);
    // Every bot moved in the last 20 seconds.
    for (const [, lm] of lastMoved) expect(70 - lm.t).toBeLessThan(20);
  }, 120_000);
});
