/**
 * Combat visuals: other fighters (low-poly armoured contestants with glowing visors),
 * projectiles, hitscan tracers, Arc Lance lightning, impact sparks, frag shatter (glowing
 * voxel cubes that fade in 2 s), Overload storms, Buzzhound shields, the Tally mark
 * outline (seen through walls) and pooled muzzle-flash lights.
 *
 * Reads the simulation and its events; never writes to them. Everything is pooled or
 * instanced: no allocation per frame, and a fixed number of draw calls however busy the
 * fight gets (about 2 per visible fighter plus one per effect type).
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { CombatSystem } from '../game/combat/combat';
import { WEAPON_INFO, WeaponId } from '../game/combat/config';
import { AreaKind, CombatEventType as E, ProjKind, type CombatEvent, type Fighter } from '../game/combat/types';
import { cloneAsset, loadModel } from './blenderAssets';

const PROJ_KINDS = [ProjKind.Bolt, ProjKind.Saw, ProjKind.Orb, ProjKind.Shard, ProjKind.Knot, ProjKind.Rocket, ProjKind.Grenade, ProjKind.Warhead] as const;
const MAX_RINGS = 24;
const MAX_ROPES = 16;

/**
 * Accessibility view options (settings: colour-blind palette, high-contrast outline).
 * Read every frame, so changes show at once.
 */
export const viewOptions = {
  /** Team colours (red side, blue side) and enemy glow by EnemyKind. */
  team: [0xff3a3a, 0x3a8aff],
  enemyGlow: [0xffd23a, 0xff8a2a, 0xff3a3a, 0xb06aff, 0x5ae0ff, 0x7dff6a, 0xff3af0],
  /** Free-for-all visors. */
  visors: [0x22e6ff, 0xff5a3a, 0xffd23a, 0x9aff4a, 0xff4ad8, 0x4a8cff, 0xff9a2a, 0x3affc0, 0xc07aff, 0xffffff, 0xff3a7a, 0x7affea],
  outline: false,
  outlineColor: 0xffee00,
};

export function fighterColor(f: Fighter): number {
  const o = viewOptions;
  return f.team >= 0 ? o.team[f.team]! : o.visors[f.id % o.visors.length]!;
}

const box = (w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

/** Contestant body (feet at y = 0, facing -Z), 1.8 m tall. */
function bodyGeometry(): THREE.BufferGeometry {
  return mergeGeometries([
    box(0.2, 0.8, 0.24, -0.14, 0.4, 0), // legs
    box(0.2, 0.8, 0.24, 0.14, 0.4, 0),
    box(0.62, 0.62, 0.36, 0, 1.12, 0), // torso
    box(0.86, 0.18, 0.4, 0, 1.4, 0), // shoulders
    box(0.16, 0.56, 0.18, -0.4, 1.12, -0.04), // arms
    box(0.16, 0.56, 0.18, 0.4, 1.12, -0.04),
    box(0.38, 0.34, 0.36, 0, 1.64, 0), // head
    box(0.12, 0.12, 0.6, 0.3, 1.0, -0.36), // weapon
  ])!;
}

/** Emissive parts: visor, chest stripe, shoulder lights, weapon tip. */
function glowGeometry(): THREE.BufferGeometry {
  return mergeGeometries([
    box(0.32, 0.09, 0.04, 0, 1.66, -0.19),
    box(0.1, 0.36, 0.04, 0, 1.14, -0.19),
    box(0.06, 0.06, 0.42, -0.4, 1.46, 0),
    box(0.06, 0.06, 0.42, 0.4, 1.46, 0),
    box(0.08, 0.08, 0.06, 0.3, 1.0, -0.68),
  ])!;
}

/** Gauntlet enemy glow colour by EnemyKind (palette-aware). */
const enemyGlow = (k: number): number => viewOptions.enemyGlow[k] ?? 0xff3a3a;

const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, seg = 10): THREE.BufferGeometry => new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y, z);

/** Merge mixed primitives (some indexed, some not) by de-indexing them all. */
const mergeAll = (gs: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)))!;

/**
 * Gauntlet enemy shapes at their real size (feet at y = 0, facing -Z): body and glow.
 * Each reads differently at range: drone = spiked orb, turret = squat dome with a
 * barrel, brute = wide humanoid behind a tower shield, stalker = thin stooped blade,
 * sniper spire = a tall needle with a lens, mine layer = a low crab, Construct = a
 * walking tower with a core.
 */
