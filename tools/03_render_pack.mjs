// Stage 3 — AI render pack. Everything is generated from project/*.yaml, so edit the YAML and re-run.
//   node tools/03_render_pack.mjs            all shots
//   node tools/03_render_pack.mjs --only 04C
// Writes 03_ai_render_pack/:
//   <id>/prompt.md        keyframe (image) prompt, motion (image-to-video) prompt, end-frame prompt, constraints
//   <id>/ref_first.png    composition reference for the first frame (Blender hero render, else the three.js frame)
//   <id>/ref_last.png     composition reference for the last frame
//   <id>/previz.mp4       the shot's clean previz clip (motion/timing reference), if previz_clean.mp4 exists
//   characters/*.md       character-sheet prompts (identity locks) for M and F (+ fantasy wardrobe), spouse rules
//   shots.csv             one row per shot for batch work in Stage 4
//   index.html            local review page with copy buttons
// Prompt rules applied (from .claude/skills film-director-video universal-rules + higgsfield):
//   subject+action first, identity block repeated in every prompt, one camera move, lens stated,
//   three concrete details (pressure, micro-action, motif), named final frame, positive-phrased constraints,
//   image-to-video prompt describes only what moves; 2.39:1 is a look, not an output ratio.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => path.join(ROOT, ...p);
const OUT = P('03_ai_render_pack');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const only = arg('--only') ? new Set(arg('--only').split(',')) : null;

const style = yaml.load(fs.readFileSync(P('project/style.yaml'), 'utf8'));
const doc = yaml.load(fs.readFileSync(P('project/shots.yaml'), 'utf8'));
const heroes = new Set(yaml.load(fs.readFileSync(P('project/hero_shots.yaml'), 'utf8')).hero.map((h) => String(h.id)));
const data = JSON.parse(fs.readFileSync(P('02_previz_threejs/public/data.json'), 'utf8')); // timing in seconds + lyrics
const shots = doc.shots.map((s) => ({ ...s, id: String(s.id), ...data.shots.find((d) => d.id === String(s.id)) }));
const run = (cmd, args) => { const r = spawnSync(cmd, args, { stdio: ['ignore', 'ignore', 'inherit'] }); if (r.status) throw new Error(cmd + ' failed'); };
const clean = (t) => String(t ?? '').replace(/\s+/g, ' ').trim().replace(/[.;,]\s*$/, '');
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
const words = (t) => t.split(/\s+/).filter(Boolean).length;
const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

// ── characters ────────────────────────────────────────────────────────────
const C = style.characters;
const who = (s) => [...new Set((s.fig ?? []).map((f) => f[0]))];
const fantasy = (s) => s.section === 'fantasy';
// Outfit per shot: style.yaml lists the shot ids each look is worn in; unlisted shots fall back to the character's default look.
const unlisted = new Set();
const lookText = (k, name) => {
  const l = C[k].looks.find((x) => x.name === name);
  if (!l) throw new Error(`style.yaml: no look "${name}" for ${k}`);
  return l.text;
};
function outfitName(k, s) {
  const hit = C[k].looks.find((l) => l.shots.includes(s.id));
  if (hit) return hit.name;
  unlisted.add(`${k}:${s.id}`);
  return C[k].default;
}
const outfit = (k, s) => lookText(k, outfitName(k, s));
function identity(k, s) {
  const c = C[k];
  if (k === 'M' || k === 'F') {
    const wardrobe = outfit(k, s);
    let props = c.props;
    if (fantasy(s) && k === 'M') props = props.replace(/,?\s*(plain |thin )?(gold )?(wedding )?(band|ring)[^,]*/i, '').replace(/^,\s*/, '');
    const name = k === 'M' ? 'HIM' : 'HER';
    return `${name}: ${clean(c.identity)}; wearing ${clean(wardrobe)}; ${clean(props)}${fantasy(s) ? (k === 'M' ? '; no ring on his hand' : '') : ''}.`;
  }
  return `${k === 'P' ? 'HER MOTHER' : k === 'D' ? 'THEIR DAUGHTER (about 6, face shown)' : k === 'S' ? 'THEIR SON (about 3, face shown)' : 'HIS WIFE'}: ${clean(c.identity)}; wearing ${clean(outfit(k, s))}.`;
}
const LOC = style.locations;
const locText = (s) => clean(LOC[s.location] ?? s.location);

