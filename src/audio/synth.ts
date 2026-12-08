/**
 * A small procedural sound synthesiser in the spirit of sfxr: every effect is described
 * by a handful of parameters and rendered to a Float32Array at load time, so there are
 * no audio files and no licensing questions. Pure maths (no WebAudio here), so presets
 * can be unit-tested and rendered in a worker.
 *
 * A voice = oscillator (square, saw, sine, triangle, noise) with a frequency sweep and
 * vibrato, through an attack / sustain / decay envelope, a one-pole low-pass and
 * high-pass, plus optional extra layers mixed in.
 */

export type Wave = 'square' | 'saw' | 'sine' | 'triangle' | 'noise';

export interface Voice {
  wave: Wave;
  /** Start frequency (Hz). */
  freq: number;
  /** End frequency (Hz) reached at the end of the sound (exponential sweep). */
  freqEnd?: number;
  attack?: number;
  sustain?: number;
  decay: number;
  /** Square duty cycle 0..1. */
  duty?: number;
  vibratoHz?: number;
  vibratoDepth?: number;
  /** Low-pass cutoff (Hz); 0 = off. Sweeps to lowpassEnd. */
  lowpass?: number;
  lowpassEnd?: number;
  highpass?: number;
  volume?: number;
  /** Start offset (s) inside the sound. */
  delay?: number;
}

export interface Preset {
  voices: Voice[];
  volume?: number;
  /** Seamless loop (Arc Lance beam): the buffer is crossfaded at its ends. */
  loop?: boolean;
}

/** Deterministic noise so the same preset always renders the same samples. */
function makeNoise(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };
}

export function voiceLength(v: Voice): number {
  return (v.delay ?? 0) + (v.attack ?? 0) + (v.sustain ?? 0) + v.decay;
}

export function renderPreset(p: Preset, rate: number): Float32Array {
  const len = Math.max(...p.voices.map(voiceLength));
  const n = Math.max(1, Math.ceil(len * rate));
  const out = new Float32Array(n);
  let seed = 1;
  for (const v of p.voices) renderVoice(v, rate, out, seed++);
  const vol = p.volume ?? 1;
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]!));
  const norm = peak > 1 ? 1 / peak : 1;
  for (let i = 0; i < n; i++) out[i] = out[i]! * norm * vol;
  if (p.loop) {
    // Crossfade the last 15% into the start so the loop point is click-free.
    const fade = Math.floor(n * 0.15);
    for (let i = 0; i < fade; i++) {
      const t = i / fade;
      out[i] = out[i]! * t + out[n - fade + i]! * (1 - t);
    }
    return out.subarray(0, n - fade);
  }
  return out;
}

function renderVoice(v: Voice, rate: number, out: Float32Array, seed: number): void {
  const noise = makeNoise(seed * 7919);
  const start = Math.floor((v.delay ?? 0) * rate);
  const a = v.attack ?? 0.002;
  const su = v.sustain ?? 0;
  const d = v.decay;
  const total = a + su + d;
  const n = Math.floor(total * rate);
  const f0 = v.freq;
  const f1 = v.freqEnd ?? v.freq;
  const vol = v.volume ?? 1;
  const duty = v.duty ?? 0.5;
  let phase = 0;
  let lp = 0;
  let hpPrev = 0;
  let hpOut = 0;
  let noiseVal = 0;
  let noisePhase = 0;
  for (let i = 0; i < n && start + i < out.length; i++) {
    const t = i / rate;
    const k = t / total;
    let f = f0 * Math.pow(f1 / f0, k);
    if (v.vibratoHz) f *= 1 + Math.sin(t * Math.PI * 2 * v.vibratoHz) * (v.vibratoDepth ?? 0.05);
    phase += f / rate;
    if (phase >= 1) phase -= Math.floor(phase);
    let s: number;
    switch (v.wave) {
      case 'square':
        s = phase < duty ? 1 : -1;
        break;
      case 'saw':
        s = phase * 2 - 1;
        break;
      case 'sine':
        s = Math.sin(phase * Math.PI * 2);
        break;
      case 'triangle':
        s = phase < 0.5 ? phase * 4 - 1 : 3 - phase * 4;
        break;
      case 'noise':
        // Sample-and-hold noise at the oscillator frequency (pitched noise).
        noisePhase += f / rate;
        if (noisePhase >= 1) {
          noisePhase -= Math.floor(noisePhase);
          noiseVal = noise();
        }
        s = noiseVal;
        break;
    }
    // Envelope.
    let env: number;
    if (t < a) env = t / a;
    else if (t < a + su) env = 1;
    else env = Math.max(0, 1 - (t - a - su) / d);
    env *= env;
    s *= env * vol;
    // Filters (one-pole).
    if (v.lowpass) {
      const fc = v.lowpass * Math.pow((v.lowpassEnd ?? v.lowpass) / v.lowpass, k);
      const alpha = 1 - Math.exp((-2 * Math.PI * fc) / rate);
      lp += (s - lp) * alpha;
      s = lp;
    }
    if (v.highpass) {
      const rc = 1 / (2 * Math.PI * v.highpass);
      const alpha = rc / (rc + 1 / rate);
      hpOut = alpha * (hpOut + s - hpPrev);
      hpPrev = s;
      s = hpOut;
    }
    out[start + i] = out[start + i]! + s * 0.5;
  }
}

