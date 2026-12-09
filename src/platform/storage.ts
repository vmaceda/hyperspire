/**
 * Key-value persistence. IndexedDB first (settings, stats, seeds, boards, achievements
 * all live in one profile record), then localStorage, then memory (private browsing,
 * blocked storage, tests). Every backend has the same async interface, so nothing above
 * this file cares which one it got.
 */

export interface KV {
  readonly kind: 'indexeddb' | 'localstorage' | 'memory';
  get<T>(key: string): Promise<T | undefined>;
  set(key: string, value: unknown): Promise<void>;
  del(key: string): Promise<void>;
}

export class MemoryKV implements KV {
  readonly kind = 'memory' as const;
  private readonly m = new Map<string, string>();
  async get<T>(key: string): Promise<T | undefined> {
    const v = this.m.get(key);
    return v === undefined ? undefined : (JSON.parse(v) as T);
  }
  async set(key: string, value: unknown): Promise<void> {
    this.m.set(key, JSON.stringify(value));
  }
  async del(key: string): Promise<void> {
    this.m.delete(key);
  }
}

const LS_PREFIX = 'hyperspire.kv.';

export class LocalStorageKV implements KV {
  readonly kind = 'localstorage' as const;
  constructor(private readonly ls: Storage) {}
  async get<T>(key: string): Promise<T | undefined> {
    const v = this.ls.getItem(LS_PREFIX + key);
    return v === null ? undefined : (JSON.parse(v) as T);
  }
  async set(key: string, value: unknown): Promise<void> {
    this.ls.setItem(LS_PREFIX + key, JSON.stringify(value));
  }
  async del(key: string): Promise<void> {
    this.ls.removeItem(LS_PREFIX + key);
  }
}

const DB_NAME = 'hyperspire';
const STORE = 'kv';

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export class IndexedDbKV implements KV {
  readonly kind = 'indexeddb' as const;
  private constructor(private readonly db: IDBDatabase) {}

  static async open(factory: IDBFactory = indexedDB): Promise<IndexedDbKV> {
    const r = factory.open(DB_NAME, 1);
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE);
    };
    return new IndexedDbKV(await req(r));
  }

  private tx(mode: IDBTransactionMode): IDBObjectStore {
    return this.db.transaction(STORE, mode).objectStore(STORE);
  }
  async get<T>(key: string): Promise<T | undefined> {
    return (await req(this.tx('readonly').get(key))) as T | undefined;
  }
  async set(key: string, value: unknown): Promise<void> {
    // Structured clone keeps plain data as-is; strip anything non-cloneable first.
    await req(this.tx('readwrite').put(JSON.parse(JSON.stringify(value)) as unknown, key));
  }
  async del(key: string): Promise<void> {
    await req(this.tx('readwrite').delete(key));
  }
}

/** The best store this browser allows. Never throws. */
export async function openKV(): Promise<KV> {
  try {
    if (typeof indexedDB !== 'undefined') {
      // Some browsers (old Firefox private mode) hang open(); give up after 1.5 s.
      return await Promise.race([
        IndexedDbKV.open(),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error('indexedDB timeout')), 1500)),
      ]);
    }
  } catch {
    /* fall through */
  }
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LS_PREFIX + 'probe', '1');
      localStorage.removeItem(LS_PREFIX + 'probe');
      return new LocalStorageKV(localStorage);
    }
  } catch {
    /* fall through */
  }
  return new MemoryKV();
}
