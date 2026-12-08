/**
 * The player character controller: a custom kinematic capsule (no rigid-body physics),
 * stepped at a fixed 60 Hz. Quake-style acceleration and friction, plus the HYPERSPIRE
 * move set: double jump, dodge, wall dodge, slide, mantle, step-up, jump pads, boost
 * rings, teleporters, the Magnet Harpoon (sandbox binding: Fire) and the Blink Disc.
 *
 * Determinism: all state is plain numbers in PlayerState; the step reads only that
 * state, the InputFrame, the tunables and the static level. Same inputs => same result.
 *
 * Axes: +Y up; yaw 0 looks down -Z; yaw grows turning left.
 */
import * as THREE from 'three';
import { Action, isHeld, wasPressed, type InputFrame } from '../../input/actions';
import { ContactList, makeRayHit, type CollisionWorld } from '../../world/collision';
import { PAD_HEIGHT, PAD_RADIUS, TELEPORTER_HEIGHT, TELEPORTER_RADIUS, type LevelDef } from '../../world/level';
import { dodgeProfile, jumpVelocity, type MovementTunables } from './tunables';
import { ringCrossing, solveLaunch, type Launch } from './traversal';

export const MoveEvent = {
  Jump: 1 << 0,
  DoubleJump: 1 << 1,
  Dodge: 1 << 2,
  WallDodge: 1 << 3,
  Land: 1 << 4,
  SlideStart: 1 << 5,
  Mantle: 1 << 6,
  Pad: 1 << 7,
  Ring: 1 << 8,
  Teleport: 1 << 9,
  HarpoonAttach: 1 << 10,
  HarpoonRelease: 1 << 11,
  BlinkThrow: 1 << 12,
  BlinkTeleport: 1 << 13,
  BlinkFail: 1 << 14,
  StepUp: 1 << 15,
  Damage: 1 << 16,
  Respawn: 1 << 17,
  SlideEnd: 1 << 18,
} as const;

export const MAX_HEALTH = 100;
const MAX_PITCH = (89 * Math.PI) / 180;

export interface PlayerState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  pitch: number;

  grounded: boolean;
  gnx: number;
  gny: number;
  gnz: number;
  /** Seconds since last grounded. */
  airTime: number;
  /** A coyote-time jump is still available (left the ground without jumping). */
  coyote: boolean;
  jumpBufferT: number;
  doubleJumpUsed: boolean;
  wallDodgeUsed: boolean;
  dodgeCooldownT: number;

  height: number;
  crouched: boolean;
  sliding: boolean;
  slideT: number;
  /** Crouch was pressed in the air: slide on landing if still held. */
  slideQueued: boolean;
  /**
   * After a step-up, horizontal distance (m) still to cover before normal ground
   * checks resume. While > 0 the capsule rides the step's top edge without catching it.
   */
  stepGrace: number;

  mantling: boolean;
  mantleT: number;
  mfx: number;
  mfy: number;
  mfz: number;
  mtx: number;
  mty: number;
  mtz: number;
  mantleExit: number;

  harpoon: boolean;
  /** The Magnet Harpoon weapon holds the rope (combat sets and clears it). */
  hookHeld: boolean;
  hax: number;
  hay: number;
  haz: number;
  rope: number;

  /** 0 = none, 1 = flying, 2 = stuck to a surface. */
  blink: number;
  bx: number;
  by: number;
  bz: number;
  bvx: number;
  bvy: number;
  bvz: number;
  /** Normal of the surface the disc stuck to (y only is needed). */
  bny: number;
  blinkT: number;
  blinkCooldownT: number;

  peakY: number;
  health: number;
  padCooldownT: number;
  teleCooldownT: number;
  ringCooldownT: number;
  /** Bit i set once pad i has been used (hides its first-use arc preview). */
  usedPads: number;
  /** Bit i set while the player stands near pad i (shows its arc preview). */
  nearPads: number;

  /** MoveEvent bits raised during the last step. */
  events: number;
  landSpeed: number;
  stepUp: number;
  lastDamage: number;
  /** Extra mid-air jumps left (Jet Boots), refilled to airJumpsMax on landing. */
  airJumps: number;
  airJumpsMax: number;
  /** True if the last step moved the player discontinuously (no interpolation). */
  teleported: boolean;
}

export function makePlayerState(level: LevelDef, t: MovementTunables): PlayerState {
  const [x, y, z] = level.spawn.pos;
  return {
    x,
    y,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: level.spawn.yaw,
    pitch: 0,
    grounded: true,
    gnx: 0,
    gny: 1,
    gnz: 0,
    airTime: 0,
    coyote: false,
    jumpBufferT: 0,
    doubleJumpUsed: false,
    wallDodgeUsed: false,
    dodgeCooldownT: 0,
    height: t.standHeight,
    crouched: false,
    sliding: false,
    slideT: 0,
    slideQueued: false,
    stepGrace: 0,
    mantling: false,
    mantleT: 0,
    mfx: 0,
    mfy: 0,
    mfz: 0,
    mtx: 0,
    mty: 0,
    mtz: 0,
    mantleExit: 0,
    harpoon: false,
    hookHeld: false,
    hax: 0,
    hay: 0,
    haz: 0,
    rope: 0,
    blink: 0,
    bx: 0,
    by: 0,
    bz: 0,
    bvx: 0,
    bvy: 0,
    bvz: 0,
    bny: 0,
    blinkT: 0,
    blinkCooldownT: 0,
    peakY: y,
    health: MAX_HEALTH,
    padCooldownT: 0,
    teleCooldownT: 0,
    ringCooldownT: 0,
    usedPads: 0,
    nearPads: 0,
    events: 0,
    landSpeed: 0,
    stepUp: 0,
    lastDamage: 0,
    airJumps: 0,
    airJumpsMax: 0,
    teleported: false,
  };
}

