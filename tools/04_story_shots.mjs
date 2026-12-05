// Story shots: hero stills at chosen moments + a composed story board page.
//   node tools/04_story_shots.mjs --probe [--only 01A,02B1]   candidate frames (1x) -> $PROBE_DIR (default project/story_shots/_probe)
//   node tools/04_story_shots.mjs                             final stills (SCALE=2 -> 3840x2160) + story_shots.png/.pdf
//   --scale 1   fall back to 1920x1080     --compose-only   rebuild the board from existing stills
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(ROOT, '02_previz_threejs');
const BASE = path.join(ROOT, 'project/story_shots');
const LIFELIKE = process.argv.includes('--lifelike'); // compose the board from project/story_shots/lifelike
const OUT = LIFELIKE ? path.join(BASE, 'lifelike') : BASE;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 5187;
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const has = (k) => process.argv.includes(k);
const SCALE = +arg('--scale', 2);

// id, slug, t (seconds into the song; null = not chosen yet), one-line story beat
const PICKS = [
  ['01A', 'piano_cliff_dawn', null, 'Flash-forward: his last chord on an old piano at the cliff edge, violet dawn.'],
  ['02B1', 'polite_smile', null, 'A proposal visit: she smiles politely while her mother takes her arm.'],
  ['03C', 'window_night_sea', null, 'Sleepless at her window, she watches the dark sea and a tear falls.'],
  ['04C', 'pass_in_fog', null, 'On the misty tea path they pass without a word, both slowing by half a step.'],
  ['05C2', 'hand_in_hand_tea', null, 'The life they never had: hand in hand between the golden tea rows.'],
  ['05C3', 'together_at_piano', null, 'In the fantasy she rests her head on his shoulder as he plays for her.'],
  ['06B', 'warm_marriage_bed', null, 'Back in his real life: his wife asleep in his arms, he lies awake.'],
  ['08C', 'eyes_lock', null, 'At the gathering, across the crowd, their eyes lock and his fingers go still.'],
  ['09A', 'rain_crying', null, 'After the party she walks out into the rain, crying.'],
  ['10D', 'landline_no_answer', null, 'At home she calls on the landline, and no one answers.'],
  ['11B', 'family_dinner', null, 'He goes home to dinner with his wife, his daughter and his little son.'],
  ['11C', 'footprints_washed', null, 'Her footprints to the water, smoothed away by one wave. The last image.'],
];
const TIMES = JSON.parse(process.env.PICK_TIMES || '{}'); // optional override {"01A":2.5}
const timeFile = path.join(BASE, 'picks.json');
const saved = fs.existsSync(timeFile) ? JSON.parse(fs.readFileSync(timeFile, 'utf8')) : {};
const data = JSON.parse(fs.readFileSync(path.join(APP, 'public/data.json'), 'utf8'));
const shotById = Object.fromEntries(data.shots.map((s) => [s.id, s]));
const only = arg('--only') ? new Set(arg('--only').split(',')) : null;
const tc = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
const num = (i) => String(i + 1).padStart(2, '0');
const fileOf = (i) => path.join(OUT, `${num(i)}_${PICKS[i][0]}_${PICKS[i][1]}.png`);
const timeOf = (p) => TIMES[p[0]] ?? saved[p[0]] ?? p[2];

async function render(items, dir, scale, nameFn) {
  const vite = spawn(path.join(APP, 'node_modules/.bin/vite'), ['--port', String(PORT), '--strictPort', '--bypass-lock'], { cwd: APP, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((res, rej) => { vite.stdout.on('data', (d) => { if (String(d).includes('Local')) res(); }); vite.on('exit', (c) => rej(new Error('vite exited ' + c))); });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-webgl', '--hide-scrollbars'] });
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error('page error:', e.message));
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: scale });
    await page.goto(`http://localhost:${PORT}/?record=1&clean=1`, { waitUntil: 'networkidle0' });
    await page.waitForFunction('window.previzReady === true', { timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    for (const [name, t] of items) {
      await page.evaluate((tt) => window.previz.renderAt(tt), t);
      await page.screenshot({ path: path.join(dir, name) });
      console.log('shot', name, t.toFixed(2));
    }
  } finally { await browser.close(); vite.kill(); }
}

