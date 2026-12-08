/**
 * Space builders: turn each placed macro-graph room and each routed connector into kit
 * pieces. Each builder also registers walk regions (for nav sampling and items), gap
 * candidates for the traversal validator, and theme zones.
 */
import type { Rng } from '../../core/rng';
import { SurfaceKind as K, type Vec3 } from '../level';
import type { MapBuilder, Opening } from './kit';
import { CELL, SIDE_DX, SIDE_DZ, SpaceType, STOREY, WALL, type Connector, type Door, type MacroGraph, type Side, type SpaceNode, type ThemeId } from './types';

const H = WALL / 2;
const DOOR_W = 3;
const DOOR_H = 3;

/** A platform rectangle the validator should try to jump between. */
export interface PlatformRect {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  y: number;
  space: number;
}

export interface GapCandidate {
  a: PlatformRect;
  b: PlatformRect;
  /** Axis of travel from a to b. */
  dir: Side;
}

export interface BuildCtx {
  b: MapBuilder;
  rng: Rng;
  theme: ThemeId;
  g: MacroGraph;
  doors: Door[];
  gaps: GapCandidate[];
}

const m = (cells: number): number => cells * CELL;

function doorsOf(ctx: BuildCtx, n: SpaceNode): Door[] {
  return ctx.doors.filter((d) => d.space === n.id);
}

/** Door opening for a wall on side s of a room, in the wall's u coordinate. */
function doorOpening(d: Door): Opening {
  const u = d.side === 0 || d.side === 2 ? m(d.i) : m(d.k);
  const y = d.level * STOREY;
  return { u0: u + (CELL - DOOR_W) / 2, u1: u + (CELL + DOOR_W) / 2, y0: y, y1: y + DOOR_H };
}

/** Perimeter walls of a room's footprint, with door openings plus any extra openings. */
function roomWalls(ctx: BuildCtx, n: SpaceNode, y0: number, y1: number, extra: (side: Side) => Opening[] = () => [], skip: Side[] = []): void {
  const X0 = m(n.x0);
  const X1 = m(n.x0 + n.w);
  const Z0 = m(n.z0);
  const Z1 = m(n.z0 + n.d);
  const ds = doorsOf(ctx, n);
  for (const s of [0, 1, 2, 3] as Side[]) {
    if (skip.includes(s)) continue;
    const ops = ds.filter((d) => d.side === s).map(doorOpening).concat(extra(s));
    if (s === 0) ctx.b.wall('x', Z0, X0 - H, X1 + H, y0, y1, ops);
    if (s === 2) ctx.b.wall('x', Z1, X0 - H, X1 + H, y0, y1, ops);
    if (s === 3) ctx.b.wall('z', X0, Z0 + H, Z1 - H, y0, y1, ops);
    if (s === 1) ctx.b.wall('z', X1, Z0 + H, Z1 - H, y0, y1, ops);
  }
  // Emissive base trims on the inside faces.
  const y = n.level * STOREY + 0.02;
  ctx.b.trim('x', Z0 + H, X0 + H, X1 - H, y, 0.04);
  ctx.b.trim('x', Z1 - H, X0 + H, X1 - H, y, -0.04);
  ctx.b.trim('z', X0 + H, Z0 + H, Z1 - H, y, 0.04);
  ctx.b.trim('z', X1 - H, Z0 + H, Z1 - H, y, -0.04);
}

/** Railings around an open footprint, with gaps at doors. */
function roomRailings(ctx: BuildCtx, n: SpaceNode, y: number, levelOfDoors: number): void {
  const ds = doorsOf(ctx, n).filter((d) => d.level === levelOfDoors);
  const X0 = m(n.x0);
  const X1 = m(n.x0 + n.w);
  const Z0 = m(n.z0);
  const Z1 = m(n.z0 + n.d);
  for (const s of [0, 1, 2, 3] as Side[]) {
    const along = s === 0 || s === 2;
    const a = along ? X0 : Z0;
    const b = along ? X1 : Z1;
    const line = s === 0 ? Z0 : s === 2 ? Z1 : s === 3 ? X0 : X1;
    const cuts = ds.filter((d) => d.side === s).map((d) => (along ? m(d.i) : m(d.k)));
    cuts.sort((p, q) => p - q);
    let u = a;
    for (const c of cuts) {
      ctx.b.railing(along ? 'x' : 'z', line, u, c + 0.25, y);
      u = c + CELL - 0.25;
    }
    ctx.b.railing(along ? 'x' : 'z', line, u, b, y);
  }
}

function iceZone(ctx: BuildCtx, x0: number, z0: number, x1: number, z1: number, y: number): void {
  ctx.b.zones.push({ min: [x0, y - 0.3, z0], max: [x1, y + 0.7, z1], frictionScale: 0.12, accelScale: 0.3 });
}

/**
 * Phase 5 theme features on an open floor (no RNG, so older themes are unchanged):
 *   Flooded Server Farm  a coolant pool over the middle 60% of the floor (0.3 m deep)
 *   Candy Reactor        the whole floor bounces (the zone reaches 1.5 m up so a falling
 *                        body is inside it on the landing tick)
 *   Storm Spire          the floor centre is a lightning spot (open-sky spaces only)
 */
function themeFloor(ctx: BuildCtx, x0: number, z0: number, x1: number, z1: number, y: number, openSky: boolean): void {
  const b = ctx.b;
  if (ctx.theme === 'flooded-server-farm') {
    const ix = (x1 - x0) * 0.2;
    const iz = (z1 - z0) * 0.2;
    b.zones.push({ min: [x0 + ix, y - 0.3, z0 + iz], max: [x1 - ix, y + 0.9, z1 - iz], coolant: true, speedScale: 0.7, accelScale: 0.7 });
  } else if (ctx.theme === 'candy-reactor') {
    b.zones.push({ min: [x0, y - 0.3, z0], max: [x1, y + 1.5, z1], bounce: 0.85 });
  } else if (ctx.theme === 'storm-spire' && openSky) {
    b.strikes.push([(x0 + x1) / 2, y, (z0 + z1) / 2]);
  }
}

