/**
 * Combat and weapon tunables (Phase 3). Plain typed data, exposed in the debug panel.
 *
 * Time-to-kill targets (from full health, no armour, every shot hitting):
 *   standard weapons 1.2 to 2.0 s, power weapons about 0.6 s.
 * The TTK each weapon actually achieves is computed in tests/unit/combat.test.ts
 * by simulating the real weapon code against a dummy, and asserted to stay in band.
 */

export const WeaponId = {
  None: 0,
  Gauntlet: 1,
  Tally: 2,
  Doorbreaker: 3,
  Buzzhound: 4,
  ArcLance: 5,
  PrismRail: 6,
} as const;
export type WeaponId = (typeof WeaponId)[keyof typeof WeaponId];

/** Weapons that exist in Phase 3, in slot order. Slots 7 to 12 arrive in Phase 5. */
export const WEAPON_IDS: WeaponId[] = [1, 2, 3, 4, 5, 6];
export const WEAPON_SLOTS = 7;

export interface WeaponInfo {
  name: string;
  /** Short kill-feed tag. */
  icon: string;
  /** Tracer / projectile colour. */
  color: number;
  /** Crosshair style for the HUD. */
  crosshair: 'ring' | 'dot' | 'wide' | 'saw' | 'arc' | 'rail';
  /** Ammo given by the weapon pickup, and the cap. 0 = infinite. */
  pickupAmmo: number;
  maxAmmo: number;
  /** Ammo from a generic ammo pack. */
  packAmmo: number;
  /** Power weapons cause hitstop on frags and have the 0.6 s TTK target. */
  power: boolean;
}

export const WEAPON_INFO: Record<number, WeaponInfo> = {
  [WeaponId.Gauntlet]: { name: 'Kinetic Gauntlet', icon: 'GNT', color: 0xffb03a, crosshair: 'ring', pickupAmmo: 0, maxAmmo: 0, packAmmo: 0, power: false },
  [WeaponId.Tally]: { name: 'Tally Pistol', icon: 'TLY', color: 0x5afff0, crosshair: 'dot', pickupAmmo: 0, maxAmmo: 0, packAmmo: 0, power: false },
  [WeaponId.Doorbreaker]: { name: 'Doorbreaker', icon: 'DBK', color: 0xffe25a, crosshair: 'wide', pickupAmmo: 16, maxAmmo: 40, packAmmo: 10, power: false },
  [WeaponId.Buzzhound]: { name: 'Buzzhound', icon: 'BZH', color: 0xff6a2a, crosshair: 'saw', pickupAmmo: 25, maxAmmo: 60, packAmmo: 15, power: false },
  [WeaponId.ArcLance]: { name: 'Arc Lance', icon: 'ARC', color: 0x7a8cff, crosshair: 'arc', pickupAmmo: 80, maxAmmo: 200, packAmmo: 50, power: false },
  [WeaponId.PrismRail]: { name: 'Prism Rail', icon: 'RAIL', color: 0xff4ad8, crosshair: 'rail', pickupAmmo: 8, maxAmmo: 20, packAmmo: 5, power: true },
};

export interface CombatTunables {
  maxHealth: number;
  overchargeMax: number;
  /** Overcharge (health above maxHealth) decays at this rate per second. */
  overchargeDecay: number;
  maxArmor: number;
  /** Fraction of incoming damage armour absorbs while it lasts. */
  armorAbsorb: number;
  selfDamageScale: number;
  /** Damage a fighter takes from teammates (team modes). */
  friendlyFire: number;
  headshotHeight: number;
  /** Hitbox: capsule radius used for hit tests (a little wider than the movement capsule). */
  hitRadius: number;
  weaponSwitchTime: number;
  respawnDelay: number;
  /** Auto-respawn after this long even if the player does not press anything. */
  respawnForce: number;
  spawnProtection: number;
  /** Multi-kill window. */
  multiKillWindow: number;
  pickupRadius: number;
  respawn: { weapon: number; health: number; mega: number; armor: number; ammo: number; powerup: number };
  pickups: { health: number; mega: number; armor: number; overshield: number };
  powerups: { furyTime: number; furyScale: number; cloakTime: number; jetTime: number; jetJumps: number };
  /** Aim assist for controller and touch: look slowdown over targets plus light pull. */
  aimAssist: { enabled: boolean; slowdown: number; coneDeg: number; range: number; pull: number };