// ── generation settings ───────────────────────────────────────────────────
function genDuration(d) { return d <= 5 ? 5 : 10; }
function shotType(s) {
  const f = `${s.frame} ${s.risk}`.toLowerCase(), ks = who(s);
  if (!ks.length) return /water|wave|foam|footprint|paper|song sheet/.test(`${s.action}`) ? 'environment-physics' : 'environment';
  if (/insert|macro/.test(f) && /hand/.test(`${s.action} ${s.micro} ${s.risk}`)) return 'hands-insert';
  if (ks.includes('M') && ks.includes('F')) return 'two-character';
  if (/close|mcu|medium close|tight/.test(f)) return 'face-drama';
  return 'figure-in-place';
}
function constraints(s) {
  const out = [], txt = `${s.action} ${s.micro} ${s.motif} ${s.title}`.toLowerCase(), ks = who(s);
  if (ks.includes('P')) out.push('her mother is seen only as a hand, shoulder or the edge of a saree; her face stays out of frame');
  if (ks.includes('D')) out.push('his daughter is about 6, face shown: round cheerful face, black hair in a neat high ponytail, pale-yellow flower-print cotton frock; the same face in every frame');
  if (ks.includes('S')) out.push('his little son is about 3, face shown: round chubby face, short black hair, pale-blue cotton shirt and dark-blue shorts, barefoot; the same face in every frame');
  if (ks.includes('W') || /wife/.test(txt)) out.push('his wife is warm and loving, face shown: early 30s, kind eyes, hair in a bun; the same face in every frame');
  if (/piano|song sheet|lyric|song|pen|nib|ink/.test(txt)) out.push('the handwriting on the song sheet is never readable: it is soft scribble, out of focus');
  if (/hand|finger|ring|watch|palm|piano|keys/.test(txt) || /hand/.test(s.risk)) out.push('anatomically correct hands with five fingers, natural proportions');
  if (ks.includes('M') || ks.includes('F')) out.push('natural skin texture, the same face as the character reference in every frame');
  if (ks.includes('M') && ks.includes('F') && !fantasy(s)) out.push('the two of them never touch; distinct body separation between them');
  if (fantasy(s)) out.push('no ring on him');
  if (s.section === 'rain' || /rain/.test(txt)) out.push('rain carries the emotion; dry eyes with rain on the face, no tear drops');
  if (s.location === 'courtyard') out.push('guests only as soft dark silhouettes and bokeh, no readable faces');
  out.push('steady temporal consistency, no flicker');
  return out;
}

