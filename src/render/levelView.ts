/**
 * Renders a LevelDef: the merged solid geometry in one draw call with a procedural
 * graybox shader (world-space grid, colour by surface kind), plus traversal markers:
 * jump pads with first-use arc previews, boost rings, harpoon anchors, teleporters,
 * signs, the harpoon rope and the Blink Disc. No external textures.
 */
import * as THREE from 'three';
import { PAD_RADIUS, TELEPORTER_HEIGHT, TELEPORTER_RADIUS, type LevelDef } from '../world/level';
import { sampleArc, solveLaunch, type Launch } from '../game/movement/traversal';
import type { PlayerState } from '../game/movement/player';
import type { ThemePalette } from '../world/gen/themes';
import type { MeshChunk } from './mapMesh';
import { cloneAsset, loadModel } from './blenderAssets';

const WHITE = 0xffffff;

export class LevelView {
  readonly root = new THREE.Group();
  private readonly pads: THREE.Mesh[] = [];
  private readonly arcs: THREE.Line[] = [];
  private readonly anchors: THREE.Mesh[] = [];
  private readonly rings: THREE.Mesh[] = [];
  private readonly rope: THREE.Line;
  private readonly ropePos: THREE.BufferAttribute;
  private readonly disc: THREE.Mesh;
  private readonly anchorMat: THREE.MeshStandardMaterial;
  private readonly anchorHotMat: THREE.MeshStandardMaterial;

  readonly material: THREE.ShaderMaterial;
  /** Level chunks with their rest height and intro delay (arena assembly intro). */
  private readonly chunkMeshes: { m: THREE.Mesh; delay: number }[] = [];

