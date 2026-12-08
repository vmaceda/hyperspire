/**
 * Themes: palettes plus the gameplay each theme adds (applied by the space builders as
 * zones and surface kinds):
 *   Neon Foundry       conveyor corridors and ring belts; molten pools in hub pits
 *   Orbital Cathedral  low-gravity naves (atriums 0.45x, open spaces 0.6x)
 *   Glacier Relay      ice floors in open spaces and on bridges that reward slides
 *   Storm Spire        lightning strikes open-sky floors (a 1.2 s warning ring first)
 *   Flooded Server Farm coolant pools in open spaces: wading is slower, and coolant
 *                      conducts Arc Lance damage to everyone else standing in it
 *   Candy Reactor      bouncy floors in hubs, plazas and atriums: drops of 2 m or more
 *                      rebound (crouch to land softly)
 * Orbital Cathedral atriums also float rail prisms: a Prism Rail beam through one splits.
 */
import type { ThemeId } from './types';

export interface ThemePalette {
  name: string;
  /** Colour per SurfaceKind: Floor, Wall, Block, Platform, Tower, Ramp, Trim, Hazard, Ice, Conveyor, Accent. */
  kinds: number[];
  /** Grid line colour on surfaces. */
  line: number;
  fog: number;
  sky: number;
  /** Landmark crown glow. */
  crown: number;
  gameplay: string;
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  'neon-foundry': {
    name: 'NEON FOUNDRY',
    kinds: [0x2a2422, 0x3a2f2b, 0x433631, 0x3b302b, 0x4a3530, 0x463a2c, 0xff8a2a, 0xff4a10, 0x9fe8ff, 0x5c4a20, 0xffd23a],
    line: 0xff7a1a,
    fog: 0x1a0d08,
    sky: 0x120805,
    crown: 0xff9a3a,
    gameplay: 'Conveyor floors carry you; molten pools burn.',
  },
  'orbital-cathedral': {
    name: 'ORBITAL CATHEDRAL',
    kinds: [0x24223a, 0x302c4e, 0x38335a, 0x2c3456, 0x3c3060, 0x343a56, 0xc77dff, 0xff3a6a, 0x9fe8ff, 0x3a3a5a, 0x7df9ff],
    line: 0xb07cff,
    fog: 0x0c0a1c,
    sky: 0x05040f,
    crown: 0xd59cff,
    gameplay: 'Low-gravity naves: jumps go higher in atriums and open spaces.',
  },
  'glacier-relay': {
    name: 'GLACIER RELAY',
    kinds: [0x22303a, 0x2c3e4a, 0x344a58, 0x2a4656, 0x324a5c, 0x2e4a52, 0x7df9ff, 0xff4a4a, 0x8fd8ff, 0x3a4a5a, 0xffffff],
    line: 0x5fe0ff,
    fog: 0x0a141c,
    sky: 0x050a10,
    crown: 0xbff4ff,
    gameplay: 'Ice floors: low friction, slide to keep your speed.',
  },
  'storm-spire': {
    name: 'STORM SPIRE',
    kinds: [0x1e2430, 0x283040, 0x2e3648, 0x2a3446, 0x323a50, 0x2c3444, 0xffe25a, 0xff4a4a, 0x9fe8ff, 0x3a3a4a, 0xbfd4ff],
    line: 0xffe25a,
    fog: 0x0c1018,
    sky: 0x06080e,
    crown: 0xfff2a0,
    gameplay: 'Lightning strikes open floors: watch for the warning ring.',
  },
  'flooded-server-farm': {
    name: 'FLOODED SERVER FARM',
    kinds: [0x16262a, 0x1e3236, 0x223a3e, 0x1c3438, 0x24403e, 0x1e3836, 0x3aff8a, 0xff4a4a, 0x8fd8ff, 0x2a3a3a, 0x3affd0],
    line: 0x3aff8a,
    fog: 0x061210,
    sky: 0x030806,
    crown: 0x8affc0,
    gameplay: 'Coolant pools slow you and conduct Arc Lance shocks.',
  },
  'candy-reactor': {
    name: 'CANDY REACTOR',
    kinds: [0x34203a, 0x442a4a, 0x4c2e52, 0x3e2a50, 0x52305a, 0x4a2e48, 0xff7ad8, 0xff4a4a, 0x9fe8ff, 0x5a3a4a, 0xfff07a],
    line: 0xff7ad8,
    fog: 0x180a18,
    sky: 0x0e050e,
    crown: 0xffb0ea,
    gameplay: 'Bouncy floors: big drops rebound you; crouch to land softly.',
  },
};

/** The hand-built Movement Lab's palette (the Phase 1 graybox colours). */
export const LAB_PALETTE: ThemePalette = {
  name: 'MOVEMENT LAB',
  kinds: [0x262b38, 0x343a4a, 0x3b4256, 0x2f4a5a, 0x40384f, 0x3d4a3a, 0x22e6ff, 0xff4a10, 0x9fe8ff, 0x5c4a20, 0x22e6ff],
  line: 0x22e6ff,
  fog: 0x070914,
  sky: 0x05060c,
  crown: 0x22e6ff,
  gameplay: 'Hand-built test map for every movement mechanic.',
};
