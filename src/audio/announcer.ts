/**
 * Announcer v1. Original lines only. Every line is shown as a subtitle; voice comes
 * from the Web Speech API, introduced by a WebAudio radio squelch (speech output cannot
 * be routed through WebAudio, so the "radio filter" is the squelch plus a lower, faster
 * delivery; recorded voice can replace it later without changing the rules below).
 *
 * The rules that choose a callout are pure (`calloutsFor`), so they are unit-tested.
 */
import { CombatEventType, EventFlag, TEAM_NAMES, type CombatEvent } from '../game/combat/types';
import { ObjEvent } from '../game/objectives';
import { WEAPON_INFO } from '../game/combat/config';
import type { AudioEngine } from './audio';

export interface Callout {
  text: string;
  /** 'callout' = hype announcer (big banner); 'foreman' = The Foreman's commentary. */
  voice: 'callout' | 'foreman';
  priority: number;
}

export const MULTI_KILLS: Record<number, string> = { 2: 'DOUBLE TAP', 3: 'HAT TRICK', 4: 'OVERCLOCKED' };
export const STREAKS: Record<number, string> = { 5: 'ON A TEAR', 10: 'UNTOUCHABLE', 15: 'APEX', 20: 'MYTHIC' };

/**
 * Callouts for one frag event, from the point of view of `viewer` (the local player).
 * Frag events carry: a = killer, b = victim, value = killer's multi-kill count inside
 * 3 s, x2 = killer's streak, flags (First, Air, Telefrag, Suicide, Env, Head).
 * Returned highest priority first.
 */
