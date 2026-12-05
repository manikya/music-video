// Stage 2 recorder. Starts the previz app (Vite) and drives it in headless Chrome.
//
//   node tools/02_record.mjs --stills              first/mid/last clean frame per shot + contact sheet
//   node tools/02_record.mjs --stills --only 04C   just some shots (comma separated)
//   node tools/02_record.mjs                       full previz.mp4 (24 fps, with song + lyrics)
//   node tools/02_record.mjs --from 59 --to 85     a time range -> previz_<from>-<to>.mp4
//   --clean                                        no lyrics/HUD overlay -> previz_clean.mp4
//   --scale 0.5                                    render smaller for speed (video only)
//   node tools/02_record.mjs --glb [--only 04C]    Stage 2b: first/last frame scenes as .glb + .json
//                                                  -> 02b_previz_blender/scenes/ (default: project/hero_shots.yaml)
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import yaml from 'js-yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(ROOT, '02_previz_threejs');
const OUT = APP;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = Number(process.env.PREVIZ_PORT) || 5178;
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const has = (k) => process.argv.includes(k);

// fresh data from the YAML every run
await new Promise((res, rej) => spawn('node', [path.join(ROOT, 'tools/02_export_previz.mjs')], { stdio: 'inherit' }).on('exit', (c) => (c ? rej(new Error('export failed')) : res())));

