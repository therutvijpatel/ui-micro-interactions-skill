import { Spring, loop, clamp, prefersReducedMotion, emit } from '../utils.js';

/**
 * 09 · Velocity Tilt
 * <div class="mi-tilt" tabindex="0" aria-label="Drag me">…</div>
 * Options: data-max-tilt (deg, default 16), data-sensitivity (deg per 1000 px/s, default 22).
 * Arrow keys "throw" the card so keyboard users get the same feedback.
 */
export function velocityTilt(el, opts = {}) {
  const maxTilt = +(opts.maxTilt ?? el.dataset.maxTilt ?? 16);
  const sens = +(opts.sensitivity ?? el.dataset.sensitivity ?? 22) / 1000;

  // Well-damped springs: smooth throw inertia that settles cleanly without endless wobble
  const x = new Spring(0, { stiffness: 190, damping: 22 });
  const y = new Spring(0, { stiffness: 190, damping: 22 });
  const rot = new Spring(0, { stiffness: 220, damping: 22 });
  const lift = new Spring(1, { stiffness: 280, damping: 26, precision: 0.0005 });

  let dragging = false;
  let start = { x: 0, y: 0 };
  let last = { x: 0, y: 0, t: 0 };
  let vx = 0;
  let vy = 0;
  let stop = null;

  const paint = () => {
    el.style.transform =
      `translate3d(${x.value.toFixed(2)}px, ${y.value.toFixed(2)}px, 0) rotate(${rot.value.toFixed(2)}deg) scale(${lift.value.toFixed(4)})`;
    // shadow lags opposite the tilt and softens with lift, selling real weight
    el.style.setProperty('--shadow-x', `${(-rot.value * 1.1).toFixed(1)}px`);
    el.style.setProperty('--shadow-y', `${(22 + (lift.value - 1) * 180).toFixed(1)}px`);
  };

  const run = () => {
    if (stop) return;
    stop = loop((dt) => {
      if (dragging && performance.now() - last.t > 36) { vx *= 0.82; vy *= 0.82; } // pointer is resting
      const v = dragging ? vx : x.velocity;
      rot.set(prefersReducedMotion() ? 0 : clamp(v * sens, -maxTilt, maxTilt));
      lift.set(prefersReducedMotion() ? 1 : (dragging ? 1.04 : 1));
      const a = dragging ? true : x.step(dt);
      const b = dragging ? true : y.step(dt);
      const c = rot.step(dt);
      const d = lift.step(dt);
      paint();
      if (!a && !b && !c && !d) { stop = null; return false; }
      return true;
    });
  };

  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    el.setPointerCapture(e.pointerId);
    dragging = true;
    el.classList.add('is-dragging');
    start = { x: e.clientX - x.value, y: e.clientY - y.value };
    last = { x: e.clientX, y: e.clientY, t: performance.now() };
    vx = vy = 0;
    run();
  });

  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`);
    if (!dragging) return;
    const now = performance.now();
    const dt = Math.max(1, now - last.t) / 1000;
    // exponential moving average keeps the tilt smooth on jittery input
    vx += ((e.clientX - last.x) / dt - vx) * 0.35;
    vy += ((e.clientY - last.y) / dt - vy) * 0.35;
    last = { x: e.clientX, y: e.clientY, t: now };
    x.snap(e.clientX - start.x);
    y.snap(e.clientY - start.y);
  });

  const release = () => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove('is-dragging');
    // hand the throw velocity to the springs so it keeps moving naturally
    x.velocity = vx;
    y.velocity = vy;
    x.set(0);
    y.set(0);
    emit(el, 'mi:release', { vx, vy });
    run();
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);

  el.addEventListener('keydown', (e) => {
    const kick = { ArrowLeft: [-900, 0], ArrowRight: [900, 0], ArrowUp: [0, -700], ArrowDown: [0, 700] }[e.key];
    if (!kick) return;
    e.preventDefault();
    x.velocity += kick[0];
    y.velocity += kick[1];
    x.set(0);
    y.set(0);
    run();
  });

  paint();
  return {
    /** Programmatic throw — used by the screenshot script and demos. */
    throw(vxIn, vyIn = 0) { x.velocity += vxIn; y.velocity += vyIn; run(); },
  };
}
