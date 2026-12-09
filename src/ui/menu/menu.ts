/**
 * Menu system: one stack of screens that works with a D-pad, a keyboard, touch or a
 * mouse alone, and scales from a phone to a TV.
 *
 * A screen is a title, optional tabs (LB/RB, Q/E or tap) and a list of rows. Exactly one
 * row has focus; up/down move it, left/right adjust sliders and choices, accept
 * activates, back pops the screen. Pointer hover moves focus, tap or click activates.
 * Rows are rebuilt only when a screen is shown or asks to refresh; adjusting a value
 * rewrites just that row's value text.
 */
import { getSetting, setSetting, type SettingDef, type Settings } from '../../core/settings';
import { navFromKey, PadNav, type NavCmd } from './navInput';

export type Row =
  | { kind: 'button'; label: string; sub?: string; id?: string; action: () => void; primary?: boolean; disabled?: boolean }
  | { kind: 'setting'; def: SettingDef }
  | { kind: 'value'; label: string; id?: string; value: () => string; adjust?: (dir: -1 | 1) => void; action?: () => void; sub?: string }
  | { kind: 'header'; label: string }
  | { kind: 'text'; html: string }
  | { kind: 'input'; label: string; id?: string; value: string; placeholder?: string; onChange: (v: string) => void; onEnter?: () => void };

export interface Tab {
  label: string;
  rows: () => Row[];
}

export interface Screen {
  id: string;
  title: string;
  /** Rows for a screen without tabs. */
  rows?: () => Row[];
  tabs?: Tab[];
  /** Extra element shown beside/under the list (live crosshair preview). */
  aside?: (tab: number) => HTMLElement | null;
  /** Return false to block closing (e.g. while capturing a binding). */
  onBack?: () => boolean;
  /** Called when the screen becomes the top of the stack. */
  onShow?: () => void;
  /** Can this screen be closed with back at the bottom of the stack? */
  closable?: boolean;
  /** Extra CSS class for the panel. */
  className?: string;
}

interface Built {
  el: HTMLElement;
  row: Row;
  valueEl: HTMLElement | null;
  focusable: boolean;
}

export interface MenuHost {
  settings: () => Settings;
  /** A setting changed through the menu: apply and save. */
  settingChanged: (key: string) => void;
  /** Should a setting row be visible on this device? */
  showSetting: (def: SettingDef) => boolean;
  /** Footer prompt glyphs for the device in use. */
  device: () => 'kbm' | 'gamepad' | 'touch';
  /** UI sound. */
  sound?: (kind: 'move' | 'accept' | 'back') => void;
}

export class MenuSystem {
  readonly root: HTMLDivElement;
  private readonly panel: HTMLDivElement;
  private readonly titleEl: HTMLDivElement;
  private readonly tabsEl: HTMLDivElement;
  private readonly listEl: HTMLDivElement;
  private readonly asideEl: HTMLDivElement;
  private readonly helpEl: HTMLDivElement;
  private readonly footEl: HTMLDivElement;
  private stack: { screen: Screen; tab: number; focus: number }[] = [];
  private built: Built[] = [];
  readonly padNav = new PadNav();
  /** Set while a screen wants raw input (binding capture); nav commands are not handled. */
  capture: ((e: KeyboardEvent | null, padButton: number, mouseButton: number) => boolean) | null = null;
  private lastFoot = '';
  /** Called when the last screen closes. */
  onClose: (() => void) | null = null;

  constructor(
    parent: HTMLElement,
    private readonly host: MenuHost,
  ) {
    this.root = document.createElement('div');
    this.root.className = 'menu';
    this.root.innerHTML = `
      <div class="menu-panel" role="dialog" aria-modal="true">
        <div class="menu-title"></div>
        <div class="menu-tabs" role="tablist"></div>
        <div class="menu-body"><div class="menu-list" role="menu"></div><div class="menu-aside"></div></div>
        <div class="menu-help" aria-live="polite"></div>
        <div class="menu-foot"></div>
      </div>`;
    parent.appendChild(this.root);
    const q = <T extends HTMLElement>(s: string): T => this.root.querySelector(s) as T;
    this.panel = q('.menu-panel');
    this.titleEl = q('.menu-title');
    this.tabsEl = q('.menu-tabs');
    this.listEl = q('.menu-list');
    this.asideEl = q('.menu-aside');
    this.helpEl = q('.menu-help');
    this.footEl = q('.menu-foot');

    window.addEventListener('keydown', (e) => this.onKey(e), true);
    window.addEventListener(
      'mousedown',
      (e) => {
        if (this.open && this.capture && this.capture(null, -1, e.button)) e.preventDefault();
      },
      true,
    );
    this.tabsEl.addEventListener('click', (e) => {
      const i = Number((e.target as HTMLElement).dataset.tab);
      if (Number.isFinite(i)) this.setTab(i);
    });
    this.footEl.addEventListener('click', (e) => {
      const c = (e.target as HTMLElement).closest<HTMLElement>('[data-cmd]')?.dataset.cmd as NavCmd | undefined;
      if (c) this.command(c);
    });
  }

