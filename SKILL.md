---
name: ui-micro-interactions
description: Adds the micro-interactions and transitions that make a generated UI feel finished and expensive — toggle squash, hold-to-confirm, magnetic buttons, gliding tab pills, skeleton hand-off, button-to-progress morphs, origin-aware menus, expanding search, velocity tilt and liquid like-buttons — with exact timings, easing, accessibility and reduced-motion rules, plus tested dependency-free reference components. Use when building or polishing any web UI (HTML/CSS/JS, React, Vue, Svelte, Tailwind), when the user asks for transitions, animations, micro-interactions, motion, "make it feel premium/polished/alive/smooth", or when reviewing a UI that works but feels flat.
---

# UI micro-interactions

AI builds interfaces that *work*. They feel cheap because every state change is
instant: nothing anticipates, nothing follows through, nothing tells you it heard
you. This skill closes that gap with ten proven micro-interactions and the rules
behind them.

Reference implementations live next to this file in `components/` (vanilla
CSS + ES modules, no dependencies, tested in `scripts/screenshots.mjs`). Read the
component before writing your own version — the comments explain each decision.
Open `demo/index.html` (served over http) to feel them.

## How to use this skill

1. **Find the moments.** List every state change in the UI: toggles, submits,
   deletes, loads, opens, selections, likes, searches, drags.
2. **Pick from the table below** — at most one signature interaction per
   component. Restraint is part of the craft.
3. **Copy the reference component** (or port it — see *Porting*) and keep its
   numbers unless you have a reason. The timings were tuned, not guessed.
4. **Run the QA checklist** at the end before calling it done.

| Moment in the UI | Use | File |
|---|---|---|
| Binary setting | 01 Toggle Squash | `components/toggle-squash/` |
| Irreversible / destructive action | 02 Hold to Confirm | `components/hold-to-confirm/` |
| The one primary CTA on a marketing page | 03 Magnetic Button | `components/magnetic-button/` |
| Segmented control, tabs, filters | 04 Tab Pill Glide | `components/tab-pill-glide/` |
| Async content in a known layout | 05 Skeleton Handoff | `components/skeleton-handoff/` |
| Submit / upload / pay that takes > 300 ms | 06 Button to Progress | `components/button-to-progress/` |
| Dropdown, overflow ⋯ menu, context menu | 07 Origin-Aware Menu | `components/origin-aware-menu/` |
| Search in a dense header / toolbar | 08 Search Expand | `components/search-expand/` |
| Draggable card, swipe deck, sortable item | 09 Velocity Tilt | `components/velocity-tilt/` |
| Like, save, favourite, upvote | 10 Liquid Heart | `components/liquid-heart/` |

## The rules behind all ten

**Timing budget.** Micro-interactions live between 90 and 600 ms.

| Token | ms | Use for |
|---|---|---|
| `--mi-dur-instant` | 90 | press feedback (scale 0.96–0.98) |
| `--mi-dur-fast` | 160 | colour, opacity |
| `--mi-dur-base` | 240 | small moves (< 40 px) |
| `--mi-dur-slow` | 380 | size changes, morphs |
| `--mi-dur-spring` | 560 | anything that overshoots |

Exits are ~40% faster than entrances (the user has already moved on).

**Easing.** Never `linear` for movement, never the browser default `ease`.
- `--mi-ease-out` `cubic-bezier(.22,1,.36,1)` — things arriving or settling.
- `--mi-ease-in` — things leaving.
- `--mi-ease-in-out` — things moving across the screen (width morphs).
- `--mi-ease-spring` — a real spring via CSS `linear()` with a cubic-bezier
  fallback. Use for position changes the user caused directly.
- Physics springs in JS (`Spring` in `components/utils.js`) when motion must be
  interruptible mid-flight or inherit pointer velocity.

**Animation principles that matter in UI.**
1. *Anticipation* — show the intent before the result (toggle stretch on press,
   hold fill).
2. *Follow-through* — land with a little squash or overshoot, then settle.
3. *Continuity* — the thing you touched becomes the next thing (button → ring →
   pill; icon → field). Never swap an element for a different one somewhere else.
4. *Origin* — things grow from where they came from (menus, popovers, modals).
5. *Mass* — dragged things respond to velocity, not position.