  constructor(
    level: LevelDef,
    chunks: MeshChunk[],
    gravity: number,
    palette: ThemePalette,
  ) {
    // Solid geometry: one mesh per 32 m chunk, frustum-culled by its bounding sphere.
    this.material = grayboxMaterial(palette);
    for (const c of chunks) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(c.position, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(c.normal, 3));
      g.setAttribute('kind', new THREE.BufferAttribute(c.kind, 1));
      g.setAttribute('ao', new THREE.BufferAttribute(c.ao, 1));
      g.setIndex(new THREE.BufferAttribute(c.index, 1));
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, this.material);
      this.root.add(mesh);
      this.chunkMeshes.push({ m: mesh, delay: 0 });
    }
    // Intro order: chunks nearest the middle of the arena assemble first.
    let cx = 0;
    let cz = 0;
    for (const c of this.chunkMeshes) {
      cx += c.m.geometry.boundingSphere!.center.x / this.chunkMeshes.length;
      cz += c.m.geometry.boundingSphere!.center.z / this.chunkMeshes.length;
    }
    let far = 1;
    for (const c of this.chunkMeshes) {
      const s = c.m.geometry.boundingSphere!.center;
      c.delay = Math.hypot(s.x - cx, s.z - cz);
      far = Math.max(far, c.delay);
    }
    for (const c of this.chunkMeshes) c.delay /= far;
    const CYAN = palette.line;
    void loadModel('arena_jumppad').then((asset) => {
      if (!asset) return;
      for (const m of this.pads) {
        const c = cloneAsset(asset);
        c.scene.position.y = -0.06;
        m.add(c.scene);
      }
    });
    void loadModel('arena_boostring').then((asset) => {
      if (!asset) return;
      for (const m of this.rings) {
        const c = cloneAsset(asset);
        m.add(c.scene);
      }
    });
    void loadModel('arena_anchor').then((asset) => {
      if (!asset) return;
      for (const m of this.anchors) {
        const c = cloneAsset(asset);
        m.add(c.scene);
      }
    });

    const padMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: CYAN, emissiveIntensity: 1.8 });
    const padGeo = new THREE.CylinderGeometry(PAD_RADIUS, PAD_RADIUS * 1.08, 0.12, 24);
    const arcMat = new THREE.LineDashedMaterial({ color: CYAN, dashSize: 0.5, gapSize: 0.35, transparent: true, opacity: 0.8 });
    const launch: Launch = { vx: 0, vy: 0, vz: 0, time: 0 };
    for (const pad of level.pads) {
      const m = new THREE.Mesh(padGeo, padMat);
      m.position.set(pad.pos[0], pad.pos[1] + 0.06, pad.pos[2]);
      this.root.add(m);
      this.pads.push(m);
      solveLaunch(pad.pos[0], pad.pos[1], pad.pos[2], pad.target, pad.apex, gravity, launch);
      const pts = sampleArc(pad.pos[0], pad.pos[1] + 0.9, pad.pos[2], launch, gravity, 48);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      const line = new THREE.Line(g, arcMat);
      line.computeLineDistances();
      line.visible = false;
      this.root.add(line);
      this.arcs.push(line);
    }

    const ringMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x9ff8ff, emissiveIntensity: 2.4 });
    for (const ring of level.rings) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(ring.radius, 0.12, 10, 40), ringMat);
      m.position.set(...ring.pos);
      // Torus axis is +Z by default; rotate it onto the ring axis.
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...ring.axis).normalize());
      this.root.add(m);
      this.rings.push(m);
    }

    this.anchorMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: CYAN, emissiveIntensity: 2 });
    this.anchorHotMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: WHITE, emissiveIntensity: 3 });
    const anchorGeo = new THREE.OctahedronGeometry(0.45);
    for (const a of level.anchors) {
      const m = new THREE.Mesh(anchorGeo, this.anchorMat);
      m.position.set(...a.pos);
      this.root.add(m);
      this.anchors.push(m);
    }

    const tpMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xb07cff, emissiveIntensity: 2 });
    const tpGlow = new THREE.MeshBasicMaterial({ color: 0xb07cff, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
    for (const tp of level.teleporters) {
      const base = new THREE.Mesh(new THREE.TorusGeometry(TELEPORTER_RADIUS, 0.1, 8, 32), tpMat);
      base.rotation.x = Math.PI / 2;
      base.position.set(tp.pos[0], tp.pos[1] + 0.05, tp.pos[2]);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(TELEPORTER_RADIUS, TELEPORTER_RADIUS, TELEPORTER_HEIGHT, 24, 1, true), tpGlow);
      col.position.set(tp.pos[0], tp.pos[1] + TELEPORTER_HEIGHT / 2, tp.pos[2]);
      const exit = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.06, 8, 24), tpMat);
      exit.rotation.x = Math.PI / 2;
      exit.position.set(tp.exit[0], tp.exit[1] + 0.05, tp.exit[2]);
      this.root.add(base, col, exit);
    }

    for (const sign of level.signs) this.root.add(makeSign(sign.text, sign.pos, sign.yaw));

    // Harpoon rope.
    const rg = new THREE.BufferGeometry();
    this.ropePos = new THREE.BufferAttribute(new Float32Array(6), 3);
    rg.setAttribute('position', this.ropePos);
    this.rope = new THREE.Line(rg, new THREE.LineBasicMaterial({ color: 0xfff27a }));
    this.rope.frustumCulled = false;
    this.rope.visible = false;
    this.root.add(this.rope);

    // Blink Disc.
    this.disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x7df9ff, emissiveIntensity: 3 }),
    );
    this.disc.visible = false;
    this.root.add(this.disc);
  }

  /**
   * Arena assembly intro, k from 0 to 1 over its 3 s. Each chunk rises from 60 m below
   * and settles with an ease-out-back overshoot; the centre lands first, the rim last
   * (start = 0.55 * delay, then 0.45 of the intro to land). k = 1 puts all at rest.
   */
  intro(k: number): void {
    for (const c of this.chunkMeshes) {
      const p = Math.min(1, Math.max(0, (k - c.delay * 0.55) / 0.45));
      // easeOutBack: 1 + (s+1)(p-1)^3 + s(p-1)^2, s = 1.4 (a small overshoot).
      const q = p - 1;
      const e = p >= 1 ? 1 : 1 + 2.4 * q * q * q + 1.4 * q * q;
      c.m.position.y = -(1 - e) * 60;
      c.m.visible = p > 0;
    }
  }

  /**
   * Beat pulse for the shader and the jump pads: phase is the position inside the
   * current beat (0..1); the pulse decays as exp(-5 phase), a sharp hit then a fall.
   */
  setBeat(phase: number): void {
    const p = Math.exp(-5 * phase);
    this.material.uniforms.uBeat!.value = p;
    this.beatPulse = p;
  }
  private beatPulse = 0;

  /** Per-frame update from the (interpolated) player state. */
  update(p: PlayerState, eye: THREE.Vector3, time: number, harpoonTarget: number): void {
    this.material.uniforms.uTime!.value = time;
    const pulse = 1.2 + this.beatPulse * 1.4;
    for (let i = 0; i < this.pads.length; i++) {
      const mat = this.pads[i]!.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = pulse;
      // Arc preview: shown near a pad until it has been used once.
      this.arcs[i]!.visible = (p.nearPads & (1 << i)) !== 0 && (p.usedPads & (1 << i)) === 0;
    }
    for (let i = 0; i < this.anchors.length; i++) {
      const m = this.anchors[i]!;
      const hot = i === harpoonTarget && !p.harpoon;
      m.material = hot ? this.anchorHotMat : this.anchorMat;
      m.scale.setScalar(hot ? 1.5 : 1);
      m.rotation.y = time * 1.5;
    }
    for (const r of this.rings) r.rotateOnAxis(AXIS_Z, 0.01);

    this.rope.visible = p.harpoon;
    if (p.harpoon) {
      const a = this.ropePos.array as Float32Array;
      a[0] = eye.x;
      a[1] = eye.y - 0.35;
      a[2] = eye.z;
      a[3] = p.hax;
      a[4] = p.hay;
      a[5] = p.haz;
      this.ropePos.needsUpdate = true;
    }

    this.disc.visible = p.blink !== 0;
    if (p.blink !== 0) {
      this.disc.position.set(p.bx, p.by, p.bz);
      this.disc.rotation.y = time * 8;
    }
  }

  dispose(): void {
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
    });
  }
}

