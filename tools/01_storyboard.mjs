// Stage 1 — text storyboard + animatic.
// Reads project/shots.yaml + project/style.yaml + the SRT, then writes:
//   01_text_storyboard/cards/<id>.png      one card per shot
//   01_text_storyboard/frames/seg_###.png  one card per (shot × lyric line) segment
//   01_text_storyboard/animatic.mp4        cards cut to the song, Sinhala lyrics on screen
//   01_text_storyboard/storyboard.html     review page (plays the animatic, follows along)
//   project/storyboard_v<version>.md       readable table of the shot list
// Cards are drawn as HTML in headless Chrome so Sinhala is shaped correctly
// (this ffmpeg build has no libass/drawtext, and Pillow lacks raqm).
//
// Usage: node tools/01_storyboard.mjs [--cards-only]

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => path.join(ROOT, ...p);
const OUT = P('01_text_storyboard');
const AUDIO = P('00_source/audio/forbidden-love.mp3');
const SRT = P('00_source/lyrics/sinhala-lyrics.srt');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 1920, H = 1080;
const cardsOnly = process.argv.includes('--cards-only');

// ── load ────────────────────────────────────────────────────────────────────
const style = yaml.load(fs.readFileSync(P('project/style.yaml'), 'utf8'));
const shots = yaml.load(fs.readFileSync(P('project/shots.yaml'), 'utf8')).shots;
const VER = yaml.load(fs.readFileSync(P('project/shots.yaml'), 'utf8')).version ?? 2;

const t = (v) => {
  if (typeof v === 'number') return v;
  const parts = String(v).split(':').map(Number);
  return parts.reduce((acc, x) => acc * 60 + x, 0);
};
const fmt = (s) => {
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return `${m}:${r.toFixed(1).padStart(4, '0')}`;
};
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function parseSrt(text) {
  const blocks = text.replace(/\r/g, '').trim().split(/\n\s*\n/);
  return blocks.map((b) => {
    const lines = b.split('\n');
    const m = lines[1].match(/(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)/);
    const sec = (h, mi, s, ms) => +h * 3600 + +mi * 60 + +s + +ms / 1000;
    return { idx: +lines[0], start: sec(m[1], m[2], m[3], m[4]), end: sec(m[5], m[6], m[7], m[8]), text: lines.slice(2).join(' ').trim() };
  });
}
const lyrics = parseSrt(fs.readFileSync(SRT, 'utf8'));

// ── validate ────────────────────────────────────────────────────────────────
const problems = [];
shots.forEach((s, i) => {
  s.t0 = t(s.start); s.t1 = t(s.end); s.dur = s.t1 - s.t0;
  if (s.dur <= 0) problems.push(`${s.id}: end before start`);
  if (i > 0 && Math.abs(shots[i - 1].t1 - s.t0) > 0.001) problems.push(`${shots[i - 1].id} → ${s.id}: gap/overlap of ${(s.t0 - shots[i - 1].t1).toFixed(3)} s`);
});
if (shots[0].t0 !== 0) problems.push('first shot does not start at 0');
if (Math.abs(shots.at(-1).t1 - style.duration) > 0.05) problems.push(`last shot ends at ${shots.at(-1).t1}, song is ${style.duration}`);
const ids = new Set();
shots.forEach((s) => { if (ids.has(s.id)) problems.push(`duplicate id ${s.id}`); ids.add(s.id); });
if (problems.length) { console.error('shots.yaml problems:\n  ' + problems.join('\n  ')); process.exit(1); }

// ── segments: split each shot where a lyric line starts or ends ────────────
const segments = [];
for (const s of shots) {
  const cuts = new Set([s.t0, s.t1]);
  for (const l of lyrics) for (const x of [l.start, l.end]) if (x > s.t0 + 0.05 && x < s.t1 - 0.05) cuts.add(x);
  const pts = [...cuts].sort((a, b) => a - b);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], mid = (a + b) / 2;
    const line = lyrics.find((l) => mid >= l.start && mid < l.end) || null;
    segments.push({ shot: s, t0: a, t1: b, line });
  }
}

