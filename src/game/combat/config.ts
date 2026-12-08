/**
 * Combat and weapon tunables (Phases 3 and 5). Plain typed data, exposed in the debug panel.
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
  GravityKnot: 6,
  SwarmHive: 7,
  ChronoMortar: 8,
  PrismRail: 9,
  MagnetHarpoon: 10,
  EchoRepeater: 11,
  DropCannon: 12,
  /** The super weapon: not in a slot; it replaces the held weapon until fired. */
  LastLight: 13,
} as const;
export type WeaponId = (typeof WeaponId)[keyof typeof WeaponId];

/** The twelve slot weapons, in slot order (keys 1-9, 0, -, =). Weapon id = slot. */
export const WEAPON_IDS: WeaponId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const WEAPON_SLOTS = 14;

export interface WeaponInfo {
  name: string;
  /** Short kill-feed tag. */
  icon: string;
  /** Tracer / projectile colour. */
  color: number;
  /** Crosshair style for the HUD. */
  crosshair: 'ring' | 'dot' | 'wide' | 'saw' | 'arc' | 'rail' | 'knot' | 'swarm' | 'mortar' | 'hook' | 'smg' | 'beat' | 'super';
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
  [WeaponId.GravityKnot]: { name: 'Gravity Knot', icon: 'KNOT', color: 0xa06bff, crosshair: 'knot', pickupAmmo: 8, maxAmmo: 20, packAmmo: 4, power: false },
  [WeaponId.SwarmHive]: { name: 'Swarm Hive', icon: 'SWRM', color: 0xff8a3a, crosshair: 'swarm', pickupAmmo: 24, maxAmmo: 60, packAmmo: 12, power: false },
  [WeaponId.ChronoMortar]: { name: 'Chrono Mortar', icon: 'CHRN', color: 0x3affb0, crosshair: 'mortar', pickupAmmo: 6, maxAmmo: 15, packAmmo: 3, power: false },
  [WeaponId.PrismRail]: { name: 'Prism Rail', icon: 'RAIL', color: 0xff4ad8, crosshair: 'rail', pickupAmmo: 8, maxAmmo: 20, packAmmo: 5, power: true },
  [WeaponId.MagnetHarpoon]: { name: 'Magnet Harpoon', icon: 'HOOK', color: 0x9aa8c8, crosshair: 'hook', pickupAmmo: 0, maxAmmo: 0, packAmmo: 0, power: false },
  [WeaponId.EchoRepeater]: { name: 'Echo Repeater', icon: 'ECHO', color: 0x6ad0ff, crosshair: 'smg', pickupAmmo: 90, maxAmmo: 220, packAmmo: 50, power: false },
  [WeaponId.DropCannon]: { name: 'Drop Cannon', icon: 'DROP', color: 0xff3a6a, crosshair: 'beat', pickupAmmo: 14, maxAmmo: 36, packAmmo: 8, power: false },
  [WeaponId.LastLight]: { name: 'Last Light', icon: 'LAST', color: 0xffffff, crosshair: 'super', pickupAmmo: 1, maxAmmo: 1, packAmmo: 0, power: true },
};

