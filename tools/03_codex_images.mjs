// Stage 3b — character sheets + key frames with Codex CLI image generation (uses the ChatGPT login, no API spend).
//   node tools/03_codex_images.mjs sheets              M_sheet, F_sheet, F_fantasy_sheet
//   node tools/03_codex_images.mjs frames 02A2,04C     key frames for these shots
//   node tools/03_codex_images.mjs lifelike [--only M,F_fantasy,...]   photoreal sheets for every character/look (names from project/style.yaml)
//   node tools/03_codex_images.mjs story [--only 05C2,...]   photoreal story shots -> project/story_shots/lifelike/ (lifelike sheets = identity, previz still = layout)
//   node tools/03_codex_images.mjs plan               write project/frames_plan.json (frame animatic plan from shots.csv + style.yaml)
//   node tools/03_codex_images.mjs film [--only a,b]  frame animatic stills -> project/film_frames/<name>.png (needs frames_plan.json)
//   --force   regenerate even if the PNG exists      --jobs 3   parallel Codex runs
//   --note "..."  extra direction for a retake (highest priority)
// Output: 03_ai_render_pack/images/<name>.png. Key frames attach the character sheet(s) as identity
// references and the shot's ref_first.png as the layout reference; the prompt is the shot's keyframe
// prompt from 03_ai_render_pack/<id>/prompt.md (so run tools/03_render_pack.mjs first).
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PACK = path.join(ROOT, '03_ai_render_pack');
const IMG = path.join(PACK, 'images');
const CODEX = '/opt/homebrew/bin/codex';
fs.mkdirSync(IMG, { recursive: true });
const argv = process.argv.slice(2);
const flag = (k) => argv.includes(k);
const val = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const block = (file, heading) => {
  const t = fs.readFileSync(file, 'utf8');
  const m = t.match(new RegExp(`## ${heading}[^\\n]*\\n\`\`\`text\\n([\\s\\S]*?)\`\`\``));
  if (!m) throw new Error(`no "${heading}" block in ${file}`);
  return m[1].trim();
};
const rel = (p) => path.relative(ROOT, p);

