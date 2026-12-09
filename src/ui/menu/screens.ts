/**
 * HYPERSPIRE's screens: main menu (Quick Play first), custom match, pause, settings
 * (controls, bindings, video, accessibility, crosshair, audio, touch), profile (stats,
 * achievements, profile code) and credits. Built from rows (see menu.ts); everything
 * game-side goes through `MenuContext`.
 */
import { ACTION_NAMES, Action, type DeviceKind } from '../../input/actions';
import { defaultBindings, PadButton, rebindKey, rebindMouse, rebindMove, rebindPad, type Bindings } from '../../input/bindings';
import { glyphFor, keyLabel } from '../../input/glyphs';
import { CROSSHAIR_SETTINGS, SETTINGS, defaultSettings, type SettingSection } from '../../core/settings';
import { ACHIEVEMENTS } from '../../platform/achievements';
import { exportProfileCode, importProfileCode, type ProfileStore } from '../../platform/profile';
import { dailySeed, normalizeSeed, randomSeed } from '../../core/seed';
import { MODES, MODE_NAMES, type ModeId, type ThemeId } from '../../world/gen/types';
import { drawCrosshair } from '../crosshair';
import type { MenuSystem, Row, Screen } from './menu';

export interface MatchSetup {
  seed: string;
  mode: ModeId;
  theme?: ThemeId;
  bots: number;
  tier: number;
}

export interface MenuContext {
  profile: ProfileStore;
  device: () => DeviceKind;
  touchCapable: boolean;
  /** Platform label for the Video tab ("Xbox, Edge browser" ...). */
  platformLabel: string;
  getBindings: () => Bindings;
  bindingsChanged: () => void;
  settingChanged: (key: string) => void;
  quickPlay: () => void;
  start: (m: MatchSetup) => void;
  /** The match currently loaded (for Custom Match defaults and Share). */
  current: () => MatchSetup;
  resume: () => void;
  restart: () => void;
  quitToMenu: () => void;
  share: () => Promise<string>;
  editTouchLayout: () => void;
  rerunBenchmark: () => void;
  /** Current quality, resolution scale and frame rate, for the Video tab. */
  videoStatus: () => string;
  install: { available: () => boolean; prompt: () => void; hint: () => string | null };
  fullscreen: { available: () => boolean; toggle: () => void };
  storageKind: () => string;
  /** Desktop (Steam) build only: quit the app. */
  quit?: () => void;
  /** Open the Play Online screen. */
  playOnline: () => void;
  /** In an online match (no restart; quitting leaves the room). */
  online: () => boolean;
}

const THEMES: (ThemeId | '')[] = ['', 'neon-foundry', 'orbital-cathedral', 'glacier-relay', 'storm-spire', 'flooded-server-farm', 'candy-reactor'];
const themeName = (t: string): string => (t ? t.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'From seed');

/** Actions offered for rebinding (Pause stays on Esc / Menu so a menu is always reachable). */
const BINDABLE: Action[] = [Action.Fire, Action.AltFire, Action.Jump, Action.Crouch, Action.Dodge, Action.Blink, Action.Melee, Action.NextWeapon, Action.PrevWeapon, Action.WeaponWheel, Action.Scores];
const RESERVED_PAD = new Set<number>([PadButton.Menu, PadButton.Guide]);
const RESERVED_KEYS = new Set(['Escape', 'F1', 'F3', 'Backquote']);

const cycle = <T,>(list: readonly T[], cur: T, dir: number): T => list[(((list.indexOf(cur) + dir) % list.length) + list.length) % list.length]!;

export class GameMenus {
  private readonly captureEl: HTMLDivElement;
  private custom: MatchSetup;
  private profileMsg = '';
  private profileCode = '';
  private importText = '';

  constructor(
    private readonly m: MenuSystem,
    private readonly ctx: MenuContext,
  ) {
    this.captureEl = document.createElement('div');
    this.captureEl.className = 'menu-capture';
    document.body.appendChild(this.captureEl);
    this.custom = { ...ctx.current() };
  }

  // ---- Main --------------------------------------------------------------------------

