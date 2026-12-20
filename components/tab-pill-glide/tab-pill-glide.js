import { emit } from '../utils.js';

/**
 * 04 · Tab Pill Glide
 * <div class="mi-tabs" role="tablist" aria-label="Plan">
 *   <button role="tab" aria-selected="true" aria-controls="p1">Monthly</button>
 *   <button role="tab" aria-controls="p2">Yearly</button>
 * </div>
 * Keyboard: ←/→ move and select, Home/End jump. Emits `mi:change` with { index, tab }.
 */
export function tabPillGlide(el) {
  const tabs = [...el.querySelectorAll('[role="tab"]')];
  const pill = el.querySelector('.mi-tabs__pill') ?? Object.assign(document.createElement('span'), {
    className: 'mi-tabs__pill',
  });
  pill.setAttribute('aria-hidden', 'true');
  el.prepend(pill);

  let current = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));

  const place = (instant = false) => {
    const tab = tabs[current];
    const left = tab.offsetLeft;
    const right = el.clientWidth - (tab.offsetLeft + tab.offsetWidth);
    el.classList.toggle('is-instant', instant);
    el.style.setProperty('--l', `${left}px`);
    el.style.setProperty('--r', `${right}px`);
    if (instant) requestAnimationFrame(() => el.classList.remove('is-instant'));
  };

  const select = (index, { focus = false } = {}) => {
    index = (index + tabs.length) % tabs.length;
    if (index === current) return;
    el.classList.toggle('is-moving-left', index < current);
    current = index;
    tabs.forEach((t, i) => {
      const on = i === index;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = t.getAttribute('aria-controls') && document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tabs[index].focus();
    place();
    emit(el, 'mi:change', { index, tab: tabs[index] });
  };

  tabs.forEach((t, i) => {
    t.tabIndex = i === current ? 0 : -1;
    t.setAttribute('aria-selected', String(i === current));
    t.addEventListener('click', () => select(i));
  });

  el.addEventListener('keydown', (e) => {
    const map = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: tabs.length - 1 };
    if (e.key in map) { e.preventDefault(); select(map[e.key], { focus: true }); }
  });

  // keep the pill glued to the tab through font loads and resizes — without animating
  new ResizeObserver(() => place(true)).observe(el);
  document.fonts?.ready.then(() => place(true));
  place(true);

  return { select, get index() { return current; } };
}
