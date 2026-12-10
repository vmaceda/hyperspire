/**
 * Seed screen (M): type or pick a seed, choose mode and theme, copy a shareable link.
 * Starting a map navigates to its URL (?seed=&mode=&theme=), so every map is a link.
 */
import { dailySeed, normalizeSeed, randomSeed } from '../core/seed';
import { MODES, type ModeId, type ThemeId } from '../world/gen/types';

const RECENT_KEY = 'hyperspire.recentSeeds';
const THEMES: (ThemeId | '')[] = ['', 'neon-foundry', 'orbital-cathedral', 'glacier-relay', 'storm-spire', 'flooded-server-farm', 'candy-reactor'];

export interface MapChoice {
  seed: string;
  mode: ModeId;
  theme?: ThemeId;
}

export function mapUrl(c: MapChoice): string {
  const p = new URLSearchParams(location.search);
  p.delete('map');
  p.set('seed', c.seed);
  p.set('mode', c.mode);
  if (c.theme) p.set('theme', c.theme);
  else p.delete('theme');
  return `${location.pathname}?${p.toString()}`;
}

/** Where recent seeds live: the profile once it has loaded (main swaps these in). */
export const seedStore = {
  recent: (): string[] => legacyRecent(),
  remember: (seed: string): void => legacyRemember(seed),
};

export function recentSeeds(): string[] {
  return seedStore.recent();
}

export function rememberSeed(seed: string): void {
  seedStore.remember(seed);
}

function legacyRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string').slice(0, 8) : [];
  } catch {
    return [];
  }
}

function legacyRemember(seed: string): void {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([seed, ...recentSeeds().filter((s) => s !== seed)].slice(0, 8)));
  } catch {
    // Storage may be unavailable (private mode); recent seeds are a convenience.
  }
}

export class SeedScreen {
  readonly el: HTMLDivElement;
  private readonly input: HTMLInputElement;
  private readonly mode: HTMLSelectElement;
  private readonly theme: HTMLSelectElement;
  private readonly recent: HTMLDivElement;
  private readonly status: HTMLDivElement;

  constructor(
    parent: HTMLElement,
    private readonly current: () => MapChoice,
    private readonly go: (c: MapChoice) => void,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'seed-screen';
    this.el.innerHTML = `
      <div class="seed-card" role="dialog" aria-label="Choose a seed">
        <h2>SEED</h2>
        <input class="seed-input" type="text" spellcheck="false" autocomplete="off" aria-label="Seed" />
        <div class="seed-row">
          <button data-a="random">Random</button>
          <button data-a="daily">Daily</button>
          <button data-a="copy">Copy link</button>
        </div>
        <div class="seed-row">
          <label>Mode <select class="seed-mode">${MODES.map((m) => `<option value="${m}">${m.toUpperCase()}</option>`).join('')}</select></label>
          <label>Theme <select class="seed-theme">${THEMES.map((t) => `<option value="${t}">${t ? t.replace('-', ' ').toUpperCase() : 'FROM SEED'}</option>`).join('')}</select></label>
        </div>
        <div class="seed-recent"></div>
        <div class="seed-row">
          <button data-a="go" class="primary">Generate</button>
          <button data-a="close">Close (Esc)</button>
        </div>
        <div class="seed-status"></div>
      </div>`;
    parent.appendChild(this.el);
    const q = <T extends HTMLElement>(s: string): T => this.el.querySelector(s) as T;
    this.input = q('.seed-input');
    this.mode = q('.seed-mode');
    this.theme = q('.seed-theme');
    this.recent = q('.seed-recent');
    this.status = q('.seed-status');
    this.el.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).dataset.a;
      if (a === 'random') this.input.value = randomSeed();
      else if (a === 'daily') this.input.value = dailySeed();
      else if (a === 'copy') void this.copy();
      else if (a === 'go') this.submit();
      else if (a === 'close') this.toggle(false);
      else if (a === 'recent') this.input.value = (e.target as HTMLElement).textContent ?? '';
    });
    this.input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') this.submit();
      if (e.key === 'Escape') this.toggle(false);
    });
    this.el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.toggle(false);
    });
  }

  get open(): boolean {
    return this.el.classList.contains('open');
  }

  toggle(on = !this.open): void {
    this.el.classList.toggle('open', on);
    if (!on) return;
    if (document.pointerLockElement) document.exitPointerLock();
    const cur = this.current();
    this.input.value = cur.seed;
    this.mode.value = cur.mode;
    this.theme.value = cur.theme ?? '';
    this.recent.replaceChildren(
      ...recentSeeds().map((s) => {
        const b = document.createElement('button');
        b.dataset.a = 'recent';
        b.textContent = s;
        return b;
      }),
    );
    this.status.textContent = '';
    this.input.focus();
    this.input.select();
  }

  private choice(): MapChoice {
    const seed = normalizeSeed(this.input.value) || randomSeed();
    return { seed, mode: this.mode.value as ModeId, theme: (this.theme.value || undefined) as ThemeId | undefined };
  }

  private submit(): void {
    this.go(this.choice());
  }

  private async copy(): Promise<void> {
    const url = new URL(mapUrl(this.choice()), location.href).toString();
    try {
      await navigator.clipboard.writeText(url);
      this.status.textContent = 'Link copied.';
    } catch {
      this.status.textContent = url;
    }
  }
}
