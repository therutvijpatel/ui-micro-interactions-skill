import { emit, haptic } from '../utils.js';

/**
 * 01 · Toggle Squash
 * <button class="mi-toggle" role="switch" aria-checked="false" aria-label="Wi-Fi">
 *   <span class="mi-toggle__thumb"></span>
 * </button>
 * Emits `mi:change` with { checked }.
 */
export function toggleSquash(el) {
  if (!el.querySelector('.mi-toggle__thumb')) {
    el.insertAdjacentHTML('beforeend', '<span class="mi-toggle__thumb" aria-hidden="true"></span>');
  }
  if (!el.hasAttribute('aria-checked')) el.setAttribute('aria-checked', 'false');
  el.setAttribute('role', 'switch');

  const thumb = el.querySelector('.mi-toggle__thumb');
  let landTimer = 0;

  const land = () => {
    clearTimeout(landTimer);
    el.classList.remove('is-landing');
    // Delay slightly so the squash fires as the thumb arrives at the end stop.
    landTimer = setTimeout(() => {
      void thumb.offsetWidth; // restart the keyframes
      el.classList.add('is-landing');
    }, 110);
  };
  thumb.addEventListener('animationend', () => el.classList.remove('is-landing'));

  // Keyboard users get the same stretch while Space is held.
  const press = (on) => el.classList.toggle('is-pressed', on);
  el.addEventListener('keydown', (e) => { if (e.key === ' ' && !e.repeat) press(true); });
  el.addEventListener('keyup', (e) => { if (e.key === ' ') press(false); });
  el.addEventListener('blur', () => press(false));

  el.addEventListener('click', () => {
    if (el.disabled) return;
    const checked = el.getAttribute('aria-checked') !== 'true';
    el.setAttribute('aria-checked', String(checked));
    land();
    haptic(8);
    emit(el, 'mi:change', { checked });
  });

  return {
    get checked() { return el.getAttribute('aria-checked') === 'true'; },
    set checked(v) { el.setAttribute('aria-checked', String(!!v)); },
  };
}
