/**
 * Input replays. A replay is the starting player state plus one InputFrame per tick.
 * Because the simulation is deterministic, playing the frames back reproduces the run
 * exactly, regardless of the display frame rate during recording or playback.
 */
import { copyFrame, emptyFrame, type InputFrame } from '../input/actions';
import type { PlayerState } from './movement/player';

export interface Replay {
  version: 1;
  level: string;
  start: PlayerState;
  frames: InputFrame[];
}

export class ReplayRecorder {
  private frames: InputFrame[] = [];
  private start: PlayerState | null = null;
  private level = '';

  get recording(): boolean {
    return this.start !== null;
  }

  get length(): number {
    return this.frames.length;
  }

  begin(level: string, start: PlayerState): void {
    this.level = level;
    this.start = { ...start };
    this.frames = [];
  }

  record(f: InputFrame): void {
    if (this.start) this.frames.push(copyFrame(f, emptyFrame()));
  }

  end(): Replay | null {
    if (!this.start) return null;
    const r: Replay = { version: 1, level: this.level, start: this.start, frames: this.frames };
    this.start = null;
    this.frames = [];
    return r;
  }
}

export class ReplayPlayer {
  private i = 0;
  constructor(readonly replay: Replay) {}

  get done(): boolean {
    return this.i >= this.replay.frames.length;
  }

  get progress(): number {
    return this.replay.frames.length ? this.i / this.replay.frames.length : 1;
  }

  /** Copy the next recorded frame into `out`. Returns false when finished. */
  next(out: InputFrame): boolean {
    const f = this.replay.frames[this.i];
    if (!f) return false;
    copyFrame(f, out);
    this.i++;
    return true;
  }
}
