---
name: otp-seam-fold
description: Builds a minimal monochrome 6-digit OTP verification flow where the two pill halves wind up while checking, split apart at the seam with a red "!" on error (keeping digits readable), and fold at the centre dash into a drawn green checkmark on success. Use when designing or implementing OTP, 2FA, magic-code, or SMS verification screens.
---

# OTP Seam Fold

Minimal black-and-white verification input where colour appears **only** for the verdict: green when right, red when wrong. Built as a single real `<input>` (`autocomplete="one-time-code"`) driving two rounded 3-digit halves joined at a centre dash.

Reference implementation lives in `component/` (`otp-seam-fold.css` + `otp-seam-fold.js`, zero dependencies). Live demo: `demo/index.html`.

## States & choreography

1. **Idle / Typing**
   - Two light pill halves (`3 + 3` digits) separated by a thin centre dash.
   - Real single `<input>` overlaid invisibly (`font-size: 16px` avoids iOS auto-zoom) for native paste, Backspace, and OS autofill.
   - Typing pops each digit in (`scale 0.58 → 1`, `240ms cubic-bezier(.22,1.12,.36,1)`).
   - Active empty slot shows a blinking hairline caret; the active half gets a soft `:focus-visible` ring.

2. **Checking** (triggered automatically 220 ms after the 6th digit lands)
   - Zero layout reflow: both pill halves glide strictly via `translate3d` + `rotate` on a fixed `320×96` stage, pulling together with a staggered elastic hinge (`+2.0°` left / `−5.8°` right) over `480 ms` while inverting to solid obsidian.
   - The moment both halves sit flush and level (`480 ms`), control hands cleanly to a single unified SVG capsule path (`M 55 48 Q 160 cy 265 48`, `stroke-width: 54px`, rounded caps) — zero seam crack, zero double shadow.
   - While verifying (`1850 ms` default), the capsule bows smoothly downward and coils horizontally (`scaleX 0.945`, `scaleY 1.03`) while the white centre dot pulses in the waist.

3. **Wrong code**
   - Un-bows the curved capsule straight (`110 ms`), swaps cleanly back to two separate halves, and springs them wide (`±17 px` each, `500 ms`) with a damped horizontal shake and counter-recoil tilt.
   - Keeps all 6 digits **readable** so the user sees what they typed, springs a crisp red vector `!` up out of the open seam (`460 ms`), and reveals `Incorrect code · N attempts left`.
   - When the user starts typing again, it smoothly retracts the `!` and displays `<s>482-961</s> didn't match · N attempts left`.

4. **Right code**
   - No fake fade-out swap: the **same** unified SVG path physically folds from the `264×54` horizontal bar into the `8.5 px` rounded checkmark over `760 ms` (`L → C → R` interpolated via `rAF` with a subtle completion pop).
   - Digits pour staggered inward from the centre outward (`2,3` → `1,4` → `0,5`) as a green gradient sweeps (`680 ms`) from the hinge outward along the folded arms, crowned by a soft emerald halo (`920 ms`).
   - Header cross-fades to **Verified** (`520 ms` delay) and the **Continue →** pill rises up (`720 ms` delay).

## Accessibility & constraints

- Single real `<input type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6">` — never split focus across 6 unlinked inputs without paste/autofill.
- `aria-live="polite"` status text + `role="status"` announces checking, error, attempts left, and verified state.
- `prefers-reduced-motion: reduce` collapses animation/transition durations to `1ms` and removes 3D fold transforms while keeping every state and colour cue.
- Works in both light and dark cards (`data-theme="dark"`).

## Prompt

> Build a minimal monochrome 6-digit OTP verification card backed by one real `inputmode="numeric" autocomplete="one-time-code"` input rendered visually as two rounded 3-digit halves joined by a centre dash. On the 6th digit, invert both halves to solid black, pinch the seam shut with subtle inward `rotateY(±10deg)` fold and a pulsing centre dot while checking. On error, return to light pills keeping digits readable, split the seam wide with a red `!` and a short shake, and show remaining attempts (with strikethrough previous code when retyping). On success, fold both halves at the seam as digits pour inward, draw a bold green checkmark with a soft halo, cross-fade the header to "Verified", and raise a black "Continue →" button.

## API

```js
import { otpSeamFold } from './component/otp-seam-fold.js';

const otp = otpSeamFold(document.getElementById('otp'), {
  code: '482916',               // or pass async verify(code) => boolean
  target: '+91 98••• ••821',
  attempts: 3,
  checkDelay: 1850,
  resendSeconds: 30,
  onContinue: () => {},
});
```

Events: `otp:complete`, `otp:success`, `otp:error`, `otp:resend`, `otp:continue`.