/** Overclock mods (Chaos Crates). Bit i of a mod mask = OVERCLOCK_NAMES[i]. */
export const ModId = { Ricochet: 0, SplitShot: 1, Vampiric: 2, Freeze: 3, Giant: 4, Homing: 5, ChainReaction: 6, Rubber: 7 } as const;
export type ModId = (typeof ModId)[keyof typeof ModId];
export const MOD_COUNT = 8;
export const OVERCLOCK_NAMES = ['Ricochet', 'Split Shot', 'Vampiric', 'Freeze', 'Giant Projectiles', 'Homing', 'Chain Reaction', 'Rubber'];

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
  knot: {
    speed: number;
    /** Gravity on the lobbed knot, as a fraction of world gravity. */
    gravity: number;
    directDamage: number;
    /** Seconds before an unlanded knot opens anyway. */
    fuse: number;
    life: number;
    radius: number;
    /** Pull acceleration at the rim (m/s^2); it doubles toward the core. */
    pull: number;
    coreRadius: number;
    coreDps: number;
    collapseDamage: number;
    collapseRadius: number;
    repulseDamage: number;
    repulseRadius: number;
    repulseKnock: number;
    /** How strongly a knot bends projectiles passing through (1/s). */
    projectileBend: number;
    /** Pickups drift toward the core at this speed (m/s). */
    itemPull: number;
    orbitRadius: number;
    orbitSpeed: number;
    refire: number;
  };
  swarm: {
    /** Seconds of painting per lock. */
    paintTime: number;
    paintConeDeg: number;
    paintRange: number;
    maxLocks: number;
    rocketSpeed: number;
    /** Homing turn rate (1/s, blend factor per second). */
    rocketTurn: number;
    /** Proximity fuse (m from the target's chest) for locked rockets. */
    proxRadius: number;
    rocketDamage: number;
    splashRadius: number;
    splashDamage: number;
    /** Knockback from a rocket blast (rocket jumps). */
    knock: number;
    refire: number;
    salvoGap: number;
    orbitRadius: number;
    orbitSpeed: number;
    orbitMax: number;
    /** Mid-air boost from spending the orbiting rockets while looking down. */
    boost: number;
  };
  mortar: {
    speed: number;
    directDamage: number;
    fuse: number;
    domeRadius: number;
    domeTime: number;
    /** Projectiles inside a slow dome move at this fraction of their speed. */
    slowProjectiles: number;
    /** Fighters inside a slow dome move at this fraction of real time. */
    slowFighters: number;
    haste: number;
    /** A rocket leaving a slow dome leaves at this multiple of its normal speed. */
    exitBoost: number;
    refire: number;
    maxDomes: number;
  };
  harpoon: {
    range: number;
    yankDamage: number;
    /** Speed a yanked enemy is pulled toward you (m/s). */
    yankSpeed: number;
    reelRange: number;
    reelConeDeg: number;
    reelCooldown: number;
    refire: number;
  };
  echo: {
    damage: number;
    refire: number;
    spreadDeg: number;
    range: number;
    /** Seconds of your own shots an echo replays. */
    replay: number;
    cooldown: number;
    ammo: number;
  };
  drop: {
    damage: number;
    range: number;
    coneDeg: number;
    refire: number;
    /** Damage multiplier for a shot fired inside the beat window. */
    onBeat: number;
    /** Beat window, +/- seconds (80 ms default; accessibility setting widens it to 200 ms). */
    window: number;
    /** Alt: charge across a bar (4 beats) for up to this damage and range multiple. */
    chargeBeats: number;
    chargeMax: number;
    knock: number;
    /** During a music drop, a shot is a screen-wide wave: this range and damage. */
    dropRange: number;
    dropDamage: number;
  };
  lastLight: {
    speed: number;
    life: number;
    radius: number;
    damage: number;
    /** Seconds between Last Light drops when no Spectacle brings one. */
    timer: number;
  };
  overclock: {
    time: number;
    vampiric: number;
    freezeTime: number;
    freezeScale: number;
    giantScale: number;
    homingRange: number;
    chainRadius: number;
    chainDamage: number;
    rubberBounces: number;
    splitDeg: number;
    respawn: number;
  };
  /** Beats per minute of the sim's beat clock (the music follows it). */
  bpm: number;
  /** Phase 5 theme hazards (Orbital Cathedral prisms, Storm Spire, Flooded Server Farm). */
  themes: {
    /** Radius of a floating rail prism (a beam within it splits; the prism stays). */
    prismRadius: number;
    /** Seconds between lightning strikes on a Storm Spire map (one spot per strike). */
    strikeEvery: number;
    /** Warning ring time before the bolt lands. */
    strikeWarn: number;
    strikeDamage: number;
    strikeRadius: number;
    /** Arc Lance damage to someone in coolant is shared at this fraction with others in it. */
    conductShare: number;
    conductRange: number;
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
  knot: {
    speed: 24,
    gravity: 0.6,
    directDamage: 20,
    fuse: 0.9,
    life: 3,
    radius: 7,
    pull: 22,
    coreRadius: 1.6,
    coreDps: 45,
    collapseDamage: 35,
    collapseRadius: 4,
    repulseDamage: 30,
    repulseRadius: 6,
    repulseKnock: 16,
    projectileBend: 4,
    itemPull: 5,
    orbitRadius: 2.2,
    orbitSpeed: 9,
    refire: 0.9,
  },
  swarm: {
    paintTime: 0.15,
    paintConeDeg: 8,
    paintRange: 70,
    maxLocks: 6,
    rocketSpeed: 36,
    rocketTurn: 9,
    proxRadius: 1.2,
    rocketDamage: 22,
    splashRadius: 2.5,
    splashDamage: 10,
    knock: 9,
    refire: 0.45,
    salvoGap: 0.06,
    orbitRadius: 1.4,
    orbitSpeed: 6,
    orbitMax: 6,
    boost: 11,
  },
  mortar: {
    speed: 24,
    directDamage: 20,
    fuse: 2.5,
    domeRadius: 5,
    domeTime: 6,
    slowProjectiles: 0.25,
    slowFighters: 0.6,
    haste: 1.3,
    exitBoost: 3,
    refire: 1,
    maxDomes: 2,
  },
  harpoon: {
    range: 45,
    yankDamage: 15,
    yankSpeed: 16,
    reelRange: 40,
    reelConeDeg: 8,
    reelCooldown: 5,
    refire: 0.5,
  },
  echo: {
    damage: 7,
    refire: 0.1,
    spreadDeg: 1.2,
    range: 80,
    replay: 2,
    cooldown: 8,
    ammo: 10,
  },
  drop: {
    damage: 24,
    range: 14,
    coneDeg: 22,
    refire: 0.38,
    onBeat: 1.3,
    window: 0.08,
    chargeBeats: 4,
    chargeMax: 2.5,
    knock: 9,
    dropRange: 60,
    dropDamage: 60,
  },
  lastLight: {
    speed: 26,
    life: 8,
    radius: 18,
    damage: 300,
    timer: 240,
  },
  overclock: {
    time: 30,
    vampiric: 0.3,
    freezeTime: 1.5,
    freezeScale: 0.6,
    giantScale: 2.5,
    homingRange: 12,
    chainRadius: 4,
    chainDamage: 50,
    rubberBounces: 3,
    splitDeg: 6,
    respawn: 30,
  },
  bpm: 150,
  themes: { prismRadius: 0.8, strikeEvery: 9, strikeWarn: 1.2, strikeDamage: 50, strikeRadius: 4, conductShare: 0.5, conductRange: 14 },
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
