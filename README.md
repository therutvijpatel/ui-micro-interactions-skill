# UI UX Skill

A curated, growing collection of UI/UX skills, interactive demos, and dependency-free reference components distilled from real design reels.

**Live Demo Hub:** https://therutvijpatel.github.io/ui-micro-interactions-skill/

## Skills inside this repo

| # | Skill | Description | Live Demo | Source |
|---|---|---|---|---|
| 01 | [`micro-interactions`](skills/micro-interactions/SKILL.md) | 10 smooth, zero-dependency micro-interactions (Toggle Squash, Hold to Confirm, Magnetic Button, Tab Pill Glide, Skeleton Handoff, Button to Progress, Origin-Aware Menu, Search Expand, Velocity Tilt, Liquid Heart) + exact specs, prompt pack, and QA checklist. | [Open demo](https://therutvijpatel.github.io/ui-micro-interactions-skill/skills/micro-interactions/demo/) | [@waithowstudio](https://www.instagram.com/reel/DhIwKPMp4m1/) |
| 02 | [`otp-seam-fold`](skills/otp-seam-fold/SKILL.md) | Minimal monochrome 6-digit OTP verification flow where two joined halves wind up while checking, split with a red `!` on wrong code (keeping digits readable), and fold at the centre dash into a green checkmark on success. | [Open demo](https://therutvijpatel.github.io/ui-micro-interactions-skill/skills/otp-seam-fold/demo/) | [@starloom.in](https://www.instagram.com/reel/Dg_H8NTvEF4/) |

## Previews

### 01 · Micro-interactions

![Micro-interactions Gallery](skills/micro-interactions/docs/screenshots/00-gallery.png)

| | |
|---|---|
| **Toggle Squash**<br>![Toggle Squash](skills/micro-interactions/docs/gifs/01-toggle-squash.gif) | **Hold to Confirm**<br>![Hold to Confirm](skills/micro-interactions/docs/gifs/02-hold-to-confirm.gif) |
| **Magnetic Button**<br>![Magnetic Button](skills/micro-interactions/docs/gifs/03-magnetic-button.gif) | **Tab Pill Glide**<br>![Tab Pill Glide](skills/micro-interactions/docs/gifs/04-tab-pill-glide.gif) |
| **Skeleton Handoff**<br>![Skeleton Handoff](skills/micro-interactions/docs/gifs/05-skeleton-handoff.gif) | **Button to Progress**<br>![Button to Progress](skills/micro-interactions/docs/gifs/06-button-to-progress.gif) |
| **Origin-Aware Menu**<br>![Origin-Aware Menu](skills/micro-interactions/docs/gifs/07-origin-aware-menu.gif) | **Search Expand**<br>![Search Expand](skills/micro-interactions/docs/gifs/08-search-expand.gif) |
| **Velocity Tilt**<br>![Velocity Tilt](skills/micro-interactions/docs/gifs/09-velocity-tilt.gif) | **Liquid Heart**<br>![Liquid Heart](skills/micro-interactions/docs/gifs/10-liquid-heart.gif) |

### 02 · OTP Seam Fold

![OTP Seam Fold animation](skills/otp-seam-fold/docs/otp-seam-fold.gif)

| Checking | Wrong code | Verified |
|---|---|---|
| ![Checking state](skills/otp-seam-fold/docs/state-checking.png) | ![Error state](skills/otp-seam-fold/docs/state-error.png) | ![Verified state](skills/otp-seam-fold/docs/state-success.png) |

## Run locally

ES modules require HTTP rather than `file://`:

```bash
npm run dev
```

Open <http://localhost:5173/> for the demo hub.

## Verify

```bash
npm install
npm run dev                  # terminal 1
npm run screenshots:micro    # 23 checks + screenshots for micro-interactions
npm run gifs:micro           # regenerates the 10 animated GIFs (needs ffmpeg)
npm run verify:otp           # checks + state screenshots + GIF for otp-seam-fold
```

## Install as an agent skill

Link the root router skill (`ui-ux-skill`) or any individual sub-skill under `skills/`:

```bash
# umbrella skill (routes to every sub-skill)
ln -s "$(pwd)" ~/.claude/skills/ui-ux-skill

# or individual skills
ln -s "$(pwd)/skills/micro-interactions" ~/.claude/skills/micro-interactions
ln -s "$(pwd)/skills/otp-seam-fold" ~/.claude/skills/otp-seam-fold
```

## Repository layout

```text
SKILL.md                         root router skill (ui-ux-skill)
index.html                       GitHub Pages demo hub
demo/index.html                  redirect to skills/micro-interactions/demo/
skills/
  micro-interactions/
    SKILL.md
    components/                  tokens.css, utils.js, index.{css,js}, 10 interactions
    demo/index.html
    docs/                        screenshots/ + gifs/
    scripts/                     screenshots.mjs + gifs.mjs
  otp-seam-fold/
    SKILL.md
    component/                   otp-seam-fold.{css,js}
    demo/index.html
    docs/                        otp-seam-fold.gif + state screenshots
    scripts/verify.mjs
```

## Adding a new reel

Create `skills/<slug>/` with `SKILL.md`, dependency-free component files, `demo/index.html`, `docs/`, and a verification script, then add one entry to root `SKILL.md`, `index.html`, and `README.md`.
