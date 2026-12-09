/**
 * Custom crosshair (crosshair editor): cross, dot, circle or chevron with size,
 * thickness, gap, colour, opacity, outline and centre dot. Drawn with a few absolutely
 * positioned elements and CSS variables, so the HUD and the editor's live preview share it.
 */
import type { CrosshairSettings } from '../core/settings';

export function crosshairKey(c: CrosshairSettings): string {
  return `${c.style}|${c.size}|${c.thickness}|${c.gap}|${c.color}|${c.opacity}|${c.outline}|${c.centerDot}`;
}

/** Fill `el` (positioned at the screen centre) with the custom crosshair. */
export function drawCrosshair(el: HTMLElement, c: CrosshairSettings): void {
  el.innerHTML = `<div class="xh" data-s="${c.style}${c.centerDot ? ' dot' : ''}"><i class="t"></i><i class="b"></i><i class="l"></i><i class="r"></i><i class="c"></i><i class="d"></i></div>`;
  const x = el.firstElementChild as HTMLElement;
  x.style.setProperty('--xs', String(c.size));
  x.style.setProperty('--xt', `${c.thickness}px`);
  x.style.setProperty('--xg', `${c.gap}px`);
  x.style.setProperty('--xc', c.color);
  x.style.setProperty('--xo', String(c.opacity));
  x.style.setProperty('--xol', c.outline ? '0 0 0 1px rgba(0,0,0,.85)' : 'none');
}
