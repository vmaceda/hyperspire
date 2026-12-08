/**
 * The eight bot personalities (PROMPT.md, "Bots and enemy AI"), as data.
 *
 * A personality biases the shared utility brain; it never gets abilities a player
 * does not have. Three favourite weapons (Swarm Hive, Gravity Knot, Echo Repeater)
 * arrive in Phase 5; until then those bots use the stand-in named in `favourite`, and
 * `phase5Favourite` records the intended one.
 *
 * Taunts are original, short and good-natured. They appear in the kill feed only.
 */
import { WeaponId } from '../game/combat/config';

export interface Personality {
  id: string;
  name: string;
  /** One-line summary for the scoreboard tooltip and docs. */
  role: string;
  favourite: WeaponId;
  phase5Favourite?: string;
  /** 0..1: how much the bot wants to fight rather than collect or hold. */
  aggression: number;
  /** Distance (m) the bot tries to fight at. */
  range: number;
  /** 0..1: weight on health, armour and weapon pickups. */
  itemFocus: number;
  /** 0..1: weight on power-ups (with tier >= 5 it also times them). */
  powerupFocus: number;
  /** 0..1: how often it jumps, double jumps and wall-dodges while moving. */
  airTime: number;
  /** 0..1: preference for high ground (tower roofs, perches). */
  perch: number;
  /** 0..1: approach from the side rather than head-on. */
  flank: number;
  /** 0..1: how much it strafes in a fight (Brick walks straight in). */
  strafe: number;
  /** Chance to taunt after a frag. */
  tauntRate: number;
  /** Chance per minute to hop off a ledge on purpose (The Intern). */
  clumsy: number;
  /** Jumps around after a frag. */
  celebrates: boolean;
  /** Signature behaviour switch, read by the brain. */
  signature: 'shotgunJump' | 'prismAmbush' | 'bankSaws' | 'overloadBait' | 'airChains' | 'closeIn' | 'cloakFlank' | 'clown';
  taunts: string[];
}

export const PERSONALITIES: Personality[] = [
  {
    id: 'vex',
    name: 'Vex Halloran',
    role: 'Reckless rusher',
    favourite: WeaponId.Doorbreaker,
    aggression: 0.95,
    range: 4,
    itemFocus: 0.3,
    powerupFocus: 0.5,
    airTime: 0.45,
    perch: 0,
    flank: 0,
    strafe: 0.6,
    tauntRate: 0.45,
    clumsy: 0,
    celebrates: false,
    signature: 'shotgunJump',
    taunts: ['Knock knock.', 'Door was open anyway.', 'Too slow, friend!', 'Again! Again!'],
  },
  {
    id: 'byte',
    name: 'Mother Byte',
    role: 'Patient sniper',
    favourite: WeaponId.PrismRail,
    aggression: 0.35,
    range: 32,
    itemFocus: 0.5,
    powerupFocus: 0.4,
    airTime: 0.1,
    perch: 1,
    flank: 0.1,
    strafe: 0.4,
    tauntRate: 0.3,
    clumsy: 0,
    celebrates: false,
    signature: 'prismAmbush',
    taunts: ['Sit still, dear.', 'I saw you leave home.', 'Patience pays.', 'Mind the light.'],
  },
  {
    id: 'sprocket',
    name: 'Sprocket',
    role: 'Hyperactive trickster',
    favourite: WeaponId.Buzzhound,
    aggression: 0.7,
    range: 11,
    itemFocus: 0.4,
    powerupFocus: 0.5,
    airTime: 0.7,
    perch: 0.1,
    flank: 0.5,
    strafe: 1,
    tauntRate: 1,
    clumsy: 0,
    celebrates: true,
    signature: 'bankSaws',
    taunts: ['Bonk! Ha!', 'Did you see that bounce?!', 'Zip zip zip!', 'Catch! Oh. You did.', 'Wheee!'],
  },
  {
    id: 'oyelaran',
    name: 'Grandmaster Oyelaran',
    role: 'Item controller',
    favourite: WeaponId.ArcLance,
    aggression: 0.5,
    range: 14,
    itemFocus: 1,
    powerupFocus: 1,
    airTime: 0.15,
    perch: 0.3,
    flank: 0.2,
    strafe: 0.7,
    tauntRate: 0.35,
    clumsy: 0,
    celebrates: false,
    signature: 'overloadBait',
    taunts: ['Check.', 'The clock was mine.', 'Every timer, every time.', 'A lesson, gently given.'],
  },
  {
    id: 'juno',
    name: 'Juno Static',
    role: 'Air acrobat',
    favourite: WeaponId.Buzzhound,
    phase5Favourite: 'Swarm Hive',
    aggression: 0.7,
    range: 12,
    itemFocus: 0.4,
    powerupFocus: 0.6,
    airTime: 1,
    perch: 0.3,
    flank: 0.4,
    strafe: 0.9,
    tauntRate: 0.4,
    clumsy: 0,
    celebrates: false,
    signature: 'airChains',
    taunts: ['Ground is for walking.', 'Look up!', 'Floor? Never met her.', 'Up here, sweetheart.'],
  },
  {
    id: 'brick',
    name: 'Brick',
    role: 'Tank',
    favourite: WeaponId.Doorbreaker,
    phase5Favourite: 'Gravity Knot',
    aggression: 0.85,
    range: 3,
    itemFocus: 0.7,
    powerupFocus: 0.4,
    airTime: 0,
    perch: 0,
    flank: 0,
    strafe: 0.1,
    tauntRate: 0.3,
    clumsy: 0,
    celebrates: false,
    signature: 'closeIn',
    taunts: ['Brick.', 'Hello.', 'Closer is better.', 'You bounced.'],
  },
  {
    id: 'lumen',
    name: 'Lumen Ash',
    role: 'Ghost',
    favourite: WeaponId.Tally,
    phase5Favourite: 'Echo Repeater',
    aggression: 0.55,
    range: 9,
    itemFocus: 0.5,
    powerupFocus: 0.8,
    airTime: 0.25,
    perch: 0.2,
    flank: 1,
    strafe: 0.8,
    tauntRate: 0.25,
    clumsy: 0,
    celebrates: false,
    signature: 'cloakFlank',
    taunts: ['Behind you. Still.', 'Boo.', 'You were looking the other way.', 'Gone again.'],
  },
  {
    id: 'intern',
    name: 'The Intern',
    role: 'Comic relief',
    favourite: WeaponId.Tally,
    aggression: 0.5,
    range: 10,
    itemFocus: 0.4,
    powerupFocus: 0.4,
    airTime: 0.5,
    perch: 0.1,
    flank: 0.1,
    strafe: 0.6,
    tauntRate: 0.8,
    clumsy: 0.6,
    celebrates: true,
    signature: 'clown',
    taunts: ['I did it! Mom, I did it!', 'Is this on my review?', 'Wait, that counts?', 'Coffee run later?', 'Promotion incoming!'],
  },
];

/** Bots past the eighth (11 bots in a 12-player Frenzy): name and personality index. */
export const EXTRA_BOTS: { name: string; personality: number }[] = [
  { name: 'Sprocket Mk II', personality: 2 },
  { name: 'Brick Junior', personality: 5 },
  { name: 'Intern #2', personality: 7 },
];
