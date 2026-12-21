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

2. **Checking** (triggered automatically on the 6th digit)
   - Both halves invert to high-contrast black with white digits, close the seam gap (`10px → 0`), and hinge gently inward (`perspective(720px) rotateY(±10deg)`).
   - The centre dash shrinks into a pulsing dot while the joined pill breathes (`scaleX 1 → 0.955 → 1`).

3. **Wrong code**
   - Halves relax back to light pills while keeping the digits **readable** so the user can see what they typed.
   - Seam splits wide (`gap: 28px`), a crisp red `!` springs up in the gap, and the row plays a short damped horizontal shake.
   - Status reads `Incorrect code · N attempts left`. When the user starts typing again, it updates to `<s>482-961</s> didn't match · N attempts left`.

4. **Right code**
   - Both black halves narrow and hinge at the centre seam (`rotate(±45deg)`) while digits pour inward into the joint (`translateX ±48px`, `scale 0.35`, `opacity 0`).
   - A rounded emerald checkmark (`#16a34a`) draws cleanly across the hinge (`stroke-dashoffset 78 → 0`, `420ms`) with a soft halo pulse.
   - Header cross-fades to **Verified** and the **Continue →** pill rises up (`translateY 12px → 0`).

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
  checkDelay: 950,
  resendSeconds: 30,
  onContinue: () => {},
});
```

Events: `otp:complete`, `otp:success`, `otp:error`, `otp:resend`, `otp:continue`.
