import { Spring, loop, hasFinePointer, prefersReducedMotion } from '../utils.js';

/**
 * 03 · Magnetic Button
 * <button class="mi-magnetic"><span class="mi-magnetic__label">Get started</span></button>
 * Options: data-field (px of pull area beyond the edge, default 70),
 *          data-strength (0..1 share of the cursor offset to follow, default 0.35).
 */
export function magneticButton(el, opts = {}) {
  const field = +(opts.field ?? el.dataset.field ?? 70);
  const strength = +(opts.strength ?? el.dataset.strength ?? 0.35);
  const label = el.querySelector('.mi-magnetic__label') ?? el;

  // Taut, well-damped spring (ζ ≈ 0.75) — glides smoothly with no rubbery wobble.
  const cfg = { stiffness: 260, damping: 24 };
  const x = new Spring(0, cfg);
  const y = new Spring(0, cfg);
  const gx = new Spring(50, { stiffness: 180, damping: 22, precision: 0.05 });
  const gy = new Spring(50, { stiffness: 180, damping: 22, precision: 0.05 });
  let stop = null;

  const paint = () => {
    el.style.transform = `translate3d(${x.value.toFixed(2)}px, ${y.value.toFixed(2)}px, 0)`;
    el.style.setProperty('--mx', `${gx.value.toFixed(1)}%`);
    el.style.setProperty('--my', `${gy.value.toFixed(1)}%`);
    // label travels a little further than the body → parallax depth
    if (label !== el) label.style.transform = `translate3d(${(x.value * 0.38).toFixed(2)}px, ${(y.value * 0.38).toFixed(2)}px, 0)`;
  };

  const animate = () => {
    if (stop) return;
    stop = loop((dt) => {
      const a = x.step(dt);
      const b = y.step(dt);
      const c = gx.step(dt);
      const d = gy.step(dt);
      paint();
      if (!a && !b && !c && !d) { stop = null; return false; }
      return true;
    });
  };

  const onMove = (e) => {
    if (prefersReducedMotion() || !hasFinePointer()) return;
    // measure the un-shifted box: subtract the current offset
    const r = el.getBoundingClientRect();
    const cx = r.left - x.value + r.width / 2;
    const cy = r.top - y.value + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const inside =
      Math.abs(dx) < r.width / 2 + field && Math.abs(dy) < r.height / 2 + field;

    if (inside) {
      // fade the pull in smoothly towards the outer edge of the field
      const edge = Math.max(Math.abs(dx) / (r.width / 2 + field), Math.abs(dy) / (r.height / 2 + field));
      const falloff = 1 - Math.pow(edge, 2.4);
      x.set(dx * strength * falloff);
      y.set(dy * strength * falloff);
      gx.set(((e.clientX - r.left) / r.width) * 100);
      gy.set(((e.clientY - r.top) / r.height) * 100);
      el.classList.add('is-near');
      animate();
    } else if (el.classList.contains('is-near')) {
      x.set(0);
      y.set(0);
      gx.set(50);
      gy.set(50);
      el.classList.remove('is-near');
      animate();
    }
  };

  const release = () => {
    x.set(0);
    y.set(0);
    gx.set(50);
    gy.set(50);
    el.classList.remove('is-near');
    animate();
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', release);
  window.addEventListener('blur', release);

  return {
    destroy() {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', release);
      window.removeEventListener('blur', release);
      stop?.();
    },
  };
}
