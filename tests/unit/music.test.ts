/** Adaptive soundtrack: clock lock to the sim beat, layering, and the music spectacles. */
import { describe, expect, it } from 'vitest';
import { Music } from '../../src/audio/music';
import type { AudioEngine } from '../../src/audio/audio';
import { generateMap } from '../../src/world/gen/generate';
import { GameSim } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { config } from '../../src/core/config';
import { combatTunables } from '../../src/game/combat/config';
import { botTunables } from '../../src/ai/bot';
import { matchTunables, SpectacleId } from '../../src/game/match';
import { navFromData } from '../../src/render/mapOverlays';
import { emptyFrame } from '../../src/input/actions';
import { CombatEventType as E } from '../../src/game/combat/types';

interface Note {
  name: string;
  when: number;
  gain: number;
  rate: number;
}

function fakeAudio(): { audio: AudioEngine; notes: Note[]; ctx: { currentTime: number; state: string } } {
  const ctx = { currentTime: 10, state: 'running' };
  const notes: Note[] = [];
  const audio = { ctx, playAt: (name: string, when: number, gain = 1, rate = 1) => notes.push({ name, when, gain, rate }) } as unknown as AudioEngine;
  return { audio, notes, ctx };
}

/** Drive the sequencer for `seconds` at 60 fps with the sim clock starting at simT0. */
function drive(m: Music, ctx: { currentTime: number }, seconds: number, simT0: number, beatLen: number, jitter = 0): void {
  for (let i = 0; i < seconds * 60; i++) {
    ctx.currentTime += 1 / 60 + (i % 7 === 0 ? jitter : 0);
    m.update(simT0 + i / 60, beatLen);
  }
}

describe('adaptive music', () => {
  const beatLen = 60 / 150;

  it('kicks land on the sim beat (plus a fixed latency), each step once', () => {
    const { audio, notes, ctx } = fakeAudio();
    const m = new Music(audio);
    m.level = 2;
    drive(m, ctx, 8, 0, beatLen);
    const kicks = notes.filter((n) => n.name === 'mKick');
    expect(kicks.length).toBeGreaterThanOrEqual(18);
    // Audio time minus the clock offset (10 s at sim time 0) is a whole number of beats.
    const offset = 10 + 1 / 60; // the first frame's measurement
    for (const k of kicks) {
      const beats = (k.when - offset - 0.06) / beatLen;
      expect(Math.abs(beats - Math.round(beats))).toBeLessThan(0.02);
    }
    // No double scheduling.
    const keys = new Set(notes.map((n) => `${n.name}|${n.when.toFixed(4)}|${n.rate.toFixed(4)}`));
    expect(keys.size).toBe(notes.length);
  });

  it('layers by intensity: calm pads, mid drums and bass, the drop adds lead and drop bass', () => {
    const layers = (level: number): Set<string> => {
      const { audio, notes, ctx } = fakeAudio();
      const m = new Music(audio);
      m.level = level;
      drive(m, ctx, 8, 0, beatLen);
      return new Set(notes.map((n) => n.name));
    };
    expect([...layers(0)]).toEqual(['mPad']);
    const mid = layers(2);
    for (const n of ['mKick', 'mHat', 'mClap', 'mBass']) expect(mid.has(n)).toBe(true);
    expect(mid.has('mArp')).toBe(false);
    expect(layers(3).has('mArp')).toBe(true);
    const drop = layers(4);
    for (const n of ['mKickDrop', 'mBassDrop', 'mLead', 'mOpenHat']) expect(drop.has(n)).toBe(true);
    expect(drop.has('mKick')).toBe(false);
  });

  it('re-locks after a hitch instead of drifting', () => {
    const { audio, notes, ctx } = fakeAudio();
    const m = new Music(audio);
    m.level = 2;
    drive(m, ctx, 2, 0, beatLen);
    ctx.currentTime += 0.5; // the tab stalled; the sim catches up separately
    notes.length = 0;
    drive(m, ctx, 4, 2, beatLen);
    const offset = ctx.currentTime - (2 + (4 * 60 - 1) / 60);
    const kicks = notes.filter((n) => n.name === 'mKick').slice(-4);
    for (const k of kicks) {
      const beats = (k.when - offset - 0.06) / beatLen;
      expect(Math.abs(beats - Math.round(beats))).toBeLessThan(0.05);
    }
  });
});

describe('music spectacles', () => {
  const seed = 'REMIX-TEST-SEED-3';
  const m = generateMap(seed, { mode: 'frenzy' });
  const sim = (): GameSim =>
    new GameSim(structuredClone(m.level), movementTunables, config.flyer, {
      spawns: m.spawns,
      items: m.items,
      team: false,
      combatTunables,
      bots: { ...botTunables, taunts: false, count: 3 },
      match: { ...structuredClone(matchTunables), warmup: 0 },
      mode: 'frenzy',
      players: 4,
      nav: navFromData(m),
      goals: [...m.items.map((x) => x.node), ...m.spawns.map((x) => x.node)],
      seed,
      noPlayer: true,
    });

  it('The Drop sets the drop window; Arena Flip remixes now', () => {
    let drop = false;
    let flip = false;
    // Spectacle choice is seeded: run fills until both have been seen.
    for (let tries = 0; tries < 40 && !(drop && flip); tries++) {
      const s = sim();
      s.step(emptyFrame(), 1 / 60);
      for (let k = 0; k <= tries; k++) {
        s.matchState!.addHype(100);
        let id = -1;
        const before = s.remix!.count;
        for (let i = 0; i < 30 * 60 && id < 0; i++) {
          s.step(emptyFrame(), 1 / 60);
          const c = s.combat!;
          for (let e = 0; e < c.eventCount; e++) if (c.events[e]!.type === E.Spectacle && c.events[e]!.flags === 1) id = c.events[e]!.value;
        }
        if (id === SpectacleId.Drop) {
          expect(s.combat!.dropT).toBeGreaterThan(matchTunables.hype.dropTime - 0.5);
          drop = true;
        }
        if (id === SpectacleId.ArenaFlip) {
          // The flip lands on the same tick the Spectacle starts.
          expect(s.remix!.count).toBe(before + 1);
          flip = true;
        }
        // Let the spectacle and the cooldown pass.
        for (let i = 0; i < (matchTunables.hype.spectacleTime + matchTunables.hype.cooldown + 1) * 60; i++) s.step(emptyFrame(), 1 / 60);
      }
    }
    expect(drop).toBe(true);
    expect(flip).toBe(true);
  }, 120_000);
});
