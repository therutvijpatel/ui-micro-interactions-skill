import { chromium } from 'playwright-core';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 5173;
const BASE = process.env.BASE_URL ?? `http://localhost:${PORT}/skills/otp-seam-fold/demo/index.html`;
const OUT = new URL('../docs/', import.meta.url).pathname;
const TMP = join(tmpdir(), `otp-verify-${Date.now()}`);
const CHROME = process.env.CHROME_PATH ?? [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/opt/pw-browsers/chromium',
].find(existsSync);

mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });

let server = null;
async function ensureServer() {
  try {
    const res = await fetch(BASE);
    if (res.ok) return;
  } catch {}
  server = spawn('python3', ['-m', 'http.server', String(PORT)], {
    cwd: new URL('../../..', import.meta.url).pathname,
    stdio: 'ignore',
  });
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 100));
    try {
      const res = await fetch(BASE);
      if (res.ok) return;
    } catch {}
  }
  throw new Error(`Could not start local server on port ${PORT}`);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail });

await ensureServer();
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 900, height: 820 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

try {
  await page.goto(BASE);
  await page.evaluate(() => document.fonts.ready);
  await wait(250);

  // 1. Typing wrong code triggers checking -> error with red "!"
  await page.click('#try-err');
  await wait(1240);
  const checkingState = await page.getAttribute('#otp', 'data-state');
  check('OTP enters checking state after 6th digit', checkingState === 'checking', checkingState);

  // Flatten stage corners during screenshot/GIF capture so crops have zero dark corner triangles
  await page.evaluate(() => {
    const s = document.getElementById('stage');
    s.style.borderRadius = '0px';
    s.style.boxShadow = 'none';
  });
  const stageBox = await page.locator('#stage').boundingBox();
  const scratch = '/Users/rutvijpatel/.gemini/antigravity-cli/brain/5c886ba2-4939-45a9-ab26-c86cb68c1127/scratch';
  await page.screenshot({ path: join(scratch, 'v3_00_lift.png'), clip: stageBox });
  await wait(440);
  await page.screenshot({ path: join(scratch, 'v3_01_kiss.png'), clip: stageBox });
  await wait(420);
  await page.screenshot({ path: join(OUT, 'state-checking.png'), clip: stageBox });
  await page.screenshot({ path: join(scratch, 'v3_02_sheen.png'), clip: stageBox });

  await wait(780);
  await page.screenshot({ path: join(scratch, 'v3_03_err_black.png'), clip: stageBox });
  await wait(440);
  await page.screenshot({ path: join(scratch, 'v3_04_err_peel.png'), clip: stageBox });
  await wait(380);
  const errState = await page.getAttribute('#otp', 'data-state');
  const errText = await page.locator('.otp-fold__status').textContent();
  check('OTP splits seam on wrong code', errState === 'error', errText);
  await page.screenshot({ path: join(OUT, 'state-error.png'), clip: stageBox });

  // 2. Typing new digit clears error & keeps strikethrough previous attempt
  await page.locator('.otp-fold__input').focus();
  await page.keyboard.type('4');
  await wait(240);
  const retryState = await page.getAttribute('#otp', 'data-state');
  const retryHtml = await page.locator('.otp-fold__status').innerHTML();
  check('Retyping clears error and shows previous attempt', retryState === 'idle' && retryHtml.includes('<s>482-961</s>'), retryHtml);

  // 3. Entering right code folds seam into green checkmark
  await page.click('#reset');
  await wait(200);
  await page.click('#try-ok');
  await wait(3020);
  await page.screenshot({ path: join(scratch, 'v3_05_fold_digits.png'), clip: stageBox });
  await wait(660);
  await page.screenshot({ path: join(scratch, 'v3_06_pour.png'), clip: stageBox });
  await wait(1200);
  const okState = await page.getAttribute('#otp', 'data-state');
  check('Right code folds into verified checkmark', okState === 'success', okState);
  await page.screenshot({ path: join(OUT, 'state-success.png'), clip: stageBox });
  await page.screenshot({ path: join(OUT, 'preview.png'), clip: stageBox });
  await page.screenshot({ path: join(scratch, 'v3_07_verified.png'), clip: stageBox });

  // 4. Paste with hyphen/spaces works
  await page.click('#reset');
  await wait(150);
  await page.locator('.otp-fold__input').evaluate((el) => {
    const dt = new DataTransfer();
    dt.setData('text/plain', 'Code: 482-916');
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  await wait(2400);
  check('Paste strips non-digits and verifies', (await page.getAttribute('#otp', 'data-state')) === 'success');

  // 5. Reduced motion still reaches success state
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.click('#reset');
  await page.click('#try-ok');
  await wait(3200);
  check('Reduced motion still verifies', (await page.getAttribute('#otp', 'data-state')) === 'success');

  // 6. Record clean animated GIF showing wrong code -> red "!" -> right code -> green checkmark
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.click('#reset');
  await wait(300);

  const client = await page.context().newCDPSession(page);
  const frames = [];
  let t0 = 0;
  client.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const ts = metadata.timestamp ?? Date.now() / 1000;
    if (!t0) t0 = ts;
    frames.push({ t: ts - t0, data });
    try { await client.send('Page.screencastFrameAck', { sessionId }); } catch {}
  });
  await client.send('Page.startScreencast', { format: 'png', maxWidth: 900, maxHeight: 820, everyNthFrame: 1 });
  await wait(200);
  await page.click('#try-err');
  await wait(4100);
  await page.click('#try-ok');
  await wait(4700);
  await client.send('Page.stopScreencast');
  await wait(150);

  if (frames.length > 4) {
    const fps = 25;
    const total = frames.at(-1).t;
    const nOut = Math.max(2, Math.floor(total * fps));
    const frameDir = join(TMP, 'frames');
    mkdirSync(frameDir, { recursive: true });
    let j = 0;
    for (let i = 0; i < nOut; i++) {
      const target = i / fps;
      while (j + 1 < frames.length && frames[j + 1].t <= target) j++;
      writeFileSync(join(frameDir, `f${String(i).padStart(4, '0')}.png`), Buffer.from(frames[j].data, 'base64'));
    }
    const crop = `crop=${Math.round(stageBox.width)}:${Math.round(stageBox.height)}:${Math.round(stageBox.x)}:${Math.round(stageBox.y)}`;
    const pal = join(TMP, 'pal.png');
    const outGif = join(OUT, 'otp-seam-fold.gif');
    execFileSync('ffmpeg', ['-y', '-framerate', String(fps), '-i', join(frameDir, 'f%04d.png'), '-vf', `${crop},scale=480:-1:flags=lanczos,palettegen=max_colors=192:stats_mode=diff`, pal], { stdio: 'ignore' });
    execFileSync('ffmpeg', ['-y', '-framerate', String(fps), '-i', join(frameDir, 'f%04d.png'), '-i', pal, '-lavfi', `${crop},scale=480:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, '-loop', '0', outGif], { stdio: 'ignore' });
    check('Recorded animated GIF', existsSync(outGif), `${frames.length} src frames, ${total.toFixed(2)}s`);
  } else {
    check('Recorded animated GIF', false, `only ${frames.length} frames`);
  }

  check('No page errors', errors.length === 0, errors.join(' | '));
} finally {
  await browser.close();
  server?.kill();
  rmSync(TMP, { recursive: true, force: true });
}

const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? `  (${r.detail})` : ''}`);
console.log(`\n${results.length - failed.length}/${results.length} checks passed · assets in skills/otp-seam-fold/docs/`);
process.exit(failed.length ? 1 : 0);
