// Stage 2b: Blender hero frames.
//   node tools/02b_blender.mjs                 all shots in project/hero_shots.yaml
//   node tools/02b_blender.mjs --only 04C,10D  just these
//   --no-export                                reuse 02b_previz_blender/scenes/ (e.g. after editing render_hero.py)
// 1) the previz app exports each hero shot's first/last frame as .glb + .json (exact previz blocking)
// 2) Blender relights + renders them (tools/02b_blender/render_hero.py) -> renders/ + blend/
// 3) compare/<id>.png = previz | Blender for first and last frame; renders/contact_sheet.png
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '02b_previz_blender');
const BLENDER = '/Applications/Blender.app/Contents/MacOS/Blender';
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const ids = arg('--only') ? arg('--only').split(',')
  : yaml.load(fs.readFileSync(path.join(ROOT, 'project/hero_shots.yaml'), 'utf8')).hero.map((h) => String(h.id));
const run = (cmd, args) => { const r = spawnSync(cmd, args, { stdio: 'inherit' }); if (r.status) throw new Error(`${cmd} failed (${r.status})`); };

if (!process.argv.includes('--no-export')) run('node', [path.join(ROOT, 'tools/02_record.mjs'), '--glb', '--only', ids.join(',')]);

const scenes = ids.flatMap((id) => ['first', 'last'].map((tag) => path.join(OUT, 'scenes', `${id}_${tag}.json`))).filter((f) => fs.existsSync(f));
const t0 = Date.now();
run(BLENDER, ['-b', '--factory-startup', '-P', path.join(ROOT, 'tools/02b_blender/render_hero.py'), '--', OUT, ...scenes]);
console.log(`Blender: ${scenes.length} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);

// side-by-side comparisons (previz frame cropped to the same aspect)
fs.mkdirSync(path.join(OUT, 'compare'), { recursive: true });
for (const id of ids) {
  const parts = [];
  for (const tag of ['first', 'last']) {
    const meta = path.join(OUT, 'scenes', `${id}_${tag}.json`);
    const pv = path.join(ROOT, '02_previz_threejs/frames', `${id}_${tag}.png`);
    const bl = path.join(OUT, 'renders', `${id}_${tag}.png`);
    if (!fs.existsSync(meta) || !fs.existsSync(pv) || !fs.existsSync(bl)) continue;
    const h = JSON.parse(fs.readFileSync(meta, 'utf8')).height;
    parts.push(pv, bl, h);
  }
  if (parts.length < 6) continue;
  const [pv1, bl1, h1, pv2, bl2] = parts;
  const crop = `crop=1920:${h1}:0:${(1080 - h1) / 2},scale=960:-2`;
  run('ffmpeg', ['-loglevel', 'error', '-y', '-i', pv1, '-i', bl1, '-i', pv2, '-i', bl2, '-filter_complex',
    `[0]${crop}[a];[1]scale=960:-2[b];[2]${crop}[c];[3]scale=960:-2[d];[a][b]hstack[t];[c][d]hstack[u];[t][u]vstack`,
    path.join(OUT, 'compare', `${id}.png`)]);
}
// contact sheet of Blender first frames
const firsts = ids.map((id) => path.join(OUT, 'renders', `${id}_first.png`)).filter((f) => fs.existsSync(f));
if (firsts.length) {
  const cols = 4, rows = Math.ceil(firsts.length / cols);
  const inputs = firsts.flatMap((f) => ['-i', f]);
  const fc = firsts.map((_, i) => `[${i}]scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2[v${i}]`).join(';')
    + ';' + Array.from({ length: rows * cols }, (_, i) => (i < firsts.length ? `[v${i}]` : '')).join('')
    + (firsts.length < rows * cols ? '' : '') + `xstack=inputs=${firsts.length}:layout=${firsts.map((_, i) => `${(i % cols) * 480}_${Math.floor(i / cols) * 270}`).join('|')}:fill=black`;
  run('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex', fc, path.join(OUT, 'renders', 'contact_sheet.png')]);
}
console.log('done -> 02b_previz_blender/{renders,blend,compare}/');
