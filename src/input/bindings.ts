/**
 * Default, remappable bindings from physical inputs to actions.
 * Keyboard uses KeyboardEvent.code (layout independent: "KeyW" is W on QWERTY and Z on AZERTY).
 * Gamepad uses W3C "standard" mapping button indices (Xbox layout).
 */
import { Action } from './actions';

export const PadButton = {
  A: 0,
  B: 1,
  X: 2,
  Y: 3,
  LB: 4,
  RB: 5,
  LT: 6,
  RT: 7,
  View: 8,
  Menu: 9,
  LS: 10,
  RS: 11,
  DUp: 12,
  DDown: 13,
  DLeft: 14,
  DRight: 15,
  Guide: 16,
} as const;

export interface Bindings {
  /** KeyboardEvent.code -> action. */
  keys: Record<string, Action>;
  /** Movement keys. */
  moveKeys: { forward: string[]; back: string[]; left: string[]; right: string[] };
  /** MouseEvent.button -> action. */
  mouseButtons: Record<number, Action>;
  /** Standard-mapping gamepad button index -> action. */
  padButtons: Record<number, Action>;
}

export function defaultBindings(): Bindings {
  return {
    keys: {
      Space: Action.Jump,
      ControlLeft: Action.Crouch,
      KeyC: Action.Crouch,
      ShiftLeft: Action.Dodge,
      KeyQ: Action.Blink,
      KeyV: Action.Melee,
      Tab: Action.Scores,
      Escape: Action.Pause,
    },
    moveKeys: {
      // The Gamepad* entries are Xbox Edge's emulated left stick (key events, no code).
      forward: ['KeyW', 'ArrowUp', 'GamepadLeftThumbstickUp'],
      back: ['KeyS', 'ArrowDown', 'GamepadLeftThumbstickDown'],
      left: ['KeyA', 'ArrowLeft', 'GamepadLeftThumbstickLeft'],
      right: ['KeyD', 'ArrowRight', 'GamepadLeftThumbstickRight'],
    },
    mouseButtons: { 0: Action.Fire, 2: Action.AltFire },
    padButtons: {
      [PadButton.A]: Action.Jump,
      [PadButton.B]: Action.Crouch,
      [PadButton.X]: Action.Blink,
      [PadButton.Y]: Action.WeaponWheel,
      [PadButton.LB]: Action.Dodge,
      [PadButton.RB]: Action.NextWeapon,
      [PadButton.LT]: Action.AltFire,
      [PadButton.RT]: Action.Fire,
      [PadButton.View]: Action.Scores,
      [PadButton.Menu]: Action.Pause,
      [PadButton.RS]: Action.Melee,
    },
  };
}

/** Rebind a keyboard key. Removes any other key bound to the same action first. */
export function rebindKey(b: Bindings, action: Action, code: string): void {
  for (const k of Object.keys(b.keys)) if (b.keys[k] === action) delete b.keys[k];
  for (const k of Object.keys(b.mouseButtons)) if (b.mouseButtons[Number(k)] === action) delete b.mouseButtons[Number(k)];
  for (const d of Object.keys(b.moveKeys) as (keyof Bindings['moveKeys'])[]) b.moveKeys[d] = b.moveKeys[d].filter((c) => c !== code);
  b.keys[code] = action;
}

export function rebindPad(b: Bindings, action: Action, button: number): void {
  for (const k of Object.keys(b.padButtons)) if (b.padButtons[Number(k)] === action) delete b.padButtons[Number(k)];
  b.padButtons[button] = action;
}

/** Rebind a mouse button (and drop any key or other mouse button on the same action). */
export function rebindMouse(b: Bindings, action: Action, button: number): void {
  for (const k of Object.keys(b.keys)) if (b.keys[k] === action) delete b.keys[k];
  for (const k of Object.keys(b.mouseButtons)) if (b.mouseButtons[Number(k)] === action) delete b.mouseButtons[Number(k)];
  b.mouseButtons[button] = action;
}

/** Rebind a movement direction to one key (a key used for an action is freed). */
export function rebindMove(b: Bindings, dir: keyof Bindings['moveKeys'], code: string): void {
  delete b.keys[code];
  for (const d of Object.keys(b.moveKeys) as (keyof Bindings['moveKeys'])[]) b.moveKeys[d] = b.moveKeys[d].filter((c) => c !== code);
  // Keep Xbox Edge's emulated stick keys bound.
  b.moveKeys[dir] = [code, ...b.moveKeys[dir].filter((c) => c.startsWith('Gamepad'))];
}
