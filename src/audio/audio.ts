/**
 * WebAudio engine: renders every synth preset into an AudioBuffer once, then plays them
 * as one-shots or loops, optionally positioned in 3D. Desktop uses HRTF panning; mobile
 * uses the cheaper equal-power panner. Browsers start audio suspended until a user
 * gesture, so the context is created lazily and resumed on the first input.
 */
import { PRESETS, renderPreset } from './synth';

export interface AudioTunables {
  master: number;
  sfx: number;
  announcer: number;
  /** Speak announcer lines with the Web Speech API (subtitles show either way). */
  voice: boolean;
  /** Adaptive soundtrack volume (0 = off). */
  music: number;
}

export const audioTunables: AudioTunables = { master: 0.8, sfx: 0.8, announcer: 1, voice: true, music: 0.45 };

export interface LoopHandle {
  source: AudioBufferSourceNode;
  gain: GainNode;
  panner: PannerNode | null;
}

export class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private music!: GainNode;
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly lastPlay = new Map<string, number>();

  constructor(
    readonly t: AudioTunables,
    private readonly hrtf: boolean,
  ) {
    const unlock = (): void => {
      this.ensure();
      void this.ctx?.resume();
    };
    for (const ev of ['pointerdown', 'keydown', 'touchstart', 'gamepadconnected']) window.addEventListener(ev, unlock, { passive: true });
  }

  /** Create the context and render every preset (about 40 short buffers). */
  ensure(): boolean {
    if (this.ctx) return true;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return false;
    const ctx = new Ctor();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.connect(ctx.destination);
    this.sfx = ctx.createGain();
    this.sfx.connect(this.master);
    this.music = ctx.createGain();
    this.music.connect(this.master);
    for (const [name, p] of Object.entries(PRESETS)) {
      const data = renderPreset(p, ctx.sampleRate);
      const buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
      buf.copyToChannel(new Float32Array(data), 0);
      this.buffers.set(name, buf);
    }
    if (typeof fetch !== 'undefined') void this.loadExternalSfx(ctx);
    return true;
  }

  private async loadExternalSfx(ctx: AudioContext): Promise<void> {
    const names = Object.keys(PRESETS);
    await Promise.all(
      names.map(async (name) => {
        try {
          const res = await fetch(`./assets/audio/${name}.wav`);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arr);
          this.buffers.set(name, decoded);
        } catch {
          /* keep synth.ts fallback buffer */
        }
      }),
    );
  }

  get running(): boolean {
    return this.ctx?.state === 'running';
  }

  /** Suspend audio when backgrounded to release audio buffers/battery. */
  suspend(): void {
    if (this.ctx?.state === 'running') void this.ctx.suspend().catch(() => undefined);
  }

  /** Resume audio when returning to the foreground. */
  resume(): void {
    if (this.ctx?.state === 'suspended') void this.ctx.resume().catch(() => undefined);
  }

  /** Update listener pose and volumes once per frame. */
  listener(x: number, y: number, z: number, yaw: number, pitch: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.master.gain.value = this.t.master;
    this.sfx.gain.value = this.t.sfx;
    this.music.gain.value = this.t.music;
    const l = ctx.listener;
    const cp = Math.cos(pitch);
    const fx = -Math.sin(yaw) * cp;
    const fy = Math.sin(pitch);
    const fz = -Math.cos(yaw) * cp;
    if (l.positionX) {
      l.positionX.value = x;
      l.positionY.value = y;
      l.positionZ.value = z;
      l.forwardX.value = fx;
      l.forwardY.value = fy;
      l.forwardZ.value = fz;
      l.upX.value = 0;
      l.upY.value = 1;
      l.upZ.value = 0;
    } else {
      l.setPosition(x, y, z);
      l.setOrientation(fx, fy, fz, 0, 1, 0);
    }
  }

  private panner(x: number, y: number, z: number): PannerNode {
    const p = this.ctx!.createPanner();
    p.panningModel = this.hrtf ? 'HRTF' : 'equalpower';
    p.distanceModel = 'inverse';
    p.refDistance = 4;
    p.maxDistance = 120;
    p.rolloffFactor = 1.2;
    p.positionX.value = x;
    p.positionY.value = y;
    p.positionZ.value = z;
    return p;
  }

  /**
   * Play a one-shot. With a position it is spatialised; without, it plays flat (the
   * player's own sounds and UI). `rate` shifts pitch; very frequent repeats are thinned.
   */
  play(name: string, gain = 1, rate = 1, pos?: { x: number; y: number; z: number }): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const buf = this.buffers.get(name);
    if (!buf) return;
    const now = ctx.currentTime;
    const last = this.lastPlay.get(name) ?? -1;
    if (now - last < 0.025) return;
    this.lastPlay.set(name, now);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g);
    if (pos) {
      const p = this.panner(pos.x, pos.y, pos.z);
      g.connect(p);
      p.connect(this.sfx);
    } else g.connect(this.sfx);
    src.start();
  }

  /**
   * Schedule a soundtrack note at audio time `when` on the music bus (sample-accurate;
   * the sequencer runs ahead of time). `rate` = 2^(semitones/12) pitches the buffer.
   */
  playAt(name: string, when: number, gain = 1, rate = 1): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || this.t.music <= 0) return;
    const buf = this.buffers.get(name);
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g);
    g.connect(this.music);
    src.start(Math.max(when, ctx.currentTime));
  }

  /** Start a looping sound (beam, shield); stop it with stopLoop. */
  loop(name: string, gain = 1, pos?: { x: number; y: number; z: number }): LoopHandle | null {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return null;
    const buf = this.buffers.get(name);
    if (!buf) return null;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g);
    let p: PannerNode | null = null;
    if (pos) {
      p = this.panner(pos.x, pos.y, pos.z);
      g.connect(p);
      p.connect(this.sfx);
    } else g.connect(this.sfx);
    src.start();
    return { source: src, gain: g, panner: p };
  }

  moveLoop(h: LoopHandle, x: number, y: number, z: number): void {
    if (!h.panner) return;
    h.panner.positionX.value = x;
    h.panner.positionY.value = y;
    h.panner.positionZ.value = z;
  }

  stopLoop(h: LoopHandle | null): void {
    if (!h || !this.ctx) return;
    h.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
    h.source.stop(this.ctx.currentTime + 0.1);
  }
}
