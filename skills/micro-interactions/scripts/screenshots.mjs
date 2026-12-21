// Drives every component into its most telling state, checks it behaved,
// and saves README screenshots to docs/screenshots/.
//
//   npm run dev            (in one terminal: serves the repo on :5173)
//   npm run screenshots    (in another)
//
// Uses your installed Chrome through playwright-core; set CHROME_PATH to override.
import { chromium } from 'playwright-core';
import { existsSync, mkdirSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/skills/micro-interactions/demo/index.html';
const OUT = new URL('../docs/screenshots/', import.meta.url).pathname;
const CHROME = process.env.CHROME_PATH ?? [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/opt/pw-browsers/chromium',
].find(existsSync);

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail });
const wait = (ms) => page.waitForTimeout(ms);
const box = async (sel) => (await page.locator(sel).boundingBox());
const center = async (sel) => { const b = await box(sel); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
const attr = (sel, a) => page.locator(sel).first().getAttribute(a);
const shotCard = async (id, file, extra) => {
  const card = await box(`#${id}`);
  let clip = card;
  if (extra) { // union with an element that floats outside the card (the menu)
    const e = await box(extra);
    const x = Math.min(card.x, e.x), y = Math.min(card.y, e.y);
    clip = { x, y, width: Math.max(card.x + card.width, e.x + e.width) - x, height: Math.max(card.y + card.height, e.y + e.height) - y };
  }
  await page.screenshot({ path: `${OUT}${file}.png`, clip });
};
// Fire `action` inside the page, then freeze every CSS animation/transition at `ms`
// so a still image shows a precise mid-motion frame. `thaw()` lets them finish.
const freezeAfter = (selector, ms, action = 'click') => page.evaluate(([sel, ms, action]) => {
  const el = document.querySelector(sel);
  el[action]();
  void document.body.offsetWidth; // start pending transitions now
  document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; });
}, [selector, ms, action]);
const thaw = () => page.evaluate(() => document.getAnimations().forEach((a) => a.play()));
const reveal = async (id) => {
  await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id);
  await wait(150);
};

await page.goto(BASE);
await page.evaluate(() => document.fonts.ready);
await wait(2200); // let the skeleton demo finish its first load

// ---------- hero ----------
await page.screenshot({ path: `${OUT}00-gallery.png` });

// ---------- 01 toggle squash ----------
await reveal('c01');
const bt = '#c01 .mi-toggle[aria-label="Bluetooth"]';
await page.click(bt);
await wait(700);
check('01 toggle flips aria-checked', (await attr(bt, 'aria-checked')) === 'true');
const ad = await center('#c01 .mi-toggle[aria-label="AirDrop"]');
await page.mouse.move(ad.x, ad.y);
await page.mouse.down();
await wait(260);
const thumbW = await page.locator('#c01 .mi-toggle[aria-label="AirDrop"] .mi-toggle__thumb').evaluate((n) => n.getBoundingClientRect().width);
check('01 thumb stretches while pressed', thumbW > 25, `${thumbW.toFixed(1)}px`);
await page.mouse.up();
await wait(700);
await page.click('#c01 .mi-toggle[aria-label="AirDrop"]'); // back to off
await wait(700);
await freezeAfter('#c01 .mi-toggle[aria-label="AirDrop"]', 70); // mid-travel, landing squash
await shotCard('c01', '01-toggle-squash');
await thaw();
await wait(700);

// ---------- 02 hold to confirm ----------
await reveal('c02');
const hold = await center('#c02 .mi-hold');
await page.mouse.move(hold.x, hold.y);
await page.mouse.down();
await wait(300);
await page.mouse.up(); // early release → must drain, not confirm
await wait(500);
check('02 early release does not confirm', !(await page.locator('#c02 .mi-hold').evaluate((n) => n.classList.contains('is-done'))));
check('02 early release shows hint', await page.locator('#c02 .mi-hold-hint.is-visible').count());
await wait(1200);
await page.mouse.down();
await wait(720);
await shotCard('c02', '02-hold-to-confirm');
await wait(700);
check('02 full hold confirms', await page.locator('#c02 .mi-hold').evaluate((n) => n.classList.contains('is-done')));
await page.mouse.up();

