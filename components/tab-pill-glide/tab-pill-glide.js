import { Spring, loop, emit, prefersReducedMotion } from '../utils.js';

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
  const leadCfg = { stiffness: 360, damping: 32, precision: 0.05 };
  const trailCfg = { stiffness: 200, damping: 24, precision: 0.05 };
  const left = new Spring(4, leadCfg);
  const right = new Spring(4, leadCfg);
  let stop = null;

  const paint = () => {
    // Clamp slightly to track padding so the pill never clips outside its rounded edge
    const l = Math.max(4, left.value);
    const r = Math.max(4, right.value);
    el.style.setProperty('--l', `${l.toFixed(2)}px`);
    el.style.setProperty('--r', `${r.toFixed(2)}px`);
  };

  const animate = () => {
    if (stop) return;
    stop = loop((dt) => {
      const a = left.step(dt);
      const b = right.step(dt);
      paint();
      if (!a && !b) { stop = null; return false; }
      return true;
    });
  };

  const place = (instant = false) => {
    const tab = tabs[current];
    const targetL = tab.offsetLeft;
    const targetR = el.clientWidth - (tab.offsetLeft + tab.offsetWidth);
    if (instant || prefersReducedMotion()) {
      stop?.();
      stop = null;
      left.snap(targetL);
      right.snap(targetR);
      paint();
      return;
    }
    const movingRight = targetL > left.value;
    Object.assign(left, movingRight ? trailCfg : leadCfg);
    Object.assign(right, movingRight ? leadCfg : trailCfg);
    left.set(targetL);
    right.set(targetR);
    animate();
  };

  const select = (index, { focus = false } = {}) => {
    index = (index + tabs.length) % tabs.length;
    if (index === current) return;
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
