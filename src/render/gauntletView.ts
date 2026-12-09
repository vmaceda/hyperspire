/**
 * Gauntlet Run visuals that are not fighters: mines (armed ones blink), Sniper Spire
 * charge lines (a thin beam along the spire's aim while it charges, so the player can
 * read the threat and break line of sight) and short flashes for stalker tells,
 * blinks and mine blasts. Everything is pooled: no allocation per frame.
 */
import * as THREE from 'three';
import type { GauntletRun } from '../game/gauntlet/run';
import { GauntletEvent } from '../game/gauntlet/run';
import { EnemyKind } from '../game/gauntlet/enemies';
import { CombatEventType as E, type CombatEvent } from '../game/combat/types';

const MAX_MINES = 24;
const MAX_BEAMS = 8;
const MAX_FLASH = 12;

interface Flash {
  mesh: THREE.Mesh;
  t: number;
  life: number;
  size: number;
}

export class GauntletView {
  readonly root = new THREE.Group();
  private readonly mineMesh: THREE.InstancedMesh;
  private readonly mineMat = new THREE.MeshBasicMaterial({ color: 0x7dff6a, toneMapped: false });
  private readonly beams: THREE.Mesh[] = [];
  private readonly beamMat = new THREE.MeshBasicMaterial({ color: 0xff3a3a, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  private readonly flashes: Flash[] = [];
  private readonly geos: THREE.BufferGeometry[] = [];
  private readonly m4 = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly sc = new THREE.Vector3();

  constructor(private readonly run: GauntletRun) {
    const mine = new THREE.CylinderGeometry(0.35, 0.45, 0.18, 10);
    // A beam is a unit-length box along +Z, scaled to length and oriented by quaternion.
    const beam = new THREE.BoxGeometry(0.04, 0.04, 1).translate(0, 0, 0.5);
    const ball = new THREE.SphereGeometry(1, 12, 8);
    this.geos.push(mine, beam, ball);
    this.mineMesh = new THREE.InstancedMesh(mine, this.mineMat, MAX_MINES);
    this.mineMesh.count = 0;
    this.mineMesh.frustumCulled = false;
    this.root.add(this.mineMesh);
    for (let i = 0; i < MAX_BEAMS; i++) {
      const b = new THREE.Mesh(beam, this.beamMat);
      b.visible = false;
      this.beams.push(b);
      this.root.add(b);
    }
    for (let i = 0; i < MAX_FLASH; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const m = new THREE.Mesh(ball, mat);
      m.visible = false;
      this.flashes.push({ mesh: m, t: 0, life: 0, size: 1 });
      this.root.add(m);
    }
  }

  private flash(x: number, y: number, z: number, color: number, size: number, life: number): void {
    let f = this.flashes[0]!;
    for (const c of this.flashes) if (c.t >= c.life) {
      f = c;
      break;
    }
    f.t = 0;
    f.life = life;
    f.size = size;
    f.mesh.position.set(x, y, z);
    (f.mesh.material as THREE.MeshBasicMaterial).color.setHex(color);
    f.mesh.visible = true;
  }

  onEvent(e: CombatEvent): void {
    if (e.type !== E.Gauntlet) return;
    switch (e.value) {
      case GauntletEvent.StalkerTell:
        this.flash(e.x, e.y, e.z, 0xb06aff, 0.9, 0.5);
        break;
      case GauntletEvent.Blink:
        this.flash(e.x, e.y, e.z, 0xb06aff, 0.7, 0.3);
        this.flash(e.x2, e.y2, e.z2, 0xb06aff, 1.1, 0.4);
        break;
      case GauntletEvent.MineBoom:
        this.flash(e.x, e.y, e.z, 0x7dff6a, this.run.t.mineRadius, 0.35);
        break;
      case GauntletEvent.BossPhase:
      case GauntletEvent.Victory:
        this.flash(e.x, e.y + 5, e.z, 0xff3af0, 8, 0.8);
        break;
    }
  }

  update(time: number, dt: number): void {
    // ---- Mines: armed ones blink faster ----
    let n = 0;
    const blink = Math.sin(time * 14) > 0;
    for (const m of this.run.mines) {
      if (!m.active || n >= MAX_MINES) continue;
      const s = m.armT > 0 ? 0.8 : blink ? 1.15 : 1;
      this.m4.makeScale(s, 1, s).setPosition(m.x, m.y + 0.09, m.z);
      this.mineMesh.setMatrixAt(n++, this.m4);
    }
    this.mineMesh.count = n;
    this.mineMesh.instanceMatrix.needsUpdate = true;

    // ---- Sniper charge lines: from the lens along the aim, to the hero's range ----
    let b = 0;
    const hero = this.run.hero.s;
    for (const f of this.run.enemies) {
      if (b >= MAX_BEAMS) break;
      if (!f.alive || f.enemy !== EnemyKind.Sniper || f.charge < 0) continue;
      const s = f.s;
      const cp = Math.cos(s.pitch);
      this.v.set(-Math.sin(s.yaw) * cp, Math.sin(s.pitch), -Math.cos(s.yaw) * cp);
      const len = Math.hypot(hero.x - s.x, hero.y - s.y, hero.z - s.z) + 4;
      this.q.setFromUnitVectors(UP_Z, this.v);
      const beam = this.beams[b++]!;
      beam.visible = true;
      beam.position.set(s.x, s.y + 2.7, s.z);
      beam.quaternion.copy(this.q);
      // Thickens as the charge completes.
      const k = 1 + Math.min(1, f.charge) * 2;
      beam.scale.set(k, k, len);
    }
    for (let i = b; i < MAX_BEAMS; i++) this.beams[i]!.visible = false;
    this.beamMat.opacity = 0.45 + 0.25 * Math.sin(time * 40);

    // ---- Flashes ----
    for (const f of this.flashes) {
      if (f.t >= f.life) continue;
      f.t += dt;
      const k = Math.min(1, f.t / f.life);
      f.mesh.visible = k < 1;
      this.sc.setScalar(f.size * (0.4 + 0.6 * k));
      f.mesh.scale.copy(this.sc);
      (f.mesh.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - k);
    }
  }

  dispose(): void {
    for (const g of this.geos) g.dispose();
    this.mineMat.dispose();
    this.beamMat.dispose();
    for (const f of this.flashes) (f.mesh.material as THREE.Material).dispose();
  }
}

const UP_Z = new THREE.Vector3(0, 0, 1);