/**
 * The sound palette. Each weapon has a distinct silhouette: a soft thump (Gauntlet), a
 * bright blip (Tally), a noisy blast (Doorbreaker), a rising saw whirr (Buzzhound), a
 * crackling buzz (Arc Lance) and a deep zap with a glassy top (Prism Rail).
 */
export const PRESETS: Record<string, Preset> = {
  // Weapons
  gauntlet: { voices: [{ wave: 'noise', freq: 900, decay: 0.12, lowpass: 900, lowpassEnd: 200 }, { wave: 'sine', freq: 140, freqEnd: 60, decay: 0.14 }] },
  gauntletCharged: { voices: [{ wave: 'noise', freq: 2000, decay: 0.25, lowpass: 3000, lowpassEnd: 300 }, { wave: 'sine', freq: 110, freqEnd: 40, decay: 0.3, volume: 1.4 }] },
  floorLaunch: { voices: [{ wave: 'sine', freq: 90, freqEnd: 300, decay: 0.3, volume: 1.2 }, { wave: 'noise', freq: 1500, decay: 0.2, lowpass: 1200 }] },
  tally: { voices: [{ wave: 'square', freq: 1100, freqEnd: 520, decay: 0.07, duty: 0.3, volume: 0.6 }, { wave: 'sine', freq: 2200, freqEnd: 1400, decay: 0.04, volume: 0.4 }] },
  tallyBurst: { voices: [{ wave: 'square', freq: 1500, freqEnd: 700, decay: 0.06, duty: 0.2, volume: 0.6 }, { wave: 'triangle', freq: 3000, decay: 0.05, volume: 0.3 }] },
  shotgun: { voices: [{ wave: 'noise', freq: 4000, decay: 0.32, lowpass: 5000, lowpassEnd: 400, volume: 1.3 }, { wave: 'sine', freq: 95, freqEnd: 45, decay: 0.25, volume: 1.3 }] },
  slug: { voices: [{ wave: 'noise', freq: 6000, decay: 0.08, highpass: 800 }, { wave: 'square', freq: 220, freqEnd: 80, decay: 0.18, duty: 0.2 }, { wave: 'sine', freq: 3000, freqEnd: 2400, delay: 0.05, decay: 0.2, volume: 0.25 }] },
  saw: { voices: [{ wave: 'saw', freq: 300, freqEnd: 700, decay: 0.22, lowpass: 2500, volume: 0.7 }, { wave: 'noise', freq: 3000, decay: 0.12, highpass: 1500, volume: 0.4 }] },
  sawBounce: { voices: [{ wave: 'triangle', freq: 2600, freqEnd: 1800, decay: 0.09, volume: 0.5 }, { wave: 'square', freq: 5200, decay: 0.03, duty: 0.1, volume: 0.2 }] },
  shieldLoop: { voices: [{ wave: 'saw', freq: 180, sustain: 0.5, decay: 0.01, lowpass: 1600, volume: 0.6, vibratoHz: 30, vibratoDepth: 0.06 }], loop: true, volume: 0.5 },
  arcLoop: { voices: [{ wave: 'saw', freq: 110, sustain: 0.6, decay: 0.01, lowpass: 2200, volume: 0.6, vibratoHz: 17, vibratoDepth: 0.1 }, { wave: 'noise', freq: 6000, sustain: 0.6, decay: 0.01, highpass: 2000, volume: 0.5 }], loop: true, volume: 0.6 },
  // Crowd bed: band-passed noise with a slow swell; gain follows the Hype meter.
  crowd: { voices: [{ wave: 'noise', freq: 900, sustain: 2, decay: 0.01, lowpass: 1400, highpass: 250, volume: 0.6, vibratoHz: 0.7, vibratoDepth: 0.3 }], loop: true, volume: 0.5 },
  arcOrb: { voices: [{ wave: 'sine', freq: 300, freqEnd: 700, decay: 0.3, vibratoHz: 25, vibratoDepth: 0.08 }] },
  arcBoom: { voices: [{ wave: 'noise', freq: 2500, decay: 0.45, lowpass: 3000, lowpassEnd: 300, volume: 1.2 }, { wave: 'saw', freq: 160, freqEnd: 50, decay: 0.4, lowpass: 900 }] },
  overload: { voices: [{ wave: 'noise', freq: 7000, sustain: 0.3, decay: 1.2, highpass: 1200, volume: 1 }, { wave: 'saw', freq: 70, freqEnd: 40, sustain: 0.4, decay: 1, lowpass: 600, volume: 1.2 }, { wave: 'square', freq: 880, freqEnd: 220, decay: 0.6, duty: 0.15, volume: 0.3 }] },
  railCharge: { voices: [{ wave: 'sine', freq: 300, freqEnd: 1400, attack: 0.05, sustain: 0.45, decay: 0.1, volume: 0.35, vibratoHz: 40, vibratoDepth: 0.02 }] },
  rail: { voices: [{ wave: 'sine', freq: 160, freqEnd: 50, decay: 0.5, volume: 1.4 }, { wave: 'noise', freq: 9000, decay: 0.2, highpass: 3000, volume: 0.6 }, { wave: 'triangle', freq: 2600, freqEnd: 2900, decay: 0.6, volume: 0.25, delay: 0.02 }] },
  // Phase 5 arsenal.
  knot: { voices: [{ wave: 'sine', freq: 520, freqEnd: 180, decay: 0.22, volume: 0.7, vibratoHz: 12, vibratoDepth: 0.08 }, { wave: 'noise', freq: 1200, decay: 0.08, lowpass: 1500, volume: 0.3 }] },
  knotOpen: { voices: [{ wave: 'saw', freq: 60, freqEnd: 30, sustain: 0.3, decay: 0.6, lowpass: 500, volume: 1.2 }, { wave: 'sine', freq: 900, freqEnd: 120, decay: 0.5, volume: 0.4 }] },
  knotBurst: { voices: [{ wave: 'noise', freq: 3000, decay: 0.4, lowpass: 2500, lowpassEnd: 200, volume: 1.2 }, { wave: 'sine', freq: 60, freqEnd: 180, decay: 0.3, volume: 1.2 }] },
  rocket: { voices: [{ wave: 'noise', freq: 2000, decay: 0.18, lowpass: 2500, lowpassEnd: 600, volume: 0.6 }, { wave: 'saw', freq: 240, freqEnd: 90, decay: 0.16, lowpass: 1200, volume: 0.4 }] },
  lock: { voices: [{ wave: 'square', freq: 1760, decay: 0.05, duty: 0.25, volume: 0.35 }] },
  mortar: { voices: [{ wave: 'sine', freq: 180, freqEnd: 90, decay: 0.2, volume: 0.9 }, { wave: 'noise', freq: 1500, decay: 0.1, lowpass: 1200, volume: 0.4 }] },
  dome: { voices: [{ wave: 'triangle', freq: 880, freqEnd: 220, decay: 0.8, volume: 0.4, vibratoHz: 6, vibratoDepth: 0.05 }, { wave: 'sine', freq: 110, decay: 0.6, volume: 0.6 }] },
  haste: { voices: [{ wave: 'triangle', freq: 220, freqEnd: 1320, decay: 0.6, volume: 0.4 }, { wave: 'sine', freq: 110, freqEnd: 220, decay: 0.5, volume: 0.5 }] },
  hook: { voices: [{ wave: 'square', freq: 600, freqEnd: 1800, decay: 0.1, duty: 0.15, volume: 0.4 }, { wave: 'noise', freq: 4000, decay: 0.06, highpass: 2000, volume: 0.3 }] },
  yank: { voices: [{ wave: 'saw', freq: 900, freqEnd: 140, decay: 0.25, lowpass: 2500, volume: 0.7 }] },
  echo: { voices: [{ wave: 'square', freq: 880, freqEnd: 760, decay: 0.05, duty: 0.4, volume: 0.45 }, { wave: 'noise', freq: 6000, decay: 0.03, highpass: 3000, volume: 0.25 }] },
  echoCast: { voices: [0, 1, 2].map((i) => ({ wave: 'triangle' as const, freq: 660 * Math.pow(1.5, i), decay: 0.35, delay: i * 0.08, volume: 0.35 / (i + 1) })) },
  drop: { voices: [{ wave: 'sine', freq: 70, freqEnd: 35, decay: 0.35, volume: 1.4 }, { wave: 'noise', freq: 1800, decay: 0.15, lowpass: 1400, volume: 0.7 }] },
  dropOnBeat: { voices: [{ wave: 'sine', freq: 55, freqEnd: 30, decay: 0.5, volume: 1.6 }, { wave: 'noise', freq: 2400, decay: 0.2, lowpass: 2000, volume: 0.8 }, { wave: 'square', freq: 1320, decay: 0.12, duty: 0.3, volume: 0.25 }] },
  superLaunch: { voices: [{ wave: 'noise', freq: 2000, sustain: 0.5, decay: 0.6, lowpass: 1800, volume: 1 }, { wave: 'saw', freq: 80, freqEnd: 160, sustain: 0.4, decay: 0.4, lowpass: 900, volume: 0.8 }] },
  superBoom: { voices: [{ wave: 'noise', freq: 6000, sustain: 0.4, decay: 1.8, lowpass: 5000, lowpassEnd: 120, volume: 1.6 }, { wave: 'sine', freq: 50, freqEnd: 22, sustain: 0.3, decay: 1.6, volume: 1.8 }] },
  crate: { voices: [392, 523, 659, 784, 1047].map((f, i) => ({ wave: 'square' as const, freq: f, decay: 0.15, delay: i * 0.035, duty: 0.3, volume: 0.35 })) },
  // ---- Soundtrack voices (src/audio/music.ts pitches these by playback rate) ----
  mKick: { voices: [{ wave: 'sine', freq: 150, freqEnd: 45, decay: 0.32, volume: 1.4 }, { wave: 'noise', freq: 4000, decay: 0.012, highpass: 1500, volume: 0.25 }] },
  mKickDrop: { voices: [{ wave: 'sine', freq: 170, freqEnd: 38, decay: 0.45, volume: 1.6 }, { wave: 'square', freq: 90, freqEnd: 40, decay: 0.08, duty: 0.5, lowpass: 800, volume: 0.5 }] },
  mClap: { voices: [0, 1, 2].map((i) => ({ wave: 'noise' as const, freq: 2000, decay: i === 2 ? 0.16 : 0.012, delay: i * 0.011, lowpass: 3200, highpass: 900, volume: 0.6 })) },
  mHat: { voices: [{ wave: 'noise', freq: 9000, decay: 0.035, highpass: 7000, volume: 0.35 }] },
  mOpenHat: { voices: [{ wave: 'noise', freq: 9000, decay: 0.16, highpass: 6500, volume: 0.3 }] },
  // Bass and leads are rendered on A (55 / 220 / 440 Hz) and transposed.
  mBass: { voices: [{ wave: 'saw', freq: 55, attack: 0.004, decay: 0.22, lowpass: 420, lowpassEnd: 160, volume: 0.9 }, { wave: 'sine', freq: 55, decay: 0.22, volume: 0.7 }] },
  mBassDrop: { voices: [{ wave: 'saw', freq: 55, attack: 0.004, sustain: 0.08, decay: 0.2, lowpass: 1600, lowpassEnd: 250, volume: 1 }, { wave: 'square', freq: 55.4, decay: 0.28, duty: 0.3, lowpass: 900, volume: 0.6 }, { wave: 'sine', freq: 55, decay: 0.3, volume: 0.8 }] },
  mPad: { voices: [{ wave: 'saw', freq: 220, attack: 0.35, sustain: 1.1, decay: 0.9, lowpass: 900, lowpassEnd: 500, vibratoHz: 4.5, vibratoDepth: 0.003, volume: 0.35 }, { wave: 'saw', freq: 220.9, attack: 0.35, sustain: 1.1, decay: 0.9, lowpass: 900, volume: 0.3 }] },
  mArp: { voices: [{ wave: 'square', freq: 440, decay: 0.12, duty: 0.25, lowpass: 3000, lowpassEnd: 900, volume: 0.35 }] },
  mLead: { voices: [{ wave: 'saw', freq: 440, attack: 0.005, sustain: 0.1, decay: 0.25, lowpass: 4200, lowpassEnd: 1200, volume: 0.45 }, { wave: 'saw', freq: 442.5, sustain: 0.1, decay: 0.25, lowpass: 3500, volume: 0.35 }] },
  mRiser: { voices: [{ wave: 'noise', freq: 3000, attack: 1.8, decay: 0.15, lowpass: 600, lowpassEnd: 9000, volume: 0.6 }] },
  remixWarn: { voices: [0, 1, 2].map((i) => ({ wave: 'square' as const, freq: 440, decay: 0.12, delay: i * 0.22, duty: 0.5, volume: 0.4 })) },
  remix: { voices: [{ wave: 'saw', freq: 55, freqEnd: 110, sustain: 0.8, decay: 0.5, lowpass: 600, volume: 1 }, { wave: 'noise', freq: 900, sustain: 0.8, decay: 0.4, lowpass: 700, volume: 0.6 }] },
  thunder: { voices: [{ wave: 'noise', freq: 8000, decay: 0.08, highpass: 3000, volume: 1.2 }, { wave: 'noise', freq: 3000, sustain: 0.2, decay: 1.4, lowpass: 2500, lowpassEnd: 150, volume: 1.4 }, { wave: 'sine', freq: 60, freqEnd: 30, decay: 1.2, volume: 1.2 }] },
  shard: { voices: [{ wave: 'triangle', freq: 1800, freqEnd: 2600, decay: 0.12, volume: 0.5 }] },
  split: { voices: [0, 1, 2, 3, 4].map((i) => ({ wave: 'triangle' as const, freq: 1320 * Math.pow(1.26, i), decay: 0.5, delay: i * 0.025, volume: 0.35 })) },
  parry: { voices: [{ wave: 'square', freq: 700, freqEnd: 1600, decay: 0.12, duty: 0.25, volume: 0.6 }, { wave: 'noise', freq: 5000, decay: 0.08, highpass: 2000, volume: 0.4 }] },
  block: { voices: [{ wave: 'noise', freq: 3000, decay: 0.08, highpass: 1500, volume: 0.6 }, { wave: 'triangle', freq: 1900, decay: 0.08, volume: 0.4 }] },
  dry: { voices: [{ wave: 'square', freq: 1800, decay: 0.025, duty: 0.1, volume: 0.4 }] },
  switch: { voices: [{ wave: 'noise', freq: 2500, decay: 0.05, highpass: 1000, volume: 0.4 }, { wave: 'square', freq: 400, decay: 0.03, delay: 0.06, duty: 0.2, volume: 0.3 }] },
  impact: { voices: [{ wave: 'noise', freq: 4000, decay: 0.06, highpass: 600, volume: 0.5 }] },

  // Feedback
  hit: { voices: [{ wave: 'sine', freq: 1500, decay: 0.045, volume: 0.6 }] },
  hitHead: { voices: [{ wave: 'sine', freq: 2100, decay: 0.04, volume: 0.6 }, { wave: 'sine', freq: 2800, decay: 0.05, delay: 0.045, volume: 0.6 }] },
  fragMarker: { voices: [{ wave: 'sine', freq: 180, freqEnd: 90, decay: 0.18, volume: 1 }, { wave: 'triangle', freq: 1760, decay: 0.3, delay: 0.03, volume: 0.4 }, { wave: 'triangle', freq: 2640, decay: 0.3, delay: 0.08, volume: 0.3 }] },
  hurt: { voices: [{ wave: 'noise', freq: 800, decay: 0.12, lowpass: 900, volume: 0.6 }, { wave: 'sine', freq: 90, decay: 0.1 }] },
  death: { voices: [{ wave: 'saw', freq: 400, freqEnd: 40, decay: 0.7, lowpass: 2000, lowpassEnd: 200, volume: 0.9 }] },
  shatter: { voices: [{ wave: 'noise', freq: 9000, decay: 0.4, highpass: 2500, volume: 0.6 }, { wave: 'triangle', freq: 1200, freqEnd: 300, decay: 0.35, volume: 0.3 }] },
  respawn: { voices: [{ wave: 'sine', freq: 200, freqEnd: 900, decay: 0.4, volume: 0.6 }, { wave: 'noise', freq: 3000, decay: 0.3, highpass: 2000, volume: 0.2 }] },

  // Pickups
  health: { voices: [523, 659, 784].map((f, i) => ({ wave: 'triangle' as const, freq: f, decay: 0.12, delay: i * 0.05, volume: 0.6 })) },
  mega: { voices: [523, 659, 784, 1047].map((f, i) => ({ wave: 'square' as const, freq: f, decay: 0.2, delay: i * 0.06, duty: 0.25, volume: 0.45 })) },
  armor: { voices: [{ wave: 'square', freq: 330, freqEnd: 660, decay: 0.2, duty: 0.2, volume: 0.5 }, { wave: 'noise', freq: 6000, decay: 0.1, highpass: 3000, volume: 0.25 }] },
  ammo: { voices: [{ wave: 'noise', freq: 2500, decay: 0.05, highpass: 900, volume: 0.5 }, { wave: 'noise', freq: 2000, decay: 0.06, delay: 0.08, highpass: 900, volume: 0.5 }] },
  weapon: { voices: [{ wave: 'noise', freq: 2000, decay: 0.07, highpass: 700, volume: 0.6 }, { wave: 'square', freq: 220, decay: 0.08, delay: 0.09, duty: 0.3, volume: 0.5 }, { wave: 'triangle', freq: 880, decay: 0.2, delay: 0.12, volume: 0.4 }] },
  powerup: { voices: [262, 330, 392, 523, 659].map((f, i) => ({ wave: 'saw' as const, freq: f, sustain: 0.1, decay: 0.4, delay: i * 0.04, lowpass: 3000, volume: 0.35 })) },

  // Movement
  jump: { voices: [{ wave: 'sine', freq: 220, freqEnd: 420, decay: 0.08, volume: 0.25 }] },
  land: { voices: [{ wave: 'noise', freq: 600, decay: 0.08, lowpass: 500, volume: 0.5 }] },
  dodge: { voices: [{ wave: 'noise', freq: 3000, decay: 0.16, lowpass: 4000, lowpassEnd: 800, volume: 0.45 }] },
  pad: { voices: [{ wave: 'sine', freq: 140, freqEnd: 600, decay: 0.3, volume: 0.6 }, { wave: 'triangle', freq: 600, freqEnd: 1200, decay: 0.2, volume: 0.2 }] },
  teleport: { voices: [{ wave: 'saw', freq: 1800, freqEnd: 120, decay: 0.3, lowpass: 3000, volume: 0.5 }] },
  step: { voices: [{ wave: 'noise', freq: 1200, decay: 0.05, lowpass: 900, volume: 0.6 }, { wave: 'sine', freq: 75, decay: 0.05, volume: 0.6 }] },

  // Announcer radio squelch (before each line).
  squelch: { voices: [{ wave: 'noise', freq: 8000, decay: 0.14, highpass: 1500, lowpass: 4000, volume: 0.5 }, { wave: 'square', freq: 1400, decay: 0.05, duty: 0.5, volume: 0.15 }] },
};
