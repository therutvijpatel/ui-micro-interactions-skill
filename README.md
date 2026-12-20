# UI Micro-interactions — a Claude skill + 10 components

> AI builds working interfaces in seconds — but it almost never gives you the
> micro-interactions that make a product feel expensive.

This repo is both:

1. **A Claude skill** ([`SKILL.md`](SKILL.md)): when to use each interaction, the exact timings
   and easing, accessibility and reduced-motion rules, a prompt pack and a QA checklist.
2. **Ten production-quality reference components**: vanilla CSS + ES modules, **zero
   dependencies**, keyboard accessible, respect `prefers-reduced-motion`, covered by an
   end-to-end check script.

![Gallery](docs/screenshots/00-gallery.png)

## The ten

| | |
|---|---|
| **01 · Toggle Squash** — stretches toward its destination on press, springs across, lands with a squash.<br>![Toggle Squash](docs/gifs/01-toggle-squash.gif) | **02 · Hold to Confirm** — destructive actions charge up while held; early release drains 3× faster.<br>![Hold to Confirm](docs/gifs/02-hold-to-confirm.gif) |
| **03 · Magnetic Button** — leans toward the cursor inside a 70 px field; the label parallaxes.<br>![Magnetic Button](docs/gifs/03-magnetic-button.gif) | **04 · Tab Pill Glide** — one pill; the leading edge moves first so it stretches like liquid.<br>![Tab Pill Glide](docs/gifs/04-tab-pill-glide.gif) |
| **05 · Skeleton Handoff** — skeletons drawn on the real boxes (zero layout shift), revealed in reading order.<br>![Skeleton Handoff](docs/gifs/05-skeleton-handoff.gif) | **06 · Button to Progress** — the button collapses into its own progress ring, then a success pill.<br>![Button to Progress](docs/gifs/06-button-to-progress.gif) |
| **07 · Origin-Aware Menu** — scales out of the exact point that opened it, even after flipping to fit.<br>![Origin-Aware Menu](docs/gifs/07-origin-aware-menu.gif) | **08 · Search Expand** — the icon is the field; `/` opens it, Esc clears then closes.<br>![Search Expand](docs/gifs/08-search-expand.gif) |
| **09 · Velocity Tilt** — tilt from drag *speed*, thrown home on a spring.<br>![Velocity Tilt](docs/gifs/09-velocity-tilt.gif) | **10 · Liquid Heart** — liquid pours into the heart, ring + particles burst, the count rolls.<br>![Liquid Heart](docs/gifs/10-liquid-heart.gif) |

Each animation is a real Chrome recording of the live component in `demo/index.html` (captured
with `npm run gifs`). Still mid-motion frames also live in `docs/screenshots/`.

## Run the demo

ES modules need http, not `file://`:

```bash
npm run dev        # python3 -m http.server 5173
```

Open <http://localhost:5173/demo/>.

## Use the components

```html
<link rel="stylesheet" href="components/index.css">

<button class="mi-toggle" data-mi="toggle-squash" aria-label="Wi-Fi"></button>
<button class="mi-hold" data-mi="hold-to-confirm" data-done-label="Deleted">Hold to delete</button>
<button class="mi-heart" data-mi="liquid-heart" data-count="128"></button>

<script type="module">
  import { autoInit } from './components/index.js';
  autoInit(); // initialises every [data-mi] element once
</script>
```

Or import one at a time: `import { tabPillGlide } from './components/tab-pill-glide/tab-pill-glide.js'`.

| Component | Init | Returns | Events |
|---|---|---|---|
| Toggle Squash | `toggleSquash(el)` | `{ checked }` | `mi:change` |
| Hold to Confirm | `holdToConfirm(el, { duration, reset, doneLabel })` | `{ reset() }` | `mi:confirm` |
| Magnetic Button | `magneticButton(el, { field, strength })` | `{ destroy() }` | — |
| Tab Pill Glide | `tabPillGlide(el)` | `{ select(i), index }` | `mi:change` |
| Skeleton Handoff | `skeletonHandoff(el)` | `{ ready(fill), loading(), set() }` | `mi:ready` |
| Button to Progress | `buttonToProgress(el, { doneLabel, reset })` | `{ start() → { progress(p), success(), error() } }` | `mi:start` `mi:success` `mi:error` |
| Origin-Aware Menu | `originAwareMenu(menuEl)` | `{ open(anchor), close(), bindTrigger(btn), bindContextMenu(area) }` | `mi:select` |
| Search Expand | `searchExpand(el, { placeholder, shortcut })` | `{ open(), close(), value }` | `mi:toggle` `mi:search` |
| Velocity Tilt | `velocityTilt(el, { maxTilt, sensitivity })` | `{ throw(vx, vy) }` | `mi:release` |
| Liquid Heart | `liquidHeart(el, { count })` | `{ liked, count }` | `mi:change` |

Re-theme everything from [`components/tokens.css`](components/tokens.css) (colours, durations,
easing, including a real CSS `linear()` spring).

## Install as a Claude skill

```bash
git clone <this repo> ~/.claude/skills/ui-micro-interactions
```

Claude then loads it whenever you build or polish a UI, or ask for transitions or
"make it feel premium". You can also invoke it by name: *"use the ui-micro-interactions skill"*.

## Verify

```bash
npm install          # playwright-core only — drives your installed Chrome
npm run dev          # terminal 1
npm run screenshots  # terminal 2: 23 behaviour checks + regenerates docs/screenshots
npm run gifs         # records the 10 live component GIFs into docs/gifs (needs ffmpeg)
```

The checks cover the behaviours, not just the rendering: an early release must not
confirm, the skeleton swap shifts layout by 0 px, the menu's `transform-origin` equals the
click point, `/` focuses search, the tilt card springs home, and reduced motion still
changes state. Set `CHROME_PATH` if Chrome isn't in a standard location.

## Structure

```
SKILL.md                 the skill: rules, specs, prompt pack, QA checklist
components/
  tokens.css             timing, easing, colour tokens + reduced-motion collapse
  utils.js               Spring solver, rAF loop, haptics, media-query helpers
  index.css / index.js   everything at once + data-mi auto-init
  <interaction>/         one folder per interaction: .css + .js
demo/index.html          live gallery
scripts/screenshots.mjs  e2e checks + README screenshots
scripts/gifs.mjs         records animated GIFs for the README
docs/screenshots/        generated still images
docs/gifs/               generated component animations
```

The interaction list is inspired by a reel from @waithowstudio. All code, specs and prompts
in this repo are original.
