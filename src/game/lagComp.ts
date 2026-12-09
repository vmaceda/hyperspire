/**
 * Lag compensation for hitscan (Phase 7). The server records every fighter's capsule
 * (x, y, z, height) after each tick. When a remote player's weapon steps, the other
 * fighters are moved back to where that player saw them, the shot is traced, and they
 * are put back.
 *
 * What the player saw: clients draw other fighters `interp` ticks in the past,
 * interpolated between two server snapshots, so the client sends its render time as a
 * fractional server tick (`viewTick`) with every input. The rewind reproduces that
 * exactly:
 *
 *   pos = rec[floor(v)] + (rec[floor(v) + 1] - rec[floor(v)]) * (v - floor(v))
 *
 * clamped to `maxRewind` seconds (200 ms) so a lagging client cannot shoot far into the
 * past, and to the newest recorded tick. Only positions move; health, armour and
 * velocities stay current, so damage and knockback apply to the live fighter.
 *
 * Projectiles are not rewound: they fly in server time, so their dodgeability is fair
 * for the target (the usual arena-shooter trade-off).
 */
import type { CombatSystem } from './combat/combat';
import type { Fighter } from './combat/types';

/** Floats recorded per fighter per tick. */
const REC = 4;

export class LagHistory {
  /** Recorded ticks kept (power of two; 32 ticks = 533 ms at 60 Hz). */
  readonly cap = 32;
  private readonly buf: Float64Array;
  private readonly tickAt: Int32Array;
  private readonly saved: Float64Array;
  /** Fractional server tick each shooter saw the others at; NaN = no rewind (bots, local). */
  readonly viewTick: Float64Array;
  /** Newest tick recorded. */
  newest = -1;
  /** Seconds of rewind allowed. */
  maxRewind = 0.2;
  /** Statistics: rewinds done and ticks rewound in total (for the debug panel). */
  rewinds = 0;
  rewoundTicks = 0;

  constructor(
    private readonly maxFighters: number,
    private readonly tickRate = 60,
  ) {
    this.buf = new Float64Array(this.cap * maxFighters * REC);
    this.tickAt = new Int32Array(this.cap).fill(-1);
    this.saved = new Float64Array(maxFighters * REC);
    this.viewTick = new Float64Array(maxFighters).fill(NaN);
  }

  /** Record every fighter's capsule at the end of tick `tick` (call after the sim step). */
  record(sys: CombatSystem, tick: number): void {
    const slot = tick & (this.cap - 1);
    this.tickAt[slot] = tick;
    const base = slot * this.maxFighters * REC;
    const fs = sys.fighters;
    for (let i = 0; i < fs.length && i < this.maxFighters; i++) {
      const s = fs[i]!.s;
      const o = base + i * REC;
      this.buf[o] = s.x;
      this.buf[o + 1] = s.y;
      this.buf[o + 2] = s.z;
      this.buf[o + 3] = s.height;
    }
    this.newest = tick;
  }

  /** Recorded capsule of fighter `id` at tick `tick` into out (false if not recorded). */
  at(id: number, tick: number, out: Float64Array): boolean {
    const slot = tick & (this.cap - 1);
    if (this.tickAt[slot] !== tick) return false;
    const o = slot * this.maxFighters * REC + id * REC;
    for (let k = 0; k < REC; k++) out[k] = this.buf[o + k]!;
    return true;
  }

  private readonly a = new Float64Array(REC);
  private readonly b = new Float64Array(REC);
  private moved = 0;

  /**
   * Move everyone but `shooter` to where `shooter` saw them. Returns true if anything
   * moved (call restore() after the shot). `nowTick` is the tick being simulated.
   */
  rewind(sys: CombatSystem, shooter: Fighter, nowTick: number): boolean {
    let v = this.viewTick[shooter.id]!;
    if (Number.isNaN(v) || this.newest < 0) return false;
    // The newest state anyone can have seen is the last recorded tick.
    const oldest = Math.max(this.newest - this.cap + 2, nowTick - this.maxRewind * this.tickRate);
    v = Math.min(this.newest, Math.max(oldest, v));
    const t0 = Math.floor(v);
    const frac = v - t0;
    const t1 = frac > 0 ? t0 + 1 : t0;
    const fs = sys.fighters;
    this.moved = 0;
    for (let i = 0; i < fs.length && i < this.maxFighters; i++) {
      const o = fs[i]!;
      const sv = i * REC;
      // Save everyone (restore() puts back exactly what was there).
      this.saved[sv] = o.s.x;
      this.saved[sv + 1] = o.s.y;
      this.saved[sv + 2] = o.s.z;
      this.saved[sv + 3] = o.s.height;
      if (o === shooter || !this.at(i, t0, this.a) || !this.at(i, t1, this.b)) continue;
      o.s.x = this.a[0]! + (this.b[0]! - this.a[0]!) * frac;
      o.s.y = this.a[1]! + (this.b[1]! - this.a[1]!) * frac;
      o.s.z = this.a[2]! + (this.b[2]! - this.a[2]!) * frac;
      o.s.height = this.a[3]! + (this.b[3]! - this.a[3]!) * frac;
      this.moved++;
    }
    this.rewinds++;
    this.rewoundTicks += nowTick - v;
    return true;
  }

  restore(sys: CombatSystem): void {
    const fs = sys.fighters;
    for (let i = 0; i < fs.length && i < this.maxFighters; i++) {
      const s = fs[i]!.s;
      const sv = i * REC;
      s.x = this.saved[sv]!;
      s.y = this.saved[sv + 1]!;
      s.z = this.saved[sv + 2]!;
      s.height = this.saved[sv + 3]!;
    }
  }
}