  main(): Screen {
    const c = this.ctx;
    return {
      id: 'main',
      title: 'HYPERSPIRE',
      className: 'main',
      closable: false,
      rows: () => {
        const rows: Row[] = [
          { kind: 'button', id: 'quick', label: 'QUICK PLAY', sub: 'New arena · Frenzy · bots', primary: true, action: () => c.quickPlay() },
          { kind: 'button', id: 'online', label: 'Play online', sub: 'Lobbies · seed vote · up to 8 players', action: () => c.playOnline() },
          { kind: 'button', id: 'daily', label: 'Daily Gauntlet', sub: dailySeed(), action: () => c.start({ seed: dailySeed(), mode: 'gauntlet', bots: -1, tier: 4 }) },
          { kind: 'button', id: 'custom', label: 'Custom match', sub: 'Mode, seed, theme, bots', action: () => this.m.push(this.play()) },
          { kind: 'button', id: 'settings', label: 'Settings', action: () => this.m.push(this.settings()) },
          { kind: 'button', id: 'profile', label: 'Profile', sub: `${c.profile.profile.name} · ${Object.keys(c.profile.profile.achievements).length}/${ACHIEVEMENTS.length}`, action: () => this.m.push(this.profile()) },
        ];
        if (c.install.available()) rows.push({ kind: 'button', id: 'install', label: 'Install app', sub: 'Play offline, full screen', action: () => c.install.prompt() });
        else if (c.install.hint()) rows.push({ kind: 'text', html: c.install.hint()! });
        if (c.fullscreen.available()) rows.push({ kind: 'button', id: 'fullscreen', label: 'Full screen', action: () => c.fullscreen.toggle() });
        rows.push({ kind: 'button', id: 'credits', label: 'Credits', action: () => this.m.push(this.credits()) });
        if (c.quit) rows.push({ kind: 'button', id: 'quit-app', label: 'Quit', action: c.quit });
        return rows;
      },
    };
  }

  play(): Screen {
    const c = this.ctx;
    this.custom = { ...c.current() };
    const s = this.custom;
    return {
      id: 'play',
      title: 'Custom match',
      rows: () => {
        const p = c.profile.profile;
        const rows: Row[] = [
          { kind: 'value', id: 'mode', label: 'Mode', value: () => MODE_NAMES[s.mode], adjust: (d) => (s.mode = cycle(MODES, s.mode, d)) },
          { kind: 'value', id: 'theme', label: 'Theme', value: () => themeName(s.theme ?? ''), adjust: (d) => (s.theme = cycle(THEMES, s.theme ?? '', d) || undefined) },
          { kind: 'value', id: 'bots', label: 'Bots', value: () => (s.mode === 'gauntlet' ? '—' : s.bots < 0 ? 'Auto (arena size)' : String(s.bots)), adjust: (d) => (s.bots = Math.max(-1, Math.min(11, s.bots + d))) },
          { kind: 'value', id: 'tier', label: 'Bot skill', value: () => `${s.tier} / 8`, adjust: (d) => (s.tier = Math.max(1, Math.min(8, s.tier + d))) },
          { kind: 'input', id: 'seed', label: 'Seed', value: s.seed, placeholder: 'WORD-WORD-WORD-00', onChange: (v) => (s.seed = v), onEnter: () => this.startCustom() },
          { kind: 'button', label: 'New random seed', action: () => ((s.seed = randomSeed()), this.m.refresh()) },
          { kind: 'button', label: "Today's Daily Seed", sub: dailySeed(), action: () => ((s.seed = dailySeed()), this.m.refresh()) },
        ];
        const fav = p.favouriteSeeds.filter((x) => x !== s.seed).slice(0, 6);
        const recent = p.recentSeeds.filter((x) => x !== s.seed && !fav.includes(x)).slice(0, 6);
        if (fav.length) rows.push({ kind: 'header', label: 'Favourites' }, ...fav.map((x): Row => ({ kind: 'button', label: x, action: () => ((s.seed = x), this.m.refresh()) })));
        if (recent.length) rows.push({ kind: 'header', label: 'Recent' }, ...recent.map((x): Row => ({ kind: 'button', label: x, action: () => ((s.seed = x), this.m.refresh()) })));
        rows.push({ kind: 'button', id: 'start', label: 'START', primary: true, action: () => this.startCustom() });
        return rows;
      },
    };
  }

