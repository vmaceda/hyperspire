/**
 * Movement tunables. Starting values from PROMPT.md "Movement system"; every value is
 * live-editable in the debug panel (F1 > Movement) and mirrored in DESIGN.md.
 *
 * "Feel needs a human": where a value is a matter of feel, two variants exist behind
 * a toggle (`dodgeVariant`, `airVariant`) so they can be compared in play.
 */

export type DodgeVariant = 'A' | 'B';
export type AirVariant = 'A' | 'B';

export interface DodgeProfile {
  /** Horizontal burst speed, m/s. */
  speed: number;
  /** Small vertical hop, m/s. */
  hop: number;
  /** Wall dodge: vertical launch, m/s. */
  wallHop: number;
}

export interface MovementTunables {
  gravity: number;

  // Ground
  runSpeed: number;
  groundAccel: number;
  friction: number;
  /** Below this speed, friction acts as if moving at this speed (quick, clean stops). */
  stopSpeed: number;
  crouchSpeed: number;

  // Air
  /** Fraction of ground accel available in the air (0.35 per the brief). */
  airAccelFraction: number;
  /** Air acceleration can raise horizontal speed up to this cap (strafe-jump gains). */
  airSpeedCap: number;

  // Jump
  jumpApex: number;
  coyoteTime: number;
  jumpBuffer: number;
  /** Double jump velocity as a fraction of the first jump's. */
  doubleJumpStrength: number;

  // Dodge
  dodgeVariant: DodgeVariant;
  dodgeA: DodgeProfile;
  dodgeB: DodgeProfile;
  dodgeCooldown: number;
  /** Max distance from a wall (m) at which an air dodge counts as a wall dodge. */
  wallDodgeReach: number;

  // Slide
  slideMinSpeed: number;
  slideMaxFlatTime: number;
  /** Slides end below this speed. */
  slideEndSpeed: number;
  /** Steering acceleration while sliding (m/s^2, perpendicular only). */
  slideSteer: number;

  // Mantle and step-up
  mantleMaxHeight: number;
  mantleDuration: number;
  stepHeight: number;

  // Capsule
  radius: number;
  standHeight: number;
  crouchHeight: number;
  eyeStand: number;
  eyeCrouch: number;
  /** Ground is any surface whose normal.y is at least this (45 degrees). */
  walkableNormalY: number;

  // Fall damage
  fallDamageMinHeight: number;
  fallDamagePerMetre: number;

  // Air variant: A = Quake-style strafe gains, B = direct steering (no strafe gains).
  airVariant: AirVariant;

  // Traversal objects
  boostRingImpulse: number;
  harpoonRange: number;
  harpoonAnchorConeDeg: number;
  harpoonPull: number;
  harpoonReel: number;
  harpoonMinRope: number;
  /** Speed multiplier applied on release when swinging fast (slingshot). */
  harpoonSlingshot: number;
  blinkThrowSpeed: number;
  blinkLifetime: number;
  blinkCooldown: number;
}

export const movementTunables: MovementTunables = {
  gravity: 20,

  runSpeed: 9.5,
  groundAccel: 80,
  friction: 8,
  stopSpeed: 2.5,
  crouchSpeed: 4.5,

  airAccelFraction: 0.35,
  airSpeedCap: 13,

  jumpApex: 1.25,
  coyoteTime: 0.1,
  jumpBuffer: 0.12,
  doubleJumpStrength: 0.7,

  dodgeVariant: 'A',
  dodgeA: { speed: 14, hop: 3, wallHop: 5 },
  dodgeB: { speed: 12, hop: 4.5, wallHop: 6.5 },
  dodgeCooldown: 0.35,
  wallDodgeReach: 0.35,

  slideMinSpeed: 6,
  slideMaxFlatTime: 1.0,
  slideEndSpeed: 3,
  slideSteer: 6,

  mantleMaxHeight: 1.2,
  mantleDuration: 0.25,
  stepHeight: 0.45,

  radius: 0.4,
  standHeight: 1.8,
  crouchHeight: 1.0,
  eyeStand: 1.62,
  eyeCrouch: 0.85,
  walkableNormalY: 0.7,

  fallDamageMinHeight: 8,
  fallDamagePerMetre: 6,

  airVariant: 'A',

  boostRingImpulse: 6,
  harpoonRange: 40,
  harpoonAnchorConeDeg: 9,
  harpoonPull: 50,
  harpoonReel: 7,
  harpoonMinRope: 2.5,
  harpoonSlingshot: 1.15,
  blinkThrowSpeed: 30,
  blinkLifetime: 8,
  blinkCooldown: 0.5,
};

export function dodgeProfile(t: MovementTunables): DodgeProfile {
  return t.dodgeVariant === 'A' ? t.dodgeA : t.dodgeB;
}

/** Initial jump velocity for the configured apex height: v = sqrt(2 g h). */
export function jumpVelocity(t: MovementTunables): number {
  return Math.sqrt(2 * t.gravity * t.jumpApex);
}
