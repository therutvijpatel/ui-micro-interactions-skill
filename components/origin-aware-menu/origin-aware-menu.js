import { emit, clamp } from '../utils.js';

const GAP = 8;     // space between anchor and menu
const MARGIN = 8;  // keep this far from the viewport edge

/**
 * 07 · Origin-Aware Menu
 * <button aria-haspopup="menu" aria-controls="m1">Options</button>
 * <div class="mi-menu" id="m1" role="menu" hidden>
 *   <button role="menuitem">Rename</button> …
 * </div>
 *
 * const menu = originAwareMenu(menuEl);
 * menu.bindTrigger(button);           // opens below/above the button
 * menu.bindContextMenu(areaEl);       // opens at the cursor on right-click
 * Emits `mi:select` with { item }.
 */
export function originAwareMenu(menu) {
  const items = () => [...menu.querySelectorAll('[role="menuitem"]:not([disabled])')];
  items().forEach((it, i) => { it.style.setProperty('--i', i); it.tabIndex = -1; });

  let returnFocus = null;
  let trigger = null;
  let closeTimer = 0;

  /** anchor: DOMRect of a trigger, or { x, y } of a pointer */
  const position = (anchor) => {
    const vw = innerWidth;
    const vh = innerHeight;
    // layout size, not getBoundingClientRect: the menu is scaled down while closed
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const isPoint = !('width' in anchor);

    // anchor point the menu grows from
    const ax = isPoint ? anchor.x : anchor.left;
    const ayBelow = isPoint ? anchor.y : anchor.bottom + GAP;
    const ayAbove = isPoint ? anchor.y : anchor.top - GAP;

    // vertical: below if it fits, else above, else whichever side is roomier
    let up = ayBelow + h > vh - MARGIN && ayAbove - h >= MARGIN;
    if (!up && ayBelow + h > vh - MARGIN && ayAbove - h < MARGIN) up = ayAbove > vh - ayBelow;
    let top = up ? ayAbove - h : ayBelow;

    // horizontal: for a point, flip to the left of the cursor if needed;
    // for a trigger, align start edges then shift to fit.
    let left = ax;
    if (isPoint && left + w > vw - MARGIN) left = ax - w;
    left = clamp(left, MARGIN, vw - w - MARGIN);
    top = clamp(top, MARGIN, vh - h - MARGIN);

    // origin = the anchor point, expressed inside the final box
    const originX = isPoint ? ax - left : clamp(anchor.left + anchor.width / 2 - left, 0, w);
    const originY = isPoint ? anchor.y - top : up ? h : 0;

    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    menu.style.setProperty('--ox', `${originX}px`);
    menu.style.setProperty('--oy', `${originY}px`);
    menu.dataset.dir = up ? 'up' : 'down';
  };

  const open = (anchor, { focusFirst = true, from = null } = {}) => {
    clearTimeout(closeTimer);
    returnFocus = from ?? document.activeElement;
    menu.hidden = false;
    menu.dataset.state = 'closed';
    position(anchor);
    void menu.offsetWidth;
    menu.dataset.state = 'open';
    trigger?.setAttribute('aria-expanded', 'true');
    if (focusFirst) items()[0]?.focus({ preventScroll: true });
    document.addEventListener('pointerdown', onOutside, true);
    addEventListener('resize', close);
    addEventListener('scroll', close, true);
  };

  const close = ({ restoreFocus = true } = {}) => {
    if (menu.hidden || menu.dataset.state === 'closing') return;
    menu.dataset.state = 'closing';
    trigger?.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onOutside, true);
    removeEventListener('resize', close);
    removeEventListener('scroll', close, true);
    closeTimer = setTimeout(() => { menu.hidden = true; }, 160);
    if (restoreFocus && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  };

  const onOutside = (e) => {
    if (!menu.contains(e.target) && !trigger?.contains(e.target)) close({ restoreFocus: false });
  };

  menu.addEventListener('keydown', (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    const go = (n) => { e.preventDefault(); list[(n + list.length) % list.length]?.focus(); };
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(list.length - 1);
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') close({ restoreFocus: false });
    else if (e.key.length === 1) {
      // type-ahead: jump to the next item starting with that letter
      const k = e.key.toLowerCase();
      const next = [...list.slice(i + 1), ...list.slice(0, i + 1)].find((it) => it.textContent.trim().toLowerCase().startsWith(k));
      next?.focus();
    }
  });

  menu.addEventListener('click', (e) => {
    const item = e.target.closest('[role="menuitem"]');
    if (!item) return;
    emit(menu, 'mi:select', { item });
    close();
  });

  return {
    open,
    close,
    get isOpen() { return !menu.hidden && menu.dataset.state === 'open'; },
    bindTrigger(btn) {
      trigger = btn;
      btn.setAttribute('aria-haspopup', 'menu');
      btn.setAttribute('aria-expanded', 'false');
      if (menu.id) btn.setAttribute('aria-controls', menu.id);
      btn.addEventListener('click', (e) => {
        if (!menu.hidden && menu.dataset.state === 'open') return close();
        // pointer clicks keep focus on the trigger; keyboard opens focus the first item
        open(btn.getBoundingClientRect(), { focusFirst: e.detail === 0, from: btn });
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          open(btn.getBoundingClientRect(), { from: btn });
          if (e.key === 'ArrowUp') items().at(-1)?.focus();
        }
      });
    },
    bindContextMenu(area) {
      area.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        trigger = null;
        // keyboard context-menu key gives 0,0 — open from the area's centre instead
        const r = area.getBoundingClientRect();
        const point = e.clientX || e.clientY
          ? { x: e.clientX, y: e.clientY }
          : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        open(point, { focusFirst: true, from: area });
      });
    },
  };
}