async function compose() {
  const thumbDir = path.join(OUT, '_thumbs'); // 1500 px JPEGs keep the board and PDF light
  fs.mkdirSync(thumbDir, { recursive: true });
  PICKS.forEach((p, i) => { const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', fileOf(i), '-vf', 'scale=1500:-1', '-q:v', '2', path.join(thumbDir, num(i) + '.jpg')]); if (r.status) throw new Error('ffmpeg thumb failed'); });
  const cards = PICKS.map((p, i) => {
    const t = timeOf(p), s = shotById[p[0]];
    const ly = data.lyrics.find((l) => t >= l.start && t < l.end);
    return `<div class="card"><div class="img"><img src="file://${path.join(thumbDir, num(i) + '.jpg')}"><span class="n">${num(i)}</span></div>
      <div class="meta"><b>${p[0]}</b> · ${tc(t)} · ${s.title}</div><div class="beat">${p[3]}</div>
      ${ly ? `<div class="si">${ly.text}</div><div class="en">${ly.en}</div>` : '<div class="si none">(instrumental)</div>'}</div>`;
  }).join('');
  const html = `<html><head><meta charset="utf-8"><style>
  body{margin:0;background:#0d0c10;color:#e8e2d8;font-family:Helvetica,Arial,sans-serif;width:2400px;padding:90px 80px 70px;box-sizing:border-box}
  h1{margin:0;text-align:center;font:400 64px 'Sinhala Sangam MN','Noto Sans Sinhala',serif;letter-spacing:1px;color:#f1d9a8}
  h2{margin:14px 0 8px;text-align:center;font:300 38px Georgia,serif;letter-spacing:6px;text-transform:uppercase;color:#bfb6a6}
  .rule{height:1px;background:linear-gradient(90deg,transparent,#8a7550,transparent);margin:34px 0 54px}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:56px 44px}
  .img{position:relative;line-height:0;box-shadow:0 8px 30px #000}.img img{width:100%;aspect-ratio:${LIFELIKE ? "3/2" : "2.39/1"};object-fit:cover;display:block;border:1px solid #2b2823}
  .n{position:absolute;left:14px;top:12px;font:700 34px Georgia,serif;color:#f1d9a8;text-shadow:0 2px 6px #000;line-height:1}
  .meta{margin-top:16px;font:600 22px Helvetica;letter-spacing:1px;color:#a99f8c}.meta b{color:#f1d9a8}
  .beat{margin-top:8px;font:italic 28px/1.3 Georgia,serif;color:#e8e2d8}
  .si{margin-top:12px;font:30px/1.5 'Sinhala Sangam MN','Noto Sans Sinhala',sans-serif;color:#f1d9a8}.si.none{font-size:20px;color:#6d675b;font-family:Helvetica}
  .en{font:20px Helvetica;color:#8d8576}
  .foot{margin-top:60px;text-align:center;font:18px Helvetica;letter-spacing:3px;color:#5f5a50}
  </style></head><body><h1>තහනම් පෙමකට බැඳුණු</h1><h2>Forbidden Love: story shots${LIFELIKE ? ' (photoreal)' : ''}</h2><div class="rule"></div>
  <div class="grid">${cards}</div><div class="foot">${LIFELIKE ? 'PHOTOREAL STORY SHOTS · STORYBOARD V6' : 'THREE.JS PREVIZ · STORYBOARD V6'}</div></body></html>`;
  const tmp = path.join(OUT, '_board.html');
  fs.writeFileSync(tmp, html);
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files'] });
  const pg = await browser.newPage();
  await pg.setViewport({ width: 2400, height: 1000, deviceScaleFactor: 1 });
  await pg.goto('file://' + tmp, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(OUT, LIFELIKE ? 'story_shots_lifelike.png' : 'story_shots.png'), fullPage: true });
  const h = await pg.evaluate(() => document.documentElement.scrollHeight);
  await pg.pdf({ path: path.join(OUT, LIFELIKE ? 'story_shots_lifelike.pdf' : 'story_shots.pdf'), width: '2400px', height: h + 2 + 'px', printBackground: true, pageRanges: '1' });
  await browser.close();
  fs.rmSync(tmp); fs.rmSync(thumbDir, { recursive: true });
  console.log(`board composed in ${path.relative(ROOT, OUT)}`);
}

if (LIFELIKE && !has('--compose-only')) throw new Error('--lifelike only works with --compose-only');
if (has('--compose-only')) await compose();
else if (has('--probe')) {
  const dir = process.env.PROBE_DIR || path.join(OUT, '_probe');
  fs.mkdirSync(dir, { recursive: true });
  const items = [];
  for (const p of PICKS) {
    if (only && !only.has(p[0])) continue;
    const s = shotById[p[0]];
    for (const f of [0.1, 0.3, 0.5, 0.7, 0.9]) items.push([`${p[0]}_${Math.round(f * 100)}.png`, s.t0 + (s.t1 - s.t0) * f]);
  }
  await render(items, dir, 1);
} else {
  fs.mkdirSync(OUT, { recursive: true });
  const items = PICKS.map((p, i) => [p, i]).filter(([p]) => (!only || only.has(p[0]))).map(([p, i]) => {
    if (timeOf(p) == null) throw new Error('no time chosen for ' + p[0]);
    return [path.basename(fileOf(i)), timeOf(p)];
  });
  await render(items, OUT, SCALE);
  await compose();
}
setTimeout(() => process.exit(0), 300);
