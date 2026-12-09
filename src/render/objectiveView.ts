/**
 * Objective markers (Phase 7): Core Heist cores and base pads, and the King of the
 * Spire hill ring with a sky beam so it reads from anywhere in the arena. A handful of
 * meshes, updated in place each frame (no allocations).
 */
import * as THREE from 'three';
import { CoreState, type Objectives } from '../game/objectives';
import { viewOptions } from './combatView';

const HILL_OPEN = 0xffd23a;
const HILL_CONTESTED = 0xffffff;
const HILL_MINE = 0x7dff6a;
const HILL_OTHER = 0xff3af0;

export class ObjectiveView {
  readonly root = new THREE.Group();
  private readonly cores: THREE.Mesh[] = [];
  private readonly pads: THREE.Mesh[] = [];
  private readonly beams: THREE.Mesh[] = [];
  private hillRing: THREE.Mesh | null = null;
  private hillBeam: THREE.Mesh | null = null;
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly mats: THREE.Material[] = [];

  constructor(
    private readonly obj: Objectives,
    /** Fighter id the camera belongs to (the hill turns green when they hold it). */
    private readonly viewer: number,
  ) {
    const additive = (color: number, opacity: number): THREE.MeshBasicMaterial => {
      const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
      this.mats.push(m);
      return m;
    };
    if (obj.mode === 'heist') {
      const coreGeo = new THREE.OctahedronGeometry(0.55, 0);
      const padGeo = new THREE.CylinderGeometry(obj.t.heist.captureRadius, obj.t.heist.captureRadius, 0.08, 32, 1, true);
      const beamGeo = new THREE.CylinderGeometry(0.12, 0.12, 40, 6, 1, true).translate(0, 20, 0);
      this.geos.push(coreGeo, padGeo, beamGeo);
      for (const c of obj.cores) {
        const color = viewOptions.team[c.team]!;
        const coreMat = new THREE.MeshBasicMaterial({ color, toneMapped: false });
        this.mats.push(coreMat);
        const core = new THREE.Mesh(coreGeo, coreMat);
        const pad = new THREE.Mesh(padGeo, additive(color, 0.5));
        pad.position.set(c.homeX, c.homeY + 0.05, c.homeZ);
        const beam = new THREE.Mesh(beamGeo, additive(color, 0.35));
        this.cores.push(core);
        this.pads.push(pad);
        this.beams.push(beam);
        this.root.add(core, pad, beam);
      }
    } else if (obj.mode === 'koth') {
      const k = obj.t.koth;
      const ringGeo = new THREE.CylinderGeometry(k.radius, k.radius, k.height, 48, 1, true).translate(0, k.height / 2, 0);
      const beamGeo = new THREE.CylinderGeometry(0.4, 0.4, 60, 8, 1, true).translate(0, 30, 0);
      this.geos.push(ringGeo, beamGeo);
      this.hillRing = new THREE.Mesh(ringGeo, additive(HILL_OPEN, 0.22));
      this.hillBeam = new THREE.Mesh(beamGeo, additive(HILL_OPEN, 0.3));
      this.root.add(this.hillRing, this.hillBeam);
    }
  }

  update(time: number): void {
    const o = this.obj;
    for (let i = 0; i < o.cores.length; i++) {
      const c = o.cores[i]!;
      const core = this.cores[i]!;
      const bob = c.state === CoreState.Carried ? 0 : 0.9 + Math.sin(time * 2.4 + i) * 0.15;
      core.position.set(c.x, c.y + bob, c.z);
      core.rotation.y = time * 1.6;
      const beam = this.beams[i]!;
      beam.position.set(c.x, c.y, c.z);
      // The beam marks where the core is; it flickers while it lies dropped.
      beam.visible = c.state !== CoreState.Dropped || Math.sin(time * 12) > 0;
      (this.pads[i]!.material as THREE.MeshBasicMaterial).opacity = c.state === CoreState.Home ? 0.5 : 0.15;
    }
    if (this.hillRing && this.hillBeam) {
      const visible = o.hill >= 0;
      this.hillRing.visible = this.hillBeam.visible = visible;
      if (!visible) return;
      this.hillRing.position.set(o.hillX, o.hillY, o.hillZ);
      this.hillBeam.position.set(o.hillX, o.hillY, o.hillZ);
      const h = o.holder;
      const color = h === -2 ? HILL_CONTESTED : h === -1 ? HILL_OPEN : h === this.viewer ? HILL_MINE : HILL_OTHER;
      (this.hillRing.material as THREE.MeshBasicMaterial).color.setHex(color);
      (this.hillBeam.material as THREE.MeshBasicMaterial).color.setHex(color);
      // Pulse faster as the move timer runs down.
      const rate = o.moveT < 10 ? 9 : 2.5;
      (this.hillRing.material as THREE.MeshBasicMaterial).opacity = 0.18 + 0.1 * (0.5 + 0.5 * Math.sin(time * rate));
    }
  }

  dispose(): void {
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
  }
}