  gauntlet: {
    tapDamage: number;
    chargedDamage: number;
    chargeTime: number;
    refire: number;
    range: number;
    knockback: number;
    chargedLaunch: number;
    /** Gauntlet damage to armour is multiplied by this (it breaks shields). */
    armorBreak: number;
    floorLaunch: number;
    floorCooldown: number;
    parryRange: number;
    parryConeDeg: number;
    parrySpeedScale: number;
  };
  tally: {
    damage: number;
    refire: number;
    speed: number;
    burstDamage: number;
    burstGap: number;
    burstCooldown: number;
    markTime: number;
    twinRefireScale: number;
    twinDamageScale: number;
  };
  doorbreaker: {
    pellets: number;
    pelletDamage: number;
    spreadDeg: number;
    range: number;
    refire: number;
    pelletKnockback: number;
    slugDamage: number;
    slugBounceBonus: number;
    slugAmmo: number;
    slugRefire: number;
    /** Shotgun jump: vault height (m) when firing at a surface just below. */
    jumpHeight: number;
    jumpReach: number;
  };
  buzzhound: {
    damage: number;
    speed: number;
    refire: number;
    bounces: number;
    bounceSpeedup: number;
    bounceDamage: number;
    homeAfter: number;
    homeRange: number;
    homeTurn: number;
    life: number;
    shieldDps: number;
    shieldRange: number;
    shieldAmmoPerSec: number;
  };
  arc: {
    dps: number;
    range: number;
    ammoPerSec: number;
    chainCount: number;
    chainRange: number;
    chainScale: number;
    orbSpeed: number;
    orbLife: number;
    orbDamage: number;
    orbRadius: number;
    orbAmmo: number;
    orbRefire: number;
    overloadRadius: number;
    overloadTime: number;
    overloadDps: number;
    overloadBurst: number;
  };
  rail: {
    minDamage: number;
    maxDamage: number;
    chargeTime: number;
    refire: number;
    range: number;
    pierceThickness: number;
    shardSpeed: number;
    shardLife: number;
    shardHitRadius: number;
    splitBeams: number;
    splitSpreadDeg: number;
    splitDamageScale: number;
    shardAmmo: number;
  };
}

export const combatTunables: CombatTunables = {
  maxHealth: 100,
  overchargeMax: 199,
  overchargeDecay: 1,
  maxArmor: 150,
  armorAbsorb: 2 / 3,
  selfDamageScale: 0.5,
  friendlyFire: 0,
  headshotHeight: 0.38,
  hitRadius: 0.5,
  weaponSwitchTime: 0.2,
  respawnDelay: 1.2,
  respawnForce: 4,
  spawnProtection: 1.5,
  multiKillWindow: 3,
  pickupRadius: 1.2,
  respawn: { weapon: 15, health: 20, mega: 55, armor: 25, ammo: 20, powerup: 60 },
  pickups: { health: 25, mega: 100, armor: 50, overshield: 100 },
  powerups: { furyTime: 30, furyScale: 2, cloakTime: 20, jetTime: 30, jetJumps: 4 },
  aimAssist: { enabled: true, slowdown: 0.5, coneDeg: 5, range: 45, pull: 2 },

  gauntlet: {
    tapDamage: 26,
    chargedDamage: 70,
    chargeTime: 0.8,
    refire: 0.45,
    range: 2.4,
    knockback: 6,
    chargedLaunch: 13,
    armorBreak: 2,
    floorLaunch: 13,
    floorCooldown: 1,
    parryRange: 3,
    parryConeDeg: 50,
    parrySpeedScale: 2,
  },
  tally: {
    damage: 12,
    refire: 0.2,
    speed: 110,
    burstDamage: 10,
    burstGap: 0.07,
    burstCooldown: 0.7,
    markTime: 3,
    twinRefireScale: 0.5,
    twinDamageScale: 0.75,
  },
  doorbreaker: {
    pellets: 12,
    pelletDamage: 3.5,
    spreadDeg: 5,
    range: 40,
    refire: 0.7,
    pelletKnockback: 0.9,
    slugDamage: 40,
    slugBounceBonus: 0.5,
    slugAmmo: 2,
    slugRefire: 0.9,
    jumpHeight: 4,
    jumpReach: 2.6,
  },
  buzzhound: {
    damage: 28,
    speed: 34,
    refire: 0.5,
    bounces: 5,
    bounceSpeedup: 1.12,
    bounceDamage: 4,
    homeAfter: 3,
    homeRange: 8,
    homeTurn: 9,
    life: 4,
    shieldDps: 60,
    shieldRange: 1.8,
    shieldAmmoPerSec: 2,
  },
  arc: {
    dps: 70,
    range: 30,
    ammoPerSec: 10,
    chainCount: 3,
    chainRange: 6,
    chainScale: 0.6,
    orbSpeed: 11,
    orbLife: 3,
    orbDamage: 45,
    orbRadius: 3.5,
    orbAmmo: 8,
    orbRefire: 0.7,
    overloadRadius: 5,
    overloadTime: 2.5,
    overloadDps: 55,
    overloadBurst: 40,
  },
  rail: {
    minDamage: 45,
    maxDamage: 100,
    chargeTime: 0.6,
    refire: 1.3,
    range: 200,
    pierceThickness: 0.7,
    shardSpeed: 45,
    shardLife: 20,
    shardHitRadius: 0.7,
    splitBeams: 5,
    splitSpreadDeg: 9,
    splitDamageScale: 0.8,
    shardAmmo: 1,
  },
};

/** Power-up ids. Generator power-up items use `(slot + node) % POWERUP_COUNT` (see itemFromDef). */
export const PowerupId = { Fury: 0, Cloak: 1, Jet: 2, Overshield: 3 } as const;
export type PowerupId = (typeof PowerupId)[keyof typeof PowerupId];
export const POWERUP_COUNT = 4;
export const POWERUP_NAMES = ['Fury Core', 'Phase Cloak', 'Jet Boots', 'Overshield'];
