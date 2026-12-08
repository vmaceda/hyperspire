/**
 * MOVEMENT LAB: the hand-built Phase 1 graybox.
 *
 * Spawn is at the south end facing north (-Z). Lanes, west to east:
 *   x = -60  SPEED STRIP   long straight with boost rings, for strafe jumps and slides
 *   x = -40  STEP LANE     blocks of 0.2 / 0.45 / 0.6 / 1.0 / 1.2 / 1.6 / 2.4 m + stairs
 *   x = -20  RAMP LANE     15, 30 and 45 degree ramps for downhill slides
 *   x =   0  WALL DODGE    two tall parallel walls 4 m apart
 *   x =  20  TOWER         ledges to mantle up, harpoon anchors, a jump pad to the roof
 *   x =  35  BLINK WALL    a 6 m block with no way up except Blink, harpoon or pad
 *   east     GAP COURSE    platforms at 4 m over the void with 3 / 6 / 9 / 12 m gaps
 *   north    SKY GARDEN    floating platforms linked by pads, anchors and a teleporter
 *
 * Units are metres. The east edge of the floor (x = 60) is open void: falling below
 * killY respawns.
 */
import { SurfaceKind as K, type BoxDef, type LevelDef, type RampDef, type Vec3 } from '../level';

const boxes: BoxDef[] = [];
const ramps: RampDef[] = [];

const box = (min: Vec3, max: Vec3, kind: K = K.Block): void => {
  boxes.push({ min, max, kind });
};

// ---- Ground and perimeter ------------------------------------------------------------
box([-72, -1, -110], [60, 0, 62], K.Floor);
box([-74, 0, -112], [-72, 3, 64], K.Wall); // west wall
box([-74, 0, 62], [60, 3, 64], K.Wall); // south wall
box([-74, 0, -112], [60, 3, -110], K.Wall); // north wall

// ---- Step lane (x -44..-36) ------------------------------------------------------------
const stepHeights = [0.2, 0.45, 0.6, 1.0, 1.2, 1.6, 2.4];
stepHeights.forEach((h, i) => {
  const z1 = 20 - i * 9;
  box([-44, 0, z1 - 4], [-36, h, z1], K.Block);
});
// Continuous staircase: 0.3 m risers, 0.8 m treads, up to 3 m, then a landing.
for (let i = 1; i <= 10; i++) {
  box([-34, 0, 24 - i * 0.8], [-30, i * 0.3, 24 - (i - 1) * 0.8], K.Block);
}
box([-34, 0, 4], [-30, 3, 16], K.Block);

// ---- Ramp lane (x -26..-14), each ramp rises toward -Z and ends on a platform ---------
const rampSpecs: [number, number, number][] = [
  // [x0, length, angleDeg]
  [-26, 12, 15],
  [-22, 12, 30],
  [-18, 8, 45],
];
for (const [x0, len, deg] of rampSpecs) {
  const h = Math.tan((deg * Math.PI) / 180) * len;
  const zStart = 10; // low end
  ramps.push({ min: [x0, 0, zStart - len], max: [x0 + 4, h, zStart], rise: '-z' });
  box([x0, 0, zStart - len - 6], [x0 + 4, h, zStart - len], K.Platform);
}

// ---- Wall-dodge corridor (inner faces at x = -2 and x = 2) -----------------------------
box([-3, 0, -40], [-2, 14, -10], K.Wall);
box([2, 0, -40], [3, 14, -10], K.Wall);
box([-3, 13.6, -42], [3, 14, -40], K.Platform); // a lip to mantle onto at the top end

// ---- Tower (x 16..24, z -54..-46), roof at 11.6 m --------------------------------------
const roof = 11.6;
box([16, 0, -54], [24, roof, -46], K.Tower);
// Ledges on the +X face, stepping up 2.2 m and 2 m along Z each time.
for (let i = 1; i <= 4; i++) {
  const top = 2.2 * i;
  const z0 = -54 + 2 * (i - 1);
  box([24, top - 0.4, z0], [25.2, top, z0 + 1.8], K.Platform);
}
// Roof parapet trim (low, mantle-able).
box([16, roof, -54], [24, roof + 0.3, -53.7], K.Trim);

