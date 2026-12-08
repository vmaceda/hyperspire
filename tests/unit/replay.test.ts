/**
 * Phase 1 acceptance: movement is identical at 30, 60 and 144 fps render rates, and a
 * recorded replay reproduces a run exactly. Uses the real Movement Lab map and the
 * real input layer (keys go through InputCollector, as in the game).
 */
import { describe, expect, it } from 'vitest';
import { FixedStepLoop } from '../../src/core/loop';
import { InputCollector } from '../../src/input/collector';
import { defaultBindings } from '../../src/input/bindings';
import { config } from '../../src/core/config';
import { emptyFrame } from '../../src/input/actions';
import { GameSim } from '../../src/game/sim';
import { movementTunables } from '../../src/game/movement/tunables';
import { MOVEMENT_LAB } from '../../src/world/maps/movementLab';
import { ReplayPlayer, ReplayRecorder, type Replay } from '../../src/game/replay';
import type { PlayerState } from '../../src/game/movement/player';

/** Keys held at simulated time t: a run that jumps, dodges, slides, strafes and turns. */
function keysAt(t: number): string[] {
  const k: string[] = [];
  if (t < 9) k.push('KeyW');
  if (t > 1 && t < 1.05) k.push('Space');
  if (t > 1.3 && t < 1.35) k.push('Space'); // double jump
  if (t > 2.2 && t < 2.25) k.push('ShiftLeft'); // dodge
  if (t > 3 && t < 4.2) k.push('KeyC'); // slide
  if (t > 4.5 && t < 6) k.push('KeyD');
  if (t > 5 && t < 5.05) k.push('Space');
  if (t > 6.5 && t < 6.55) k.push('KeyQ'); // throw Blink Disc
  if (t > 7.2 && t < 7.25) k.push('KeyQ'); // teleport to it
  return k;
}
const ALL = ['KeyW', 'KeyD', 'Space', 'ShiftLeft', 'KeyC', 'KeyQ'];
const mouseAt = (t: number): number => (t > 4 && t < 6 ? 400 : t > 7.5 ? -250 : 0); // counts per second

function newSim(): GameSim {
  return new GameSim(MOVEMENT_LAB, structuredClone(movementTunables), config.flyer);
}

function playLive(fps: number, seconds: number, rec?: ReplayRecorder): PlayerState {
  const sim = newSim();
  const c = new InputCollector(defaultBindings(), { ...config.input });
  const loop = new FixedStepLoop({ ...config.loop });
  const frame = emptyFrame();
  rec?.begin(MOVEMENT_LAB.name, sim.player);
  let simT = 0;
  for (let i = 0; i < Math.round(fps * seconds); i++) {
    loop.advance(1 / fps, (dt) => {
      const keys = keysAt(simT);
      for (const k of ALL) keys.includes(k) ? c.keyDown(k) : c.keyUp(k);
      c.mouseMove(mouseAt(simT) * dt, 0);
      c.sampleTick(dt, frame);
      rec?.record(frame);
      sim.step(frame, dt);
      simT += dt;
    });
  }
  return sim.snapshot();
}

function playReplay(r: Replay, fps: number): PlayerState {
  const sim = newSim();
  Object.assign(sim.player, r.start);
  const player = new ReplayPlayer(r);
  const loop = new FixedStepLoop({ ...config.loop });
  const frame = emptyFrame();
  while (!player.done) {
    loop.advance(1 / fps, (dt) => {
      if (player.next(frame)) sim.step(frame, dt);
    });
  }
  return sim.snapshot();
}

describe('Phase 1 replay acceptance', () => {
  it('the scripted run is bit-identical at 30, 60 and 144 fps', () => {
    const a = playLive(30, 9);
    const b = playLive(60, 9);
    const c = playLive(144, 9);
    expect(b).toEqual(a);
    expect(c).toEqual(a);
    // Sanity: the run actually went somewhere and exercised the moves.
    expect(Math.hypot(a.x, a.z - 40)).toBeGreaterThan(30);
  });

  it('a recorded replay reproduces the run exactly at any playback frame rate', () => {
    const rec = new ReplayRecorder();
    const live = playLive(60, 9, rec);
    const replay = rec.end()!;
    expect(replay.frames.length).toBeGreaterThan(500);
    // JSON round trip, as when a replay is exported and loaded.
    const loaded = JSON.parse(JSON.stringify(replay)) as Replay;
    expect(playReplay(loaded, 30)).toEqual(live);
    expect(playReplay(loaded, 144)).toEqual(live);
  });

  it('spawns standing on the Movement Lab floor', () => {
    const sim = newSim();
    for (let i = 0; i < 30; i++) sim.step(emptyFrame(), 1 / 60);
    expect(sim.player.grounded).toBe(true);
    expect(Math.abs(sim.player.y)).toBeLessThan(0.02);
  });
});

describe('Movement Lab layout', () => {
  it('every jump pad lands on its target with no input', () => {
    MOVEMENT_LAB.pads.forEach((pad) => {
      const sim = newSim();
      Object.assign(sim.player, { x: pad.pos[0], y: pad.pos[1] + 0.01, z: pad.pos[2], grounded: false, peakY: pad.pos[1] });
      let launched = false;
      for (let i = 0; i < 400; i++) {
        sim.step(emptyFrame(), 1 / 60);
        if (sim.player.events & 128) launched = true;
      }
      const p = sim.player;
      expect(launched, `pad at ${pad.pos}`).toBe(true);
      expect(p.grounded, `pad at ${pad.pos}`).toBe(true);
      expect(Math.abs(p.y - pad.target[1]), `pad at ${pad.pos}`).toBeLessThan(0.1);
      expect(Math.hypot(p.x - pad.target[0], p.z - pad.target[2]), `pad at ${pad.pos}`).toBeLessThan(2);
    });
  });
});
