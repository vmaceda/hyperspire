/**
 * The local profile: everything the player keeps between sessions, in one record.
 * Settings, bindings, touch layout, lifetime stats, recent and favourite seeds, the
 * local Daily Seed boards, achievements and the first-run benchmark.
 *
 * Stored in IndexedDB (see storage.ts) under one key and saved a moment after each
 * change. The same record travels as a profile code (export/import) and, on Steam, as
 * the Steam Cloud save file.
 *
 * Profile code format: `HSP1.<payload>.<check>`, where payload is base64url of the
 * deflate-raw compressed JSON prefixed "z" (or of the plain JSON prefixed "j", where
 * CompressionStream is missing) and check is the FNV-1a 32-bit hash of the JSON in hex.
 */
import { sanitizeSettings, defaultSettings, type Settings } from '../core/settings';
import { defaultBindings, type Bindings } from '../input/bindings';
import { isAction, sanitizeTouchLayout, type TouchButtonSpec } from '../input/touchLayout';
import { ACHIEVEMENT_IDS } from './achievements';
import type { QualityTier } from '../core/config';
import type { KV } from './storage';
import type { StorageLike } from '../game/gauntlet/leaderboard';

export interface Stats {
  matches: number;
  wins: number;
  frags: number;
  deaths: number;
  shots: number;
  hits: number;
  headshots: number;
  bestStreak: number;
  gauntletRuns: number;
  gauntletClears: number;
  /** Seconds in live matches. */
  playSeconds: number;
  /** Distinct seeds played (capped list, for the Tourist achievement). */
  seedsPlayed: string[];
}

export interface Benchmark {
  tier: QualityTier;
  /** Median frame time at the high tier, ms. */
  ms: number;
  at: number;
}

export interface Profile {
  v: 1;
  name: string;
  created: number;
  updated: number;
  settings: Settings;
  bindings: Bindings | null;
  touchLayout: TouchButtonSpec[] | null;
  stats: Stats;
  recentSeeds: string[];
  favouriteSeeds: string[];
  /** Leaderboard storage (key -> JSON), the Gauntlet's StorageLike lives here. */
  boards: Record<string, string>;
  /** Achievement id -> unlock time (ms since epoch). */
  achievements: Record<string, number>;
  benchmark: Benchmark | null;
}

export function emptyStats(): Stats {
  return { matches: 0, wins: 0, frags: 0, deaths: 0, shots: 0, hits: 0, headshots: 0, bestStreak: 0, gauntletRuns: 0, gauntletClears: 0, playSeconds: 0, seedsPlayed: [] };
}

export function newProfile(now = Date.now()): Profile {
  return {
    v: 1,
    name: 'CONTESTANT',
    created: now,
    updated: now,
    settings: defaultSettings(),
    bindings: null,
    touchLayout: null,
    stats: emptyStats(),
    recentSeeds: [],
    favouriteSeeds: [],
    boards: {},
    achievements: {},
    benchmark: null,
  };
}

const isStr = (v: unknown): v is string => typeof v === 'string';
const num = (v: unknown, fb = 0): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fb);
const strList = (v: unknown, max: number): string[] => (Array.isArray(v) ? v.filter(isStr).map((s) => s.slice(0, 64)).slice(0, max) : []);

function sanitizeBindings(raw: unknown): Bindings | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<Bindings>;
  const d = defaultBindings();
  const table = <K extends string | number>(o: unknown, keyOk: (k: string) => boolean): Record<K, Bindings['keys'][string]> => {
    const out = {} as Record<K, Bindings['keys'][string]>;
    if (!o || typeof o !== 'object') return out;
    for (const [k, v] of Object.entries(o)) if (keyOk(k) && isAction(v)) (out as Record<string, unknown>)[k] = v;
    return out;
  };
  const keys = table<string>(r.keys, (k) => /^[A-Za-z0-9]{1,24}$/.test(k));
  const mouseButtons = table<number>(r.mouseButtons, (k) => /^[0-7]$/.test(k));
  const padButtons = table<number>(r.padButtons, (k) => /^([0-9]|[12][0-9]|3[01])$/.test(k));
  const mk = r.moveKeys as Bindings['moveKeys'] | undefined;
  const dir = (k: keyof Bindings['moveKeys']): string[] => {
    const l = strList(mk?.[k], 4).filter((c) => /^[A-Za-z0-9]{1,24}$/.test(c));
    return l.length ? l : d.moveKeys[k];
  };
  return { keys, mouseButtons, padButtons, moveKeys: { forward: dir('forward'), back: dir('back'), left: dir('left'), right: dir('right') } };
}

/** Accept anything; return a valid profile (unknown fields dropped, bad ones reset). */
export function sanitizeProfile(raw: unknown, now = Date.now()): Profile {
  const p = newProfile(now);
  if (!raw || typeof raw !== 'object') return p;
  const r = raw as Partial<Profile>;
  if (isStr(r.name)) p.name = r.name.replace(/[^\w\- .]/g, '').slice(0, 16).toUpperCase() || p.name;
  p.created = num(r.created, now);
  p.updated = num(r.updated, now);
  p.settings = sanitizeSettings(r.settings);
  p.bindings = sanitizeBindings(r.bindings);
  p.touchLayout = r.touchLayout ? sanitizeTouchLayout(r.touchLayout) : null;
  const s = (r.stats ?? {}) as Partial<Stats>;
  const st = p.stats;
  for (const k of Object.keys(st) as (keyof Stats)[]) if (k !== 'seedsPlayed') (st[k] as number) = num(s[k]);
  st.seedsPlayed = strList(s.seedsPlayed, 200);
  p.recentSeeds = strList(r.recentSeeds, 8);
  p.favouriteSeeds = strList(r.favouriteSeeds, 32);
  if (r.boards && typeof r.boards === 'object')
    for (const [k, v] of Object.entries(r.boards).slice(0, 400)) if (isStr(v) && v.length < 20_000) p.boards[k.slice(0, 96)] = v;
  if (r.achievements && typeof r.achievements === 'object')
    for (const [k, v] of Object.entries(r.achievements)) if (ACHIEVEMENT_IDS.has(k)) p.achievements[k] = num(v, now);
  const b = r.benchmark;
  if (b && (b.tier === 'low' || b.tier === 'medium' || b.tier === 'high')) p.benchmark = { tier: b.tier, ms: num(b.ms), at: num(b.at) };
  return p;
}

