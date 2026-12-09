/**
 * Combat state: plain data only (no DOM, renderer or audio), so the same code runs in
 * the browser, in tests and on a future server.
 */
import type { PlayerState } from '../movement/player';
import { WEAPON_SLOTS, type WeaponId } from './config';

/** Everything combat knows about one contestant (the player or a bot). */
export interface Fighter {
  id: number;
  name: string;
  /** -1 in free-for-all, 0 red, 1 blue. */
  team: number;
  bot: boolean;
  /** Too heavy to yank with the Magnet Harpoon (Gauntlet brutes, the boss). */
  heavy: boolean;
  s: PlayerState;
  /** Movement state at the previous tick (render interpolation). */
  prev: PlayerState;

  alive: boolean;
  /** Seconds since death. */
  deadT: number;
  armor: number;
  /** Bit (1 << WeaponId) per weapon owned. */
  owned: number;
  /** Ammo by weapon id (fractional for the Arc Lance). */
  ammo: Float32Array;
  weapon: WeaponId;
  /** Weapon being raised; equals `weapon` when no switch is in progress. */
  switchTo: WeaponId;
  switchT: number;
  /** Previous weapon, for quick swap (Y / weapon wheel tap). */
  lastWeapon: WeaponId;
  refireT: number;
  altRefireT: number;
  /** Seconds the current charge has been held (Gauntlet, Prism Rail); -1 when idle. */
  charge: number;
  burstLeft: number;
  burstT: number;
  twin: boolean;
  twinSide: number;
  /** Arc Lance beam this tick: on/off, end point and chained target ids. */
  beam: boolean;
  beamX: number;
  beamY: number;
  beamZ: number;
  chain: Int16Array;
  chainCount: number;
  /** Buzzhound cutting shield raised this tick. */
  shield: boolean;
  /** Shield broken by a Gauntlet punch: cannot be raised until this runs out. */
  shieldBrokenT: number;
  floorCdT: number;

  fury: number;
  cloak: number;
  jet: number;
  /** Marked by a Tally burst: visible through walls to `markBy` while > 0. */
  markT: number;
  markBy: number;
  protectT: number;

  frags: number;
  deaths: number;
  streak: number;
  /** Streak the fighter had when last fragged (for 'ended a streak' style credit). */
  lastStreak: number;
  /** Frags inside the current multi-kill window. */
  multi: number;
  multiT: number;
  lastAttacker: number;
  lastAttackT: number;
  /** Last direction damage came from (for the HUD indicator), world XZ. */
  hurtX: number;
  hurtZ: number;
  hurtT: number;
  /** Seconds the fighter has been airborne (for AIR MAIL). */
  airT: number;

  // ---- Phase 5 weapons ----
  /** Swarm Hive locks (fighter ids, repeats allowed) and painting timer. */
  locks: Int16Array;
  lockCount: number;
  lockT: number;
  /** Swarm Hive rockets waiting to leave in a salvo. */
  salvoLeft: number;
  salvoT: number;
  /** Movement time scale this tick (Chrono domes, Freeze); 1 = normal. */
  timeScale: number;
  freezeT: number;
  /** Magnet Harpoon reel cooldown. */
  reelCdT: number;
  /** Echo Repeater: recent shots (ring buffer of SHOT_REC floats each) and the live echo. */
  shots: Float32Array;
  shotHead: number;
  echoCdT: number;
  echo: EchoState;
  /** Last Light warhead this fighter is steering (projectile index), or -1. */
  warhead: number;

  // ---- Overclock mods ----
  /** Arena: one mod on one weapon for a while. */
  modMask: number;
  modWeapon: number;
  modT: number;
  /** Gauntlet Run: stacking mods that apply to every weapon (count per mod). */
  perm: Uint8Array;

  // ---- Gauntlet Run enemies ----
  /** EnemyKind, or -1 for contestants. */
  enemy: number;
  /** Hit capsule radius multiplier (drones 0.7, the Construct 6). */
  hitScale: number;
  /** Never moves (turrets, spires, the Construct): no movement step at all. */
  anchored: boolean;
  /** Flies: velocity set by its brain, integrated without gravity, pushed out of walls. */
  flyer: boolean;
  /** Stays dead (enemy pool slots are re-used by the director instead). */
  noRespawn: boolean;
  /** Share of damage blocked from the front half (turret pods, brutes); 0 = none. */
  frontShield: number;
  /** Outgoing damage multiplier (enemy weapons are tuned down from the arena's). */
  dmgScale: number;
}

