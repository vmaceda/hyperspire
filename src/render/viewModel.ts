/**
 * First-person weapon models, built from boxes and cylinders (no external assets), one
 * per weapon, each with a glowing accent in the weapon's colour. Attached to the camera.
 * Animation is render-only: bob from speed, sway from turning, recoil on firing, a
 * charge glow (Gauntlet, Prism Rail, Drop Cannon), lock lights (Swarm Hive), a mod pulse, a raise on weapon switch, and Reduced Motion
 * turns bob, sway and recoil off.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WEAPON_IDS, WEAPON_INFO, WeaponId } from '../game/combat/config';
import type { Fighter } from '../game/combat/types';
import { cloneAsset, loadModel } from './blenderAssets';

const box = (w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const cyl = (r: number, len: number, x: number, y: number, z: number): THREE.BufferGeometry => new THREE.CylinderGeometry(r, r, len, 10).rotateX(Math.PI / 2).translate(x, y, z);

/** [body parts, glow parts] per weapon, in metres, muzzle toward -Z. */
function parts(w: WeaponId): [THREE.BufferGeometry[], THREE.BufferGeometry[]] {
  switch (w) {
    case WeaponId.Gauntlet:
      return [
        [box(0.13, 0.12, 0.16, 0, 0, -0.06), box(0.1, 0.1, 0.18, 0, -0.01, 0.1), box(0.14, 0.04, 0.05, 0, 0.07, -0.13)],
        [box(0.15, 0.03, 0.03, 0, 0.03, -0.15), box(0.03, 0.08, 0.12, 0.075, 0, -0.04), box(0.03, 0.08, 0.12, -0.075, 0, -0.04)],
      ];
    case WeaponId.Tally:
      return [
        [box(0.05, 0.07, 0.22, 0, 0, -0.06), box(0.045, 0.1, 0.06, 0, -0.07, 0.03)],
        [box(0.02, 0.02, 0.18, 0, 0.045, -0.07), cyl(0.012, 0.03, 0, 0, -0.18)],
      ];
    case WeaponId.Doorbreaker:
      return [
        [cyl(0.035, 0.42, 0, 0.02, -0.16), cyl(0.035, 0.42, 0, -0.045, -0.16), box(0.09, 0.12, 0.2, 0, -0.03, 0.08), box(0.06, 0.12, 0.06, 0, -0.12, 0.12)],
        [box(0.1, 0.02, 0.06, 0, 0.065, -0.05), box(0.1, 0.02, 0.06, 0, 0.065, -0.2)],
      ];
    case WeaponId.Buzzhound:
      return [
        [box(0.12, 0.08, 0.34, 0, 0, -0.06), cyl(0.06, 0.12, 0, 0.07, 0.04), box(0.05, 0.11, 0.06, 0, -0.08, 0.06)],
        [new THREE.CylinderGeometry(0.11, 0.11, 0.015, 14).translate(0, 0.06, -0.18), box(0.13, 0.02, 0.02, 0, 0.05, 0.08)],
      ];
    case WeaponId.ArcLance:
      return [
        [box(0.08, 0.09, 0.38, 0, 0, -0.07), box(0.05, 0.1, 0.06, 0, -0.08, 0.07), cyl(0.025, 0.12, 0, 0, -0.3)],
        [new THREE.TorusGeometry(0.045, 0.012, 6, 14).translate(0, 0, -0.2), new THREE.TorusGeometry(0.045, 0.012, 6, 14).translate(0, 0, -0.27), box(0.02, 0.02, 0.3, 0, 0.055, -0.05)],
      ];
    case WeaponId.PrismRail:
      return [
        [box(0.07, 0.08, 0.56, 0, 0, -0.14), box(0.05, 0.12, 0.07, 0, -0.09, 0.08), box(0.03, 0.05, 0.18, 0, 0.065, 0.02)],
        [box(0.012, 0.012, 0.5, 0.04, 0.02, -0.16), box(0.012, 0.012, 0.5, -0.04, 0.02, -0.16), new THREE.OctahedronGeometry(0.03).translate(0, 0.1, 0.02)],
      ];
    case WeaponId.GravityKnot:
      // Stubby lobber with a caged knot in a violet ring.
      return [
        [box(0.1, 0.1, 0.26, 0, 0, -0.02), cyl(0.05, 0.12, 0, 0.01, -0.2), box(0.05, 0.11, 0.06, 0, -0.08, 0.06)],
        [new THREE.TorusKnotGeometry(0.035, 0.012, 24, 5).translate(0, 0.01, -0.28), new THREE.TorusGeometry(0.06, 0.01, 6, 16).translate(0, 0.01, -0.26)],
      ];
    case WeaponId.SwarmHive:
      // A honeycomb pod of rocket tubes over the hand.
      return [
        [box(0.16, 0.12, 0.28, 0, 0.02, -0.06), box(0.05, 0.1, 0.06, 0, -0.08, 0.06)],
        [cyl(0.02, 0.04, -0.045, 0.045, -0.21), cyl(0.02, 0.04, 0.045, 0.045, -0.21), cyl(0.02, 0.04, 0, 0.02, -0.21), cyl(0.02, 0.04, -0.045, -0.005, -0.21), cyl(0.02, 0.04, 0.045, -0.005, -0.21)],
      ];
    case WeaponId.ChronoMortar:
      // Short fat tube with a clock-face ring.
      return [
        [cyl(0.06, 0.3, 0, 0.01, -0.1), box(0.05, 0.11, 0.06, 0, -0.08, 0.06)],
        [new THREE.TorusGeometry(0.07, 0.01, 6, 20).translate(0, 0.01, -0.2), box(0.01, 0.05, 0.01, 0, 0.035, -0.205), box(0.035, 0.01, 0.01, 0.015, 0.01, -0.205)],
      ];
    case WeaponId.MagnetHarpoon:
      // Spear gun: long rail, horseshoe magnet head.
      return [
        [box(0.05, 0.06, 0.5, 0, 0, -0.12), box(0.05, 0.11, 0.06, 0, -0.08, 0.06), box(0.12, 0.03, 0.03, 0, 0, -0.37)],
        [box(0.02, 0.06, 0.03, -0.05, 0.025, -0.38), box(0.02, 0.06, 0.03, 0.05, 0.025, -0.38), box(0.012, 0.012, 0.4, 0, 0.04, -0.12)],
      ];
    case WeaponId.EchoRepeater:
      // Compact SMG with a hologram fin.
      return [
        [box(0.07, 0.08, 0.32, 0, 0, -0.07), box(0.045, 0.12, 0.05, 0, -0.08, 0.04), box(0.03, 0.09, 0.04, 0, -0.07, -0.12)],
        [box(0.005, 0.07, 0.2, 0, 0.075, -0.05), cyl(0.015, 0.05, 0, 0, -0.25)],
      ];
    case WeaponId.DropCannon:
      // Speaker cone cannon.
      return [
        [box(0.14, 0.14, 0.22, 0, 0, 0), new THREE.CylinderGeometry(0.1, 0.06, 0.14, 14).rotateX(-Math.PI / 2).translate(0, 0, -0.18), box(0.05, 0.11, 0.06, 0, -0.1, 0.06)],
        [new THREE.TorusGeometry(0.095, 0.012, 6, 20).translate(0, 0, -0.25), new THREE.CircleGeometry(0.035, 12).translate(0, 0, -0.2)],
      ];
    case WeaponId.LastLight:
      // A white launcher with a nose cone in it.
      return [
        [cyl(0.075, 0.6, 0, 0.02, -0.1), box(0.05, 0.11, 0.06, 0, -0.1, 0.06)],
        [new THREE.ConeGeometry(0.06, 0.16, 10).rotateX(-Math.PI / 2).translate(0, 0.02, -0.44), new THREE.TorusGeometry(0.08, 0.01, 6, 20).translate(0, 0.02, 0.15)],
      ];
    default:
      return [[box(0.01, 0.01, 0.01, 0, 0, 0)], [box(0.01, 0.01, 0.01, 0, 0, 0)]];
  }
}

