/**
 * Button glyph labels per device, so prompts swap instantly when the player switches
 * device. Text labels for now; icon sprites can replace these later.
 */
import { Action, type DeviceKind } from './actions';
import { PadButton, type Bindings } from './bindings';

const PAD_NAMES: Record<number, string> = {
  [PadButton.A]: 'A',
  [PadButton.B]: 'B',
  [PadButton.X]: 'X',
  [PadButton.Y]: 'Y',
  [PadButton.LB]: 'LB',
  [PadButton.RB]: 'RB',
  [PadButton.LT]: 'LT',
  [PadButton.RT]: 'RT',
  [PadButton.View]: 'View',
  [PadButton.Menu]: 'Menu',
  [PadButton.LS]: 'LS',
  [PadButton.RS]: 'RS',
  [PadButton.DUp]: 'D-pad up',
  [PadButton.DDown]: 'D-pad down',
  [PadButton.DLeft]: 'D-pad left',
  [PadButton.DRight]: 'D-pad right',
};

const MOUSE_NAMES: Record<number, string> = { 0: 'Left click', 1: 'Middle click', 2: 'Right click' };

const TOUCH_NAMES: Partial<Record<Action, string>> = {
  [Action.Fire]: 'Fire button',
  [Action.AltFire]: 'Alt button',
  [Action.Jump]: 'Jump button',
  [Action.Crouch]: 'Slide button',
  [Action.Dodge]: 'Dodge button',
  [Action.Blink]: 'Blink button',
  [Action.WeaponWheel]: 'Wheel button',
  [Action.Pause]: 'Menu icon',
  [Action.Scores]: 'Scores icon',
};

/** "KeyW" -> "W", "ControlLeft" -> "Ctrl", "Space" -> "Space". */
export function keyLabel(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Arrow')) return code.slice(5) + ' arrow';
  const map: Record<string, string> = {
    ControlLeft: 'Ctrl',
    ControlRight: 'Right Ctrl',
    ShiftLeft: 'Shift',
    ShiftRight: 'Right Shift',
    AltLeft: 'Alt',
    Escape: 'Esc',
  };
  return map[code] ?? code;
}

export function glyphFor(action: Action, device: DeviceKind, b: Bindings): string {
  if (device === 'touch') return TOUCH_NAMES[action] ?? '-';
  if (device === 'gamepad') {
    for (const [btn, a] of Object.entries(b.padButtons)) if (a === action) return PAD_NAMES[Number(btn)] ?? `Button ${btn}`;
    return '-';
  }
  const keys: string[] = [];
  for (const [code, a] of Object.entries(b.keys)) if (a === action) keys.push(keyLabel(code));
  for (const [btn, a] of Object.entries(b.mouseButtons)) if (a === action) keys.push(MOUSE_NAMES[Number(btn)] ?? `Mouse ${btn}`);
  return keys.length ? keys.join(' / ') : '-';
}

export function moveGlyph(device: DeviceKind): string {
  return device === 'gamepad' ? 'Left stick' : device === 'touch' ? 'Left thumb' : 'WASD';
}

export function lookGlyph(device: DeviceKind): string {
  return device === 'gamepad' ? 'Right stick' : device === 'touch' ? 'Drag right side' : 'Mouse';
}
