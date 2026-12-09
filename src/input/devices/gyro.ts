/**
 * Gyro aim (touch): turns the phone's rotation rate (DeviceMotionEvent.rotationRate,
 * degrees per second about the device axes) into look input.
 *
 * Device axes: x to the right of the screen in portrait, y up the long edge, z out of
 * the screen. Which device axis is "world up" depends on the screen orientation, so
 * yaw and pitch are picked per orientation angle (right-hand rule; positive yaw turns
 * left, positive pitch looks up, matching the InputFrame convention):
 *
 *   angle   yaw rate   pitch rate
 *     0     +gamma     +beta       (portrait: y up, x right)
 *    90     +beta      -gamma      (landscape, top to the left: x up, y left)
 *   270     -beta      +gamma      (landscape, top to the right: x down, y right)
 *   180     -gamma     -beta
 *
 * iOS 13+ needs DeviceOrientationEvent/DeviceMotionEvent.requestPermission() from a
 * user gesture; `enable()` must be called from one (the settings toggle is a tap).
 */
import type { InputCollector } from '../collector';

const DEG = Math.PI / 180;

type PermissionFn = { requestPermission?: () => Promise<'granted' | 'denied'> };

export class GyroAim {
  private on = false;
  private lastT = -1;
  /** Multiplier from settings (1 = view turns as far as the phone). */
  speed = 1;
  status: 'off' | 'on' | 'denied' | 'unsupported' = 'off';
  private readonly handler = (e: DeviceMotionEvent): void => this.onMotion(e);

  constructor(private readonly c: InputCollector) {}

  static get supported(): boolean {
    return typeof window !== 'undefined' && 'DeviceMotionEvent' in window;
  }

  /** Ask for permission where needed and start listening. Call from a user gesture. */
  async enable(): Promise<boolean> {
    if (!GyroAim.supported) {
      this.status = 'unsupported';
      return false;
    }
    try {
      for (const api of [window.DeviceMotionEvent as unknown as PermissionFn, (window as unknown as { DeviceOrientationEvent?: PermissionFn }).DeviceOrientationEvent]) {
        if (api?.requestPermission && (await api.requestPermission()) !== 'granted') {
          this.status = 'denied';
          return false;
        }
      }
    } catch {
      this.status = 'denied';
      return false;
    }
    if (!this.on) window.addEventListener('devicemotion', this.handler);
    this.on = true;
    this.lastT = -1;
    this.status = 'on';
    return true;
  }

  disable(): void {
    if (this.on) window.removeEventListener('devicemotion', this.handler);
    this.on = false;
    this.status = 'off';
  }

  /** Pause without dropping permission (menus open). */
  paused = false;

  private onMotion(e: DeviceMotionEvent): void {
    const r = e.rotationRate;
    const t = e.timeStamp;
    const dt = this.lastT < 0 ? 0 : Math.min(0.1, (t - this.lastT) / 1000);
    this.lastT = t;
    if (!r || dt <= 0 || this.paused) return;
    const a = r.alpha ?? 0;
    void a;
    const b = r.beta ?? 0;
    const g = r.gamma ?? 0;
    const angle = (screen.orientation?.angle ?? 0) % 360;
    let yaw: number;
    let pitch: number;
    if (angle === 90) [yaw, pitch] = [b, -g];
    else if (angle === 270 || angle === -90) [yaw, pitch] = [-b, g];
    else if (angle === 180) [yaw, pitch] = [-g, -b];
    else [yaw, pitch] = [g, b];
    // Tiny rates are sensor noise: a small deadzone keeps the view still on a table.
    const dead = 1.5;
    yaw = Math.abs(yaw) < dead ? 0 : yaw;
    pitch = Math.abs(pitch) < dead ? 0 : pitch;
    if (yaw || pitch) this.c.gyroLook(yaw * DEG * dt * this.speed, pitch * DEG * dt * this.speed);
  }
}