export class PlayerController {
  private readonly contacts = new ContactList();
  private readonly probeContacts = new ContactList();
  private readonly p = new THREE.Vector3();
  private readonly q = new THREE.Vector3();
  private readonly wallN = new THREE.Vector3();
  private readonly hit = makeRayHit();
  private readonly launch: Launch = { vx: 0, vy: 0, vz: 0, time: 0 };
  /** Effective gravity this tick (theme low-gravity zones scale it). */
  private g = 20;
  private frictionScale = 1;
  private accelScale = 1;
  private speedScale = 1;
  /** Bounce share of the zone at the feet (0 = none), sampled each tick. */
  private bounce = 0;
  private beltX = 0;
  private beltZ = 0;

  /**
   * When set, environmental damage (falls, molten zones) and falling out of the map are
   * handed to the combat layer instead of being applied here. Without it (Movement Lab,
   * tests) the controller manages health and respawns on its own, as in Phase 1.
   */
  onDamage: ((s: PlayerState, dmg: number) => void) | null = null;
  onFellOut: ((s: PlayerState) => void) | null = null;
  /** Phase 1 sandbox binding: Fire drives the Magnet Harpoon. Off once weapons exist. */
  harpoonOnFire = true;
  /** Match-wide gravity multiplier (the Low Gravity spectacle); stacks with zones. */
  gravityScale = 1;

  constructor(
    readonly world: CollisionWorld,
    readonly level: LevelDef,
    public t: MovementTunables,
  ) {}

  /**
   * Add a velocity impulse from combat (knockback, shotgun jump, punch launch). An
   * upward impulse unglues the player from the ground so friction does not eat it.
   */
  impulse(s: PlayerState, ix: number, iy: number, iz: number): void {
    if (s.mantling) s.mantling = false;
    s.vx += ix;
    s.vy += iy;
    s.vz += iz;
    if (s.grounded && s.vy > 0.5) {
      s.grounded = false;
      s.coyote = false;
      if (s.sliding) this.endSlide(s);
    }
  }