// ---- Blink wall (x 30..40, z 10..20), 6 m tall ------------------------------------------
box([30, 0, 10], [40, 6, 20], K.Block);

// ---- Gap course: ramp up to 4 m, then platforms over the void --------------------------
ramps.push({ min: [44, 0, -24], max: [56, 4, -16], rise: '+x' });
box([56, 0, -24], [66, 4, -16], K.Platform); // start platform, straddles the floor edge
let gx = 66;
for (const gap of [3, 6, 9, 12]) {
  gx += gap;
  box([gx, 3, -24], [gx + 6, 4, -16], K.Platform);
  gx += 6;
}

// ---- Sky garden (north) -----------------------------------------------------------------
box([-8, 5.5, -78], [0, 6, -70], K.Platform); // P1, y 6
box([6, 11.5, -92], [14, 12, -84], K.Platform); // P2, y 12
box([20, 19.5, -100], [28, 20, -92], K.Platform); // P3, y 20 (drop test: fall damage)
box([-30, 8.5, -96], [-22, 9, -88], K.Platform); // P4, y 9, harpoon-only

export const MOVEMENT_LAB: LevelDef = {
  name: 'MOVEMENT LAB',
  boxes,
  ramps,
  pads: [
    { pos: [20, 0, -38], target: [20, roof, -50], apex: 3 }, // floor -> tower roof
    { pos: [-4, 0, -62], target: [-4, 6, -71.5], apex: 2.5 }, // floor -> P1
    { pos: [-4, 6, -76], target: [10, 12, -88], apex: 2.5 }, // P1 -> P2
    { pos: [10, 12, -90], target: [24, 20, -96], apex: 2 }, // P2 -> P3
    { pos: [61, 4, -20], target: [82.5, 4, -20], apex: 4 }, // gap course start -> 6 m-gap platform
    { pos: [34, 0, 24], target: [35, 6, 15], apex: 1.5 }, // up onto the blink wall
  ],
  rings: [
    { pos: [-60, 1.3, -10], axis: [0, 0, -1], radius: 2 },
    { pos: [-60, 1.3, -45], axis: [0, 0, -1], radius: 2 },
    { pos: [-60, 2, -85], axis: [0, 0.6, -1], radius: 2.2 }, // angled launch
  ],
  anchors: [
    { pos: [16.5, roof + 2, -46.5] },
    { pos: [23.5, roof + 2, -53.5] },
    { pos: [-4, 14, -74] }, // above P1
    { pos: [-26, 16, -92] }, // above P4 (harpoon-only platform)
    { pos: [91.5, 12, -20] }, // over the 9 m gap
    { pos: [108, 12, -20] }, // over the 12 m gap
    { pos: [0, 20, -25] }, // top of the wall-dodge corridor
  ],
  teleporters: [{ pos: [8, 0, 26], exit: [10, 12, -86], exitYaw: 0 }],
  signs: [
    { pos: [-60, 3.5, 30], text: 'SPEED STRIP', yaw: 0 },
    { pos: [-40, 3.5, 26], text: 'STEPS 0.2 / 0.45 / 0.6 / 1.0 / 1.2 / 1.6 / 2.4', yaw: 0 },
    { pos: [-20, 3.5, 14], text: 'RAMPS 15° 30° 45°', yaw: 0 },
    { pos: [0, 3.5, -6], text: 'WALL DODGE', yaw: 0 },
    { pos: [20, 3.5, -34], text: 'TOWER: LEDGES + PAD', yaw: 0 },
    { pos: [35, 8, 22], text: 'BLINK UP', yaw: 0 },
    { pos: [50, 6.5, -14], text: 'GAPS 3 / 6 / 9 / 12', yaw: -Math.PI / 2 },
    { pos: [-4, 3.5, -58], text: 'SKY GARDEN', yaw: 0 },
    { pos: [8, 3.6, 28.5], text: 'TELEPORTER', yaw: 0 },
  ],
  spawn: { pos: [0, 0, 40], yaw: 0 },
  killY: -30,
};