// =======================================================================================
// Tower: solid core with an exterior spiral walkway, ledges, anchors and a roof pad.

export function buildTower(ctx: BuildCtx, cx: number, cz: number, y0: number, storeys: number, space: number, padSide: Side): void {
  const { b, rng } = ctx;
  const roof = y0 + storeys * STOREY;
  b.box(cx - 4, y0 - 0.5, cz - 4, cx + 4, roof, cz + 4, K.Tower);
  const s0 = rng.int(0, 3);
  const used: { side: number; lo: number; hi: number }[] = [];
  for (let s = 0; s < storeys; s++) {
    const q = (s0 + s) % 4;
    const h0 = y0 + s * STOREY;
    const h1 = h0 + STOREY;
    used.push({ side: q, lo: h0, hi: h1 });
    if (q === 0) b.ramp(cx - 4, cz - 6, cx + 4, cz - 4, h0, h1, '+x');
    if (q === 1) b.ramp(cx + 4, cz - 4, cx + 6, cz + 4, h0, h1, '+z');
    if (q === 2) b.ramp(cx - 4, cz + 4, cx + 4, cz + 6, h0, h1, '-x');
    if (q === 3) b.ramp(cx - 6, cz - 4, cx - 4, cz + 4, h0, h1, '-z');
    // Corner landing at the top of this flight.
    const cxs = [cx + 4, cx + 4, cx - 6, cx - 6][q]!;
    const czs = [cz - 6, cz + 4, cz + 4, cz - 6][q]!;
    b.slab(cxs, czs, cxs + 2, czs + 2, h1, K.Tower);
    // Storey ring trim on the core.
    b.box(cx - 4.04, h1 - 0.4, cz - 4.04, cx + 4.04, h1 - 0.28, cz + 4.04, K.Trim);
  }
  b.region(cx - 4, cz - 4, cx + 4, cz + 4, roof, space, 'roof');
  // Exterior ledges at mid-storey heights on faces the walkway does not pass nearby.
  for (let s = 1; s < storeys; s++) {
    const hl = y0 + s * STOREY + 2;
    const free = [0, 1, 2, 3].filter((q) => !used.some((u) => u.side === q && u.hi > hl - 3.5 && u.lo < hl + 3.5));
    if (free.length === 0 || !rng.chance(0.7)) continue;
    const q = rng.pick(free);
    const w = 1.5;
    if (q === 0) {
      b.slab(cx - 1.5, cz - 4 - w, cx + 1.5, cz - 4, hl, K.Tower, 0.4);
      b.region(cx - 1.5, cz - 4 - w, cx + 1.5, cz - 4, hl, space, 'ledge');
      b.anchors.push({ pos: [cx, hl + 3.2, cz - 4 - 2.2] });
    } else if (q === 2) {
      b.slab(cx - 1.5, cz + 4, cx + 1.5, cz + 4 + w, hl, K.Tower, 0.4);
      b.region(cx - 1.5, cz + 4, cx + 1.5, cz + 4 + w, hl, space, 'ledge');
      b.anchors.push({ pos: [cx, hl + 3.2, cz + 4 + 2.2] });
    } else if (q === 1) {
      b.slab(cx + 4, cz - 1.5, cx + 4 + w, cz + 1.5, hl, K.Tower, 0.4);
      b.region(cx + 4, cz - 1.5, cx + 4 + w, cz + 1.5, hl, space, 'ledge');
      b.anchors.push({ pos: [cx + 4 + 2.2, hl + 3.2, cz] });
    } else {
      b.slab(cx - 4 - w, cz - 1.5, cx - 4, cz + 1.5, hl, K.Tower, 0.4);
      b.region(cx - 4 - w, cz - 1.5, cx - 4, cz + 1.5, hl, space, 'ledge');
      b.anchors.push({ pos: [cx - 4 - 2.2, hl + 3.2, cz] });
    }
  }
  // Anchors above the roof corners.
  for (const [ax, az] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const) {
    if (rng.chance(0.5)) b.anchors.push({ pos: [cx + ax * 5, roof + 2.5, cz + az * 5] });
  }
  // Jump pad from the base to the roof.
  const px = cx + SIDE_DX[padSide] * 9;
  const pz = cz + SIDE_DZ[padSide] * 9;
  b.pad([px, y0, pz], [cx + SIDE_DX[padSide] * 1.5, roof, cz + SIDE_DZ[padSide] * 1.5], 2.5);
}

// =======================================================================================

export function buildSpace(ctx: BuildCtx, n: SpaceNode): void {
  switch (n.type) {
    case SpaceType.Hub:
      return buildHub(ctx, n);
    case SpaceType.Tower:
      return buildTowerPlaza(ctx, n);
    case SpaceType.PlatformField:
      return buildField(ctx, n);
    case SpaceType.Atrium:
      return buildAtrium(ctx, n);
    case SpaceType.Shaft:
      return buildShaft(ctx, n);
    case SpaceType.RingRun:
      return buildRing(ctx, n);
    case SpaceType.Perch:
      return buildPerch(ctx, n);
    default:
      return;
  }
}

