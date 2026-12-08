/**
 * Generator tunables. Typed config, exposed in the debug panel; changing a value that
 * affects output must also bump GENERATOR_VERSION so shared seeds stay meaningful.
 */
import type { ModeId, SizeClass, ThemeId } from './types';

/** Bump whenever generator output for a given seed changes. */
export const GENERATOR_VERSION = 1;

export interface ModeRules {
  size: SizeClass;
  players: [number, number];
  rooms: [number, number];
  spawns: number;
  weapons: number;
  powerups: number;
  health: number;
  armor: number;
  ammo: number;
}

export interface GenTunables {
  modes: Record<ModeId, ModeRules>;
  themes: ThemeId[];
  maxAttempts: number;
  /** Extra cells kept free between spaces so connectors can route. */
  spaceMargin: number;
  forceIterations: number;
  /** Uncovered sightlines longer than this fail, except sniper lanes. */
  maxSightline: number;
  /** Sample spacing (m) for nav nodes. */
  navSpacing: number;
  /** Spawn-to-nearest-weapon path distance spread allowed across spawns (0.15 = 15%). */
  spawnFairness: number;
  /** Required fraction of nav samples with a line of sight to the landmark crown. */
  landmarkVisibility: number;
  /** Minimum distinct walkable height layers. */
  minLayers: number;
}

export const genTunables: GenTunables = {
  modes: {
    duel: { size: 'small', players: [2, 2], rooms: [4, 5], spawns: 6, weapons: 3, powerups: 1, health: 5, armor: 2, ammo: 4 },
    frenzy: { size: 'medium', players: [4, 12], rooms: [6, 7], spawns: 12, weapons: 6, powerups: 2, health: 8, armor: 3, ammo: 7 },
    team: { size: 'large', players: [4, 12], rooms: [8, 9], spawns: 16, weapons: 8, powerups: 3, health: 10, armor: 4, ammo: 9 },
    gauntlet: { size: 'linear', players: [1, 1], rooms: [8, 10], spawns: 1, weapons: 6, powerups: 2, health: 10, armor: 3, ammo: 8 },
  },
  themes: ['neon-foundry', 'orbital-cathedral', 'glacier-relay'],
  maxAttempts: 24,
  spaceMargin: 2,
  forceIterations: 160,
  maxSightline: 60,
  navSpacing: 1.5,
  spawnFairness: 0.15,
  landmarkVisibility: 0.5,
  minLayers: 3,
};
