/**
 * OTP Seam Fold
 * Zero-dependency 6-digit verification component inspired by Apple-style
 * minimal monochrome OTP flows.
 *
 * const otp = otpSeamFold(el, {
 *   code: '482916',           // or supply async verify(code) => boolean
 *   target: '+91 98••• ••821',
 *   attempts: 3,
 *   checkDelay: 950,
 * });
 */
const PASTE_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect x="8" y="4" width="8" height="4" rx="1"/>
  <path d="M16 6h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/>
</svg>`;

const emit = (el, name, detail) =>
  el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));

export function otpSeamFold(el, opts = {}) {
  const length = 6;
  const half = 3;
  const expected = opts.code ?? el.dataset.code ?? '482916';
  const target = opts.target ?? el.dataset.target ?? '+91 98••• ••821';
  const maxAttempts = +(opts.attempts ?? el.dataset.attempts ?? 3);
  const checkDelay = +(opts.checkDelay ?? el.dataset.checkDelay ?? 950);
  const resendSeconds = +(opts.resendSeconds ?? el.dataset.resendSeconds ?? 30);
  const verifyFn = opts.verify ?? (async (val) => val === expected);

  el.classList.add('otp-fold');
  el.dataset.state = 'idle';

  el.innerHTML = `
    <div class="otp-fold__header">
      <div class="otp-fold__head-group otp-fold__head-group--idle">
        <h2 class="otp-fold__title">Enter verification code</h2>
        <p class="otp-fold__sub">
          Enter the 6-digit code we sent to
          <span class="otp-fold__target">${target}</span>
        </p>
      </div>
      <div class="otp-fold__head-group otp-fold__head-group--done" aria-hidden="true">
        <h2 class="otp-fold__title">Verified</h2>
        <p class="otp-fold__sub">You're signed in. This device is now trusted.</p>
      </div>
    </div>

    <div class="otp-fold__stage">
      <input
        class="otp-fold__input"
        type="text"
        inputmode="numeric"
        autocomplete="one-time-code"
        pattern="[0-9]*"
        maxlength="${length}"
        aria-label="6-digit verification code"
      >
      <div class="otp-fold__row" aria-hidden="true">
        <div class="otp-fold__half otp-fold__half--left">
          ${Array.from({ length: half }, () => `<span class="otp-fold__slot"><span class="otp-fold__char is-empty"></span></span>`).join('')}
        </div>
        <div class="otp-fold__seam">
          <span class="otp-fold__dash"></span>
          <span class="otp-fold__bang">!</span>
        </div>
        <div class="otp-fold__half otp-fold__half--right">
          ${Array.from({ length: half }, () => `<span class="otp-fold__slot"><span class="otp-fold__char is-empty"></span></span>`).join('')}
        </div>
      </div>
      <div class="otp-fold__check" aria-hidden="true">
        <svg viewBox="0 0 64 64"><path d="M14 34.5L26.5 47L50 18"/></svg>
      </div>
    </div>

    <div class="otp-fold__status" aria-live="polite"></div>

    <div class="otp-fold__footer">
      <div class="otp-fold__actions">
        <button type="button" class="otp-fold__link otp-fold__paste">${PASTE_ICON}<span>Paste code</span></button>
        <button type="button" class="otp-fold__link otp-fold__resend" disabled></button>
      </div>
      <button type="button" class="otp-fold__continue">Continue →</button>
    </div>
    <span class="otp-fold__sr" role="status"></span>
  `;

  const input = el.querySelector('.otp-fold__input');
  const slots = [...el.querySelectorAll('.otp-fold__slot')];
  const halves = [...el.querySelectorAll('.otp-fold__half')];
  const statusEl = el.querySelector('.otp-fold__status');
  const srEl = el.querySelector('.otp-fold__sr');
  const pasteBtn = el.querySelector('.otp-fold__paste');
  const resendBtn = el.querySelector('.otp-fold__resend');
  const continueBtn = el.querySelector('.otp-fold__continue');

  let value = '';
  let state = 'idle';
  let attemptsLeft = maxAttempts;
  let lastWrong = '';
  let checkToken = 0;
  let timer = 0;
  let seconds = resendSeconds;

  const formatCountdown = (s) => `Resend in 0:${String(s).padStart(2, '0')}`;

  const startCountdown = () => {
    clearInterval(timer);
    seconds = resendSeconds;
    resendBtn.disabled = true;
    resendBtn.textContent = formatCountdown(seconds);
    timer = setInterval(() => {
      seconds -= 1;
      if (seconds <= 0) {
        clearInterval(timer);
        resendBtn.disabled = false;
        resendBtn.textContent = 'Resend code';
      } else {
        resendBtn.textContent = formatCountdown(seconds);
      }
    }, 1000);
  };

  const setStatus = (html, isError = false, announce = '') => {
    statusEl.innerHTML = html;
    statusEl.classList.toggle('is-error', isError);
    if (announce) srEl.textContent = announce;
  };

  const renderDigits = (popIndex = -1) => {
    slots.forEach((slot, i) => {
      const ch = value[i] ?? '';
      const span = slot.querySelector('.otp-fold__char');
      const isActive = state === 'idle' && i === Math.min(value.length, length - 1) && !ch;
      slot.classList.toggle('is-caret', isActive);
      if (ch) {
        span.textContent = ch;
        span.classList.remove('is-empty');
        if (i === popIndex) {
          span.classList.remove('is-pop');
          void span.offsetWidth;
          span.classList.add('is-pop');
        }
      } else {
        span.textContent = '';
        span.classList.add('is-empty');
        span.classList.remove('is-pop');
      }
    });

    const activeHalf = value.length < half ? 0 : 1;
    halves.forEach((h, i) => {
      h.classList.toggle('otp-fold__half--focused', state === 'idle' && i === activeHalf);
    });
  };

  const setState = (next) => {
    state = next;
    el.dataset.state = next;
    renderDigits();
  };

  const runVerify = async (code) => {
    const token = ++checkToken;
    setState('checking');
    setStatus('Checking…', false, 'Checking verification code');
    emit(el, 'otp:complete', { code });

    const started = performance.now();
    let ok = false;
    try {
      ok = await verifyFn(code);
    } catch {
      ok = false;
    }
    const elapsed = performance.now() - started;
    if (elapsed < checkDelay) {
      await new Promise((r) => setTimeout(r, checkDelay - elapsed));
    }
    if (token !== checkToken) return;

    if (ok) {
      clearInterval(timer);
      setState('success');
      setStatus('', false, 'Code verified. You are signed in.');
      emit(el, 'otp:success', { code });
    } else {
      attemptsLeft = Math.max(0, attemptsLeft - 1);
      lastWrong = `${code.slice(0, 3)}-${code.slice(3)}`;
      setState('error');
      const msg = attemptsLeft > 0
        ? `Incorrect code · ${attemptsLeft} ${attemptsLeft === 1 ? 'attempt' : 'attempts'} left`
        : 'Too many attempts · Request a new code';
      setStatus(msg, true, msg);
      emit(el, 'otp:error', { code, attemptsLeft });
    }
  };

  const applyValue = (raw, { autoCheck = true } = {}) => {
    const next = raw.replace(/\D/g, '').slice(0, length);
    const prevLen = value.length;
    value = next;
    input.value = next;

    if (state === 'error') {
      setState('idle');
      if (lastWrong) {
        const hint = attemptsLeft > 0
          ? `<s>${lastWrong}</s> didn't match · ${attemptsLeft} ${attemptsLeft === 1 ? 'attempt' : 'attempts'} left`
          : 'Too many attempts · Request a new code';
        setStatus(hint, false);
      }
    }

    renderDigits(next.length > prevLen ? next.length - 1 : -1);
    if (autoCheck && next.length === length) runVerify(next);
  };

  const enterCode = (code, delayPerDigit = 0) => {
    if (state === 'checking' || state === 'success') return;
    checkToken += 1;
    const clean = code.replace(/\D/g, '').slice(0, length);
    if (!delayPerDigit) {
      input.focus({ preventScroll: true });
      applyValue(clean, { autoCheck: true });
      return;
    }
    applyValue('', { autoCheck: false });
    input.focus({ preventScroll: true });
    [...clean].forEach((_, idx) => {
      setTimeout(() => {
        if (state === 'checking' || state === 'success') return;
        applyValue(clean.slice(0, idx + 1), { autoCheck: true });
      }, (idx + 1) * delayPerDigit);
    });
  };

  const reset = () => {
    checkToken += 1;
    value = '';
    input.value = '';
    attemptsLeft = maxAttempts;
    lastWrong = '';
    setState('idle');
    setStatus('', false);
    startCountdown();
  };

  input.addEventListener('input', () => {
    if (state === 'checking' || state === 'success') {
      input.value = value;
      return;
    }
    // If user starts typing fresh after an error without deleting first, replace old code cleanly.
    if (state === 'error' && input.value.length > length) {
      applyValue(input.value.slice(-1));
      return;
    }
    applyValue(input.value);
  });

  input.addEventListener('keydown', (e) => {
    if (state === 'checking' || state === 'success') return;
    if (state === 'error' && /^[0-9]$/.test(e.key)) {
      e.preventDefault();
      applyValue(e.key);
    } else if (state === 'error' && e.key === 'Backspace') {
      e.preventDefault();
      applyValue('');
    }
  });

  input.addEventListener('paste', (e) => {
    e.preventDefault();
    if (state === 'checking' || state === 'success') return;
    const text = e.clipboardData?.getData('text') ?? '';
    applyValue(text);
  });

  el.querySelector('.otp-fold__stage').addEventListener('click', () => {
    if (state !== 'checking' && state !== 'success') input.focus({ preventScroll: true });
  });

  pasteBtn.addEventListener('click', async () => {
    if (state === 'checking' || state === 'success') return;
    try {
      const text = await navigator.clipboard.readText();
      if (/\d/.test(text)) {
        applyValue(text);
        return;
      }
    } catch {
      // Clipboard API may be blocked in headless or non-HTTPS contexts; demo fallback fills expected code.
    }
    enterCode(expected, 85);
  });

  resendBtn.addEventListener('click', () => {
    if (resendBtn.disabled) return;
    reset();
    setStatus('New code sent', false, 'New verification code sent');
    emit(el, 'otp:resend');
  });

  continueBtn.addEventListener('click', () => {
    emit(el, 'otp:continue', { code: value });
    if (opts.onContinue) opts.onContinue();
  });

  startCountdown();
  renderDigits();

  return {
    reset,
    enterCode,
    get value() { return value; },
    get state() { return state; },
    setTheme(theme) { el.dataset.theme = theme; },
    destroy() { clearInterval(timer); },
  };
}