const jobs = [];
if (argv[0] === 'sheets') {
  jobs.push({ name: 'F_sheet', prompt: block(path.join(PACK, 'characters/F.md'), 'Character sheet prompt'), refs: [] });
  jobs.push({ name: 'M_sheet', prompt: block(path.join(PACK, 'characters/M.md'), 'Character sheet prompt'), refs: [] });
  jobs.push({ name: 'F_fantasy_sheet', after: 'F_sheet', prompt: block(path.join(PACK, 'characters/F_fantasy.md'), 'Character sheet prompt'),
    refs: [{ file: path.join(IMG, 'F_sheet.png'), role: 'the SAME woman: copy her face, hair and body exactly; ignore her maroon formal saree (this sheet has the soft gold/cream fantasy saree with a red border)' }] });
} else if (argv[0] === 'frames') {
  for (const id of (argv[1] ?? '').split(',').filter(Boolean)) {
    const md = path.join(PACK, id, 'prompt.md');
    const t = fs.readFileSync(md, 'utf8');
    const chars = (t.match(/\| Characters \| ([^|]*?) (—|\|)/)?.[1] ?? '').split(/[ ,]+/).filter((k) => k === 'M' || k === 'F');
    const fantasy = /\| Section \/ grade \| fantasy/.test(t);
    const refs = chars.map((k) => k === 'F'
      ? { file: path.join(IMG, fantasy ? 'F_fantasy_sheet.png' : 'F_sheet.png'), role: 'identity of HER: face, hair, skin, build and wardrobe — keep her exactly this person' }
      : { file: path.join(IMG, 'M_sheet.png'), role: 'identity of HIM: face, hair, beard, skin, build and wardrobe — keep him exactly this person' });
    refs.push({ file: path.join(PACK, id, 'ref_first.png'), role: 'LAYOUT ONLY, a 3D previz frame: match its camera angle, lens, framing and where each person and object is placed; ignore its simplified look (stick figures, flat colours, blocky props)' });
    jobs.push({ name: `${id}_key`, prompt: block(md, 'Keyframe prompt'), refs, wide: true });
  }
} else if (argv[0] === 'lifelike') {
  // Photographic character sheets for every character and look, built from project/style.yaml `characters`.
  // Output <ID>_<look>_sheet.png (look 'formal' of F is F_formal_sheet, etc.). The first look of each character is
  // made first (attached the 3D sheet as reference); the other looks attach that sheet as the identity reference.
  const style = yaml.load(fs.readFileSync(path.join(ROOT, 'project/style.yaml'), 'utf8'));
  const SHEETS = path.join(ROOT, 'project/character_sheets');
  const threeD = { M: 'M_Him', F: 'F_Her', W: 'W_HisWife', P: 'P_HerMother', D: 'D_HisDaughter', S: 'S_HisSon' };
  const ages = { M: 'about 30', F: '22', W: 'early 30s', P: 'about 50', D: '6', S: 'about 3' };
  // extra wardrobe not in the yaml looks (seen in the shot list / 3D sheet)
  const extraLooks = { W: [{ name: 'gathering', text: 'elegant teal/blue silk saree with a gold border and a cream blouse, hair in a bun', shots: ['08B'] }] };
  const detail = {
    M: 'Detail panels: silver round-face wristwatch on his LEFT wrist, plain gold wedding band on his LEFT ring finger, collar/cuffs or sarong fabric weave and checks, shoes or bare feet.',
    F: 'Detail panels: her small gold stud earrings (ears visible, no other jewellery, NO ring, NO wedding band, bare ring finger), the garment fabric, hem/border, blouse or neckline, and for a saree the pleats at the waist, the pallu over the shoulder and the border.',
    W: 'Detail panels: a plain gold wedding band on her LEFT ring finger (the only jewellery besides tiny studs), garment fabric and hem or saree pleats/pallu/border, hair bun from behind.',
    P: 'Detail panels (all from behind or from the side with the head turned fully away): the saree pleats at the waist, pallu over the shoulder and its border, the back of the blouse, the hair bun at the nape with grey streaks, a hand holding the pallu. NO face anywhere.',
    D: 'Detail panels: the frock print up close, the high ponytail with a plain hair tie from behind, small bare feet.',
    S: 'Detail panels: shirt fabric and the dark-blue shorts up close, small bare feet, short hair from behind.',
  };
  const only = (val('--only', '') || '').split(',').filter(Boolean);
  for (const [id, c] of Object.entries(style.characters)) {
    const looks = [...c.looks, ...(extraLooks[id] ?? [])];
    const mainName = looks.find((l) => l.name === c.default)?.name ?? looks[0].name;
    const order = [mainName, ...looks.map((l) => l.name).filter((n) => n !== mainName)];
    const ref3d = path.join(SHEETS, `${threeD[id]}.png`);
    const faceless = id === 'P';
    for (const nm of order) {
      const look = looks.find((l) => l.name === nm);
      const name = `${id}_${nm}_sheet`;
      if (only.length && !only.includes(`${id}_${nm}`) && !only.includes(id)) continue;
      const isMain = nm === mainName;
      const identity = c.identity.replace(/\s+/g, ' ').trim();
      const props = c.props ? ` Props and jewellery: ${c.props}.` : '';
      const refs = [{ file: ref3d, role: `a 3D PREVIZ model sheet of this character (${id}): copy her/his face shape, age, skin tone, hair, body proportions and height${isMain ? ' and the outfit' : ''}. Ignore its CG look: do not reproduce the 3D rendering, stiff A-pose, plastic skin or UI layout. Show a real, photographed person` }];
      if (!isMain) refs.push({ file: path.join(IMG, `${id}_${mainName}_sheet.png`), role: `the PHOTOREAL sheet of the SAME person in another outfit: this is the identity master, copy the exact same real face, hair, skin and build; ignore its outfit (this sheet's outfit is "${look.text}")` });
      const body = faceless
        ? `Photographic character reference sheet of one woman who is FACELESS in the film, so her face must never be visible anywhere: ${ages[id]} years old Sri Lankan woman, about 50, warm brown skin, black hair streaked with grey in a low bun at the nape, slightly heavy build, 1.60 m tall. Wearing ${look.text}. 
Layout, plain neutral mid-grey studio background, full body shown large and sharp: (1) back view, (2) back three-quarter turned slightly left, (3) back three-quarter turned slightly right, (4) side view from behind with the head turned fully away from camera so only the back of the head and the hair bun are visible. Row of detail close-ups below. NO face close-ups, no front view, no profile of the face: the face is always hidden, turned away or out of frame. ${detail.P}`
        : `Photographic character reference sheet of one real person: ${identity}. Age ${ages[id]}. Wearing ${look.text}.${props}
Layout on a plain neutral mid-grey seamless studio background, even soft studio light: top row four full-body standing views of the same person head to toe, large and sharp: FRONT, THREE-QUARTER, SIDE (profile), BACK, arms relaxed at the sides, ${id === 'D' || id === 'S' ? 'natural child posture' : 'neutral natural posture'}, no A-pose, feet visible. Bottom row: three face close-ups of the same face with different expressions (neutral, warm smile, a sad or pensive look) plus 2 to 3 outfit-detail close-ups. ${detail[id]}`;
      const prompt = `${body}
Photorealistic studio photography, shot on a full-frame camera with an 85mm lens, natural skin with pores and slight asymmetry, real fabric with real folds and weave, authentic Sri Lankan face, skin tone, hair and clothing. Correct anatomy, five fingers on each hand. NOT a 3D render, not CGI, not an illustration. No text, no labels, no captions, no logos, no watermark. Never use the 3D reference's panel labels or measurement lines.`;
      jobs.push({ name, prompt, refs, order: isMain ? 0 : 1, after: isMain ? undefined : `${id}_${mainName}_sheet`, retry: only.length > 0 });
    }
  }
} else if (argv[0] === 'story') {
  // 12 chosen story moments: lifelike sheets (identity) + the previz still in project/story_shots (layout only).
  const SS = path.join(ROOT, 'project/story_shots');
  const LS = path.join(ROOT, 'project/character_sheets/lifelike');
  const sheet = (n) => path.join(LS, `${n}_sheet.png`);
  const ROLE = {
    M: (l) => `identity of HIM (${l} look): copy his face, hair, beard stubble, skin, build and the outfit exactly`,
    F: (l) => `identity of HER (${l} look): copy her face, hair, skin, build and the outfit exactly`,
    W: (l) => `identity of HIS WIFE (${l} look): copy her face, hair, build and the outfit exactly`,
    D: () => 'identity of THE DAUGHTER (age 6): copy her face, ponytail, frock exactly',
    S: () => 'identity of THE LITTLE SON (age 3): copy his face, hair, shirt and shorts exactly',
    P: () => 'identity of HER MOTHER (faceless): her saree and build only, her face is NEVER shown',
  };
  const SHOTS = [
    ['01A', 'piano_cliff_dawn', [['M', 'outdoor']], 'Flash-forward, cold open. An old weathered upright piano stands on a rocky cliff edge above a cove at violet pre-dawn, rose light on the horizon, mist below. He plays his last chord, eyes lifted to the sky, one hand resting on the keys. On the music stand a handwritten song sheet with only illegible pencil scribbles, no readable writing, its corner lifted by the wind; a small candle burning beside it. Indigo and teal with one small amber flame. Wind pulling at his shirt cuff. Emotion: aching, final, quiet.'],
    ['02B1', 'polite_smile', [['F', 'formal']], 'A proposal visit at her family home. In a warm timber doorway with shutters and cane chairs she faces the guests with a composed, polite, slightly hollow smile, wearing the maroon saree. Her mother stands beside her but her FACE is NEVER shown: only her mother\'s hand and arm in a muted green-grey cotton saree sleeve resting around the young woman\'s forearm, the rest of her mother cut off by the frame or turned away. Guests are warm blurred bokeh behind. Warm tungsten practical lamps against cool moonlight from outside. Emotion: duty over longing, held-back sadness in the eyes.'],
    ['03C', 'window_night_sea', [['F', 'everyday']], 'Sleepless at night at her sea-facing window with timber shutters. Her profile and shoulder are lit by cold silver moonlight, she looks down at the dark breaking waves far below, one tear on her cheek, her hand touching her collarbone. Her hair is loosely tied. Moon-silver and navy, no warmth. Emotion: loneliness, longing.'],
    ['04C', 'pass_in_fog', [['M', 'outdoor'], ['F', 'everyday']], 'A narrow muddy footpath between waist-high tea bushes on a hillside estate in heavy grey-green morning mist, Sri Lanka. Wide shot: he walks in from the left, eyes fixed ahead, she approaches from the right a few steps away, saree end or shawl over her head is NOT required: she wears her everyday off-white cotton outfit. Both are slowing by half a step as they pass without a word, not looking at each other. She steps slightly into the wet tea bushes to make room. Mist green, wet earth, muted tea-leaf gold. Emotion: restraint, shared past unspoken. Exactly two people.'],
    ['05C2', 'hand_in_hand_tea', [['F', 'fantasy'], ['M', 'outdoor']], 'Fantasy of the life they never had. In golden backlight he and she walk hand in hand between trimmed tea rows on a hillside estate, low gold sun through thinning mist, she is half-turned toward him laughing joyfully, tea leaves brushing their sleeves. NO ring on his hand in this fantasy. Honey gold, cream, soft halation and flare. Emotion: pure unguarded happiness. Exactly two people.'],
    ['05C3', 'together_at_piano', [['F', 'fantasy'], ['M', 'outdoor']], 'Fantasy. On a sunlit wooden veranda over a misty valley they sit side by side at an old upright piano: his hands on the keys playing, her head resting against his shoulder, eyes closed, serene smile. Modest ceramic cups and a brass tray nearby, a handwritten song sheet with only illegible scribbles on the music stand (no readable writing). NO ring on his hand. Warm sun across the keys, mist behind the railing, honey gold and cream with halation. Emotion: tender, content. Exactly two people, an upright piano, no guitar.'],
    ['06B', 'warm_marriage_bed', [['M', 'home'], ['W', 'home']], 'His real life, a happy marriage. Seen from high above at a slight angle, in his bedroom at night: his wife sleeps peacefully curled into his chest, her warm loving face visible, his arm around her; he lies on his back awake, eyes open, gazing at the ceiling, tender but troubled. Cold moonlight through blinds casts stripes across the white sheet. Cold desaturated blue-black. He wears a white short-sleeved shirt and a checked sarong, she a lavender cotton dress. Emotion: love and quiet guilt. Exactly two people.'],
    ['08C', 'eyes_lock', [['F', 'formal'], ['M', 'outdoor']], 'Evening gathering in the open courtyard of a family home, hanging lanterns and fairy lights, clay-tile roofs. Telephoto 200mm look: in the foreground, out of focus, the back of his head and shoulder in a cream shirt (he is seen from behind) and a dark hand holding a glass. Across the crowd of blurred guests, in sharp focus, she stands in the maroon silk saree, head slightly lowered and her gaze raised to him, their eyes locking. Warm lantern bokeh trapped in cool teal evening. Emotion: breath-held recognition. His face is not shown.'],
    ['09A', 'rain_crying', [['F', 'formal']], 'After the party she stands in a wet lane outside the courtyard under fine diagonal drizzle, wearing the maroon silk saree, head lowered, eyes wet, lips trembling, crying quietly, rain on her face and hair. Distant lanterns glow in an open doorway behind, an amber streetlamp as soft orbs, wet road shining. Slate blue drizzle, amber orbs. Emotion: heartbreak. One person.'],
    ['10D', 'landline_no_answer', [['F', 'everyday']], 'Close-up at night in her room: she holds an old landline telephone receiver (coiled cord) to her ear, eyes closed, tears on her cheek, warm lamplight on her face, a sea-facing shuttered window with the moonlit sea blurred behind. Violet-blue opening to pale rose-gold, quiet, not happy. Emotion: no one answers. One person.'],
    ['11B', 'family_dinner', [['M', 'home'], ['W', 'home'], ['D', 'home'], ['S', 'home']], 'He goes home to a warm happy family dinner at night in his dining room. A wooden table under a hanging lamp with rice and curry dishes and steam rising. He sits in the centre in a white shirt, smiling softly. His wife (lavender dress) serves rice, smiling warmly, her face visible. His 6-year-old daughter (pale-yellow frock, high ponytail) laughs. His little son of about 3 (pale-blue shirt) sits beside his mother. Exactly four people, all faces shown and warm. Lamplight glow, doorway behind. Emotion: tender family warmth, with a hint of wistfulness in him.'],
    ['11C', 'footprints_washed', [], 'The last image. NO people anywhere. A high-angle view of one clear trail of bare human footprints on mirror-wet dark sand leading toward the sea, ending at a thin translucent wave that is washing over and smoothing the last footprints away. Peach and pale-gold dawn, black boulders and palms at the edge of frame, humid haze on the southern coast of Sri Lanka. Pale peach, silver wet sand, fading gold. Emotion: erasure, acceptance.'],
  ];
  const only = (val('--only', '') || '').split(',').filter(Boolean);
  const outDir = path.join(SS, 'lifelike');
  fs.mkdirSync(outDir, { recursive: true });
  SHOTS.forEach(([id, slug, chars, scene], i) => {
    if (only.length && !only.includes(id)) return;
    const refs = chars.map(([k, l]) => ({ file: sheet(`${k}_${l}`), role: ROLE[k](l) }));
    refs.push({ file: path.join(SS, `${String(i + 1).padStart(2, '0')}_${id}_${slug}.png`), role: 'LAYOUT ONLY, a 3D previz frame: match its camera angle, framing, who is where and the light direction; completely ignore its CG look, faces, clothes and colours' });
    const prompt = `Photoreal cinematic film still from a Sinhala drama music video, set in Sri Lanka. Anamorphic 2.39:1 widescreen look, 35mm film, shallow depth of field, subtle grain, natural skin with pores, real fabric, authentic Sri Lankan faces. Not CGI, not an illustration. IDENTITY: every person must be exactly the person on their attached character sheet (same face, hair, age, outfit); do not invent other faces or outfits.\n${scene}\nNo text, letters, captions, signs or watermark anywhere. Correct anatomy, five fingers per hand.`;
    jobs.push({ name: `${String(i + 1).padStart(2, '0')}_${id}_${slug}`, outDir, prompt, refs, wide: true, retry: true });
  });
} else if (argv[0] === 'plan') {
  const parseCsv = (t) => { const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < t.length; i++) { const c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else if (c !== '\r') f += c; }
    if (f || row.length) { row.push(f); rows.push(row); }
    const h = rows.shift(); return rows.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
  const clean = (s) => s.replace(/^\s*\[object Object\],?\s*/, '').replace(/\bLight: \[object Object\]\.?\s*/g, '').replace(/\[object Object\]/g, '').replace(/^[,\s]+/, '').replace(/\s+/g, ' ').trim();
  const style = yaml.load(fs.readFileSync(path.join(ROOT, 'project/style.yaml'), 'utf8'));
  const picks = JSON.parse(fs.readFileSync(path.join(ROOT, 'project/story_shots/picks.json'), 'utf8'));
  const SSL = path.join(ROOT, 'project/story_shots/lifelike');
  const reuseFile = Object.fromEntries(fs.readdirSync(SSL).filter((f) => /^\d+_\w+?_/.test(f) && f.endsWith('.png') && !f.includes('story_shots')).map((f) => [f.split('_')[1], path.join('project/story_shots/lifelike', f)]));
  const lookOf = (c, shot) => style.characters[c].looks.find((l) => l.shots.includes(shot))?.name ?? (c === 'W' && shot === '08B' ? 'gathering' : style.characters[c].default);
  const sec = (s) => { const m = s.match(/(\d+):([\d.]+)/); return +m[1] * 60 + +m[2]; };
  const rows = parseCsv(fs.readFileSync(path.join(PACK, 'shots.csv'), 'utf8'));
  const plan = [];
  for (const r of rows) {
    const dur = +r.duration, start = sec(r.start), hero = r.hero === 'true';
    const k = Math.min(3, Math.max(1, Math.round(dur / (hero ? 3 : 5))));
    const pcts = k === 1 ? [0.5] : k === 2 ? [0.25, 0.75] : [0.15, 0.5, 0.85];
    const chars = r.characters.split(/\s+/).filter(Boolean).map((c) => [c, lookOf(c, r.id)]);
    const motion = clean(r.motion_prompt), endp = clean(r.end_prompt);
    pcts.forEach((pc, n) => {
      const layout = k === 1 ? 'mid' : pc < 0.4 ? 'first' : pc > 0.6 ? 'last' : 'mid';
      let scene;
      if (n === 0) scene = clean(r.keyframe_prompt);
      else if (n === k - 1) scene = `LATER MOMENT of the same shot (same location, light, wardrobe and people). What has changed by now: ${endp || motion}`;
      else scene = `MIDDLE MOMENT of the same shot (same location, light, wardrobe and people), progressing: ${motion}`;
      plan.push({ name: `${r.id}_${n + 1}`, shot: r.id, t: +(start + pc * dur).toFixed(2), layout, chars, scene });
    });
  }
  // reuse the 12 existing story stills: the frame of that shot nearest to its pick time
  for (const [id, pt] of Object.entries(picks)) {
    const cand = plan.filter((f) => f.shot === id); if (!cand.length || !reuseFile[id]) continue;
    cand.sort((a, b) => Math.abs(a.t - pt) - Math.abs(b.t - pt))[0].reuse = reuseFile[id];
  }
  fs.writeFileSync(path.join(ROOT, 'project/frames_plan.json'), JSON.stringify(plan, null, 1));
  console.log(`frames_plan.json: ${plan.length} frames, ${plan.filter((f) => f.reuse).length} reused`);
  process.exit(0);
} else if (argv[0] === 'film') {
  const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'project/frames_plan.json'), 'utf8'));
  const FR = path.join(ROOT, 'project/film_frames');
  const FRAMES = path.join(ROOT, '02_previz_threejs/frames');
  const LS = path.join(ROOT, 'project/character_sheets/lifelike');
  fs.mkdirSync(FR, { recursive: true });
  const ROLE = {
    M: (l) => `identity of HIM (${l} look): copy his face, hair, beard stubble, skin, build and the outfit exactly`,
    F: (l) => `identity of HER (${l} look): copy her face, hair, skin, build and the outfit exactly`,
    W: (l) => `identity of HIS WIFE (${l} look): copy her face, hair, build and the outfit exactly`,
    D: () => 'identity of THE DAUGHTER (age 6): copy her face, ponytail, frock exactly',
    S: () => 'identity of THE LITTLE SON (age 3): copy his face, hair, shirt and shorts exactly',
    P: () => 'identity of HER MOTHER (faceless): her saree and build only, her face is NEVER shown',
  };
  const CONSTRAINTS = 'CONSTRAINTS: She (22, unmarried) wears NO ring and no wedding band. He (30) is happily married: plain gold wedding band on his LEFT ring finger and silver watch on his left wrist, EXCEPT in the fantasy scenes (golden tea-row walk, veranda piano) where he wears NO ring. His wife shows her face, warm. Her mother is the only faceless character: her face is NEVER visible (back, cropped, turned away). Children appear only at the family dinner. Any piano is an upright piano with a handwritten song sheet of unreadable pencil scribbles (no guitar, no letter). No readable text anywhere. Keep every face fully in frame and inside the middle 75% of the image height.';
  const only = (val('--only', '') || '').split(',').filter(Boolean);
  for (const f of plan) {
    if (f.reuse) continue;
    if (only.length && !only.includes(f.name)) continue;
    const refs = f.chars.map(([k, l]) => ({ file: path.join(LS, `${k}_${l}_sheet.png`), role: ROLE[k](l) }));
    const lay = path.join(FRAMES, `${f.shot}_${f.layout}.png`);
    refs.push({ file: lay, role: 'LAYOUT ONLY, a 3D previz frame: match its camera angle, framing, who is where and the light direction; completely ignore its CG look, faces, clothes and colours' });
    const n = +f.name.split('_').pop();
    let after;
    if (n > 1) {
      const prev = plan.find((g) => g.name === `${f.shot}_${n - 1}`);
      const pf = prev.reuse ? path.join(ROOT, prev.reuse) : path.join(FR, `${prev.name}.png`);
      if (!prev.reuse) after = prev.name;
      refs.push({ file: pf, role: 'continuity reference: same location, light, wardrobe and people; show the later moment (new pose/expression/camera as described), do not copy the earlier composition exactly', optional: !prev.reuse });
    }
    const prompt = `Photoreal cinematic film still from a Sinhala drama music video, set in Sri Lanka. Anamorphic 2.39:1 widescreen look, 35mm film, shallow depth of field, subtle grain, natural skin with pores, real fabric, authentic Sri Lankan faces. Not CGI, not an illustration. IDENTITY: every person must be exactly the person on their attached character sheet (same face, hair, age, outfit); do not invent other faces or outfits.${f.chars.length ? '' : ' NO people in this image.'}\n${f.scene}\n${CONSTRAINTS}\nNo text, letters, captions, signs or watermark anywhere. Correct anatomy, five fingers per hand.`;
    jobs.push({ name: f.name, outDir: FR, prompt, refs, wide: true, retry: true, after });
  }
} else {
  console.log('usage: node tools/03_codex_images.mjs sheets | lifelike | frames <ids> | story | plan | film'); process.exit(1);
}

