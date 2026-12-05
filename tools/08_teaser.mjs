#!/usr/bin/env node
// Generates 08_hyperframes/teaser/index.html (16:9) and compositions/vertical.html (9:16) - the ~32 s teaser.
// Run: node tools/08_teaser.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJ = path.join(ROOT, '08_hyperframes/teaser');
const FPS = 24;
const DUR = 32.0; // teaser length
const SONG_FROM = 24.0; // source song second that plays at t=0
const XF = 0.4; // dissolve length
const CARD_AT = 27.3; // end card (black) starts fading in
const GOLD = '#f0b020', GOLD_HI = '#f8d858'; // sampled from logo_gold.png

// id, file, start, end(cut at next start), dissolve?, anchor (16:9 window part 0..1), faceX/faceY (fractions of the still),
// vx0->vx1 (9:16 horizontal focus, fraction of still width), vy (px the still is lifted in 9:16 so the face clears the captions)
const SHOTS = [
  ['01A', '01_01A_piano_cliff_dawn', 0.0, 3.2, 0, 0.0, 0.71, 0.17, 0.69, 0.71, 0],
  ['03C', '03_03C_window_night_sea', 3.2, 6.6, 1, 0.3, 0.57, 0.42, 0.57, 0.57, 250],
  ['04C', '04_04C_pass_in_fog', 6.6, 10.0, 1, 0.45, 0.51, 0.33, 0.50, 0.52, 0],
  ['05C2', '05_05C2_hand_in_hand_tea', 10.0, 12.6, 0, 0.05, 0.51, 0.2, 0.40, 0.62, 0], // hard cut on the phrase, pan man -> woman
  ['05C3', '06_05C3_together_at_piano', 12.6, 15.0, 1, 0.4, 0.48, 0.42, 0.47, 0.49, 100],
  ['06B', '07_06B_warm_marriage_bed', 15.0, 17.8, 0, 0.15, 0.43, 0.35, 0.42, 0.45, 150], // hard cut on the phrase
  ['08C', '08_08C_eyes_lock', 17.8, 21.0, 1, 0.15, 0.47, 0.35, 0.47, 0.47, 0],
  ['09A', '09_09A_rain_crying', 21.0, 24.0, 0, 0.25, 0.55, 0.3, 0.55, 0.54, 0], // hard cut on the phrase
  ['10D', '10_10D_landline_no_answer', 24.0, CARD_AT + 0.7, 1, 0.25, 0.2, 0.45, 0.22, 0.24, 300],
];
const LYRIC_CLIP_END = 27.55; // last line leaves as the end card arrives

const data = JSON.parse(fs.readFileSync(path.join(ROOT, '02_previz_threejs/public/data.json'), 'utf8'));
const lyrics = data.lyrics
  .filter((l) => l.end > SONG_FROM + 0.1 && l.start < SONG_FROM + 30.4)
  .map((l) => ({ ...l, s: l.start - SONG_FROM, e: Math.min(l.end - SONG_FROM, LYRIC_CLIP_END) }));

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
const r = (n) => +n.toFixed(3);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const fonts = `
      @font-face { font-family: "Sinhala Sangam MN"; src: local("Sinhala Sangam MN"), url("assets/fonts/SinhalaSangamMN.ttc"); font-weight: 400; }
      @font-face { font-family: "Noto Sans Sinhala"; src: local("Noto Sans Sinhala"); font-weight: 400; }`;

