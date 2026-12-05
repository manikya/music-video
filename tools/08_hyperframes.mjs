#!/usr/bin/env node
// Generates 08_hyperframes/forbidden-love/index.html (HyperFrames story film) from data.
// Run: node tools/08_hyperframes.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJ = path.join(ROOT, '08_hyperframes/forbidden-love');
const DURATION = 227.98;
const FPS = 24;
const XFADE = 1; // crossfade overlap, seconds
const BAR_H = (1080 - 803) / 2; // 138.5
const PIC_H = 803;
const IMG_W = 1920;
// JPEG pixel size straight from the SOF marker (no deps).
function jpegSize(file) {
  const b = fs.readFileSync(file);
  let o = 2;
  while (o < b.length) {
    if (b[o] !== 0xff) { o++; continue; }
    const m = b[o + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: b.readUInt16BE(o + 5), w: b.readUInt16BE(o + 7) };
    o += 2 + b.readUInt16BE(o + 2);
  }
  throw new Error('no SOF in ' + file);
}

// id, slug, anchorY (0..1 = which part of the still sits in the 2.39:1 window), beat, zoomOriginY (0 = top of window, 1 = bottom; the point the push-in grows from)
const PICKS = [
  ['01A', 'piano_cliff_dawn', 0.0, 'Flash-forward: his last chord on an old piano at the cliff edge, violet dawn.', 0.0],
  ['02B1', 'polite_smile', 0.25, 'A proposal visit: she smiles politely while her mother takes her arm.', 0.3],
  ['03C', 'window_night_sea', 0.3, 'Sleepless at her window, she watches the dark sea and a tear falls.', 0.4],
  ['04C', 'pass_in_fog', 0.45, 'On the misty tea path they pass without a word, both slowing by half a step.', 0.4],
  ['05C2', 'hand_in_hand_tea', 0.05, 'The life they never had: hand in hand between the golden tea rows.', 0.15],
  ['05C3', 'together_at_piano', 0.4, 'In the fantasy she rests her head on his shoulder as he plays for her.', 0.4],
  ['06B', 'warm_marriage_bed', 0.15, 'Back in his real life: his wife asleep in his arms, he lies awake.', 0.25],
  ['08C', 'eyes_lock', 0.15, 'At the gathering, across the crowd, their eyes lock and his fingers go still.', 0.25],
  ['09A', 'rain_crying', 0.25, 'After the party she walks out into the rain, crying.', 0.35],
  ['10D', 'landline_no_answer', 0.2, 'At home she calls on the landline, and no one answers.', 0.35],
  ['11B', 'family_dinner', 0.6, 'He goes home to dinner with his wife, his daughter and his little son.', 0.5],
  ['11C', 'footprints_washed', 0.6, 'Her footprints to the water, smoothed away by one wave. The last image.', 0.5],
];

const picks = JSON.parse(fs.readFileSync(path.join(ROOT, 'project/story_shots/picks.json'), 'utf8'));
const data = JSON.parse(fs.readFileSync(path.join(ROOT, '02_previz_threejs/public/data.json'), 'utf8'));
const lyrics = data.lyrics;

// Cross-check against the SRT (Sinhala text and times).
const srt = fs.readFileSync(path.join(ROOT, '00_source/lyrics/sinhala-lyrics.srt'), 'utf8').replace(/\r/g, '').trim().split(/\n\n+/);
const ts = (s) => { const m = s.match(/(\d+):(\d+):(\d+),(\d+)/); return +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000; };
srt.forEach((blk, i) => {
  const [, tm, ...txt] = blk.split('\n');
  const [a, b] = tm.split(' --> ').map(ts);
  const l = lyrics[i];
  if (!l || Math.abs(l.start - a) > 0.01 || Math.abs(l.end - b) > 0.01 || l.text.trim() !== txt.join(' ').trim())
    console.warn(`WARN lyric ${i + 1} differs from SRT`, l && l.text, txt.join(' '));
});
if (srt.length !== lyrics.length) console.warn(`WARN SRT has ${srt.length} lines, data.json has ${lyrics.length}`);

const r = (n) => +n.toFixed(3);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = (i) => String(i + 1).padStart(2, '0');

// ---- shots ----
const shots = PICKS.map(([id, slug, anchor, beat, zoy], i) => {
  const t = i === 0 ? 0 : picks[id];
  if (t == null) throw new Error('no pick time for ' + id);
  const next = i + 1 < PICKS.length ? picks[PICKS[i + 1][0]] : DURATION;
  const start = t; // incoming shot lands on its pick and dissolves in over XFADE
  const end = i + 1 < PICKS.length ? next + XFADE : DURATION; // outgoing shot is held under the next dissolve
  const file = `assets/shots/${num(i)}_${id}_${slug}.jpg`;
  if (!fs.existsSync(path.join(PROJ, file))) throw new Error('missing ' + file);
  const sz = jpegSize(path.join(PROJ, file));
  const imgH = Math.round((IMG_W * sz.h) / sz.w);
  const over = imgH - PIC_H;
  return { i, id, beat, anchor, zoy, imgH, over, file, start: r(start), end: r(end), dur: r(end - start), fade: i > 0 };
});

const shotHtml = shots.map((s) => `      <div id="shot-${s.id}" class="clip shot" data-start="${s.start}" data-duration="${s.dur}" data-track-index="${1 + (s.i % 2)}" style="z-index:${s.i + 1}">
        <div class="pic" id="pic-${s.id}" data-layout-allow-overflow><img id="img-${s.id}" src="${s.file}" alt="${esc(s.beat)}" style="top:${-Math.round(s.anchor * s.over)}px;height:${s.imgH}px" /></div>
      </div>`).join('\n');

