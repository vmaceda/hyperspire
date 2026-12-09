/**
 * Gauntlet Run HUD: room progress, run clock against par, the style meter with its
 * score multiplier, score, the Construct's health bar, and the end screen with the
 * local Daily Seed leaderboard. DOM writes only happen when a shown string changes.
 */
import type { GauntletRun } from '../game/gauntlet/run';
import type { RunRecord } from '../game/gauntlet/leaderboard';
import { ENEMIES, EnemyKind } from '../game/gauntlet/enemies';

const clock = (s: number): string => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

export class GauntletHud {
  readonly root: HTMLDivElement;
  private readonly el: Record<string, HTMLElement> = {};
  private readonly last: Record<string, string> = {};

  constructor(parent: HTMLElement) {
    const root = document.createElement('div');
    root.className = 'gh';
    root.innerHTML = `
      <div class="gh-top"><div class="gh-room"></div><div class="gh-clock"></div><div class="gh-score"></div></div>
      <div class="gh-style"><div class="bar"><div></div></div><span></span></div>
      <div class="gh-boss"><span>THE FOREMAN'S CONSTRUCT</span><div class="bar"><div></div></div></div>
      <div class="gh-end"></div>`;
    parent.appendChild(root);
    this.root = root;
    for (const k of ['room', 'clock', 'score', 'style', 'boss', 'end']) this.el[k] = root.querySelector(`.gh-${k}`) as HTMLElement;
    this.setVisible(false);
  }

  setVisible(on: boolean): void {
    this.root.style.display = on ? '' : 'none';
    if (!on) this.el.end!.classList.remove('show');
  }

  private set(key: string, value: string, apply: () => void): void {
    if (this.last[key] === value) return;
    this.last[key] = value;
    apply();
  }

  update(run: GauntletRun): void {
    const seg = run.segments[run.current]!;
    const room = `ROOM ${run.current + 1}/${run.segmentCount} · ${seg.space.type.toUpperCase()}${seg.started && !seg.cleared && seg.waves ? ` · WAVE ${Math.max(1, seg.wave)}/${seg.waves}` : ''}`;
    this.set('room', room, () => (this.el.room!.textContent = room));
    // Split: ahead (green) or behind (red) of the par pace for this room.
    const pace = run.parAt(run.current + 1);
    const behind = run.time > pace;
    const ck = `${clock(run.time)} / PAR ${clock(run.par)}|${behind}`;
    this.set('clock', ck, () => {
      this.el.clock!.textContent = `${clock(run.time)} / PAR ${clock(run.par)}`;
      this.el.clock!.classList.toggle('behind', behind);
    });
    const sc = String(run.score);
    this.set('score', sc, () => (this.el.score!.textContent = sc));
    const st = `${Math.round(run.style)}|${run.multiplier.toFixed(1)}`;
    this.set('style', st, () => {
      (this.el.style!.querySelector('.bar div') as HTMLElement).style.width = `${run.style}%`;
      this.el.style!.querySelector('span')!.textContent = `STYLE ×${run.multiplier.toFixed(1)}`;
      this.el.style!.classList.toggle('hot', run.style >= 75);
    });
    const b = run.boss;
    const bk = b && b.alive ? String(Math.ceil((b.s.health / ENEMIES[EnemyKind.Construct].health) * 100)) : '';
    this.set('boss', bk, () => {
      this.el.boss!.style.display = bk ? '' : 'none';
      if (bk) (this.el.boss!.querySelector('.bar div') as HTMLElement).style.width = `${bk}%`;
    });
  }

  /** The end screen: this run's result and the seed's board (`place` 1-based, 0 = off the board, -1 = not recorded). */
  showEnd(r: RunRecord, board: RunRecord[], place: number, win: boolean): void {
    const rows = board
      .map((e, i) => `<tr class="${i + 1 === place ? 'me' : ''}"><td>${i + 1}</td><td>${e.score}</td><td>${clock(e.time)}</td><td>${e.kills}</td><td>${e.deaths}</td><td>${new Date(e.at).toLocaleDateString()}</td></tr>`)
      .join('');
    const under = r.time <= r.par;
    this.el.end!.innerHTML = `<h1>${win ? 'GAUNTLET CLEARED' : 'RUN OVER'}</h1>
      <h2>${r.seed} · ${r.score} pts · ${clock(r.time)} ${under ? '<b class="ok">UNDER PAR</b>' : `<b class="bad">+${clock(r.time - r.par)}</b>`}</h2>
      <h3>${place < 0 ? 'Practice run (room skip used): not recorded' : place ? `#${place} on this seed's local board` : 'Off the board this time'}</h3>
      <table><tr><th>#</th><th>Score</th><th>Time</th><th>Kills</th><th>Deaths</th><th>Date</th></tr>${rows}</table>
      <div class="hint">FIRE / ENTER: RUN AGAIN · G: NEW SEED</div>`;
    this.el.end!.classList.add('show');
  }

  hideEnd(): void {
    this.el.end!.classList.remove('show');
  }
}
