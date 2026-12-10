/**
 * Generated-map visuals beyond the solids: item and spawn markers (placeholders until
 * the item phase gives them real pickups), the landmark crown glow, and the debug
 * overlays (nav graph, item heatmap, sightlines), each toggled independently.
 */
import * as THREE from 'three';
import type { GeneratedMap, ItemKind } from '../world/gen/types';
import { NavEdgeKind } from '../world/gen/types';
import { dijkstra, type NavGraph } from '../world/nav/navGraph';
import { cloneAsset, loadModel } from './blenderAssets';

const ITEM_COLORS: Record<ItemKind, number> = {
  weapon: 0xffd23a,
  powerup: 0xff3af0,
  mega: 0xffffff,
  health: 0x4aff7a,
  armor: 0x3aa8ff,
  ammo: 0xffa23a,
};

/** Nav edge colours by kind: walk, climb, drop, pad, gap, teleport. */
const EDGE_COLORS = [0x3a6a5a, 0xffe24a, 0x3a8aff, 0x22f6ff, 0xff4af0, 0xffffff];

import { navFromData } from '../world/nav/navGraph';
export { navFromData };

export class ItemsView {
  readonly root = new THREE.Group();
  /** Spawn markers (debug only: shown with the nav overlay). */
  readonly spawnRoot = new THREE.Group();
  private readonly spinners: THREE.Object3D[] = [];
  /** One pickup mesh per map item, in map.items order (matches CombatSystem.items). */
  readonly itemMeshes: THREE.Object3D[] = [];

  constructor(map: GeneratedMap, weaponColor?: (slot: number) => number) {
    this.root.add(this.spawnRoot);
    this.spawnRoot.visible = false;
    const geos: Record<ItemKind, THREE.BufferGeometry> = {
      weapon: new THREE.BoxGeometry(1.1, 0.3, 0.3),
      powerup: new THREE.IcosahedronGeometry(0.45),
      mega: new THREE.IcosahedronGeometry(0.6, 1),
      health: new THREE.BoxGeometry(0.45, 0.45, 0.45),
      armor: new THREE.OctahedronGeometry(0.4),
      ammo: new THREE.CylinderGeometry(0.2, 0.2, 0.45, 10),
    };
    const mats = new Map<ItemKind, THREE.MeshStandardMaterial>();
    const base = new THREE.CylinderGeometry(0.75, 0.85, 0.08, 20);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x15171f, roughness: 0.6 });
    const weaponMats = new Map<number, THREE.MeshStandardMaterial>();
    for (const it of map.items) {
      let mat = mats.get(it.kind);
      if (!mat) {
        mat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: ITEM_COLORS[it.kind], emissiveIntensity: 1.6 });
        mats.set(it.kind, mat);
      }
      if (it.kind === 'weapon' && weaponColor) {
        const c = weaponColor(it.slot);
        let wm = weaponMats.get(c);
        if (!wm) {
          wm = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: 1.8 });
          weaponMats.set(c, wm);
        }
        mat = wm;
      }
      const m = new THREE.Mesh(geos[it.kind], mat);
      m.position.set(it.pos[0], it.pos[1] + 0.9, it.pos[2]);
      m.userData.kind = it.kind;
      const pedestal = new THREE.Mesh(base, baseMat);
      pedestal.position.set(it.pos[0], it.pos[1] + 0.04, it.pos[2]);
      this.root.add(m, pedestal);
      this.spinners.push(m);
      this.itemMeshes.push(m);
    }
    // Spawn markers: a floor ring and an arrow along the spawn's facing.
    const ringGeo = new THREE.RingGeometry(0.5, 0.62, 24);
    const arrowGeo = new THREE.ConeGeometry(0.18, 0.5, 8);
    for (const s of map.spawns) {
      const col = s.team === 0 ? 0xff5a4a : s.team === 1 ? 0x4aa8ff : 0x9aa4b8;
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(s.pos[0], s.pos[1] + 0.03, s.pos[2]);
      const arrow = new THREE.Mesh(arrowGeo, mat);
      arrow.rotation.set(-Math.PI / 2, 0, 0);
      const holder = new THREE.Group();
      holder.add(arrow);
      arrow.position.z = -0.7;
      holder.position.set(s.pos[0], s.pos[1] + 0.05, s.pos[2]);
      holder.rotation.y = s.yaw;
      this.spawnRoot.add(ring, holder);
    }
    // Landmark crown: a glowing beacon high above the spire.
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(2.4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    crown.position.set(map.landmark[0], map.landmark[1], map.landmark[2]);
    crown.userData.crown = true;
    this.root.add(crown);
    this.spinners.push(crown);
    void loadModel('arena_crown').then((asset) => {
      if (!asset) return;
      const c = cloneAsset(asset);
      crown.add(c.scene);
    });
    void loadModel('arena_pedestal').then((asset) => {
      if (!asset) return;
      for (const it of map.items) {
        const c = cloneAsset(asset);
        c.scene.position.set(it.pos[0], it.pos[1], it.pos[2]);
        this.root.add(c.scene);
      }
    });
  }

  /** Number of map items; meshes past this index are Supply Drop items. */
  private baseCount = -1;
  private tempGeo: THREE.BufferGeometry | null = null;

  /**
   * Show a temporary (Supply Drop) item at slot i: a white crate with a light column so
   * it reads from across the arena. Meshes are created on first use and then reused.
   */
  setTemp(i: number, x: number, y: number, z: number, on: boolean, color = 0xffffff): void {
    if (this.baseCount < 0) this.baseCount = this.itemMeshes.length;
    let m = this.itemMeshes[i];
    if (!m) {
      if (!on) return;
      this.tempGeo ??= new THREE.OctahedronGeometry(0.7);
      // One material per temp slot (a handful per match) so each drop wears its colour.
      m = new THREE.Mesh(this.tempGeo, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveIntensity: 2 }));
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 30, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: 0.35, depthWrite: false }));
      beam.position.y = 15;
      m.add(beam);
      this.root.add(m);
      this.spinners.push(m);
      this.itemMeshes[i] = m;
    }
    m.visible = on;
    if (!on) return;
    m.position.set(x, y + 0.9, z);
    if (m.userData.color !== color) {
      m.userData.color = color;
      ((m as THREE.Mesh).material as THREE.MeshStandardMaterial).emissive.setHex(color);
      ((m.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.setHex(color);
    }
  }

  /** Show or hide a pickup (hidden while it is respawning). */
  setAvailable(i: number, on: boolean): void {
    const m = this.itemMeshes[i];
    if (m) m.visible = on;
  }

  update(time: number): void {
    for (const m of this.spinners) {
      m.rotation.y = time * (m.userData.crown ? 0.4 : 1.6);
      if (!m.userData.crown) m.position.y += Math.sin(time * 2.4 + m.position.x) * 0.002;
    }
  }

  dispose(): void {
    const geos = new Set<THREE.BufferGeometry>();
    const mats = new Set<THREE.Material>();
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) geos.add(m.geometry);
      if (Array.isArray(m.material)) m.material.forEach((x) => mats.add(x));
      else if (m.material) mats.add(m.material);
    });
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
  }
}

