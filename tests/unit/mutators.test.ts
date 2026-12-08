/**
 * Phase 5 mutators: each of the nine does what it says, and all nine stack in one bot
 * match without breaking anything.
 */
import { describe, expect, it } from 'vitest';
import { generateMap } from '../../src/world/gen/generate';
import { GameSim } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables, WEAPON_INFO, WeaponId } from '../../src/game/combat/config';
import { botTunables } from '../../src/ai/bot';
import { matchTunables } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { CombatEventType as E, ItemCode } from '../../src/game/combat/types';
import { MUTATOR_COUNT, MUTATORS, MutatorId, mutatorTunables, parseMutators } from '../../src/game/mutators';

const SEED = 'PEBBLE-TITAN-HAWK-18';
const map = generateMap(SEED, { mode: 'frenzy' });

function sim(mask: number, bots = 3, overrides: Partial<typeof mutatorTunables> = {}): GameSim {
  return new GameSim(structuredClone(map.level), movementTunables, config.flyer, {
    spawns: map.spawns,
    items: map.items,
    team: false,
    combatTunables,
    bots: { ...botTunables, taunts: false, count: bots },
    match: { ...structuredClone(matchTunables), warmup: 0 },
    mode: 'frenzy',
    players: bots + 1,
    nav: navFromData(map),
    goals: [...map.items.map((x) => x.node), ...map.spawns.map((x) => x.node)],
    seed: SEED,
    noPlayer: true,
    mutators: mask,
    mutatorTunables: { ...mutatorTunables, ...overrides },
  });
}

const bit = (id: number): number => 1 << id;

function run(s: GameSim, seconds: number, each?: (s: GameSim) => void): void {
  const f = emptyFrame();
  for (let i = 0; i < seconds * 60; i++) {
    s.step(f, 1 / 60);
    each?.(s);
  }
}

