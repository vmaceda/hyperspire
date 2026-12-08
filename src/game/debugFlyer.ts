/**
 * Debug fly camera: a free-flying kinematic body used by the Phase 0 test scene to
 * prove the loop and input layer. The real character controller replaces it in
 * Phase 1, but it follows the same rules: pure data, fixed-dt steps, no DOM.
 *
 * Axes: three.js convention, +Y up, camera looks down -Z at yaw 0.
 * Yaw grows counter-clockwise seen from above (turning left). Yaw is not wrapped,
 * so interpolation between ticks never jumps across +-PI.
 */
import { Action, isHeld, type InputFrame } from '../input/actions';
import type { FlyerTunables } from '../core/config';

const MAX_PITCH = (89 * Math.PI) / 180;

export interface FlyerState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  pitch: number;
}

export function makeFlyerState(x = 0, y = 2, z = 0): FlyerState {
  return { x, y, z, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0 };
}

export function copyFlyer(src: FlyerState, dst: FlyerState): void {
  dst.x = src.x;
  dst.y = src.y;
  dst.z = src.z;
  dst.vx = src.vx;
  dst.vy = src.vy;
  dst.vz = src.vz;
  dst.yaw = src.yaw;
  dst.pitch = src.pitch;
}

export class DebugFlyer {
  readonly cur: FlyerState;
  readonly prev: FlyerState;

  constructor(start: FlyerState = makeFlyerState()) {
    this.cur = { ...start };
    this.prev = { ...start };
  }

  /** Advance exactly one fixed step. */
  step(f: InputFrame, dt: number, t: FlyerTunables): void {
    const s = this.cur;
    copyFlyer(s, this.prev);

    s.yaw += f.lookYaw;
    s.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, s.pitch + f.lookPitch));

    // Fly along the view direction: forward includes pitch, strafe stays horizontal.
    const cy = Math.cos(s.yaw);
    const sy = Math.sin(s.yaw);
    const cp = Math.cos(s.pitch);
    const sp = Math.sin(s.pitch);
    let wx = -sy * cp * f.moveY + cy * f.moveX;
    let wy = sp * f.moveY;
    let wz = -cy * cp * f.moveY - sy * f.moveX;
    if (isHeld(f, Action.Jump)) wy += 1;
    if (isHeld(f, Action.Crouch)) wy -= 1;

    const wl = Math.hypot(wx, wy, wz);
    const speed = t.maxSpeed * (isHeld(f, Action.Dodge) ? t.boostMultiplier : 1);
    if (wl > 1e-6) {
      const k = (Math.min(1, wl) * speed) / wl;
      wx *= k;
      wy *= k;
      wz *= k;
      // Accelerate toward the wish velocity, limited to accel * dt per step.
      let dx = wx - s.vx;
      let dy = wy - s.vy;
      let dz = wz - s.vz;
      const dl = Math.hypot(dx, dy, dz);
      const maxDv = t.accel * dt * (isHeld(f, Action.Dodge) ? t.boostMultiplier : 1);
      if (dl > maxDv) {
        dx *= maxDv / dl;
        dy *= maxDv / dl;
        dz *= maxDv / dl;
      }
      s.vx += dx;
      s.vy += dy;
      s.vz += dz;
    } else {
      // Exponential-style friction, stable for any dt below 1/friction.
      const k = Math.max(0, 1 - t.friction * dt);
      s.vx *= k;
      s.vy *= k;
      s.vz *= k;
    }

    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
  }

  /** Interpolated state for rendering (alpha in [0, 1]). Writes into `out`. */
  lerp(alpha: number, out: FlyerState): FlyerState {
    const a = this.prev;
    const b = this.cur;
    out.x = a.x + (b.x - a.x) * alpha;
    out.y = a.y + (b.y - a.y) * alpha;
    out.z = a.z + (b.z - a.z) * alpha;
    out.vx = b.vx;
    out.vy = b.vy;
    out.vz = b.vz;
    out.yaw = a.yaw + (b.yaw - a.yaw) * alpha;
    out.pitch = a.pitch + (b.pitch - a.pitch) * alpha;
    return out;
  }
}