  get open(): boolean {
    return this.stack.length > 0;
  }

  get top(): Screen | null {
    return this.stack[this.stack.length - 1]?.screen ?? null;
  }

  /** Replace the whole stack with one screen. */
  show(screen: Screen): void {
    this.stack = [];
    this.push(screen);
  }

  push(screen: Screen): void {
    const wasOpen = this.open;
    this.stack.push({ screen, tab: 0, focus: -1 });
    this.root.classList.add('open');
    if (!wasOpen) this.padNav.reset();
    this.render();
    screen.onShow?.();
  }

  pop(): void {
    const top = this.stack[this.stack.length - 1];
    if (!top) return;
    if (top.screen.onBack && !top.screen.onBack()) return;
    if (this.stack.length === 1 && top.screen.closable === false) return;
    this.stack.pop();
    this.host.sound?.('back');
    if (!this.stack.length) {
      this.close();
      return;
    }
    this.render();
    this.top?.onShow?.();
  }

  close(): void {
    this.stack = [];
    this.capture = null;
    this.root.classList.remove('open', 'main');
    document.body.classList.remove('menu-shell');
    if (document.activeElement instanceof HTMLElement && this.root.contains(document.activeElement)) document.activeElement.blur();
    this.onClose?.();
  }

  /** Rebuild the current screen's rows (after a change that adds or removes rows). */
  refresh(): void {
    if (this.open) this.render(true);
  }

  setTab(i: number): void {
    const s = this.stack[this.stack.length - 1];
    if (!s?.screen.tabs) return;
    const n = s.screen.tabs.length;
    s.tab = ((i % n) + n) % n;
    s.focus = -1;
    this.host.sound?.('move');
    this.render();
  }

  // ---- Rendering ---------------------------------------------------------------------

  private render(keepFocus = false): void {
    const s = this.stack[this.stack.length - 1]!;
    const sc = s.screen;
    this.panel.className = `menu-panel ${sc.className ?? ''}`;
    this.root.classList.toggle('main', sc.className === 'main');
    // The shell (main menu) hides the in-game HUD behind it; pause keeps it visible.
    document.body.classList.toggle('menu-shell', sc.className === 'main');
    this.titleEl.textContent = sc.title;
    this.tabsEl.innerHTML = sc.tabs
      ? sc.tabs.map((t, i) => `<button class="menu-tab${i === s.tab ? ' on' : ''}" role="tab" aria-selected="${i === s.tab}" data-tab="${i}" tabindex="-1">${t.label}</button>`).join('')
      : '';
    this.tabsEl.style.display = sc.tabs ? '' : 'none';
    const rows = sc.tabs ? sc.tabs[s.tab]!.rows() : (sc.rows?.() ?? []);
    const scroll = this.listEl.scrollTop;
    this.listEl.innerHTML = '';
    this.built = rows.map((r) => this.buildRow(r));
    for (const b of this.built) this.listEl.appendChild(b.el);
    if (keepFocus) this.listEl.scrollTop = scroll;
    const aside = sc.aside?.(s.tab) ?? null;
    this.asideEl.innerHTML = '';
    if (aside) this.asideEl.appendChild(aside);
    this.asideEl.style.display = aside ? '' : 'none';
    let f = s.focus;
    if (f < 0 || f >= this.built.length || !this.built[f]!.focusable) f = this.built.findIndex((b) => b.focusable);
    this.focus(f, false);
    this.updateFoot(true);
  }