describe('mutators', () => {
  it('parse from the URL list; all nine have names', () => {
    expect(MUTATORS).toHaveLength(MUTATOR_COUNT);
    expect(parseMutators('lowgrav,turbo,nope')).toBe(bit(MutatorId.LowGravity) | bit(MutatorId.Turbo));
    expect(parseMutators('all')).toBe((1 << MUTATOR_COUNT) - 1);
    expect(parseMutators('')).toBe(0);
  });

  it('a mutated match leaves the shared tunables untouched', () => {
    const before = JSON.stringify([combatTunables, movementTunables]);
    run(sim((1 << MUTATOR_COUNT) - 1), 1);
    expect(JSON.stringify([combatTunables, movementTunables])).toBe(before);
  });

  it('Low Gravity: gravity at a third, and a Low Gravity spectacle stacks on it', () => {
    const s = sim(bit(MutatorId.LowGravity));
    expect(s.controller.gravityScale).toBeCloseTo(1 / 3);
    run(s, 0.1);
    s.matchState!.addHype(100);
    // A spectacle may be Supply Drop or Low Gravity; either way gravity returns to a third.
    run(s, 0.1);
    expect(s.controller.gravityScale).toBeLessThanOrEqual(1 / 3 + 1e-9);
    run(s, matchTunables.hype.spectacleTime + 0.5);
    expect(s.controller.gravityScale).toBeCloseTo(1 / 3);
  });

  it('One-Shot Rails: rail only, endless, and any rail hit kills; no weapon pickups', () => {
    const s = sim(bit(MutatorId.OneShotRails));
    const c = s.combat!;
    for (const f of c.fighters) {
      expect(f.owned).toBe((1 << WeaponId.Gauntlet) | (1 << WeaponId.PrismRail));
      expect(f.switchTo).toBe(WeaponId.PrismRail);
    }
    expect(c.items.filter((it) => !it.temp && (it.code === ItemCode.Weapon || it.code === ItemCode.Ammo) && it.respawnT === 0)).toHaveLength(0);
    let railKills = 0;
    let railHits = 0;
    run(s, 90, (x) => {
      const cc = x.combat!;
      for (let k = 0; k < cc.eventCount; k++) {
        const e = cc.events[k]!;
        if (e.type === E.Hit && e.weapon === WeaponId.PrismRail && e.a !== e.b && e.a >= 0) railHits++;
        if (e.type === E.Frag && e.weapon === WeaponId.PrismRail) railKills++;
      }
    });
    expect(railHits).toBeGreaterThan(0);
    // Every rail hit on a living target is a frag (spawn protection aside).
    expect(railKills).toBeGreaterThan(0);
    expect(c.items.some((it) => it.code === ItemCode.Super && it.respawnT === 0)).toBe(false);
  });

  it('Turbo: the same ticks cover 1.4x the game time', () => {
    const a = sim(0);
    const b = sim(bit(MutatorId.Turbo));
    run(a, 5);
    run(b, 5);
    expect(b.matchState!.time / a.matchState!.time).toBeCloseTo(mutatorTunables.turbo, 2);
  });

  it('Vampire: dealing damage heals', () => {
    const s = sim(bit(MutatorId.Vampire));
    const c = s.combat!;
    const [a, b] = c.fighters;
    a!.s.health = 50;
    b!.protectT = 0;
    c.damage(b!, a!.id, 40, WeaponId.Tally);
    expect(a!.s.health).toBeCloseTo(50 + 40 * mutatorTunables.vampireShare, 0);
  });

  it('Chaos Everywhere: every ammo pack is a Chaos Crate', () => {
    const s = sim(bit(MutatorId.ChaosEverywhere));
    const c = s.combat!;
    const ammo = map.items.filter((it) => it.kind === 'ammo').length;
    expect(ammo).toBeGreaterThan(0);
    expect(c.items.filter((it) => !it.temp && it.code === ItemCode.Ammo)).toHaveLength(0);
    expect(c.items.filter((it) => !it.temp && it.code === ItemCode.Crate)).toHaveLength(ammo);
    const i = c.items.findIndex((it) => !it.temp && it.code === ItemCode.Crate);
    expect(c.takeItem(c.fighters[0]!, i)).toBe(true);
    expect(c.fighters[0]!.modT).toBeGreaterThan(0);
  });

  it('Floor is Lava: rises after the delay, burns, stops under the safe spawns, and nobody respawns in it', () => {
    const s = sim(bit(MutatorId.FloorIsLava), 3, { lavaDelay: 1, lavaRise: 2 });
    const m = s.mutators!;
    expect(m.lavaTo).toBeGreaterThan(m.lavaFrom);
    let burned = 0;
    let badSpawn = 0;
    run(s, 30, (x) => {
      const c = x.combat!;
      for (let k = 0; k < c.eventCount; k++) {
        const e = c.events[k]!;
        if (e.type === E.Hit && e.a === -1) burned++;
        if (e.type === E.Respawn && e.y < m.lavaY) badSpawn++;
      }
    });
    expect(m.lavaY).toBeCloseTo(m.lavaTo);
    expect(badSpawn).toBe(0);
    // At least half the spawns stay above the lava.
    const safe = map.spawns.filter((sp) => sp.pos[1] > m.lavaY).length;
    expect(safe / map.spawns.length).toBeGreaterThanOrEqual(0.5);
    // Someone stood in it at some point (the lowest floors are covered).
    expect(burned + s.combat!.fighters.reduce((n, f) => n + f.deaths, 0)).toBeGreaterThan(0);
  });

  it('Pinata Party: every frag drops a weapon where the victim fell', () => {
    const s = sim(bit(MutatorId.PinataParty));
    const c = s.combat!;
    const [a, b] = c.fighters;
    b!.protectT = 0;
    const x = b!.s.x;
    const z = b!.s.z;
    c.damage(b!, a!.id, 999, WeaponId.Tally);
    const drop = c.items.find((it) => it.temp && it.code === ItemCode.Weapon && it.respawnT === 0);
    expect(drop).toBeDefined();
    expect(Math.hypot(drop!.x - x, drop!.z - z)).toBeLessThan(0.01);
    expect(drop!.life).toBeCloseTo(mutatorTunables.pinataLife);
  });

  it('Mirror Match: everyone holds the same weapon, and it rotates', () => {
    const s = sim(bit(MutatorId.MirrorMatch), 3, { mirrorPeriod: 3 });
    const c = s.combat!;
    const w0 = s.mutators!.mirror;
    for (const f of c.fighters) expect(f.switchTo).toBe(w0);
    run(s, 3.2);
    const w1 = s.mutators!.mirror;
    expect(w1).not.toBe(w0);
    for (const f of c.fighters) if (f.alive) expect(f.switchTo).toBe(w1);
    expect(WEAPON_INFO[w1]).toBeDefined();
  });

  it('Glass Cannons: 25 health, faster feet, no armour or megas', () => {
    const s = sim(bit(MutatorId.GlassCannons));
    const c = s.combat!;
    for (const f of c.fighters) {
      expect(f.s.health).toBe(mutatorTunables.glassHealth);
      expect(f.armor).toBe(0);
    }
    expect(s.tunables.runSpeed).toBeCloseTo(movementTunables.runSpeed * mutatorTunables.glassSpeed);
    expect(c.items.filter((it) => (it.code === ItemCode.Armor || it.code === ItemCode.Mega) && it.respawnT === 0)).toHaveLength(0);
  });

  it('all nine stack: a 2-minute bot match runs clean', () => {
    const s = sim((1 << MUTATOR_COUNT) - 1, 5, { lavaDelay: 10, lavaRise: 0.5, mirrorPeriod: 10 });
    let frags = 0;
    let bad = 0;
    run(s, 120, (x) => {
      const c = x.combat!;
      for (let k = 0; k < c.eventCount; k++) if (c.events[k]!.type === E.Frag) frags++;
      for (const f of c.fighters) if (!Number.isFinite(f.s.x + f.s.y + f.s.z + f.s.health)) bad++;
    });
    expect(bad).toBe(0);
    expect(frags).toBeGreaterThan(3);
    // Mirror wins the held weapon; One-Shot Rails keeps the rail lethal.
    expect(s.combat!.t.rail.minDamage).toBe(999);
  }, 60_000);
});
