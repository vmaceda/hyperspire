/**
 * Rendering: Three.js WebGL2 renderer, bloom post-processing, quality tiers and
 * resolution scaling. Reads interpolated simulation state; never writes to it.
 *
 * WebGPU is an upgrade path behind a flag (?renderer=webgpu) and is not wired in
 * Phase 0; see DECISIONS.md.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { QualityTier, RenderTunables } from '../core/config';
import type { ThemeLighting } from './blenderAssets';

export interface CameraPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  /** Extra horizontal FOV in degrees (speed kick). */
  fovKick: number;
}

const QUALITY: Record<QualityTier, { pixelRatio: number; bloom: boolean; bloomScale: number }> = {
  low: { pixelRatio: 1, bloom: false, bloomScale: 0.5 },
  medium: { pixelRatio: 1.5, bloom: true, bloomScale: 0.5 },
  high: { pixelRatio: 2, bloom: true, bloomScale: 1 },
};

export class Renderer {
  readonly gl: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(70, 1, 0.05, 2000);
  private readonly composer: EffectComposer;
  private readonly bloom: UnrealBloomPass;
  private width = 1;
  private height = 1;
  private appliedKey = '';
  private readonly euler = new THREE.Euler(0, 0, 0, 'YXZ');
  private hemi: THREE.HemisphereLight | null = null;
  private sun: THREE.DirectionalLight | null = null;
  contextLost = false;
  onContextLost?: () => void;
  onContextRestored?: () => void;

  /** Draw calls and triangles of the last frame (captured before the composer resets them). */
  readonly stats = { calls: 0, triangles: 0, geometries: 0, textures: 0, pixelRatio: 1, width: 0, height: 0 };

  constructor(
    private readonly container: HTMLElement,
    private readonly t: RenderTunables,
  ) {
    this.gl = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false });
    this.gl.toneMapping = THREE.ACESFilmicToneMapping;
    this.gl.toneMappingExposure = 1.0;
    this.gl.outputColorSpace = THREE.SRGBColorSpace;
    this.gl.info.autoReset = false;
    this.gl.domElement.className = 'game-canvas';
    container.appendChild(this.gl.domElement);

    this.composer = new EffectComposer(this.gl);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), t.bloomStrength, 0.4, 0.85);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.gl.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
      this.onContextLost?.();
    });
    this.gl.domElement.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      this.appliedKey = '';
      this.resize();
      this.onContextRestored?.();
    });

    this.resize();
  }

  get canvas(): HTMLCanvasElement {
    return this.gl.domElement;
  }

  /** Re-read size, quality and render scale. Cheap to call every frame. */
  resize(): void {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    const q = QUALITY[this.t.quality];
    const pr = Math.min(window.devicePixelRatio || 1, q.pixelRatio, this.t.maxPixelRatio) * this.t.renderScale;
    const key = `${w}x${h}@${pr}|${this.t.quality}`;
    if (key === this.appliedKey) return;
    this.appliedKey = key;
    this.width = w;
    this.height = h;
    this.gl.setPixelRatio(pr);
    this.gl.setSize(w, h, true);
    this.composer.setPixelRatio(pr);
    this.composer.setSize(w, h);
    this.bloom.resolution.set(w * pr * q.bloomScale, h * pr * q.bloomScale);
    this.camera.aspect = w / h;
    this.stats.pixelRatio = pr;
    this.stats.width = Math.round(w * pr);
    this.stats.height = Math.round(h * pr);
  }

  render(pose: CameraPose): void {
    if (this.contextLost) return;
    this.resize();
    // Our FOV setting is horizontal (shooter convention); three.js wants vertical.
    const hfov = ((this.t.fov + pose.fovKick) * Math.PI) / 180;
    const vfov = 2 * Math.atan(Math.tan(hfov / 2) / this.camera.aspect);
    const vfovDeg = (vfov * 180) / Math.PI;
    if (Math.abs(this.camera.fov - vfovDeg) > 1e-4) {
      this.camera.fov = vfovDeg;
      this.camera.updateProjectionMatrix();
    }
    this.camera.position.set(pose.x, pose.y, pose.z);
    this.euler.set(pose.pitch, pose.yaw, 0);
    this.camera.quaternion.setFromEuler(this.euler);

    this.gl.info.reset();
    const useBloom = this.t.bloom && QUALITY[this.t.quality].bloom;
    if (useBloom) {
      this.bloom.strength = this.t.bloomStrength;
      this.composer.render();
    } else {
      this.gl.render(this.scene, this.camera);
    }
    const info = this.gl.info;
    this.stats.calls = info.render.calls;
    this.stats.triangles = info.render.triangles;
    this.stats.geometries = info.memory.geometries;
    this.stats.textures = info.memory.textures;
  }

  private readonly px = new Uint8Array(4);
  /**
   * Block until the GPU has finished the frame (a 1-pixel read-back). Only the
   * first-run benchmark uses this, to time real render cost instead of vsync waits.
   */
  sync(): void {
    const ctx = this.gl.getContext();
    ctx.readPixels(0, 0, 1, 1, ctx.RGBA, ctx.UNSIGNED_BYTE, this.px);
  }

  /** Sky colour, fog and lights shared by every map. */
  setupEnvironment(): void {
    this.scene.background = new THREE.Color(0x05060c);
    this.scene.fog = new THREE.FogExp2(0x070914, 0.008);
    this.hemi = new THREE.HemisphereLight(0x8fb4ff, 0x1a1024, 0.9);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.4);
    this.sun.position.set(30, 60, 20);
    this.scene.add(this.sun);
  }

  /** Apply calibrated theme lighting & bloom preset exported from Blender. */
  applyLighting(p: ThemeLighting): void {
    this.scene.background = new THREE.Color(p.sky);
    this.scene.fog = new THREE.FogExp2(p.fog, p.fogDensity);
    if (this.hemi) {
      this.hemi.color.setHex(p.hemiSky);
      this.hemi.groundColor.setHex(p.hemiGround);
      this.hemi.intensity = p.hemiInt;
    }
    if (this.sun) {
      this.sun.color.setHex(p.sunColor);
      this.sun.intensity = p.sunInt;
    }
    this.bloom.threshold = p.bloomThreshold;
    this.gl.toneMappingExposure = p.exposure;
  }

  /**
   * Release offscreen post-processing render targets when backgrounded
   * (Android TRIM_MEMORY_UI_HIDDEN / Play Console memory limits).
   * The next render() call calls resize() to reallocate at full resolution.
   */
  releaseBackgroundMemory(): void {
    this.appliedKey = '';
    this.composer.setPixelRatio(1);
    this.composer.setSize(1, 1);
    this.bloom.resolution.set(1, 1);
  }

  /** Remove and dispose everything in the scene (used when the seed changes). */
  clearScene(): void {
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    this.scene.clear();
  }

  get size(): { width: number; height: number } {
    return { width: this.width, height: this.height };
  }
}
