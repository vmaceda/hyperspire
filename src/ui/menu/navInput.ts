/**
 * Menu navigation input: turns keyboard keys, gamepad buttons and sticks (including
 * Xbox Edge's keyboard-style "Gamepad*" keys) into a small set of commands.
 *
 * Pure logic (no DOM), so the repeat timing is unit-tested. Held directions repeat
 * after `delay` seconds every `rate` seconds, like a console menu.
 */
import { PadButton } from '../../input/bindings';

export type NavCmd = 'up' | 'down' | 'left' | 'right' | 'accept' | 'back' | 'prevTab' | 'nextTab' | 'menu';

/** KeyboardEvent.code or .key -> command. Xbox Edge sends key = "GamepadA" etc. in keyboard emulation. */
export const NAV_KEYS: Record<string, NavCmd> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
  Enter: 'accept',
  NumpadEnter: 'accept',
  Space: 'accept',
  Escape: 'back',
  Backspace: 'back',
  KeyQ: 'prevTab',
  KeyE: 'nextTab',
  PageUp: 'prevTab',
  PageDown: 'nextTab',
  GamepadA: 'accept',
  GamepadB: 'back',
  GamepadDPadUp: 'up',
  GamepadDPadDown: 'down',
  GamepadDPadLeft: 'left',
  GamepadDPadRight: 'right',
  GamepadLeftThumbstickUp: 'up',
  GamepadLeftThumbstickDown: 'down',
  GamepadLeftThumbstickLeft: 'left',
  GamepadLeftThumbstickRight: 'right',
  GamepadLeftShoulder: 'prevTab',
  GamepadRightShoulder: 'nextTab',
  GamepadMenu: 'menu',
  GamepadView: 'back',
};

/** Commands that repeat while held. */
const REPEATS: ReadonlySet<NavCmd> = new Set(['up', 'down', 'left', 'right']);

const PAD_MAP: [number, NavCmd][] = [
  [PadButton.DUp, 'up'],
  [PadButton.DDown, 'down'],
  [PadButton.DLeft, 'left'],
  [PadButton.DRight, 'right'],
  [PadButton.A, 'accept'],
  [PadButton.B, 'back'],
  [PadButton.LB, 'prevTab'],
  [PadButton.RB, 'nextTab'],
  [PadButton.Menu, 'menu'],
];

export class PadNav {
  /** Seconds before a held direction starts repeating, then seconds between repeats. */
  delay = 0.38;
  rate = 0.09;
  /** Stick deflection that counts as a direction (with hysteresis below it). */
  stickOn = 0.55;
  stickOff = 0.35;
  private prevButtons = 0;
  private held: NavCmd | null = null;
  private heldT = 0;
  private nextRepeat = 0;
  private stickDir: NavCmd | null = null;
  /** Ignore everything until all buttons are released (opening a menu with A held). */
  private waitRelease = true;

  /**
   * One display frame. `buttons` is the standard-mapping bitmask, `lx/ly` the left stick.
   * Calls `out` for each command this frame.
   */
  update(dt: number, buttons: number, lx: number, ly: number, out: (c: NavCmd) => void): void {
    if (this.waitRelease) {
      if (buttons !== 0) return;
      this.waitRelease = false;
      this.prevButtons = 0;
    }
    const pressed = buttons & ~this.prevButtons;
    this.prevButtons = buttons;
    for (const [b, c] of PAD_MAP) if (pressed & (1 << b)) out(c);

    // Stick as a d-pad, with hysteresis so it does not chatter at the threshold.
    const m = Math.hypot(lx, ly);
    let dir: NavCmd | null = this.stickDir;
    if (m < this.stickOff) dir = null;
    else if (m > this.stickOn || dir) dir = Math.abs(lx) > Math.abs(ly) ? (lx > 0 ? 'right' : 'left') : ly > 0 ? 'down' : 'up';
    if (dir && dir !== this.stickDir) out(dir);
    this.stickDir = dir;

    // Repeat for whichever direction is held (d-pad first, then stick).
    let heldDir: NavCmd | null = null;
    for (const [b, c] of PAD_MAP) if (REPEATS.has(c) && buttons & (1 << b)) heldDir = c;
    heldDir ??= dir;
    if (heldDir !== this.held) {
      this.held = heldDir;
      this.heldT = 0;
      this.nextRepeat = this.delay;
      return;
    }
    if (!heldDir) return;
    // Cap one frame's contribution so a single hitch (a long frame, a GC pause) cannot
    // turn a tap into a tap plus repeats: only time actually spent across frames counts.
    this.heldT += Math.min(dt, 0.1);
    while (this.heldT >= this.nextRepeat) {
      out(heldDir);
      this.nextRepeat += this.rate;
    }
  }

  /** Swallow input until every button is up (call when a menu opens). */
  reset(): void {
    this.waitRelease = true;
    this.held = null;
    this.stickDir = null;
  }
}

/** Map a keyboard event to a command (code first, then key for Xbox Edge's Gamepad* keys). */
export function navFromKey(code: string, key: string): NavCmd | null {
  return NAV_KEYS[key] ?? NAV_KEYS[code] ?? null;
}
