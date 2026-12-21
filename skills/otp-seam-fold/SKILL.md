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
   - Each 3-digit half smoothly fills solid obsidian with white digits the instant its 3 digits are entered (outer-anchored sliding curtain).
   - Active empty slot shows a blinking hairline caret and soft focus ring.

2. **Checking** (triggered automatically 180 ms after the 6th digit lands)
   - Zero Gaussian blur filters, zero layout reflow: pure SVG vector arms on a fixed `320×108` stage.
   - Right half lifts (`−5.8°`) then lowers level, halves kiss and smoothly flatten their inner radius (`27 → 0`) into one seamless bar with a sweeping horizontal specular sheen and calm alternating spring flex while the centre dot pulses.

3. **Wrong code**
   - Levels straight and splits wide (`±18 px`) while **both halves remain solid black** with a crisp red vector `!` springing up out of the seam.
   - After a brief beat, the black curtain drains outward toward the outer pill ends revealing readable light pills and dark digits, plus `Incorrect code · N attempts left`.
   - When the user starts typing again, it smoothly retracts the `!` and displays `<s>482-961</s> didn't match · N attempts left`.

4. **Right code**
   - A bright green seed dot pops right at the centre joint while the arms lock level.
   - Both arms fold to `+45°` / `−49°` and shrink from `54 px` to `8.5 px` with the **digits rotating and riding directly inside the narrowing V-bars** toward the elbow.
   - Emerald pours symmetrically outward from the green elbow along both black arms into a crisp checkmark surrounded by a `1.2 px` hairline ring, while the header cross-fades to **Verified** and **Continue →** rises up.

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
