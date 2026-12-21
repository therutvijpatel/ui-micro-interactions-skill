/**
 * OTP Seam Fold
 * Zero-dependency, zero-blur SVG vector engine matching every frame of the
 * @starloom.in verification choreography at locked 60/120 fps:
 *
 * 1. Typing: each 3-digit half smoothly turns obsidian the instant its 3 digits fill.
 * 2. Checking: right half tilts up (-5.8°), settles level, halves kiss & fuse into
 *    one continuous bar with a sweeping gloss sheen and gentle bow wind-up.
 * 3. Wrong code: black halves split wide with a springing red "!", then black drains
 *    outward toward the pill ends revealing readable light pills & dark digits.
 * 4. Right code: a green seed dot pops at the seam, both arms fold to ±45° with the
 *    digits rotating & riding into the shrinking V-bars, then emerald pours outward
 *    from the elbow into a crisp checkmark surrounded by a hairline ring.
 */

const PASTE_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect x="8" y="4" width="8" height="4" rx="1"/>
  <path d="M16 6h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/>
</svg>`;

const emit = (el, name, detail) =>
  el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));

const rmQuery = typeof matchMedia === 'function'
  ? matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false };
const reducedMotion = () => rmQuery.matches;

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

function bezier(x1, y1, x2, y2) {
  const sx = (u) => ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
  const sy = (u) => ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
  const dx = (u) => 3 * (1 - 3 * x2 + 3 * x1) * u * u + 2 * (3 * x2 - 6 * x1) * u + 3 * x1;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 6; i++) {
      const err = sx(u) - x;
      const d = dx(u);
      if (Math.abs(d) < 1e-6) break;
      u = clamp(u - err / d);
    }
    return sy(u);
  };
}

const easeOutExpo = bezier(0.16, 1, 0.3, 1);
const easeOutCubic = bezier(0.33, 1, 0.68, 1);
const easeInOutCubic = bezier(0.65, 0, 0.35, 1);
const easeOutBack = bezier(0.22, 1.24, 0.36, 1);
const easeFold = bezier(0.42, 0, 0.16, 1);

// Stage coordinates: 320 x 108, center seam at (160, 54).
const CX = 160;
const CY = 54;
const ARM_W = 132;
const ARM_H = 54;
// Digit offsets inside each arm relative to its inner seam edge (x = 0)
const LEFT_OFFSETS = [-102, -66, -30];
const RIGHT_OFFSETS = [30, 66, 102];

// Checkmark final arm geometry around elbow (ECX, ECY)
const ECX = 149;
const ECY = 74;
const CHK_L_LEN = 32;  // short left arm length (elbow -> tip)
const CHK_R_LEN = 66;  // long right arm length (elbow -> tip)
const CHK_L_ANG = 45;  // deg: left arm swings down-right to elbow
const CHK_R_ANG = -49; // deg: right arm swings up-right from elbow
const CHK_H = 8.5;

// Build a rounded pill half whose outer cap is always a semicircle (r = h/2)
// and whose inner edge radius morphs smoothly from r = h/2 -> rInner (0 when fused).
function pillPath(x0, x1, y, h, rOuter, rInner, side) {
  const halfH = h / 2;
  const ro = Math.min(rOuter, halfH, Math.abs(x1 - x0) / 2);
  const ri = Math.min(rInner, halfH, Math.abs(x1 - x0) / 2);
  const top = y - halfH;
  const bot = y + halfH;
  if (side === 'left') {
    // left edge outer (ro), right edge inner (ri)
    return `M ${(x0 + ro).toFixed(2)} ${top.toFixed(2)}
      L ${(x1 - ri).toFixed(2)} ${top.toFixed(2)}
      A ${ri.toFixed(2)} ${ri.toFixed(2)} 0 0 1 ${x1.toFixed(2)} ${(top + ri).toFixed(2)}
      L ${x1.toFixed(2)} ${(bot - ri).toFixed(2)}
      A ${ri.toFixed(2)} ${ri.toFixed(2)} 0 0 1 ${(x1 - ri).toFixed(2)} ${bot.toFixed(2)}
      L ${(x0 + ro).toFixed(2)} ${bot.toFixed(2)}
      A ${ro.toFixed(2)} ${ro.toFixed(2)} 0 0 1 ${x0.toFixed(2)} ${(bot - ro).toFixed(2)}
      L ${x0.toFixed(2)} ${(top + ro).toFixed(2)}
      A ${ro.toFixed(2)} ${ro.toFixed(2)} 0 0 1 ${(x0 + ro).toFixed(2)} ${top.toFixed(2)} Z`;
  }
  // right half: left edge inner (ri), right edge outer (ro)
  return `M ${(x0 + ri).toFixed(2)} ${top.toFixed(2)}
    L ${(x1 - ro).toFixed(2)} ${top.toFixed(2)}
    A ${ro.toFixed(2)} ${ro.toFixed(2)} 0 0 1 ${x1.toFixed(2)} ${(top + ro).toFixed(2)}
    L ${x1.toFixed(2)} ${(bot - ro).toFixed(2)}
    A ${ro.toFixed(2)} ${ro.toFixed(2)} 0 0 1 ${(x1 - ro).toFixed(2)} ${bot.toFixed(2)}
    L ${(x0 + ri).toFixed(2)} ${bot.toFixed(2)}
    A ${ri.toFixed(2)} ${ri.toFixed(2)} 0 0 1 ${x0.toFixed(2)} ${(bot - ri).toFixed(2)}
    L ${x0.toFixed(2)} ${(top + ri).toFixed(2)}
    A ${ri.toFixed(2)} ${ri.toFixed(2)} 0 0 1 ${(x0 + ri).toFixed(2)} ${top.toFixed(2)} Z`;
}

export function otpSeamFold(el, opts = {}) {
  const length = 6;
  const expected = opts.code ?? el.dataset.code ?? '482916';
  const target = opts.target ?? el.dataset.target ?? '+91 98••• ••821';
  const maxAttempts = +(opts.attempts ?? el.dataset.attempts ?? 3);
  const checkDelay = +(opts.checkDelay ?? el.dataset.checkDelay ?? 1750);
  const resendSeconds = +(opts.resendSeconds ?? el.dataset.resendSeconds ?? 30);
  const verifyFn = opts.verify ?? (async (val) => val === expected);
  const uid = `otp-${Math.random().toString(36).slice(2, 8)}`;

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
      <svg class="otp-fold__svg" viewBox="0 0 320 108" aria-hidden="true">
        <defs>
          <clipPath id="${uid}-lclip"><path class="otp-fold__lclip-p"/></clipPath>
          <clipPath id="${uid}-rclip"><path class="otp-fold__rclip-p"/></clipPath>
          <linearGradient id="${uid}-sheen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
            <stop offset="50%" stop-color="#ffffff" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
          </linearGradient>
        </defs>

        <!-- Whole scene group (recoil shake + subtle checkmark settle pop) -->
        <g class="otp-fold__scene">
          <!-- Crisp hairline ring drawn around the final checkmark (zero blur!) -->
          <circle class="otp-fold__ring" cx="${CX}" cy="52" r="42" fill="none" stroke-width="1.2"/>

          <!-- Seamless joint bridge BEHIND the arms so digits are never occluded -->
          <path class="otp-fold__bridge" fill="none" stroke-linecap="round" stroke-linejoin="round"/>

          <!-- Left arm (light base, sliding dark fill clipped inside, digits rotate with arm) -->
          <g class="otp-fold__arm-l">
            <path class="otp-fold__sh-l" fill="rgba(0,0,0,0.06)"/>
            <path class="otp-fold__bg-l"/>
            <g clip-path="url(#${uid}-lclip)">
              <rect class="otp-fold__dark-l" y="-30" height="60"/>
              <rect class="otp-fold__sheen-l" y="-30" width="90" height="60" fill="url(#${uid}-sheen)"/>
              <!-- Digits rendered twice? No: one crisp layer clipped smoothly to dark curtain! -->
              <g class="otp-fold__digits-l-light">
                ${LEFT_OFFSETS.map((x) => `
                  <g class="otp-fold__d" transform="translate(${x}, 0)">
                    <circle class="otp-fold__ph" r="2.6"/>
                    <text class="otp-fold__digit-text otp-fold__t-light"></text>
                  </g>`).join('')}
              </g>
            </g>
            <!-- White digits clipped strictly to the dark sliding curtain -->
            <clipPath id="${uid}-ldark"><rect class="otp-fold__dark-clip-l" y="-30" height="60"/></clipPath>
            <g clip-path="url(#${uid}-ldark)" class="otp-fold__digits-l-dark">
              ${LEFT_OFFSETS.map((x) => `
                <g class="otp-fold__dw" transform="translate(${x}, 0)">
                  <text class="otp-fold__digit-text otp-fold__t-dark"></text>
                </g>`).join('')}
            </g>
            <circle class="otp-fold__focus-l" cy="0" r="14" fill="none" stroke-width="1.4"/>
            <rect class="otp-fold__caret otp-fold__caret-l" width="1.6" height="20" y="-10" rx="0.8"/>
          </g>

          <!-- Right arm -->
          <g class="otp-fold__arm-r">
            <path class="otp-fold__sh-r" fill="rgba(0,0,0,0.06)"/>
            <path class="otp-fold__bg-r"/>
            <g clip-path="url(#${uid}-rclip)">
              <rect class="otp-fold__dark-r" y="-30" height="60"/>
              <rect class="otp-fold__sheen-r" y="-30" width="90" height="60" fill="url(#${uid}-sheen)"/>
              <g class="otp-fold__digits-r-light">
                ${RIGHT_OFFSETS.map((x) => `
                  <g class="otp-fold__d" transform="translate(${x}, 0)">
                    <circle class="otp-fold__ph" r="2.6"/>
                    <text class="otp-fold__digit-text otp-fold__t-light"></text>
                  </g>`).join('')}
              </g>
            </g>
            <clipPath id="${uid}-rdark"><rect class="otp-fold__dark-clip-r" y="-30" height="60"/></clipPath>
            <g clip-path="url(#${uid}-rdark)" class="otp-fold__digits-r-dark">
              ${RIGHT_OFFSETS.map((x) => `
                <g class="otp-fold__dw" transform="translate(${x}, 0)">
                  <text class="otp-fold__digit-text otp-fold__t-dark"></text>
                </g>`).join('')}
            </g>
            <circle class="otp-fold__focus-r" cy="0" r="14" fill="none" stroke-width="1.4"/>
            <rect class="otp-fold__caret otp-fold__caret-r" width="1.6" height="20" y="-10" rx="0.8"/>
          </g>

          <!-- Green-pour checkmark arms (exact same geometry!) -->
          <path class="otp-fold__pour-l" fill="none" stroke-linecap="round" pathLength="100"/>
          <path class="otp-fold__pour-r" fill="none" stroke-linecap="round" pathLength="100"/>

          <!-- Seam elements: dash -> white dot -> green seed dot -> red "!" -->
          <rect class="otp-fold__dash" x="${CX - 5}" y="${CY - 1}" width="10" height="2" rx="1"/>
          <circle class="otp-fold__dot" cx="${CX}" cy="${CY}" r="2.7"/>
          <g class="otp-fold__bang">
            <rect x="-2.5" y="-13" width="5" height="15" rx="2.5"/>
            <circle cx="0" cy="8.2" r="2.7"/>
          </g>
        </g>
      </svg>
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
  const ring = el.querySelector('.otp-fold__ring');
  const armL = el.querySelector('.otp-fold__arm-l');
  const armR = el.querySelector('.otp-fold__arm-r');
  const shL = el.querySelector('.otp-fold__sh-l');
  const shR = el.querySelector('.otp-fold__sh-r');
  const bgL = el.querySelector('.otp-fold__bg-l');
  const bgR = el.querySelector('.otp-fold__bg-r');
  const lclipP = el.querySelector('.otp-fold__lclip-p');
  const rclipP = el.querySelector('.otp-fold__rclip-p');
  const darkL = el.querySelector('.otp-fold__dark-l');
  const darkR = el.querySelector('.otp-fold__dark-r');
  const darkClipL = el.querySelector('.otp-fold__dark-clip-l');
  const darkClipR = el.querySelector('.otp-fold__dark-clip-r');
  const sheenL = el.querySelector('.otp-fold__sheen-l');
  const sheenR = el.querySelector('.otp-fold__sheen-r');
  const focusL = el.querySelector('.otp-fold__focus-l');
  const focusR = el.querySelector('.otp-fold__focus-r');
  const caretL = el.querySelector('.otp-fold__caret-l');
  const caretR = el.querySelector('.otp-fold__caret-r');
  const bridge = el.querySelector('.otp-fold__bridge');
  const pourL = el.querySelector('.otp-fold__pour-l');
  const pourR = el.querySelector('.otp-fold__pour-r');
  const dash = el.querySelector('.otp-fold__dash');
  const dot = el.querySelector('.otp-fold__dot');
  const bang = el.querySelector('.otp-fold__bang');
  const dLight = [...el.querySelectorAll('.otp-fold__d')];
  const tLight = [...el.querySelectorAll('.otp-fold__t-light')];
  const dwNodes = [...el.querySelectorAll('.otp-fold__dw')];
  const tDark = [...el.querySelectorAll('.otp-fold__t-dark')];
  const phNodes = [...el.querySelectorAll('.otp-fold__ph')];
  const statusEl = el.querySelector('.otp-fold__status');
  const srEl = el.querySelector('.otp-fold__sr');
  const pasteBtn = el.querySelector('.otp-fold__paste');
  const resendBtn = el.querySelector('.otp-fold__resend');
  const continueBtn = el.querySelector('.otp-fold__continue');

  const getPalette = () => {
    const dark = el.dataset.theme === 'dark';
    return {
      pillBg: dark ? '#1f2026' : '#f1f1f4',
      pillRing: dark ? 'rgba(255,255,255,0.1)' : 'rgba(12,12,15,0.085)',
      activeBg: dark ? '#f5f5f7' : '#0c0c0f',
      ink: dark ? '#f5f5f7' : '#0c0c0f',
      activeInk: dark ? '#0c0c0f' : '#ffffff',
      dash: dark ? 'rgba(255,255,255,0.38)' : 'rgba(12,12,15,0.36)',
      success: dark ? '#22c55e' : '#16a34a',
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

  // Continuous motion state (zero hard snaps!)
  const a = {
    split: 10,         // distance from seam center (idle=10, fuse=0, error=18)
    hingeX: CX,        // seam pivot point (moves slightly left on verify elbow!)
    hingeY: CY,
    lLen: ARM_W,       // bar lengths (132 -> 32 / 66 on checkmark)
    rLen: ARM_W,
    armH: ARM_H,       // bar thickness (54 -> 8.5 on checkmark)
    rInner: 27,        // inner corner radius (27 -> 0 when fused!)
    lRot: 0,           // deg (0 -> +45 on verify)
    rRot: 0,           // deg (0 -> -5.8 tilt checking -> -49 on verify)
    darkL: 0,          // 0..1 outer-anchored dark curtain progress (0=light, 1=full dark)
    darkR: 0,
    sheenX: -180,      // horizontal gloss highlight sweep inside fused bar
    sheenOp: 0,
    bridgeOp: 0,       // thin fill plug covering any hairline anti-alias seam at exact 0px kiss
    digitScale: 1,
    digitPour: 0,      // 0=normal spacing, 1=pulled into elbow
    digitOp: 1,
    dashOp: 1,
    dashScale: 1,
    dotOp: 0,
    dotScale: 0.4,
    dotGreen: 0,       // 0=white, 1=emerald seed dot
    bangOp: 0,
    bangY: 16,
    bangScale: 0.3,
    pourL: 0,          // 0..100 emerald liquid pouring outward along left arm
    pourR: 0,          // 0..100 emerald liquid pouring outward along right arm
    ringT: 0,          // 0..1 expanding hairline emerald ring
    sceneX: 0,
    sceneScale: 1,
    focusOpL: 0,
    focusOpR: 0,
    focusXL: LEFT_OFFSETS[0],
    focusXR: RIGHT_OFFSETS[0],
    focused: false,
    checkPhase: 0,
    digitPop: [1, 1, 1, 1, 1, 1],
    digitPopV: [0, 0, 0, 0, 0, 0],
    armsOp: 1,
  };

  let snap = { ...a };
  const snapshot = () => { snap = { ...a }; phaseStart = performance.now(); };

  const renderSVG = () => {
    const pal = getPalette();

    // Scene shake / subtle pop
    scene.setAttribute('transform', `translate(${a.sceneX.toFixed(2)}, 0) translate(${CX}, ${CY}) scale(${a.sceneScale.toFixed(4)}) translate(${-CX}, ${-CY})`);

    // Left & right arm geometry (origin at inner seam edge)
    const lp = pillPath(-a.lLen, 0, 0, a.armH, a.armH / 2, a.rInner, 'left');
    const rp = pillPath(0, a.rLen, 0, a.armH, a.armH / 2, a.rInner, 'right');

    const lx = a.hingeX - a.split;
    const rx = a.hingeX + a.split;
    armL.setAttribute('transform', `translate(${lx.toFixed(2)}, ${a.hingeY.toFixed(2)}) rotate(${a.lRot.toFixed(2)})`);
    armR.setAttribute('transform', `translate(${rx.toFixed(2)}, ${a.hingeY.toFixed(2)}) rotate(${a.rRot.toFixed(2)})`);
    armL.style.opacity = a.armsOp.toFixed(3);
    armR.style.opacity = a.armsOp.toFixed(3);

    // Subtle layered drop shadow without expensive Gaussian blur!
    const shOp = (0.045 + 0.055 * Math.min(a.darkL, a.darkR)) * (1 - clamp((ARM_H - a.armH) / 36));
    shL.setAttribute('d', lp);
    shL.setAttribute('transform', 'translate(0, 6)');
    shL.setAttribute('fill', `rgba(0,0,0,${shOp.toFixed(3)})`);
    shR.setAttribute('d', rp);
    shR.setAttribute('transform', 'translate(0, 6)');
    shR.setAttribute('fill', `rgba(0,0,0,${shOp.toFixed(3)})`);

    bgL.setAttribute('d', lp);
    bgL.setAttribute('fill', pal.pillBg);
    bgL.setAttribute('stroke', a.armH > 18 ? pal.pillRing : 'none');
    bgL.setAttribute('stroke-width', '1');

    bgR.setAttribute('d', rp);
    bgR.setAttribute('fill', pal.pillBg);
    bgR.setAttribute('stroke', a.armH > 18 ? pal.pillRing : 'none');
    bgR.setAttribute('stroke-width', '1');

    lclipP.setAttribute('d', lp);
    rclipP.setAttribute('d', rp);

    // Outer-anchored sliding black curtain! (matches reel_err.jpg frame 10 peel effect!)
    const dwL = a.lLen * clamp(a.darkL);
    darkL.setAttribute('x', (-a.lLen).toFixed(2));
    darkL.setAttribute('width', dwL.toFixed(2));
    darkL.setAttribute('fill', pal.activeBg);
    darkClipL.setAttribute('x', (-a.lLen).toFixed(2));
    darkClipL.setAttribute('width', dwL.toFixed(2));

    const dwR = a.rLen * clamp(a.darkR);
    darkR.setAttribute('x', (a.rLen - dwR).toFixed(2));
    darkR.setAttribute('width', dwR.toFixed(2));
    darkR.setAttribute('fill', pal.activeBg);
    darkClipR.setAttribute('x', (a.rLen - dwR).toFixed(2));
    darkClipR.setAttribute('width', dwR.toFixed(2));

    // Specular sheen gliding cleanly across the welded black capsule
    sheenL.setAttribute('x', (a.sheenX - 45).toFixed(2));
    sheenL.style.opacity = a.sheenOp.toFixed(3);
    sheenR.setAttribute('x', (a.sheenX - 45).toFixed(2));
    sheenR.style.opacity = a.sheenOp.toFixed(3);

    // Center joint bridge eliminates 0.5px subpixel anti-aliasing crack when fused / folding
    const lRad = (a.lRot * Math.PI) / 180;
    const rRad = (a.rRot * Math.PI) / 180;
    const lTipX = lx - Math.cos(lRad) * (a.lLen - a.armH / 2);
    const lTipY = a.hingeY - Math.sin(lRad) * (a.lLen - a.armH / 2);
    const rTipX = rx + Math.cos(rRad) * (a.rLen - a.armH / 2);
    const rTipY = a.hingeY + Math.sin(rRad) * (a.rLen - a.armH / 2);

    bridge.setAttribute('d', `M ${lTipX.toFixed(2)} ${lTipY.toFixed(2)} L ${lx.toFixed(2)} ${a.hingeY.toFixed(2)} L ${rTipX.toFixed(2)} ${rTipY.toFixed(2)}`);
    bridge.setAttribute('stroke', pal.activeBg);
    bridge.setAttribute('stroke-width', a.armH.toFixed(2));
    bridge.style.opacity = a.bridgeOp.toFixed(3);

    // Emerald liquid pour growing symmetrically outward from the elbow vertex!
    pourL.setAttribute('d', `M ${a.hingeX.toFixed(2)} ${a.hingeY.toFixed(2)} L ${lTipX.toFixed(2)} ${lTipY.toFixed(2)}`);
    pourL.setAttribute('stroke', pal.success);
    pourL.setAttribute('stroke-width', a.armH.toFixed(2));
    pourL.setAttribute('stroke-dasharray', '100');
    pourL.setAttribute('stroke-dashoffset', (100 - clamp(a.pourL) * 100).toFixed(2));
    pourL.style.opacity = a.pourL > 0.005 ? '1' : '0';

    pourR.setAttribute('d', `M ${a.hingeX.toFixed(2)} ${a.hingeY.toFixed(2)} L ${rTipX.toFixed(2)} ${rTipY.toFixed(2)}`);
    pourR.setAttribute('stroke', pal.success);
    pourR.setAttribute('stroke-width', a.armH.toFixed(2));
    pourR.setAttribute('stroke-dasharray', '100');
    pourR.setAttribute('stroke-dashoffset', (100 - clamp(a.pourR) * 100).toFixed(2));
    pourR.style.opacity = a.pourR > 0.005 ? '1' : '0';

    // Crisp emerald hairline ring expanding at completion
    const rt = clamp(a.ringT);
    ring.setAttribute('stroke', pal.success);
    ring.setAttribute('r', (28 + easeOutCubic(rt) * 20).toFixed(2));
    ring.style.opacity = rt > 0 && rt < 1 ? (Math.sin(rt * Math.PI) * 0.45).toFixed(3) : '0';

    // Digits: ride & rotate inside their arm, shrink & pour down into the elbow!
    for (let i = 0; i < 6; i++) {
      const isLeft = i < 3;
      const baseX = isLeft ? LEFT_OFFSETS[i] : RIGHT_OFFSETS[i - 3];
      const dist = isLeft ? 2 - i : i - 3; // 0 = inner -> 2 = outer
      const pLocal = clamp((a.digitPour - dist * 0.14) / 0.65);
      const lenRatio = isLeft ? a.lLen / ARM_W : a.rLen / ARM_W;
      const px = lerp(baseX * lenRatio, isLeft ? -8 : 8, pLocal);
      const sc = a.digitPop[i] * a.digitScale * lerp(1, 0.3, pLocal);
      const op = a.digitOp * clamp(1 - pLocal * 1.35);
      const tr = `translate(${px.toFixed(2)}, 0) scale(${sc.toFixed(3)})`;

      dLight[i].setAttribute('transform', tr);
      dLight[i].style.opacity = op.toFixed(3);
      tLight[i].setAttribute('fill', pal.ink);
      dwNodes[i].setAttribute('transform', tr);
      dwNodes[i].style.opacity = op.toFixed(3);
      tDark[i].setAttribute('fill', pal.activeInk);
      phNodes[i].setAttribute('fill', pal.dash);
    }

    // Active focus bubble & caret
    focusL.setAttribute('cx', a.focusXL.toFixed(2));
    focusL.setAttribute('stroke', pal.pillRing);
    focusL.style.opacity = a.focusOpL.toFixed(3);
    focusR.setAttribute('cx', a.focusXR.toFixed(2));
    focusR.setAttribute('stroke', pal.pillRing);
    focusR.style.opacity = a.focusOpR.toFixed(3);

    caretL.setAttribute('x', (a.focusXL - 0.8).toFixed(2));
    caretL.setAttribute('fill', pal.ink);
    caretR.setAttribute('x', (a.focusXR - 0.8).toFixed(2));
    caretR.setAttribute('fill', pal.ink);

    // Seam dash, pulsing dot (turns emerald right before fold!), red "!"
    dash.setAttribute('fill', pal.dash);
    dash.setAttribute('transform', `translate(${a.hingeX.toFixed(2)}, ${a.hingeY.toFixed(2)}) scale(${a.dashScale.toFixed(3)}) translate(${-CX}, ${-CY})`);
    dash.style.opacity = a.dashOp.toFixed(3);

    const dotFill = a.dotGreen > 0.5 ? pal.success : pal.activeInk;
    dot.setAttribute('cx', a.hingeX.toFixed(2));
    dot.setAttribute('cy', a.hingeY.toFixed(2));
    dot.setAttribute('r', (2.7 * a.dotScale).toFixed(2));
    dot.setAttribute('fill', dotFill);
    dot.style.opacity = a.dotOp.toFixed(3);

    bang.setAttribute('fill', pal.danger);
    bang.setAttribute('transform', `translate(${a.hingeX.toFixed(2)}, ${(a.hingeY + a.bangY).toFixed(2)}) scale(${a.bangScale.toFixed(3)})`);
    bang.style.opacity = a.bangOp.toFixed(3);
  };

  const stepDigitPops = (dt) => {
    let moving = false;
    for (let i = 0; i < 6; i++) {
      const f = -420 * (a.digitPop[i] - 1) - 24 * a.digitPopV[i];
      a.digitPopV[i] += f * dt;
      a.digitPop[i] += a.digitPopV[i] * dt;
      if (Math.abs(a.digitPop[i] - 1) > 0.002 || Math.abs(a.digitPopV[i]) > 0.01) {
        moving = true;
      } else {
        a.digitPop[i] = 1;
        a.digitPopV[i] = 0;
      }
    }
    return moving;
  };

  const ensureLoop = () => {
    if (rafId) return;
    lastFrame = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - lastFrame) / 1000, 1 / 24);
      lastFrame = now;
      const elapsed = now - phaseStart;
      const targetDarkL = value.length >= 3 ? 1 : 0;
      const targetDarkR = value.length >= 6 ? 1 : 0;
      let keep = false;

      if (reducedMotion()) {
        if (state === 'idle') {
          Object.assign(a, { split: 10, hingeX: CX, hingeY: CY, lLen: ARM_W, rLen: ARM_W, armH: ARM_H, rInner: 27, lRot: 0, rRot: 0, darkL: targetDarkL, darkR: targetDarkR, sheenOp: 0, bridgeOp: 0, digitScale: 1, digitPour: 0, digitOp: 1, dashOp: 1, dashScale: 1, dotOp: 0, bangOp: 0, pourL: 0, pourR: 0, ringT: 0, sceneX: 0, sceneScale: 1, armsOp: 1 });
        } else if (state === 'checking') {
          Object.assign(a, { split: 0, hingeX: CX, hingeY: CY, lLen: ARM_W, rLen: ARM_W, armH: ARM_H, rInner: 0, lRot: 0, rRot: 0, darkL: 1, darkR: 1, sheenOp: 0, bridgeOp: 1, digitScale: 1, digitPour: 0, digitOp: 1, dashOp: 0, dotOp: 1, dotScale: 1, dotGreen: 0, bangOp: 0, pourL: 0, pourR: 0, ringT: 0, sceneX: 0, sceneScale: 1, armsOp: 1 });
        } else if (state === 'error') {
          Object.assign(a, { split: 18, hingeX: CX, hingeY: CY, lLen: ARM_W, rLen: ARM_W, armH: ARM_H, rInner: 27, lRot: 0, rRot: 0, darkL: 0, darkR: 0, sheenOp: 0, bridgeOp: 0, digitScale: 1, digitPour: 0, digitOp: 1, dashOp: 0, dotOp: 0, bangOp: 1, bangY: 0, bangScale: 1, pourL: 0, pourR: 0, ringT: 0, sceneX: 0, sceneScale: 1, armsOp: 1 });
        } else if (state === 'success') {
          Object.assign(a, { split: 0, hingeX: ECX, hingeY: ECY, lLen: CHK_L_LEN, rLen: CHK_R_LEN, armH: CHK_H, rInner: 0, lRot: CHK_L_ANG, rRot: CHK_R_ANG, darkL: 1, darkR: 1, sheenOp: 0, bridgeOp: 1, digitScale: 0, digitPour: 1, digitOp: 0, dashOp: 0, dotOp: 0, bangOp: 0, pourL: 1, pourR: 1, ringT: 0, sceneX: 0, sceneScale: 1, armsOp: 0 });
        }
        renderSVG();
        rafId = 0;
        return;
      }

      if (state === 'idle') {
        const t = easeOutExpo(clamp(elapsed / 420));
        a.split = lerp(snap.split, 10, t);
        a.hingeX = lerp(snap.hingeX, CX, t);
        a.hingeY = lerp(snap.hingeY, CY, t);
        a.lLen = lerp(snap.lLen, ARM_W, t);
        a.rLen = lerp(snap.rLen, ARM_W, t);
        a.armH = lerp(snap.armH, ARM_H, t);
        a.rInner = lerp(snap.rInner, 27, t);
        a.lRot = lerp(snap.lRot, 0, t);
        a.rRot = lerp(snap.rRot, 0, t);
        a.bridgeOp = lerp(snap.bridgeOp, 0, clamp(elapsed / 120));
        a.sheenOp = 0;
        a.armsOp = 1;
        a.digitScale = lerp(snap.digitScale, 1, t);
        a.digitPour = lerp(snap.digitPour, 0, t);
        a.digitOp = lerp(snap.digitOp, 1, clamp(elapsed / 180));
        a.dashOp = lerp(snap.dashOp, 1, clamp(elapsed / 260));
        a.dashScale = lerp(snap.dashScale, 1, t);
        a.dotOp = lerp(snap.dotOp, 0, clamp(elapsed / 140));
        a.dotGreen = 0;
        a.bangOp = lerp(snap.bangOp, 0, clamp(elapsed / 180));
        a.bangY = lerp(snap.bangY, 12, t);
        a.bangScale = lerp(snap.bangScale, 0.3, t);
        a.pourL = 0;
        a.pourR = 0;
        a.ringT = 0;
        a.sceneX = lerp(snap.sceneX, 0, t);
        a.sceneScale = lerp(snap.sceneScale, 1, t);

        // Smooth per-half obsidian fill the instant 3 / 6 digits are typed!
        const dkRate = clamp(dt * 12);
        a.darkL = lerp(a.darkL, targetDarkL, dkRate);
        a.darkR = lerp(a.darkR, targetDarkR, dkRate);
        if (Math.abs(a.darkL - targetDarkL) < 0.004) a.darkL = targetDarkL;
        if (Math.abs(a.darkR - targetDarkR) < 0.004) a.darkR = targetDarkR;

        // Focus indicator smoothly tracks active slot
        const activeIdx = Math.min(value.length, length - 1);
        const onLeft = activeIdx < 3;
        const targetOpL = a.focused && onLeft && value.length < 3 ? 1 : 0;
        const targetOpR = a.focused && !onLeft && value.length < 6 ? 1 : 0;
        a.focusXL = lerp(a.focusXL, LEFT_OFFSETS[Math.min(activeIdx, 2)], clamp(dt * 18));
        a.focusXR = lerp(a.focusXR, RIGHT_OFFSETS[Math.max(0, activeIdx - 3)], clamp(dt * 18));
        a.focusOpL = lerp(a.focusOpL, targetOpL, clamp(dt * 14));
        a.focusOpR = lerp(a.focusOpR, targetOpR, clamp(dt * 14));

        const popMoving = stepDigitPops(dt);
        if (
          elapsed < 450 ||
          popMoving ||
          a.darkL !== targetDarkL ||
          a.darkR !== targetDarkR ||
          Math.abs(a.focusOpL - targetOpL) > 0.01 ||
          Math.abs(a.focusOpR - targetOpR) > 0.01
        ) keep = true;
      } else if (state === 'checking') {
        keep = true;
        // Ensure both halves stay full black
        a.darkL = lerp(a.darkL, 1, clamp(dt * 14));
        a.darkR = lerp(a.darkR, 1, clamp(dt * 14));
        a.focusOpL = lerp(a.focusOpL, 0, clamp(dt * 18));
        a.focusOpR = lerp(a.focusOpR, 0, clamp(dt * 18));

        // 0..420ms: Right half playfully lifts (-5.8°), then lowers level (matches reel_err frame 3-4)
        const liftWave = Math.sin(clamp(elapsed / 420) * Math.PI);
        a.rRot = -5.8 * liftWave;
        a.lRot = 0;

        // 320..620ms: Halves kiss & squash together (figure-8 -> flat stadium bar!)
        const kissT = easeInOutCubic(clamp((elapsed - 320) / 280));
        const weldT = easeOutExpo(clamp((elapsed - 540) / 220));
        a.split = lerp(snap.split, 0, kissT);
        a.rInner = lerp(27, 0, weldT);
        a.bridgeOp = clamp((elapsed - 560) / 140);
        a.dashOp = lerp(snap.dashOp, 0, clamp((elapsed - 380) / 180));
        a.dashScale = lerp(1, 0.2, clamp((elapsed - 380) / 180));
        a.dotOp = clamp((elapsed - 580) / 220);

        // 620ms+: Gentle specular gloss sheen sweeps + calm spring flex (reel_err frames 6-8)
        if (elapsed >= 620) {
          a.checkPhase += dt * 3.1;
          const wave = Math.sin(a.checkPhase); // -1..+1 gentle flex
          a.lRot = -wave * 2.2;
          a.rRot = wave * 2.2;
          a.dotScale = 0.95 + Math.abs(wave) * 0.22;
          // Periodic soft specular sheen sweeping left -> right
          const sCycle = ((elapsed - 620) % 1300) / 1300;
          a.sheenX = lerp(-150, 150, easeInOutCubic(sCycle));
          a.sheenOp = Math.sin(sCycle * Math.PI) * 0.9;
        } else {
          a.sheenOp = 0;
          a.dotScale = 0.6;
        }
        a.hingeX = CX;
        a.hingeY = CY;
        a.lLen = ARM_W;
        a.rLen = ARM_W;
        a.armH = ARM_H;
        a.digitScale = 1;
        a.digitPour = 0;
        a.digitOp = 1;
        a.armsOp = 1;
        a.sceneX = lerp(snap.sceneX, 0, clamp(elapsed / 200));
        a.sceneScale = 1;
        stepDigitPops(dt);
      } else if (state === 'error') {
        // Exact reel_err.jpg frames 9-10:
        // 1. Level straight & split wide STILL SOLID BLACK with red "!" springing up
        // 2. Outer-anchored black curtain drains outward past the digits revealing light pills!
        const levelT = easeOutExpo(clamp(elapsed / 120));
        const openT = easeOutBack(clamp(elapsed / 420));
        const bangT = easeOutBack(clamp((elapsed - 60) / 420));
        const drainT = easeInOutCubic(clamp((elapsed - 280) / 520));
        const shakeDecay = Math.exp(-elapsed / 180);
        const shake = elapsed < 650 ? Math.sin(elapsed * 0.032) * 7 * shakeDecay : 0;

        a.bridgeOp = lerp(snap.bridgeOp, 0, clamp(elapsed / 70));
        a.sheenOp = 0;
        a.lRot = lerp(snap.lRot, 0, levelT);
        a.rRot = lerp(snap.rRot, 0, levelT);
        a.split = lerp(snap.split, 18, openT);
        a.rInner = lerp(snap.rInner, 27, easeOutExpo(clamp(elapsed / 200)));
        a.darkL = lerp(1, 0, drainT);
        a.darkR = lerp(1, 0, drainT);
        a.dashOp = 0;
        a.dotOp = lerp(snap.dotOp, 0, clamp(elapsed / 80));
        a.bangOp = lerp(0, 1, clamp((elapsed - 50) / 180));
        a.bangY = lerp(16, 0, bangT);
        a.bangScale = lerp(0.32, 1, bangT);
        a.sceneX = shake;
        a.sceneScale = 1;
        a.armsOp = 1;
        if (elapsed < 860) keep = true;
      } else if (state === 'success') {
        // Exact reel_fold_a.jpg + reel_fold_b.jpg sequence!
        // 0..160ms: green seed dot pops right at the seam while arms lock straight
        // 80..760ms: BOTH arms fold to ±45° / -49° & shrink 54px -> 8.5px as digits rotate & ride inside!
        // 640..1180ms: emerald pours symmetrically OUTWARD from the green elbow along both arms!
        // 1020..1580ms: crisp 1.2px hairline ring blooms softly + subtle settle pop
        const lockT = easeOutExpo(clamp(elapsed / 160));
        const foldE = easeFold(clamp((elapsed - 80) / 680));
        const thickE = easeInOutCubic(clamp((elapsed - 160) / 560));
        const pourLE = easeOutCubic(clamp((elapsed - 640) / 360));
        const pourRE = easeOutCubic(clamp((elapsed - 680) / 480));
        const ringT = clamp((elapsed - 1020) / 580);

        a.sheenOp = 0;
        a.split = lerp(snap.split, 0, lockT);
        a.rInner = 0;
        a.darkL = 1;
        a.darkR = 1;
        a.bridgeOp = 1;
        a.dashOp = 0;
        a.bangOp = 0;
        a.dotOp = pourLE > 0.2 ? 0 : 1;
        a.dotGreen = elapsed > 40 ? 1 : 0;
        a.dotScale = elapsed > 40 ? lerp(1, 1.55, easeOutBack(clamp((elapsed - 40) / 220))) : 1;

        a.hingeX = lerp(snap.hingeX, ECX, foldE);
        a.hingeY = lerp(snap.hingeY, ECY, foldE);
        a.lRot = lerp(snap.lRot, CHK_L_ANG, foldE);
        a.rRot = lerp(snap.rRot, CHK_R_ANG, foldE);
        a.lLen = lerp(snap.lLen, CHK_L_LEN, foldE);
        a.rLen = lerp(snap.rLen, CHK_R_LEN, foldE);
        a.armH = lerp(snap.armH, CHK_H, thickE);
        // Digits stay clearly readable while folding, scaling down smoothly inside the shrinking bars!
        a.digitScale = lerp(1, 0.42, clamp((elapsed - 120) / 520));
        a.digitPour = clamp((elapsed - 140) / 560);
        a.digitOp = clamp(1 - (elapsed - 480) / 240);
        a.armsOp = clamp(1 - (elapsed - 680) / 140);

        a.pourL = pourLE;
        a.pourR = pourRE;
        a.ringT = ringT;
        a.sceneX = 0;
        const pop = elapsed > 1020 ? Math.sin(clamp((elapsed - 1020) / 300) * Math.PI) * 0.06 : 0;
        a.sceneScale = 1 + pop;

        renderSVG();
        if (elapsed < 1640) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        a.ringT = 0;
        a.sceneScale = 1;
        renderSVG();
        rafId = 0;
        return;
      }

      renderSVG();
      rafId = keep ? requestAnimationFrame(tick) : 0;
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

  const renderDigits = (popIdx = -1) => {
    const activeIdx = Math.min(value.length, length - 1);
    for (let i = 0; i < 6; i++) {
      const ch = value[i] ?? '';
      tLight[i].textContent = ch;
      tDark[i].textContent = ch;
      phNodes[i].style.opacity = ch ? '0' : '0.42';
      if (i === popIdx && ch) {
        a.digitPop[i] = 0.55;
        a.digitPopV[i] = 3.2;
      }
    }
    caretL.classList.toggle('is-active', state === 'idle' && activeIdx < 3 && !value[activeIdx]);
    caretR.classList.toggle('is-active', state === 'idle' && activeIdx >= 3 && !value[activeIdx]);
    caretL.style.opacity = state === 'idle' && a.focused && activeIdx < 3 && !value[activeIdx] ? '1' : '0';
    caretR.style.opacity = state === 'idle' && a.focused && activeIdx >= 3 && !value[activeIdx] ? '1' : '0';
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
    await new Promise((r) => setTimeout(r, reducedMotion() ? 0 : 180));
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

  input.addEventListener('focus', () => { a.focused = true; renderDigits(); });
  input.addEventListener('blur', () => { a.focused = false; renderDigits(); });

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
      // Clipboard API may be unavailable; demo fallback fills expected code.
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
  renderSVG();

  return {
    reset,
    enterCode,
    get value() { return value; },
    get state() { return state; },
    setTheme(theme) { el.dataset.theme = theme; renderSVG(); },
    destroy() { clearInterval(timer); cancelAnimationFrame(rafId); },
  };
}
