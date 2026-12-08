/**
 * InputCollector: the device-independent heart of the input layer.
 *
 * Device adapters (keyboard/mouse, gamepad, touch) write raw state into this object
 * at whatever rate their events arrive. Once per simulation tick, `sampleTick` turns
 * that raw state into one InputFrame of game actions.
 *
 * Contains no DOM code, so it is fully unit-testable.
 *
 * Timing rules:
 * - A button pressed and released between two ticks still produces `pressed` (and
 *   `released`) on the next tick, so quick taps are never lost.
 * - Mouse and touch-drag look deltas accumulate between ticks and are consumed whole
 *   by the next tick. `pendingLook` exposes the unconsumed part so the renderer can
 *   show it immediately (zero added look latency without breaking determinism).
 * - Stick look is a rate (degrees per second) and is integrated over the tick's dt.
 */
import { Action, bit, type DeviceKind, type InputFrame } from './actions';
import type { Bindings } from './bindings';
import { clampUnit, shapeStick, type Vec2Out } from './shaping';
import { mouseRadiansPerCount, type InputTunables } from '../core/config';

const DEG = Math.PI / 180;

export class InputCollector {
  // Keyboard and mouse
  readonly keysDown = new Set<string>();
  mouseButtons = 0; // bitmask by MouseEvent.button
  mouseDX = 0; // accumulated counts since last tick
  mouseDY = 0;
  wheelSteps = 0; // +1 per notch down (next weapon), -1 up

  // Gamepad (written by the poller each frame)
  padConnected = false;
  readonly padAxes = new Float32Array(4); // lx, ly, rx, ry (raw, y down positive)
  padButtons = 0; // bitmask by standard button index (digital, triggers thresholded)

  // Touch
  touchMoveX = 0; // already in -1..1, y forward positive
  touchMoveY = 0;
  touchLookDX = 0; // accumulated CSS pixels since last tick
  touchLookDY = 0;
  touchHeld = 0; // action bitmask from on-screen buttons

  lastDevice: DeviceKind = 'kbm';

  private latchPressed = 0;
  private latchReleased = 0;
  private prevHeld = 0;
  private prevSourceHeld = 0;
  private readonly tmp: Vec2Out = { x: 0, y: 0 };

  /** Bindings compiled to flat lookup tables (action index or -1) for allocation-free polling. */
  private readonly mouseMap = new Int8Array(8).fill(-1);
  private readonly padMap = new Int8Array(32).fill(-1);
  private bindings!: Bindings;

  constructor(
    bindings: Bindings,
    public tunables: InputTunables,
  ) {
    this.setBindings(bindings);
  }

  getBindings(): Bindings {
    return this.bindings;
  }

  /** Install (or re-install after a rebind) a bindings table. */
  setBindings(b: Bindings): void {
    this.bindings = b;
    this.mouseMap.fill(-1);
    this.padMap.fill(-1);
    for (const [btn, a] of Object.entries(b.mouseButtons)) this.mouseMap[Number(btn)] = a;
    for (const [btn, a] of Object.entries(b.padButtons)) this.padMap[Number(btn)] = a;
    this.refreshEdges();
  }

  // ---- Device adapter entry points -------------------------------------------------

  keyDown(code: string): void {
    this.lastDevice = 'kbm';
    if (this.keysDown.has(code)) return; // ignore key repeat
    this.keysDown.add(code);
    this.refreshEdges();
  }

  keyUp(code: string): void {
    this.keysDown.delete(code);
    this.refreshEdges();
  }

  mouseDown(button: number): void {
    this.lastDevice = 'kbm';
    this.mouseButtons |= 1 << button;
    this.refreshEdges();
  }

  mouseUp(button: number): void {
    this.mouseButtons &= ~(1 << button);
    this.refreshEdges();
  }

  mouseMove(dx: number, dy: number): void {
    if (dx === 0 && dy === 0) return;
    this.lastDevice = 'kbm';
    this.mouseDX += dx;
    this.mouseDY += dy;
  }

  wheel(steps: number): void {
    this.lastDevice = 'kbm';
    this.wheelSteps += steps;
  }

  /** Called by the gamepad poller once per display frame. */
  padState(axes: ArrayLike<number>, buttonsMask: number, connected: boolean): void {
    this.padConnected = connected;
    const t = this.tunables;
    let active = buttonsMask !== 0 && buttonsMask !== this.padButtons;
    for (let i = 0; i < 4; i++) {
      const v = axes[i] ?? 0;
      this.padAxes[i] = v;
    }
    if (Math.hypot(this.padAxes[0]!, this.padAxes[1]!) > t.padInnerDeadzone + 0.1) active = true;
    if (Math.hypot(this.padAxes[2]!, this.padAxes[3]!) > t.padInnerDeadzone + 0.1) active = true;
    this.padButtons = buttonsMask;
    if (active) this.lastDevice = 'gamepad';
    this.refreshEdges();
  }

  touchMove(x: number, y: number): void {
    this.lastDevice = 'touch';
    this.touchMoveX = x;
    this.touchMoveY = y;
  }

