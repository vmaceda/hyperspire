/**
 * Loads and caches Blender-generated .glb models, animations, and theme lighting
 * presets from public/assets/. Falls back gracefully to null if offline or in Node
 * tests so procedural geometry/synth always keep the game playable.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export interface LoadedAsset {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
}

export interface ClonedAsset {
  scene: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  clips: Map<string, THREE.AnimationClip>;
}

export interface ThemeLighting {
  sky: number;
  fog: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiInt: number;
  sunColor: number;
  sunInt: number;
  bloomStrength: number;
  bloomThreshold: number;
  exposure: number;
}

const loader = typeof window !== 'undefined' ? new GLTFLoader() : null;
const modelCache = new Map<string, Promise<LoadedAsset | null>>();
let lightingCache: Promise<Record<string, ThemeLighting> | null> | null = null;

/** Load a .glb from ./assets/models/<name>.glb (cached). Returns null on failure. */
export function loadModel(name: string): Promise<LoadedAsset | null> {
  if (!loader || typeof fetch === 'undefined') return Promise.resolve(null);
  let p = modelCache.get(name);
  if (!p) {
    p = loader
      .loadAsync(`./assets/models/${name}.glb`)
      .then((gltf) => ({ scene: gltf.scene, animations: gltf.animations ?? [] }))
      .catch(() => null);
    modelCache.set(name, p);
  }
  return p;
}

/** Clone a loaded Blender .glb with independent bones/materials and an AnimationMixer. */
export function cloneAsset(asset: LoadedAsset): ClonedAsset {
  const scene = SkeletonUtils.clone(asset.scene);
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.frustumCulled = false;
      if (Array.isArray(m.material)) m.material = m.material.map((x) => x.clone());
      else if (m.material) m.material = m.material.clone();
    }
  });
  const mixer = new THREE.AnimationMixer(scene);
  const clips = new Map<string, THREE.AnimationClip>();
  for (const c of asset.animations) clips.set(c.name, c);
  return { scene, mixer, clips };
}

/** Load theme lighting presets from ./assets/lighting.json (cached). */
export function loadLighting(): Promise<Record<string, ThemeLighting> | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return Promise.resolve(null);
  if (!lightingCache) {
    lightingCache = fetch('./assets/lighting.json')
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, ThemeLighting>>) : null))
      .catch(() => null);
  }
  return lightingCache;
}