// ── drawing ─────────────────────────────────────────────────────────────────
const sectionTones = (s) => style.palette[s.section]?.tones ?? ['#222', '#111'];
const who = (k) => style.characters[k] ?? { card_color: '#ccc', label: k };

function figureSvg([k, x, h, pose = 'stand'], fw, fh) {
  const c = who(k).card_color;
  const cx = x * fw;
  const label = (lx, ly) => `<text x="${lx}" y="${ly}" fill="${c}" font-size="${Math.max(18, Math.min(40, fh * 0.05))}" font-weight="700" text-anchor="middle" font-family="Inter,Helvetica">${k}</text>`;
  const sw = Math.max(3, Math.min(14, h * fh * 0.025));
  const g = (inner) => `<g stroke="${c}" stroke-width="${sw}" stroke-linecap="round" fill="none">${inner}</g>`;
  if (pose === 'hand') {
    const r = Math.min(fh * 0.22, h * fh * 0.2), cy = fh * 0.62;
    const fingers = [-0.6, -0.2, 0.2, 0.6].map((d) => `<line x1="${cx + d * r * 0.8}" y1="${cy - r * 0.7}" x2="${cx + d * r * 0.9}" y2="${cy - r * 1.4}"/>`).join('');
    return g(`<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.75}"/>${fingers}<line x1="${cx + r}" y1="${cy}" x2="${cx + r * 1.5}" y2="${cy - r * 0.4}"/>`) + label(cx, cy + r * 1.35);
  }
  if (h >= 1) {
    // close-up: head and shoulders, cropped by the frame bottom
    const r = Math.min(fh * 0.3, fh * 0.2 * h);
    let hx = cx, hy = fh * 0.42;
    if (pose === 'head-down') hy += r * 0.25;
    if (pose === 'head-up') hy -= r * 0.2;
    if (pose === 'look-back') hx += r * 0.3;
    const sh = r * 2.1;
    const nose = pose === 'look-back' ? `<line x1="${hx + r}" y1="${hy}" x2="${hx + r * 1.25}" y2="${hy + r * 0.1}"/>` : '';
    const eyes = pose === 'head-down' ? `<line x1="${hx - r * 0.4}" y1="${hy + r * 0.2}" x2="${hx - r * 0.15}" y2="${hy + r * 0.2}"/><line x1="${hx + r * 0.15}" y1="${hy + r * 0.2}" x2="${hx + r * 0.4}" y2="${hy + r * 0.2}"/>`
      : pose === 'head-up' ? `<line x1="${hx - r * 0.4}" y1="${hy - r * 0.25}" x2="${hx - r * 0.15}" y2="${hy - r * 0.25}"/><line x1="${hx + r * 0.15}" y1="${hy - r * 0.25}" x2="${hx + r * 0.4}" y2="${hy - r * 0.25}"/>` : '';
    return g(`<circle cx="${hx}" cy="${hy}" r="${r}"/>${nose}${eyes}<path d="M ${cx - sh} ${fh} Q ${cx - sh} ${hy + r * 1.6} ${cx} ${hy + r * 1.3} Q ${cx + sh} ${hy + r * 1.6} ${cx + sh} ${fh}"/>`) + label(hx, hy - r - 10);
  }
  // full figure standing on a ground line
  const hp = h * fh, foot = fh * 0.9, r = hp * 0.09;
  if (pose === 'lie') {
    const L = hp * 1.2, y = fh * 0.62;
    return g(`<circle cx="${cx - L / 2}" cy="${y}" r="${r}"/><line x1="${cx - L / 2 + r}" y1="${y}" x2="${cx + L / 2}" y2="${y}"/>`) + label(cx - L / 2, y - r - 10);
  }
  const headY = foot - hp + r, neck = headY + r, hip = foot - hp * 0.45;
  const legs = pose === 'walk' ? `<line x1="${cx}" y1="${hip}" x2="${cx - hp * 0.14}" y2="${foot}"/><line x1="${cx}" y1="${hip}" x2="${cx + hp * 0.14}" y2="${foot}"/>`
    : pose === 'sit' ? `<line x1="${cx}" y1="${hip}" x2="${cx + hp * 0.2}" y2="${hip}"/><line x1="${cx + hp * 0.2}" y1="${hip}" x2="${cx + hp * 0.2}" y2="${foot}"/>`
    : `<line x1="${cx}" y1="${hip}" x2="${cx - hp * 0.06}" y2="${foot}"/><line x1="${cx}" y1="${hip}" x2="${cx + hp * 0.06}" y2="${foot}"/>`;
  const hx = pose === 'look-back' ? cx + r * 0.6 : cx;
  const hy = pose === 'head-down' ? headY + r * 0.3 : pose === 'head-up' ? headY - r * 0.2 : headY;
  const arms = `<line x1="${cx}" y1="${neck + hp * 0.06}" x2="${cx - hp * 0.13}" y2="${hip}"/><line x1="${cx}" y1="${neck + hp * 0.06}" x2="${cx + hp * 0.13}" y2="${hip}"/>`;
  return g(`<circle cx="${hx}" cy="${hy}" r="${r}"/><line x1="${cx}" y1="${neck}" x2="${cx}" y2="${hip}"/>${arms}${legs}`) + label(hx, hy - r - 10);
}

