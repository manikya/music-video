#!/usr/bin/env node
// Generates 08_hyperframes/frames-film/index.html: the "frame animatic" (photoreal frames from project/frames_plan.json
// cut to the song). Run: node tools/08_frames_film.mjs   (converts frames to 2400 px JPEGs, then writes index.html)
// Per-frame vertical anchors live in ANCHOR below (0 = top of the still sits in the 2.39 window, 1 = bottom).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, '08_hyperframes/forbidden-love');
const PROJ = path.join(ROOT, '08_hyperframes/frames-film');
const DURATION = 227.98, FPS = 24;
const XF_SHOT = 0.35, XF_IN = 0.8; // dissolve at a new shot / between frames inside a shot
const BAR_H = (1080 - 803) / 2, PIC_H = 803, IMG_W = 1920;
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'project/frames_plan.json'), 'utf8'));
const ANCHOR = fs.existsSync(path.join(ROOT, 'project/film_frames/anchors.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'project/film_frames/anchors.json'), 'utf8')) : {};
const DEFAULT_ANCHOR = 0.3;

for (const d of ['assets/frames', 'assets/fonts', 'assets/logo']) fs.mkdirSync(path.join(PROJ, d), { recursive: true });
fs.copyFileSync(path.join(SRC, 'assets/forbidden-love.mp3'), path.join(PROJ, 'assets/forbidden-love.mp3'));
fs.copyFileSync(path.join(SRC, 'assets/fonts/SinhalaSangamMN.ttc'), path.join(PROJ, 'assets/fonts/SinhalaSangamMN.ttc'));
fs.copyFileSync(path.join(ROOT, '00_source/logo/logo_gold.png'), path.join(PROJ, 'assets/logo/logo_gold.png'));
// luminance-alpha copy (black becomes transparent) so the logo needs no blend to sit on the plate
fs.copyFileSync(path.join(ROOT, '08_hyperframes/teaser/assets/logo/logo_gold_alpha.png'), path.join(PROJ, 'assets/logo/logo_gold_alpha.png'));
for (const f of ['AGENTS.md', 'CLAUDE.md', 'hyperframes.json']) fs.copyFileSync(path.join(SRC, f), path.join(PROJ, f));
fs.writeFileSync(path.join(PROJ, 'package.json'), fs.readFileSync(path.join(SRC, 'package.json'), 'utf8').replace('"forbidden-love"', '"frames-film"'));
fs.writeFileSync(path.join(PROJ, 'meta.json'), JSON.stringify({ id: 'frames-film', name: 'frames-film', createdAt: new Date().toISOString() }, null, 2));

function jpegSize(file) {
  const b = fs.readFileSync(file); let o = 2;
  while (o < b.length) {
    if (b[o] !== 0xff) { o++; continue; }
    const m = b[o + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: b.readUInt16BE(o + 5), w: b.readUInt16BE(o + 7) };
    o += 2 + b.readUInt16BE(o + 2);
  }
  throw new Error('no SOF in ' + file);
}
const srcOf = (f) => (f.reuse ? path.join(ROOT, f.reuse) : path.join(ROOT, 'project/film_frames', `${f.name}.png`));
const data = JSON.parse(fs.readFileSync(path.join(ROOT, '02_previz_threejs/public/data.json'), 'utf8'));
const lyrics = data.lyrics;
const r = (n) => +n.toFixed(3);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// shot start times from the shot list
const sec = (s) => { const m = s.match(/(\d+):([\d.]+)/); return +m[1] * 60 + +m[2]; };
const csv = fs.readFileSync(path.join(ROOT, '03_ai_render_pack/shots.csv'), 'utf8');
const shotStart = {};
for (const m of csv.matchAll(/^"([0-9A-Z]+)","(\d+:[\d.]+)"/gm)) shotStart[m[1]] = sec(m[2]);

// a frame holds from its start to the next frame's start; a shot's first frame starts at the shot cut,
// later frames start halfway between their pick time and the previous one's
const frames = [];
plan.forEach((f, i) => {
  const first = !plan[i - 1] || plan[i - 1].shot !== f.shot;
  const start = i === 0 ? 0 : first ? shotStart[f.shot] : (plan[i - 1].t + f.t) / 2;
  frames.push({ ...f, i, first, start });
});
frames.forEach((f, i) => { f.end = i + 1 < frames.length ? frames[i + 1].start : DURATION; });
let missing = 0;
frames.forEach((f) => {
  const src = srcOf(f), out = path.join(PROJ, 'assets/frames', `${f.name}.jpg`);
  if (!fs.existsSync(src)) { console.warn('MISSING', f.name); missing++; return; }
  if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(src).mtimeMs)
  {
    // some stills have black bars baked in: crop them off when they cover more than 4 % of the height
    let crop = '';
    const log = spawnSync('ffmpeg', ['-v', 'info', '-i', src, '-vf', 'cropdetect=limit=20:round=2', '-frames:v', '3', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';
    const m = [...log.matchAll(/crop=(\d+):(\d+):(\d+):(\d+)/g)].pop();
    const hh = +(log.match(/Video: [^\n]*?, \d+x(\d+)/)?.[1] ?? 1024);
    if (m && +m[4] > 0.04 * hh && +m[3] === 0) crop = `crop=${m[1]}:${m[2]}:${m[3]}:${m[4]},`;
    if (crop) console.log('cropped baked-in bars:', f.name, crop);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vf', `${crop}scale=2400:-2:flags=lanczos`, '-q:v', '2', out]);
  }
  const sz = jpegSize(out);
  f.imgH = Math.round((IMG_W * sz.h) / sz.w); f.over = Math.max(0, f.imgH - PIC_H);
  f.anchor = ANCHOR[f.name] ?? ANCHOR[f.shot] ?? DEFAULT_ANCHOR;
  f.file = `assets/frames/${f.name}.jpg`;
});
if (missing) { console.error(`${missing} frames missing; aborting`); process.exit(1); }
// front-load: frame k stays visible under the dissolve of frame k+1
frames.forEach((f, i) => {
  const nxt = frames[i + 1];
  f.xf = f.first ? XF_SHOT : XF_IN;
  f.visStart = f.start; f.visEnd = nxt ? nxt.start + (nxt.first ? XF_SHOT : XF_IN) : DURATION; f.dur = r(f.visEnd - f.visStart);
});

const frameHtml = frames.map((f) => `      <div id="f-${f.name}" class="clip shot" data-start="${r(f.visStart)}" data-duration="${f.dur}" data-track-index="${1 + (f.i % 2)}" style="z-index:${f.i + 1}">
        <div class="pic" id="pic-${f.name}" data-layout-allow-overflow><img id="img-${f.name}" src="${f.file}" alt="${esc(f.shot)} frame" style="top:${-Math.round(f.anchor * f.over)}px;height:${f.imgH}px" /></div>
      </div>`).join('\n');
const lyricHtml = lyrics.map((l, i) => `      <div id="lyric-${i + 1}" class="clip lyric" data-start="${r(l.start)}" data-duration="${r(l.end - l.start)}" data-track-index="3">
        <div class="lyric-in" id="lyric-in-${i + 1}"><div class="si">${esc(l.text)}</div><div class="en">${esc(l.en)}</div></div>
      </div>`).join('\n');

const tw = [];
frames.forEach((f, k) => {
  const dir = k % 2 ? -1 : 1;
  const zoy = Math.round(f.anchor * f.over + 0.3 * PIC_H);
  tw.push(`tl.fromTo("#img-${f.name}", { scale: 1, x: ${-12 * dir}, transformOrigin: "50% ${zoy}px" }, { scale: 1.06, x: ${12 * dir}, duration: ${f.dur}, ease: "none" }, ${r(f.visStart)});`);
  if (f.i > 0) tw.push(`tl.fromTo("#pic-${f.name}", { opacity: 0 }, { opacity: 1, duration: ${f.xf}, ease: "power1.inOut" }, ${r(f.visStart)});`);
});
lyrics.forEach((l, i) => {
  const d = l.end - l.start, fd = Math.min(0.6, d / 3);
  tw.push(`tl.fromTo("#lyric-in-${i + 1}", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: ${r(fd)}, ease: "power2.out" }, ${r(l.start)});`);
  tw.push(`tl.to("#lyric-in-${i + 1}", { opacity: 0, duration: ${r(fd)}, ease: "power1.in" }, ${r(l.end - fd - 0.02)});`);
});
const END_AT = 221.0; // end title lands on the 11E dark plate
tw.push(`tl.fromTo("#title-in", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1.4, ease: "power2.out" }, 0.8);`);
tw.push(`tl.to("#title-in", { opacity: 0, duration: 1.2, ease: "power1.in" }, 6.6);`);
tw.push(`tl.fromTo("#logo-wrap", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 1.8, ease: "power2.out" }, ${END_AT});`);
tw.push(`tl.fromTo("#end-text", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1.6, ease: "power2.out" }, ${END_AT + 1.2});`);
tw.push(`tl.fromTo("#blackout-in", { opacity: 0 }, { opacity: 1, duration: 1.8, ease: "power1.inOut" }, ${r(DURATION - 1.85)});`);

const html = `<!doctype html>
<html lang="en" data-resolution="landscape">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      /* GENERATED by tools/08_frames_film.mjs - edit the generator, not this file. */
      @font-face { font-family: "Sinhala Sangam MN"; src: local("Sinhala Sangam MN"), url("assets/fonts/SinhalaSangamMN.ttc"); font-weight: 400; }
      @font-face { font-family: "Noto Sans Sinhala"; src: local("Noto Sans Sinhala"); font-weight: 400; }
      :root { --ground: #000; --cream: #f6e7c8; --cream-dim: #e3cfa6; --font-display: "Sinhala Sangam MN", "Noto Sans Sinhala", serif; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: var(--ground); }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #000; font-family: var(--font-display); }
      .shot { position: absolute; left: 0; top: ${r(BAR_H)}px; width: 1920px; height: ${PIC_H}px; overflow: hidden; }
      .pic { position: absolute; left: 0; top: 0; width: 1920px; height: ${PIC_H}px; overflow: hidden; }
      .pic img { position: absolute; left: 0; width: 1920px; display: block; }
      .bar { position: absolute; left: 0; width: 1920px; background: #000; z-index: 140; }
      #bar-top { top: 0; height: ${r(BAR_H)}px; }
      #bar-bottom { bottom: 0; height: ${r(BAR_H)}px; }
      .lyric { position: absolute; left: 0; width: 1920px; bottom: 0; height: ${r(BAR_H)}px; z-index: 150; }
      .lyric-in { position: absolute; left: 0; right: 0; bottom: 28px; text-align: center; color: var(--cream); text-shadow: 0 2px 10px rgba(0,0,0,0.85); }
      .lyric .si { font-size: 44px; line-height: 1.35; letter-spacing: 0.01em; }
      .lyric .en { font-size: 28px; line-height: 1.25; margin-top: 6px; color: var(--cream-dim); font-family: Inter, sans-serif; font-weight: 400; letter-spacing: 0.04em; }
      #title { position: absolute; left: 0; top: ${r(BAR_H)}px; width: 1920px; height: ${PIC_H}px; z-index: 145; }
      #title-in { position: absolute; left: 0; right: 0; top: 0; bottom: 0; display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-end; padding: 0 0 70px 150px; text-align: left; color: var(--cream); text-shadow: 0 2px 18px rgba(0,0,0,0.9); }
      #title-in .si { font-size: 58px; line-height: 1.3; }
      #title-in .en { font-size: 30px; letter-spacing: 0.32em; text-transform: uppercase; margin-top: 8px; font-family: Inter, sans-serif; font-weight: 400; }
      #endcard { position: absolute; left: 0; top: ${r(BAR_H)}px; width: 1920px; height: ${PIC_H}px; z-index: 146; display: flex; flex-direction: column; align-items: center; justify-content: center; }
      #logo-wrap { position: relative; height: 330px; width: ${Math.round((330 * 1347) / 1167)}px; margin-bottom: 26px; }
      #logo-wrap img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; mix-blend-mode: screen; }
      #end-text { text-align: center; color: var(--cream); text-shadow: 0 2px 18px rgba(0,0,0,0.9); }
      #end-text .si { font-size: 62px; line-height: 1.3; }
      #end-text .en { font-size: 30px; letter-spacing: 0.32em; text-transform: uppercase; margin-top: 8px; font-family: Inter, sans-serif; font-weight: 400; }
      #blackout { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; z-index: 160; }
      #blackout-in { width: 1920px; height: 1080px; background: #000; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DURATION}" data-fps="${FPS}" data-width="1920" data-height="1080">
      <audio id="song" class="clip" src="assets/forbidden-love.mp3" data-start="0" data-duration="${DURATION}" data-track-index="9" data-volume="1"></audio>

${frameHtml}

      <div id="bar-top" class="bar"></div>
      <div id="bar-bottom" class="bar"></div>

      <div id="title" class="clip" data-start="0" data-duration="8" data-track-index="2">
        <div id="title-in"><div class="si">තහනම් පෙමකට බැඳුණු</div><div class="en">Forbidden Love</div></div>
      </div>

      <div id="endcard" class="clip" data-start="${END_AT}" data-duration="${r(DURATION - END_AT)}" data-track-index="4">
        <div id="logo-wrap"><img src="assets/logo/logo_gold_alpha.png" alt="Label logo" /></div>
        <div id="end-text"><div class="si">තහනම් පෙමකට බැඳුණු</div><div class="en">Forbidden Love</div></div>
      </div>

${lyricHtml}

      <div id="blackout" class="clip" data-start="${r(DURATION - 1.9)}" data-duration="1.9" data-track-index="5"><div id="blackout-in"></div></div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
${tw.map((t) => '      ' + t).join('\n')}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(PROJ, 'index.html'), html);
console.log(`wrote index.html: ${frames.length} frames, ${lyrics.length} lyrics`);