  // =====================================================================================
  step(s: PlayerState, f: InputFrame, dt: number): void {
    const t = this.t;
    s.events = 0;
    s.teleported = false;
    s.stepUp = 0;

    // ---- Look ----
    s.yaw += f.lookYaw;
    s.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, s.pitch + f.lookPitch));

    // ---- Timers ----
    s.dodgeCooldownT = Math.max(0, s.dodgeCooldownT - dt);
    s.padCooldownT = Math.max(0, s.padCooldownT - dt);
    s.teleCooldownT = Math.max(0, s.teleCooldownT - dt);
    s.ringCooldownT = Math.max(0, s.ringCooldownT - dt);
    s.blinkCooldownT = Math.max(0, s.blinkCooldownT - dt);
    if (wasPressed(f, Action.Jump)) s.jumpBufferT = t.jumpBuffer;
    else s.jumpBufferT = Math.max(0, s.jumpBufferT - dt);

    // ---- Theme zones at the feet ----
    this.sampleZones(s, dt);
    if (s.health <= 0) return;

    // ---- Blink Disc (may teleport the player) ----
    this.updateBlink(s, f, dt);

    if (s.mantling) {
      this.stepMantle(s, dt);
      this.triggers(s, s.x, s.y, s.z);
      return;
    }

    // ---- Wish direction (horizontal, from yaw) ----
    const cy = Math.cos(s.yaw);
    const sy = Math.sin(s.yaw);
    const fx = -sy;
    const fz = -cy; // forward
    const rx = cy;
    const rz = -sy; // right
    let wx = rx * f.moveX + fx * f.moveY;
    let wz = rz * f.moveX + fz * f.moveY;
    const wl = Math.hypot(wx, wz);
    const wishScale = Math.min(1, wl);
    if (wl > 1e-6) {
      wx /= wl;
      wz /= wl;
    }

    // ---- Crouch and slide ----
    const crouchHeld = isHeld(f, Action.Crouch);
    let hSpeed = Math.hypot(s.vx, s.vz);
    if (crouchHeld) {
      if (!s.grounded && wasPressed(f, Action.Crouch)) s.slideQueued = true;
      const startSlide = s.grounded && !s.sliding && hSpeed >= t.slideMinSpeed && (wasPressed(f, Action.Crouch) || s.slideQueued);
      if (startSlide) {
        s.sliding = true;
        s.slideT = t.slideMaxFlatTime;
        s.events |= MoveEvent.SlideStart;
      }
      if (s.grounded) s.slideQueued = false;
      s.crouched = true;
      s.height = t.crouchHeight;
    } else {
      s.slideQueued = false;
      if (s.sliding) this.endSlide(s);
      if (s.crouched) this.tryStand(s);
    }

    // ---- Jump, double jump, mantle ----
    let jumpedThisTick = false;
    const canCoyote = !s.grounded && s.coyote && s.airTime <= t.coyoteTime;
    const wantsMantle = f.moveY > 0.3 && (s.jumpBufferT > 0 || (!s.grounded && isHeld(f, Action.Jump)));
    if (wantsMantle && this.tryMantle(s, fx, fz)) {
      s.jumpBufferT = 0;
      this.triggers(s, s.x, s.y, s.z);
      return;
    }
    if (s.jumpBufferT > 0 && (s.grounded || canCoyote)) {
      s.vy = jumpVelocity(t);
      if (s.sliding) this.endSlide(s);
      s.grounded = false;
      s.coyote = false;
      s.jumpBufferT = 0;
      jumpedThisTick = true;
      s.events |= MoveEvent.Jump;
    } else if (wasPressed(f, Action.Jump) && !s.grounded && !s.doubleJumpUsed && !s.harpoon) {
      s.vy = Math.max(s.vy, jumpVelocity(t) * t.doubleJumpStrength);
      s.doubleJumpUsed = true;
      s.jumpBufferT = 0;
      s.events |= MoveEvent.DoubleJump;
    } else if (wasPressed(f, Action.Jump) && !s.grounded && s.airJumps > 0 && !s.harpoon) {
      // Jet Boots: extra mid-air jumps after the double jump.
      s.vy = Math.max(s.vy, jumpVelocity(t) * t.doubleJumpStrength);
      s.airJumps--;
      s.jumpBufferT = 0;
      s.events |= MoveEvent.DoubleJump;
    }

    // ---- Dodge and wall dodge ----
    if (wasPressed(f, Action.Dodge) && s.dodgeCooldownT <= 0 && !s.harpoon) {
      let dx = f.dodgeX;
      let dy = f.dodgeY;
      if (dx === 0 && dy === 0) {
        dx = f.moveX;
        dy = f.moveY;
      }
      if (dx === 0 && dy === 0) dy = 1;
      let ddx = rx * dx + fx * dy;
      let ddz = rz * dx + fz * dy;
      const dl = Math.hypot(ddx, ddz) || 1;
      ddx /= dl;
      ddz /= dl;
      const prof = dodgeProfile(t);
      if (s.grounded || canCoyote) {
        s.vx = ddx * prof.speed;
        s.vz = ddz * prof.speed;
        s.vy = prof.hop;
        if (s.sliding) this.endSlide(s);
        s.grounded = false;
        s.coyote = false;
        s.dodgeCooldownT = t.dodgeCooldown;
        jumpedThisTick = true;
        s.events |= MoveEvent.Dodge;
      } else if (!s.wallDodgeUsed) {
        this.p.set(s.x, s.y, s.z);
        const d = this.world.nearestWall(this.p, t.radius, s.height, t.wallDodgeReach, 0.3, this.wallN);
        if (d >= 0) {
          // Launch away from the wall, keeping the part of the input that runs along it.
          const nx = this.wallN.x;
          const nz = this.wallN.z;
          const along = ddx * nx + ddz * nz;
          let lx = ddx - nx * along + nx;
          let lz = ddz - nz * along + nz;
          const ll = Math.hypot(lx, lz) || 1;
          lx /= ll;
          lz /= ll;
          s.vx = lx * prof.speed;
          s.vz = lz * prof.speed;
          s.vy = Math.max(s.vy, prof.wallHop);
          s.wallDodgeUsed = true;
          s.dodgeCooldownT = t.dodgeCooldown;
          s.events |= MoveEvent.WallDodge;
        }
      }
    }

    // ---- Magnet Harpoon (sandbox: Fire) ----
    this.updateHarpoon(s, f, dt);

    // ---- Acceleration and friction ----
    if (s.grounded && s.sliding) {
      this.slideStep(s, wx, wz, dt);
    } else if (s.grounded && !jumpedThisTick) {
      // Conveyor: friction and acceleration act relative to the belt, so standing still
      // rides it and running against it is slower. Leaving the belt keeps its velocity.
      s.vx -= this.beltX;
      s.vz -= this.beltZ;
      this.friction(s, dt);
      const ws = (s.crouched ? t.crouchSpeed : t.runSpeed) * wishScale * this.speedScale;
      this.accelerate(s, wx, wz, ws, t.groundAccel * this.accelScale, dt);
      s.vx += this.beltX;
      s.vz += this.beltZ;
      // Keep ground velocity in the ground plane (walk up and down slopes).
      const vn = s.vx * s.gnx + s.vy * s.gny + s.vz * s.gnz;
      s.vx -= s.gnx * vn;
      s.vy -= s.gny * vn;
      s.vz -= s.gnz * vn;
    } else if (!s.grounded && wishScale > 0) {
      this.airAccelerate(s, wx, wz, t.runSpeed * wishScale, dt);
    }

    // ---- Integrate and collide ----
    const wasGrounded = s.grounded;
    const x0 = s.x;
    const y0 = s.y;
    const z0 = s.z;
    const preVx = s.vx;
    const preVz = s.vz;
    const vyBefore = s.vy;
    const hitWall = this.move(s, dt);

    // Step-up: blocked by a low obstacle while on the ground.
    if (wasGrounded && !jumpedThisTick && hitWall && Math.hypot(preVx, preVz) > 0.5) {
      this.tryStepUp(s, x0, y0, z0, preVx, preVz, dt);
    }

    if (s.stepGrace > 0 && !(s.events & MoveEvent.StepUp)) {
      s.stepGrace = Math.max(0, s.stepGrace - Math.hypot(s.x - x0, s.z - z0));
    }
    if (jumpedThisTick) s.stepGrace = 0;
    this.groundCheck(s, wasGrounded, jumpedThisTick, vyBefore, dt);
    this.triggers(s, x0, y0, z0);
  }

  // =====================================================================================
  // Movement primitives

  /** Quake-style ground friction on horizontal velocity. */
  private friction(s: PlayerState, dt: number): void {
    const speed = Math.hypot(s.vx, s.vz);
    if (speed < 1e-4) {
      s.vx = 0;
      s.vz = 0;
      return;
    }
    const control = Math.max(speed, this.t.stopSpeed);
    const drop = control * this.t.friction * this.frictionScale * dt;
    const k = Math.max(0, speed - drop) / speed;
    s.vx *= k;
    s.vz *= k;
  }

  /**
   * Quake accelerate: add speed along the wish direction until the projection of the
   * velocity onto it reaches wishSpeed. Accel is in m/s^2 (not scaled by wishSpeed).
   */
  private accelerate(s: PlayerState, wx: number, wz: number, wishSpeed: number, accel: number, dt: number): void {
    const cur = s.vx * wx + s.vz * wz;
    const add = wishSpeed - cur;
    if (add <= 0) return;
    const acc = Math.min(accel * dt, add);
    s.vx += wx * acc;
    s.vz += wz * acc;
  }

  private airAccelerate(s: PlayerState, wx: number, wz: number, wishSpeed: number, dt: number): void {
    const t = this.t;
    const accel = t.groundAccel * t.airAccelFraction;
    const before = Math.hypot(s.vx, s.vz);
    if (t.airVariant === 'A') {
      // Quake rule: gains are possible when the wish direction is angled away from the
      // velocity (strafe jumping). Gains stop at airSpeedCap.
      this.accelerate(s, wx, wz, wishSpeed, accel, dt);
      const after = Math.hypot(s.vx, s.vz);
      if (after > t.airSpeedCap && after > before) {
        const k = Math.max(before, t.airSpeedCap) / after;
        s.vx *= k;
        s.vz *= k;
      }
    } else {
      // Variant B: direct steering. Below run speed, accelerate toward the wish
      // velocity; above it, turn toward the wish direction without gaining speed.
      const target = Math.max(before, wishSpeed);
      let dvx = wx * target - s.vx;
      let dvz = wz * target - s.vz;
      const dl = Math.hypot(dvx, dvz);
      const max = accel * dt;
      if (dl > max) {
        dvx *= max / dl;
        dvz *= max / dl;
      }
      s.vx += dvx;
      s.vz += dvz;
      const after = Math.hypot(s.vx, s.vz);
      if (before >= wishSpeed && after > 1e-6) {
        s.vx *= before / after;
        s.vz *= before / after;
      }
    }
  }

  private slideStep(s: PlayerState, wx: number, wz: number, dt: number): void {
    const t = this.t;
    const g = this.g;
    // Gravity projected onto the ground plane: accelerates you downhill.
    const ax = g * s.gnx * s.gny;
    const ay = -g + g * s.gny * s.gny;
    const az = g * s.gnz * s.gny;
    s.vx += ax * dt;
    s.vy += ay * dt;
    s.vz += az * dt;
    // Gentle steering: only the part of the input perpendicular to travel.
    const sp = Math.hypot(s.vx, s.vz);
    if (sp > 1e-4) {
      const hx = s.vx / sp;
      const hz = s.vz / sp;
      const d = wx * hx + wz * hz;
      s.vx += (wx - hx * d) * t.slideSteer * dt;
      s.vz += (wz - hz * d) * t.slideSteer * dt;
      const sp2 = Math.hypot(s.vx, s.vz);
      s.vx *= sp / sp2;
      s.vz *= sp / sp2;
    }
    const vn = s.vx * s.gnx + s.vy * s.gny + s.vz * s.gnz;
    s.vx -= s.gnx * vn;
    s.vy -= s.gny * vn;
    s.vz -= s.gnz * vn;
    // The flat-ground timer only runs when not accelerating downhill.
    const downhill = ax * s.vx + ay * s.vy + az * s.vz > 0.5;
    if (!downhill) s.slideT -= dt;
    const speed = Math.hypot(s.vx, s.vy, s.vz);
    if (s.slideT <= 0 || speed < t.slideEndSpeed) this.endSlide(s);
  }

  private endSlide(s: PlayerState): void {
    if (!s.sliding) return;
    s.sliding = false;
    s.slideT = 0;
    s.events |= MoveEvent.SlideEnd;
  }

  private tryStand(s: PlayerState): void {
    this.p.set(s.x, s.y, s.z);
    if (!this.world.overlapsCapsule(this.p, this.t.radius, this.t.standHeight, 0.02)) {
      s.crouched = false;
      s.height = this.t.standHeight;
    }
  }

  /**
   * Move by velocity * dt in sub-steps no longer than half the radius, resolving
   * penetration after each and removing velocity into every contact. Gravity uses the
   * exact constant-acceleration step. Returns true if a wall-like surface was hit.
   */
  private move(s: PlayerState, dt: number): boolean {
    const t = this.t;
    const g = s.grounded ? 0 : this.g;
    const dist = Math.hypot(s.vx, s.vy, s.vz) * dt + 0.5 * g * dt * dt;
    const n = Math.min(12, Math.max(1, Math.ceil(dist / (t.radius * 0.5))));
    const sub = dt / n;
    const p = this.p.set(s.x, s.y, s.z);
    let hitWall = false;
    this.contacts.clear();
    for (let i = 0; i < n; i++) {
      p.x += s.vx * sub;
      p.y += s.vy * sub - 0.5 * g * sub * sub;
      p.z += s.vz * sub;
      s.vy -= g * sub;
      const start = this.contacts.count;
      this.world.resolveCapsule(p, t.radius, s.height, this.contacts);
      for (let c = start; c < this.contacts.count; c++) {
        const k = this.contacts.items[c]!;
        const vn = s.vx * k.nx + s.vy * k.ny + s.vz * k.nz;
        if (vn < 0) {
          s.vx -= k.nx * vn;
          s.vy -= k.ny * vn;
          s.vz -= k.nz * vn;
        }
        if (Math.abs(k.ny) < 0.3) hitWall = true;
      }
    }
    s.x = p.x;
    s.y = p.y;
    s.z = p.z;
    return hitWall;
  }

  /**
   * Climb a low obstacle (up to stepHeight) we just walked into: find the top of the
   * obstacle with a downward ray just past the capsule's front, lift the capsule onto
   * that height, and finish the horizontal move from there.
   */
  private tryStepUp(s: PlayerState, _x0: number, y0: number, _z0: number, vx: number, vz: number, dt: number): void {
    const t = this.t;
    const w = this.world;
    const sp = Math.hypot(vx, vz);
    const dx = vx / sp;
    const dz = vz / sp;
    const r = t.radius;
    const probeX = s.x + dx * (r + 0.08);
    const probeZ = s.z + dz * (r + 0.08);
    if (!w.raycast(probeX, y0 + t.stepHeight + 0.05, probeZ, 0, -1, 0, t.stepHeight + 0.05, this.hit)) return;
    if (this.hit.ny < t.walkableNormalY) return;
    const top = this.hit.y;
    const rise = top - y0;
    if (rise < 0.02 || rise > t.stepHeight + 0.01) return;
    const q = this.q.set(s.x, top + 0.005, s.z);
    if (w.overlapsCapsule(q, r, s.height, 0.002)) return;
    // Finish this tick's horizontal travel at the new height.
    const n = Math.max(1, Math.ceil((sp * dt) / (r * 0.5)));
    for (let i = 0; i < n; i++) {
      q.x += (vx * dt) / n;
      q.z += (vz * dt) / n;
      w.resolveCapsule(q, r, s.height, null);
    }
    s.x = q.x;
    s.y = top + 0.005;
    s.z = q.z;
    s.vx = vx;
    s.vz = vz;
    s.vy = 0;
    s.stepUp = rise;
    s.stepGrace = r + 0.05;
    s.events |= MoveEvent.StepUp;
  }

  /**
   * Highest feet height in [y - depth, y] at which the capsule does not overlap the
   * level (bisection on overlap tests), or NaN if it overlaps nothing down to y - depth.
   */
  private findFloor(x: number, y: number, z: number, h: number, depth: number): number {
    const t = this.t;
    const q = this.q;
    q.set(x, y - depth, z);
    if (!this.world.overlapsCapsule(q, t.radius, h, 0)) return Number.NaN;
    let lo = y - depth; // overlapping
    let hi = y; // assumed free
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) * 0.5;
      q.set(x, mid, z);
      if (this.world.overlapsCapsule(q, t.radius, h, 0)) lo = mid;
      else hi = mid;
    }
    return hi;
  }

  /** Decide grounded state, snap down slopes and stairs, and handle landing. */
  private groundCheck(s: PlayerState, wasGrounded: boolean, jumped: boolean, vyBefore: number, dt: number): void {
    const t = this.t;
    let grounded = false;
    let gx = 0;
    let gy = 1;
    let gz = 0;
    // Contacts from this move.
    for (let c = 0; c < this.contacts.count; c++) {
      const k = this.contacts.items[c]!;
      if (k.ny >= t.walkableNormalY && (!grounded || k.ny > gy)) {
        grounded = true;
        gx = k.nx;
        gy = k.ny;
        gz = k.nz;
      }
    }
    // Riding over the edge of a step we just climbed.
    if (!grounded && s.stepGrace > 0 && !jumped) {
      grounded = true;
      gx = 0;
      gy = 1;
      gz = 0;
    }
    // Probe below: short probe always, longer "snap" probe when we were walking, so
    // we follow stairs and slopes down instead of skipping into the air.
    if (!grounded && s.vy <= 0.5 && !jumped) {
      const snap = wasGrounded ? t.stepHeight : 0.06;
      const floorY = this.findFloor(s.x, s.y, s.z, s.height, snap);
      if (!Number.isNaN(floorY)) {
        // Ground normal: resolve a capsule pressed slightly into the floor.
        const q = this.q.set(s.x, floorY - 0.02, s.z);
        this.probeContacts.clear();
        this.world.resolveCapsule(q, t.radius, s.height, this.probeContacts);
        let best = -1;
        for (let c = 0; c < this.probeContacts.count; c++) {
          const k = this.probeContacts.items[c]!;
          if (k.ny > best) {
            best = k.ny;
            gx = k.nx;
            gy = k.ny;
            gz = k.nz;
          }
        }
        if (best >= t.walkableNormalY) {
          grounded = true;
          s.y = floorY;
        }
      }
    }

    if (grounded) {
      if (!s.grounded) {
        // Landing.
        s.events |= MoveEvent.Land;
        s.landSpeed = Math.max(0, -vyBefore);
        const fall = s.peakY - s.y;
        if (this.bounce > 0 && s.landSpeed > 9 && !s.crouched) {
          // Candy Reactor floor: a drop of 2 m or more (landing faster than 9 m/s; a plain
          // jump lands at about 7) rebounds at `bounce` x the landing speed, with no fall
          // damage and air moves refreshed like a pad. Crouch to land softly.
          s.vy = s.landSpeed * this.bounce;
          s.peakY = s.y;
          s.doubleJumpUsed = false;
          s.wallDodgeUsed = false;
          s.airJumps = s.airJumpsMax;
          s.events |= MoveEvent.Pad;
          return;
        }
        if (fall > t.fallDamageMinHeight) {
          let dmg = (fall - t.fallDamageMinHeight) * t.fallDamagePerMetre;
          if (s.health >= MAX_HEALTH) dmg = Math.min(dmg, s.health - 1); // never kills from full
          this.damage(s, dmg);
        }
        // Land into a slide if crouch is held at speed (handled next tick via slideQueued).
        if (s.crouched && Math.hypot(s.vx, s.vz) >= t.slideMinSpeed) s.slideQueued = true;
      }
      s.grounded = true;
      s.gnx = gx;
      s.gny = gy;
      s.gnz = gz;
      s.airTime = 0;
      s.coyote = true;
      s.doubleJumpUsed = false;
      s.wallDodgeUsed = false;
      s.airJumps = s.airJumpsMax;
      s.peakY = s.y;
      // Remove velocity into the ground (keeps downhill velocity on slopes).
      const vn = s.vx * gx + s.vy * gy + s.vz * gz;
      if (vn < 0) {
        s.vx -= gx * vn;
        s.vy -= gy * vn;
        s.vz -= gz * vn;
      }
      if (s.harpoon && s.hay < s.y + 1) this.releaseHarpoon(s);
    } else {
      if (s.grounded && !jumped) s.coyote = true; // walked off a ledge
      if (jumped) s.coyote = false;
      s.grounded = false;
      s.gnx = 0;
      s.gny = 1;
      s.gnz = 0;
      s.airTime += dt;
      if (s.y > s.peakY) s.peakY = s.y;
      if (s.sliding) this.endSlide(s);
    }
  }

  /** Read theme zones at the feet: gravity, friction, belt and damage for this tick. */
  private sampleZones(s: PlayerState, dt: number): void {
    const t = this.t;
    this.g = t.gravity * this.gravityScale;
    this.frictionScale = 1;
    this.accelScale = 1;
    this.speedScale = 1;
    this.bounce = 0;
    this.beltX = 0;
    this.beltZ = 0;
    const zones = this.level.zones;
    if (!zones) return;
    const y = s.y + 0.1;
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i]!;
      if (s.x < z.min[0] || s.x > z.max[0] || y < z.min[1] || y > z.max[1] || s.z < z.min[2] || s.z > z.max[2]) continue;
      if (z.gravityScale !== undefined) this.g = t.gravity * this.gravityScale * z.gravityScale;
      if (s.grounded) {
        if (z.frictionScale !== undefined) this.frictionScale = z.frictionScale;
        if (z.accelScale !== undefined) this.accelScale = z.accelScale;
        if (z.speedScale !== undefined) this.speedScale = z.speedScale;
        if (z.conveyor) {
          this.beltX = z.conveyor[0];
          this.beltZ = z.conveyor[1];
        }
      }
      if (z.bounce) this.bounce = z.bounce;
      if (z.damagePerSecond) this.damage(s, z.damagePerSecond * dt);
    }
  }

  private damage(s: PlayerState, dmg: number): void {
    if (dmg <= 0) return;
    if (this.onDamage) {
      this.onDamage(s, dmg);
      return;
    }
    s.health -= dmg;
    s.lastDamage = dmg;
    s.events |= MoveEvent.Damage;
    if (s.health <= 0) this.respawn(s);
  }

  respawn(s: PlayerState): void {
    const sp = this.level.spawn;
    s.x = sp.pos[0];
    s.y = sp.pos[1];
    s.z = sp.pos[2];
    s.vx = s.vy = s.vz = 0;
    s.yaw = sp.yaw;
    s.pitch = 0;
    s.grounded = true;
    s.gnx = 0;
    s.gny = 1;
    s.gnz = 0;
    s.health = MAX_HEALTH;
    s.peakY = s.y;
    s.mantling = false;
    s.harpoon = false;
    s.sliding = false;
    s.crouched = false;
    s.height = this.t.standHeight;
    s.blink = 0;
    s.teleported = true;
    s.events |= MoveEvent.Respawn;
  }

  // =====================================================================================
  // Mantle

  /**
   * Look for a ledge in front whose top is between 0.2 m and mantleMaxHeight above
   * the feet, with room for the capsule on top. If found, start a 0.25 s climb.
   */
  private tryMantle(s: PlayerState, fx: number, fz: number): boolean {
    const t = this.t;
    const w = this.world;
    const hit = this.hit;
    const r = t.radius;
    // 1. Find the wall face: cast forward just above the feet.
    const probeY = s.y + 0.1;
    if (!w.raycast(s.x, probeY, s.z, fx, 0, fz, r + 0.7, hit)) return false;
    if (Math.abs(hit.ny) > 0.3) return false;
    const wallDist = hit.distance;
    // 2. Find the ledge top: cast down in front of the wall face.
    const cx = s.x + fx * (wallDist + r + 0.05);
    const cz = s.z + fz * (wallDist + r + 0.05);
    const topProbe = s.y + t.mantleMaxHeight + 0.02;
    if (!w.raycast(cx, topProbe, cz, 0, -1, 0, t.mantleMaxHeight - 0.2, hit)) return false;
    if (hit.ny < t.walkableNormalY) return false;
    const ledgeY = hit.y;
    if (ledgeY - s.y < 0.2) return false;
    // 3. Room to stand (or crouch) on the ledge, and to rise in place to it.
    const q = this.q.set(cx, ledgeY + 0.02, cz);
    let h = t.standHeight;
    if (w.overlapsCapsule(q, r, h, 0.02)) {
      h = t.crouchHeight;
      if (w.overlapsCapsule(q, r, h, 0.02)) return false;
    }
    this.p.set(s.x, ledgeY + 0.02, s.z);
    if (w.overlapsCapsule(this.p, r, t.crouchHeight, 0.02)) return false;

    s.mantling = true;
    s.mantleT = 0;
    s.mfx = s.x;
    s.mfy = s.y;
    s.mfz = s.z;
    s.mtx = cx;
    s.mty = ledgeY + 0.02;
    s.mtz = cz;
    s.mantleExit = Math.min(Math.hypot(s.vx, s.vz), t.runSpeed) * 0.6 + 1.5;
    s.height = h;
    s.crouched = h < t.standHeight;
    if (s.sliding) this.endSlide(s);
    s.vx = s.vy = s.vz = 0;
    s.events |= MoveEvent.Mantle;
    return true;
  }

  private stepMantle(s: PlayerState, dt: number): void {
    const t = this.t;
    s.mantleT += dt;
    const u = Math.min(1, s.mantleT / t.mantleDuration);
    // Rise first, then move forward over the lip.
    const up = 1 - (1 - Math.min(1, u * 1.6)) ** 2;
    const fwd = u * u;
    s.x = s.mfx + (s.mtx - s.mfx) * fwd;
    s.y = s.mfy + (s.mty - s.mfy) * up;
    s.z = s.mfz + (s.mtz - s.mfz) * fwd;
    if (u >= 1) {
      s.mantling = false;
      s.grounded = true;
      s.airTime = 0;
      s.coyote = true;
      s.doubleJumpUsed = false;
      s.wallDodgeUsed = false;
      s.airJumps = s.airJumpsMax;
      s.peakY = s.y;
      const dx = s.mtx - s.mfx;
      const dz = s.mtz - s.mfz;
      const dl = Math.hypot(dx, dz) || 1;
      s.vx = (dx / dl) * s.mantleExit;
      s.vz = (dz / dl) * s.mantleExit;
      s.vy = 0;
    }
  }

  // =====================================================================================
  // Magnet Harpoon (Phase 1 sandbox binding: Fire)

  private updateHarpoon(s: PlayerState, f: InputFrame, dt: number): void {
    const t = this.t;
    const held = (this.harpoonOnFire && isHeld(f, Action.Fire)) || s.hookHeld;
    if (!s.harpoon) {
      if (!this.harpoonOnFire) return;
      if (wasPressed(f, Action.Fire)) this.attachHarpoon(s);
      return;
    }
    if (!held) {
      this.releaseHarpoon(s);
      return;
    }
    const cx = s.x;
    const cy = s.y + s.height * 0.6;
    const cz = s.z;
    let dx = s.hax - cx;
    let dy = s.hay - cy;
    let dz = s.haz - cz;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 1.2) {
      this.releaseHarpoon(s);
      return;
    }
    dx /= dist;
    dy /= dist;
    dz /= dist;
    s.rope = Math.max(t.harpoonMinRope, Math.min(s.rope, dist) - t.harpoonReel * dt);
    s.vx += dx * t.harpoonPull * dt;
    s.vy += dy * t.harpoonPull * dt;
    s.vz += dz * t.harpoonPull * dt;
    if (dist > s.rope) {
      // Rope is taut: remove velocity that stretches it (swing).
      const vr = s.vx * dx + s.vy * dy + s.vz * dz;
      if (vr < 0) {
        s.vx -= dx * vr;
        s.vy -= dy * vr;
        s.vz -= dz * vr;
      }
    }
    if (s.grounded && dy > 0.15) {
      s.grounded = false;
      s.coyote = false;
      if (s.sliding) this.endSlide(s);
    }
  }

  /** Magnet Harpoon weapon: attach (anchor in the aim cone, else a surface). */
  grapple(s: PlayerState): boolean {
    this.attachHarpoon(s);
    return s.harpoon;
  }

  /** Magnet Harpoon weapon: let go (slingshot if moving fast in the air). */
  ungrapple(s: PlayerState): void {
    s.hookHeld = false;
    this.releaseHarpoon(s);
  }

  private attachHarpoon(s: PlayerState): void {
    const t = this.t;
    const ex = s.x;
    const ey = s.y + s.height - 0.18;
    const ez = s.z;
    const cp = Math.cos(s.pitch);
    const ax = -Math.sin(s.yaw) * cp;
    const ay = Math.sin(s.pitch);
    const az = -Math.cos(s.yaw) * cp;
    // Prefer an anchor inside the aim cone with line of sight.
    const cosCone = Math.cos((t.harpoonAnchorConeDeg * Math.PI) / 180);
    let best = -1;
    let bestDot = cosCone;
    const anchors = this.level.anchors;
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i]!.pos;
      const dx = a[0] - ex;
      const dy = a[1] - ey;
      const dz = a[2] - ez;
      const d = Math.hypot(dx, dy, dz);
      if (d > t.harpoonRange || d < 1.5) continue;
      const dot = (dx * ax + dy * ay + dz * az) / d;
      if (dot > bestDot && this.world.lineOfSight(ex, ey, ez, a[0], a[1], a[2], this.hit)) {
        best = i;
        bestDot = dot;
      }
    }
    if (best >= 0) {
      const a = anchors[best]!.pos;
      s.hax = a[0];
      s.hay = a[1];
      s.haz = a[2];
    } else if (this.world.raycast(ex, ey, ez, ax, ay, az, t.harpoonRange * 0.75, this.hit)) {
      s.hax = this.hit.x;
      s.hay = this.hit.y;
      s.haz = this.hit.z;
    } else {
      return;
    }
    s.harpoon = true;
    s.rope = Math.hypot(s.hax - ex, s.hay - ey, s.haz - ez);
    s.events |= MoveEvent.HarpoonAttach;
  }

  private releaseHarpoon(s: PlayerState): void {
    if (!s.harpoon) return;
    s.harpoon = false;
    s.hookHeld = false;
    const sp = Math.hypot(s.vx, s.vy, s.vz);
    if (sp > 10 && !s.grounded) {
      const k = Math.min(this.t.harpoonSlingshot, 35 / sp);
      s.vx *= k;
      s.vy *= k;
      s.vz *= k;
    }
    s.events |= MoveEvent.HarpoonRelease;
  }

  /** The anchor the harpoon would attach to right now (for the crosshair hint), or -1. */
  harpoonTarget(s: PlayerState): number {
    if (!this.harpoonOnFire) return -1;
    const t = this.t;
    const ex = s.x;
    const ey = s.y + s.height - 0.18;
    const ez = s.z;
    const cp = Math.cos(s.pitch);
    const ax = -Math.sin(s.yaw) * cp;
    const ay = Math.sin(s.pitch);
    const az = -Math.cos(s.yaw) * cp;
    const cosCone = Math.cos((t.harpoonAnchorConeDeg * Math.PI) / 180);
    let best = -1;
    let bestDot = cosCone;
    this.level.anchors.forEach((an, i) => {
      const a = an.pos;
      const dx = a[0] - ex;
      const dy = a[1] - ey;
      const dz = a[2] - ez;
      const d = Math.hypot(dx, dy, dz);
      if (d > t.harpoonRange || d < 1.5) return;
      const dot = (dx * ax + dy * ay + dz * az) / d;
      if (dot > bestDot) {
        best = i;
        bestDot = dot;
      }
    });
    return best;
  }

  // =====================================================================================
  // Blink Disc

  private updateBlink(s: PlayerState, f: InputFrame, dt: number): void {
    const t = this.t;
    if (wasPressed(f, Action.Blink)) {
      if (s.blink === 0) {
        if (s.blinkCooldownT <= 0) {
          const cp = Math.cos(s.pitch);
          const ax = -Math.sin(s.yaw) * cp;
          const ay = Math.sin(s.pitch);
          const az = -Math.cos(s.yaw) * cp;
          const ey = s.y + s.height - 0.18;
          s.blink = 1;
          s.blinkT = 0;
          s.bx = s.x + ax * 0.5;
          s.by = ey + ay * 0.5;
          s.bz = s.z + az * 0.5;
          s.bvx = ax * t.blinkThrowSpeed + s.vx * 0.5;
          s.bvy = ay * t.blinkThrowSpeed + 2 + Math.max(0, s.vy) * 0.5;
          s.bvz = az * t.blinkThrowSpeed + s.vz * 0.5;
          s.events |= MoveEvent.BlinkThrow;
        }
      } else {
        this.blinkTeleport(s);
      }
    }

    if (s.blink === 0) return;
    s.blinkT += dt;
    if (s.blinkT > t.blinkLifetime) {
      s.blink = 0;
      return;
    }
    if (s.blink === 1) {
      const g = t.gravity;
      const nx = s.bx + s.bvx * dt;
      const ny = s.by + s.bvy * dt - 0.5 * g * dt * dt;
      const nz = s.bz + s.bvz * dt;
      const dx = nx - s.bx;
      const dy = ny - s.by;
      const dz = nz - s.bz;
      const d = Math.hypot(dx, dy, dz);
      if (d > 1e-6 && this.world.raycast(s.bx, s.by, s.bz, dx, dy, dz, d, this.hit)) {
        s.blink = 2;
        s.bx = this.hit.x + this.hit.nx * 0.12;
        s.by = this.hit.y + this.hit.ny * 0.12;
        s.bz = this.hit.z + this.hit.nz * 0.12;
        s.bny = this.hit.ny;
      } else {
        s.bx = nx;
        s.by = ny;
        s.bz = nz;
        s.bvy -= g * dt;
        if (s.by < this.level.killY) s.blink = 0;
      }
    }
  }

  private blinkTeleport(s: PlayerState): void {
    const t = this.t;
    const q = this.q;
    if (s.blink === 2 && s.bny >= 0.5) q.set(s.bx, s.by - 0.1, s.bz);
    else q.set(s.bx, s.by - s.height * 0.5, s.bz);
    this.world.resolveCapsule(q, t.radius, s.height, null);
    if (this.world.overlapsCapsule(q, t.radius, s.height, 0.03)) {
      s.events |= MoveEvent.BlinkFail;
      return;
    }
    s.x = q.x;
    s.y = q.y;
    s.z = q.z;
    s.peakY = s.y;
    s.blink = 0;
    s.blinkCooldownT = t.blinkCooldown;
    s.mantling = false;
    if (s.harpoon) this.releaseHarpoon(s);
    s.teleported = true;
    s.events |= MoveEvent.BlinkTeleport;
  }

  // =====================================================================================
  // Triggers: jump pads, boost rings, teleporters, kill plane

  private triggers(s: PlayerState, px: number, py: number, pz: number): void {
    const t = this.t;
    const L = this.level;

    // Jump pads.
    s.nearPads = 0;
    for (let i = 0; i < L.pads.length; i++) {
      const pad = L.pads[i]!;
      const dx = s.x - pad.pos[0];
      const dz = s.z - pad.pos[2];
      const dy = s.y - pad.pos[1];
      const d2 = dx * dx + dz * dz;
      if (d2 < 64 && Math.abs(dy) < 3) s.nearPads |= 1 << i;
      if (s.padCooldownT > 0 || s.mantling) continue;
      if (d2 < PAD_RADIUS * PAD_RADIUS && dy >= -0.05 && dy <= PAD_HEIGHT && s.vy <= 1) {
        // Pads pull you to their centre before launching, so every launch flies the arc
        // the generator validated (an off-centre launch can clip a ledge on the way up).
        // The pull is at most PAD_RADIUS and is smoothed by render interpolation.
        s.x = pad.pos[0];
        s.z = pad.pos[2];
        solveLaunch(s.x, s.y, s.z, pad.target, pad.apex, this.g, this.launch);
        s.vx = this.launch.vx;
        s.vy = this.launch.vy;
        s.vz = this.launch.vz;
        s.grounded = false;
        s.coyote = false;
        if (s.sliding) this.endSlide(s);
        s.padCooldownT = 0.4;
        s.usedPads |= 1 << i;
        s.events |= MoveEvent.Pad;
      }
    }

    // Boost rings: check the chest's path this tick.
    if (s.ringCooldownT <= 0) {
      const ch = s.height * 0.55;
      for (const ring of L.rings) {
        const sign = ringCrossing(px, py + ch, pz, s.x, s.y + ch, s.z, ring.pos, ring.axis, ring.radius);
        if (sign !== 0) {
          s.vx += ring.axis[0] * sign * t.boostRingImpulse;
          s.vy += ring.axis[1] * sign * t.boostRingImpulse;
          s.vz += ring.axis[2] * sign * t.boostRingImpulse;
          if (ring.axis[1] * sign > 0.2) {
            s.grounded = false;
            s.coyote = false;
          }
          s.ringCooldownT = 0.3;
          s.events |= MoveEvent.Ring;
          break;
        }
      }
    }

    // Teleporters: keep momentum, rotated to the exit facing.
    if (s.teleCooldownT <= 0) {
      for (const tp of L.teleporters) {
        const dx = s.x - tp.pos[0];
        const dz = s.z - tp.pos[2];
        const dy = s.y - tp.pos[1];
        if (dx * dx + dz * dz < TELEPORTER_RADIUS * TELEPORTER_RADIUS && dy >= -0.1 && dy <= TELEPORTER_HEIGHT) {
          const delta = tp.exitYaw - s.yaw;
          const c = Math.cos(delta);
          const sn = Math.sin(delta);
          // Rotating yaw by +delta rotates world vectors by +delta about Y.
          const vx = s.vx * c + s.vz * sn;
          const vz = -s.vx * sn + s.vz * c;
          s.vx = vx;
          s.vz = vz;
          s.yaw = tp.exitYaw;
          s.x = tp.exit[0];
          s.y = tp.exit[1];
          s.z = tp.exit[2];
          s.peakY = s.y;
          s.teleCooldownT = 0.5;
          s.teleported = true;
          s.mantling = false;
          if (s.harpoon) this.releaseHarpoon(s);
          s.events |= MoveEvent.Teleport;
          break;
        }
      }
    }

    if (s.y < L.killY) {
      if (this.onFellOut) this.onFellOut(s);
      else this.respawn(s);
    }
  }
}
