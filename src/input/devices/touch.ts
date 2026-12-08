/**
 * Touch adapter: floating left stick, drag-to-look on the right half, and on-screen
 * action buttons. Uses Pointer Events and only reacts to pointerType "touch" or
 * "pen", so it never interferes with the mouse on hybrid devices.
 *
 * The layout editor (drag, resize, opacity) arrives in Phase 6; button positions are
 * already data-driven (TOUCH_BUTTONS) so the editor only has to rewrite that table.
 */
import { Action } from '../actions';
import type { InputCollector } from '../collector';

export interface TouchButtonSpec {
  action: Action;
  label: string;
  /** Position from the bottom-right corner, in CSS px (before safe-area insets). */
  right: number;
  bottom: number;
  size: number;
}

export const TOUCH_BUTTONS: TouchButtonSpec[] = [
  { action: Action.Fire, label: 'FIRE', right: 120, bottom: 150, size: 84 },
  { action: Action.Jump, label: 'JUMP', right: 32, bottom: 60, size: 76 },
  { action: Action.Crouch, label: 'SLIDE', right: 128, bottom: 40, size: 60 },
  { action: Action.AltFire, label: 'ALT', right: 220, bottom: 110, size: 60 },
  { action: Action.Dodge, label: 'DODGE', right: 36, bottom: 160, size: 60 },
  { action: Action.Blink, label: 'BLINK', right: 216, bottom: 196, size: 56 },
  { action: Action.NextWeapon, label: 'WPN', right: 300, bottom: 40, size: 54 },
];

export class TouchDevice {
  private readonly root: HTMLDivElement;
  private readonly stickBase: HTMLDivElement;
  private readonly stickKnob: HTMLDivElement;
  private stickId = -1;
  private stickOX = 0;
  private stickOY = 0;
  private lookId = -1;
  private lookX = 0;
  private lookY = 0;
  private lookStartX = 0;
  private lookStartY = 0;
  private lookStartT = 0;
  private readonly ac = new AbortController();
  private visible = false;

  constructor(
    private readonly c: InputCollector,
    private readonly surface: HTMLElement,
    overlayParent: HTMLElement,
  ) {
    this.root = el('div', 'touch-ui');
    this.stickBase = el('div', 'touch-stick-base');
    this.stickKnob = el('div', 'touch-stick-knob');
    this.stickBase.appendChild(this.stickKnob);
    this.root.appendChild(this.stickBase);
    overlayParent.appendChild(this.root);

    for (const spec of TOUCH_BUTTONS) this.root.appendChild(this.makeButton(spec));

    const opts = { signal: this.ac.signal };
    surface.addEventListener('pointerdown', (e) => this.onDown(e), opts);
    window.addEventListener('pointermove', (e) => this.onMove(e), opts);
    window.addEventListener('pointerup', (e) => this.onUp(e), opts);
    window.addEventListener('pointercancel', (e) => this.onUp(e), opts);

    // Show controls immediately on touch-first devices; otherwise on first touch.
    if (window.matchMedia?.('(pointer: coarse)').matches) this.setVisible(true);
  }

  setVisible(v: boolean): void {
    if (v === this.visible) return;
    this.visible = v;
    this.root.classList.toggle('visible', v);
  }

  private isTouch(e: PointerEvent): boolean {
    return e.pointerType === 'touch' || e.pointerType === 'pen';
  }

  private onDown(e: PointerEvent): void {
    if (!this.isTouch(e)) return;
    e.preventDefault();
    this.setVisible(true);
    const rect = this.surface.getBoundingClientRect();
    const leftHalf = e.clientX - rect.left < rect.width / 2;
    if (leftHalf && this.stickId < 0) {
      this.stickId = e.pointerId;
      this.stickOX = e.clientX;
      this.stickOY = e.clientY;
      this.stickBase.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      this.stickBase.classList.add('active');
      this.stickKnob.style.transform = 'translate(0px, 0px)';
      this.c.touchMove(0, 0);
    } else if (!leftHalf && this.lookId < 0) {
      this.lookId = e.pointerId;
      this.lookX = this.lookStartX = e.clientX;
      this.lookY = this.lookStartY = e.clientY;
      this.lookStartT = e.timeStamp;
      this.c.touchLook(0, 0);
    }
  }

  private onMove(e: PointerEvent): void {
    if (!this.isTouch(e)) return;
    if (e.pointerId === this.stickId) {
      const r = this.c.tunables.touchStickRadius;
      let dx = e.clientX - this.stickOX;
      let dy = e.clientY - this.stickOY;
      const m = Math.hypot(dx, dy);
      if (m > r) {
        dx *= r / m;
        dy *= r / m;
      }
      this.stickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      let nx = dx / r;
      let ny = -dy / r;
      if (Math.hypot(nx, ny) < this.c.tunables.touchStickDeadzone) nx = ny = 0;
      this.c.touchMove(nx, ny);
    } else if (e.pointerId === this.lookId) {
      this.c.touchLook(e.clientX - this.lookX, e.clientY - this.lookY);
      this.lookX = e.clientX;
      this.lookY = e.clientY;
    }
  }

  private onUp(e: PointerEvent): void {
    if (e.pointerId === this.stickId) {
      this.stickId = -1;
      this.stickBase.classList.remove('active');
      this.c.touchMove(0, 0);
    } else if (e.pointerId === this.lookId) {
      this.lookId = -1;
      // Quick flick on the look side = dodge in the flick direction.
      const t = this.c.tunables;
      const dx = e.clientX - this.lookStartX;
      const dy = e.clientY - this.lookStartY;
      if (t.touchSwipeDodge && e.timeStamp - this.lookStartT <= t.touchSwipeMaxMs && Math.hypot(dx, dy) >= t.touchSwipeMinPx) {
        this.c.touchSwipe(dx, dy);
      }
    }
  }

  private makeButton(spec: TouchButtonSpec): HTMLDivElement {
    const b = el('div', 'touch-btn');
    b.textContent = spec.label;
    b.dataset.action = String(spec.action);
    b.style.width = b.style.height = `${spec.size}px`;
    b.style.right = `calc(${spec.right}px + env(safe-area-inset-right))`;
    b.style.bottom = `calc(${spec.bottom}px + env(safe-area-inset-bottom))`;
    const down = (e: PointerEvent): void => {
      e.preventDefault();
      e.stopPropagation();
      b.setPointerCapture?.(e.pointerId);
      b.classList.add('pressed');
      this.c.touchButton(spec.action, true);
      navigator.vibrate?.(8);
    };
    const up = (e: PointerEvent): void => {
      e.preventDefault();
      b.classList.remove('pressed');
      this.c.touchButton(spec.action, false);
    };
    const opts = { signal: this.ac.signal };
    b.addEventListener('pointerdown', down, opts);
    b.addEventListener('pointerup', up, opts);
    b.addEventListener('pointercancel', up, opts);
    return b;
  }

  dispose(): void {
    this.ac.abort();
    this.root.remove();
  }
}

function el(tag: 'div', cls: string): HTMLDivElement {
  const d = document.createElement(tag);
  d.className = cls;
  return d;
}
