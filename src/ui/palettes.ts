/**
 * Colour-blind palettes. Each swaps the gameplay-critical colours (teams, enemies,
 * health and armour, hit markers, danger) for sets that stay distinct under that
 * colour-vision deficiency. Built from the Okabe-Ito palette (blue/orange/yellow for
 * red-green deficiencies; red/teal/pink for tritanopia), all tuned to stay bright on
 * the dark arenas.
 */
import type { ColorBlindMode } from '../core/settings';

export interface Palette {
  /** CSS custom properties written on :root. */
  css: Record<string, string>;
  team: [number, number];
  /** Team names follow the team colours (RED/BLUE, ORANGE/BLUE, RED/TEAL). */
  teamNames: [string, string];
  enemyGlow: number[];
  visors: number[];
  outline: number;
}

const DEFAULT_VISORS = [0x22e6ff, 0xff5a3a, 0xffd23a, 0x9aff4a, 0xff4ad8, 0x4a8cff, 0xff9a2a, 0x3affc0, 0xc07aff, 0xffffff, 0xff3a7a, 0x7affea];

export const PALETTES: Record<ColorBlindMode, Palette> = {
  off: {
    css: { '--c-enemy': '#ff3a3a', '--c-ally': '#3a8aff', '--c-health': '#6dff9c', '--c-armor': '#22e6ff', '--c-hit': '#ffffff', '--c-head': '#ff3a3a', '--c-danger': '#ff5d73' },
    team: [0xff3a3a, 0x3a8aff],
    teamNames: ['RED', 'BLUE'],
    enemyGlow: [0xffd23a, 0xff8a2a, 0xff3a3a, 0xb06aff, 0x5ae0ff, 0x7dff6a, 0xff3af0],
    visors: DEFAULT_VISORS,
    outline: 0xffee00,
  },
  // Red-green (green-weak): blue versus orange/yellow; no red-green pairs.
  deuteranopia: {
    css: { '--c-enemy': '#ff9f1c', '--c-ally': '#2f80ff', '--c-health': '#f0e442', '--c-armor': '#56b4e9', '--c-hit': '#ffffff', '--c-head': '#ffd23a', '--c-danger': '#ff9f1c' },
    team: [0xff9f1c, 0x2f80ff],
    teamNames: ['ORANGE', 'BLUE'],
    enemyGlow: [0xf0e442, 0xff9f1c, 0xe69f00, 0x56b4e9, 0x2f80ff, 0xffffff, 0xcc79a7],
    visors: [0x56b4e9, 0xe69f00, 0xf0e442, 0xffffff, 0xcc79a7, 0x2f80ff, 0xff9f1c, 0x9fd8ff, 0xffe9a0, 0xd0d0ff, 0xffb070, 0x80c0ff],
    outline: 0xffffff,
  },
  // Red-weak: reds look dark, so the enemy colour is a bright amber.
  protanopia: {
    css: { '--c-enemy': '#ffb000', '--c-ally': '#4c8dff', '--c-health': '#f0e442', '--c-armor': '#56b4e9', '--c-hit': '#ffffff', '--c-head': '#ffe23a', '--c-danger': '#ffb000' },
    team: [0xffb000, 0x4c8dff],
    teamNames: ['AMBER', 'BLUE'],
    enemyGlow: [0xf0e442, 0xffb000, 0xffd070, 0x56b4e9, 0x4c8dff, 0xffffff, 0xcc79a7],
    visors: [0x56b4e9, 0xffb000, 0xf0e442, 0xffffff, 0xcc79a7, 0x4c8dff, 0xffd070, 0x9fd8ff, 0xffe9a0, 0xd0d0ff, 0xffc840, 0x80c0ff],
    outline: 0xffffff,
  },
  // Blue-yellow: red versus teal, pink for armour; no blue-green or yellow-violet pairs.
  tritanopia: {
    css: { '--c-enemy': '#ff2d55', '--c-ally': '#19d3c5', '--c-health': '#ffffff', '--c-armor': '#ff9fd0', '--c-hit': '#ffffff', '--c-head': '#ff2d55', '--c-danger': '#ff2d55' },
    team: [0xff2d55, 0x19d3c5],
    teamNames: ['RED', 'TEAL'],
    enemyGlow: [0xff9fd0, 0xff2d55, 0xd00030, 0x19d3c5, 0xffffff, 0x9be8e0, 0xff60a0],
    visors: [0x19d3c5, 0xff2d55, 0xff9fd0, 0xffffff, 0xd00030, 0x9be8e0, 0xff60a0, 0x60f0e0, 0xffc0d8, 0xa0a0a0, 0xff8080, 0x40b0a8],
    outline: 0xffffff,
  },
};