// ---- Profile code ------------------------------------------------------------------

/** FNV-1a 32-bit, as 8 hex digits. */
export function fnv1a(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function toB64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64Url(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream as unknown as TransformStream<Uint8Array, Uint8Array>));
  return new Uint8Array(await out.arrayBuffer());
}

export async function exportProfileCode(p: Profile): Promise<string> {
  const json = JSON.stringify(p);
  const raw = new TextEncoder().encode(json);
  let payload: string;
  if (typeof CompressionStream !== 'undefined') payload = 'z' + toB64Url(await pipe(raw, new CompressionStream('deflate-raw')));
  else payload = 'j' + toB64Url(raw);
  return `HSP1.${payload}.${fnv1a(json)}`;
}

/** Decode and validate a profile code. Throws an Error with a player-facing message. */
export async function importProfileCode(code: string, now = Date.now()): Promise<Profile> {
  const parts = code.trim().replace(/\s+/g, '').split('.');
  if (parts.length !== 3 || parts[0] !== 'HSP1') throw new Error('That is not a HYPERSPIRE profile code.');
  const [, payload, check] = parts as [string, string, string];
  let json: string;
  try {
    const kind = payload[0];
    const body = fromB64Url(payload.slice(1));
    if (kind !== 'z' && kind !== 'j') throw new Error('bad kind');
    const bytes = kind === 'j' ? body : await pipe(body, new DecompressionStream('deflate-raw'));
    json = new TextDecoder().decode(bytes);
  } catch {
    throw new Error('The code is damaged (could not decode it).');
  }
  if (fnv1a(json) !== check) throw new Error('The code is damaged (checksum mismatch). Copy all of it.');
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error('The code is damaged (bad data).');
  }
  return sanitizeProfile(data, now);
}

// ---- Store -------------------------------------------------------------------------

const KEY = 'profile';
const LEGACY_RECENT = 'hyperspire.recentSeeds';
const LEGACY_BOARD = 'hyperspire.gauntlet.';

/**
 * Owns the live profile: loads it, saves it shortly after each `touch()`, and hands out
 * a StorageLike view of the boards for the Gauntlet leaderboard.
 */
export class ProfileStore {
  private timer: ReturnType<typeof setTimeout> | null = null;
  /** Called after each save with the saved record (the Steam Cloud mirror listens). */
  onSaved: ((p: Profile) => void) | null = null;
  /** True when no profile was stored yet (first run on this device). */
  isNew = false;

  private constructor(
    private readonly kv: KV,
    public profile: Profile,
  ) {}

  static async load(kv: KV, legacy: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null): Promise<ProfileStore> {
    let raw: unknown;
    try {
      raw = await kv.get(KEY);
    } catch {
      raw = undefined;
    }
    const store = new ProfileStore(kv, sanitizeProfile(raw));
    store.isNew = raw === undefined;
    if (raw === undefined && legacy) store.migrate(legacy);
    return store;
  }

  get backend(): KV['kind'] {
    return this.kv.kind;
  }

  /** Phase 2-5 kept recent seeds and boards in localStorage: bring them over once. */
  private migrate(ls: Storage): void {
    try {
      const recent = JSON.parse(ls.getItem(LEGACY_RECENT) ?? '[]') as unknown;
      this.profile.recentSeeds = strList(recent, 8);
      for (let i = 0; i < ls.length; i++) {
        const k = ls.key(i);
        if (k?.startsWith(LEGACY_BOARD)) this.profile.boards[k] = ls.getItem(k) ?? '[]';
      }
    } catch {
      /* nothing to migrate */
    }
    this.touch();
  }

  /** Mark the profile changed; it is written 400 ms after the last change. */
  touch(): void {
    this.profile.updated = Date.now();
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), 400);
  }

  async flush(): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    try {
      await this.kv.set(KEY, this.profile);
      this.onSaved?.(this.profile);
    } catch {
      /* storage full or blocked: keep playing with the in-memory profile */
    }
  }

  /** Replace the whole profile (import, cloud restore). */
  async replace(p: Profile): Promise<void> {
    this.profile = p;
    await this.flush();
  }

  /** Leaderboard storage backed by the profile. */
  boardStorage(): StorageLike {
    return {
      getItem: (k) => this.profile.boards[k] ?? null,
      setItem: (k, v) => {
        this.profile.boards[k] = v;
        this.touch();
      },
    };
  }

  rememberSeed(seed: string): void {
    const p = this.profile;
    p.recentSeeds = [seed, ...p.recentSeeds.filter((s) => s !== seed)].slice(0, 8);
    if (!p.stats.seedsPlayed.includes(seed)) p.stats.seedsPlayed = [...p.stats.seedsPlayed, seed].slice(-200);
    this.touch();
  }

  toggleFavourite(seed: string): boolean {
    const p = this.profile;
    const on = !p.favouriteSeeds.includes(seed);
    p.favouriteSeeds = on ? [seed, ...p.favouriteSeeds].slice(0, 32) : p.favouriteSeeds.filter((s) => s !== seed);
    this.touch();
    return on;
  }
}