/** Floats per recorded shot: tick, kind, x, y, z, dx, dy, dz. */
export const SHOT_REC = 8;
/** Recorded shots (2 s at 60 Hz, one per tick at most). */
export const SHOT_CAP = 128;
export const ShotKind = { Bullet: 0, Orb: 1, Beam: 2 } as const;

/** A holographic echo replaying its owner's last shots from where they were fired. */
export interface EchoState {
  active: boolean;
  /** Seconds since the echo appeared. */
  t: number;
  /** Tick the replay window starts at (the echo replays shots from tick0 on). */
  tick0: number;
  /** Ticks of history it replays. */
  span: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** Copy of the owner's shot ring at spawn, and how many entries it holds. */
  buf: Float32Array;
  count: number;
  next: number;
}

export function makeFighter(id: number, name: string, team: number, bot: boolean, s: PlayerState): Fighter {
  return {
    id,
    name,
    team,
    bot,
    heavy: false,
    s,
    prev: { ...s },
    alive: true,
    deadT: 0,
    armor: 0,
    owned: 0,
    ammo: new Float32Array(WEAPON_SLOTS),
    weapon: 0,
    switchTo: 0,
    switchT: 0,
    lastWeapon: 0,
    refireT: 0,
    altRefireT: 0,
    charge: -1,
    burstLeft: 0,
    burstT: 0,
    twin: false,
    twinSide: 1,
    beam: false,
    beamX: 0,
    beamY: 0,
    beamZ: 0,
    chain: new Int16Array(4),
    chainCount: 0,
    shield: false,
    shieldBrokenT: 0,
    floorCdT: 0,
    fury: 0,
    cloak: 0,
    jet: 0,
    markT: 0,
    markBy: -1,
    protectT: 0,
    frags: 0,
    deaths: 0,
    streak: 0,
    lastStreak: 0,
    multi: 0,
    multiT: 0,
    lastAttacker: -1,
    lastAttackT: 0,
    hurtX: 0,
    hurtZ: 0,
    hurtT: 0,
    airT: 0,
    locks: new Int16Array(8),
    lockCount: 0,
    lockT: 0,
    salvoLeft: 0,
    salvoT: 0,
    timeScale: 1,
    freezeT: 0,
    reelCdT: 0,
    shots: new Float32Array(SHOT_CAP * SHOT_REC),
    shotHead: 0,
    echoCdT: 0,
    echo: { active: false, t: 0, tick0: 0, span: 0, x: 0, y: 0, z: 0, yaw: 0, buf: new Float32Array(SHOT_CAP * SHOT_REC), count: 0, next: 0 },
    warhead: -1,
    modMask: 0,
    modWeapon: 0,
    modT: 0,
    perm: new Uint8Array(8),
    enemy: -1,
    hitScale: 1,
    anchored: false,
    flyer: false,
    noRespawn: false,
    frontShield: 0,
    dmgScale: 1,
  };
}

export const ProjKind = { Bolt: 1, Saw: 2, Orb: 3, Shard: 4, Knot: 5, Rocket: 6, Grenade: 7, Warhead: 8, Bullet: 9 } as const;
export type ProjKind = (typeof ProjKind)[keyof typeof ProjKind];

export interface Projectile {
  active: boolean;
  kind: ProjKind;
  owner: number;
  x: number;
  y: number;
  z: number;
  /** Position at the previous tick (render interpolation). */
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  bounces: number;
  damage: number;
  /** Shard stuck to a surface. */
  stuck: boolean;
  /** Tally burst bolt: marks what it hits. */
  mark: boolean;
  /** Parried (punched back) at least once. */
  parried: boolean;
  /** Order of creation, for "oldest shard" bookkeeping. */
  serial: number;
  /** Rocket: locked target fighter id (-1 = dumbfire). */
  target: number;
  /** Grenade: haste dome instead of slow. Rocket: orbiting its owner. */
  alt: boolean;
  /** Saw orbiting a Gravity Knot: area index, else -1. */
  orbit: number;
  /** Orbit angle (radians). */
  ang: number;
  /** Inside a slow dome last tick (rockets leave a slow dome at triple speed). */
  slowed: boolean;
  /** Overclock mods carried by this projectile (bit mask) and their stack levels summed. */
  mod: number;
  /** Remaining bounces granted by Rubber / Ricochet. */
  extraBounces: number;
  /** Weapon that fired it (for damage credit and mods). */
  weapon: number;
}

export const AreaKind = { Storm: 0, Singularity: 1, SlowDome: 2, HasteDome: 3 } as const;
export type AreaKind = (typeof AreaKind)[keyof typeof AreaKind];