function frameBox(s, fw, fh) {
  const [top, bottom] = sectionTones(s);
  const concept = P('01_text_storyboard/concept_images', `${s.id}.png`);
  const thirds = [1, 2].map((i) => `<line x1="${(fw * i) / 3}" y1="0" x2="${(fw * i) / 3}" y2="${fh}"/><line x1="0" y1="${(fh * i) / 3}" x2="${fw}" y2="${(fh * i) / 3}"/>`).join('');
  if (s.frame === 'black') {
    return `<div class="frame" style="width:${fw}px;height:${fh}px;background:#000"><div class="titlecard">${esc(style.title_si)}<small>${esc(style.title_en)}</small></div></div>`;
  }
  const bg = fs.existsSync(concept)
    ? `<img src="file://${concept}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`
    : `<svg width="${fw}" height="${fh}" style="position:absolute;inset:0"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
        <rect width="${fw}" height="${fh}" fill="url(#g)"/>
        <g stroke="rgba(255,255,255,.12)" stroke-width="1.5">${thirds}</g>
        ${(s.fig ?? []).map((f) => figureSvg(f, fw, fh)).join('')}
      </svg>`;
  const badges = `<div class="badge tl">${s.lens ? esc(s.lens) + 'mm · ' : ''}${esc(s.frame)}</div>
    <div class="badge tr">${esc(s.fn)}${s.viral ? ' · <b>9:16</b>' : ''}${s.aspect ? ' · ' + esc(s.aspect) : ''}</div>
    <div class="badge bl">⟶ ${esc(s.move)}</div>`;
  return `<div class="frame" style="width:${fw}px;height:${fh}px">${bg}${badges}</div>`;
}

