// Shared helpers for the micro-interaction components. No dependencies.

const rmQuery = typeof matchMedia === 'function'
  ? matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false };

/** True when the user asked the OS for less motion. Read it live: it can change. */
export const prefersReducedMotion = () => rmQuery.matches;

/** True on mouse/trackpad devices — hover-driven effects are pointless on touch. */
export const hasFinePointer = () =>
  typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * A critically-tunable spring, stepped with real elapsed time so it behaves the
 * same at 60 Hz and 120 Hz. Call `set(target)` and read `value` on every frame.
 */
export class Spring {
  constructor(value = 0, { stiffness = 220, damping = 22, mass = 1, precision = 0.0005 } = {}) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    Object.assign(this, { stiffness, damping, mass, precision });
  }
  set(target) { this.target = target; }
  snap(value) { this.value = this.target = value; this.velocity = 0; }
  /** Advance by dt seconds. Returns true while the spring is still moving. */
  step(dt) {
    // sub-step for stability on long frames and high-refresh displays
    const steps = Math.max(1, Math.ceil(dt / (1 / 180)));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const force = -this.stiffness * (this.value - this.target) - this.damping * this.velocity;
      this.velocity += (force / this.mass) * h;
      this.value += this.velocity * h;
    }
    const eps = this.precision;
    const moving = Math.abs(this.velocity) > eps || Math.abs(this.value - this.target) > eps;
    if (!moving) this.snap(this.target);
    return moving;
  }
}

/**
 * Run `tick(dt)` on every animation frame while it returns true.
 * Returns a function that stops the loop.
 */
export function loop(tick) {
  let raf = 0;
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    raf = tick(dt) ? requestAnimationFrame(frame) : 0;
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

/** Fire a custom event that bubbles, so frameworks can listen on any ancestor. */
export const emit = (el, name, detail) =>
  el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));

/** Short haptic tick on devices that support it; silently ignored elsewhere. */
export const haptic = (pattern = 10) => {
  try { navigator.vibrate?.(pattern); } catch { /* not allowed in this context */ }
};
