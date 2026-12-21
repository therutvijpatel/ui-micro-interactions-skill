---
name: ui-ux-skill
description: Master index for the UI UX Skill collection — routes UI polish, transition, micro-interaction, and interactive component tasks to the matching specialized sub-skill under skills/.
---

# UI UX Skill

A curated, growing library of high-craft UI/UX skills distilled from real design inspiration reels. Each skill lives self-contained inside `skills/<slug>/` with its own `SKILL.md`, dependency-free reference component, interactive demo, and preview assets.

## Skills catalog

Load **only** the sub-skill matching the task:

| # | Skill | When to load | Live demo | Source |
|---|---|---|---|---|
| 01 | [`skills/micro-interactions/`](skills/micro-interactions/SKILL.md) | 10 polished micro-interactions: Toggle Squash, Hold to Confirm, Magnetic Button, Tab Pill Glide, Skeleton Handoff, Button to Progress, Origin-Aware Menu, Search Expand, Velocity Tilt, Liquid Heart. | `skills/micro-interactions/demo/` | [@waithowstudio](https://www.instagram.com/reel/DhIwKPMp4m1/) |
| 02 | [`skills/otp-seam-fold/`](skills/otp-seam-fold/SKILL.md) | Minimal monochrome 6-digit OTP verification flow where halves wind up while checking, split with a red `!` on error, and fold into a green checkmark on success. | `skills/otp-seam-fold/demo/` | [@starloom.in](https://www.instagram.com/reel/Dg_H8NTvEF4/) |

## Shared craft bar

Every sub-skill in this repository obeys these rules:

- **Zero dependencies** for reference implementations (vanilla HTML, CSS, ES modules).
- **Accessible by default**: real semantics (`role`, `aria-*`), keyboard parity, visible `:focus-visible`, live status announcements.
- **`prefers-reduced-motion: reduce`**: preserve every state change and colour signal while collapsing travel and 3D transforms.
- **Tuned physics**: prefer critically damped springs (~4–6% overshoot max), fast exits (~40% faster than entrances), and compositor-friendly properties (`transform`, `opacity`, `clip-path`).
- **Verified in a real browser**: every demo ships with an automated Playwright check script and captured previews.

## Adding a new skill from a reel

1. Inspect the reel carefully (caption + video frames across every state change).
2. Create `skills/<slug>/` with:
   - `SKILL.md` (frontmatter `name: <slug>` matching the directory name)
   - `component/` (or `components/` for multi-component packs)
   - `demo/index.html` with a `← UI UX Skill` back link (`../../../`)
   - `docs/` (preview GIF and state screenshots)
   - `scripts/` (automated browser verification + preview capture)
3. Register the skill in:
   - This root `SKILL.md` catalog table
   - Root `index.html` GitHub Pages demo hub
   - Root `README.md` catalog
4. Run its verification script, confirm all checks pass, and commit & push to redeploy GitHub Pages.
