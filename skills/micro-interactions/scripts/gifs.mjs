// Records real-time animated GIFs of every component in action to docs/gifs/.
//
//   npm run dev    (optional — script starts a temporary server if :5173 isn't up)
//   npm run gifs
//
// Uses Chrome DevTools Protocol Page.startScreencast + system ffmpeg (no extra
// Playwright browser/ffmpeg downloads required).
import { chromium } from 'playwright-core';
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 5173;
const BASE = process.env.BASE_URL ?? `http://localhost:${PORT}/skills/micro-interactions/demo/index.html?static=1`;
const OUT = new URL('../docs/gifs/', import.meta.url).pathname;
const TMP = join(tmpdir(), `mi-gifs-${Date.now()}`);
const CHROME = process.env.CHROME_PATH ?? [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/opt/pw-browsers/chromium',
].find(existsSync);

const VW = 960;
const VH = 720;

mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });

let server = null;
async function ensureServer() {
  try {
    const res = await fetch(`http://localhost:${PORT}/skills/micro-interactions/demo/index.html`);
    if (res.ok) return;
  } catch {}
  server = spawn('python3', ['-m', 'http.server', String(PORT)], {
    cwd: new URL('../../..', import.meta.url).pathname,
    stdio: 'ignore',
  });
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 100));
    try {
      const res = await fetch(`http://localhost:${PORT}/skills/micro-interactions/demo/index.html`);
      if (res.ok) return;
    } catch {}
  }
  throw new Error(`Could not start local server on port ${PORT}`);
}