function enemyGeometry(kind: number): [THREE.BufferGeometry, THREE.BufferGeometry] {
  switch (kind) {
    case 0:
      return [mergeAll([new THREE.OctahedronGeometry(0.45).translate(0, 0.45, 0), box(1.1, 0.06, 0.12, 0, 0.45, 0), box(0.12, 0.06, 1.1, 0, 0.45, 0)]), new THREE.SphereGeometry(0.16, 10, 8).translate(0, 0.45, -0.38)];
    case 1:
      return [mergeAll([cyl(0.7, 0.85, 0.6, 0, 0.3, 0, 12), new THREE.SphereGeometry(0.6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.6, 0), box(0.18, 0.18, 1.1, 0, 1.0, -0.7)]), mergeAll([box(0.5, 0.08, 0.05, 0, 1.0, -0.56), box(0.1, 0.1, 0.06, 0, 1.0, -1.26)])];
    case 2:
      return [mergeAll([box(0.34, 0.95, 0.34, -0.22, 0.48, 0), box(0.34, 0.95, 0.34, 0.22, 0.48, 0), box(1.0, 0.85, 0.6, 0, 1.38, 0), box(1.3, 0.24, 0.66, 0, 1.86, 0), box(0.46, 0.4, 0.46, 0, 2.1, 0), box(1.2, 1.7, 0.12, 0, 1.25, -0.6)]), mergeAll([box(0.36, 0.09, 0.04, 0, 2.12, -0.24), box(1.0, 0.08, 0.04, 0, 1.95, -0.67), box(0.08, 1.4, 0.04, 0, 1.25, -0.67)])];
    case 3:
      return [mergeAll([box(0.14, 0.85, 0.18, -0.1, 0.43, 0), box(0.14, 0.85, 0.18, 0.1, 0.43, 0), box(0.4, 0.7, 0.26, 0, 1.18, 0.06).rotateX(0.25), box(0.26, 0.3, 0.4, 0, 1.6, -0.12), box(0.06, 0.06, 0.9, -0.3, 1.1, -0.3), box(0.06, 0.06, 0.9, 0.3, 1.1, -0.3)]), mergeAll([box(0.22, 0.05, 0.04, 0, 1.62, -0.33), box(0.04, 0.04, 0.9, -0.3, 1.16, -0.3), box(0.04, 0.04, 0.9, 0.3, 1.16, -0.3)])];
    case 4:
      return [mergeAll([cyl(0.6, 0.8, 0.4, 0, 0.2, 0, 8), cyl(0.12, 0.35, 2.4, 0, 1.6, 0, 8), box(0.14, 0.14, 1.4, 0, 2.7, -0.5)]), mergeAll([new THREE.SphereGeometry(0.22, 12, 8).translate(0, 2.8, 0), box(0.06, 0.06, 0.06, 0, 2.7, -1.22)])];
    case 5:
      return [mergeAll([box(1.3, 0.5, 1.0, 0, 0.7, 0), box(0.1, 0.6, 0.1, -0.6, 0.3, -0.4), box(0.1, 0.6, 0.1, 0.6, 0.3, -0.4), box(0.1, 0.6, 0.1, -0.6, 0.3, 0.4), box(0.1, 0.6, 0.1, 0.6, 0.3, 0.4), cyl(0.3, 0.3, 0.3, 0, 1.08, 0.2)]), mergeAll([box(0.6, 0.08, 0.04, 0, 0.78, -0.52), cyl(0.2, 0.2, 0.06, 0, 1.25, 0.2)])];
    default: {
      // The Foreman's Construct: 11 m, legs, a hull with a glowing core, a rail arm and a rocket pod.
      return [mergeAll([box(1.6, 5, 1.8, -1.6, 2.5, 0), box(1.6, 5, 1.8, 1.6, 2.5, 0), box(5.6, 3.6, 3.4, 0, 6.6, 0), box(7, 0.8, 3.6, 0, 8.6, 0), box(2.2, 1.8, 2.2, 0, 9.9, 0), box(0.9, 0.9, 4.4, -3.4, 7.4, -1.4), box(1.6, 1.6, 1.6, 3.4, 9.4, 0.4)]), mergeAll([box(1.8, 1.8, 0.2, 0, 6.8, -1.75), box(1.4, 0.3, 0.1, 0, 10, -1.12), box(0.5, 0.5, 0.2, -3.4, 7.4, -3.65), box(1.2, 1.2, 0.1, 3.4, 9.4, -0.42)])];
    }
  }
}

interface FighterVis {
  /** Gauntlet enemy kind (-1 for contestants). */
  enemy: number;
  root: THREE.Group;
  body: THREE.Mesh;
  glow: THREE.Mesh;
  bodyMat: THREE.MeshStandardMaterial;
  glowMat: THREE.MeshBasicMaterial;
  mark: THREE.Mesh;
  shield: THREE.Mesh;
  /** Echo Repeater hologram: a translucent copy standing where the echo was cast. */
  echo: THREE.Mesh;
  /** High-contrast outline: an inverted hull, back faces only, slightly larger. */
  outline: THREE.Mesh;
  stepT: number;
  rig?: {
    scene: THREE.Object3D;
    mixer: THREE.AnimationMixer;
    clips: Map<string, THREE.AnimationClip>;
    active: string;
    glowMats: THREE.MeshStandardMaterial[];
  };
}

/** Expanding shockwave ring (Drop Cannon blasts, knot collapses, dome openings). */
interface Ring extends Pooled {
  x: number;
  y: number;
  z: number;
  /** Final radius. */
  r: number;
  /** Facing (unit), or vertical 0,1,0 for a floor ring. */
  nx: number;
  ny: number;
  nz: number;
  color: THREE.Color;
}

interface Pooled {
  life: number;
  max: number;
}

interface Tracer extends Pooled {
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  width: number;
  color: THREE.Color;
}

interface Particle extends Pooled {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  floor: number;
  size: number;
  color: THREE.Color;
}

const MAX_TRACERS = 160;
const MAX_SPARKS = 400;
const MAX_CUBES = 900;
const MAX_BOLTS = 128;
const MAX_LIGHTNING = 240;

export class CombatView {
  readonly root = new THREE.Group();
  private readonly vis: FighterVis[] = [];
  private readonly bodyGeo = bodyGeometry();
  /** Shared by every outline: back faces of a slightly larger copy, flat bright colour. */
  private readonly outlineMat = new THREE.MeshBasicMaterial({ color: viewOptions.outlineColor, side: THREE.BackSide, toneMapped: false });
  private readonly glowGeo = glowGeometry();

