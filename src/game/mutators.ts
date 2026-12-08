/**
 * Mutators: nine match modifiers, any combination of which can be stacked. Chosen as a
 * bitmask at match setup (URL `?mut=lowgrav,turbo`, the debug panel or the seed screen)
 * and applied by GameSim; everything stays deterministic.
 *
 *   Low Gravity        world gravity x gravityScale (Low Gravity spectacles stack on it).
 *   One-Shot Rails     everyone carries the Gauntlet and an endless Prism Rail; any rail
 *                      hit kills. Weapon and ammo pickups, Last Light and crates are off.
 *   Turbo              the whole simulation runs turbo x faster (one tick covers
 *                      dt x turbo of game time; the beat clock follows).
 *   Vampire            every damage dealt heals the attacker by vampireShare of it.
 *   Chaos Everywhere   every ammo pack is a Chaos Crate (a random Overclock mod).
 *   Floor is Lava      after lavaDelay s a lava plane rises at lavaRise m/s from below the
 *                      lowest floor, up to just under the safe spawns (so a respawn is
 *                      never in lava); standing in it burns lavaDps.
 *   Pinata Party       every frag drops a random weapon where the victim fell.
 *   Mirror Match       everyone holds the same weapon, which changes every mirrorPeriod s.
 *   Glass Cannons      everyone has glassHealth health, no armour, and moves glassSpeed x
 *                      faster.
 *
 * Stacking rules: loadout overrides apply in the order above (One-Shot Rails before Mirror
 * Match, so Mirror wins the held weapon but rail hits still kill when the rail comes up).
 */
import type { CombatSystem } from './combat/combat';
import { WEAPON_INFO, WeaponId } from './combat/config';
import { CombatEventType as E, ItemCode, type Fighter } from './combat/types';
import type { MovementTunables } from './movement/tunables';
import type { Rng } from '../core/rng';
import type { SpawnDef } from '../world/gen/types';

export const MutatorId = {
  LowGravity: 0,
  OneShotRails: 1,
  Turbo: 2,
  Vampire: 3,
  ChaosEverywhere: 4,
  FloorIsLava: 5,
  PinataParty: 6,
  MirrorMatch: 7,
  GlassCannons: 8,
} as const;
export type MutatorId = (typeof MutatorId)[keyof typeof MutatorId];
export const MUTATOR_COUNT = 9;

/** Display names, URL keys and one-line descriptions, indexed by MutatorId. */
export const MUTATORS: { name: string; key: string; text: string }[] = [
  { name: 'Low Gravity', key: 'lowgrav', text: 'Gravity at a third. Everything floats.' },
  { name: 'One-Shot Rails', key: 'rails', text: 'Prism Rails only. One hit, one frag.' },
  { name: 'Turbo', key: 'turbo', text: 'The whole arena runs 40% faster.' },
  { name: 'Vampire', key: 'vampire', text: 'Damage you deal heals you.' },
  { name: 'Chaos Everywhere', key: 'chaos', text: 'Every ammo pack is a Chaos Crate.' },
  { name: 'Floor is Lava', key: 'lava', text: 'The lava rises. Stay high.' },
  { name: 'Pinata Party', key: 'pinata', text: 'Every frag drops a weapon.' },
  { name: 'Mirror Match', key: 'mirror', text: 'Everyone holds the same weapon. It keeps changing.' },
  { name: 'Glass Cannons', key: 'glass', text: '25 health. Double-quick feet.' },
];

export interface MutatorTunables {
  gravityScale: number;
  turbo: number;
  vampireShare: number;
  lavaDelay: number;
  /** m/s. */
  lavaRise: number;
  lavaDps: number;
  /** Lava stops this far (m) under the lowest safe spawn. */
  lavaMargin: number;
  /** Share of spawns that must stay above the lava (the rest are ruled out). */
  lavaSafeSpawns: number;
  pinataLife: number;
  mirrorPeriod: number;
  glassHealth: number;
  glassSpeed: number;
}

export const mutatorTunables: MutatorTunables = {
  gravityScale: 1 / 3,
  turbo: 1.4,
  vampireShare: 0.5,
  lavaDelay: 20,
  lavaRise: 0.08,
  lavaDps: 30,
  lavaMargin: 0.6,
  lavaSafeSpawns: 0.5,
  pinataLife: 15,
  mirrorPeriod: 30,
  glassHealth: 25,
  glassSpeed: 1.6,
};