// ---------- 03 magnetic ----------
await reveal('c03');
const mb = await box('#c03 .mi-magnetic');
await page.mouse.move(mb.x + mb.width + 40, mb.y - 30, { steps: 8 });
await wait(600);
const shifted = await page.locator('#c03 .mi-magnetic').evaluate((n) => n.style.transform);
check('03 button follows nearby cursor', /translate3d\((?!0\.00px, 0\.00px)/.test(shifted), shifted);
await shotCard('c03', '03-magnetic-button');
await page.mouse.move(5, 5, { steps: 4 });
await wait(900);

// ---------- 04 tab pill glide ----------
await reveal('c04');
await page.click('#c04 [role="tab"]:nth-of-type(3)');
await wait(55); // leading edge ahead → stretched pill mid-flight
await shotCard('c04', '04-tab-pill-glide');
await wait(700);
check('04 third tab selected', (await attr('#c04 [role="tab"]:nth-of-type(3)', 'aria-selected')) === 'true');
await page.focus('#c04 [role="tab"]:nth-of-type(3)');
await page.keyboard.press('ArrowLeft');
await wait(50);
check('04 arrow keys move selection', (await attr('#c04 [role="tab"]:nth-of-type(2)', 'aria-selected')) === 'true');
await wait(600);

// ---------- 05 skeleton handoff ----------
await reveal('c05');
const before = await box('#profile');
await page.evaluate(() => window.__mi.handoff.loading());
await wait(700);
const during = await box('#profile');
check('05 no layout shift between states', Math.abs(before.height - during.height) < 0.5, `${before.height} vs ${during.height}`);
await shotCard('c05', '05-skeleton-handoff');
await page.evaluate(() => window.__mi.handoff.ready());
await wait(900);
check('05 ready sets aria-busy=false', (await attr('#profile', 'aria-busy')) === 'false');

// ---------- 06 button to progress ----------
await reveal('c06');
await page.click('#upload');
await wait(1300);
check('06 button collapses into loading ring', (await attr('#upload', 'data-state')) === 'loading');
await shotCard('c06', '06-button-to-progress');
await page.waitForFunction(() => document.getElementById('upload').dataset.state === 'success', null, { timeout: 8000 });
check('06 reaches success state', true);
await wait(1800);

// ---------- 07 origin-aware menu ----------
await reveal('c07');
const zone = await box('#ctx');
await page.mouse.click(zone.x + zone.width * 0.72, zone.y + zone.height * 0.3, { button: 'right' });
await wait(450);
check('07 context menu opens', (await attr('#menu', 'data-state')) === 'open');
const origin = await page.evaluate(() => getComputedStyle(document.getElementById('menu')).transformOrigin);
check('07 transform-origin is the click point (0,0 when it fits)', origin.startsWith('0px 0px'), origin);
await shotCard('c07', '07-origin-aware-menu', '#menu');
await page.keyboard.press('Escape');
await wait(300);
check('07 Escape closes the menu', await page.locator('#menu').evaluate((n) => n.hidden));

// ---------- 08 search expand ----------
await reveal('c08');
await page.mouse.click(5, 5);
await page.keyboard.press('/');
await wait(80);
await page.keyboard.type('dashboard', { delay: 30 });
await wait(500);
check('08 "/" opens and focuses the field', await page.evaluate(() => document.activeElement?.classList.contains('mi-search__input')));
check('08 typed value kept', (await page.locator('#c08 input').inputValue()) === 'dashboard');
await shotCard('c08', '08-search-expand');
await page.keyboard.press('Escape');
await page.keyboard.press('Escape');
await wait(500);
check('08 Esc twice collapses', !(await page.locator('#c08 .mi-search').evaluate((n) => n.hasAttribute('data-open'))));

// ---------- 09 velocity tilt ----------
await reveal('c09');
const t = await center('#tilt');
await page.mouse.move(t.x, t.y);
await page.mouse.down();
for (let i = 1; i <= 8; i++) { await page.mouse.move(t.x + i * 11, t.y - i * 2); await wait(16); }
await wait(30);
const rot = await page.locator('#tilt').evaluate((n) => +(/rotate\((-?[\d.]+)deg/.exec(n.style.transform)?.[1] ?? 0));
check('09 tilts with drag velocity', Math.abs(rot) > 3, `${rot.toFixed(1)}deg`);
await shotCard('c09', '09-velocity-tilt');
await page.mouse.up();
await wait(1600);
const rest = await page.locator('#tilt').evaluate((n) => n.style.transform);
check('09 springs home after release', /translate3d\(-?0(\.0+)?px, -?0(\.0+)?px/.test(rest), rest);

// ---------- 10 liquid heart ----------
await reveal('c10');
await freezeAfter('#c10 .mi-heart', 120); // mid-pour: wave visible, ring + particles flying
await shotCard('c10', '10-liquid-heart');
await thaw();
await wait(1000);
check('10 liked + count rolled to 129', (await attr('#c10 .mi-heart', 'aria-pressed')) === 'true'
  && (await page.locator('#c10 .mi-heart__num').last().textContent()) === '129');

// ---------- reduced motion still works ----------
await page.emulateMedia({ reducedMotion: 'reduce' });
const airdrop = '#c01 .mi-toggle[aria-label="AirDrop"]';
const was = await attr(airdrop, 'aria-checked');
await page.click(airdrop);
check('reduced motion: toggle still changes state', (await attr(airdrop, 'aria-checked')) !== was);

check('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();

const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
console.log(`\n${results.length - failed.length}/${results.length} checks passed · screenshots in docs/screenshots/`);
process.exit(failed.length ? 1 : 0);