**Performance.** Animate `transform`, `scale`, `translate`, `rotate`, `opacity`
and `filter` only. Width is acceptable for one small element at a time (06, 08).
Never animate `top/left/height` of large or many elements. Use `will-change`
only on elements that animate continuously (magnetic, tilt).

**Interruptibility.** Every transition must be reversible mid-flight: CSS
transitions reverse naturally; JS motion uses springs that retarget. Never
block input while something animates.

**Accessibility — non-negotiable.**
- Real elements and roles: `button`, `role="switch"`+`aria-checked`,
  `role="tablist"`/`tab`+`aria-selected`, `role="menu"`/`menuitem`,
  `aria-pressed`, `aria-busy`, `aria-expanded`.
- Everything works from the keyboard with the same feedback (Space shows the
  toggle stretch; Space/Enter can hold-to-confirm; arrows fling the tilt card).
- Visible `:focus-visible` ring (`--mi-focus`).
- State changes are announced: `role="status"` text for async results.
- `prefers-reduced-motion: reduce` → keep every state change, drop the travel.
  Tokens collapse durations to 1 ms; JS checks `prefersReducedMotion()` live.
- Hover-only effects (magnetic) are disabled on touch (`hasFinePointer()`).

**Haptics.** `haptic()` from `utils.js` adds a 6–30 ms vibration on supporting
devices at the moment of commitment (toggle, confirm, like, success) — never on
hover or during continuous motion.

---

## The ten interactions

### 01 · Toggle Squash
**Feel:** the thumb stretches toward where it is going while pressed, springs
across on release and lands with a quick squash.
**Spec:** press → thumb width +8 px (anchored on the far side when on);
travel `transform` 560 ms spring; landing keyframe `scale` 1 → 1.12×0.86 →
0.97×1.04 → 1 over 380 ms; track colour 240 ms.
**Build:** keep three independent properties — `transform` (position),
`inline-size` (stretch), `scale` (squash) — so they compose without fighting.
**A11y:** `<button role="switch" aria-checked>`; Space held → `.is-pressed`.
**Don't:** use a checkbox styled with `appearance:none` and lose the switch role.

### 02 · Hold to Confirm
**Feel:** a destructive button that charges up under your finger; let go early
and it drains back with a small "no" shake and a hint.
**Spec:** fill 1200 ms linear (driven by rAF, not CSS — fill and drain run at
different speeds); drain 3× faster; button `scale .97` while held; leading-edge
glow; success label swap + check-mark draw 380 ms; reset after 2.2 s.
**Build:** pointer capture so dragging off the button doesn't cancel silently;
`contextmenu` prevented (touch long-press); a plain click must never confirm.
**A11y:** Space/Enter hold works; `aria-label` says "press and hold";
`role="status"` hint after early release.
**Don't:** use it for reversible actions — use undo instead.

### 03 · Magnetic Button
**Feel:** inside an invisible field around the button it leans toward the
cursor; the label leans further, which reads as depth; a soft highlight
follows the pointer.
**Spec:** field 70 px beyond the edge; follow 0.35 of the offset with cubic
falloff toward the field edge (never "grabs"); spring k=220, c=16; label 0.45×.
**Build:** measure the *un-shifted* box (subtract the current offset) or it
drifts; listen on `window` so the field works outside the element.
**A11y:** only on `(hover:hover) and (pointer:fine)`; off under reduced motion.
**Don't:** put it on more than one element per view, or on dense UI.

### 04 · Tab Pill Glide
**Feel:** one pill glides between tabs; the leading edge moves first and the
trailing edge catches up, so it stretches in the direction of travel.
**Spec:** animate the pill's `left` and `right` insets separately: leading
edge 260 ms ease-out (no overshoot — it would poke out of the track), trailing
edge 420 ms with ~6% overshoot `cubic-bezier(.3,1.3,.5,1)`; direction class
swaps which edge leads. Label colour 240 ms.
**Build:** one indicator element, never re-created; reposition without
animation on resize and font load (`ResizeObserver`, `document.fonts.ready`).
**A11y:** `role="tablist"`, roving `tabindex`, ←/→/Home/End, `aria-controls`
panels toggled with `hidden`.