const vite = spawn(path.join(APP, 'node_modules/.bin/vite'), ['--port', String(PORT), '--strictPort', '--bypass-lock'] /* the dev server on 5177 may be open too */, { cwd: APP, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((res, rej) => {
  vite.stdout.on('data', (d) => { if (String(d).includes('Local')) res(); });
  vite.on('exit', (c) => rej(new Error(`vite exited (${c}) before starting`)));
});
const cleanup = () => { try { vite.kill(); } catch {} };
process.on('exit', cleanup);

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-webgl', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'],
});
async function open(clean) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('page error:', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') console.error('console:', m.text(), m.location()?.url ?? ''); });
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:${PORT}/?record=1${clean ? '&clean=1' : ''}${arg('--debugcam') ? '&debugcam=' + arg('--debugcam') : ''}${arg('--qs') ? '&' + arg('--qs') : ''}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.previzReady === true', { timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

try {
  if (has('--glb')) {
    const page = await open(true);
    const shots = await page.evaluate(() => window.previz.shots);
    const ids = arg('--only') ? arg('--only').split(',')
      : yaml.load(fs.readFileSync(path.join(ROOT, 'project/hero_shots.yaml'), 'utf8')).hero.map((h) => String(h.id));
    const dir = path.join(ROOT, '02b_previz_blender/scenes');
    fs.mkdirSync(dir, { recursive: true });
    for (const id of ids) {
      const s = shots.find((x) => x.id === id);
      if (!s) { console.error('unknown shot', id); continue; }
      for (const [tag, t] of [['first', s.t0 + 0.02], ['last', s.t1 - 0.05]]) {
        const { glb, meta } = await page.evaluate((tt) => window.previz.exportAt(tt), t);
        fs.writeFileSync(path.join(dir, `${id}_${tag}.glb`), Buffer.from(glb, 'base64'));
        fs.writeFileSync(path.join(dir, `${id}_${tag}.json`), JSON.stringify({ ...meta, tag, glb: `${id}_${tag}.glb` }, null, 1));
        console.log(`scene ${id}_${tag}  ${(glb.length * 0.75 / 1e6).toFixed(1)} MB`);
      }
    }
  } else if (has('--stills')) {
    const page = await open(true);
    const shots = await page.evaluate(() => window.previz.shots);
    const only = arg('--only') ? new Set(arg('--only').split(',')) : null;
    const dir = path.join(OUT, 'frames');
    fs.mkdirSync(dir, { recursive: true });
    const full = await page.evaluate(() => window.previz.data.shots.map((x) => ({ id: x.id, lens: x.lens, frame: x.info?.frame ?? '', crop: x.crop })));
    let cropped = 0;
    const t0 = Date.now();
    for (const s of shots) {
      if (only && !only.has(s.id)) continue;
      const meta = full.find((x) => x.id === s.id);
      const closeUp = /close-up/i.test(meta.frame) || (meta.lens ?? 0) >= 85; // shots.yaml size / lens
      for (const [tag, t] of [['first', s.t0 + 0.02], ['mid', (s.t0 + s.t1) / 2], ['last', s.t1 - 0.05], ...(arg('--us') ? arg('--us').split(',').map((u) => [`u${Math.round(u * 100)}`, s.t0 + (s.t1 - s.t0) * u]) : [])]) { // --us 0.3,0.7: extra stills at those fractions of the shot
        await page.evaluate((tt) => window.previz.renderAt(tt), t);
        await page.screenshot({ path: path.join(dir, `${s.id}_${tag}.png`) });
        // crop check: every visible human's head (crown..chin) must stay inside the picture in close-ups (P is faceless: allowed)
        const fi = has('--heads') || (closeUp && meta.crop !== 'ok') ? await page.evaluate(() => window.__frameInfo) : null;
        if (has('--heads')) for (const h of fi?.heads ?? []) if (h.front && h.y1 > 0 && h.y0 < 1) console.log(`head ${s.id} ${h.who} ${tag}  y ${h.y0.toFixed(2)}..${h.y1.toFixed(2)} (h ${(h.y1 - h.y0).toFixed(2)})  x ${h.left.toFixed(2)}..${h.right.toFixed(2)}`);
        if (closeUp && meta.crop !== 'ok' && !(Array.isArray(meta.crop) && meta.crop.includes(tag))) {
          for (const h of fi?.heads ?? []) {
            if (h.who === 'P' || !h.front) continue;
            const overlaps = h.y1 > 0 && h.y0 < 1 && h.right > 0 && h.left < 1;
            if (overlaps && (h.y0 < 0 || h.y1 > 1)) { cropped++; console.log(`CROPPED HEAD ${s.id} ${h.who} ${tag}  (head y ${h.y0.toFixed(2)}..${h.y1.toFixed(2)})`); }
          }
        }
      }
    }
    console.log(cropped ? `${cropped} cropped-head warning(s)` : 'crop check: no cropped heads');
    console.log(`stills done in ${((Date.now() - t0) / 1000).toFixed(1)} s -> 02_previz_threejs/frames/`);
    // contact sheet of mid frames, labelled (drawn in Chrome; this ffmpeg has no drawtext)
    const list = shots.filter((s) => fs.existsSync(path.join(dir, `${s.id}_mid.png`)));
    const html = `<html><body style="margin:0;background:#111;font:600 18px Helvetica;color:#eee;display:grid;grid-template-columns:repeat(6,320px);gap:6px;padding:6px;width:${6 * 326 + 6}px">${list.map((s) => `<div><img src="file://${path.join(dir, s.id + '_mid.png')}" style="width:320px;height:180px;object-fit:cover;display:block"><div style="padding:2px 4px">${s.id}</div></div>`).join('')}</body></html>`;
    const tmp = path.join(dir, '_sheet.html');
    fs.writeFileSync(tmp, html);
    const sp = await browser.newPage();
    await sp.setViewport({ width: 6 * 326 + 6, height: 400 });
    await sp.goto('file://' + tmp, { waitUntil: 'load' });
    await sp.screenshot({ path: path.join(dir, 'contact_sheet.png'), fullPage: true });
    fs.rmSync(tmp);
    console.log('contact sheet -> 02_previz_threejs/frames/contact_sheet.png');
  } else {
    const page = await open(has('--clean')); // --clean: no lyrics/HUD (motion reference for Stage 3)
    const dur = await page.evaluate(() => window.previz.data.duration);
    const fps = 24;
    const from = +arg('--from', 0), to = +arg('--to', dur);
    const scale = +arg('--scale', 1);
    const name = (from === 0 && to === dur ? 'previz' : `previz_${from}-${to}`) + (has('--clean') ? '_clean' : '') + '.mp4';
    const n = Math.ceil((to - from) * fps); // ceil so the whole song is covered; -shortest then trims to the audio
    const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-ss', String(from), '-t', String(to - from), '-i', path.join(ROOT, '00_source/audio/forbidden-love.mp3'),
      '-vf', `scale=${Math.round(1920 * scale / 2) * 2}:${Math.round(1080 * scale / 2) * 2},format=yuv420p`,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
      path.join(OUT, name)], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let i = 0; i < n; i++) {
      await page.evaluate((tt) => window.previz.renderAt(tt), from + i / fps);
      const buf = await page.screenshot({ type: 'jpeg', quality: 90 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 240 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('exit', r));
    console.log(`wrote 02_previz_threejs/${name} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
} finally {
  await browser.close();
  cleanup();
}

setTimeout(() => process.exit(0), 500);