interface Rect {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

const overlaps = (a: Rect, b: Rect, pad = 0): boolean => a.x0 < b.x1 + pad && b.x0 < a.x1 + pad && a.z0 < b.z1 + pad && b.z0 < a.z1 + pad;

function buildHub(ctx: BuildCtx, n: SpaceNode): void {
  const { b, rng, theme } = ctx;
  const y = n.level * STOREY;
  const X0 = m(n.x0);
  const X1 = m(n.x0 + n.w);
  const Z0 = m(n.z0);
  const Z1 = m(n.z0 + n.d);
  const top = y + n.storeys * STOREY;
  const keepOut: Rect[] = [];

  // Floor: solid one storey deep, with an optional sunken pit.
  let pit: Rect | null = null;
  if (n.features.pit) {
    const pw = n.w >= 9 ? 4 : 3;
    const pi0 = n.x0 + Math.floor((n.w - pw) / 2);
    const pk0 = n.z0 + Math.floor((n.d - pw) / 2);
    pit = { x0: m(pi0), z0: m(pk0), x1: m(pi0 + pw), z1: m(pk0 + pw) };
    b.box(X0, y - STOREY, Z0, X1, y, pit.z0, K.Floor);
    b.box(X0, y - STOREY, pit.z1, X1, y, Z1, K.Floor);
    b.box(X0, y - STOREY, pit.z0, pit.x0, y, pit.z1, K.Floor);
    b.box(pit.x1, y - STOREY, pit.z0, X1, y, pit.z1, K.Floor);
    const py = y - STOREY;
    // Ramps out of the pit, on opposite corners.
    b.ramp(pit.x0, pit.z0, pit.x0 + 8, pit.z0 + 4, py, y, '-x');
    b.ramp(pit.x1 - 8, pit.z1 - 4, pit.x1, pit.z1, py, y, '+x');
    if (theme === 'neon-foundry' && pw >= 4) {
      // Molten pool in the middle of the pit.
      const pool: Rect = { x0: pit.x0 + 4, z0: pit.z0 + 4, x1: pit.x1 - 4, z1: pit.z1 - 4 };
      b.slab(pit.x0, pit.z0, pit.x1, pool.z0, py, K.Floor);
      b.slab(pit.x0, pool.z1, pit.x1, pit.z1, py, K.Floor);
      b.slab(pit.x0, pool.z0, pool.x0, pool.z1, py, K.Floor);
      b.slab(pool.x1, pool.z0, pit.x1, pool.z1, py, K.Floor);
      b.slab(pool.x0, pool.z0, pool.x1, pool.z1, py - 0.6, K.Hazard);
      b.zones.push({ min: [pool.x0, py - 1, pool.z0], max: [pool.x1, py - 0.2, pool.z1], damagePerSecond: 35 });
    } else {
      b.slab(pit.x0, pit.z0, pit.x1, pit.z1, py, K.Floor);
    }
    b.region(pit.x0, pit.z0, pit.x1, pit.z1, py, n.id, 'pit');
    keepOut.push(pit);
  } else {
    b.box(X0, y - STOREY, Z0, X1, y, Z1, K.Floor);
  }
  b.region(X0, Z0, X1, Z1, y, n.id, 'floor');
  if (theme === 'glacier-relay') iceZone(ctx, X0, Z0, X1, Z1, y);
  if (theme === 'orbital-cathedral') b.zones.push({ min: [X0, y - STOREY - 1, Z0], max: [X1, top + 30, Z1], gravityScale: 0.6 });
  themeFloor(ctx, X0, Z0, X1, Z1, y, true);

  // Central tower.
  if (n.features.tower) {
    const cx = (X0 + X1) / 2;
    const cz = (Z0 + Z1) / 2;
    const padSide = rng.int(0, 3) as Side;
    buildTower(ctx, cx, cz, y, n.features.tower, n.id, padSide);
    keepOut.push({ x0: cx - 7, z0: cz - 7, x1: cx + 7, z1: cz + 7 });
    keepOut.push({ x0: cx + SIDE_DX[padSide] * 9 - 2, z0: cz + SIDE_DZ[padSide] * 9 - 2, x1: cx + SIDE_DX[padSide] * 9 + 2, z1: cz + SIDE_DZ[padSide] * 9 + 2 });
  }

  // Ring balcony one storey up, with two access ramps along the north and south walls.
  if (n.features.ring) {
    const yb = y + STOREY;
    const d = CELL;
    b.slab(X0, Z0, X1, Z0 + d, yb, K.Platform);
    b.slab(X0, Z1 - d, X1, Z1, yb, K.Platform);
    b.slab(X0, Z0 + d, X0 + d, Z1 - d, yb, K.Platform);
    b.slab(X1 - d, Z0 + d, X1, Z1 - d, yb, K.Platform);
    b.region(X0, Z0, X1, Z0 + d, yb, n.id, 'balcony');
    b.region(X0, Z1 - d, X1, Z1, yb, n.id, 'balcony');
    b.region(X0, Z0 + d, X0 + d, Z1 - d, yb, n.id, 'balcony');
    b.region(X1 - d, Z0 + d, X1, Z1 - d, yb, n.id, 'balcony');
    b.ramp(X0 + 4, Z0 + d, X0 + 12, Z0 + d + CELL, y, yb, '+x');
    b.ramp(X1 - 12, Z1 - d - CELL, X1 - 4, Z1 - d, y, yb, '-x');
    keepOut.push({ x0: X0 + 3, z0: Z0 + d, x1: X0 + 13, z1: Z0 + d + CELL + 1 }, { x0: X1 - 13, z0: Z1 - d - CELL - 1, x1: X1 - 3, z1: Z1 - d });
    b.trim('x', Z0 + d, X0 + d, X1 - d, yb - 0.3, 0.04, K.Accent);
    b.trim('x', Z1 - d, X0 + d, X1 - d, yb - 0.3, -0.04, K.Accent);
  }

  // Perch window: an opening in the hub wall overlooking the floor.
  const perch = ctx.g.nodes.find((p) => p.perchOf?.hub === n.id);
  const window = (s: Side): Opening[] => {
    if (!perch || perch.perchOf!.side !== s) return [];
    const yp = perch.level * STOREY;
    const along = s === 0 || s === 2;
    const u0 = along ? m(perch.x0) : m(perch.z0);
    const u1 = along ? m(perch.x0 + perch.w) : m(perch.z0 + perch.d);
    return [{ u0: u0 + 0.5, u1: u1 - 0.5, y0: yp, y1: yp + 2.6 }];
  };
  roomWalls(ctx, n, y - STOREY, top, window);

  // Keep door approaches clear.
  for (const d of doorsOf(ctx, n)) {
    const cx = m(d.i) + 2;
    const cz = m(d.k) + 2;
    keepOut.push({ x0: cx - 4, z0: cz - 4, x1: cx + 4, z1: cz + 4 });
  }
  // Cover: mantle-height blocks and full pillars.
  const pieces = rng.int(4, 7);
  for (let p = 0, tries = 0; p < pieces && tries < 60; tries++) {
    const pillar = rng.chance(0.35);
    const s = pillar ? 1.5 : 2;
    const cx = X0 + 3 + rng.int(0, Math.floor(X1 - X0 - 6));
    const cz = Z0 + 3 + rng.int(0, Math.floor(Z1 - Z0 - 6));
    const r: Rect = { x0: cx - s / 2, z0: cz - s / 2, x1: cx + s / 2, z1: cz + s / 2 };
    if (keepOut.some((k) => overlaps(k, r, 1.5))) continue;
    keepOut.push(r);
    b.box(r.x0, y, r.z0, r.x1, pillar ? top : y + 1.2, r.z1, K.Block);
    if (!pillar) b.region(r.x0, r.z0, r.x1, r.z1, y + 1.2, n.id, 'ledge');
    p++;
  }
}

function buildTowerPlaza(ctx: BuildCtx, n: SpaceNode): void {
  const { b } = ctx;
  const y = n.level * STOREY;
  const X0 = m(n.x0);
  const X1 = m(n.x0 + n.w);
  const Z0 = m(n.z0);
  const Z1 = m(n.z0 + n.d);
  b.slab(X0, Z0, X1, Z1, y, K.Floor, 1);
  b.region(X0, Z0, X1, Z1, y, n.id, 'floor');
  roomRailings(ctx, n, y, n.level);
  if (ctx.theme === 'glacier-relay') iceZone(ctx, X0, Z0, X1, Z1, y);
  if (ctx.theme === 'orbital-cathedral') b.zones.push({ min: [X0, y - 1, Z0], max: [X1, y + n.storeys * STOREY + 30, Z1], gravityScale: 0.6 });
  themeFloor(ctx, X0, Z0, X1, Z1, y, true);
  const doorSides = new Set(doorsOf(ctx, n).map((d) => d.side));
  const padSide = ([0, 1, 2, 3] as Side[]).find((s) => !doorSides.has(s)) ?? 0;
  buildTower(ctx, (X0 + X1) / 2, (Z0 + Z1) / 2, y, n.storeys, n.id, padSide);
}

function buildField(ctx: BuildCtx, n: SpaceNode): void {
  const { b, rng } = ctx;
  const y = n.level * STOREY;
  // 2x2-cell slot blocks separated by one-cell gaps: cell offsets 1-2, 4-5, 7-8 ...
  interface Slot extends PlatformRect {
    fixed: boolean;
    empty: boolean;
    ci: number;
    ck: number;
  }
  const slots: Slot[] = [];
  const slotAt = new Map<string, Slot>();
  for (let si = 1; si < n.w; si += 3) {
    for (let sk = 1; sk < n.d; sk += 3) {
      const wi = Math.min(2, n.w - si);
      const wk = Math.min(2, n.d - sk);
      const s: Slot = {
        x0: m(n.x0 + si),
        z0: m(n.z0 + sk),
        x1: m(n.x0 + si + wi),
        z1: m(n.z0 + sk + wk),
        y: y + rng.pick([0, 2, 2, 4]),
        space: n.id,
        fixed: false,
        empty: rng.chance(0.12),
        ci: si,
        ck: sk,
      };
      slots.push(s);
      for (let a = 0; a < wi; a++) for (let c = 0; c < wk; c++) slotAt.set(`${si + a},${sk + c}`, s);
    }
  }
  const landings: PlatformRect[] = [];
  for (const d of doorsOf(ctx, n)) {
    const yd = d.level * STOREY;
    const li = d.i - n.x0;
    const lk = d.k - n.z0;
    // Inward neighbour of the door cell.
    const ii = li - SIDE_DX[d.side];
    const ik = lk - SIDE_DZ[d.side];
    const inner = slotAt.get(`${ii},${ik}`);
    const cells: [number, number][] = [[li, lk]];
    if (inner) {
      inner.y = yd;
      inner.fixed = true;
      inner.empty = false;
    } else {
      cells.push([ii, ik]);
      for (const [ax, az] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const nb = slotAt.get(`${ii + ax},${ik + az}`);
        if (nb && !nb.fixed) {
          nb.y = yd + rng.pick([-2, 0, 0, 2]);
          nb.y = Math.max(y, Math.min(y + 4, nb.y));
          nb.empty = false;
        }
      }
    }
    for (const [ci, ck] of cells) {
      const r: PlatformRect = { x0: m(n.x0 + ci), z0: m(n.z0 + ck), x1: m(n.x0 + ci + 1), z1: m(n.z0 + ck + 1), y: yd, space: n.id };
      landings.push(r);
    }
  }
  const plats: PlatformRect[] = [];
  for (const s of slots) {
    if (s.empty) continue;
    // Some slots shrink to half or quarter size, widening the gaps around them.
    const roll = s.fixed ? 1 : rng.next();
    let r: PlatformRect = { x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1, y: s.y, space: n.id };
    if (roll < 0.2) r = { ...r, x1: r.x0 + 4, z1: r.z0 + 4 };
    else if (roll < 0.35) r = { ...r, x1: r.x0 + 4 };
    else if (roll < 0.5) r = { ...r, z1: r.z0 + 4 };
    plats.push(r);
  }
  for (const r of [...plats, ...landings]) {
    b.slab(r.x0, r.z0, r.x1, r.z1, r.y, K.Platform, 1);
    b.region(r.x0, r.z0, r.x1, r.z1, r.y, n.id, 'platform');
    b.trim('x', r.z0, r.x0, r.x1, r.y - 0.35, -0.03, K.Trim);
    b.trim('x', r.z1, r.x0, r.x1, r.y - 0.35, 0.0, K.Trim);
    if (ctx.theme === 'glacier-relay') iceZone(ctx, r.x0, r.z0, r.x1, r.z1, r.y);
  }
  // Gap candidates between platforms facing each other across open air on an axis.
  const all = [...plats, ...landings];
  for (let i = 0; i < all.length; i++) {
    for (let j = 0; j < all.length; j++) {
      if (i === j) continue;
      const a = all[i]!;
      const c = all[j]!;
      const ovZ = Math.min(a.z1, c.z1) - Math.max(a.z0, c.z0);
      const ovX = Math.min(a.x1, c.x1) - Math.max(a.x0, c.x0);
      if (ovZ >= 2 && c.x0 > a.x1 && c.x0 - a.x1 <= 12) ctx.gaps.push({ a, b: c, dir: 1 });
      if (ovZ >= 2 && a.x0 > c.x1 && a.x0 - c.x1 <= 12) ctx.gaps.push({ a, b: c, dir: 3 });
      if (ovX >= 2 && c.z0 > a.z1 && c.z0 - a.z1 <= 12) ctx.gaps.push({ a, b: c, dir: 2 });
      if (ovX >= 2 && a.z0 > c.z1 && a.z0 - c.z1 <= 12) ctx.gaps.push({ a, b: c, dir: 0 });
    }
  }
  // Boost rings across some one-cell gaps between level platforms.
  for (const gp of ctx.gaps) {
    if (gp.a.space !== n.id || gp.a.y !== gp.b.y || gp.dir !== 1 && gp.dir !== 2) continue;
    if (!rng.chance(0.3)) continue;
    const gx = gp.dir === 1 ? (gp.a.x1 + gp.b.x0) / 2 : (Math.max(gp.a.x0, gp.b.x0) + Math.min(gp.a.x1, gp.b.x1)) / 2;
    const gz = gp.dir === 2 ? (gp.a.z1 + gp.b.z0) / 2 : (Math.max(gp.a.z0, gp.b.z0) + Math.min(gp.a.z1, gp.b.z1)) / 2;
    b.rings.push({ pos: [gx, gp.a.y + 1.8, gz], axis: gp.dir === 1 ? [1, 0, 0] : [0, 0, 1], radius: 1.7 });
  }
  // Anchors floating high above a few platforms, and a pad from a low platform up.
  for (const r of plats) if (rng.chance(0.3)) b.anchors.push({ pos: [(r.x0 + r.x1) / 2, r.y + 7, (r.z0 + r.z1) / 2] });
  const low = plats.filter((r) => r.y === y && r.x1 - r.x0 >= 8 && r.z1 - r.z0 >= 8);
  const high = plats.filter((r) => r.y >= y + 4);
  if (low.length && high.length) {
    const a = rng.pick(low);
    const c = rng.pick(high);
    if (a !== c) b.pad([(a.x0 + a.x1) / 2, a.y, (a.z0 + a.z1) / 2], [(c.x0 + c.x1) / 2, c.y, (c.z0 + c.z1) / 2], 2.5);
  }
}

function balcony(ctx: BuildCtx, n: SpaceNode, s: Side, yb: number, rampStairs: boolean): Rect[] {
  const { b } = ctx;
  const X0 = m(n.x0);
  const X1 = m(n.x0 + n.w);
  const Z0 = m(n.z0);
  const Z1 = m(n.z0 + n.d);
  const y = n.level * STOREY;
  // Whole cells, so the nav lattice (three columns per cell) lines up with both edges.
  const d = CELL;
  const w = CELL;
  const out: Rect[] = [];
  const stair = (x0: number, z0: number, x1: number, z1: number, rise: '+x' | '-x' | '+z' | '-z'): void => {
    if (rampStairs) b.stairs(x0, z0, x1, z1, y, yb, rise, 10);
    else b.ramp(x0, z0, x1, z1, y, yb, rise);
    out.push({ x0: x0 - 1, z0: z0 - 1, x1: x1 + 1, z1: z1 + 1 });
  };
  if (s === 0) {
    b.slab(X0, Z0, X1, Z0 + d, yb, K.Platform);
    b.region(X0, Z0, X1, Z0 + d, yb, n.id, 'balcony');
    stair(X0 + 1, Z0 + d, X0 + 9, Z0 + d + w, '+x');
    out.push({ x0: X0, z0: Z0, x1: X1, z1: Z0 + d });
  } else if (s === 2) {
    b.slab(X0, Z1 - d, X1, Z1, yb, K.Platform);
    b.region(X0, Z1 - d, X1, Z1, yb, n.id, 'balcony');
    stair(X1 - 9, Z1 - d - w, X1 - 1, Z1 - d, '-x');
    out.push({ x0: X0, z0: Z1 - d, x1: X1, z1: Z1 });
  } else if (s === 3) {
    b.slab(X0, Z0, X0 + d, Z1, yb, K.Platform);
    b.region(X0, Z0, X0 + d, Z1, yb, n.id, 'balcony');
    stair(X0 + d, Z1 - 9, X0 + d + w, Z1 - 1, '-z');
    out.push({ x0: X0, z0: Z0, x1: X0 + d, z1: Z1 });
  } else {
    b.slab(X1 - d, Z0, X1, Z1, yb, K.Platform);
    b.region(X1 - d, Z0, X1, Z1, yb, n.id, 'balcony');
    stair(X1 - d - w, Z0 + 1, X1 - d, Z0 + 9, '+z');
    out.push({ x0: X1 - d, z0: Z0, x1: X1, z1: Z1 });
  }
  return out;
}

function buildAtrium(ctx: BuildCtx, n: SpaceNode): void {
  const { b, rng } = ctx;
  const y = n.level * STOREY;
  const X0 = m(n.x0);
  const X1 = m(n.x0 + n.w);
  const Z0 = m(n.z0);
  const Z1 = m(n.z0 + n.d);
  const top = y + n.storeys * STOREY;
  b.slab(X0, Z0, X1, Z1, y, K.Floor);
  b.slab(X0, Z0, X1, Z1, top, K.Wall);
  b.region(X0, Z0, X1, Z1, y, n.id, 'floor');
  const keep: Rect[] = [];
  const stairs = rng.chance(0.5);
  for (const s of n.features.balconies ?? []) keep.push(...balcony(ctx, n, s, y + STOREY, stairs));
  // Clerestory windows on outside walls of tall atriums.
  const windows = (s: Side): Opening[] => {
    if (n.storeys < 3) return [];
    const along = s === 0 || s === 2;
    const len = along ? n.w : n.d;
    const base = along ? n.x0 : n.z0;
    const out: Opening[] = [];
    for (let c = 1; c < len - 1; c += 2) out.push({ u0: m(base + c) + 0.6, u1: m(base + c + 1) - 0.6, y0: top - 3.2, y1: top - 1.2 });
    return out;
  };
  roomWalls(ctx, n, y - 0.5, top, windows);
  // Cathedral pillars.
  if (n.w >= 5 && n.d >= 5) {
    for (const [px, pz] of [
      [X0 + 8, Z0 + 8],
      [X1 - 8, Z0 + 8],
      [X0 + 8, Z1 - 8],
      [X1 - 8, Z1 - 8],
    ] as const) {
      const r: Rect = { x0: px - 0.8, z0: pz - 0.8, x1: px + 0.8, z1: pz + 0.8 };
      if (keep.some((k) => overlaps(k, r, 0.5))) continue;
      b.box(r.x0, y, r.z0, r.x1, top, r.z1, K.Block);
    }
  }
  if (ctx.theme === 'orbital-cathedral') {
    b.zones.push({ min: [X0, y - 0.5, Z0], max: [X1, top, Z1], gravityScale: 0.45 });
    // Two rail prisms float in the nave at a third and two thirds of its length, 5 m up.
    const along = X1 - X0 >= Z1 - Z0;
    for (const k of [1 / 3, 2 / 3]) {
      b.prisms.push(along ? [X0 + (X1 - X0) * k, y + 5, (Z0 + Z1) / 2] : [(X0 + X1) / 2, y + 5, Z0 + (Z1 - Z0) * k]);
    }
  }
  if (ctx.theme === 'glacier-relay') iceZone(ctx, X0, Z0, X1, Z1, y);
  themeFloor(ctx, X0, Z0, X1, Z1, y, false);
}

function buildShaft(ctx: BuildCtx, n: SpaceNode): void {
  const { b } = ctx;
  const y = n.level * STOREY;
  const X0 = m(n.x0);
  const X1 = m(n.x0 + n.w);
  const Z0 = m(n.z0);
  const Z1 = m(n.z0 + n.d);
  const top = y + n.storeys * STOREY;
  const yl = y + (n.storeys - 1) * STOREY;
  const T = n.features.top ?? 0;
  b.slab(X0, Z0, X1, Z1, y, K.Floor);
  b.slab(X0, Z0, X1, Z1, top, K.Wall);
  b.region(X0, Z0, X1, Z1, y, n.id, 'floor');
  // Landing: one cell deep along side T. Pad: 2 m out from the landing's edge.
  let land: Rect;
  let pad: Vec3;
  let target: Vec3;
  const cx = (X0 + X1) / 2;
  const cz = (Z0 + Z1) / 2;
  if (T === 0) {
    land = { x0: X0, z0: Z0, x1: X1, z1: Z0 + CELL };
    pad = [cx, y, Z0 + CELL + 2.2];
    target = [cx, yl, Z0 + 1.6];
  } else if (T === 2) {
    land = { x0: X0, z0: Z1 - CELL, x1: X1, z1: Z1 };
    pad = [cx, y, Z1 - CELL - 2.2];
    target = [cx, yl, Z1 - 1.6];
  } else if (T === 3) {
    land = { x0: X0, z0: Z0, x1: X0 + CELL, z1: Z1 };
    pad = [X0 + CELL + 2.2, y, cz];
    target = [X0 + 1.6, yl, cz];
  } else {
    land = { x0: X1 - CELL, z0: Z0, x1: X1, z1: Z1 };
    pad = [X1 - CELL - 2.2, y, cz];
    target = [X1 - 1.6, yl, cz];
  }
  b.slab(land.x0, land.z0, land.x1, land.z1, yl, K.Platform);
  b.region(land.x0, land.z0, land.x1, land.z1, yl, n.id, 'balcony');
  b.pad(pad, target, 1.6, true);
  roomWalls(ctx, n, y - 0.5, top);
  // Light strips up the walls.
  b.box(cx - 0.1, y, Z0 + H, cx + 0.1, top - 0.5, Z0 + H + 0.04, K.Trim);
  b.box(cx - 0.1, y, Z1 - H - 0.04, cx + 0.1, top - 0.5, Z1 - H, K.Trim);
}

function buildRing(ctx: BuildCtx, n: SpaceNode): void {
  const { b, rng } = ctx;
  const y = n.level * STOREY;
  const X0 = m(n.x0);
  const X1 = m(n.x0 + n.w);
  const Z0 = m(n.z0);
  const Z1 = m(n.z0 + n.d);
  const kind = ctx.theme === 'neon-foundry' ? K.Conveyor : K.Floor;
  const strips: [Rect, Side][] = [
    [{ x0: X0, z0: Z0, x1: X1, z1: Z0 + CELL }, 1],
    [{ x0: X1 - CELL, z0: Z0 + CELL, x1: X1, z1: Z1 - CELL }, 2],
    [{ x0: X0, z0: Z1 - CELL, x1: X1, z1: Z1 }, 3],
    [{ x0: X0, z0: Z0 + CELL, x1: X0 + CELL, z1: Z1 - CELL }, 0],
  ];
  const ring: PlatformRect[] = [];
  for (const [r, dir] of strips) {
    b.slab(r.x0, r.z0, r.x1, r.z1, y, kind, 1);
    b.region(r.x0, r.z0, r.x1, r.z1, y, n.id, 'ring');
    ring.push({ ...r, y, space: n.id });
    if (ctx.theme === 'glacier-relay') iceZone(ctx, r.x0, r.z0, r.x1, r.z1, y);
    if (ctx.theme === 'neon-foundry') {
      // The ring is a slow clockwise belt (feels like a racetrack, still walkable back).
      const v = 3;
      b.zones.push({ min: [r.x0, y - 0.3, r.z0], max: [r.x1, y + 0.7, r.z1], conveyor: [SIDE_DX[dir] * v, SIDE_DZ[dir] * v] });
    }
    // Boost ring halfway along long straights.
    const len = Math.max(r.x1 - r.x0, r.z1 - r.z0);
    if (len >= 16 && rng.chance(0.8)) {
      const along = r.x1 - r.x0 > r.z1 - r.z0;
      b.rings.push({ pos: [(r.x0 + r.x1) / 2, y + 1.7, (r.z0 + r.z1) / 2], axis: along ? [1, 0, 0] : [0, 0, 1], radius: 1.7 });
    }
  }
  roomRailings(ctx, n, y, n.level);
  // Inner-edge trim.
  b.trim('x', Z0 + CELL, X0 + CELL, X1 - CELL, y - 0.3, 0, K.Accent);
  b.trim('x', Z1 - CELL, X0 + CELL, X1 - CELL, y - 0.3, -0.05, K.Accent);
  // Centre island across the void: a dodge-jump to a prize.
  const iw = n.w - 2;
  const id = n.d - 2;
  const sw = iw >= 4 ? 2 : 1;
  const sd = id >= 4 ? 2 : 1;
  const ci = n.x0 + 1 + Math.floor((iw - sw) / 2);
  const ck = n.z0 + 1 + Math.floor((id - sd) / 2);
  const isl: PlatformRect = { x0: m(ci), z0: m(ck), x1: m(ci + sw), z1: m(ck + sd), y, space: n.id };
  b.slab(isl.x0, isl.z0, isl.x1, isl.z1, y, K.Platform, 1);
  b.region(isl.x0, isl.z0, isl.x1, isl.z1, y, n.id, 'platform');
  b.anchors.push({ pos: [(isl.x0 + isl.x1) / 2, y + 7, (isl.z0 + isl.z1) / 2] });
  for (const r of ring) {
    for (const [a, c] of [
      [r, isl],
      [isl, r],
    ] as const) {
      const ovZ = Math.min(a.z1, c.z1) - Math.max(a.z0, c.z0);
      const ovX = Math.min(a.x1, c.x1) - Math.max(a.x0, c.x0);
      if (ovZ >= 2 && c.x0 > a.x1) ctx.gaps.push({ a, b: c, dir: 1 });
      if (ovZ >= 2 && a.x0 > c.x1) ctx.gaps.push({ a, b: c, dir: 3 });
      if (ovX >= 2 && c.z0 > a.z1) ctx.gaps.push({ a, b: c, dir: 2 });
      if (ovX >= 2 && a.z0 > c.z1) ctx.gaps.push({ a, b: c, dir: 0 });
    }
  }
}

function buildPerch(ctx: BuildCtx, n: SpaceNode): void {
  const { b } = ctx;
  const y = n.level * STOREY;
  const X0 = m(n.x0);
  const X1 = m(n.x0 + n.w);
  const Z0 = m(n.z0);
  const Z1 = m(n.z0 + n.d);
  b.slab(X0, Z0, X1, Z1, y, K.Floor);
  b.slab(X0, Z0, X1, Z1, y + STOREY, K.Wall);
  b.region(X0, Z0, X1, Z1, y, n.id, 'perch');
  const hubSide = ((n.perchOf!.side + 2) % 4) as Side;
  roomWalls(ctx, n, y - 0.5, y + STOREY, undefined, [hubSide]);
  b.lanes.push({ min: [X0, y, Z0], max: [X1, y + 3, Z1] });
}

// =======================================================================================
// Connectors

export function buildConnector(ctx: BuildCtx, c: Connector, conIndex: number, towardHub: boolean): void {
  const { b, rng } = ctx;
  const bridge = c.kind === 'bridge';
  const cells = c.cells;
  const stairs = !bridge && rng.chance(0.5);
  const windows = !bridge && rng.chance(0.5);
  const pipes = !bridge && rng.chance(0.5);
  const key = (i: number, k: number): string => `${i},${k}`;
  // Which sides of each cell are open (to the previous/next cell or a door).
  const open: Set<Side>[] = cells.map(() => new Set<Side>());
  const sideTo = (a: { i: number; k: number }, z: { i: number; k: number }): Side | null => {
    for (const s of [0, 1, 2, 3] as Side[]) if (a.i + SIDE_DX[s] === z.i && a.k + SIDE_DZ[s] === z.k) return s;
    return null;
  };
  for (let j = 0; j + 1 < cells.length; j++) {
    const s = sideTo(cells[j]!, cells[j + 1]!);
    if (s === null) continue;
    open[j]!.add(s);
    open[j + 1]!.add(((s + 2) % 4) as Side);
  }
  open[0]!.add(((c.doors[0].side + 2) % 4) as Side);
  open[cells.length - 1]!.add(((c.doors[1].side + 2) % 4) as Side);
  const occupied = new Set(cells.map((p) => key(p.i, p.k)));
  void occupied;

  const floorKind = bridge && ctx.theme === 'glacier-relay' ? K.Ice : K.Floor;
  for (let j = 0; j < cells.length; j++) {
    const p = cells[j]!;
    const x0 = m(p.i);
    const z0 = m(p.k);
    const x1 = x0 + CELL;
    const z1 = z0 + CELL;
    const y = p.level * STOREY;
    const tall = p.ramp ? 2 : 1;
    if (p.ramp) {
      // Build the wedge once, from the low cell, spanning both cells.
      if (p.ramp.part === 0) {
        const r = p.ramp.dir;
        const hx = x0 + SIDE_DX[r] * CELL;
        const hz = z0 + SIDE_DZ[r] * CELL;
        const rx0 = Math.min(x0, hx);
        const rz0 = Math.min(z0, hz);
        const rx1 = Math.max(x1, hx + CELL);
        const rz1 = Math.max(z1, hz + CELL);
        const rise = (['-z', '+x', '+z', '-x'] as const)[r];
        if (stairs) b.stairs(rx0, rz0, rx1, rz1, y, y + STOREY, rise, 10);
        else b.ramp(rx0, rz0, rx1, rz1, y, y + STOREY, rise);
        if (!bridge) b.slab(rx0, rz0, rx1, rz1, y + 2 * STOREY, K.Wall);
      }
    } else {
      b.slab(x0, z0, x1, z1, y, floorKind);
      b.region(x0, z0, x1, z1, y, -1, bridge ? 'bridge' : 'corridor');
      if (!bridge) b.slab(x0, z0, x1, z1, y + STOREY, K.Wall);
      if (bridge && ctx.theme === 'glacier-relay') iceZone(ctx, x0, z0, x1, z1, y);
    }
    // Walls (corridor) or railings (bridge) on closed sides.
    for (const s of [0, 1, 2, 3] as Side[]) {
      if (open[j]!.has(s)) continue;
      // Ramp cells are open toward their partner.
      if (p.ramp && ((p.ramp.part === 0 && s === p.ramp.dir) || (p.ramp.part === 1 && s === (p.ramp.dir + 2) % 4))) continue;
      const axis = s === 0 || s === 2 ? 'x' : 'z';
      const line = s === 0 ? z0 : s === 2 ? z1 : s === 3 ? x0 : x1;
      const a = axis === 'x' ? x0 : z0;
      const bb = axis === 'x' ? x1 : z1;
      if (bridge) {
        const hiY = p.ramp ? y + (p.ramp.part === 1 ? STOREY : STOREY / 2) : y;
        b.wall(axis, line, a - 0.06, bb + 0.06, y - 0.5, hiY + 1.05, [], K.Trim, 0.12);
      } else {
        const ops: Opening[] = [];
        const ox = x0 + SIDE_DX[s] * CELL;
        void ox;
        if (windows && !p.ramp && rng.chance(0.4)) ops.push({ u0: a + 0.75, u1: bb - 0.75, y0: y + 2.5, y1: y + 3.2 });
        b.wall(axis, line, a - H, bb + H, y - 0.5, y + tall * STOREY, ops);
        if (!p.ramp) b.trim(axis, line + (s === 0 || s === 3 ? H : -H), a, bb, y + 0.02, s === 0 || s === 3 ? 0.04 : -0.04);
        if (pipes && !p.ramp && (s === 0 || s === 3)) b.pipe(axis, a, bb, line + (s === 0 ? 0.6 : 0.6), y + STOREY - 0.5);
      }
    }
    // Guide line on the floor of connectors that lead to the hub.
    if (towardHub && !p.ramp) {
      const cx = x0 + 2;
      const cz = z0 + 2;
      for (const s of open[j]!) {
        const ex = cx + SIDE_DX[s] * 2;
        const ez = cz + SIDE_DZ[s] * 2;
        b.box(Math.min(cx, ex) - 0.08, y, Math.min(cz, ez) - 0.08, Math.max(cx, ex) + 0.08, y + 0.02, Math.max(cz, ez) + 0.08, K.Accent);
      }
    }
  }
  // Foundry conveyors on straight flat runs of three or more cells.
  if (ctx.theme === 'neon-foundry' && !bridge) {
    let run: number[] = [];
    const flush = (): void => {
      if (run.length >= 3 && rng.chance(0.5)) {
        const a = cells[run[0]!]!;
        const z = cells[run[run.length - 1]!]!;
        const s = sideTo(a, cells[run[1]!]!)!;
        const dirSign = rng.chance(0.5) ? 1 : -1;
        const v = 4 * dirSign;
        const x0 = m(Math.min(a.i, z.i));
        const z0 = m(Math.min(a.k, z.k));
        const x1 = m(Math.max(a.i, z.i) + 1);
        const z1 = m(Math.max(a.k, z.k) + 1);
        const y = a.level * STOREY;
        b.box(x0 + 0.6, y, z0 + 0.6, x1 - 0.6, y + 0.01, z1 - 0.6, K.Conveyor);
        b.zones.push({ min: [x0, y - 0.3, z0], max: [x1, y + 0.7, z1], conveyor: [SIDE_DX[s] * v, SIDE_DZ[s] * v] });
      }
      run = [];
    };
    for (let j = 0; j < cells.length; j++) {
      const p = cells[j]!;
      const straight = !p.ramp && (run.length === 0 || (sideTo(cells[run[run.length - 1]!]!, p) !== null && cells[run[0]!]!.level === p.level && (run.length < 2 || sideTo(cells[run[0]!]!, cells[run[1]!]!) === sideTo(cells[run[run.length - 1]!]!, p))));
      if (straight) run.push(j);
      else {
        flush();
        if (!p.ramp) run.push(j);
      }
    }
    flush();
  }
  void conIndex;
}