  private startCustom(): void {
    const s = this.custom;
    this.ctx.start({ ...s, seed: normalizeSeed(s.seed) || randomSeed() });
  }

  // ---- Pause -------------------------------------------------------------------------

  pause(): Screen {
    const c = this.ctx;
    return {
      id: 'pause',
      title: 'Paused',
      onShow: () => (this.profileMsg = ''),
      rows: () => {
        const seed = c.current().seed;
        const fav = c.profile.profile.favouriteSeeds.includes(seed);
        const rows: Row[] = [
          { kind: 'button', id: 'resume', label: 'Resume', primary: true, action: () => c.resume() },
          ...(c.online() ? [] : [{ kind: 'button', id: 'restart', label: 'Restart match', action: () => c.restart() } as Row]),
          { kind: 'button', id: 'settings', label: 'Settings', action: () => this.m.push(this.settings()) },
          {
            kind: 'button',
            id: 'share',
            label: 'Share this seed',
            sub: this.profileMsg || seed,
            action: () =>
              void c.share().then((msg) => {
                this.profileMsg = msg;
                this.m.refresh();
              }),
          },
          { kind: 'button', id: 'fav', label: fav ? 'Unfavourite seed' : 'Favourite seed', action: () => (c.profile.toggleFavourite(seed), this.m.refresh()) },
          { kind: 'button', id: 'quit', label: c.online() ? 'Leave match' : 'Quit to main menu', action: () => c.quitToMenu() },
        ];
        return rows;
      },
    };
  }

  // ---- Settings ----------------------------------------------------------------------

  settings(): Screen {
    const c = this.ctx;
    const section = (sec: SettingSection): Row[] => SETTINGS.filter((d) => d.section === sec && this.showFor(d.only)).map((def): Row => ({ kind: 'setting', def }));
    const tabs = [
      { label: 'Controls', rows: () => section('controls') },
      { label: 'Bindings', rows: () => this.bindingRows() },
      {
        label: 'Video',
        rows: (): Row[] => [
          ...section('video'),
          { kind: 'value', label: 'Now', value: () => c.videoStatus() },
          { kind: 'text', html: `Platform: <b>${c.platformLabel}</b>` },
          { kind: 'button', label: 'Run benchmark again', sub: 'Picks the Auto quality tier', action: () => c.rerunBenchmark() },
        ],
      },
      { label: 'Accessibility', rows: () => section('accessibility') },
      { label: 'Crosshair', rows: () => CROSSHAIR_SETTINGS.map((def): Row => ({ kind: 'setting', def })) },
      { label: 'Audio', rows: () => section('audio') },
    ];
    if (c.touchCapable) tabs.push({ label: 'Touch', rows: () => [{ kind: 'button', id: 'edit-touch', label: 'Edit touch layout', sub: 'Drag, resize, opacity', action: () => c.editTouchLayout() }, ...SETTINGS.filter((d) => d.only === 'touch').map((def): Row => ({ kind: 'setting', def }))] });
    tabs.push({
      label: 'Reset',
      rows: () => [
        { kind: 'text', html: 'Put every setting back to its default. Bindings, touch layout, stats and achievements are kept.' },
        {
          kind: 'button',
          id: 'reset-settings',
          label: 'Reset all settings',
          action: () => {
            c.profile.profile.settings = defaultSettings();
            c.settingChanged('*');
            this.m.refresh();
          },
        },
      ],
    });
    let preview: HTMLDivElement | null = null;
    return {
      id: 'settings',
      title: 'Settings',
      tabs,
      aside: (tab) => {
        // Live preview beside the Crosshair tab.
        if (tabs[tab]?.label !== 'Crosshair') return null;
        preview ??= document.createElement('div');
        preview.className = 'xh-preview';
        preview.innerHTML = '<div class="ch-cross"></div>';
        this.drawPreview(preview);
        return preview;
      },
    };
  }

  private drawPreview(p: HTMLElement): void {
    const s = this.ctx.profile.profile.settings.crosshair;
    const el = p.querySelector('.ch-cross') as HTMLElement;
    if (s.style === 'weapon') el.innerHTML = '<div style="position:absolute;left:-60px;top:-8px;width:120px;text-align:center;color:#9aa4b8;font-size:12px">Per-weapon reticles</div>';
    else drawCrosshair(el, s);
  }

