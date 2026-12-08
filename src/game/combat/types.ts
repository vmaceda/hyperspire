/**
 * Combat state: plain data only (no DOM, renderer or audio), so the same code runs in
 * the browser, in tests and on a future server.
 */
import type { PlayerState } from '../movement/player';
import { WEAPON_SLOTS, type WeaponId } from './config';

/** Everything combat knows about one contestant (the player or a drone/bot). */
export interface Fighter {
  id: number;
  name: string;
  /** -1 in free-for-all, 0 red, 1 blue. */
  team: number;
  bot: boolean;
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
}

export function makeFighter(id: number, name: string, team: number, bot: boolean, s: PlayerState): Fighter {
  return {
    id,
    name,
    team,
    bot,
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
  };
}

export const ProjKind = { Bolt: 1, Saw: 2, Orb: 3, Shard: 4 } as const;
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
}

/** A lingering area effect: the Arc Lance Overload storm. */
export interface AreaEffect {
  active: boolean;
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

export const ItemCode = { Weapon: 1, Health: 2, Mega: 3, Armor: 4, Ammo: 5, Powerup: 6 } as const;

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
}