  touchLook(dx: number, dy: number): void {
    this.lastDevice = 'touch';
    this.touchLookDX += dx;
    this.touchLookDY += dy;
  }

  touchButton(action: Action, down: boolean): void {
    this.lastDevice = 'touch';
    if (down) this.touchHeld |= bit(action);
    else this.touchHeld &= ~bit(action);
    this.refreshEdges();
  }

  /** Forget everything held (window blur, pointer-lock loss, device switch). */
  releaseAll(): void {
    this.keysDown.clear();
    this.mouseButtons = 0;
    this.touchHeld = 0;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.refreshEdges();
  }

  // ---- Derived state -----------------------------------------------------------------

  /** Union of actions held across every device right now. */
  heldActions(): number {
    const b = this.bindings;
    let held = this.touchHeld;
    for (const code of this.keysDown) {
      const a = b.keys[code];
      if (a !== undefined) held |= bit(a);
    }
    for (let i = 0; i < this.mouseMap.length; i++) {
      const a = this.mouseMap[i]!;
      if (a >= 0 && this.mouseButtons & (1 << i)) held |= 1 << a;
    }
    for (let i = 0; i < this.padMap.length; i++) {
      const a = this.padMap[i]!;
      if (a >= 0 && this.padButtons & (1 << i)) held |= 1 << a;
    }
    return held;
  }

  /** Track edges as they happen so taps between ticks are latched. */
  private refreshEdges(): void {
    const held = this.heldActions();
    this.latchPressed |= held & ~this.prevSourceHeld;
    this.latchReleased |= this.prevSourceHeld & ~held;
    this.prevSourceHeld = held;
  }

  /** Look change not yet consumed by a tick, in radians (for zero-latency rendering). */
  pendingLook(out: { yaw: number; pitch: number }): { yaw: number; pitch: number } {
    const t = this.tunables;
    const rpc = mouseRadiansPerCount(t.mouseCmPer360, t.mouseDpi);
    const inv = t.invertY ? -1 : 1;
    out.yaw = -this.mouseDX * rpc - this.touchLookDX * t.touchLookDegPerPx * DEG;
    out.pitch = (-this.mouseDY * rpc - this.touchLookDY * t.touchLookDegPerPx * DEG) * inv;
    return out;
  }

  /** Build the InputFrame for one simulation tick of length `dt` seconds. */
  sampleTick(dt: number, out: InputFrame): InputFrame {
    const t = this.tunables;
    const b = this.bindings;

    // Movement: keyboard, stick and touch stick are summed, then clamped to unit length.
    let mx = 0;
    let my = 0;
    if (this.anyDown(b.moveKeys.right)) mx += 1;
    if (this.anyDown(b.moveKeys.left)) mx -= 1;
    if (this.anyDown(b.moveKeys.forward)) my += 1;
    if (this.anyDown(b.moveKeys.back)) my -= 1;

    const s = shapeStick(this.padAxes[0]!, this.padAxes[1]!, t.padInnerDeadzone, t.padOuterDeadzone, 1, this.tmp);
    mx += s.x;
    my -= s.y; // stick up is negative y
    mx += this.touchMoveX;
    my += this.touchMoveY;
    this.tmp.x = mx;
    this.tmp.y = my;
    clampUnit(this.tmp);
    out.moveX = this.tmp.x;
    out.moveY = this.tmp.y;

    // Look: consume accumulated mouse/touch deltas, integrate stick rate.
    this.pendingLook(this.lookTmp);
    let yaw = this.lookTmp.yaw;
    let pitch = this.lookTmp.pitch;
    this.mouseDX = this.mouseDY = 0;
    this.touchLookDX = this.touchLookDY = 0;

    const r = shapeStick(this.padAxes[2]!, this.padAxes[3]!, t.padInnerDeadzone, t.padOuterDeadzone, t.padCurve, this.tmp);
    const inv = t.invertY ? -1 : 1;
    yaw += -r.x * t.padYawRate * DEG * dt;
    pitch += -r.y * t.padPitchRate * DEG * dt * inv;
    out.lookYaw = yaw;
    out.lookPitch = pitch;

    // Buttons.
    const held = this.heldActions();
    out.held = held;
    out.pressed = this.latchPressed | (held & ~this.prevHeld);
    out.released = this.latchReleased | (this.prevHeld & ~held);
    this.latchPressed = 0;
    this.latchReleased = 0;
    this.prevHeld = held;

    // Mouse wheel becomes one Next/Prev press per tick until drained.
    if (this.wheelSteps > 0) {
      out.pressed |= bit(Action.NextWeapon);
      this.wheelSteps--;
    } else if (this.wheelSteps < 0) {
      out.pressed |= bit(Action.PrevWeapon);
      this.wheelSteps++;
    }

    out.device = this.lastDevice;
    return out;
  }

  private anyDown(codes: readonly string[]): boolean {
    for (let i = 0; i < codes.length; i++) if (this.keysDown.has(codes[i]!)) return true;
    return false;
  }

  private readonly lookTmp = { yaw: 0, pitch: 0 };
}