  /** Redraw the live crosshair preview (after a crosshair setting changed). */
  refreshPreview(): void {
    const p = document.querySelector('.menu .xh-preview') as HTMLElement | null;
    if (p) this.drawPreview(p);
  }

  private showFor(only: 'touch' | 'pad' | 'kbm' | undefined): boolean {
    if (only === 'touch') return this.ctx.touchCapable;
    return true;
  }

  // ---- Bindings ----------------------------------------------------------------------

  private bindingRows(): Row[] {
    const c = this.ctx;
    const b = c.getBindings();
    const rows: Row[] = [{ kind: 'header', label: 'Keyboard and mouse' }];
    for (const dir of ['forward', 'back', 'left', 'right'] as const) {
      rows.push({ kind: 'value', label: `Move ${dir}`, value: () => c.getBindings().moveKeys[dir].filter((k) => !k.startsWith('Gamepad')).map(keyLabel).join(' / ') || '—', action: () => this.captureKey(`Move ${dir}`, (code) => rebindMove(c.getBindings(), dir, code), false) });
    }
    for (const a of BINDABLE) {
      rows.push({ kind: 'value', label: ACTION_NAMES[a], value: () => glyphFor(a, 'kbm', c.getBindings()), action: () => this.captureKey(ACTION_NAMES[a], (code) => rebindKey(c.getBindings(), a, code), true, (btn) => rebindMouse(c.getBindings(), a, btn)) });
    }
    rows.push({ kind: 'header', label: 'Controller' });
    for (const a of BINDABLE) rows.push({ kind: 'value', label: ACTION_NAMES[a], value: () => glyphFor(a, 'gamepad', c.getBindings()), action: () => this.capturePad(ACTION_NAMES[a], (btn) => rebindPad(c.getBindings(), a, btn)) });
    rows.push({
      kind: 'button',
      id: 'reset-bindings',
      label: 'Reset bindings',
      action: () => {
        const d = defaultBindings();
        Object.assign(b, d);
        c.bindingsChanged();
        this.m.refresh();
      },
    });
    rows.push({ kind: 'text', html: 'Esc / Menu always opens the pause menu and cannot be rebound.' });
    return rows;
  }

  private endCapture(): void {
    this.m.capture = null;
    this.captureEl.classList.remove('open');
    clearTimeout(this.captureTimer);
    this.ctx.bindingsChanged();
    this.m.refreshValues();
  }
  private captureTimer: ReturnType<typeof setTimeout> | undefined;

  private beginCapture(text: string): void {
    this.captureEl.innerHTML = `${text}<small>Esc to cancel · cancels by itself in 6 s</small>`;
    this.captureEl.classList.add('open');
    clearTimeout(this.captureTimer);
    this.captureTimer = setTimeout(() => this.endCapture(), 6000);
  }

  private captureKey(label: string, setKey: (code: string) => void, allowMouse: boolean, setMouse?: (btn: number) => void): void {
    this.beginCapture(`Press a key${allowMouse ? ' or mouse button' : ''} for <b>&nbsp;${label}</b>`);
    // Skip the click / Enter that opened the capture.
    const armedAt = performance.now() + 150;
    this.m.capture = (e, _pad, mouse) => {
      if (performance.now() < armedAt) return e !== null;
      if (e) {
        if (e.type !== 'keydown') return false;
        if (e.code !== 'Escape' && !RESERVED_KEYS.has(e.code) && e.code) setKey(e.code);
        this.endCapture();
        return true;
      }
      if (mouse >= 0 && allowMouse && setMouse) {
        setMouse(mouse);
        this.endCapture();
        return true;
      }
      return false;
    };
  }

  private capturePad(label: string, set: (btn: number) => void): void {
    this.beginCapture(`Press a controller button for <b>&nbsp;${label}</b>`);
    const armedAt = performance.now() + 150;
    this.m.capture = (e, pad) => {
      if (e) {
        if (e.code === 'Escape') this.endCapture();
        return true;
      }
      if (pad < 0 || performance.now() < armedAt || RESERVED_PAD.has(pad)) return false;
      set(pad);
      this.endCapture();
      return true;
    };
  }

  // ---- Profile -----------------------------------------------------------------------

