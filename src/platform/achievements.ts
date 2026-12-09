/**
 * Achievements: platform-agnostic definitions and unlock bookkeeping. The profile keeps
 * the local record (unlock time per id); a platform adapter (Steam through Electron)
 * mirrors unlocks to the store's own achievement system. API names match the Steamworks
 * app's achievement ids, so the Steam partner site needs exactly these.
 */

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'FIRST_FRAG', name: 'Opening Act', desc: 'Score your first frag.' },
  { id: 'FIRST_WIN', name: 'Crowd Favourite', desc: 'Win an arena match.' },
  { id: 'STREAK_5', name: 'Encore', desc: 'Score 5 frags without dying.' },
  { id: 'STREAK_10', name: 'Standing Ovation', desc: 'Score 10 frags without dying.' },
  { id: 'HEADSHOTS_25', name: 'Critic', desc: 'Land 25 headshots.' },
  { id: 'LAST_LIGHT', name: 'Lights Out', desc: 'Frag with the Last Light.' },
  { id: 'ON_BEAT', name: 'In the Pocket', desc: 'Frag with an on-beat Drop Cannon shot.' },
  { id: 'PARRY', name: 'Return to Sender', desc: 'Parry a projectile with the Gauntlet.' },
  { id: 'SPECTACLE', name: 'Showstopper', desc: 'Trigger a spectacle in a match.' },
  { id: 'GAUNTLET_CLEAR', name: 'Through the Gauntlet', desc: 'Finish a Gauntlet Run without skipping a room.' },
  { id: 'GAUNTLET_PAR', name: 'Under Par', desc: 'Finish a Gauntlet Run under par.' },
  { id: 'DAILY_TOP', name: 'Top of the Bill', desc: 'Take first place on a Daily Seed board.' },
  { id: 'SEEDS_10', name: 'Tourist', desc: 'Play 10 different seeds.' },
  { id: 'MUTATED', name: 'Off-Script', desc: 'Finish a match with three mutators on.' },
];

export const ACHIEVEMENT_IDS = new Set(ACHIEVEMENTS.map((a) => a.id));

/** Something that mirrors unlocks to a platform (Steam). Optional. */
export interface AchievementSink {
  unlock(id: string): void;
}

export class Achievements {
  /** Unlocks made this session, in order (the toast reads these). */
  readonly fresh: AchievementDef[] = [];
  sink: AchievementSink | null = null;

  constructor(
    private readonly record: Record<string, number>,
    private readonly onChange: () => void = () => undefined,
  ) {}

  has(id: string): boolean {
    return id in this.record;
  }

  /** Unlock once. Returns true the first time. Unknown ids are ignored. */
  unlock(id: string, now = Date.now()): boolean {
    if (!ACHIEVEMENT_IDS.has(id) || this.has(id)) return false;
    this.record[id] = now;
    this.fresh.push(ACHIEVEMENTS.find((a) => a.id === id)!);
    this.sink?.unlock(id);
    this.onChange();
    return true;
  }

  /** Re-send everything unlocked so far (a platform that connected late, or offline play). */
  syncTo(sink: AchievementSink): void {
    this.sink = sink;
    for (const id of Object.keys(this.record)) sink.unlock(id);
  }

  get count(): number {
    return Object.keys(this.record).length;
  }
}