// ---- lyrics ----
const lyricHtml = lyrics.map((l, i) => `      <div id="lyric-${i + 1}" class="clip lyric" data-start="${r(l.start)}" data-duration="${r(l.end - l.start)}" data-track-index="3">
        <div class="lyric-in" id="lyric-in-${i + 1}"><div class="si">${esc(l.text)}</div><div class="en">${esc(l.en)}</div></div>
      </div>`).join('\n');

// ---- tweens ----
const tw = [];
shots.forEach((s, k) => {
  const dir = k % 2 ? -1 : 1;
  tw.push(`tl.fromTo("#img-${s.id}", { scale: 1, x: ${-14 * dir}, transformOrigin: "50% ${Math.round(s.anchor * s.over + s.zoy * PIC_H)}px" }, { scale: 1.08, x: ${14 * dir}, duration: ${s.dur}, ease: "none" }, ${s.start});`);
  if (s.fade) tw.push(`tl.fromTo("#pic-${s.id}", { opacity: 0 }, { opacity: 1, duration: ${XFADE}, ease: "power1.inOut" }, ${s.start});`);
});
lyrics.forEach((l, i) => {
  const d = l.end - l.start;
  const f = Math.min(0.6, d / 3);
  tw.push(`tl.fromTo("#lyric-in-${i + 1}", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: ${r(f)}, ease: "power2.out" }, ${r(l.start)});`);
  tw.push(`tl.to("#lyric-in-${i + 1}", { opacity: 0, duration: ${r(f)}, ease: "power1.in" }, ${r(l.end - f - 0.02)});`);
});
tw.push(`tl.fromTo("#title-in", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1.4, ease: "power2.out" }, 0.8);`);
tw.push(`tl.to("#title-in", { opacity: 0, duration: 1.2, ease: "power1.in" }, 6.6);`);
tw.push(`tl.fromTo("#blackout-in", { opacity: 0 }, { opacity: 1, duration: 3, ease: "power1.inOut" }, ${r(DURATION - 3.05)});`);

const html = `<!doctype html>
<html lang="en" data-resolution="landscape">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      /* GENERATED by tools/08_hyperframes.mjs - edit the generator, not this file. */
      @font-face {
        font-family: "Sinhala Sangam MN";
        src: local("Sinhala Sangam MN"), url("assets/fonts/SinhalaSangamMN.ttc");
        font-weight: 400;
      }
      @font-face { font-family: "Noto Sans Sinhala"; src: local("Noto Sans Sinhala"); font-weight: 400; }
      :root { --ground: #000; --cream: #f6e7c8; --cream-dim: #e3cfa6; --font-display: "Sinhala Sangam MN", "Noto Sans Sinhala", serif; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: var(--ground); }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #000; font-family: var(--font-display); }
      .shot { position: absolute; left: 0; top: ${r(BAR_H)}px; width: 1920px; height: ${PIC_H}px; overflow: hidden; }
      .pic { position: absolute; left: 0; top: 0; width: 1920px; height: ${PIC_H}px; overflow: hidden; }
      .pic img { position: absolute; left: 0; width: 1920px; display: block; }
      .bar { position: absolute; left: 0; width: 1920px; background: #000; z-index: 40; }
      #bar-top { top: 0; height: ${r(BAR_H)}px; }
      #bar-bottom { bottom: 0; height: ${r(BAR_H)}px; }
      .lyric { position: absolute; left: 0; width: 1920px; bottom: 0; height: ${r(BAR_H)}px; z-index: 50; }
      .lyric-in { position: absolute; left: 0; right: 0; bottom: 28px; text-align: center; color: var(--cream); text-shadow: 0 2px 10px rgba(0,0,0,0.85); }
      .lyric .si { font-size: 44px; line-height: 1.35; letter-spacing: 0.01em; }
      .lyric .en { font-size: 28px; line-height: 1.25; margin-top: 6px; color: var(--cream-dim); font-family: Inter, sans-serif; font-weight: 400; letter-spacing: 0.04em; }
      #title { position: absolute; left: 0; top: ${r(BAR_H)}px; width: 1920px; height: ${PIC_H}px; z-index: 45; }
      #title-in { position: absolute; left: 0; right: 0; top: 0; bottom: 0; display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-end; padding: 0 0 70px 150px; text-align: left; color: var(--cream); text-shadow: 0 2px 18px rgba(0,0,0,0.9); }
      #title-in .si { font-size: 58px; line-height: 1.3; }
      #title-in .en { font-size: 30px; letter-spacing: 0.32em; text-transform: uppercase; margin-top: 8px; font-family: Inter, sans-serif; font-weight: 400; }
      #blackout { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; z-index: 60; }
      #blackout-in { width: 1920px; height: 1080px; background: #000; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DURATION}" data-fps="${FPS}" data-width="1920" data-height="1080">
      <audio id="song" class="clip" src="assets/forbidden-love.mp3" data-start="0" data-duration="${DURATION}" data-track-index="9" data-volume="1"></audio>

${shotHtml}

      <div id="bar-top" class="bar"></div>
      <div id="bar-bottom" class="bar"></div>

      <div id="title" class="clip" data-start="0" data-duration="8" data-track-index="2">
        <div id="title-in"><div class="si">තහනම් පෙමකට බැඳුණු</div><div class="en">Forbidden Love</div></div>
      </div>

${lyricHtml}

      <div id="blackout" class="clip" data-start="${r(DURATION - 3.1)}" data-duration="${r(3.1)}" data-track-index="4"><div id="blackout-in"></div></div>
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
console.log(`wrote index.html: ${shots.length} shots, ${lyrics.length} lyrics`);