const CSS = `
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:${W}px;height:${H}px;background:#0b0d10;color:#e8e6e1;font-family:"Inter","Helvetica Neue",Helvetica,"Sinhala Sangam MN",sans-serif;overflow:hidden;position:relative}
  .top{position:absolute;top:22px;left:40px;right:40px;display:flex;align-items:baseline;gap:22px;font-size:26px}
  .top .id{font-weight:800;font-size:40px;color:#fff}
  .top .title{font-size:34px;font-weight:600}
  .top .sec{color:#9aa;text-transform:uppercase;letter-spacing:.14em;font-size:20px}
  .top .tc{margin-left:auto;font-variant-numeric:tabular-nums;color:#cfc8bb}
  .frame{position:absolute;left:50%;top:84px;transform:translateX(-50%);overflow:hidden;border-radius:4px;box-shadow:0 0 0 1px rgba(255,255,255,.15)}
  .badge{position:absolute;padding:6px 12px;background:rgba(0,0,0,.55);border-radius:4px;font-size:21px;color:#f3efe6}
  .tl{top:12px;left:12px}.tr{top:12px;right:12px}.bl{bottom:12px;left:12px;max-width:80%}
  .tr b{color:#ffcf6b}
  .titlecard{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:"Sinhala Sangam MN";font-size:84px;color:#e9d8b8}
  .titlecard small{font-family:Inter,Helvetica;font-size:28px;letter-spacing:.3em;color:#998;margin-top:18px;text-transform:uppercase}
  .info{position:absolute;left:200px;right:200px;top:694px;display:grid;grid-template-columns:1.25fr 1fr;gap:10px 40px;font-size:21px;line-height:1.3}
  .action{grid-column:1/3;font-size:26px;color:#fff}
  .k{color:#8fa3a8;text-transform:uppercase;font-size:15px;letter-spacing:.12em;margin-right:8px}
  .lyric{position:absolute;left:0;right:0;bottom:34px;text-align:center}
  .lyric .si{font-family:"Sinhala Sangam MN";font-size:46px;color:#fff;text-shadow:0 2px 10px #000}
  .lyric .en{font-size:22px;color:#cdbf9f;font-style:italic;margin-top:4px}
  .lyric .who{display:inline-block;font-size:18px;font-weight:700;padding:2px 10px;border-radius:3px;margin-right:12px;vertical-align:middle;color:#000}
  .bar{position:absolute;left:0;right:0;bottom:0;height:14px;background:#1a1d22}
  .bar i{position:absolute;top:0;bottom:0;background:#c99a52}
  .bar u{position:absolute;top:0;bottom:0;width:2px;background:#555;text-decoration:none}
`;

function cardHtml(seg, n) {
  const s = seg.shot;
  const fantasy = s.aspect === '16:9';
  const fh = fantasy ? 580 : 1400 / 2.39;
  const fw = fantasy ? (580 * 16) / 9 : 1400;
  const L = seg.line;
  const singer = L ? style.lyrics_singer?.[L.text] : null;
  const lyric = L
    ? `<div class="lyric"><div class="si">${singer ? `<span class="who" style="background:${who(singer).card_color}">${singer}</span>` : ''}${esc(L.text)}</div><div class="en">${esc(style.lyrics_en?.[L.text] ?? '')}</div></div>`
    : `<div class="lyric"><div class="en">♪ ${esc(s.section)} — instrumental</div></div>`;
  const sectionTicks = shots.filter((x, i) => i > 0 && x.section !== shots[i - 1].section).map((x) => `<u style="left:${(x.t0 / style.duration) * 100}%"></u>`).join('');
  const field = (k, v) => (v && v !== '-' ? `<div><span class="k">${k}</span>${esc(v)}</div>` : '');
  const info = fantasy ? '' : `<div class="info">
      <div class="action">${esc(s.action)}</div>
      ${field('why', s.why)}${field('light', s.light)}
      ${field('pressure', s.pressure)}${field('micro', s.micro)}
      ${field('motif', s.motif)}${field('ends on', s.end_frame)}
    </div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}
    ${fantasy ? `.lyric{bottom:60px}.fantasy-action{position:absolute;left:200px;right:200px;top:690px;text-align:center;font-size:24px;color:#fff}` : ''}
  </style></head><body>
    <div class="top"><span class="id">${esc(s.id)}</span><span class="title">${esc(s.title)}</span><span class="sec">Scene ${esc(s.scene)} · ${esc(s.section)}</span>
      <span class="tc">${fmt(s.t0)} – ${fmt(s.t1)} · ${s.dur.toFixed(1)}s · ${n}/${shots.length}</span></div>
    ${frameBox(s, fw, fh)}
    ${fantasy ? `<div class="fantasy-action">${esc(s.action)}</div>` : info}
    ${lyric}
    <div class="bar">${sectionTicks}<i style="left:${(s.t0 / style.duration) * 100}%;width:${Math.max(0.15, (s.dur / style.duration) * 100)}%"></i></div>
  </body></html>`;
}

// ── render ──────────────────────────────────────────────────────────────────
fs.mkdirSync(path.join(OUT, 'cards'), { recursive: true });
fs.rmSync(path.join(OUT, 'frames'), { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files', '--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
const shotIndex = new Map(shots.map((s, i) => [s.id, i + 1]));
const seen = new Set();
for (let i = 0; i < segments.length; i++) {
  const seg = segments[i];
  const file = path.join(OUT, 'frames', `seg_${String(i + 1).padStart(3, '0')}.png`);
  seg.file = file;
  const tmp = path.join(OUT, 'frames', '_card.html');
  fs.writeFileSync(tmp, cardHtml(seg, shotIndex.get(seg.shot.id)));
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file });
  if (!seen.has(seg.shot.id)) { fs.copyFileSync(file, path.join(OUT, 'cards', `${seg.shot.id}.png`)); seen.add(seg.shot.id); }
}
fs.rmSync(path.join(OUT, 'frames', '_card.html'));
await browser.close();
console.log(`rendered ${segments.length} segments for ${shots.length} shots`);

// ── animatic ────────────────────────────────────────────────────────────────
if (!cardsOnly) {
  // Frame-accurate timing: round every segment boundary to the 24 fps grid.
  const fps = style.fps;
  const list = segments.map((seg) => {
    const d = Math.round(seg.t1 * fps) / fps - Math.round(seg.t0 * fps) / fps;
    return `file '${path.relative(OUT, seg.file)}'\nduration ${d.toFixed(6)}`;
  });
  list.push(`file '${path.relative(OUT, segments.at(-1).file)}'`);
  fs.writeFileSync(path.join(OUT, 'animatic_list.txt'), 'ffconcat version 1.0\n' + list.join('\n') + '\n');
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'animatic_list.txt'),
    '-i', AUDIO,
    '-vf', `fps=${fps},format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-tune', 'stillimage', '-crf', '20',
    '-c:a', 'aac', '-b:a', '192k', '-t', String(style.duration), '-movflags', '+faststart',
    path.join(OUT, 'animatic.mp4')], { stdio: 'inherit' });
  console.log('wrote 01_text_storyboard/animatic.mp4');
}

