import { emit, haptic } from '../utils.js';

/**
 * 06 · Button to Progress
 * <button class="mi-pb" data-done-label="Uploaded">Upload file</button>
 *
 * const btn = buttonToProgress(el);
 * el.addEventListener('click', async () => {
 *   const job = btn.start();          // collapses into a ring (indeterminate)
 *   job.progress(0.4);                // optional: switch to determinate
 *   job.success();                    // or job.error()
 * });
 */
export function buttonToProgress(el, opts = {}) {
  const idle = el.textContent.trim();
  const doneLabel = opts.doneLabel ?? el.dataset.doneLabel ?? 'Done';
  const resetAfter = +(opts.reset ?? el.dataset.reset ?? 1800);
  const padX = 28;

  el.classList.add('mi-pb');
  el.dataset.state = 'idle';
  el.innerHTML = `
    <span class="mi-pb__label">${idle}</span>
    <span class="mi-pb__ring" aria-hidden="true">
      <svg viewBox="0 0 52 52"><g fill="none" stroke-width="3" stroke-linecap="round">
        <circle class="mi-pb__track" cx="26" cy="26" r="21"/>
        <circle class="mi-pb__bar" cx="26" cy="26" r="21" pathLength="100"/>
      </g></svg>
      <span class="mi-pb__pct">0%</span>
    </span>
    <span class="mi-pb__done" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
           stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
      ${doneLabel}
    </span>
    <span class="mi-sr" role="status"></span>`;

  const pct = el.querySelector('.mi-pb__pct');
  const status = el.querySelector('[role="status"]');

  // Measure the text widths so width can animate between real pixel values.
  const measure = (html) => {
    const m = document.createElement('span');
    m.className = 'mi-pb__measure';
    m.innerHTML = html;
    el.append(m);
    const w = m.getBoundingClientRect().width;
    m.remove();
    return Math.ceil(w);
  };
  const fit = () => {
    el.style.setProperty('--w', `${measure(idle) + padX * 2}px`);
    el.style.setProperty('--w-done', `${measure(doneLabel) + 26 + padX * 2}px`);
  };
  fit();
  document.fonts?.ready.then(fit);

  const setState = (s) => {
    el.dataset.state = s;
    el.setAttribute('aria-disabled', String(s !== 'idle'));
    el.setAttribute('aria-busy', String(s === 'loading'));
  };

  let resetTimer = 0;
  const reset = () => {
    clearTimeout(resetTimer);
    setState('idle');
    el.style.setProperty('--p', 0);
    status.textContent = '';
  };

  const start = () => {
    clearTimeout(resetTimer);
    setState('loading');
    el.dataset.indeterminate = '';
    el.style.setProperty('--p', 0);
    pct.textContent = '0%';
    status.textContent = 'Working…';
    emit(el, 'mi:start');

    return {
      progress(p) {
        p = Math.max(0, Math.min(1, p));
        delete el.dataset.indeterminate;
        el.style.setProperty('--p', p);
        pct.textContent = `${Math.round(p * 100)}%`;
      },
      success() {
        delete el.dataset.indeterminate;
        el.style.setProperty('--p', 1);
        pct.textContent = '100%';
        // let the ring visibly complete before morphing
        setTimeout(() => {
          setState('success');
          status.textContent = doneLabel;
          haptic([10, 30, 10]);
          emit(el, 'mi:success');
          if (resetAfter > 0) resetTimer = setTimeout(reset, resetAfter);
        }, 260);
      },
      error() {
        delete el.dataset.indeterminate;
        setState('error');
        status.textContent = 'Something went wrong';
        haptic([30, 40, 30]);
        emit(el, 'mi:error');
        resetTimer = setTimeout(reset, 900);
      },
    };
  };

  // Clicks while busy are swallowed but the button stays focusable.
  el.addEventListener('click', (e) => {
    if (el.dataset.state !== 'idle') e.stopImmediatePropagation();
  }, true);

  return { start, reset };
}
