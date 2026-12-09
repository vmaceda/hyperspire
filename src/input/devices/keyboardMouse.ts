/**
 * Keyboard and mouse adapter. Uses Pointer Lock for mouse look, requesting raw
 * (unadjusted, no OS acceleration) movement where the browser supports it.
 */
import type { InputCollector } from '../collector';
import { PadButton } from '../bindings';

/**
 * Xbox Edge with gamepad emulation left on sends controller input as keys named
 * "GamepadA" etc. (no `code`). Buttons map onto the controller bindings; the left stick
 * arrives as four keys and moves through the movement key bindings (see defaultBindings).
 */
const GAMEPAD_KEYS: Record<string, number> = {
  GamepadA: PadButton.A,
  GamepadB: PadButton.B,
  GamepadX: PadButton.X,
  GamepadY: PadButton.Y,
  GamepadLeftShoulder: PadButton.LB,
  GamepadRightShoulder: PadButton.RB,
  GamepadLeftTrigger: PadButton.LT,
  GamepadRightTrigger: PadButton.RT,
  GamepadView: PadButton.View,
  GamepadMenu: PadButton.Menu,
  GamepadLeftThumbstick: PadButton.LS,
  GamepadRightThumbstick: PadButton.RS,
  GamepadDPadUp: PadButton.DUp,
  GamepadDPadDown: PadButton.DDown,
  GamepadDPadLeft: PadButton.DLeft,
  GamepadDPadRight: PadButton.DRight,
};

/** Keys the browser must not act on while playing (scrolling, focus changes). */
const PREVENT_DEFAULT = new Set(['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ControlLeft']);

export class KeyboardMouseDevice {
  private readonly ac = new AbortController();

  constructor(
    private readonly c: InputCollector,
    private readonly lockTarget: HTMLElement,
  ) {
    const opts = { signal: this.ac.signal };
    window.addEventListener(
      'keydown',
      (e) => {
        if (isTypingTarget(e.target)) return;
        if (PREVENT_DEFAULT.has(e.code)) e.preventDefault();
        const pad = GAMEPAD_KEYS[e.key];
        if (pad !== undefined) {
          e.preventDefault();
          c.emulatedPad(pad, true);
          return;
        }
        if (!e.repeat) c.keyDown(e.code || e.key, e.timeStamp);
      },
      opts,
    );
    window.addEventListener(
      'keyup',
      (e) => {
        const pad = GAMEPAD_KEYS[e.key];
        if (pad !== undefined) c.emulatedPad(pad, false);
        else c.keyUp(e.code || e.key);
      },
      opts,
    );
    window.addEventListener('blur', () => c.releaseAll(), opts);

    lockTarget.addEventListener(
      'mousedown',
      (e) => {
        if (!this.locked) {
          void this.requestLock();
          return; // the click that grabs the mouse does not fire
        }
        c.mouseDown(e.button);
      },
      opts,
    );
    window.addEventListener('mouseup', (e) => c.mouseUp(e.button), opts);
    window.addEventListener(
      'mousemove',
      (e) => {
        if (this.locked) c.mouseMove(e.movementX, e.movementY);
      },
      opts,
    );
    lockTarget.addEventListener(
      'wheel',
      (e) => {
        if (!this.locked) return;
        e.preventDefault();
        c.wheel(Math.sign(e.deltaY));
      },
      { signal: this.ac.signal, passive: false },
    );
    lockTarget.addEventListener('contextmenu', (e) => e.preventDefault(), opts);
    document.addEventListener(
      'pointerlockchange',
      () => {
        if (!this.locked) c.releaseAll();
      },
      opts,
    );
  }

  get locked(): boolean {
    return document.pointerLockElement === this.lockTarget;
  }

  async requestLock(): Promise<void> {
    const el = this.lockTarget as HTMLElement & {
      requestPointerLock(options?: { unadjustedMovement?: boolean }): Promise<void> | void;
    };
    try {
      await el.requestPointerLock({ unadjustedMovement: true });
    } catch {
      // Raw input unsupported (e.g. some Linux and Safari builds): fall back to standard lock.
      try {
        await el.requestPointerLock();
      } catch {
        /* user gesture missing or lock refused; next click retries */
      }
    }
  }

  dispose(): void {
    this.ac.abort();
  }
}

function isTypingTarget(t: EventTarget | null): boolean {
  return t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement;
}
