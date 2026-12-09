/**
 * Control messages (Phase 7): JSON text frames for everything that is not the 60 Hz
 * input stream or snapshots (those are binary, snapshot.ts). Rare, small and easy to
 * debug in the browser's network panel.
 *
 * Flow:
 *   client hello -> server welcome
 *   client quick | create | join(code) -> server lobby (repeated on every change)
 *   client vote(option), ready(bool)    -> when every player is ready, a countdown;
 *                                          then server start (seed, mode, roster)
 *   client generates the map from the seed (same generator version), then loaded
 *   server sends snapshots; the client streams input
 *   match over -> results -> server lobby again (a new vote)
 */
import type { ModeId } from '../world/gen/types';

export interface VoteOption {
  seed: string;
  mode: ModeId;
}

export interface LobbyPlayer {
  id: number;
  name: string;
  ready: boolean;
  /** Option index voted for, -1 none. */
  vote: number;
  host: boolean;
  /** Round-trip time in ms (server measured). */
  ping: number;
}

export interface LobbyState {
  code: string;
  players: LobbyPlayer[];
  options: VoteOption[];
  /** 'vote' while choosing, 'countdown' once everyone is ready, 'match' while playing. */
  phase: 'vote' | 'countdown' | 'match';
  /** Seconds left in the countdown (phase 'countdown'). */
  countdown: number;
  /** Most players a room takes. */
  max: number;
}

export interface RosterSeat {
  name: string;
  team: number;
  bot: boolean;
}

export interface MatchStart {
  seed: string;
  mode: ModeId;
  /** Generator version the server built the map with (clients must match). */
  gen: number;
  roster: RosterSeat[];
  /** The receiver's seat (server fighter id). */
  you: number;
  tickRate: number;
  snapshotEvery: number;
  /** Server tick the match started at. */
  tick: number;
}

export type ClientMsg =
  | { t: 'hello'; name: string; proto: number }
  | { t: 'quick' }
  | { t: 'create' }
  | { t: 'join'; code: string }
  | { t: 'vote'; option: number }
  | { t: 'ready'; ready: boolean }
  | { t: 'leave' }
  | { t: 'loaded' }
  | { t: 'ping'; c: number };

export type ServerMsg =
  | { t: 'welcome'; id: number; proto: number; gen: number }
  | { t: 'lobby'; lobby: LobbyState }
  | { t: 'start'; start: MatchStart }
  | { t: 'end' }
  | { t: 'left' }
  | { t: 'error'; msg: string }
  | { t: 'pong'; c: number };

/** Room codes: four letters without look-alikes (no I, L, O, 0, 1). */
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ';

export function validName(s: unknown): string {
  const n = typeof s === 'string' ? s.replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 16) : '';
  return n || 'PLAYER';
}