// ── prompts ───────────────────────────────────────────────────────────────
const lensText = (s) => (s.lens ? `${s.lens}mm${s.aspect === '16:9' ? '' : ' anamorphic'}` : '');
const look = (s) => {
  const pal = style.palette[s.section];
  const ratio = s.aspect === '16:9' ? 'full-frame 16:9 composition, warm halation' : '2.39:1 anamorphic widescreen look, letterboxed composition';
  return `${clean(pal?.grade ?? '')}; ${ratio}; ${clean(style.global_suffix).replace(/anamorphic lens, /, '')}`; // the ratio phrase already carries the lens look
};
function keyframePrompt(s) {
  const ks = who(s);
  return [
    ...ks.map((k) => identity(k, s)),
    `${cap(clean(s.frame))}, ${lensText(s)}. ${s.start_frame ? cap(clean(s.start_frame)) : 'First frame of the shot: ' + clean(s.action)}.`,
    `Setting: ${locText(s)}. ${cap(clean(s.pressure))}.`,
    `Light: ${clean(s.light)}.`,
    `Look: ${look(s)}.`,
  ].join('\n');
}
function endPrompt(s) {
  const ks = who(s);
  return [...ks.map((k) => identity(k, s)), `${cap(clean(s.frame))}, ${lensText(s)}. Last frame of the shot: ${clean(s.end_frame)}.`,
    `Setting: ${locText(s)}. Light: ${clean(s.light)}. Look: ${look(s)}.`].join('\n');
}
function motionPrompt(s) {
  // image-to-video: the keyframe already shows who/where; describe what moves, the camera, and where it ends
  const lines = [
    `${cap(clean(s.action))}.`,
    `${cap(clean(s.micro))}.`,
    `${cap(clean(s.pressure))}.`,
    `Camera: ${clean(s.move)}, ${lensText(s)}.`,
    `Ends on ${clean(s.end_frame)}.`,
    `${cap(clean(style.palette[s.section]?.grade ?? ''))}, ${s.aspect === '16:9' ? '16:9' : 'anamorphic 2.39:1 look'}, subtle film grain.`,
  ];
  return lines.join(' ');
}

// ── reference frames + clips ──────────────────────────────────────────────
const clip = P('02_previz_threejs/previz_clean.mp4');
function refs(s, dir) {
  const band = s.aspect === '16:9' ? null : 'crop=1920:804:0:138';
  const out = {};
  for (const tag of ['first', 'last']) {
    const blend = P('02b_previz_blender/renders', `${s.id}_${tag}.png`);
    const three = P('02_previz_threejs/frames', `${s.id}_${tag}.png`);
    const dst = path.join(dir, `ref_${tag}.png`);
    if (heroes.has(s.id) && fs.existsSync(blend)) { fs.copyFileSync(blend, dst); out[tag] = 'Blender hero render (Stage 2b)'; }
    else if (fs.existsSync(three)) { run('ffmpeg', ['-loglevel', 'error', '-y', '-i', three, ...(band ? ['-vf', band] : []), dst]); out[tag] = 'three.js previz frame (Stage 2)'; }
  }
  if (fs.existsSync(clip)) {
    run('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(s.t0), '-t', String(s.t1 - s.t0), '-i', clip, '-an',
      ...(band ? ['-vf', band] : []), '-c:v', 'libx264', '-crf', '22', '-pix_fmt', 'yuv420p', path.join(dir, 'previz.mp4')]);
    out.clip = true;
  }
  return out;
}