export function calloutsFor(e: CombatEvent, viewer: number): Callout[] {
  if (e.type === CombatEventType.Spectacle) {
    // value = SpectacleId, flags 1 = start, 0 = end.
    if (!(e.flags & 1)) return [{ text: 'The Foreman restores standard conditions.', voice: 'foreman', priority: 0 }];
    return [
      { text: SPECTACLE_CALLS[e.value] ?? 'SPECTACLE', voice: 'callout', priority: 5 },
      { text: FOREMAN_SPECTACLES[e.value] ?? 'The crowd demands more.', voice: 'foreman', priority: 0 },
    ];
  }
  if (e.type === CombatEventType.MatchPhase) {
    // value = phase (1 live, 2 over), a = winner, flags 1 = team match.
    if (e.value === 2) {
      const won = e.flags & 1 ? false : e.a === viewer;
      return [{ text: won ? 'The Foreman declares you champion of this spire.' : 'The Foreman calls time. Contestants, stand down.', voice: 'foreman', priority: 0 }];
    }
    return [];
  }
  if (e.type === CombatEventType.Objective) {
    // Core Heist: b = the core's team; a = who. King of the Spire: a = holder.
    const core = `${TEAM_NAMES[e.b] ?? ''} CORE`;
    switch (e.value) {
      case ObjEvent.Taken:
        return [{ text: e.a === viewer ? 'YOU HAVE THE CORE' : `${core} TAKEN`, voice: 'callout', priority: 4 }];
      case ObjEvent.Dropped:
        return [{ text: `${core} DROPPED`, voice: 'callout', priority: 3 }];
      case ObjEvent.Returned:
        return [{ text: `${core} RETURNED`, voice: 'callout', priority: 3 }];
      case ObjEvent.Captured:
        return [
          { text: `${TEAM_NAMES[e.weapon] ?? ''} TEAM SCORES`, voice: 'callout', priority: 5 },
          { text: e.a === viewer ? 'A clean heist. The Foreman approves.' : 'The core has changed hands. The crowd is on its feet.', voice: 'foreman', priority: 0 },
        ];
      case ObjEvent.HillMoved:
        return [{ text: 'THE HILL HAS MOVED', voice: 'callout', priority: 3 }];
      case ObjEvent.HillHolder:
        return e.a === viewer ? [{ text: 'YOU HOLD THE SPIRE', voice: 'callout', priority: 2 }] : [];
      default:
        return [];
    }
  }
  if (e.type === CombatEventType.Super) {
    // value 0 dropped, 1 picked up (a = holder), 2 launched.
    if (e.value === 0) return [{ text: 'LAST LIGHT', voice: 'callout', priority: 5 }, { text: 'The Foreman has lit the Last Light. Middle of the map.', voice: 'foreman', priority: 0 }];
    if (e.value === 1) return [{ text: e.a === viewer ? 'You carry the Last Light. Make it count.' : 'A contestant holds the Last Light. Find cover.', voice: 'foreman', priority: 0 }];
    if (e.value === 2 && e.a !== viewer) return [{ text: 'INCOMING', voice: 'callout', priority: 4 }];
    return [];
  }
  if (e.type === CombatEventType.Mutator) {
    // value = MutatorId: 7 Mirror Match rotated to e.weapon, 5 the lava started rising.
    if (e.value === 7) return [{ text: `MIRROR: ${WEAPON_INFO[e.weapon]?.name.toUpperCase() ?? ''}`, voice: 'callout', priority: 3 }];
    if (e.value === 5) return [{ text: 'THE FLOOR IS LAVA', voice: 'callout', priority: 4 }, { text: 'The Foreman has opened the furnace. Seek higher ground.', voice: 'foreman', priority: 0 }];
    return [];
  }
  if (e.type === CombatEventType.Remix) {
    // value 0: the warning (x = seconds ahead); 1: the arena changes now.
    if (e.value === 0) return [{ text: `REMIX IN ${Math.round(e.x)}`, voice: 'callout', priority: 3 }, { text: 'The Foreman is rearranging the furniture.', voice: 'foreman', priority: 0 }];
    return [{ text: 'REMIX', voice: 'callout', priority: 3 }];
  }
  if (e.type === CombatEventType.Gauntlet) {
    // value = GauntletEvent; weapon = segment index; flags = wave / boss phase.
    switch (e.value) {
      case 0:
        return e.weapon > 0 ? [{ text: `ROOM ${e.weapon + 1}`, voice: 'callout', priority: 2 }] : [{ text: 'Run the Gauntlet. The clock is already ticking.', voice: 'foreman', priority: 0 }];
      case 1:
        return [{ text: 'ROOM CLEAR', voice: 'callout', priority: 3 }, { text: GAUNTLET_CLEAR[e.weapon % GAUNTLET_CLEAR.length]!, voice: 'foreman', priority: 0 }];
      case 8:
        return e.flags > 1 ? [{ text: `WAVE ${e.flags}`, voice: 'callout', priority: 2 }] : [];
      case 9:
        return [{ text: 'THE CONSTRUCT', voice: 'callout', priority: 4 }, { text: 'Meet my finest work. Do try not to scratch it.', voice: 'foreman', priority: 0 }];
      case 6:
        return [{ text: `PHASE ${e.flags + 1}`, voice: 'callout', priority: 3 }, { text: e.flags >= 2 ? 'Oh, now you have made it angry.' : 'It is adapting. So should you.', voice: 'foreman', priority: 0 }];
      case 7:
        return [{ text: 'GAUNTLET CLEARED', voice: 'callout', priority: 5 }, { text: 'Remarkable. Same time tomorrow?', voice: 'foreman', priority: 0 }];
      case 2:
        return e.b === viewer ? [{ text: 'BEHIND YOU', voice: 'callout', priority: 2 }] : [];
    }
    return [];
  }
  if (e.type === CombatEventType.Mod) {
    return e.a === viewer ? [{ text: `OVERCLOCK: ${OVERCLOCK_CALLS[e.value] ?? ''}`, voice: 'callout', priority: 2 }] : [];
  }
  if (e.type === CombatEventType.Beat) {
    // Drop Cannon blast on the beat (flags 1), during a music drop (flags 2).
    if (e.a !== viewer) return [];
    if (e.flags & 2) return [{ text: 'DROP THE BASS', voice: 'callout', priority: 2 }];
    return [];
  }
  if (e.type !== CombatEventType.Frag) return [];
  const out: Callout[] = [];
  const mine = e.a === viewer && !(e.flags & EventFlag.Suicide);
  if (mine) {
    if (e.flags & EventFlag.Telefrag) out.push({ text: 'WRONG PLACE, WRONG TIME', voice: 'callout', priority: 5 });
    const multi = e.value;
    if (multi >= 5) out.push({ text: 'SUPERNOVA', voice: 'callout', priority: 4 });
    else if (MULTI_KILLS[multi]) out.push({ text: MULTI_KILLS[multi]!, voice: 'callout', priority: 4 });
    const streak = e.x2;
    if (STREAKS[streak]) out.push({ text: STREAKS[streak]!, voice: 'callout', priority: 3 });
    if (e.flags & EventFlag.Air) out.push({ text: 'AIR MAIL', voice: 'callout', priority: 2 });
    // Drop Cannon frag inside the beat window.
    if (e.weapon === 12 && e.flags & EventFlag.Power) out.push({ text: 'ON THE ONE', voice: 'callout', priority: 2 });
  }
  if (e.flags & EventFlag.First) out.push({ text: 'OPENING ACT', voice: 'callout', priority: 1 });
  if (e.b === viewer && e.flags & EventFlag.Suicide && e.flags & EventFlag.Env) {
    out.push({ text: FOREMAN_FALLS[Math.abs(Math.floor(e.x * 7 + e.z * 13)) % FOREMAN_FALLS.length]!, voice: 'foreman', priority: 0 });
  }
  return out.sort((a, b) => b.priority - a.priority);
}

