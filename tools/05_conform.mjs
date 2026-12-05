// Stage 5 — conform: build the full music video from whatever exists.
//   node tools/05_conform.mjs            -> 05_edit/final_v##.mp4 (next free number)
//   node tools/05_conform.mjs --out test  -> 05_edit/test.mp4
//   --stills   shots without a clip use their key frame (03_ai_render_pack/images/<id>_key.png) with a slow push-in
// For each shot (in song order) it uses the newest 04_ai_renders/<id>_v##.mp4 (or .mov), else the
// clean previz clip of that shot. AI clips are scaled to cover the frame, centre-cropped to the shot's
// aspect (2.39:1 band letterboxed inside 1920x1080, or full 16:9 for the fantasy), trimmed to the shot
// length (a short clip holds its last frame), and cut on exact 24 fps frame boundaries so the picture
// stays in sync with the song. The song is muxed in, and the Sinhala lyrics go in as a soft subtitle track.
// Optional per-shot offset into a clip: 04_ai_renders/offsets.yaml  { 04C: 1.2 }  (seconds skipped at the start)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => path.join(ROOT, ...p);
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const FPS = 24, W = 1920, H = 1080, BAND = 804;
const data = JSON.parse(fs.readFileSync(P('02_previz_threejs/public/data.json'), 'utf8'));
const PREVIZ = P('02_previz_threejs/previz_clean.mp4');
const AI = P('04_ai_renders');
const OUT = P('05_edit');
const TMP = path.join(OUT, '.segments');
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(AI, { recursive: true });
const offsets = fs.existsSync(path.join(AI, 'offsets.yaml')) ? yaml.load(fs.readFileSync(path.join(AI, 'offsets.yaml'), 'utf8')) ?? {} : {};
const ff = (args) => { const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'ignore', 'inherit'] }); if (r.status) throw new Error('ffmpeg failed: ' + args.join(' ')); };

function newestClip(id) {
  const re = new RegExp(`^${id}_v(\\d+)\\.(mp4|mov|webm)$`, 'i');
  const hits = fs.readdirSync(AI).map((f) => [f, f.match(re)]).filter(([, m]) => m).sort((a, b) => +b[1][1] - +a[1][1]);
  return hits.length ? path.join(AI, hits[0][0]) : null;
}

const report = [], list = [];
for (const s of data.shots) {
  const f0 = Math.round(s.t0 * FPS), f1 = Math.round(s.t1 * FPS), n = f1 - f0, dur = n / FPS;
  const seg = path.join(TMP, `${s.id}.mp4`);
  const clip = newestClip(s.id);
  const enc = ['-an', '-r', String(FPS), '-frames:v', String(n), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', seg];
  if (clip) {
    const band = s.aspect === '16:9' ? H : BAND;
    const vf = [`fps=${FPS}`, `scale=${W}:${band}:force_original_aspect_ratio=increase`, `crop=${W}:${band}`, 'setsar=1',
      `pad=${W}:${H}:0:${(H - band) / 2}:black`, `tpad=stop_mode=clone:stop_duration=${dur.toFixed(3)}`].join(',');
    ff(['-ss', String(offsets[s.id] ?? 0), '-i', clip, '-vf', vf, ...enc]);
    report.push(`${s.id}  AI      ${path.basename(clip)}`);
  } else if (process.argv.includes('--stills') && fs.existsSync(P('03_ai_render_pack/images', `${s.id}_key.png`))) {
    const band = s.aspect === '16:9' ? H : BAND;
    // cover-crop to the shot's frame at 2x, then a slow 6% push-in over the shot (zoompan on the 2x image avoids jitter)
    const vf = [`scale=${W * 2}:${band * 2}:force_original_aspect_ratio=increase`, `crop=${W * 2}:${band * 2}`,
      `zoompan=z='1+0.06*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=${W}x${band}:fps=${FPS}`, 'setsar=1',
      `pad=${W}:${H}:0:${(H - band) / 2}:black`].join(',');
    ff(['-loop', '1', '-i', P('03_ai_render_pack/images', `${s.id}_key.png`), '-vf', vf, ...enc]);
    report.push(`${s.id}  still   ${s.id}_key.png`);
  } else {
    ff(['-ss', (f0 / FPS).toFixed(4), '-i', PREVIZ, ...enc]);
    report.push(`${s.id}  previz`);
  }
  list.push(`file '${seg}'`);
}
fs.writeFileSync(path.join(TMP, 'list.txt'), list.join('\n') + '\n');

let name = arg('--out');
if (!name) { let v = 1; while (fs.existsSync(path.join(OUT, `final_v${String(v).padStart(2, '0')}.mp4`))) v++; name = `final_v${String(v).padStart(2, '0')}`; }
const out = path.join(OUT, `${name}.mp4`);
ff(['-f', 'concat', '-safe', '0', '-i', path.join(TMP, 'list.txt'), '-i', P('00_source/audio/forbidden-love.mp3'),
  '-i', P('00_source/lyrics/sinhala-lyrics.srt'), '-map', '0:v', '-map', '1:a', '-map', '2:s',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=sin',
  '-t', (Math.round(data.shots.at(-1).t1 * FPS) / FPS).toFixed(4), '-movflags', '+faststart', out]); // not -shortest: the subtitle track ends early
const ai = report.filter((r) => r.includes(' AI ')).length, stills = report.filter((r) => r.includes(' still ')).length;
fs.writeFileSync(path.join(OUT, `${name}.txt`), `${name}: ${ai} AI shots, ${stills} stills, ${report.length - ai - stills} previz\n` + report.join('\n') + '\n');
console.log(`wrote 05_edit/${name}.mp4  (${ai} AI shots, ${stills} stills, ${report.length - ai - stills} previz) — shot list in 05_edit/${name}.txt`);