/** Parse `lowgrav,turbo` (or `all`) into a mask. Unknown keys are ignored. */
export function parseMutators(list: string | null | undefined): number {
  if (!list) return 0;
  let m = 0;
  for (const k of list.split(',')) {
    const key = k.trim().toLowerCase();
    if (key === 'all') return (1 << MUTATOR_COUNT) - 1;
    const i = MUTATORS.findIndex((x) => x.key === key);
    if (i >= 0) m |= 1 << i;
  }
  return m;
}

export const has = (mask: number, id: MutatorId): boolean => (mask & (1 << id)) !== 0;

/** Glass Cannons: a faster copy of the movement tunables (the caller's stay untouched). */
export function mutateMovement(mask: number, t: MovementTunables, mt: MutatorTunables): MovementTunables {
  if (!has(mask, MutatorId.GlassCannons)) return t;
  const c = structuredClone(t);
  const k = mt.glassSpeed;
  c.runSpeed *= k;
  c.airSpeedCap *= k;
  c.crouchSpeed *= k;
  c.dodgeA.speed *= k;
  c.dodgeB.speed *= k;
  return c;
}

/** Weapons Mirror Match and Pinata Party hand out (duelling weapons, no utilities). */
const ROTATION: WeaponId[] = [WeaponId.Doorbreaker, WeaponId.Buzzhound, WeaponId.ArcLance, WeaponId.GravityKnot, WeaponId.SwarmHive, WeaponId.PrismRail, WeaponId.EchoRepeater, WeaponId.DropCannon];

export class Mutators {
  /** Lava surface height (-Infinity while dormant). */
  lavaY = -Infinity;
  /** Lava floor and ceiling (m). */
  readonly lavaFrom: number = 0;
  readonly lavaTo: number = 0;
  /** Mirror Match: the weapon everyone holds now. */
  mirror: WeaponId = WeaponId.PrismRail;
  private mirrorT = 0;
  private lavaT = 0;

  constructor(
    readonly mask: number,
    readonly t: MutatorTunables,
    private readonly sys: CombatSystem,
    private readonly rng: Rng,
    spawns: SpawnDef[],
    /** Lowest floor height of the arena (from the nav graph). */
    lowest: number,
  ) {
    const on = (id: MutatorId): boolean => has(mask, id);
    if (on(MutatorId.Vampire)) sys.vampire = t.vampireShare;
    if (on(MutatorId.OneShotRails)) {
      sys.t.rail.minDamage = 999;
      sys.t.rail.maxDamage = 999;
    }
    // Pickups that would undo a loadout rule are switched off (respawnT = Infinity).
    for (const it of sys.items) {
      if (it.temp) continue;
      if (on(MutatorId.OneShotRails) && (it.code === ItemCode.Weapon || it.code === ItemCode.Ammo)) it.respawnT = Infinity;
      else if (on(MutatorId.MirrorMatch) && it.code === ItemCode.Weapon) it.respawnT = Infinity;
      else if (on(MutatorId.ChaosEverywhere) && it.code === ItemCode.Ammo) it.code = ItemCode.Crate;
      if (on(MutatorId.GlassCannons) && (it.code === ItemCode.Armor || it.code === ItemCode.Mega)) it.respawnT = Infinity;
    }
    if (on(MutatorId.MirrorMatch)) this.mirror = ROTATION[rng.int(0, ROTATION.length - 1)]!;

    if (on(MutatorId.FloorIsLava)) {
      // Safe spawns: the top lavaSafeSpawns share by height. The lava tops out lavaMargin
      // under the lowest of them, so respawns are never in lava (spawnOk rules out the
      // rest once the lava reaches them).
      const ys = spawns.map((s) => s.pos[1]).sort((a, b) => a - b);
      const cut = ys[Math.min(ys.length - 1, Math.floor(ys.length * (1 - t.lavaSafeSpawns)))] ?? lowest;
      this.lavaFrom = lowest - 1;
      this.lavaTo = Math.max(this.lavaFrom, cut - t.lavaMargin);
      sys.spawnOk = (sp) => sp.pos[1] > this.lavaY + 0.3;
    }

    const loadout: ((f: Fighter) => void)[] = [];
    if (on(MutatorId.OneShotRails)) loadout.push((f) => this.give(f, WeaponId.PrismRail, 999, true));
    if (on(MutatorId.MirrorMatch)) loadout.push((f) => this.give(f, this.mirror, WEAPON_INFO[this.mirror]!.maxAmmo, true));
    if (on(MutatorId.GlassCannons))
      loadout.push((f) => {
        f.s.health = t.glassHealth;
        f.armor = 0;
      });
    if (loadout.length) sys.applyLoadoutHook = (f) => loadout.forEach((g) => g(f));
    if (on(MutatorId.GlassCannons)) {
      // Health pickups heal up to the glass cap and no further.
      sys.t.maxHealth = t.glassHealth;
      sys.t.overchargeMax = t.glassHealth;
    }

    if (on(MutatorId.PinataParty)) {
      sys.onFragHook = (v) => {
        const w = ROTATION[this.rng.int(0, ROTATION.length - 1)]!;
        sys.addTempItem(ItemCode.Weapon, w, v.s.x, v.s.y, v.s.z, t.pinataLife);
      };
    }
  }