  private buildRow(r: Row): Built {
    const el = document.createElement('div');
    let valueEl: HTMLElement | null = null;
    let focusable = true;
    if (r.kind === 'header') {
      el.className = 'menu-row header';
      el.textContent = r.label;
      focusable = false;
    } else if (r.kind === 'text') {
      el.className = 'menu-row text';
      el.innerHTML = r.html;
      focusable = false;
    } else if (r.kind === 'button') {
      el.className = `menu-row button${r.primary ? ' primary' : ''}${r.disabled ? ' disabled' : ''}`;
      el.innerHTML = `<span class="label"></span>${r.sub ? '<span class="sub"></span>' : ''}`;
      el.querySelector('.label')!.textContent = r.label;
      if (r.sub) el.querySelector('.sub')!.textContent = r.sub;
      if (r.id) el.dataset.id = r.id;
      focusable = !r.disabled;
    } else if (r.kind === 'input') {
      el.className = 'menu-row input';
      el.innerHTML = `<span class="label"></span><input type="text" spellcheck="false" autocomplete="off" />`;
      el.querySelector('.label')!.textContent = r.label;
      const inp = el.querySelector('input')!;
      inp.value = r.value;
      if (r.placeholder) inp.placeholder = r.placeholder;
      if (r.id) el.dataset.id = r.id;
      inp.addEventListener('input', () => r.onChange(inp.value));
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          r.onEnter?.();
        }
      });
    } else {
      const label = r.kind === 'setting' ? r.def.label : r.label;
      el.className = `menu-row value${r.kind === 'setting' ? ` ${r.def.kind}` : ''}`;
      el.innerHTML = `<span class="label"></span><span class="ctl"><button class="arrow l" tabindex="-1" aria-label="Decrease">◀</button><span class="val"></span><button class="arrow r" tabindex="-1" aria-label="Increase">▶</button></span>`;
      el.querySelector('.label')!.textContent = label;
      valueEl = el.querySelector('.val');
      if (r.kind === 'value' && r.id) el.dataset.id = r.id;
      if (r.kind === 'setting') el.dataset.key = r.def.key;
      if (r.kind === 'value' && !r.adjust) el.classList.add('no-adjust');
      el.querySelector('.arrow.l')!.addEventListener('click', (e) => {
        e.stopPropagation();
        this.adjustRow(r, -1, valueEl);
      });
      el.querySelector('.arrow.r')!.addEventListener('click', (e) => {
        e.stopPropagation();
        this.adjustRow(r, 1, valueEl);
      });
      this.writeValue(r, valueEl!);
    }
    el.setAttribute('role', focusable ? 'menuitem' : 'presentation');
    if (focusable) {
      el.tabIndex = -1;
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') this.focus(this.built.findIndex((b) => b.el === el), false);
      });
      el.addEventListener('click', () => {
        const i = this.built.findIndex((b) => b.el === el);
        this.focus(i, false);
        this.activate(i);
      });
    }
    return { el, row: r, valueEl, focusable };
  }

  private writeValue(r: Row, el: HTMLElement): void {
    if (r.kind === 'value') {
      el.textContent = r.value();
      return;
    }
    if (r.kind !== 'setting') return;
    const d = r.def;
    const v = getSetting(this.host.settings(), d.key);
    if (d.kind === 'toggle') {
      el.textContent = v ? 'ON' : 'OFF';
      el.parentElement!.parentElement!.classList.toggle('on', !!v);
    } else if (d.kind === 'slider') {
      const n = v as number;
      el.textContent = d.format ? d.format(n) : String(n);
      el.style.setProperty('--fill', String((n - d.min) / (d.max - d.min)));
    } else {
      el.textContent = d.options.find((o) => o.value === v)?.label ?? String(v);
    }
  }

  private adjustRow(r: Row, dir: -1 | 1, valueEl: HTMLElement | null): void {
    if (r.kind === 'value') {
      if (!r.adjust) return;
      r.adjust(dir);
    } else if (r.kind === 'setting') {
      const d = r.def;
      const s = this.host.settings();
      const v = getSetting(s, d.key);
      if (d.kind === 'toggle') setSetting(s, d.key, !v);
      else if (d.kind === 'slider') {
        // Snap to the step grid so repeated presses never drift (0.1 + 0.2 ...).
        const steps = Math.round(((v as number) - d.min) / d.step) + dir;
        const n = Math.min(d.max, Math.max(d.min, d.min + steps * d.step));
        setSetting(s, d.key, Number(n.toFixed(4)));
      } else {
        const i = d.options.findIndex((o) => o.value === v);
        const n = d.options.length;
        setSetting(s, d.key, d.options[(((i + dir) % n) + n) % n]!.value);
      }
      this.host.settingChanged(d.key);
    } else return;
    this.host.sound?.('move');
    if (valueEl) this.writeValue(r, valueEl);
    this.refreshValues();
  }

  /** Re-read every visible value (one change can affect another row's text). */
  refreshValues(): void {
    for (const b of this.built) if (b.valueEl) this.writeValue(b.row, b.valueEl);
  }

  private focus(i: number, sound = true): void {
    const s = this.stack[this.stack.length - 1];
    if (!s) return;
    const prev = this.built[s.focus];
    if (prev) prev.el.classList.remove('focused');
    s.focus = i;
    const b = this.built[i];
    if (!b) {
      this.helpEl.textContent = '';
      return;
    }
    b.el.classList.add('focused');
    const inp = b.el.querySelector('input');
    if (inp && this.host.device() !== 'gamepad') inp.focus({ preventScroll: true });
    else b.el.focus({ preventScroll: true });
    b.el.scrollIntoView({ block: 'nearest' });
    const r = b.row;
    this.helpEl.textContent = r.kind === 'setting' ? (r.def.help ?? '') : r.kind === 'button' || r.kind === 'value' ? (r.sub && r.kind === 'value' ? r.sub : '') : '';
    if (sound) this.host.sound?.('move');
  }

  private moveFocus(dir: -1 | 1): void {
    const s = this.stack[this.stack.length - 1];
    if (!s || !this.built.length) return;
    let i = s.focus;
    for (let n = 0; n < this.built.length; n++) {
      i = (i + dir + this.built.length) % this.built.length;
      if (this.built[i]!.focusable) break;
    }
    this.focus(i);
  }

  private activate(i: number): void {
    const b = this.built[i];
    if (!b) return;
    const r = b.row;
    if (r.kind === 'button') {
      if (r.disabled) return;
      this.host.sound?.('accept');
      r.action();
    } else if (r.kind === 'setting') {
      // Accept flips toggles and steps choices forward; sliders step up.
      this.adjustRow(r, 1, b.valueEl);
    } else if (r.kind === 'value') {
      if (r.action) {
        this.host.sound?.('accept');
        r.action();
      } else this.adjustRow(r, 1, b.valueEl);
    } else if (r.kind === 'input') {
      const inp = b.el.querySelector('input')!;
      if (document.activeElement === inp) r.onEnter?.();
      else inp.focus();
    }
  }

  // ---- Input -------------------------------------------------------------------------

  /** Handle one navigation command. */
  command(c: NavCmd): void {
    if (!this.open) return;
    const s = this.stack[this.stack.length - 1]!;
    switch (c) {
      case 'up':
        this.moveFocus(-1);
        break;
      case 'down':
        this.moveFocus(1);
        break;
      case 'left':
      case 'right': {
        const b = this.built[s.focus];
        if (b) this.adjustRow(b.row, c === 'left' ? -1 : 1, b.valueEl);
        break;
      }
      case 'accept':
        this.activate(s.focus);
        break;
      case 'back':
        this.pop();
        break;
      case 'menu':
        // Menu/Start closes a closable menu (resume), like back on the root screen.
        if (this.stack.length === 1) this.pop();
        break;
      case 'prevTab':
        if (s.screen.tabs) this.setTab(s.tab - 1);
        break;
      case 'nextTab':
        if (s.screen.tabs) this.setTab(s.tab + 1);
        break;
    }
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.open) return;
    if (this.capture) {
      if (this.capture(e, -1, -1)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      return;
    }
    const typing = e.target instanceof HTMLInputElement;
    const c = navFromKey(e.code, e.key);
    if (typing) {
      // While typing, only leave the field with up/down/escape; Enter is the field's own.
      if (c === 'up' || c === 'down') {
        if (e.code.startsWith('Key')) return;
        (e.target as HTMLInputElement).blur();
      } else if (e.code === 'Escape') {
        (e.target as HTMLInputElement).blur();
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      } else return;
    }
    // F-keys and the debug panel keep working over menus.
    if (e.code.startsWith('F') && e.code.length <= 3) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (c && !(e.repeat && (c === 'accept' || c === 'back' || c === 'menu'))) this.command(c);
  }

  /** Per display frame: gamepad navigation and footer prompt refresh. */
  update(dt: number, padButtons: number, lx: number, ly: number): void {
    if (!this.open) return;
    if (this.capture) {
      // Binding capture: the first new pad button goes to the capture handler.
      const fresh = padButtons & ~this.capturePrev;
      this.capturePrev = padButtons;
      if (fresh) for (let i = 0; i < 31; i++) if (fresh & (1 << i) && this.capture(null, i, -1)) break;
      this.padNav.reset();
      return;
    }
    this.capturePrev = padButtons;
    this.padNav.update(dt, padButtons, lx, ly, (c) => this.command(c));
    this.updateFoot(false);
  }
  private capturePrev = 0;

  private updateFoot(force: boolean): void {
    const d = this.host.device();
    const s = this.top;
    const key = `${d}|${!!s?.tabs}|${this.stack.length}|${s?.closable}`;
    if (!force && key === this.lastFoot) return;
    this.lastFoot = key;
    const g =
      d === 'gamepad'
        ? { accept: 'A', back: 'B', tabs: 'LB / RB' }
        : d === 'touch'
          ? { accept: 'Tap', back: 'Back', tabs: 'Tap a tab' }
          : { accept: 'Enter', back: 'Esc', tabs: 'Q / E' };
    const canBack = this.stack.length > 1 || s?.closable !== false;
    this.footEl.innerHTML =
      `<span data-cmd="accept"><b>${g.accept}</b> Select</span>` +
      (canBack ? `<span data-cmd="back"><b>${g.back}</b> Back</span>` : '') +
      (s?.tabs ? `<span><b>${g.tabs}</b> Tabs</span>` : '');
  }
}
