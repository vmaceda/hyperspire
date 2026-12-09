/**
 * Phase 5 theme features that are not part of the level mesh: coolant pools (Flooded
 * Server Farm), bouncy floor pads (Candy Reactor), rail prisms (Orbital Cathedral) and
 * lightning spot markers (Storm Spire). Built once per level; `update` only animates.
 */
import * as THREE from 'three';
import { RemixKind, type LevelDef } from '../world/level';
import type { Mover } from '../world/collision';

export class ThemeView {
  readonly root = new THREE.Group();
  private readonly prisms: THREE.Mesh[] = [];
  private readonly coolantMat = new THREE.MeshBasicMaterial({ color: 0x3affd0, transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false });
  private readonly bounceMat = new THREE.MeshBasicMaterial({ color: 0xff7ad8, transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false });
  private readonly prismMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff4ad8, emissiveIntensity: 1.8, transparent: true, opacity: 0.85 });
  private readonly strikeMat = new THREE.MeshBasicMaterial({ color: 0xffe25a, transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  private readonly geos: THREE.BufferGeometry[] = [];
  /** Live Remix element meshes, one per mover (a unit box scaled to the mover). */
  private readonly moverMeshes: THREE.Mesh[] = [];
  private movers: Mover[] = [];
  private readonly moverMats: THREE.MeshStandardMaterial[] = [];

  constructor(level: LevelDef, movers: Mover[] = [], accent = 0x7df9ff) {
    const plane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const prism = new THREE.OctahedronGeometry(0.8);
    const ring = new THREE.RingGeometry(0.9, 1, 32).rotateX(-Math.PI / 2);
    this.geos.push(plane, prism, ring);
    for (const z of level.zones ?? []) {
      if (!z.coolant && !z.bounce) continue;
      const m = new THREE.Mesh(plane, z.coolant ? this.coolantMat : this.bounceMat);
      // Coolant surface sits 0.3 m above the floor; bounce pads hug it.
      const floor = z.min[1] + 0.3;
      m.position.set((z.min[0] + z.max[0]) / 2, floor + (z.coolant ? 0.3 : 0.03), (z.min[2] + z.max[2]) / 2);
      m.scale.set(z.max[0] - z.min[0], 1, z.max[2] - z.min[2]);
      this.root.add(m);
    }
    for (const p of level.prisms ?? []) {
      const m = new THREE.Mesh(prism, this.prismMat);
      m.position.set(p[0], p[1], p[2]);
      this.prisms.push(m);
      this.root.add(m);
    }
    // Remix elements: gates glow in the theme accent, risers and bridges are panels with
    // an accent edge emissive (they read as machinery, not as the static kit).
    // `movers` may be the collision world's live list: Gauntlet seals and boss risers
    // join it later, and get meshes on the next update.
    this.movers = movers;
    this.unit = new THREE.BoxGeometry(1, 1, 1);
    this.geos.push(this.unit);
    this.kinds = level.remix?.elements.map((e) => e.kind) ?? [];
    this.accent = accent;
    this.addMeshes();
    for (const s of level.strikes ?? []) {
      const m = new THREE.Mesh(ring, this.strikeMat);
      m.position.set(s[0], s[1] + 0.05, s[2]);
      m.scale.setScalar(4);
      this.root.add(m);
    }
  }

  private readonly unit: THREE.BoxGeometry;
  private readonly kinds: number[];
  private readonly accent: number;

  private addMeshes(): void {
    for (let i = this.moverMeshes.length; i < this.movers.length; i++) {
      const mv = this.movers[i]!;
      // Remix elements carry their kind; Gauntlet seals flag themselves.
      const gate = mv.gate ?? (i < this.kinds.length && this.kinds[i] === RemixKind.Gate);
      const mat = new THREE.MeshStandardMaterial({ color: gate ? 0x101018 : 0x2a2f3a, emissive: this.accent, emissiveIntensity: gate ? 1.2 : 0.25, roughness: 0.5 });
      this.moverMats.push(mat);
      const m = new THREE.Mesh(this.unit, mat);
      m.visible = false;
      this.moverMeshes.push(m);
      this.root.add(m);
    }
  }

  update(time: number): void {
    if (this.moverMeshes.length < this.movers.length) this.addMeshes();
    for (let i = 0; i < this.prisms.length; i++) {
      const m = this.prisms[i]!;
      m.rotation.y = time * 0.8 + i;
      m.rotation.x = Math.sin(time * 0.6 + i) * 0.3;
    }
    for (let i = 0; i < this.movers.length; i++) {
      const mv = this.movers[i]!;
      const m = this.moverMeshes[i]!;
      m.visible = mv.active;
      if (!mv.active) continue;
      m.position.set((mv.min[0] + mv.max[0]) / 2, (mv.min[1] + mv.max[1]) / 2, (mv.min[2] + mv.max[2]) / 2);
      m.scale.set(Math.max(0.01, mv.max[0] - mv.min[0]), Math.max(0.01, mv.max[1] - mv.min[1]), Math.max(0.01, mv.max[2] - mv.min[2]));
    }
    this.coolantMat.opacity = 0.28 + 0.06 * Math.sin(time * 1.5);
    this.bounceMat.opacity = 0.18 + 0.08 * Math.sin(time * 3);
  }

  dispose(): void {
    for (const g of this.geos) g.dispose();
    this.coolantMat.dispose();
    this.bounceMat.dispose();
    this.prismMat.dispose();
    this.strikeMat.dispose();
    for (const m of this.moverMats) m.dispose();
  }
}