// ── write ─────────────────────────────────────────────────────────────────
fs.mkdirSync(OUT, { recursive: true });
const rows = [];
const linesIn = (s) => data.lyrics.filter((l) => l.end > s.t0 + 0.05 && l.start < s.t1 - 0.05);
for (const s of shots) {
  const dur = s.t1 - s.t0, gen = genDuration(dur), type = shotType(s), ks = who(s);
  const kp = keyframePrompt(s), mp = motionPrompt(s), ep = endPrompt(s), cons = constraints(s);
  rows.push({ s, dur, gen, type, ks, kp, mp, ep, cons });
  if (only && !only.has(s.id)) continue;
  const dir = path.join(OUT, s.id);
  fs.mkdirSync(dir, { recursive: true });
  const r = refs(s, dir);
  const charRefs = ks.filter((k) => k === 'M' || k === 'F').map((k) => `characters/${k}${fantasy(s) && k === 'F' ? '_fantasy' : ''}.md`);
  const md = `# ${s.id} — ${s.title}

| | |
|---|---|
| Time in song | ${fmt(s.t0)}–${fmt(s.t1)} (${dur.toFixed(1)} s) |
| Generate | ${gen} s clip, trim to ${dur.toFixed(1)} s in the edit${dur > 5 && dur <= 10 && /two clips/.test(s.risk) ? ' (or two clips, see risk)' : ''} |
| Output ratio | ${s.aspect === '16:9' ? '16:9' : '21:9 if the model offers it, else 16:9 — compose for the 2.39:1 centre band (keep heads and hands inside the middle 75% of the height)'} |
| Shot type | ${type} (used to pick the model in Stage 4) |
| Characters | ${ks.length ? ks.join(', ') : 'none'} ${charRefs.length ? '— attach ' + charRefs.join(', ') + ' identity' : ''} |
| Section / grade | ${s.section} — ${style.palette[s.section]?.grade ?? ''} |
| Promo moment | ${s.viral ? 'yes — keep the key action in a centre 9:16 crop' : 'no'} |
| Lyrics | ${linesIn(s).map((l) => `${l.text} (${l.who ?? '-'}: ${l.en})`).join(' / ') || 'instrumental'} |

**Why this shot:** ${clean(s.why)}. Function: ${s.fn}. Motif: ${clean(s.motif)}. Sound: ${clean(s.sound)}.

## Workflow
${fs.existsSync(path.join(OUT, 'images', s.id + '_key.png')) ? `**Keyframe ready:** \`images/${s.id}_key.png\` (Codex image generation). Use it as the start frame, or remake it with the prompt below.\n\n` : ''}1. **Keyframe image** with an image model, using the keyframe prompt, the character reference(s), and \`ref_first.png\` as a composition guide.
2. **Last frame (optional)**: for models that take a start and an end frame, make it with the end-frame prompt and \`ref_last.png\`.
3. **Image-to-video** from the keyframe, using the motion prompt${r.clip ? '; `previz.mp4` shows the timing and the camera move' : ''}.
4. Save results as \`04_ai_renders/${s.id}_v01.mp4\`, \`_v02\`…

**Reference roles:** \`ref_first.png\` / \`ref_last.png\` (${r.first ?? 'missing'}) define **only the composition, camera angle, lens and where people stand**. Ignore their simplified look: stick figures, plain colours and flat props. The character sheets define faces and wardrobe.

## Keyframe prompt (image)
\`\`\`text
${kp}
\`\`\`

## Motion prompt (image-to-video) · ${words(mp)} words
\`\`\`text
${mp}
\`\`\`

## End-frame prompt (image, optional)
\`\`\`text
${ep}
\`\`\`

## Constraints (append where the model takes them; phrased positively)
${cons.map((c) => `- ${c}`).join('\n')}

**Risk:** ${clean(s.risk)}
`;
  fs.writeFileSync(path.join(dir, 'prompt.md'), md);
}

// characters
fs.mkdirSync(path.join(OUT, 'characters'), { recursive: true });
const sheet = (k, lookName, label) => {
  const c = C[k];
  const wardrobe = lookText(k, lookName);
  const isFantasy = lookName === 'fantasy';
  const props = isFantasy && k === 'M' ? c.props.replace(/,?\s*(plain |thin )?(gold )?(wedding )?(band|ring)[^,]*/i, '') : c.props;
  return `# ${label}

Make this first in Stage 4 and reuse it in every shot. The face and wardrobe must not drift between clips.
On Higgsfield, train a **Soul ID** from 10–20 consistent stills of this person. On other tools, use these sheets as the character or element reference.
${fs.existsSync(path.join(OUT, 'images', label.startsWith('HIM') ? 'M_sheet.png' : isFantasy ? 'F_fantasy_sheet.png' : 'F_sheet.png')) ? `\n**Sheet ready:** \`images/${label.startsWith('HIM') ? 'M_sheet' : isFantasy ? 'F_fantasy_sheet' : 'F_sheet'}.png\` (Codex image generation).\n` : ''}

