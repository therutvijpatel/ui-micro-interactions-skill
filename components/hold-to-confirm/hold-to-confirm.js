import { emit, haptic, loop } from '../utils.js';

/**
 * 02 · Hold to Confirm
 * <button class="mi-hold" data-duration="1200" data-done-label="Deleted">Hold to delete</button>
 * Options: data-duration (ms to fill), data-reset (ms before re-arming, 0 = never).
 * Emits `mi:confirm` once the hold completes.
 */
export function holdToConfirm(el, opts = {}) {
  const duration = +(opts.duration ?? el.dataset.duration ?? 1200);
  const resetAfter = +(opts.reset ?? el.dataset.reset ?? 2200);
  const idleText = el.textContent.trim();
  const doneText = opts.doneLabel ?? el.dataset.doneLabel ?? 'Done';

  el.innerHTML = `
    <span class="mi-hold__fill" aria-hidden="true"></span>
    <span class="mi-hold__labels">
      <span class="mi-hold__label mi-hold__label--idle">${idleText}</span>
      <span class="mi-hold__label mi-hold__label--done" aria-hidden="true">
        <svg class="mi-hold__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
             stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
        ${doneText}
      </span>
    </span>`;
  el.setAttribute('aria-label', `${idleText} — press and hold to confirm`);

  // A hint shown after an early release, announced to screen readers.
  const hint = document.createElement('span');
  hint.className = 'mi-hold-hint';
  hint.setAttribute('role', 'status');
  el.after(hint);

  let progress = 0;
  let holding = false;
  let done = false;
  let stop = null;
  let hintTimer = 0;

  const render = () => el.style.setProperty('--p', progress.toFixed(4));

  const run = () => {
    if (stop) return;
    stop = loop((dt) => {
      if (holding) {
        progress = Math.min(1, progress + (dt * 1000) / duration);
      } else {
        // Elastic drain: snaps back briskly when high, settles softly near 0
        const rate = 2.6 + progress * 2.4;
        progress = Math.max(0, progress - (progress * rate + 0.35) * dt * (1200 / duration));
      }
      render();
      if (progress >= 1 && holding) { complete(); stop = null; return false; }
      if (progress <= 0 && !holding) { stop = null; return false; }
      return true;
    });
  };

  const complete = () => {
    done = true;
    holding = false;
    el.classList.remove('is-holding');
    el.classList.add('is-done');
    el.setAttribute('aria-label', doneText);
    hint.textContent = doneText;
    hint.classList.remove('is-visible');
    haptic([12, 40, 18]);
    emit(el, 'mi:confirm');
    if (resetAfter > 0) setTimeout(reset, resetAfter);
  };

  const reset = () => {
    done = false;
    progress = 0;
    render();
    el.classList.remove('is-done');
    el.setAttribute('aria-label', `${idleText} — press and hold to confirm`);
    hint.textContent = '';
  };

  const start = () => {
    if (done || el.disabled) return;
    holding = true;
    el.classList.add('is-holding');
    hint.classList.remove('is-visible');
    haptic(6);
    run();
  };

  const end = () => {
    if (!holding) return;
    holding = false;
    el.classList.remove('is-holding');
    if (progress < 1) {
      el.classList.remove('is-nudge');
      void el.offsetWidth;
      el.classList.add('is-nudge');
      hint.textContent = 'Keep holding to confirm';
      hint.classList.add('is-visible');
      clearTimeout(hintTimer);
      hintTimer = setTimeout(() => hint.classList.remove('is-visible'), 1600);
    }
    run();
  };

  el.addEventListener('animationend', () => el.classList.remove('is-nudge'));
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    el.setPointerCapture(e.pointerId);
    start();
  });
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
  el.addEventListener('contextmenu', (e) => e.preventDefault()); // long-press menu on touch
  el.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); }
  });
  el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') end(); });
  el.addEventListener('blur', end);
  el.addEventListener('click', (e) => e.preventDefault()); // a plain click must never confirm

  return { reset, get progress() { return progress; } };
}
