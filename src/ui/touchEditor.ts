/**
 * Touch layout editor: drag buttons to move them, pick one to resize it and change its
 * opacity, reset to the default layout. Edits a copy and saves on Done.
 */
import { clampToScreen, defaultTouchLayout, TOUCH_LIMITS, type TouchButtonSpec } from '../input/touchLayout';

export class TouchEditor {
  private readonly root: HTMLDivElement;
  private layout: TouchButtonSpec[] = [];
  private sel = 0;
  private els: HTMLDivElement[] = [];
  private onDone: ((l: TouchButtonSpec[] | null) => void) | null = null;

  constructor(parent: HTMLElement) {
    this.root = document.createElement('div');
    this.root.className = 'touch-editor';
    this.root.innerHTML = `
      <div class="te-bar">
        <b>TOUCH LAYOUT</b><span class="te-name"></span>
        <label>Size <input class="te-size" type="range" min="${TOUCH_LIMITS.minSize}" max="${TOUCH_LIMITS.maxSize}" step="2" /></label>
        <label>Opacity <input class="te-op" type="range" min="${TOUCH_LIMITS.minOpacity}" max="${TOUCH_LIMITS.maxOpacity}" step="0.05" /></label>
        <button data-a="reset">Reset</button><button data-a="cancel">Cancel</button><button data-a="done" class="primary">Done</button>
      </div>
      <div class="te-area"></div>`;
    parent.appendChild(this.root);
    const size = this.root.querySelector('.te-size') as HTMLInputElement;
    const op = this.root.querySelector('.te-op') as HTMLInputElement;
    size.addEventListener('input', () => {
      const b = this.layout[this.sel]!;
      const c = b.size / 2;
      const n = Number(size.value);
      // Resize about the button's centre.
      b.right += c - n / 2;
      b.bottom += c - n / 2;
      b.size = n;
      clampToScreen(b, innerWidth, innerHeight);
      this.place(this.sel);
    });
    op.addEventListener('input', () => {
      this.layout[this.sel]!.opacity = Number(op.value);
      this.place(this.sel);
    });
    this.root.querySelector('.te-bar')!.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).dataset.a;
      if (a === 'reset') this.load(defaultTouchLayout());
      else if (a === 'cancel') this.finish(null);
      else if (a === 'done') this.finish(this.layout);
    });
  }

  get open(): boolean {
    return this.root.classList.contains('open');
  }

  edit(layout: readonly TouchButtonSpec[], done: (l: TouchButtonSpec[] | null) => void): void {
    this.onDone = done;
    this.root.classList.add('open');
    this.load(layout.map((b) => ({ ...b })));
  }

  private finish(l: TouchButtonSpec[] | null): void {
    this.root.classList.remove('open');
    this.onDone?.(l);
    this.onDone = null;
  }

  private load(l: TouchButtonSpec[]): void {
    this.layout = l;
    const area = this.root.querySelector('.te-area') as HTMLDivElement;
    area.innerHTML = '';
    this.els = l.map((b, i) => {
      const el = document.createElement('div');
      el.className = 'touch-btn te-btn';
      el.textContent = b.label;
      el.dataset.action = String(b.action);
      el.addEventListener('pointerdown', (e) => this.drag(e, i));
      area.appendChild(el);
      return el;
    });
    for (let i = 0; i < l.length; i++) this.place(i);
    this.select(this.sel < l.length ? this.sel : 0);
  }

  private place(i: number): void {
    const b = this.layout[i]!;
    const el = this.els[i]!;
    el.style.width = el.style.height = `${b.size}px`;
    el.style.right = `calc(${b.right}px + var(--sa-right))`;
    el.style.bottom = `calc(${b.bottom}px + var(--sa-bottom))`;
    el.style.opacity = String(b.opacity);
  }

  private select(i: number): void {
    this.sel = i;
    this.els.forEach((e, j) => e.classList.toggle('selected', j === i));
    const b = this.layout[i]!;
    (this.root.querySelector('.te-name') as HTMLElement).textContent = b.label;
    (this.root.querySelector('.te-size') as HTMLInputElement).value = String(b.size);
    (this.root.querySelector('.te-op') as HTMLInputElement).value = String(b.opacity);
  }

  private drag(e: PointerEvent, i: number): void {
    e.preventDefault();
    this.select(i);
    const b = this.layout[i]!;
    const el = this.els[i]!;
    try {
      el.setPointerCapture?.(e.pointerId);
    } catch {
      /* synthetic or already-ended pointer */
    }
    const sx = e.clientX;
    const sy = e.clientY;
    const r0 = b.right;
    const b0 = b.bottom;
    const move = (ev: PointerEvent): void => {
      b.right = r0 - (ev.clientX - sx);
      b.bottom = b0 - (ev.clientY - sy);
      clampToScreen(b, innerWidth, innerHeight);
      this.place(i);
    };
    const up = (): void => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
}