  profile(): Screen {
    const c = this.ctx;
    return {
      id: 'profile',
      title: 'Profile',
      onShow: () => {
        this.profileMsg = '';
        this.profileCode = '';
      },
      tabs: [
        {
          label: 'Stats',
          rows: () => {
            const p = c.profile.profile;
            const s = p.stats;
            const acc = s.shots ? Math.round((s.hits / s.shots) * 100) : 0;
            const kd = s.deaths ? (s.frags / s.deaths).toFixed(2) : String(s.frags);
            const hrs = (s.playSeconds / 3600).toFixed(1);
            return [
              { kind: 'input', id: 'name', label: 'Name', value: p.name, onChange: (v) => ((p.name = v.replace(/[^\w\- .]/g, '').slice(0, 16).toUpperCase() || 'CONTESTANT'), c.profile.touch()) },
              { kind: 'text', html: `<b>${s.matches}</b> matches · <b>${s.wins}</b> wins · <b>${s.frags}</b> frags · <b>${s.deaths}</b> deaths (K/D ${kd})` },
              { kind: 'text', html: `Accuracy <b>${acc}%</b> · headshots <b>${s.headshots}</b> · best streak <b>${s.bestStreak}</b>` },
              { kind: 'text', html: `Gauntlet: <b>${s.gauntletClears}</b> cleared of <b>${s.gauntletRuns}</b> · <b>${s.seedsPlayed.length}</b> seeds played · <b>${hrs}</b> h in matches` },
              { kind: 'text', html: `Saved in ${c.storageKind()}.` },
            ];
          },
        },
        {
          label: 'Achievements',
          rows: () =>
            ACHIEVEMENTS.map((a): Row => {
              const t = c.profile.profile.achievements[a.id];
              return { kind: 'text', html: `${t ? '★' : '☆'} <b>${a.name}</b> — ${a.desc}${t ? ` <small>(${new Date(t).toLocaleDateString()})</small>` : ''}` };
            }),
        },
        {
          label: 'Profile code',
          rows: () => [
            { kind: 'text', html: 'A profile code carries your settings, bindings, touch layout, stats, seeds, boards and achievements to another device or browser.' },
            {
              kind: 'button',
              id: 'export',
              label: 'Export: copy my profile code',
              action: () =>
                void exportProfileCode(c.profile.profile).then(async (code) => {
                  this.profileCode = code;
                  try {
                    await navigator.clipboard.writeText(code);
                    this.profileMsg = `Copied (${code.length} characters).`;
                  } catch {
                    this.profileMsg = 'Copy the code below.';
                  }
                  this.m.refresh();
                }),
            },
            ...(this.profileCode ? [{ kind: 'text', html: `<code>${this.profileCode}</code>` } as Row] : []),
            { kind: 'input', id: 'import-code', label: 'Import code', value: this.importText, placeholder: 'HSP1.…', onChange: (v) => (this.importText = v), onEnter: () => this.doImport() },
            { kind: 'button', id: 'import', label: 'Import (replaces this profile)', action: () => this.doImport() },
            ...(this.profileMsg ? [{ kind: 'text', html: `<b>${this.profileMsg}</b>` } as Row] : []),
          ],
        },
      ],
    };
  }

  private doImport(): void {
    const code = this.importText.trim();
    if (!code) {
      this.profileMsg = 'Paste a profile code first.';
      this.m.refresh();
      return;
    }
    importProfileCode(code)
      .then(async (p) => {
        await this.ctx.profile.replace(p);
        this.ctx.bindingsChanged();
        this.ctx.settingChanged('*');
        this.importText = '';
        this.profileMsg = `Imported profile ${p.name}.`;
      })
      .catch((e: unknown) => (this.profileMsg = e instanceof Error ? e.message : String(e)))
      .finally(() => this.m.refresh());
  }

  credits(): Screen {
    return {
      id: 'credits',
      title: 'Credits',
      rows: () => [
        { kind: 'text', html: '<b>HYPERSPIRE</b> · original game, code, arenas, weapons, characters, music and sound, all generated in the browser.' },
        { kind: 'text', html: 'Built with three.js, three-mesh-bvh and lil-gui (MIT). Steam build: Electron and steamworks.js (MIT).' },
        { kind: 'text', html: 'Full list in CREDITS.md.' },
      ],
    };
  }
}