### 05 · Skeleton Handoff
**Feel:** placeholders sit exactly where the content will be; when data lands
each piece un-blurs into place in reading order while its skeleton dissolves.
**Spec:** skeleton = `::after` over the real element (zero layout shift by
construction); text skeleton masked into one bar per line with `1lh`;
shimmer 1.4 s; reveal `opacity` + `blur(6px)→0` + `translate 4px→0` 380 ms,
staggered 60 ms in DOM order.
**Build:** content lives in a wrapper so it can fade independently of the
skeleton drawn on its host; wrap `<img>` in a host (replaced elements can't
draw `::after`).
**A11y:** `aria-busy` on the region; skeleton is decorative.
**Don't:** show a skeleton for loads under ~300 ms — it flashes. Delay it.

### 06 · Button to Progress
**Feel:** the button *becomes* the spinner: it collapses into a circle whose
border is a progress ring, then grows into a success pill with a drawn check.
**Spec:** width morph 380 ms ease-in-out between measured pixel widths;
label out 160 ms, ring in after 120 ms; indeterminate spin until the first
progress value; ring `stroke-dashoffset` 240 ms; hold at 100% for 260 ms
before morphing to success; success → idle after 1.8 s; error shakes once.
**Build:** measure text widths (width can't animate to `auto`); swallow clicks
while busy but keep the element focusable (`aria-disabled`, not `disabled`).
**A11y:** `aria-busy`, `role="status"` announcing working / done / error.

### 07 · Origin-Aware Menu
**Feel:** menus scale out of the exact point that opened them — the trigger's
centre, or the cursor for a context menu — and keep that origin after
flipping/shifting to fit the viewport.
**Spec:** in: `opacity` 160 ms + `scale .9→1` 240 ms spring; items stagger
22 ms with 4 px slide from the origin side; out: 110–140 ms, `scale .96`, no
bounce. `transform-origin` = anchor point minus final menu position.
**Build:** measure with `offsetWidth/Height` (the closed menu is scaled down,
so `getBoundingClientRect` lies); flip above when no room below; clamp 8 px
from viewport edges; close on outside pointerdown, Escape, Tab, resize, scroll.
**A11y:** `aria-haspopup`, `aria-expanded`, `role="menu"/"menuitem"`, arrow
keys, Home/End, type-ahead, focus returns to the trigger.

### 08 · Search Expand
**Feel:** the search icon *is* the field — it grows from where it sits, focus
lands instantly, and it only shrinks back when empty and unfocused.
**Spec:** width 46→300 px spring 380 ms; placeholder/text fade in after
90 ms; icon rotates 90° and turns accent; clear button pops in with value.
**Build:** focus the input immediately (not after the animation) so typing
during the expansion is never lost; `/` shortcut ignored while typing in a
field; first Escape clears, second closes.
**A11y:** `role="search"`, toggle has `aria-expanded`/`aria-controls`, input
has a label, collapsed input is `tabindex=-1`.

### 09 · Velocity Tilt
**Feel:** tilt comes from speed, not position. Drag fast and the card swings
like it has mass; stop and it hangs straight; release and it is thrown home
on a spring, still tilting with its own velocity.
**Spec:** rotate = velocity × 0.022 °/(px/s), clamped ±16°; velocity is an
exponential moving average (α .35) and decays when the pointer rests; release
hands pointer velocity to the position springs (k=140, c=15); rotation spring
k=260, c=20; shadow shifts opposite the tilt.
**A11y:** focusable; arrow keys apply a throw impulse; tilt is 0 under
reduced motion (the drag still works).

### 10 · Liquid Heart
**Feel:** liking pours liquid into the heart from the bottom with a moving
wave, the icon pops, a ring and eight particles burst and the count rolls up.
Un-liking just drains — no celebration for taking something back.
**Spec:** SVG heart `clipPath` around two wave paths (2 periods, translate
−1 period loops seamlessly) at different speeds; level rise 720 ms ease-out,
drain 300 ms ease-in; pop `scale 1→.78→1.18→1` 520 ms; ring 520 ms; dots
620 ms, 45° apart; count rolls with the direction of change; wave pauses once
full.
**A11y:** `aria-pressed`; `role="status"` "Liked, 129 likes"; burst and wave
disabled under reduced motion.

---

## Prompt pack

Paste one of these into any AI builder (or use them yourself) to get the
interaction instead of a static control.

- **Toggle Squash** — "Make this switch a `role=switch` button. On press, stretch the thumb 8px toward its destination; on release, spring it across (560ms spring) and play a 380ms landing squash (scale 1.12×0.86 → 0.97×1.04 → 1). Keep position, stretch and squash on separate CSS properties. Respect reduced motion."
- **Hold to Confirm** — "Replace the delete confirm dialog with a hold-to-confirm button: a fill that grows over 1200ms while pointer or Space/Enter is held (rAF-driven), drains 3× faster on early release with a small shake and a 'Keep holding' hint, then swaps to a 'Deleted' label with a drawn check. A normal click must never confirm."
- **Magnetic Button** — "Make the primary CTA magnetic: within 70px of its edge it translates 35% of the cursor offset with cubic falloff, the label 45% further for parallax, spring k220 c16 back to rest. Fine pointers only, off for reduced motion."
- **Tab Pill Glide** — "Use one absolutely-positioned pill behind the tabs. Animate its left and right insets separately: the leading edge 260ms ease-out, the trailing edge 420ms with a 6% overshoot, so it stretches in the direction of travel. Roving tabindex and arrow keys."
- **Skeleton Handoff** — "Draw skeletons as ::after overlays on the real elements so there is zero layout shift, one bar per text line (mask with 1lh). On load, dissolve each skeleton and reveal its content with opacity, blur 6px→0 and 4px rise, staggered 60ms in reading order. aria-busy on the container."
- **Button to Progress** — "On submit, morph the button's width into a circle (380ms ease-in-out) that shows a progress ring, then grow it into a green 'Sent' pill with a drawn check. Measure pixel widths for the morph; use aria-busy and a status message."
- **Origin-Aware Menu** — "Open menus with transform-origin set to the anchor point (trigger centre, or the cursor for right-click) relative to the menu's final, viewport-clamped position. Scale .9→1 spring in, 140ms out without bounce, items staggered 22ms. Full menu keyboard support."
- **Search Expand** — "Make search an icon button that expands in place to a 300px field with a spring, focusing immediately; '/' opens it, Esc clears then closes, it collapses on blur only when empty, and a clear button pops in when there's text."
- **Velocity Tilt** — "Make the cards draggable with tilt proportional to horizontal drag velocity (EMA-smoothed, ±16°), not pointer position. On release, pass the velocity into springs that throw the card home while it keeps tilting with its own speed."
- **Liquid Heart** — "Like button: clip two looping SVG wave paths inside the heart and raise the level over 720ms when liked (drain 300ms when unliked), pop the icon, burst a ring and 8 particles, and roll the counter in the direction of change. aria-pressed + status text."

## Porting

- **React:** keep the CSS files as they are; call the init function in a
  `useEffect` on a ref and return the instance's `destroy` if it has one.
  State-driven variants: set `aria-checked` / `aria-selected` / `data-state`
  from props and let the CSS do the motion.
- **Framer Motion / Motion One:** map `--mi-ease-spring` to
  `{ type: "spring", stiffness: 400, damping: 28 }`; use `layoutId` for 04 and
  `layout` for 06 and 08 width morphs.
- **Tailwind:** put the tokens in `theme.extend.transitionTimingFunction` /
  `transitionDuration`; keep keyframes in CSS.
- **Native (SwiftUI / Compose):** the specs translate one-to-one —
  `.spring(response: 0.45, dampingFraction: 0.7)` ≈ the CSS spring.

## QA checklist (run before calling it done)

- [ ] Every interactive state change has feedback within 100 ms.
- [ ] Nothing moves with `linear` or default `ease`; exits are faster than entrances.
- [ ] Only transform / opacity / filter (plus one width morph) animate.
- [ ] Each animation can be interrupted and reversed mid-flight.
- [ ] Works fully from the keyboard, with a visible focus ring and the same feedback.
- [ ] Roles/ARIA states are correct; async results are announced.
- [ ] `prefers-reduced-motion: reduce` keeps all states and drops the travel.
- [ ] Hover effects are off on touch; haptics only at commitment points.
- [ ] No layout shift (skeletons, morphs, rolling numbers use fixed boxes).
- [ ] At most one signature interaction per component; the page still feels calm.
- [ ] Run `npm run screenshots` (serves on :5173 via `npm run dev`) — all checks pass.
