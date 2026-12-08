/**
 * Game actions: the only thing the simulation ever sees. Physical devices
 * (keyboard, mouse, gamepad, touch) are mapped to these by the input layer.
 */

export const Action = {
  Fire: 0,
  AltFire: 1,
  Jump: 2,
  Crouch: 3,
  Dodge: 4,
  Blink: 5,
  NextWeapon: 6,
  PrevWeapon: 7,
  WeaponWheel: 8,
  Melee: 9,
  Scores: 10,
  Pause: 11,
} as const;
export type Action = (typeof Action)[keyof typeof Action];

export const ACTION_NAMES: Record<Action, string> = {
  [Action.Fire]: 'Fire',
  [Action.AltFire]: 'Alt fire',
  [Action.Jump]: 'Jump',
  [Action.Crouch]: 'Slide / crouch',
  [Action.Dodge]: 'Dodge',
  [Action.Blink]: 'Blink Disc',
  [Action.NextWeapon]: 'Next weapon',
  [Action.PrevWeapon]: 'Previous weapon',
  [Action.WeaponWheel]: 'Weapon wheel',
  [Action.Melee]: 'Melee',
  [Action.Scores]: 'Scores',
  [Action.Pause]: 'Pause',
};

export const ACTION_COUNT = 12;

export type DeviceKind = 'kbm' | 'gamepad' | 'touch';

/**
 * Input for exactly one simulation tick. Plain data, so it can be recorded for
 * replays, sent over the network, and fed to the sim in tests.
 */
export interface InputFrame {
  /** Strafe, -1 (left) .. 1 (right). */
  moveX: number;
  /** Forward, -1 (back) .. 1 (forward). */
  moveY: number;
  /** Yaw change this tick, radians (positive = turn left / counter-clockwise from above). */
  lookYaw: number;
  /** Pitch change this tick, radians (positive = look up). */
  lookPitch: number;
  /** Bitmask of actions currently held (bit = 1 << Action). */
  held: number;
  /** Bitmask of actions pressed since the previous tick (never lost between ticks). */
  pressed: number;
  /** Bitmask of actions released since the previous tick. */
  released: number;
  /**
   * Dodge direction from a double-tap or swipe, in move space (x strafe, y forward).
   * Zero when the dodge came from a plain Dodge button: the sim then uses the move
   * input, or forward if there is none.
   */
  dodgeX: number;
  dodgeY: number;
  /** Weapon slot picked directly this tick (number keys, wheel, HUD tap); 0 = none. */
  weapon: number;
  /** The device that produced the most recent input. */
  device: DeviceKind;
}

export function emptyFrame(): InputFrame {
  return { moveX: 0, moveY: 0, lookYaw: 0, lookPitch: 0, held: 0, pressed: 0, released: 0, dodgeX: 0, dodgeY: 0, weapon: 0, device: 'kbm' };
}

export function copyFrame(src: InputFrame, dst: InputFrame): InputFrame {
  dst.moveX = src.moveX;
  dst.moveY = src.moveY;
  dst.lookYaw = src.lookYaw;
  dst.lookPitch = src.lookPitch;
  dst.held = src.held;
  dst.pressed = src.pressed;
  dst.released = src.released;
  dst.dodgeX = src.dodgeX;
  dst.dodgeY = src.dodgeY;
  dst.weapon = src.weapon ?? 0;
  dst.device = src.device;
  return dst;
}

export const bit = (a: Action): number => 1 << a;
export const isHeld = (f: InputFrame, a: Action): boolean => (f.held & bit(a)) !== 0;
export const wasPressed = (f: InputFrame, a: Action): boolean => (f.pressed & bit(a)) !== 0;
export const wasReleased = (f: InputFrame, a: Action): boolean => (f.released & bit(a)) !== 0;