function run(job) {
  const out = path.join(job.outDir ?? IMG, `${job.name}.png`);
  if (fs.existsSync(out) && !flag('--force')) { console.log(`skip ${job.name} (exists)`); return Promise.resolve(); }
  for (const r of job.refs) if (!fs.existsSync(r.file)) { console.error(`missing reference ${rel(r.file)} for ${job.name}`); return Promise.resolve(); }
  const roles = job.refs.map((r, i) => `Attached image ${i + 1} (${path.basename(r.file)}): ${r.role}.`).join('\n');
  const msg = `Use your built-in image generation tool to create exactly ONE image${job.wide ? ' in the widest landscape size available (3:2)' : ' (landscape 3:2)'}.
${roles}
${job.wide ? 'Photorealistic cinematic film still, not an illustration. The final video is cropped to a 2.39:1 widescreen band, so keep faces, hands and the key action inside the middle 75% of the image height.\n' : ''}No text, captions, watermarks or logos in the image.
Save the generated image as a PNG at the absolute path ${out} (copy it from wherever the tool stored it). Do not create or edit any other files. Reply with the saved path only.

PROMPT:
${job.prompt}${val('--note') ? '\n\nDIRECTOR NOTE (highest priority): ' + val('--note') : ''}`;
  // the prompt goes in on stdin: -i takes several files and would swallow a trailing prompt argument
  const args = ['exec', '-C', ROOT, '--skip-git-repo-check', '-s', 'workspace-write', ...job.refs.flatMap((r) => ['-i', r.file])];
  const t0 = Date.now();
  return new Promise((res) => {
    const p = spawn(CODEX, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    p.stdin.end(msg);
    let log = '';
    p.stdout.on('data', (d) => (log += d)); p.stderr.on('data', (d) => (log += d));
    p.on('exit', () => {
      const ok = fs.existsSync(out);
      console.log(`${ok ? 'done' : 'FAILED'} ${job.name} in ${((Date.now() - t0) / 1000).toFixed(0)} s${ok ? '' : '\n' + log.slice(-800)}`);
      res();
    });
  });
}

// simple pool; jobs with "after" wait for that job
const N = +val('--jobs', 3);
const done = new Map();
const start = (job) => {
  if (done.has(job.name)) return done.get(job.name);
  const dep = job.after && jobs.some((j) => j.name === job.after) ? start(jobs.find((j) => j.name === job.after) ?? { name: job.after, refs: [], prompt: '' }) : Promise.resolve();
  const p = dep.then(() => slot(() => run(job)));
  done.set(job.name, p);
  return p;
};
let active = 0; const queue = [];
function slot(fn) {
  return new Promise((res) => {
    const go = () => { active++; fn().then(() => { active--; res(); queue.length && queue.shift()(); }); };
    active < N ? go() : queue.push(go);
  });
}
await Promise.all(jobs.map(start));