## Identity block (paste at the top of every prompt with this character)
\`\`\`text
${clean(c.identity)}; wearing ${clean(wardrobe)}; ${clean(props)}.
\`\`\`

## Character sheet prompt (image)
\`\`\`text
Character reference sheet of one person: ${clean(c.identity)}. Wearing ${clean(wardrobe)}; ${clean(props)}.
Four views side by side on a plain mid-grey studio background: front, three-quarter left, profile right, full body standing.
Even soft key light from the front-left, neutral expression, relaxed hands visible, natural skin texture with pores and slight asymmetry,
photorealistic, 85mm portrait lens, no text, no logos.
\`\`\`

## Expression set prompt (image)
\`\`\`text
Same person (${clean(c.identity)}), head and shoulders, plain dark background, soft side light. Six frames in a grid:
holding back tears without crying (eyes glassy, jaw set); a polite smile that doesn't reach the eyes; eyes closed, slow breath out;
looking up, lips slightly parted; a small unguarded smile, shoulders dropped; looking down, swallowing.
Photorealistic, natural skin texture, no text.
\`\`\`
`;
};
fs.writeFileSync(path.join(OUT, 'characters/M.md'), sheet('M', C.M.default, 'HIM — character lock'));
fs.writeFileSync(path.join(OUT, 'characters/F.md'), sheet('F', C.F.default, 'HER — character lock'));
fs.writeFileSync(path.join(OUT, 'characters/F_fantasy.md'), sheet('F', 'fantasy', 'HER — fantasy wardrobe (Scene 5 only)'));
const looksOf = (k) => C[k].looks.map((l) => `${l.text} (${l.shots.join(' ')})`).join('; ');
fs.writeFileSync(path.join(OUT, 'characters/spouses.md'), `# His wife, daughter and son (faces shown) and her mother (partial only, faceless)

- **Her mother:** ${clean(C.P.identity)}. Outfit: ${looksOf('P')}.
- **His wife:** ${clean(C.W.identity)}. Outfit: ${looksOf('W')}.
- **His daughter:** ${clean(C.D.identity)}. Outfit: ${looksOf('D')}.
- **His son:** ${clean(C.S.identity)}. Outfit: ${looksOf('S')}.

These shots include his wife, his daughter or her mother: ${rows.filter((r) => r.ks.some((k) => k === 'P' || k === 'W' || k === 'D' || k === 'S')).map((r) => r.s.id).join(', ')}.

- **Her mother only:** generate her from text only, never from a face reference; frame her so the edge of the frame cuts above the shoulder.
- **His wife:** her face is shown; keep her the same warm woman in every frame (see the character model).
`);

// csv + index
const esc = (t) => `"${String(t).replace(/"/g, '""')}"`;
fs.writeFileSync(path.join(OUT, 'shots.csv'), ['id,start,end,duration,generate_s,aspect,type,characters,hero,viral,keyframe_prompt,motion_prompt,end_prompt,constraints']
  .concat(rows.map(({ s, dur, gen, type, ks, kp, mp, ep, cons }) => [s.id, fmt(s.t0), fmt(s.t1), dur.toFixed(2), gen, s.aspect ?? '2.39', type, ks.join(' '), heroes.has(s.id), !!s.viral, kp, mp, ep, cons.join('; ')].map(esc).join(','))).join('\n') + '\n');

