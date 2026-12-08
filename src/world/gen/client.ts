/** Main-thread side of the generator worker. */
import type { MeshChunk } from '../../render/mapMesh';
import type { GeneratedMap, ModeId, ThemeId } from './types';
import type { GenTunables } from './config';

export interface GenRequest {
  id: number;
  seed: string;
  mode?: ModeId;
  theme?: ThemeId;
  cfg?: GenTunables;
}

export type GenResponse =
  | { id: number; ok: true; map: GeneratedMap; chunks: MeshChunk[]; genMs: number; meshMs: number }
  | { id: number; ok: false; error: string };

export type GenResult = Extract<GenResponse, { ok: true }>;

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, { resolve: (r: GenResult) => void; reject: (e: Error) => void }>();

/** Generate a map in the worker (one worker, reused). */
export function generateInWorker(seed: string, mode?: ModeId, theme?: ThemeId, cfg?: GenTunables): Promise<GenResult> {
  if (!worker) {
    worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<GenResponse>): void => {
      const p = pending.get(e.data.id);
      if (!p) return;
      pending.delete(e.data.id);
      if (e.data.ok) p.resolve(e.data);
      else p.reject(new Error(e.data.error));
    };
  }
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    const req: GenRequest = { id, seed, mode, theme, cfg };
    worker!.postMessage(req);
  });
}