const CURSOR_SCRIPT = () => {
  const dot = document.createElement('div');
  dot.id = '__mi_rec_cursor';
  Object.assign(dot.style, {
    position: 'fixed',
    left: '-40px',
    top: '-40px',
    width: '20px',
    height: '20px',
    marginLeft: '-10px',
    marginTop: '-10px',
    borderRadius: '50%',
    border: '2px solid rgba(255, 255, 255, 0.92)',
    background: 'rgba(255, 90, 31, 0.34)',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.45)',
    pointerEvents: 'none',
    zIndex: '2147483647',
    transition: 'transform 80ms ease, background 80ms ease, opacity 180ms ease',
    opacity: '0',
  });
  document.documentElement.appendChild(dot);
  window.addEventListener('mousemove', (e) => {
    dot.style.left = `${e.clientX}px`;
    dot.style.top = `${e.clientY}px`;
    dot.style.opacity = '1';
  }, { passive: true });
  window.addEventListener('mousedown', () => {
    dot.style.transform = 'scale(0.75)';
    dot.style.background = 'rgba(255, 90, 31, 0.78)';
  }, { passive: true });
  window.addEventListener('mouseup', () => {
    dot.style.transform = 'scale(1)';
    dot.style.background = 'rgba(255, 90, 31, 0.34)';
  }, { passive: true });
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const scenes = [
  {
    id: 'c01',
    file: '01-toggle-squash',
    fps: 20,
    width: 520,
    showCursor: true,
    async run(page, box, center) {
      const bt = await center('#c01 .mi-toggle[aria-label="Bluetooth"]');
      const ad = await center('#c01 .mi-toggle[aria-label="AirDrop"]');
      await page.mouse.move(bt.x, bt.y, { steps: 10 });
      await wait(120);
      await page.mouse.down();
      await wait(180);
      await page.mouse.up();
      await wait(650);
      await page.mouse.move(ad.x, ad.y, { steps: 10 });
      await wait(120);
      await page.mouse.down();
      await wait(240);
      await page.mouse.up();
      await wait(650);
      await page.mouse.move(bt.x, bt.y, { steps: 8 });
      await page.mouse.click(bt.x, bt.y);
      await wait(450);
      await page.mouse.move(ad.x, ad.y, { steps: 8 });
      await page.mouse.click(ad.x, ad.y);
      await wait(650);
    },
  },
  {
    id: 'c02',
    file: '02-hold-to-confirm',
    fps: 20,
    width: 520,
    showCursor: true,
    async run(page, box, center) {
      const h = await center('#c02 .mi-hold');
      await page.mouse.move(h.x, h.y, { steps: 8 });
      await wait(200);
      // Early release → drains fast + hint
      await page.mouse.down();
      await wait(520);
      await page.mouse.up();
      await wait(850);
      // Full hold → confirms
      await page.mouse.down();
      await wait(1350);
      await page.mouse.up();
      await wait(1000);
    },
  },
  {
    id: 'c03',
    file: '03-magnetic-button',
    fps: 22,
    width: 520,
    showCursor: true,
    async run(page, box, center) {
      const c = await center('#c03 .mi-magnetic');
      const b = await box('#c03 .mi-magnetic');
      const rx = b.width / 2 + 44;
      const ry = b.height / 2 + 36;
      await page.mouse.move(c.x - rx - 35, c.y, { steps: 6 });
      await wait(150);
      for (let i = 0; i <= 48; i++) {
        const a = Math.PI + (i / 48) * Math.PI * 2;
        await page.mouse.move(c.x + Math.cos(a) * rx, c.y + Math.sin(a) * ry);
        await wait(32);
      }
      await page.mouse.move(c.x + rx + 55, c.y - 30, { steps: 6 });
      await wait(650);
    },
  },
  {
    id: 'c04',
    file: '04-tab-pill-glide',
    fps: 22,
    width: 520,
    showCursor: true,
    async run(page, box, center) {
      const t1 = await center('#c04 [role="tab"]:nth-of-type(1)');
      const t2 = await center('#c04 [role="tab"]:nth-of-type(2)');
      const t3 = await center('#c04 [role="tab"]:nth-of-type(3)');
      await page.mouse.move(t2.x, t2.y, { steps: 8 });
      await page.mouse.click(t2.x, t2.y);
      await wait(550);
      await page.mouse.move(t3.x, t3.y, { steps: 8 });
      await page.mouse.click(t3.x, t3.y);
      await wait(600);
      await page.mouse.move(t1.x, t1.y, { steps: 10 });
      await page.mouse.click(t1.x, t1.y);
      await wait(700);
    },
  },
  {
    id: 'c05',
    file: '05-skeleton-handoff',
    fps: 18,
    width: 520,
    showCursor: false,
    async setup(page) {
      await page.evaluate(() => window.__mi.handoff.ready(({ set }) => {
        set('.profile__name', 'Riya Patel');
        set('.profile__handle', '@riya.designs · 2h');
        set('.profile__body', 'Shipped the new onboarding flow today. Every state change now has a transition — it finally feels finished.');
      }));
      await wait(500);
    },
    async run(page) {
      await wait(300);
      await page.click('#reload');
      await wait(2400);
    },
  },
  {
    id: 'c06',
    file: '06-button-to-progress',
    fps: 20,
    width: 520,
    showCursor: true,
    async run(page, box, center) {
      const b = await center('#upload');
      await page.mouse.move(b.x, b.y, { steps: 8 });
      await wait(200);
      await page.mouse.click(b.x, b.y);
      await page.mouse.move(b.x + 120, b.y + 42, { steps: 10 });
      await page.waitForFunction(() => document.getElementById('upload').dataset.state === 'success', null, { timeout: 9000 });
      await wait(1100);
    },
  },
  {
    id: 'c07',
    file: '07-origin-aware-menu',
    fps: 20,
    width: 520,
    showCursor: true,
    async run(page, box, center) {
      const trig = await center('#menu-trigger');
      await page.mouse.move(trig.x, trig.y, { steps: 8 });
      await wait(150);
      await page.mouse.click(trig.x, trig.y);
      await wait(700);
      await page.keyboard.press('Escape');
      await wait(350);
      const z = await box('#ctx');
      const px = z.x + z.width * 0.72;
      const py = z.y + z.height * 0.34;
      await page.mouse.move(px, py, { steps: 10 });
      await wait(150);
      await page.mouse.click(px, py, { button: 'right' });
      await wait(750);
      await page.keyboard.press('Escape');
      await wait(350);
    },
  },
  {
    id: 'c08',
    file: '08-search-expand',
    fps: 20,
    width: 520,
    showCursor: false,
    async run(page) {
      await wait(300);
      await page.keyboard.press('/');
      await wait(450);
      await page.keyboard.type('dashboard', { delay: 75 });
      await wait(650);
      await page.keyboard.press('Escape'); // clears
      await wait(300);
      await page.keyboard.press('Escape'); // collapses
      await wait(600);
    },
  },
  {
    id: 'c09',
    file: '09-velocity-tilt',
    fps: 22,
    width: 520,
    showCursor: true,
    async run(page, box, center) {
      const t = await center('#tilt');
      await page.mouse.move(t.x, t.y, { steps: 8 });
      await wait(150);
      await page.mouse.down();
      for (let i = 1; i <= 10; i++) {
        await page.mouse.move(t.x + i * 11, t.y - i * 3);
        await wait(16);
      }
      await wait(60);
      for (let i = 1; i <= 16; i++) {
        await page.mouse.move(t.x + 110 - i * 14, t.y - 30 + i * 4);
        await wait(16);
      }
      await page.mouse.up();
      await wait(1300);
    },
  },
  {
    id: 'c10',
    file: '10-liquid-heart',
    fps: 22,
    width: 520,
    showCursor: true,
    async run(page, box, center) {
      const h = await center('#c10 .mi-heart');
      await page.mouse.move(h.x, h.y, { steps: 8 });
      await wait(180);
      await page.mouse.click(h.x, h.y);
      await page.mouse.move(h.x + 86, h.y + 38, { steps: 10 });
      await wait(1150);
      await page.mouse.move(h.x, h.y, { steps: 10 });
      await page.mouse.click(h.x, h.y);
      await page.mouse.move(h.x + 86, h.y + 38, { steps: 10 });
      await wait(650);
    },
  },
];

