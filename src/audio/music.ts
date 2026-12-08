/**
 * Adaptive soundtrack (Phase 5): an original procedural track in A minor, sequenced on
 * 16th notes and locked to the simulation's beat clock (beat n happens at sim time
 * n * 60 / bpm, the same clock the Drop Cannon reads).
 *
 * Clock lock: each frame we measure offset = audioTime - simTime. It is smoothed (a
 * 5% step per frame) and snapped when it drifts by more than 80 ms (a hitch, a tab
 * switch), so step k is scheduled at audio time k * beatLen / 4 + offset + LATENCY and
 * lands on the sim's beat as the player hears it. Notes are scheduled up to LOOKAHEAD
 * seconds ahead, so a slow frame does not drop any.
 *
 * Arrangement, by intensity level (set from the match every frame):
 *   0 calm      pads only (warmup countdown, results, the sandbox)
 *   1 low       + closed hats on 8ths, kick on beats 1 and 3
 *   2 mid       + four-on-the-floor kick, offbeat bass, clap on 2 and 4
 *   3 high      + 16th arpeggio over the chord (Hype past half, Spectacles)
 *   4 drop      the drop: heavy kick, driving 16th saw bass, lead stabs, open hats
 * Hype above 85% adds a noise riser at the start of every bar: the drop is near.
 *
 * Chords: a four-bar loop of Am, F, C, G (written out below as semitones over A).
 */
import type { AudioEngine } from './audio';

const LATENCY = 0.06;
const LOOKAHEAD = 0.25;

/** Chord tones per bar of the loop, in semitones above A. */
const CHORDS: readonly (readonly number[])[] = [
  [0, 3, 7], // A minor
  [-4, 0, 3], // F major (F A C)
  [3, 7, 10], // C major (C E G)
  [-2, 2, 5], // G major (G B D)
];
/** Bass root per bar (semitones above A1). */
const ROOTS = [0, -4, 3, -2];
/** Arp pattern over 16 steps: index into the chord (3 = the root an octave up). */
const ARP = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 2, 1, 3];
/** Lead stab rhythm in the drop (16th steps that play) and its chord tone. */
const STABS: Record<number, number> = { 0: 2, 3: 1, 6: 2, 10: 0, 12: 1, 14: 2 };

const rate = (semi: number): number => Math.pow(2, semi / 12);

export class Music {
  /** Intensity 0..4 (see the header). */
  level = 0;
  /** Hype 0..100 (riser above 85). */
  hype = 0;
  private offset = NaN;
  /** Next 16th step to schedule. */
  private nextStep = -1;
  private lastBeatLen = 0;

  constructor(private readonly audio: AudioEngine) {}

  /** Forget the clock (new match: sim time starts again at 0). */
  reset(): void {
    this.offset = NaN;
    this.nextStep = -1;
  }

  /**
   * Schedule notes for the next LOOKAHEAD seconds.
   * @param simTime  the sim's clock (combat.time) as of this frame
   * @param beatLen  seconds per beat (60 / bpm)
   */
  update(simTime: number, beatLen: number): void {
    const ctx = this.audio.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const raw = now - simTime;
    if (!Number.isFinite(this.offset) || Math.abs(raw - this.offset) > 0.08 || beatLen !== this.lastBeatLen) {
      this.offset = raw;
      this.nextStep = -1;
      this.lastBeatLen = beatLen;
    } else this.offset += (raw - this.offset) * 0.05;
    const stepLen = beatLen / 4;
    // First step not yet in the past (as heard).
    if (this.nextStep < 0) this.nextStep = Math.ceil((now - this.offset - LATENCY) / stepLen);
    for (;;) {
      const when = this.nextStep * stepLen + this.offset + LATENCY;
      if (when > now + LOOKAHEAD) break;
      if (when >= now - 0.01) this.play(this.nextStep, when);
      this.nextStep++;
    }
  }

  /** One 16th step: k counts from the start of the match (16 steps a bar). */
  private play(k: number, when: number): void {
    const a = this.audio;
    const L = this.level;
    const s = ((k % 16) + 16) % 16;
    const bar = Math.floor(k / 16);
    const chord = CHORDS[((bar % 4) + 4) % 4]!;
    const root = ROOTS[((bar % 4) + 4) % 4]!;
    const beat = s % 4 === 0;

    // Pads: the chord on each bar's downbeat (softer once the drums carry the energy).
    if (s === 0) {
      const g = L >= 4 ? 0.25 : L >= 2 ? 0.45 : 0.7;
      for (const n of chord) a.playAt('mPad', when, g, rate(n));
      if (this.hype >= 85 && L < 4) a.playAt('mRiser', when, 0.6);
    }
    if (L >= 1) {
      // Kick: 1 and 3 at low intensity, every beat from mid.
      if (beat && (L >= 2 || s === 0 || s === 8)) a.playAt(L >= 4 ? 'mKickDrop' : 'mKick', when, 1);
      // Hats on 8ths (offbeat open hats in the drop).
      if (s % 2 === 0) a.playAt('mHat', when, s % 4 === 2 ? 0.9 : 0.5);
      if (L >= 4 && s % 4 === 2) a.playAt('mOpenHat', when, 0.7);
    }
    if (L >= 2) {
      if (s === 4 || s === 12) a.playAt('mClap', when, 0.9);
      // Bass: offbeat 8ths at mid, every 16th (octave bounce) in the drop.
      if (L >= 4) a.playAt('mBassDrop', when, 0.8, rate(root + (s % 2 ? 12 : 0)));
      else if (s % 4 === 2) a.playAt('mBass', when, 0.9, rate(root));
    }
    if (L >= 3) {
      const i = ARP[s]!;
      const n = i === 3 ? chord[0]! + 12 : chord[i]!;
      a.playAt('mArp', when, L >= 4 ? 0.35 : 0.5, rate(n));
    }
    if (L >= 4 && STABS[s] !== undefined) a.playAt('mLead', when, 0.55, rate(chord[STABS[s]!]!));
  }
}