/** A lingering area effect: Overload storm, Gravity Knot singularity, Chrono dome. */
export interface AreaEffect {
  active: boolean;
  kind: AreaKind;
  /** Seconds it has existed. */
  age: number;
  owner: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  t: number;
  dps: number;
}

export const CombatEventType = {
  /** A shot was fired (muzzle flash, sound). x,y,z = muzzle. */
  Shot: 1,
  /** A hitscan beam segment for tracers: x,y,z -> x2,y2,z2. */
  Tracer: 2,
  /** Damage dealt: a -> b, value = damage. flags: Head. */
  Hit: 3,
  /** b fragged by a with weapon; value = killer's multi-kill count; flags below. */
  Frag: 4,
  /** b picked up an item; weapon = item index, value = kind code. */
  Pickup: 5,
  Respawn: 6,
  /** Projectile or splash impact at x,y,z (weapon tells which). */
  Impact: 7,
  Parry: 8,
  Split: 9,
  Overload: 10,
  Mark: 11,
  ShotgunJump: 12,
  FloorLaunch: 13,
  Bounce: 14,
  Block: 15,
  /** Tried to fire with no ammo. */
  Dry: 16,
  Switch: 17,
  ShieldBreak: 18,
  /** A bot's kill-feed taunt: a = bot, value = line index in its personality. */
  Taunt: 19,
  /** The Foreman starts a Spectacle: value = SpectacleId. */
  Spectacle: 20,
  /** Match flow: value = MatchPhase entered. */
  MatchPhase: 21,
  /** Gravity Knot opened (value 1) / collapsed (2) / repulsed (3) at x,y,z. */
  Knot: 22,
  /** Swarm Hive lock on b (value = lock count). */
  Lock: 23,
  /** Chrono dome opened at x,y,z; value 0 slow, 1 haste. */
  Dome: 24,
  /** Magnet Harpoon: value 0 grapple, 1 yank b, 2 reel item (weapon = item index), 3 release. */
  Hook: 25,
  /** Echo appeared (value 1) or faded (0) for a. */
  Echo: 26,
  /** Drop Cannon blast: value = damage scale, flags 1 on beat, 2 drop wave; x2.. = aim. */
  Beat: 27,
  /** Last Light: value 0 dropped (x,y,z), 1 picked up, 2 launched, 3 shot down, 4 detonated. */
  Super: 28,
  /** Overclock mod attached: value = ModId, weapon = weapon. */
  Mod: 29,
  /** Live Remix: value 0 warning (seconds in x), 1 remix applied. */
  Remix: 30,
  /** Mutator note (value = MutatorId): Mirror Match rotation, Pinata burst. */
  Mutator: 31,
  /** Gauntlet Run flow: value = GauntletEvent code. */
  Gauntlet: 32,
  /** Storm Spire lightning: value 0 warning ring (x,y,z, radius in x2), 1 bolt lands. */
  Lightning: 33,
  /** Core Heist / King of the Spire: value = ObjEvent code (objectives.ts). */
  Objective: 34,
} as const;
export type CombatEventType = (typeof CombatEventType)[keyof typeof CombatEventType];

export const EventFlag = {
  Head: 1,
  Air: 2,
  Telefrag: 4,
  First: 8,
  Suicide: 16,
  Power: 32,
  Env: 64,
} as const;

export interface CombatEvent {
  type: CombatEventType;
  /** Attacker / actor fighter id (-1 for none). */
  a: number;
  /** Victim / target fighter id (-1 for none). */
  b: number;
  weapon: number;
  value: number;
  flags: number;
  x: number;
  y: number;
  z: number;
  x2: number;
  y2: number;
  z2: number;
}

/** Team display names; colour-blind palettes rewrite them in place (ORANGE/BLUE, ...). */
export const TEAM_NAMES = ['RED', 'BLUE'];

export const ItemCode = { Weapon: 1, Health: 2, Mega: 3, Armor: 4, Ammo: 5, Powerup: 6, Crate: 7, Super: 8 } as const;

/** A pickup on the map at runtime. */
export interface ItemState {
  code: number;
  /** Weapon id for weapons, power-up id for power-ups. */
  sub: number;
  x: number;
  y: number;
  z: number;
  /** Seconds until it is back; 0 = available. */
  respawnT: number;
  /** Temporary item (Spectacle drop): it vanishes when taken or when `life` runs out. */
  temp?: boolean;
  life?: number;
  /** Temp items with this set (Chaos Crates) come back after `respawn` seconds instead
   *  of vanishing when taken. */
  respawn?: number;
  /** Home position (items pulled by a Gravity Knot drift back after it closes). */
  hx?: number;
  hy?: number;
  hz?: number;
}