const filterIds = process.argv.slice(2);
const selectedScenes = filterIds.length ? scenes.filter((s) => filterIds.includes(s.id)) : scenes;

await ensureServer();
const browser = await chromium.launch({ executablePath: CHROME, headless: true });

try {
  for (const scene of selectedScenes) {
    const context = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.goto(BASE);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate((id) => {
      document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    }, scene.id);
    if (scene.showCursor) await page.evaluate(CURSOR_SCRIPT);
    await wait(250);
    if (scene.setup) await scene.setup(page);

    const box = async (sel) => page.locator(sel).boundingBox();
    const center = async (sel) => {
      const b = await box(sel);
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    };

    const cardBox = await box(`#${scene.id}`);
    const padRight = scene.id === 'c07' ? 120 : 0;
    const cropX = Math.max(0, Math.round(cardBox.x));
    const cropY = Math.max(0, Math.round(cardBox.y));
    const cropW = Math.min(VW - cropX, Math.round(cardBox.width + padRight));
    const cropH = Math.min(VH - cropY, Math.round(cardBox.height));

    const sceneDir = join(TMP, scene.file);
    mkdirSync(sceneDir, { recursive: true });

    const client = await context.newCDPSession(page);
    const frames = [];
    client.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
      const idx = String(frames.length).padStart(5, '0');
      const fp = join(sceneDir, `f${idx}.png`);
      writeFileSync(fp, Buffer.from(data, 'base64'));
      frames.push({ path: fp, ts: metadata.timestamp });
      try { await client.send('Page.screencastFrameAck', { sessionId }); } catch {}
    });

    await client.send('Page.startScreencast', {
      format: 'png',
      maxWidth: VW,
      maxHeight: VH,
      everyNthFrame: 1,
    });
    // Kick compositor once so an initial resting frame is recorded
    await wait(80);
    const tStart = Date.now() / 1000;
    await scene.run(page, box, center);
    await client.send('Page.stopScreencast');
    const tEnd = Date.now() / 1000;

    await context.close();

    if (frames.length < 2) {
      throw new Error(`Too few frames captured for ${scene.file}: ${frames.length}`);
    }

    // Build ffmpeg concat file preserving real inter-frame durations
    const lines = [];
    for (let i = 0; i < frames.length; i++) {
      const nextTs = i + 1 < frames.length ? frames[i + 1].ts : Math.max(frames[i].ts + 0.05, tEnd);
      const dur = Math.max(0.02, Math.min(1.5, nextTs - frames[i].ts));
      lines.push(`file '${frames[i].path}'`);
      lines.push(`duration ${dur.toFixed(4)}`);
    }
    lines.push(`file '${frames[frames.length - 1].path}'`);
    const listFile = join(sceneDir, 'frames.txt');
    writeFileSync(listFile, `${lines.join('\n')}\n`);

    const outGif = join(OUT, `${scene.file}.gif`);
    const filter = `crop=${cropW}:${cropH}:${cropX}:${cropY},fps=${scene.fps},scale=${scene.width}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`;
    execFileSync('ffmpeg', [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', listFile,
      '-vf', filter,
      '-loop', '0',
      outGif,
    ], { stdio: 'ignore' });

    const kb = Math.round(statSync(outGif).size / 1024);
    console.log(`✓ ${scene.file}.gif (${kb} KB, ${frames.length} src frames, ${(tEnd - tStart).toFixed(2)}s, ${scene.fps}fps)`);
  }
} finally {
  await browser.close();
  if (server) server.kill('SIGTERM');
  rmSync(TMP, { recursive: true, force: true });
}
