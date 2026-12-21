/**
 * OTP Seam Fold
 * Zero-dependency 6-digit verification component driven by a single rAF physics
 * & SVG path-morph timeline — zero layout reflow, seamless capsule fusion,
 * organic spring wind-up, wide red-! error split, and continuous bar-to-check
 * folding morph.
 */

const PASTE_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect x="8" y="4" width="8" height="4" rx="1"/>
  <path d="M16 6h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/>
</svg>`;

const BANG_SVG = `<svg viewBox="0 0 20 26" aria-hidden="true">
  <rect x="7.5" y="1.5" width="5" height="15" rx="2.5" fill="currentColor"/>
  <circle cx="10" cy="22" r="2.7" fill="currentColor"/>
</svg>`;

const emit = (el, name, detail) =>
  el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));

const rmQuery = typeof matchMedia === 'function'
  ? matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false };
const reducedMotion = () => rmQuery.matches;

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

// Smooth cubic bezier evaluator (Newton-Raphson) for GSAP-grade easing curves
function bezier(x1, y1, x2, y2) {
  const sampleX = (u) => ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
  const sampleY = (u) => ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
  const slopeX = (u) => 3 * (1 - 3 * x2 + 3 * x1) * u * u + 2 * (3 * x2 - 6 * x1) * u + 3 * x1;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleX(u) - x;
      const d = slopeX(u);
      if (Math.abs(d) < 1e-6) break;
      u = clamp(u - dx / d);
    }
    return sampleY(u);
  };
}

const easeOutExpo = bezier(0.16, 1, 0.3, 1);
const easeOutBack = bezier(0.22, 1.28, 0.36, 1);
const easeInOutQuart = bezier(0.65, 0, 0.35, 1);
const easeFold = bezier(0.45, 0.02, 0.14, 1);
const easeInQuad = bezier(0.55, 0, 1, 0.45);

const mixColor = (hexA, hexB, t) => {
  const a = [1, 3, 5].map((i) => parseInt(hexA.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(hexB.slice(i, i + 2), 16));
  const k = clamp(t);
  return `rgb(${Math.round(lerp(a[0], b[0], k))}, ${Math.round(lerp(a[1], b[1], k))}, ${Math.round(lerp(a[2], b[2], k))})`;
};

// Base slot X positions inside the 320px coordinate stage when halves are fused (seam at 160)
const BASE_SLOTS = [59, 94, 129, 191, 226, 261];

// Capsule <-> Checkmark exact SVG centerline geometry
const CAP = { lx: 55, ly: 48, cx: 160, cy: 48, rx: 265, ry: 48, sw: 54 };
const CHK = { lx: 132, ly: 48, cx: 151, cy: 67, rx: 192, ry: 25, sw: 8.5 };

export function otpSeamFold(el, opts = {}) {
  const length = 6;
  const expected = opts.code ?? el.dataset.code ?? '482916';
  const target = opts.target ?? el.dataset.target ?? '+91 98••• ••821';
  const maxAttempts = +(opts.attempts ?? el.dataset.attempts ?? 3);
  const checkDelay = +(opts.checkDelay ?? el.dataset.checkDelay ?? 1850);
  const resendSeconds = +(opts.resendSeconds ?? el.dataset.resendSeconds ?? 30);
  const verifyFn = opts.verify ?? (async (val) => val === expected);
  const uid = `otp-grad-${Math.random().toString(36).slice(2, 8)}`;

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
      <div class="otp-fold__scene" aria-hidden="true">
        <svg class="otp-fold__svg" viewBox="0 0 320 96">
          <defs>
            <linearGradient id="${uid}" gradientUnits="userSpaceOnUse" x1="120" y1="74" x2="205" y2="18">
              <stop class="otp-fold__g0" offset="0%" stop-color="#0c0c0f"/>
              <stop class="otp-fold__g1" offset="50%" stop-color="#0c0c0f"/>
              <stop class="otp-fold__g2" offset="100%" stop-color="#0c0c0f"/>
            </linearGradient>
          </defs>
          <circle class="otp-fold__halo" cx="160" cy="48" r="46"/>
          <path class="otp-fold__morph-shadow" stroke-width="54" d="M 55 48 Q 160 48 265 48"/>
          <path class="otp-fold__morph" stroke="url(#${uid})" stroke-width="54" d="M 55 48 L 160 48 L 265 48"/>
        </svg>

        <div class="otp-fold__half otp-fold__half--left"></div>
        <div class="otp-fold__half otp-fold__half--right"></div>
        <div class="otp-fold__focus-dot"></div>

        <div class="otp-fold__digits">
          ${Array.from({ length }, () => `
            <span class="otp-fold__slot">
              <span class="otp-fold__placeholder"></span>
              <span class="otp-fold__glyph"></span>
              <span class="otp-fold__caret"></span>
            </span>`).join('')}
        </div>

        <div class="otp-fold__seam">
          <span class="otp-fold__dash"></span>
          <span class="otp-fold__dot"></span>
          <span class="otp-fold__bang">${BANG_SVG}</span>
        </div>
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
  const scene = el.querySelector('.otp-fold__scene');
  const leftHalf = el.querySelector('.otp-fold__half--left');
  const rightHalf = el.querySelector('.otp-fold__half--right');
  const focusDot = el.querySelector('.otp-fold__focus-dot');
  const morphPath = el.querySelector('.otp-fold__morph');
  const morphShadow = el.querySelector('.otp-fold__morph-shadow');
  const halo = el.querySelector('.otp-fold__halo');
  const stop0 = el.querySelector('.otp-fold__g0');
  const stop1 = el.querySelector('.otp-fold__g1');
  const stop2 = el.querySelector('.otp-fold__g2');
  const slots = [...el.querySelectorAll('.otp-fold__slot')];
  const dash = el.querySelector('.otp-fold__dash');
  const dot = el.querySelector('.otp-fold__dot');
  const bang = el.querySelector('.otp-fold__bang');
  const statusEl = el.querySelector('.otp-fold__status');
  const srEl = el.querySelector('.otp-fold__sr');
  const pasteBtn = el.querySelector('.otp-fold__paste');
  const resendBtn = el.querySelector('.otp-fold__resend');
  const continueBtn = el.querySelector('.otp-fold__continue');

  const getPalette = () => {
    const dark = el.dataset.theme === 'dark';
    return {
      pillBg: dark ? '#1f2026' : '#f1f1f4',
      activeBg: dark ? '#f5f5f7' : '#0c0c0f',
      ink: dark ? '#f5f5f7' : '#0c0c0f',
      activeInk: dark ? '#0c0c0f' : '#ffffff',
      success: dark ? '#22c55e' : '#16a34a',
      success2: dark ? '#4ade80' : '#22c55e',
      danger: dark ? '#ff3b5c' : '#e11d48',
    };
  };

  let value = '';
  let state = 'idle';
  let attemptsLeft = maxAttempts;
  let lastWrong = '';
  let checkToken = 0;
  let timer = 0;
  let seconds = resendSeconds;
  let rafId = 0;
  let phaseStart = 0;
  let lastFrame = 0;

  // Live animated state (continuous across transitions — zero snapping!)
  const anim = {
    split: 8,         // px offset of each half from fused seam (idle=8, check=0, error=17)
    leftRot: 0,       // deg tilt during elastic hinge
    rightRot: 0,
    leftScaleY: 1,
    rightScaleY: 1,
    halfOpacity: 1,
    darkMix: 0,       // 0=light pill, 1=obsidian active pill
    morphOpacity: 0,  // 0=separate halves, 1=single curved SVG capsule
    shadowOpacity: 0,
    windBow: 0,       // px curved arch downward at seam while checking
    windScaleX: 1,
    windScaleY: 1,
    sceneX: 0,        // damped recoil shake
    sceneScale: 1,    // celebratory settle pop on verify
    dashOpacity: 1,
    dashScale: 1,
    dotOpacity: 0,
    dotScale: 0.4,
    bangOpacity: 0,
    bangY: 14,
    bangScale: 0.35,
    focusX: BASE_SLOTS[0] - 8,
    focusTargetX: BASE_SLOTS[0] - 8,
    focusVel: 0,
    focusOpacity: 0,
    focused: false,
    checkPhase: 0,    // continuous wind-up wave angle
    foldT: 0,         // 0=capsule, 1=checkmark
    colorSweep: 0,    // 0=black, 1=green
    haloT: 0,
  };

  // Snapshot when switching phase so every transition starts from the exact current pose
  let snap = { ...anim };
  const snapshot = () => { snap = { ...anim }; phaseStart = performance.now(); };

  const applyFrame = () => {
    const pal = getPalette();

    // Scene horizontal recoil shake (error) & celebratory pop (success)
    scene.style.transform = `translate3d(${anim.sceneX.toFixed(2)}px, 0, 0) scale(${anim.sceneScale.toFixed(4)})`;

    // Two pill halves (pure transform + opacity + color — zero width/height/gap reflow!)
    const bg = mixColor(pal.pillBg, pal.activeBg, anim.darkMix);
    leftHalf.style.opacity = anim.halfOpacity.toFixed(3);
    rightHalf.style.opacity = anim.halfOpacity.toFixed(3);
    leftHalf.style.backgroundColor = bg;
    rightHalf.style.backgroundColor = bg;
    leftHalf.style.transform = `translate3d(${(-anim.split).toFixed(2)}px, 0, 0) rotate(${anim.leftRot.toFixed(2)}deg) scaleY(${anim.leftScaleY.toFixed(3)})`;
    rightHalf.style.transform = `translate3d(${anim.split.toFixed(2)}px, 0, 0) rotate(${anim.rightRot.toFixed(2)}deg) scaleY(${anim.rightScaleY.toFixed(3)})`;

    // Unified SVG capsule / checkmark path
    const f = anim.foldT;
    const bow = anim.windBow * (1 - f);
    const sx = anim.windScaleX;
    const sy = anim.windScaleY;

    // Interpolate capsule endpoints -> checkmark endpoints with subtle curved flex while checking
    const lx = lerp(160 + (CAP.lx - 160) * sx, CHK.lx, f);
    const ly = lerp(CAP.ly - bow * 0.25, CHK.ly, f);
    const cx = lerp(CAP.cx, CHK.cx, f);
    const cy = lerp(CAP.cy + bow, CHK.cy, f);
    const rx = lerp(160 + (CAP.rx - 160) * sx, CHK.rx, f);
    const ry = lerp(CAP.ry - bow * 0.25, CHK.ry, f);
    const sw = lerp(CAP.sw * sy, CHK.sw, easeOutExpo(f));

    // Quadratic curve gives authentic rubber bow during checking, sharp elbow during checkmark fold
    const pathD = f < 0.04
      ? `M ${lx.toFixed(2)} ${ly.toFixed(2)} Q ${cx.toFixed(2)} ${(cy + bow * 0.6).toFixed(2)} ${rx.toFixed(2)} ${ry.toFixed(2)}`
      : `M ${lx.toFixed(2)} ${ly.toFixed(2)} L ${cx.toFixed(2)} ${cy.toFixed(2)} L ${rx.toFixed(2)} ${ry.toFixed(2)}`;

    morphPath.setAttribute('d', pathD);
    morphPath.style.strokeWidth = `${sw.toFixed(2)}px`;
    morphPath.style.opacity = anim.morphOpacity.toFixed(3);

    morphShadow.setAttribute('d', pathD);
    morphShadow.style.strokeWidth = `${sw.toFixed(2)}px`;
    morphShadow.style.opacity = anim.shadowOpacity.toFixed(3);

    // Liquid green pour sweeping straight from the hinge outward along the folded bars
    const sweep = anim.colorSweep;
    const c0 = mixColor(pal.activeBg, pal.success, clamp(sweep * 1.9));
    const c1 = mixColor(pal.activeBg, pal.success, clamp(sweep * 1.5 - 0.15));
    const c2 = mixColor(pal.activeBg, pal.success2, clamp(sweep * 1.35 - 0.28));
    stop0.setAttribute('stop-color', c0);
    stop1.setAttribute('stop-color', c1);
    stop2.setAttribute('stop-color', c2);

    // Subtle halo bloom behind the checkmark
    const h = anim.haloT;
    halo.style.opacity = (Math.sin(clamp(h) * Math.PI) * 0.5).toFixed(3);
    halo.style.transform = `scale(${(0.4 + easeOutExpo(h) * 1.1).toFixed(3)})`;

    // Sliding active focus bubble
    focusDot.style.opacity = anim.focusOpacity.toFixed(3);
    focusDot.style.transform = `translate3d(${anim.focusX.toFixed(2)}px, 0, 0)`;

    // Digits ride their half smoothly, invert color with pill, and pour staggered into the hinge on success
    const digitColor = mixColor(pal.ink, pal.activeInk, anim.darkMix);
    slots.forEach((slot, i) => {
      const isLeft = i < 3;
      const sideSign = isLeft ? -1 : 1;
      const distFromSeam = isLeft ? 2 - i : i - 3; // 0 (inner) -> 2 (outer)
      const pourDelay = distFromSeam * 0.1;
      const pourT = clamp((f - pourDelay) / 0.55);
      const pe = easeInQuad(pourT);

      // Slight horizontal compression during wind-up so digits cling to the curved rubber pill
      const baseOffset = BASE_SLOTS[i] - 160;
      const windX = 160 + baseOffset * lerp(1, sx, anim.morphOpacity);
      const splitShift = sideSign * anim.split;
      const rotRad = ((isLeft ? anim.leftRot : anim.rightRot) * Math.PI) / 180;
      const hingeY = Math.sin(rotRad) * (isLeft ? baseOffset : baseOffset) + (anim.morphOpacity * bow * (1 - distFromSeam * 0.35) * 0.55);

      const x = lerp(windX + splitShift, 151, pe);
      const y = lerp(hingeY, 64, pe);
      const sc = lerp(1, 0.2, pe);
      const op = clamp(1 - pourT * 1.35);

      slot.style.color = digitColor;
      slot.style.opacity = op.toFixed(3);
      slot.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${sc.toFixed(3)})`;
    });

    // Seam elements: dash, pulsing white checking dot, red "!"
    dash.style.opacity = anim.dashOpacity.toFixed(3);
    dash.style.transform = `scale(${anim.dashScale.toFixed(3)})`;

    dot.style.opacity = anim.dotOpacity.toFixed(3);
    dot.style.transform = `translate3d(0, ${(bow * 0.65).toFixed(2)}px, 0) scale(${anim.dotScale.toFixed(3)})`;

    bang.style.color = pal.danger;
    bang.style.opacity = anim.bangOpacity.toFixed(3);
    bang.style.transform = `translate3d(0, ${anim.bangY.toFixed(2)}px, 0) scale(${anim.bangScale.toFixed(3)})`;
  };

  const stepFocusSpring = (dt) => {
    const k = 380;
    const d = 30;
    const force = -k * (anim.focusX - anim.focusTargetX) - d * anim.focusVel;
    anim.focusVel += force * dt;
    anim.focusX += anim.focusVel * dt;
    return Math.abs(anim.focusVel) > 0.05 || Math.abs(anim.focusX - anim.focusTargetX) > 0.05;
  };

  const ensureLoop = () => {
    if (rafId) return;
    lastFrame = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - lastFrame) / 1000, 1 / 24);
      lastFrame = now;
      const elapsed = now - phaseStart;
      let keepRunning = false;

      if (reducedMotion()) {
        if (state === 'idle') {
          Object.assign(anim, { split: 8, leftRot: 0, rightRot: 0, halfOpacity: 1, darkMix: 0, morphOpacity: 0, shadowOpacity: 0, windBow: 0, windScaleX: 1, windScaleY: 1, sceneX: 0, sceneScale: 1, dashOpacity: 1, dashScale: 1, dotOpacity: 0, bangOpacity: 0, foldT: 0, colorSweep: 0, haloT: 0 });
        } else if (state === 'checking') {
          Object.assign(anim, { split: 0, leftRot: 0, rightRot: 0, halfOpacity: 0, darkMix: 1, morphOpacity: 1, shadowOpacity: 0.7, windBow: 0, windScaleX: 1, windScaleY: 1, sceneX: 0, sceneScale: 1, dashOpacity: 0, dotOpacity: 1, dotScale: 1, bangOpacity: 0, foldT: 0, colorSweep: 0, haloT: 0 });
        } else if (state === 'error') {
          Object.assign(anim, { split: 17, leftRot: 0, rightRot: 0, halfOpacity: 1, darkMix: 0, morphOpacity: 0, shadowOpacity: 0, windBow: 0, windScaleX: 1, windScaleY: 1, sceneX: 0, sceneScale: 1, dashOpacity: 0, dotOpacity: 0, bangOpacity: 1, bangY: 0, bangScale: 1, foldT: 0, colorSweep: 0, haloT: 0 });
        } else if (state === 'success') {
          Object.assign(anim, { split: 0, halfOpacity: 0, darkMix: 1, morphOpacity: 1, shadowOpacity: 0, windBow: 0, windScaleX: 1, windScaleY: 1, sceneX: 0, sceneScale: 1, dashOpacity: 0, dotOpacity: 0, bangOpacity: 0, foldT: 1, colorSweep: 1, haloT: 0 });
        }
        anim.focusX = anim.focusTargetX;
        anim.focusOpacity = state === 'idle' && anim.focused && value.length < length ? 1 : 0;
        applyFrame();
        rafId = 0;
        return;
      }

      if (state === 'idle') {
        const t = easeOutExpo(clamp(elapsed / 420));
        anim.split = lerp(snap.split, 8, t);
        anim.leftRot = lerp(snap.leftRot, 0, t);
        anim.rightRot = lerp(snap.rightRot, 0, t);
        anim.leftScaleY = lerp(snap.leftScaleY, 1, t);
        anim.rightScaleY = lerp(snap.rightScaleY, 1, t);
        anim.halfOpacity = lerp(snap.halfOpacity, 1, clamp(elapsed / 160));
        anim.darkMix = lerp(snap.darkMix, 0, t);
        anim.morphOpacity = lerp(snap.morphOpacity, 0, clamp(elapsed / 180));
        anim.shadowOpacity = lerp(snap.shadowOpacity, 0, clamp(elapsed / 180));
        anim.windBow = lerp(snap.windBow, 0, t);
        anim.windScaleX = lerp(snap.windScaleX, 1, t);
        anim.windScaleY = lerp(snap.windScaleY, 1, t);
        anim.sceneX = lerp(snap.sceneX, 0, t);
        anim.sceneScale = lerp(snap.sceneScale, 1, t);
        anim.dashOpacity = lerp(snap.dashOpacity, 1, clamp(elapsed / 280));
        anim.dashScale = lerp(snap.dashScale, 1, t);
        anim.dotOpacity = lerp(snap.dotOpacity, 0, clamp(elapsed / 160));
        anim.bangOpacity = lerp(snap.bangOpacity, 0, clamp(elapsed / 180));
        anim.bangY = lerp(snap.bangY, 10, t);
        anim.bangScale = lerp(snap.bangScale, 0.35, t);
        anim.foldT = lerp(snap.foldT, 0, t);
        anim.colorSweep = lerp(snap.colorSweep, 0, t);
        anim.haloT = 0;

        const targetFocusOp = anim.focused && value.length < length ? 1 : 0;
        anim.focusOpacity = lerp(anim.focusOpacity, targetFocusOp, clamp(dt * 12));
        const movingFocus = stepFocusSpring(dt);
        if (elapsed < 440 || movingFocus || Math.abs(anim.focusOpacity - targetFocusOp) > 0.01) {
          keepRunning = true;
        }
      } else if (state === 'checking') {
        keepRunning = true;
        // Phase A (0-480ms): unhurried staggered elastic hinge pull inward while inverting to black
        const pull = easeOutExpo(clamp(elapsed / 420));
        const tiltWave = Math.sin(clamp(elapsed / 480) * Math.PI);
        const welded = elapsed >= 480;

        anim.split = lerp(snap.split, 0, pull);
        anim.leftRot = welded ? 0 : 2.0 * tiltWave;
        anim.rightRot = welded ? 0 : -5.8 * tiltWave;
        anim.darkMix = lerp(snap.darkMix, 1, easeOutExpo(clamp(elapsed / 400)));
        anim.leftScaleY = 1;
        anim.rightScaleY = 1;

        // Clean zero-ghost handover to single seamless SVG capsule the exact frame halves sit level
        anim.morphOpacity = welded ? 1 : 0;
        anim.halfOpacity = welded ? 0 : 1;
        anim.shadowOpacity = welded ? 0.72 : 0;

        // Phase B (480ms+): calm, weighty spring wind-up bow + horizontal coil
        const wAmt = welded ? easeOutExpo(clamp((elapsed - 480) / 380)) : 0;
        if (welded) anim.checkPhase += dt * 3.4;
        const coil = (1 - Math.cos(anim.checkPhase)) * 0.5;
        anim.windBow = wAmt * (3.2 + coil * 4.8);
        anim.windScaleX = lerp(1, 0.945, wAmt * coil);
        anim.windScaleY = lerp(1, 1.03, wAmt * coil);

        anim.sceneX = lerp(snap.sceneX, 0, pull);
        anim.sceneScale = lerp(snap.sceneScale, 1, pull);
        anim.dashOpacity = lerp(snap.dashOpacity, 0, clamp(elapsed / 240));
        anim.dashScale = lerp(snap.dashScale, 0.2, clamp(elapsed / 280));
        anim.dotOpacity = lerp(snap.dotOpacity, 1, clamp((elapsed - 300) / 240));
        anim.dotScale = welded ? 0.9 + coil * 0.32 : 0.6;
        anim.bangOpacity = lerp(snap.bangOpacity, 0, clamp(elapsed / 140));
        anim.focusOpacity = lerp(anim.focusOpacity, 0, clamp(dt * 14));
        anim.foldT = 0;
        anim.colorSweep = 0;
      } else if (state === 'error') {
        // Phase A (0-110ms): un-bow curved capsule straight, then clean swap back to two halves
        const unbow = easeOutExpo(clamp(elapsed / 110));
        const splitElapsed = Math.max(0, elapsed - 95);
        const openT = easeOutBack(clamp(splitElapsed / 500));
        const colorT = easeOutExpo(clamp(splitElapsed / 420));
        const bangT = easeOutBack(clamp((splitElapsed - 80) / 460));
        const shakeDecay = Math.exp(-splitElapsed / 180);
        const shake = splitElapsed > 0 && splitElapsed < 680 ? Math.sin(splitElapsed * 0.032) * 7.5 * shakeDecay : 0;
        const recoilWave = splitElapsed > 0 && splitElapsed < 480 ? Math.sin(clamp(splitElapsed / 460) * Math.PI) : 0;
        const snapped = elapsed >= 105;

        anim.windBow = lerp(snap.windBow, 0, unbow);
        anim.windScaleX = lerp(snap.windScaleX, 1, unbow);
        anim.windScaleY = lerp(snap.windScaleY, 1, unbow);
        anim.morphOpacity = snapped ? 0 : 1;
        anim.shadowOpacity = snapped ? 0 : lerp(snap.shadowOpacity, 0, unbow);
        anim.halfOpacity = snapped ? 1 : 0;
        anim.split = snapped ? lerp(0, 17, openT) : 0;
        anim.leftRot = snapped ? -recoilWave * 2.0 : 0;
        anim.rightRot = snapped ? recoilWave * 2.0 : 0;
        anim.darkMix = snapped ? lerp(snap.darkMix, 0, colorT) : 1;
        anim.sceneX = shake;
        anim.sceneScale = 1;
        anim.dashOpacity = 0;
        anim.dotOpacity = lerp(snap.dotOpacity, 0, clamp(elapsed / 100));
        anim.bangOpacity = snapped ? lerp(0, 1, clamp((splitElapsed - 60) / 220)) : 0;
        anim.bangY = lerp(16, 0, bangT);
        anim.bangScale = lerp(0.32, 1, bangT);
        anim.focusOpacity = 0;
        if (elapsed < 820) keepRunning = true;
      } else if (state === 'success') {
        // Luxurious continuous fold: curved black bar -> emerald checkmark + liquid sweep + soft halo
        const lockT = easeOutExpo(clamp(elapsed / 160));
        const foldRaw = clamp((elapsed - 80) / 760);
        const foldE = easeFold(foldRaw);
        const sweepE = easeOutExpo(clamp((elapsed - 220) / 680));
        const haloRaw = clamp((elapsed - 520) / 920);

        anim.morphOpacity = 1;
        anim.halfOpacity = 0;
        anim.shadowOpacity = lerp(snap.shadowOpacity, 0, clamp(elapsed / 320));
        anim.darkMix = 1;
        anim.windBow = lerp(snap.windBow, 0, lockT);
        anim.windScaleX = lerp(snap.windScaleX, 1, lockT);
        anim.windScaleY = lerp(snap.windScaleY, 1, lockT);
        anim.sceneX = 0;
        anim.dashOpacity = 0;
        anim.dotOpacity = lerp(snap.dotOpacity, 0, clamp(elapsed / 180));
        anim.bangOpacity = 0;
        anim.focusOpacity = 0;

        // Subtle celebratory overshoot pop right as the checkmark locks in
        const pop = elapsed > 660 ? Math.sin(clamp((elapsed - 660) / 360) * Math.PI) * 0.07 : 0;
        anim.foldT = foldE;
        anim.colorSweep = sweepE;
        anim.haloT = haloRaw;
        anim.sceneScale = 1 + pop;
        applyFrame();
        if (elapsed < 1520) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        anim.haloT = 0;
        anim.sceneScale = 1;
        applyFrame();
        rafId = 0;
        return;
      }

      applyFrame();
      rafId = keepRunning ? requestAnimationFrame(tick) : 0;
    };
    rafId = requestAnimationFrame(tick);
  };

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

  const renderDigits = () => {
    const activeIdx = Math.min(value.length, length - 1);
    const sideShift = activeIdx < 3 ? -8 : 8;
    anim.focusTargetX = BASE_SLOTS[activeIdx] + sideShift;

    slots.forEach((slot, i) => {
      const ch = value[i] ?? '';
      const glyph = slot.querySelector('.otp-fold__glyph');
      slot.classList.toggle('has-val', Boolean(ch));
      slot.classList.toggle('is-active', state === 'idle' && i === activeIdx && !ch);
      if (glyph.textContent !== ch) glyph.textContent = ch;
    });
    ensureLoop();
  };

  const setState = (next) => {
    if (state === next) return;
    state = next;
    el.dataset.state = next;
    snapshot();
    renderDigits();
    ensureLoop();
  };

  const runVerify = async (code) => {
    const token = ++checkToken;
    // Brief 220ms beat so the user clearly sees the 6th digit pop before the halves fuse
    await new Promise((r) => setTimeout(r, reducedMotion() ? 0 : 220));
    if (token !== checkToken) return;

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

    renderDigits();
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

  input.addEventListener('focus', () => { anim.focused = true; ensureLoop(); });
  input.addEventListener('blur', () => { anim.focused = false; ensureLoop(); });

  input.addEventListener('input', () => {
    if (state === 'checking' || state === 'success') {
      input.value = value;
      return;
    }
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
      // Clipboard API may be unavailable; demo fallback types expected code.
    }
    enterCode(expected, 130);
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
  applyFrame();

  return {
    reset,
    enterCode,
    get value() { return value; },
    get state() { return state; },
    setTheme(theme) { el.dataset.theme = theme; applyFrame(); },
    destroy() { clearInterval(timer); cancelAnimationFrame(rafId); },
  };
}