  /** Simulation dt scale (Turbo). */
  get timeScale(): number {
    return has(this.mask, MutatorId.Turbo) ? this.t.turbo : 1;
  }

  /** Gravity scale outside spectacles (Low Gravity). */
  get gravity(): number {
    return has(this.mask, MutatorId.LowGravity) ? this.t.gravityScale : 1;
  }

  /** Strip everything but the Gauntlet and give w with `ammo`, held. */
  private give(f: Fighter, w: WeaponId, ammo: number, hold: boolean): void {
    f.owned = (1 << WeaponId.Gauntlet) | (1 << w);
    f.twin = false;
    f.ammo.fill(0);
    f.ammo[w] = ammo;
    if (hold) {
      f.switchTo = w;
      f.weapon = w;
      f.switchT = 0;
      f.charge = -1;
    }
  }

  /** Advance one tick of live play (after combat). */
  step(dt: number): void {
    const sys = this.sys;
    const t = this.t;
    if (has(this.mask, MutatorId.OneShotRails)) {
      // Endless rail: top up instead of tracking ammo.
      for (const f of sys.fighters) if (f.owned & (1 << WeaponId.PrismRail)) f.ammo[WeaponId.PrismRail] = 999;
    }
    if (has(this.mask, MutatorId.MirrorMatch)) {
      this.mirrorT += dt;
      if (this.mirrorT >= t.mirrorPeriod) {
        this.mirrorT = 0;
        // Next weapon: never the same one twice in a row.
        const i = ROTATION.indexOf(this.mirror);
        this.mirror = ROTATION[(i + 1 + this.rng.int(0, ROTATION.length - 2)) % ROTATION.length]!;
        for (const f of sys.fighters) {
          if (!f.alive || f.warhead >= 0) continue;
          const keepRail = has(this.mask, MutatorId.OneShotRails);
          f.owned = (1 << WeaponId.Gauntlet) | (1 << this.mirror) | (keepRail ? 1 << WeaponId.PrismRail : 0);
          f.ammo[this.mirror] = WEAPON_INFO[this.mirror]!.maxAmmo;
          f.charge = -1;
          f.beam = false;
          sys.selectWeapon(f, this.mirror);
        }
        sys.emit(E.Mutator, -1, -1, this.mirror, MutatorId.MirrorMatch, 1, 0, 0, 0);
      }
    }
    if (has(this.mask, MutatorId.FloorIsLava)) {
      this.lavaT += dt;
      if (this.lavaT >= t.lavaDelay) {
        if (this.lavaY === -Infinity) {
          this.lavaY = this.lavaFrom;
          sys.emit(E.Mutator, -1, -1, 0, MutatorId.FloorIsLava, 1, 0, this.lavaY, 0);
        }
        this.lavaY = Math.min(this.lavaTo, this.lavaY + t.lavaRise * dt);
        sys.hazardY = this.lavaY;
        // Burn anyone whose feet are under the surface.
        for (const f of sys.fighters) if (f.alive && f.s.y < this.lavaY) sys.envDamage(f, t.lavaDps * dt);
      }
    }
  }
}