  private readonly tracers: Tracer[] = [];
  private readonly tracerMesh: THREE.InstancedMesh;
  private readonly sparks: Particle[] = [];
  private readonly sparkMesh: THREE.InstancedMesh;
  private readonly cubes: Particle[] = [];
  private readonly cubeMesh: THREE.InstancedMesh;
  private readonly lightningMesh: THREE.InstancedMesh;
  private readonly projMeshes: Record<number, THREE.InstancedMesh> = {};
  private readonly storms: THREE.Mesh[] = [];
  /** Area materials by AreaKind: Overload storm, singularity, slow dome, haste dome. */
  private readonly areaMats: THREE.Material[] = [];
  private readonly rings: Ring[] = [];
  private readonly ringMesh: THREE.InstancedMesh;
  private readonly ropeMesh: THREE.InstancedMesh;
  private readonly lights: THREE.PointLight[] = [];
  private lightIdx = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 0, 1);
  private readonly col = new THREE.Color();
  private seed = 1;

  /** Called for enemy footsteps so audio can play them (position, fighter id). */
  onStep: ((x: number, y: number, z: number, id: number) => void) | null = null;

  constructor(
    private readonly sys: CombatSystem,
    /** Fighter whose eyes we see through (hidden, and the mark outline is for them). */
    private readonly viewer: number,
  ) {
    for (const f of sys.fighters) this.vis.push(this.makeFighter(f));

    const add = new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
    this.tracerMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5), add, MAX_TRACERS);
    this.sparkMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), add, MAX_SPARKS);
    this.lightningMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5), add, MAX_LIGHTNING);
    const cubeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    this.cubeMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cubeMat, MAX_CUBES);
    for (const im of [this.tracerMesh, this.sparkMesh, this.lightningMesh, this.cubeMesh]) {
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.setColorAt(0, this.col.set(0xffffff));
      im.count = 0;
      im.frustumCulled = false;
      this.root.add(im);
    }
    for (let i = 0; i < MAX_TRACERS; i++) this.tracers.push({ life: 0, max: 1, ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0, width: 0.03, color: new THREE.Color() });
    for (let i = 0; i < MAX_SPARKS; i++) this.sparks.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, floor: -1e9, size: 0.06, color: new THREE.Color() });
    for (let i = 0; i < MAX_CUBES; i++) this.cubes.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, floor: -1e9, size: 0.16, color: new THREE.Color() });

    // Projectiles, one instanced mesh per kind.
    const projGeo: Record<number, THREE.BufferGeometry> = {
      [ProjKind.Bolt]: new THREE.BoxGeometry(0.07, 0.07, 0.7),
      [ProjKind.Saw]: new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12),
      [ProjKind.Orb]: new THREE.IcosahedronGeometry(0.32, 1),
      [ProjKind.Shard]: new THREE.OctahedronGeometry(0.22).scale(0.7, 1.4, 0.7),
      [ProjKind.Knot]: new THREE.TorusKnotGeometry(0.22, 0.07, 32, 6),
      [ProjKind.Rocket]: new THREE.ConeGeometry(0.09, 0.5, 6).rotateX(Math.PI / 2),
      [ProjKind.Grenade]: new THREE.DodecahedronGeometry(0.2),
      [ProjKind.Warhead]: new THREE.ConeGeometry(0.35, 1.6, 8).rotateX(Math.PI / 2),
    };
    const projCol: Record<number, number> = {
      [ProjKind.Bolt]: WEAPON_INFO[WeaponId.Tally]!.color,
      [ProjKind.Saw]: WEAPON_INFO[WeaponId.Buzzhound]!.color,
      [ProjKind.Orb]: WEAPON_INFO[WeaponId.ArcLance]!.color,
      [ProjKind.Shard]: WEAPON_INFO[WeaponId.PrismRail]!.color,
      [ProjKind.Knot]: WEAPON_INFO[WeaponId.GravityKnot]!.color,
      [ProjKind.Rocket]: WEAPON_INFO[WeaponId.SwarmHive]!.color,
      [ProjKind.Grenade]: WEAPON_INFO[WeaponId.ChronoMortar]!.color,
      [ProjKind.Warhead]: 0xffffff,
    };
    for (const k of PROJ_KINDS) {
      const mat = new THREE.MeshBasicMaterial({ color: projCol[k], toneMapped: false });
      const im = new THREE.InstancedMesh(projGeo[k]!, mat, k === ProjKind.Bolt ? MAX_BOLTS : 48);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.count = 0;
      im.frustumCulled = false;
      this.projMeshes[k] = im;
      this.root.add(im);
    }

    // Areas: Overload storms (wire), singularities (dark core look: violet wire, drawn
    // tight), slow domes (cool translucent shell) and haste domes (warm shell). One mesh
    // per area slot; the material is swapped by kind, never created per frame.
    const stormMat = new THREE.MeshBasicMaterial({ color: 0x8a9cff, wireframe: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const knotMat = new THREE.MeshBasicMaterial({ color: WEAPON_INFO[WeaponId.GravityKnot]!.color, wireframe: true, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const slowMat = new THREE.MeshBasicMaterial({ color: 0x3affb0, transparent: true, opacity: 0.13, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const hasteMat = new THREE.MeshBasicMaterial({ color: 0xffa23a, transparent: true, opacity: 0.13, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    this.areaMats[AreaKind.Storm] = stormMat;
    this.areaMats[AreaKind.Singularity] = knotMat;
    this.areaMats[AreaKind.SlowDome] = slowMat;
    this.areaMats[AreaKind.HasteDome] = hasteMat;
    for (let i = 0; i < sys.areas.length; i++) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), stormMat);
      m.visible = false;
      this.storms.push(m);
      this.root.add(m);
    }

    // Shockwave rings and harpoon ropes.
    this.ringMesh = new THREE.InstancedMesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }), MAX_RINGS);
    this.ropeMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0, 0.5), add, MAX_ROPES);
    for (const im of [this.ringMesh, this.ropeMesh]) {
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.setColorAt(0, this.col.set(0xffffff));
      im.count = 0;
      im.frustumCulled = false;
      this.root.add(im);
    }
    for (let i = 0; i < MAX_RINGS; i++) this.rings.push({ life: 0, max: 1, x: 0, y: 0, z: 0, r: 1, nx: 0, ny: 1, nz: 0, color: new THREE.Color() });

    // Muzzle-flash lights: a fixed pool that only changes intensity (no shader recompiles).
    for (let i = 0; i < 3; i++) {
      const l = new THREE.PointLight(0xffffff, 0, 9, 2);
      this.lights.push(l);
      this.root.add(l);
    }
  }

  private readonly enemyGeos = new Map<number, [THREE.BufferGeometry, THREE.BufferGeometry]>();

  private enemyGeo(kind: number): [THREE.BufferGeometry, THREE.BufferGeometry] {
    let g = this.enemyGeos.get(kind);
    if (!g) {
      g = enemyGeometry(kind);
      this.enemyGeos.set(kind, g);
    }
    return g;
  }

  private reshape(v: FighterVis, kind: number): void {
    const [body, glow] = this.enemyGeo(kind);
    v.body.geometry = body;
    v.glow.geometry = glow;
    v.mark.geometry = body;
    v.outline.geometry = body;
    v.bodyMat.emissive.setHex(enemyGlow(kind));
    // The Construct's big flat panels would wash out at the small-enemy glow.
    v.bodyMat.emissiveIntensity = kind === 6 ? 0.1 : 0.3;
    v.body.rotation.y = 0;
    v.enemy = kind;
    if (v.rig) {
      v.root.remove(v.rig.scene);
      v.rig.mixer.stopAllAction();
      v.rig = undefined;
      v.body.visible = true;
      v.glow.visible = true;
    }
    this.attachRig(v, kind);
  }

  private attachRig(v: FighterVis, kind: number): void {
    const modelName = kind >= 0 ? `enemy_${kind}` : 'fighter_contestant';
    void loadModel(modelName).then((asset) => {
      if (!asset || v.enemy !== kind) return;
      const c = cloneAsset(asset);
      const glowMats: THREE.MeshStandardMaterial[] = [];
      c.scene.traverse((o) => {
        const ms = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (ms && (ms.name.startsWith('Visor') || ms.name.endsWith('Glow'))) glowMats.push(ms);
      });
      v.root.add(c.scene);
      v.body.visible = false;
      v.glow.visible = false;
      v.rig = { scene: c.scene, mixer: c.mixer, clips: c.clips, active: '', glowMats };
      const idle = c.clips.get('idle');
      if (idle) {
        c.mixer.clipAction(idle).play();
        v.rig.active = 'idle';
      }
    });
  }

  private makeFighter(f: Fighter): FighterVis {
    const color = f.enemy >= 0 ? enemyGlow(f.enemy) : fighterColor(f);
    const root = new THREE.Group();
    const geos = f.enemy >= 0 ? this.enemyGeo(f.enemy) : undefined;
    // Body is a mid-grey lit by the scene plus a faint emissive tint of the contestant's
    // colour, so silhouettes read against dark walls at range.
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x5a6078, roughness: 0.5, metalness: 0.2, emissive: color, emissiveIntensity: 0.18, transparent: true });
    const glowMat = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true });
    const body = new THREE.Mesh(geos ? geos[0] : this.bodyGeo, bodyMat);
    const glow = new THREE.Mesh(geos ? geos[1] : this.glowGeo, glowMat);
    if (geos) bodyMat.emissiveIntensity = f.enemy === 6 ? 0.1 : 0.3;
    // Tally mark: a magenta silhouette drawn on top of everything (through walls).
    const markMat = new THREE.MeshBasicMaterial({ color: 0xff3af0, transparent: true, opacity: 0.45, depthTest: false, depthWrite: false, toneMapped: false });
    const mark = new THREE.Mesh(geos ? geos[0] : this.bodyGeo, markMat);
    mark.renderOrder = 10;
    mark.visible = false;
    const shieldMat = new THREE.MeshBasicMaterial({ color: WEAPON_INFO[WeaponId.Buzzhound]!.color, transparent: true, opacity: 0.6, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const shield = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.75, 20), shieldMat);
    shield.position.set(0, 1.2, -0.75);
    shield.visible = false;
    const outline = new THREE.Mesh(geos ? geos[0] : this.bodyGeo, this.outlineMat);
    outline.scale.set(1.12, 1.05, 1.12);
    outline.position.y = -0.04;
    outline.visible = false;
    root.add(body, glow, mark, shield, outline);
    root.visible = false;
    this.root.add(root);
    const echoMat = new THREE.MeshBasicMaterial({ color: WEAPON_INFO[WeaponId.EchoRepeater]!.color, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const echo = new THREE.Mesh(this.bodyGeo, echoMat);
    echo.visible = false;
    this.root.add(echo);
    const v: FighterVis = { enemy: f.enemy, root, body, glow, bodyMat, glowMat, mark, shield, echo, outline, stepT: 0 };
    this.attachRig(v, f.enemy);
    return v;
  }

  /** Feed one combat event (call for every event after each sim step). */
  onEvent(e: CombatEvent): void {
    const info = WEAPON_INFO[e.weapon];
    switch (e.type) {
      case E.Tracer: {
        const rail = e.weapon === WeaponId.PrismRail;
        this.tracer(e.x, e.y - (e.a === this.viewer ? 0.18 : 0), e.z, e.x2, e.y2, e.z2, info?.color ?? 0xffffff, rail ? 0.09 : 0.025, rail ? 0.6 : 0.12);
        if (rail) this.tracer(e.x, e.y - (e.a === this.viewer ? 0.18 : 0), e.z, e.x2, e.y2, e.z2, 0xffffff, 0.025, 0.35);
        break;
      }
      case E.Impact:
        this.burst(e.x, e.y, e.z, info?.color ?? 0xffffff, e.weapon === WeaponId.ArcLance && e.value === 2 ? 26 : 8, e.weapon === WeaponId.ArcLance && e.value === 2 ? 7 : 4);
        break;
      case E.Bounce:
        this.burst(e.x, e.y, e.z, 0xffffff, 5, 5);
        break;
      case E.Hit:
        if (e.a >= 0) this.burst(e.x, e.y, e.z, 0xff3a3a, 4, 3);
        break;
      case E.Shot: {
        if (e.weapon !== WeaponId.Gauntlet && e.value !== -1) this.flash(e.x, e.y, e.z, info?.color ?? 0xffffff);
        const fv = e.a >= 0 ? this.vis[e.a] : undefined;
        const fClip = fv?.rig?.clips.get('fire');
        if (fv?.rig && fClip) {
          const act = fv.rig.mixer.clipAction(fClip);
          act.setLoop(THREE.LoopOnce, 1);
          act.reset().play();
        }
        break;
      }
      case E.Frag:
        this.shatter(this.sys.fighters[e.b]!);
        break;
      case E.Split:
        this.burst(e.x, e.y, e.z, 0xffffff, 30, 6);
        this.flash(e.x, e.y, e.z, 0xff4ad8, 2);
        break;
      case E.Overload:
        this.burst(e.x, e.y, e.z, 0x9aa8ff, 50, 9);
        this.flash(e.x, e.y, e.z, 0x8a9cff, 3);
        break;
      case E.Parry:
        this.burst(e.x, e.y, e.z, 0xffb03a, 14, 6);
        break;
      case E.Block:
      case E.ShieldBreak:
        this.burst(e.x, e.y, e.z, 0xff6a2a, 10, 5);
        break;
      case E.ShotgunJump:
      case E.FloorLaunch:
        this.burst(e.x, e.y + 0.1, e.z, 0xffe25a, 16, 4);
        break;
      case E.Respawn:
        this.burst(e.x, e.y + 1, e.z, 0xffffff, 18, 3);
        break;
      case E.Knot:
        // 1 opened, 2 collapsed, 3 repulsed.
        if (e.value === 1) this.ring(e.x, e.y, e.z, 0, 1, 0, this.sys.t.knot.radius, 0xa06bff, 0.4);
        else {
          this.ring(e.x, e.y, e.z, 0, 1, 0, e.value === 3 ? this.sys.t.knot.repulseRadius : this.sys.t.knot.collapseRadius, 0xd0b0ff, 0.45);
          this.burst(e.x, e.y, e.z, 0xa06bff, 40, 9);
          this.flash(e.x, e.y, e.z, 0xa06bff, 2);
        }
        break;
      case E.Dome:
        this.ring(e.x, e.y, e.z, 0, 1, 0, this.sys.t.mortar.domeRadius, e.value ? 0xffa23a : 0x3affb0, 0.5);
        break;
      case E.Beat:
        // Drop Cannon shockwave: a ring travelling out along the aim; gold on the beat,
        // white during a drop.
        this.ring(e.x + e.x2 * 2, e.y + e.y2 * 2, e.z + e.z2 * 2, e.x2, e.y2, e.z2, this.sys.t.drop.range * 0.35 * e.value, e.flags & 2 ? 0xffffff : e.flags & 1 ? 0xffd23a : 0xff3a6a, 0.3);
        if (e.flags & 2) this.ring(e.x, e.y - 1.4, e.z, 0, 1, 0, this.sys.t.drop.dropRange, 0xffffff, 0.8);
        break;
      case E.Hook:
        // 1 yank (rope to the victim), 2 reel (rope to the item): brief taut line.
        if (e.value === 1 || e.value === 2) this.tracer(e.x, e.y - 0.3, e.z, e.x2, e.y2, e.z2, 0x9aa8c8, 0.03, 0.25);
        break;
      case E.Lock:
        this.ring(e.x, e.y, e.z, 0, 1, 0, 0.9, 0xff8a3a, 0.25);
        break;
      case E.Lightning:
        // 0: warning ring at the strike radius; 1: the bolt from the sky and a blast.
        if (e.value === 0) this.ring(e.x, e.y + 0.1, e.z, 0, 1, 0, e.x2, 0xffe25a, this.sys.t.themes.strikeWarn);
        else {
          this.tracer(e.x, e.y + 60, e.z, e.x, e.y, e.z, 0xfff6c0, 0.35, 0.25);
          this.burst(e.x, e.y + 0.3, e.z, 0xffe25a, 40, 10);
          this.flash(e.x, e.y + 1, e.z, 0xfff2a0, 5);
        }
        break;
      case E.Echo:
        this.burst(e.x, e.y + 1, e.z, 0x6ad0ff, 16, 3);
        break;
      case E.Super:
        if (e.value === 4) {
          this.ring(e.x, e.y, e.z, 0, 1, 0, this.sys.t.lastLight.radius, 0xffffff, 0.9);
          this.burst(e.x, e.y, e.z, 0xffffff, 80, 16);
          this.flash(e.x, e.y, e.z, 0xffffff, 6);
        }
        break;
      case E.Mod:
        this.burst(e.x, e.y + 1, e.z, 0x3affb0, 24, 4);
        break;
      case E.Remix:
        this.burst(e.x, e.y, e.z, 0xffd23a, 12, 3);
        break;
    }
  }

  private rand(): number {
    // Render-only noise (does not touch the simulation's RNG).
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  private tracer(ax: number, ay: number, az: number, bx: number, by: number, bz: number, color: number, width: number, life: number): void {
    let t = this.tracers.find((x) => x.life <= 0);
    if (!t) t = this.tracers[0]!;
    Object.assign(t, { ax, ay, az, bx, by, bz, width, life, max: life });
    t.color.set(color);
  }

  private burst(x: number, y: number, z: number, color: number, n: number, speed: number): void {
    for (let i = 0; i < n; i++) {
      let p = this.sparks.find((s) => s.life <= 0);
      if (!p) p = this.sparks[(this.rand() * MAX_SPARKS) | 0]!;
      const a = this.rand() * Math.PI * 2;
      const u = this.rand() * 2 - 1;
      const r = Math.sqrt(1 - u * u);
      const sp = speed * (0.4 + this.rand() * 0.8);
      Object.assign(p, { x, y, z, vx: Math.cos(a) * r * sp, vy: u * sp + speed * 0.3, vz: Math.sin(a) * r * sp, life: 0.35 + this.rand() * 0.3, floor: -1e9, size: 0.05 + this.rand() * 0.05 });
      p.max = p.life;
      p.color.set(color);
    }
  }

  /** Frag: the contestant breaks into glowing voxel cubes that fall and fade over 2 s. */
  private shatter(f: Fighter): void {
    const col = fighterColor(f);
    const floor = f.s.y;
    for (let i = 0; i < 46; i++) {
      let c = this.cubes.find((x) => x.life <= 0);
      if (!c) c = this.cubes[(this.rand() * MAX_CUBES) | 0]!;
      const h = this.rand() * 1.75;
      const a = this.rand() * Math.PI * 2;
      const r = this.rand() * 0.35;
      const out = 2 + this.rand() * 4;
      Object.assign(c, {
        x: f.s.x + Math.cos(a) * r,
        y: f.s.y + h,
        z: f.s.z + Math.sin(a) * r,
        vx: Math.cos(a) * out + f.s.vx * 0.3,
        vy: 2 + this.rand() * 5,
        vz: Math.sin(a) * out + f.s.vz * 0.3,
        life: 2,
        max: 2,
        floor,
        size: 0.12 + this.rand() * 0.12,
      });
      c.color.set(i % 4 === 0 ? 0xffffff : i % 2 === 0 ? col : 0x3a4258);
    }
  }

  private ring(x: number, y: number, z: number, nx: number, ny: number, nz: number, r: number, color: number, life: number): void {
    let g = this.rings.find((x) => x.life <= 0);
    if (!g) g = this.rings[0]!;
    Object.assign(g, { x, y, z, nx, ny, nz, r, life, max: life });
    g.color.set(color);
  }

  private flash(x: number, y: number, z: number, color: number, intensity = 1): void {
    const l = this.lights[this.lightIdx++ % this.lights.length]!;
    l.position.set(x, y, z);
    l.color.set(color);
    l.intensity = 30 * intensity;
    l.userData.decay = 30 * intensity;
  }

  /**
   * Draw the current state. `alpha` interpolates between the previous and current sim
   * tick; `dt` is the display frame time (effects age in real time).
   */
  update(alpha: number, time: number, dt: number): void {
    const sys = this.sys;
    let n = 0;
    this.outlineMat.color.setHex(viewOptions.outlineColor);
    // ---- Fighters ----
    for (let i = 0; i < sys.fighters.length; i++) {
      const f = sys.fighters[i]!;
      const v = this.vis[i]!;
      if (f.id === this.viewer || !f.alive) {
        v.root.visible = false;
        continue;
      }
      v.root.visible = true;
      // Outline everyone who can hurt the viewer (not team-mates).
      const me = sys.fighters[this.viewer];
      v.outline.visible = viewOptions.outline && f.cloak <= 0 && !(me && me.team >= 0 && f.team === me.team);
      const p = f.prev;
      const s = f.s;
      v.root.position.set(p.x + (s.x - p.x) * alpha, p.y + (s.y - p.y) * alpha, p.z + (s.z - p.z) * alpha);
      v.root.rotation.y = s.yaw;
      // Pool slots are re-used for other kinds: swap to the shape of the current one.
      if (f.enemy !== v.enemy && f.enemy >= 0) this.reshape(v, f.enemy);
      if (v.enemy >= 0) {
        // Enemies are modelled at size; drones bob and spin their rotor cross.
        v.root.scale.set(1, 1, 1);
        if (v.enemy === 0) {
          v.root.position.y += Math.sin(time * 5 + i) * 0.08;
          v.body.rotation.y = time * 6;
        }
        v.glowMat.color.set(f.charge >= 0 && Math.sin(time * 30) > 0 ? 0xffffff : enemyGlow(v.enemy));
        if (v.rig) {
          for (const gm of v.rig.glowMats) gm.emissive.copy(v.glowMat.color);
          const want = Math.hypot(s.vx, s.vz) > 0.5 && v.rig.clips.has('run') ? 'run' : 'idle';
          if (want !== v.rig.active && v.rig.clips.has(want)) {
            if (v.rig.active && v.rig.clips.has(v.rig.active)) v.rig.mixer.clipAction(v.rig.clips.get(v.rig.active)!).fadeOut(0.15);
            v.rig.mixer.clipAction(v.rig.clips.get(want)!).reset().fadeIn(0.15).play();
            v.rig.active = want;
          }
          v.rig.mixer.update(dt);
        }
        v.mark.visible = f.markT > 0 && f.markBy === this.viewer;
        continue;
      }
      v.root.scale.y = s.height / 1.8;
      const cloak = f.cloak > 0;
      const protect = f.protectT > 0 && Math.sin(time * 30) > 0;
      v.bodyMat.opacity = cloak ? 0.07 : 1;
      v.glowMat.opacity = cloak ? 0.12 : protect ? 0.35 : 1;
      v.glowMat.color.set(f.fury > 0 && Math.sin(time * 12) > 0 ? 0xff2a2a : fighterColor(f));
      v.mark.visible = f.markT > 0 && f.markBy === this.viewer;
      v.shield.visible = f.shield;
      v.root.scale.x = v.root.scale.z = f.heavy ? 1.5 : 1;
      if (f.shield) v.shield.rotation.z = time * 25;
      // Footsteps: every ~0.34 s while running on the ground.
      const speed = Math.hypot(s.vx, s.vz);
      if (v.rig) {
        for (const gm of v.rig.glowMats) gm.emissive.copy(v.glowMat.color);
        const want = !s.grounded && v.rig.clips.has('jump') ? 'jump' : speed > 0.5 && v.rig.clips.has('run') ? 'run' : 'idle';
        if (want !== v.rig.active && v.rig.clips.has(want)) {
          if (v.rig.active && v.rig.clips.has(v.rig.active)) v.rig.mixer.clipAction(v.rig.clips.get(v.rig.active)!).fadeOut(0.12);
          v.rig.mixer.clipAction(v.rig.clips.get(want)!).reset().fadeIn(0.12).play();
          v.rig.active = want;
        }
        v.rig.mixer.update(dt);
      }
      if (s.grounded && speed > 3 && !cloak) {
        v.stepT -= dt * (speed / 9);
        if (v.stepT <= 0) {
          v.stepT = 0.34;
          this.onStep?.(s.x, s.y, s.z, f.id);
        }
      }
    }

    // ---- Echo holograms (also the viewer's own) ----
    for (let i = 0; i < sys.fighters.length; i++) {
      const f = sys.fighters[i]!;
      const e = this.vis[i]!.echo;
      e.visible = f.echo.active;
      if (!e.visible) continue;
      e.position.set(f.echo.x, f.echo.y, f.echo.z);
      e.rotation.y = f.echo.yaw;
      (e.material as THREE.MeshBasicMaterial).opacity = 0.22 + 0.1 * Math.sin(time * 18);
    }

    // ---- Projectiles ----
    for (const k of PROJ_KINDS) this.projMeshes[k]!.count = 0;
    for (const p of sys.projectiles) {
      if (!p.active) continue;
      const im = this.projMeshes[p.kind];
      if (!im || im.count >= im.instanceMatrix.count) continue;
      const x = p.px + (p.x - p.px) * alpha;
      const y = p.py + (p.y - p.py) * alpha;
      const z = p.pz + (p.z - p.pz) * alpha;
      this.v.set(p.vx, p.vy, p.vz);
      const sp = this.v.length();
      if ((p.kind === ProjKind.Bolt || p.kind === ProjKind.Rocket || p.kind === ProjKind.Warhead) && sp > 0) this.q.setFromUnitVectors(this.up, this.v.multiplyScalar(1 / sp));
      else if (p.kind === ProjKind.Saw) this.q.setFromAxisAngle(this.v.set(0, 1, 0), time * 30);
      else this.q.setFromAxisAngle(this.v.set(0, 1, 0), time * 3);
      const giant = p.mod & 16 ? 2.5 : 1; // ModId.Giant
      const pulse = (p.kind === ProjKind.Orb || p.kind === ProjKind.Knot ? 1 + Math.sin(time * 20) * 0.15 : 1) * giant;
      this.m.compose(this.s.set(x, y, z), this.q, this.v.set(pulse, pulse, pulse));
      im.setMatrixAt(im.count++, this.m);
    }
    for (const k of PROJ_KINDS) this.projMeshes[k]!.instanceMatrix.needsUpdate = true;

    // ---- Harpoon ropes (other fighters; the viewer's is drawn by the first-person view) ----
    n = 0;
    for (const f of sys.fighters) {
      if (!f.alive || !f.s.harpoon || f.id === this.viewer || n >= MAX_ROPES) continue;
      this.segment(this.ropeMesh, n++, f.s.x, f.s.y + 1.2, f.s.z, f.s.hax, f.s.hay, f.s.haz, 0.03, this.col.set(0x9aa8c8));
    }
    this.ropeMesh.count = n;
    this.ropeMesh.instanceMatrix.needsUpdate = true;
    if (this.ropeMesh.instanceColor) this.ropeMesh.instanceColor.needsUpdate = true;

    // ---- Shockwave rings: grow to full radius with an ease-out, fade ----
    n = 0;
    for (const g of this.rings) {
      if (g.life <= 0) continue;
      g.life -= dt;
      if (g.life <= 0) continue;
      const k = 1 - g.life / g.max;
      const r = g.r * (1 - (1 - k) * (1 - k));
      this.q.setFromUnitVectors(this.up, this.v.set(g.nx, g.ny, g.nz));
      this.m.compose(this.s.set(g.x, g.y, g.z), this.q, this.v.setScalar(Math.max(0.01, r)));
      this.ringMesh.setMatrixAt(n, this.m);
      this.ringMesh.setColorAt(n, this.col.copy(g.color).multiplyScalar(1.6 * (1 - k)));
      n++;
    }
    this.ringMesh.count = n;
    this.ringMesh.instanceMatrix.needsUpdate = true;
    if (this.ringMesh.instanceColor) this.ringMesh.instanceColor.needsUpdate = true;

    // ---- Tracers ----
    n = 0;
    for (const t of this.tracers) {
      if (t.life <= 0) continue;
      t.life -= dt;
      if (t.life <= 0) continue;
      const k = t.life / t.max;
      this.segment(this.tracerMesh, n++, t.ax, t.ay, t.az, t.bx, t.by, t.bz, t.width * (0.4 + 0.6 * k), this.col.copy(t.color).multiplyScalar(k * 1.6));
    }
    this.tracerMesh.count = n;
    this.tracerMesh.instanceMatrix.needsUpdate = true;
    if (this.tracerMesh.instanceColor) this.tracerMesh.instanceColor.needsUpdate = true;

    // ---- Arc Lance lightning (rebuilt every frame with fresh jitter) ----
    n = 0;
    for (const f of sys.fighters) {
      if (!f.beam || !f.alive) continue;
      const own = f.id === this.viewer;
      let ax = f.s.x + Math.cos(f.s.yaw) * (own ? 0.2 : 0.3);
      let ay = f.s.y + f.s.height - (own ? 0.45 : 0.8);
      let az = f.s.z - Math.sin(f.s.yaw) * (own ? 0.2 : 0.3);
      n = this.bolt(n, ax, ay, az, f.beamX, f.beamY, f.beamZ, 0x8a9cff);
      ax = f.beamX;
      ay = f.beamY;
      az = f.beamZ;
      for (let c = 1; c < f.chainCount; c++) {
        const o = sys.fighters[f.chain[c]!]!;
        n = this.bolt(n, ax, ay, az, o.s.x, o.s.y + 1.1, o.s.z, 0xc8d0ff);
        ax = o.s.x;
        ay = o.s.y + 1.1;
        az = o.s.z;
      }
    }
    this.lightningMesh.count = n;
    this.lightningMesh.instanceMatrix.needsUpdate = true;
    if (this.lightningMesh.instanceColor) this.lightningMesh.instanceColor.needsUpdate = true;

    // ---- Sparks ----
    n = 0;
    for (const p of this.sparks) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) continue;
      p.vy -= 14 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const k = p.life / p.max;
      this.m.compose(this.s.set(p.x, p.y, p.z), this.q.identity(), this.v.setScalar(p.size * k + 0.01));
      this.sparkMesh.setMatrixAt(n, this.m);
      this.sparkMesh.setColorAt(n, this.col.copy(p.color).multiplyScalar(1.5 * k));
      n++;
    }
    this.sparkMesh.count = n;
    this.sparkMesh.instanceMatrix.needsUpdate = true;
    if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;

    // ---- Frag cubes: tumble, land on the floor they died on, shrink away over 2 s ----
    n = 0;
    for (const c of this.cubes) {
      if (c.life <= 0) continue;
      c.life -= dt;
      if (c.life <= 0) continue;
      c.vy -= 16 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.z += c.vz * dt;
      if (c.y < c.floor + c.size * 0.5) {
        c.y = c.floor + c.size * 0.5;
        c.vy = Math.abs(c.vy) * 0.3;
        c.vx *= 0.6;
        c.vz *= 0.6;
      }
      const k = Math.min(1, c.life / 0.8);
      this.q.setFromAxisAngle(this.v.set(0.6, 1, 0.3).normalize(), (2 - c.life) * 6 + c.size * 40);
      this.m.compose(this.s.set(c.x, c.y, c.z), this.q, this.v.setScalar(c.size * k));
      this.cubeMesh.setMatrixAt(n, this.m);
      this.cubeMesh.setColorAt(n, this.col.copy(c.color).multiplyScalar(0.6 + 0.8 * k));
      n++;
    }
    this.cubeMesh.count = n;
    this.cubeMesh.instanceMatrix.needsUpdate = true;
    if (this.cubeMesh.instanceColor) this.cubeMesh.instanceColor.needsUpdate = true;

    // ---- Storms ----
    for (let i = 0; i < sys.areas.length; i++) {
      const a = sys.areas[i]!;
      const m = this.storms[i]!;
      m.visible = a.active;
      if (!a.active) continue;
      m.material = this.areaMats[a.kind] ?? this.areaMats[0]!;
      m.position.set(a.x, a.y, a.z);
      if (a.kind === AreaKind.Storm) {
        m.scale.setScalar(a.radius * (0.9 + 0.1 * Math.sin(time * 40 + i)));
        m.rotation.set(time * 3, time * 5, 0);
      } else if (a.kind === AreaKind.Singularity) {
        // A tight spinning core that breathes; the pull radius is shown by the open ring.
        m.scale.setScalar(this.sys.t.knot.coreRadius * (1 + 0.25 * Math.sin(time * 9)));
        m.rotation.set(time * 7, time * 11, 0);
      } else {
        // Domes: the shell swells in over 0.25 s and shimmers slowly.
        m.scale.setScalar(a.radius * Math.min(1, a.age / 0.25) * (1 + 0.01 * Math.sin(time * 4 + i)));
        m.rotation.set(0, time * 0.4, 0);
      }
    }

    // ---- Lights decay ----
    for (const l of this.lights) {
      if (l.intensity <= 0) continue;
      l.intensity = Math.max(0, l.intensity - (l.userData.decay as number) * dt * 14);
    }
  }

  /** A jagged lightning bolt as 6 short segments between two points. */
  private bolt(n: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, color: number): number {
    const segs = 6;
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const j = Math.min(0.5, len * 0.06);
    let px = ax;
    let py = ay;
    let pz = az;
    for (let i = 1; i <= segs && n < MAX_LIGHTNING; i++) {
      const t = i / segs;
      const end = i === segs;
      const x = ax + (bx - ax) * t + (end ? 0 : (this.rand() - 0.5) * j * 2);
      const y = ay + (by - ay) * t + (end ? 0 : (this.rand() - 0.5) * j * 2);
      const z = az + (bz - az) * t + (end ? 0 : (this.rand() - 0.5) * j * 2);
      this.segment(this.lightningMesh, n++, px, py, pz, x, y, z, 0.05, this.col.set(color).multiplyScalar(1.8));
      px = x;
      py = y;
      pz = z;
    }
    return n;
  }

  /** Write a thin box from a to b into an instanced mesh whose unit box spans z 0..1. */
  private segment(im: THREE.InstancedMesh, i: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, w: number, color: THREE.Color): void {
    this.v.set(bx - ax, by - ay, bz - az);
    const len = this.v.length();
    if (len < 1e-4) {
      this.m.makeScale(0, 0, 0);
    } else {
      this.q.setFromUnitVectors(this.up, this.v.multiplyScalar(1 / len));
      this.m.compose(this.s.set(ax, ay, az), this.q, this.v.set(w, w, len));
    }
    im.setMatrixAt(i, this.m);
    im.setColorAt(i, color);
  }

  dispose(): void {
    this.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry && mesh.geometry !== this.bodyGeo && mesh.geometry !== this.glowGeo) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | undefined;
      mat?.dispose?.();
    });
    this.bodyGeo.dispose();
    this.glowGeo.dispose();
    for (const [b, g] of this.enemyGeos.values()) {
      b.dispose();
      g.dispose();
    }
  }
}
