/**
 * Phase 5 theme features that are not part of the level mesh: coolant pools (Flooded
 * Server Farm), bouncy floor pads (Candy Reactor), rail prisms (Orbital Cathedral) and
 * lightning spot markers (Storm Spire). Built once per level; `update` only animates.
 */
import * as THREE from 'three';
import type { LevelDef } from '../world/level';

export class ThemeView {
  readonly root = new THREE.Group();
  private readonly prisms: THREE.Mesh[] = [];
  private readonly coolantMat = new THREE.MeshBasicMaterial({ color: 0x3affd0, transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false });
  private readonly bounceMat = new THREE.MeshBasicMaterial({ color: 0xff7ad8, transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false });
  private readonly prismMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff4ad8, emissiveIntensity: 1.8, transparent: true, opacity: 0.85 });
  private readonly strikeMat = new THREE.MeshBasicMaterial({ color: 0xffe25a, transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  private readonly geos: THREE.BufferGeometry[] = [];

  constructor(level: LevelDef) {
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
    for (const s of level.strikes ?? []) {
      const m = new THREE.Mesh(ring, this.strikeMat);
      m.position.set(s[0], s[1] + 0.05, s[2]);
      m.scale.setScalar(4);
      this.root.add(m);
    }
  }

  update(time: number): void {
    for (let i = 0; i < this.prisms.length; i++) {
      const m = this.prisms[i]!;
      m.rotation.y = time * 0.8 + i;
      m.rotation.x = Math.sin(time * 0.6 + i) * 0.3;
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
  }
}