interface Model {
  root: THREE.Group;
  glow: THREE.MeshBasicMaterial;
  twin?: THREE.Group;
  mixer?: THREE.AnimationMixer;
  clips?: Map<string, THREE.AnimationClip>;
  glowMats?: THREE.MeshStandardMaterial[];
}

export class ViewModel {
  readonly root = new THREE.Group();
  private readonly models = new Map<number, Model>();
  private current = -1;
  private recoil = 0;
  private raise = 0;
  private bobT = 0;
  private swayX = 0;
  private swayY = 0;
  private lastYaw = 0;
  private lastPitch = 0;
  private readonly tmp = new THREE.Color();
  private readonly fury = new THREE.Color(0xff2a2a);
  private readonly tmp2 = new THREE.Color();

  constructor() {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x343a4c, roughness: 0.35, metalness: 0.7 });
    for (const w of [...WEAPON_IDS, WeaponId.LastLight]) {
      const [b, g] = parts(w);
      const glow = new THREE.MeshBasicMaterial({ color: WEAPON_INFO[w]!.color, toneMapped: false });
      const make = (): THREE.Group => {
        const grp = new THREE.Group();
        // Polyhedra are non-indexed and boxes are indexed: de-index everything to merge.
        const merge = (list: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(list.map((x) => (x.index ? x.toNonIndexed() : x)))!;
        grp.add(new THREE.Mesh(merge(b), bodyMat), new THREE.Mesh(merge(g), glow));
        return grp;
      };
      const root = make();
      root.position.set(0.2, -0.2, -0.35);
      const m: Model = { root, glow };
      if (w === WeaponId.Tally) {
        m.twin = make();
        m.twin.position.set(-0.4, 0, 0);
        root.add(m.twin);
      }
      root.visible = false;
      this.root.add(root);
      this.models.set(w, m);
      void loadModel(`weapon_${w}`).then((asset) => {
        if (!asset) return;
        const c = cloneAsset(asset);
        const glowMats: THREE.MeshStandardMaterial[] = [];
        c.scene.traverse((o) => {
          const ms = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
          if (ms && ms.name.startsWith('Glow_')) glowMats.push(ms);
        });
        while (root.children.length > (m.twin ? 1 : 0)) {
          const ch = root.children[0]!;
          if (ch === m.twin) break;
          root.remove(ch);
        }
        root.add(c.scene);
        m.mixer = c.mixer;
        m.clips = c.clips;
        m.glowMats = glowMats;
        const idle = c.clips.get('idle');
        if (idle) c.mixer.clipAction(idle).play();
        if (m.twin) {
          const c2 = cloneAsset(asset);
          m.twin.clear();
          m.twin.add(c2.scene);
        }
      });
    }
    this.root.traverse((o) => (o.frustumCulled = false));
  }

  /** Muzzle kick (called on the player's own Shot events). */
  kick(amount: number): void {
    this.recoil = Math.min(1, this.recoil + amount);
    const m = this.models.get(this.current);
    const fire = m?.clips?.get('fire');
    if (m?.mixer && fire) {
      const act = m.mixer.clipAction(fire);
      act.setLoop(THREE.LoopOnce, 1);
      act.reset().play();
    }
  }

  update(f: Fighter, dt: number, time: number, reducedMotion: boolean): void {
    const want = f.alive ? f.switchTo : -1;
    if (want !== this.current) {
      if (this.current >= 0) this.models.get(this.current)!.root.visible = false;
      this.current = want;
      this.raise = 1;
      const nm = this.models.get(want);
      const rClip = nm?.clips?.get('raise');
      if (nm?.mixer && rClip) {
        const act = nm.mixer.clipAction(rClip);
        act.setLoop(THREE.LoopOnce, 1);
        act.reset().play();
      }
    }
    if (want < 0) return;
    const m = this.models.get(want);
    if (!m) return;
    m.root.visible = true;
    if (m.twin) m.twin.visible = f.twin;

    const s = f.s;
    const speed = s.grounded ? Math.min(1, Math.hypot(s.vx, s.vz) / 10) : 0;
    this.bobT += dt * (6 + speed * 6);
    let dyaw = s.yaw - this.lastYaw;
    dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
    const dpitch = s.pitch - this.lastPitch;
    this.lastYaw = s.yaw;
    this.lastPitch = s.pitch;
    const k = 1 - Math.exp(-10 * dt);
    this.swayX += (Math.max(-0.04, Math.min(0.04, dyaw * 0.6)) - this.swayX) * k;
    this.swayY += (Math.max(-0.04, Math.min(0.04, -dpitch * 0.6)) - this.swayY) * k;
    this.recoil = Math.max(0, this.recoil - dt * 6);
    this.raise = Math.max(0, this.raise - dt * 5);
    const motion = reducedMotion ? 0 : 1;
    const bobX = Math.sin(this.bobT) * 0.012 * speed * motion;
    const bobY = Math.abs(Math.cos(this.bobT)) * 0.012 * speed * motion;
    m.root.position.set(0.2 + bobX + this.swayX * motion, -0.2 - bobY + this.swayY * motion - this.raise * 0.25, -0.35 + this.recoil * 0.08 * motion);
    m.root.rotation.set(this.recoil * 0.25 * motion, 0, 0);

    // Charge glow / beam flicker.
    const base = this.tmp.set(WEAPON_INFO[want]!.color);
    let gain = 1;
    if (f.charge >= 0) gain = 1 + Math.min(1, f.charge / 0.6) * 2.5;
    if (f.beam) gain = 1.5 + Math.sin(time * 60) * 0.8;
    // Swarm Hive: tubes light up one per lock.
    if (want === WeaponId.SwarmHive) gain = 1 + f.lockCount * 0.5;
    // Crate mod on this weapon: a slow mint pulse.
    if (f.modT > 0 && f.modWeapon === want) base.lerp(this.tmp2.set(0x3affb0), 0.35 + 0.35 * Math.sin(time * 6));
    if (f.fury > 0) base.lerp(this.fury, 0.5 + 0.5 * Math.sin(time * 10));
    m.glow.color.copy(base).multiplyScalar(gain);
    if (m.glowMats) {
      for (const gm of m.glowMats) {
        gm.emissive.copy(base);
        gm.emissiveIntensity = 2.5 * gain;
      }
    }
    if (m.mixer && !reducedMotion) m.mixer.update(dt);
  }
}