const h = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const html = `<!doctype html><html><head><meta charset="utf-8"><title>Render pack</title>
<style>body{margin:0;background:#111214;color:#d8d4cc;font:14px/1.5 -apple-system,Helvetica,sans-serif}header{padding:18px 24px;border-bottom:1px solid #26282c;position:sticky;top:0;background:#111214ee;z-index:2}
h1{margin:0;font-size:20px;color:#fff}h1 small{color:#8d8a84;font-weight:400}.shot{display:grid;grid-template-columns:520px 1fr;gap:20px;padding:22px 24px;border-bottom:1px solid #222}
.refs img,.refs video{width:100%;display:block;margin-bottom:6px;border-radius:3px;background:#000}.id{font-size:22px;color:#fff;font-weight:700}.meta{color:#8d8a84}.chip{display:inline-block;background:#1e2024;border:1px solid #30333a;border-radius:3px;padding:0 7px;margin:2px 4px 2px 0;font-size:12px}
.chip.v{border-color:#6b5530;color:#e0a252}h4{margin:12px 0 4px;font:600 11px Helvetica;letter-spacing:.09em;text-transform:uppercase;color:#7d7a74}pre{white-space:pre-wrap;background:#1a1b1e;border:1px solid #2a2c30;border-radius:4px;padding:10px;margin:0;font:12.5px/1.5 ui-monospace,Menlo,monospace;color:#e6e2da}
button{float:right;background:#26282c;color:#ddd;border:1px solid #3a3d44;border-radius:3px;font-size:11px;cursor:pointer;padding:2px 8px}ul{margin:4px 0;padding-left:18px;color:#b9b6ae}a{color:#e0a252}
@media(max-width:1000px){.shot{grid-template-columns:1fr}}</style></head><body>
<header><h1>${h(style.title_si)} <small>· AI render pack · ${rows.length} shots · storyboard v${doc.version} · <a href="characters/M.md">HIM</a> · <a href="characters/F.md">HER</a> · <a href="characters/F_fantasy.md">HER (fantasy)</a> · <a href="characters/spouses.md">spouses</a> · sheets: ${['M_sheet', 'F_sheet', 'F_fantasy_sheet'].filter((n) => fs.existsSync(path.join(OUT, 'images', n + '.png'))).map((n) => `<a href="images/${n}.png">${n}</a>`).join(' ')} · <a href="shots.csv">shots.csv</a></small></h1></header>
${rows.map(({ s, dur, gen, type, ks, kp, mp, cons }) => `<section class="shot" id="${s.id}"><div class="refs">
${fs.existsSync(path.join(OUT, 'images', s.id + '_key.png')) ? `<img src="images/${s.id}_key.png" loading="lazy" title="keyframe">` : ''}<img src="${s.id}/ref_first.png" loading="lazy"><img src="${s.id}/ref_last.png" loading="lazy">${fs.existsSync(path.join(OUT, s.id, 'previz.mp4')) ? `<video src="${s.id}/previz.mp4" controls muted loop preload="none"></video>` : ''}</div>
<div><div class="id">${s.id} <span style="font-weight:400;color:#f0e6d2">${h(s.title)}</span></div>
<div class="meta">${fmt(s.t0)}–${fmt(s.t1)} · ${dur.toFixed(1)} s → generate ${gen} s · <a href="${s.id}/prompt.md">prompt.md</a></div>
<div><span class="chip">${type}</span><span class="chip">${ks.join(' ') || 'no characters'}</span>${heroes.has(s.id) ? '<span class="chip">Blender ref</span>' : ''}${s.viral ? '<span class="chip v">9:16 promo</span>' : ''}<span class="chip">${s.aspect ?? '2.39'}</span></div>
<h4>Keyframe prompt <button onclick="navigator.clipboard.writeText(this.parentNode.nextElementSibling.textContent)">copy</button></h4><pre>${h(kp)}</pre>
<h4>Motion prompt <button onclick="navigator.clipboard.writeText(this.parentNode.nextElementSibling.textContent)">copy</button></h4><pre>${h(mp)}</pre>
<h4>Constraints</h4><ul>${cons.map((c) => `<li>${h(c)}</li>`).join('')}</ul></div></section>`).join('\n')}
</body></html>`;
fs.writeFileSync(path.join(OUT, 'index.html'), html);
const long = rows.filter((r) => words(r.mp) > 130).map((r) => `${r.s.id}(${words(r.mp)})`);
console.log(`render pack: ${rows.length} shots -> 03_ai_render_pack/  (clips: ${fs.existsSync(clip) ? 'yes' : 'no — run node tools/02_record.mjs --clean'})`);
if (long.length) console.log('motion prompts over 130 words:', long.join(' '));
if (unlisted.size) console.log('shots on the default outfit (add them to style.yaml looks):', [...unlisted].sort().join(' '));