// ── storyboard.html (review page) ───────────────────────────────────────────
const linesIn = (s) => lyrics.filter((l) => l.start < s.t1 - 0.05 && l.end > s.t0 + 0.05);
const rows = shots.map((s) => {
  const ls = linesIn(s).map((l) => `<div class="si">${esc(l.text)}</div><div class="en">${esc(style.lyrics_en?.[l.text] ?? '')}</div>`).join('');
  const f = (k, v) => (v && v !== '-' ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : '');
  return `<article id="s${esc(s.id)}" data-t0="${s.t0}" data-t1="${s.t1}">
    <img src="cards/${esc(s.id)}.png" loading="lazy" alt="Card ${esc(s.id)}">
    <div class="meta">
      <h2><span>${esc(s.id)}</span> ${esc(s.title)} ${s.viral ? '<em>9:16</em>' : ''}</h2>
      <p class="tc">${fmt(s.t0)}–${fmt(s.t1)} · ${s.dur.toFixed(1)} s · Scene ${esc(s.scene)} · ${esc(s.section)} · ${esc(s.fn)}</p>
      <p class="act">${esc(s.action)}</p>
      ${ls ? `<div class="ly">${ls}</div>` : ''}
      <dl>${f('Frame', `${s.frame}${s.lens ? ', ' + s.lens + 'mm' : ''}`)}${f('Camera', s.move)}${f('Why', s.why)}${f('Light', s.light)}${f('Pressure', s.pressure)}${f('Micro', s.micro)}${f('Motif', s.motif)}${f('Sound', s.sound)}${f('Ends on', s.end_frame)}${f('AI risk', s.risk)}</dl>
    </div></article>`;
}).join('\n');

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Storyboard v${VER}</title>
<style>
:root{--bg:#f6f3ee;--fg:#1d1b18;--mute:#6b665e;--card:#fff;--line:#e4ddd2;--acc:#a8641c}
@media (prefers-color-scheme: dark){:root{--bg:#121416;--fg:#ebe7e0;--mute:#9b958b;--card:#1b1e21;--line:#2b2f33;--acc:#e0a252}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 -apple-system,"Inter",Helvetica,"Sinhala Sangam MN",sans-serif}
header{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);padding:12px 16px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
header h1{font-size:18px;margin:0}header h1 small{color:var(--mute);font-weight:400}
video{width:420px;max-width:100%;border-radius:6px;background:#000}
main{max-width:1500px;margin:0 auto;padding:16px}
article{display:grid;grid-template-columns:minmax(0,560px) 1fr;gap:20px;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:14px;margin-bottom:14px;scroll-margin-top:110px}
article.now{outline:3px solid var(--acc)}
article img{width:100%;border-radius:4px;display:block}
h2{margin:0;font-size:18px}h2 span{color:var(--acc)}h2 em{font-style:normal;font-size:12px;background:var(--acc);color:#fff;padding:1px 6px;border-radius:3px;vertical-align:middle}
.tc{color:var(--mute);margin:2px 0 8px;font-variant-numeric:tabular-nums}.act{font-size:16px;margin:0 0 8px}
.ly{border-left:3px solid var(--acc);padding-left:10px;margin:8px 0}.ly .si{font-size:18px}.ly .en{color:var(--mute);font-style:italic;font-size:13px}
dl{display:grid;grid-template-columns:90px 1fr;gap:2px 10px;margin:0;font-size:13.5px}dt{color:var(--mute)}dd{margin:0}
@media (max-width:800px){article{grid-template-columns:1fr}video{width:100%}}
</style></head><body>
<header><h1>${esc(style.title_si)} <small>· storyboard v${VER} · ${shots.length} shots · ${fmt(style.duration)}</small></h1>
<video id="v" src="animatic.mp4" controls preload="metadata"></video>
<label><input type="checkbox" id="follow" checked> follow along</label></header>
<main>${rows}</main>
<script>
const v=document.getElementById('v'),follow=document.getElementById('follow'),arts=[...document.querySelectorAll('article')];let cur=null;
v.addEventListener('timeupdate',()=>{const t=v.currentTime;const a=arts.find(x=>t>=+x.dataset.t0&&t<+x.dataset.t1);if(a&&a!==cur){cur?.classList.remove('now');a.classList.add('now');cur=a;if(follow.checked)a.scrollIntoView({behavior:'smooth',block:'start'});}});
arts.forEach(a=>a.querySelector('img').addEventListener('click',()=>{v.currentTime=+a.dataset.t0+0.01;v.play();}));
</script></body></html>`;
fs.writeFileSync(path.join(OUT, 'storyboard.html'), html);

// ── storyboard_v<VER>.md ────────────────────────────────────────────────────────
const md = [`# Storyboard v${VER} — ${style.title_si} (${style.title_en})`, '',
  `Generated from \`project/shots.yaml\` by \`tools/01_storyboard.mjs\`. Edit the YAML, not this file.`, '',
  `**Five anchors.** Emotion: ${style.anchors.emotion}. Motif: ${style.anchors.motif}. Object: ${style.anchors.object}. Break: ${style.anchors.break}. Final image: ${style.anchors.final_image}.`, '',
  '## Story', '', String(style.story).trim(), '',
  '## Wardrobe', '', '| Who | Look | Shots |', '|---|---|---|',
  ...Object.entries(style.characters).flatMap(([k, c]) => (c.looks ?? []).map((l) => `| ${k} ${c.label ?? ''} | ${l.text} | ${(l.shots ?? []).join(', ')} |`)), '',
  '| # | Time | Shot | Frame / camera | Action | Lyric |', '|---|---|---|---|---|---|',
  ...shots.map((s) => `| ${s.id} | ${fmt(s.t0)}–${fmt(s.t1)} (${s.dur.toFixed(1)}s) | **${s.title}**${s.viral ? ' 📱' : ''} | ${s.frame}${s.lens ? ' ' + s.lens + 'mm' : ''}; ${s.move} | ${s.action} | ${linesIn(s).map((l) => l.text).join(' / ')} |`),
  '', '📱 = strong 9:16 promo moment'].join('\n');
fs.writeFileSync(P(`project/storyboard_v${VER}.md`), md + '\n');
console.log('wrote storyboard.html and project/storyboard_v' + VER + '.md');
