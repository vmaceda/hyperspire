/**
 * Gamepad adapter (W3C Gamepad API, "standard" mapping = Xbox layout).
 * Polled once per display frame. Uses the first connected pad; any pad can take
 * over by pressing a button.
 */
import type { InputCollector } from '../collector';

export class GamepadDevice {
  private activeIndex = -1;
  private readonly axes = new Float32Array(4);
  private readonly ac = new AbortController();

  constructor(private readonly c: InputCollector) {
    // Microsoft Edge on Xbox maps the controller to a mouse cursor by default.
    // Opting out gives the page real gamepad input.
    const nav = navigator as Navigator & { gamepadInputEmulation?: string };
    if ('gamepadInputEmulation' in nav) {
      try {
        nav.gamepadInputEmulation = 'gamepad';
      } catch {
        /* read-only on some builds */
      }
    }
    window.addEventListener(
      'gamepaddisconnected',
      (e) => {
        if (e.gamepad.index === this.activeIndex) this.activeIndex = -1;
      },
      { signal: this.ac.signal },
    );
  }

  poll(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let pad: Gamepad | null = null;

    // Switch to whichever pad presses a button; otherwise keep the current one.
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      if (!p || !p.connected) continue;
      if (this.activeIndex < 0) this.activeIndex = p.index;
      if (p.index !== this.activeIndex && p.buttons.some((b) => b.pressed)) this.activeIndex = p.index;
      if (p.index === this.activeIndex) pad = p;
    }

    if (!pad) {
      if (this.c.padConnected) {
        this.axes.fill(0);
        this.c.padState(this.axes, 0, false);
      }
      return;
    }

    for (let i = 0; i < 4; i++) this.axes[i] = pad.axes[i] ?? 0;
    const threshold = this.c.tunables.padTriggerThreshold;
    let mask = 0;
    for (let i = 0; i < pad.buttons.length && i < 31; i++) {
      const b = pad.buttons[i]!;
      // Triggers (6, 7) are analogue: treat as pressed past the threshold.
      const down = i === 6 || i === 7 ? b.value > threshold : b.pressed;
      if (down) mask |= 1 << i;
    }
    this.c.padState(this.axes, mask, true);
  }

  /** Short rumble where the browser exposes a vibration actuator. */
  rumble(strong: number, weak: number, ms: number): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = this.activeIndex >= 0 ? pads[this.activeIndex] : null;
    const act = (pad as (Gamepad & { vibrationActuator?: GamepadHapticActuator }) | null)?.vibrationActuator;
    if (!act) return;
    void act
      .playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })
      .catch(() => undefined);
  }

  dispose(): void {
    this.ac.abort();
  }
}
