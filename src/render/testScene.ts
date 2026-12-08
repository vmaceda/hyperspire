/**
 * Phase 0 test scene: a seeded graybox arena in the "broadcast neon brutalism" style.
 * Everything is procedural (no textures). Geometry is instanced so the whole scene is
 * a handful of draw calls. The real generator replaces this in Phase 2.
 */
import * as THREE from 'three';
import { RngRoot } from '../core/rng';

export interface TestSceneInfo {
  towers: number;
  platforms: number;
}

const ARENA = 80; // half-size in metres

export function buildTestScene(scene: THREE.Scene, seed: string): TestSceneInfo {
  const rng = new RngRoot(seed, 0).stream('testscene');

  scene.background = new THREE.Color(0x05060c);
  scene.fog = new THREE.FogExp2(0x070914, 0.012);

  scene.add(new THREE.HemisphereLight(0x8fb4ff, 0x1a1024, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(30, 60, 20);
  scene.add(sun);

  // Floor: procedural emissive grid shader.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ARENA * 2, ARENA * 2), gridMaterial());
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const panel = new THREE.MeshStandardMaterial({ color: 0x2a2f3d, roughness: 0.85, metalness: 0.15 });
  const trimCyan = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x22e6ff, emissiveIntensity: 2.2 });
  const trimMagenta = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff2bd6, emissiveIntensity: 2.2 });
  const box = new THREE.BoxGeometry(1, 1, 1);

  // Towers: three to six storeys of 4 m, placed on a 4 m grid away from the centre.
  const towerCount = rng.int(10, 16);
  const towers = new THREE.InstancedMesh(box, panel, towerCount);
  const rings = new THREE.InstancedMesh(box, trimCyan, towerCount * 6);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  let ringIndex = 0;
  for (let i = 0; i < towerCount; i++) {
    const storeys = rng.int(3, 6);
    const w = rng.pick([6, 8, 10]);
    const d = rng.pick([6, 8, 10]);
    const h = storeys * 4;
    let x = 0;
    let z = 0;
    do {
      x = rng.int(-17, 17) * 4;
      z = rng.int(-17, 17) * 4;
    } while (Math.hypot(x, z) < 18);
    p.set(x, h / 2, z);
    s.set(w, h, d);
    towers.setMatrixAt(i, m.compose(p, q, s));
    for (let k = 1; k <= storeys; k++) {
      p.set(x, k * 4 - 0.1, z);
      s.set(w + 0.3, 0.2, d + 0.3);
      rings.setMatrixAt(ringIndex++, m.compose(p, q, s));
    }
  }
  rings.count = ringIndex;
  scene.add(towers, rings);

  // Floating platforms with magenta hazard edges underneath.
  const platformCount = rng.int(8, 14);
  const plats = new THREE.InstancedMesh(box, panel, platformCount);
  const platTrim = new THREE.InstancedMesh(box, trimMagenta, platformCount);
  for (let i = 0; i < platformCount; i++) {
    const x = rng.range(-50, 50);
    const z = rng.range(-50, 50);
    const y = rng.range(5, 18);
    const w = rng.range(4, 9);
    const d = rng.range(4, 9);
    p.set(x, y, z);
    s.set(w, 0.6, d);
    plats.setMatrixAt(i, m.compose(p, q, s));
    p.set(x, y - 0.35, z);
    s.set(w * 0.9, 0.1, d * 0.9);
    platTrim.setMatrixAt(i, m.compose(p, q, s));
  }
  scene.add(plats, platTrim);

  // Landmark: the central spire, visible from everywhere (orientation aid).
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 4, 48, 6, 1), panel);
  spire.position.set(0, 24, 0);
  scene.add(spire);
  const spireGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 52, 6, 1),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xfff27a, emissiveIntensity: 3 }),
  );
  spireGlow.position.set(0, 26, 0);
  scene.add(spireGlow);

  // Perimeter walls so the space reads as an arena.
  const walls = new THREE.InstancedMesh(box, panel, 4);
  const wallTrim = new THREE.InstancedMesh(box, trimCyan, 4);
  const sides: [number, number, number, number][] = [
    [0, -ARENA, ARENA * 2, 1],
    [0, ARENA, ARENA * 2, 1],
    [-ARENA, 0, 1, ARENA * 2],
    [ARENA, 0, 1, ARENA * 2],
  ];
  sides.forEach(([x, z, w, d], i) => {
    p.set(x, 6, z);
    s.set(w, 12, d);
    walls.setMatrixAt(i, m.compose(p, q, s));
    p.set(x, 3, z);
    s.set(w + 0.2, 0.25, d + 0.2);
    wallTrim.setMatrixAt(i, m.compose(p, q, s));
  });
  scene.add(walls, wallTrim);

  return { towers: towerCount, platforms: platformCount };
}

function gridMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      { uLine: { value: new THREE.Color(0x1fd4ff) }, uBase: { value: new THREE.Color(0x0b0e18) } },
    ]),
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      varying vec2 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xz;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      uniform vec3 uLine;
      uniform vec3 uBase;
      varying vec2 vWorld;
      float gridLine(vec2 p, float cell, float width) {
        vec2 g = abs(fract(p / cell - 0.5) - 0.5) / fwidth(p / cell);
        return 1.0 - min(min(g.x, g.y) / width, 1.0);
      }
      void main() {
        float minor = gridLine(vWorld, 4.0, 1.0) * 0.35;
        float major = gridLine(vWorld, 16.0, 1.5);
        vec3 col = uBase + uLine * max(minor, major) * 1.6;
        gl_FragColor = vec4(col, 1.0);
        #include <fog_fragment>
      }`,
  });
}