export interface OverlayFlags {
  nav: boolean;
  heatmap: boolean;
  sightlines: boolean;
}

export class DebugOverlays {
  readonly nav = new THREE.Group();
  readonly heatmap = new THREE.Group();
  readonly sightlines = new THREE.Group();
  readonly root = new THREE.Group();

  constructor(map: GeneratedMap) {
    this.root.add(this.nav, this.heatmap, this.sightlines);
    const g = navFromData(map);

    // Nav graph: edges coloured by kind (simulated pads and gaps stand out).
    const pos: number[] = [];
    const col: number[] = [];
    const c = new THREE.Color();
    for (let e = 0; e < g.cost.length; e++) {
      const a = g.edges[e * 3]!;
      const b = g.edges[e * 3 + 1]!;
      const k = g.edges[e * 3 + 2]!;
      c.setHex(EDGE_COLORS[k] ?? 0xffffff);
      const lift = k === NavEdgeKind.Walk ? 0.08 : 0.25;
      pos.push(g.x(a), g.y(a) + lift, g.z(a), g.x(b), g.y(b) + lift, g.z(b));
      col.push(c.r, c.g, c.b, c.r, c.g, c.b);
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    lg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ vertexColors: true, fog: false }));
    lines.frustumCulled = false;
    this.nav.add(lines);

    // Item heatmap: path cost to the nearest item, cool (close) to hot (far).
    const d = dijkstra(g, map.items.map((i) => i.node));
    let max = 0;
    for (let v = 0; v < g.count; v++) if (d[v]! < Infinity) max = Math.max(max, d[v]!);
    const hp: number[] = [];
    const hc: number[] = [];
    for (let v = 0; v < g.count; v++) {
      const t = d[v]! < Infinity ? d[v]! / (max || 1) : 1;
      if (d[v]! === Infinity) c.setHex(0x555555);
      else c.setHSL(0.6 - 0.6 * t, 1, 0.5);
      hp.push(g.x(v), g.y(v) + 0.12, g.z(v));
      hc.push(c.r, c.g, c.b);
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3));
    pg.setAttribute('color', new THREE.Float32BufferAttribute(hc, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.55, vertexColors: true, fog: false }));
    pts.frustumCulled = false;
    this.heatmap.add(pts);

    // Sightlines: allowed sniper lanes (green) recorded by the generator.
    const sp: number[] = [];
    for (const l of map.sightlines) sp.push(...l.a, ...l.b);
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    const sl = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0x5aff7a, fog: false }));
    sl.frustumCulled = false;
    this.sightlines.add(sl);
    this.set({ nav: false, heatmap: false, sightlines: false });
  }

  set(f: OverlayFlags): void {
    this.nav.visible = f.nav;
    this.heatmap.visible = f.heatmap;
    this.sightlines.visible = f.sightlines;
  }

  dispose(): void {
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
  }
}
