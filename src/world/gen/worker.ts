/**
 * Generator Web Worker: runs the whole pipeline (generation, validation, render mesh)
 * off the main thread and transfers the typed-array buffers back.
 */
import { generateMap } from './generate';
import { buildChunks, chunkBuffers } from '../../render/mapMesh';
import type { GenRequest, GenResponse } from './client';

self.onmessage = (e: MessageEvent<GenRequest>): void => {
  const { id, seed, mode, theme, cfg } = e.data;
  try {
    const t0 = performance.now();
    const map = generateMap(seed, { mode, theme, cfg });
    const genMs = performance.now() - t0;
    const t1 = performance.now();
    const chunks = buildChunks(map.level);
    const meshMs = performance.now() - t1;
    const res: GenResponse = { id, ok: true, map, chunks, genMs, meshMs };
    const transfer = chunkBuffers(chunks);
    (self as unknown as Worker).postMessage(res, transfer);
  } catch (err) {
    const res: GenResponse = { id, ok: false, error: err instanceof Error ? err.message : String(err) };
    (self as unknown as Worker).postMessage(res);
  }
};