const OVERCLOCK_CALLS = ['RICOCHET', 'SPLIT SHOT', 'VAMPIRIC', 'FREEZE', 'GIANT', 'HOMING', 'CHAIN REACTION', 'RUBBER'];

const FOREMAN_FALLS = [
  'The Foreman notes that the floor was optional.',
  'Gravity remains undefeated.',
  'The Foreman thanks you for testing the lower decks.',
  'A bold route. A short one.',
];

/** Spectacle banners, indexed by SpectacleId. */
export const SPECTACLE_CALLS = ['LOW GRAVITY', 'SUPPLY DROP', 'THE DROP', 'ARENA FLIP'];
const FOREMAN_SPECTACLES = ['The crowd voted. Gravity lost.', 'The Foreman is feeling generous. Check the middle.', 'Hold on to something. Here it comes.', 'Rearranging the arena. Mind the gaps.'];

export const FOREMAN_POWERUPS = ['Fury Core is live.', 'A contestant has gone Phase Cloak.', 'Jet Boots are in play.', 'Overshield secured.'];

/** The Foreman's room-clear quips (Gauntlet Run). */
const GAUNTLET_CLEAR = ['Adequate. Next room.', 'The door is open. Do keep up.', 'My cleaning crew thanks you.', 'Faster, contestant. The audience is ageing.', 'That one cost me money.'];

export class Announcer {
  private queue: Callout[] = [];
  private busyUntil = 0;
  private voices: SpeechSynthesisVoice[] = [];

  constructor(
    private readonly audio: AudioEngine,
    /** Show a subtitle (always, whether or not voice is on). */
    private readonly subtitle: (c: Callout) => void,
  ) {
    if (typeof speechSynthesis !== 'undefined') {
      const load = (): void => {
        this.voices = speechSynthesis.getVoices();
      };
      load();
      speechSynthesis.addEventListener?.('voiceschanged', load);
    }
  }

  onEvent(e: CombatEvent, viewer: number): void {
    const lines = calloutsFor(e, viewer);
    if (!lines.length) return;
    // Say the most important line; a second only if it is a different kind of news.
    this.push(lines[0]!);
    if (lines[1] && lines[1].priority !== lines[0]!.priority && lines[1].priority >= 2) this.push(lines[1]);
  }

  say(text: string, voice: Callout['voice'] = 'foreman'): void {
    this.push({ text, voice, priority: 0 });
  }

  private push(c: Callout): void {
    this.queue.push(c);
    if (this.queue.length > 2) this.queue.splice(0, this.queue.length - 2);
  }

  /** Call every frame with the current time in seconds. */
  update(now: number): void {
    if (!this.queue.length || now < this.busyUntil) return;
    const c = this.queue.shift()!;
    this.subtitle(c);
    this.busyUntil = now + (c.voice === 'callout' ? 1.1 : 2.2);
    const t = this.audio.t;
    this.audio.play('squelch', 0.5 * t.announcer);
    if (!t.voice || typeof speechSynthesis === 'undefined' || t.announcer <= 0) return;
    const u = new SpeechSynthesisUtterance(c.voice === 'callout' ? c.text.toLowerCase() : c.text);
    u.rate = c.voice === 'callout' ? 1.1 : 1;
    u.pitch = c.voice === 'callout' ? 0.75 : 0.45;
    u.volume = Math.min(1, t.announcer * t.master);
    const en = this.voices.find((v) => v.lang.startsWith('en'));
    if (en) u.voice = en;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
}