const AXIS_Z = new THREE.Vector3(0, 0, 1);

function grayboxMaterial(palette: ThemePalette): THREE.ShaderMaterial {
  const colors = palette.kinds.map((c) => new THREE.Color(c));
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uColors: { value: colors },
        uLine: { value: new THREE.Color(palette.line) },
        uTime: { value: 0 },
        uBeat: { value: 0 },
        uLight: { value: new THREE.Vector3(0.4, 0.85, 0.3).normalize() },
      },
    ]),
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      attribute float kind;
      attribute float ao;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vKind;
      varying float vAo;
      void main() {
        vAo = ao;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        vKind = kind;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      uniform vec3 uColors[11];
      uniform vec3 uLine;
      uniform vec3 uLight;
      uniform float uTime;
      uniform float uBeat;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vKind;
      varying float vAo;
      float grid(vec2 p, float cell, float width) {
        vec2 q = p / cell;
        vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
        return 1.0 - min(min(g.x, g.y) / width, 1.0);
      }
      void main() {
        vec3 n = normalize(vNormal);
        vec3 an = abs(n);
        // Triplanar: grid in the plane facing the dominant normal axis.
        vec2 uv = an.y > an.x && an.y > an.z ? vWorld.xz : (an.x > an.z ? vWorld.zy : vWorld.xy);
        int k = int(vKind + 0.5);
        vec3 base = uColors[0];
        for (int i = 0; i < 11; i++) if (i == k) base = uColors[i];
        float diff = 0.45 + 0.55 * max(dot(n, uLight), 0.0);
        float sky = 0.15 * (n.y * 0.5 + 0.5);
        // Baked vertex AO, eased so corners read without crushing to black.
        float ao = mix(1.0, vAo * vAo, 0.85);
        vec3 col = base * (diff + sky) * ao;
        float minor = grid(uv, 1.0, 1.0) * 0.12;
        float major = grid(uv, 4.0, 1.4) * 0.5;
        bool glow = k == 6 || k == 10;
        // Major grid lines and guide trims pulse with the soundtrack's beat (uBeat 1 -> 0).
        col += uLine * max(minor, major * (1.0 + 0.6 * uBeat)) * (glow ? 0.0 : 1.0) * ao;
        if (k == 6) col = uLine * (2.0 + 1.0 * uBeat); // guide trims glow in the line colour
        if (k == 10) col = base * 2.0;            // accent trims glow in their own colour
        if (k == 7) {                             // molten hazard: slow pulsing glow
          float w = 0.5 + 0.5 * sin(uTime * 2.0 + vWorld.x * 0.7 + vWorld.z * 0.5);
          col = base * (1.4 + 0.8 * w);
        }
        if (k == 8 && n.y > 0.5) col += vec3(0.08, 0.12, 0.16) * (0.6 + 0.4 * sin(vWorld.x * 0.9 + vWorld.z * 0.6)); // ice sheen
        if (k == 9 && n.y > 0.5) {                // conveyor stripes
          float s = step(0.5, fract((vWorld.x + vWorld.z) * 0.5 - uTime * 0.75));
          col += uLine * 0.18 * s * ao;
        }
        gl_FragColor = vec4(col, 1.0);
        #include <fog_fragment>
      }`,
  });
}

function makeSign(text: string, pos: [number, number, number], yaw: number): THREE.Mesh {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  const font = 'bold 56px system-ui, sans-serif';
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 48;
  c.width = w;
  c.height = 88;
  ctx.font = font;
  ctx.fillStyle = 'rgba(5,6,12,0.75)';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#22e6ff';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, c.width - 4, c.height - 4);
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 24, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const h = 0.9;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry((h * c.width) / c.height, h),
    // Tinted below 1.0 so white text stays under the bloom threshold and reads cleanly.
    new THREE.MeshBasicMaterial({ map: tex, color: 0xa4acb8, transparent: true, side: THREE.DoubleSide, fog: true }),
  );
  m.position.set(...pos);
  m.rotation.y = yaw;
  return m;
}