function build(fmt) {
  const V = fmt === 'v';
  const W = V ? 1080 : 1920, H = V ? 1920 : 1080;
  const BAR = (1080 - 803) / 2, PIC_H = 803; // 16:9 letterbox
  const id = V ? 'vertical' : 'main';

  const shots = SHOTS.map(([sid, f, s, e, fade, anchor, fx, fy, vx0, vx1, vy], i) => {
    const file = `assets/shots/${f}.jpg`;
    const sz = jpegSize(path.join(PROJ, file));
    const start = s, end = i + 1 < SHOTS.length ? SHOTS[i + 1][2] + (SHOTS[i + 1][4] ? XF : 0) : e;
    return { i, sid, file, sz, start, end: r(end), dur: r(end - start), fade: i > 0 && fade, anchor, fx, fy, vx0, vx1, vy };
  });

  let shotHtml, tw = [];
  if (!V) {
    shotHtml = shots.map((s) => {
      const imgH = Math.round((W * s.sz.h) / s.sz.w), over = imgH - PIC_H;
      s.imgH = imgH; s.over = over;
      return `      <div id="shot-${s.sid}" class="clip shot" data-start="${s.start}" data-duration="${s.dur}" data-track-index="${1 + (s.i % 2)}" style="z-index:${s.i + 1}">
        <div class="pic" id="pic-${s.sid}" data-layout-allow-overflow><img id="img-${s.sid}" src="${s.file}" alt="" style="top:${-Math.round(s.anchor * over)}px;height:${imgH}px" /></div>
      </div>`;
    }).join('\n');
    shots.forEach((s, k) => {
      const dir = k % 2 ? -1 : 1;
      const ox = Math.round(s.fx * W), oy = Math.round(s.fy * s.imgH - s.anchor * s.over);
      tw.push(`tl.fromTo("#img-${s.sid}", { scale: 1, x: ${-14 * dir}, transformOrigin: "${ox}px ${oy}px" }, { scale: 1.1, x: ${14 * dir}, duration: ${s.dur}, ease: "none" }, ${s.start});`);
      if (s.fade) tw.push(`tl.fromTo("#pic-${s.sid}", { opacity: 0 }, { opacity: 1, duration: ${XF}, ease: "power1.inOut" }, ${s.start});`);
    });
  } else {
    const IW = Math.round(H * 1.5); // 2880: stills are 3:2 (11C unused)
    shotHtml = shots.map((s) => {
      const left = -Math.round(s.vx0 * IW - W / 2);
      if (left > 0 || left < -(IW - W)) throw new Error('focus out of range ' + s.sid);
      s.left = left; s.IW = IW;
      const strip = s.vy > 0
        ? `linear-gradient(to top, #0b0908 0, #0b0908 ${s.vy}px, rgba(11,9,8,0.6) ${s.vy + 400}px, rgba(11,9,8,0) ${s.vy + 940}px)`
        : `linear-gradient(to top, rgba(11,9,8,0.72) 0, rgba(11,9,8,0.6) 470px, rgba(11,9,8,0) 980px)`;
      return `      <div id="shot-${s.sid}" class="clip shot" data-start="${s.start}" data-duration="${s.dur}" data-track-index="${1 + (s.i % 2)}" style="z-index:${s.i + 1}">
        <div class="pic" id="pic-${s.sid}" data-layout-allow-overflow><img id="img-${s.sid}" src="${s.file}" alt="" style="left:${left}px;top:${-s.vy}px;width:${IW}px;height:${H}px" /><div class="scrim" style="height:${s.vy + 980}px;background:${strip}"></div></div>
      </div>`;
    }).join('\n');
    shots.forEach((s) => {
      const ox = Math.round(s.fx * s.IW), oy = Math.round(s.fy * H);
      const dx = -Math.round((s.vx1 - s.vx0) * s.IW);
      tw.push(`tl.fromTo("#img-${s.sid}", { scale: 1, transformOrigin: "${ox}px ${oy}px" }, { scale: 1.07, duration: ${s.dur}, ease: "none" }, ${s.start});`);
      if (dx) tw.push(`tl.fromTo("#img-${s.sid}", { x: 0 }, { x: ${dx}, duration: ${r(s.dur * 0.55)}, ease: "power2.inOut" }, ${r(s.start + s.dur * 0.05)});`);
      if (s.fade) tw.push(`tl.fromTo("#pic-${s.sid}", { opacity: 0 }, { opacity: 1, duration: ${XF}, ease: "power1.inOut" }, ${s.start});`);
    });
  }

  const lyricHtml = lyrics.map((l, i) => `      <div id="lyric-${i + 1}" class="clip lyric" data-start="${r(l.s)}" data-duration="${r(l.e - l.s)}" data-track-index="3">
        <div class="lyric-in" id="lyric-in-${i + 1}"><div class="si">${esc(l.text)}</div><div class="en">${esc(l.en)}</div></div>
      </div>`).join('\n');
  lyrics.forEach((l, i) => {
    const d = l.e - l.s, f = Math.min(0.5, d / 3);
    tw.push(`tl.fromTo("#lyric-in-${i + 1}", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: ${r(f)}, ease: "power2.out" }, ${r(l.s)});`);
    tw.push(`tl.to("#lyric-in-${i + 1}", { opacity: 0, duration: ${r(f)}, ease: "power1.in" }, ${r(l.e - f - 0.02)});`);
  });

  // end card
  tw.push(`tl.fromTo("#card-bg", { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power1.inOut" }, ${CARD_AT - 0.1});`);
  tw.push(`tl.fromTo("#logo-wrap", { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 1.6, ease: "power2.out" }, ${CARD_AT + 0.3});`);
  tw.push(`tl.fromTo("#glint", { x: -1.4 * ${V ? 420 : 360}, skewX: -14 }, { x: 1.4 * ${V ? 420 : 360}, skewX: -14, duration: 1.0, ease: "power1.inOut" }, ${CARD_AT + 1.2});`);
  tw.push(`tl.fromTo("#rule", { opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1, duration: 1.0, ease: "power2.out" }, ${CARD_AT + 1.1});`);
  tw.push(`tl.fromTo("#t-si", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.0, ease: "power2.out" }, ${CARD_AT + 1.3});`);
  tw.push(`tl.fromTo("#t-en", { opacity: 0 }, { opacity: 1, duration: 1.0, ease: "power1.out" }, ${CARD_AT + 1.7});`);
  tw.push(`tl.fromTo("#t-soon", { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power1.out" }, ${CARD_AT + 1.9});`);

  const L = V
    ? { sh: `left:0;top:0;width:1080px;height:1920px`, lyr: `left:0;top:0;width:1080px;height:1920px`, lin: `left:120px;width:660px;bottom:${1920 - 1236}px`, si: 54, en: 32, lh: 1.32,
        logoH: 400, tsi: 62, ten: 30, soon: 28, gap: 34 }
    : { sh: `left:0;top:${r(BAR)}px;width:1920px;height:${PIC_H}px`, lyr: `left:0;bottom:0;width:1920px;height:${r(BAR)}px`, lin: `left:0;right:0;bottom:28px`, si: 44, en: 28, lh: 1.35,
        logoH: 330, tsi: 104, ten: 30, soon: 28, gap: 26 };

  const html = `<!doctype html>
<html lang="en" data-resolution="${V ? 'portrait' : 'landscape'}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      /* GENERATED by tools/08_teaser.mjs - edit the generator, not this file. */${fonts}
      :root { --cream: #f6e7c8; --cream-dim: #e3cfa6; --gold: ${GOLD}; --gold-hi: ${GOLD_HI}; --font-display: "Sinhala Sangam MN", "Noto Sans Sinhala", serif; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: #000; }
      #root { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: #000; font-family: var(--font-display); }
      .shot { position: absolute; ${L.sh}; overflow: hidden; }
      .pic { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: hidden; background: #0b0908; }
      .pic img { position: absolute; display: block; ${V ? '' : 'left: 0; width: 1920px;'} }
      .scrim { position: absolute; left: 0; right: 0; bottom: 0; pointer-events: none; }
${V ? '' : `      .bar { position: absolute; left: 0; width: 1920px; background: #000; z-index: 40; }
      #bar-top { top: 0; height: ${r(BAR)}px; }
      #bar-bottom { bottom: 0; height: ${r(BAR)}px; }
`}      .lyric { position: absolute; ${L.lyr}; z-index: 50; }
      .lyric-in { position: absolute; ${L.lin}; text-align: center; color: var(--cream); text-shadow: 0 2px 10px rgba(0,0,0,0.9), 0 0 24px rgba(0,0,0,0.6); }
      .lyric .si { font-size: ${L.si}px; line-height: ${L.lh}; letter-spacing: 0.01em; }
      .lyric .en { font-size: ${L.en}px; line-height: 1.25; margin-top: 6px; color: var(--cream-dim); font-family: Inter, sans-serif; font-weight: 400; letter-spacing: 0.04em; }
      #card { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; z-index: 60; }
      #card-bg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; background: #000; }
      #card-in { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: ${V ? '0 252px 440px 120px' : '0 0 10px 0'}; }
      #logo-wrap { position: relative; height: ${L.logoH}px; width: ${Math.round((L.logoH * 1347) / 1167)}px; margin-bottom: ${L.gap}px; }
      #logo-wrap img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; mix-blend-mode: screen; }
      #glint-mask { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: hidden; -webkit-mask-image: url(assets/logo/logo_gold_alpha.png); mask-image: url(assets/logo/logo_gold_alpha.png); -webkit-mask-size: 100% 100%; mask-size: 100% 100%; mix-blend-mode: screen; }
      #glint { position: absolute; top: -10%; left: 50%; width: ${V ? 90 : 80}px; height: 120%; margin-left: -${V ? 45 : 40}px; background: linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,246,200,0.95) 50%, rgba(255,255,255,0) 100%) }
      #rule { width: ${V ? 220 : 260}px; height: 2px; background: linear-gradient(90deg, rgba(240,176,32,0), var(--gold), rgba(240,176,32,0)); margin-bottom: ${L.gap}px; }
      #t-si { width: max-content; font-size: ${L.tsi}px; line-height: 1.25; color: var(--cream); text-shadow: 0 2px 18px rgba(0,0,0,0.8); }
      #t-en { font-family: Inter, sans-serif; font-size: ${L.ten}px; letter-spacing: 0.5em; margin-right: -0.5em; text-transform: uppercase; color: var(--gold); margin-top: 14px; }
      #t-soon { margin-top: ${V ? 70 : 52}px; font-size: ${L.soon}px; letter-spacing: 0.38em; margin-right: -0.38em; color: var(--cream-dim); font-family: Inter, sans-serif; }
      #t-soon span { display: block; font-family: var(--font-display); letter-spacing: 0.08em; margin-right: 0; margin-top: 10px; font-size: ${L.soon + 6}px; color: var(--cream); }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="${id}" data-start="0" data-duration="${DUR}" data-fps="${FPS}" data-width="${W}" data-height="${H}">
      <audio id="song" class="clip" src="assets/forbidden-love.mp3" data-start="0" data-duration="${DUR}" data-media-start="${SONG_FROM}" data-track-index="9" data-volume="1" data-fade-in="0.5" data-fade-out="2.5"></audio>

${shotHtml}

${V ? '' : `      <div id="bar-top" class="bar"></div>
      <div id="bar-bottom" class="bar"></div>
`}
${lyricHtml}

      <div id="card" class="clip" data-start="${CARD_AT - 0.1}" data-duration="${r(DUR - CARD_AT + 0.1)}" data-track-index="4">
        <div id="card-bg"></div>
        <div id="card-in">
          <div id="logo-wrap"><img id="logo" src="assets/logo/logo_gold_alpha.png" alt="Label logo" /><div id="glint-mask"><div id="glint"></div></div></div>
          <div id="rule"></div>
          <div id="t-si">තහනම් පෙමකට බැඳුණු</div>
          <div id="t-en">Forbidden Love</div>
          <div id="t-soon">COMING SOON<span>ළඟදීම</span></div>
        </div>
      </div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
${tw.map((t) => '      ' + t).join('\n')}
      window.__timelines["${id}"] = tl;
    </script>
  </body>
</html>
`;
  // the 9:16 file lives in compositions/ (one root index.html per project); render it with --composition compositions/vertical.html
  fs.mkdirSync(path.join(PROJ, 'compositions'), { recursive: true });
  fs.writeFileSync(path.join(PROJ, V ? 'compositions/vertical.html' : 'index.html'), V ? html.replace(/"assets\//g, '"../assets/').replace(/url\(assets\//g, 'url(../assets/') : html);
}
build('h');
build('v');
console.log(`wrote teaser index.html + vertical.html: ${SHOTS.length} shots, ${lyrics.length} lyrics, ${DUR}s`);
