// Stage 2 data export: shots.yaml + previz.yaml + style.yaml + SRT -> 02_previz_threejs/public/data.json
// and copies the song to 02_previz_threejs/public/audio.mp3.
// Usage: node tools/02_export_previz.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => path.join(ROOT, ...p);
const PUB = P('02_previz_threejs/public');

const version = yaml.load(fs.readFileSync(path.join(ROOT, 'project/shots.yaml'), 'utf8')).version ?? 2;
const t = (v) => (typeof v === 'number' ? v : String(v).split(':').map(Number).reduce((a, x) => a * 60 + x, 0));
const style = yaml.load(fs.readFileSync(P('project/style.yaml'), 'utf8'));
const shots = yaml.load(fs.readFileSync(P('project/shots.yaml'), 'utf8')).shots;
const previz = yaml.load(fs.readFileSync(P('project/previz.yaml'), 'utf8'));

const srt = fs.readFileSync(P('00_source/lyrics/sinhala-lyrics.srt'), 'utf8').replace(/\r/g, '').trim().split(/\n\s*\n/).map((b) => {
  const L = b.split('\n');
  const m = L[1].match(/(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)/);
  const s = (h, mi, se, ms) => +h * 3600 + +mi * 60 + +se + +ms / 1000;
  const text = L.slice(2).join(' ').trim();
  return { start: s(m[1], m[2], m[3], m[4]), end: s(m[5], m[6], m[7], m[8]), text, en: style.lyrics_en?.[text] ?? '', who: style.lyrics_singer?.[text] ?? null };
});

// outfit per figure: style.yaml characters.<who>.looks[].shots -> glb (fallback: the character's `default` look); previz.yaml fig.model overrides
const outfit = (who, id) => {
  const c = style.characters?.[who]; if (!c) return who;
  const look = c.looks?.find((l) => l.shots?.includes(id)) ?? c.looks?.find((l) => l.name === c.default);
  return look?.glb ?? who;
};
const missing = [];
const out = shots.map((s) => {
  const b = previz[s.id];
  if (!b) missing.push(s.id);
  return {
    id: s.id, scene: s.scene, section: s.section, title: s.title, t0: t(s.start), t1: t(s.end),
    lens: b?.cam?.lens ?? s.lens, aspect: s.aspect ?? '2.39', move: s.move, action: s.action, viral: !!s.viral,
    set: b?.set ?? 'none', variant: b?.variant ?? null, time: b?.time ?? 'night', light: b?.light ?? null, sky: b?.sky ?? null,
    cam: b?.cam ?? { pos: [0, 1.6, 5], look: [0, 1.2, 0] }, frame: b?.frame ?? null, crop: b?.crop ?? null,
    figs: (b?.figs ?? []).map((f) => ({ ...f, model: f.model ?? outfit(f.who, s.id) })), props: b?.props ?? [], fx: b?.fx ?? {},
    // storyboard text for the description panel
    info: Object.fromEntries(['fn', 'frame', 'why', 'location', 'start_frame', 'pressure', 'micro', 'motif', 'light', 'sound', 'end_frame', 'risk'].map((k) => [k, s[k] ?? ''])),
    note: b?.note ?? '',
  };
});
const extra = Object.keys(previz).filter((k) => !shots.find((s) => s.id === k));
if (missing.length) console.warn('no previz blocking for:', missing.join(' '));
if (extra.length) console.warn('previz.yaml has unknown ids:', extra.join(' '));

fs.mkdirSync(PUB, { recursive: true });
fs.writeFileSync(path.join(PUB, 'data.json'), JSON.stringify({
  version, title_si: style.title_si, title_en: style.title_en, duration: style.duration, fps: style.fps,
  characters: style.characters, palette: style.palette, lyrics: srt, shots: out,
}, null, 1));
fs.copyFileSync(P('00_source/audio/forbidden-love.mp3'), path.join(PUB, 'audio.mp3'));
console.log(`exported ${out.length} shots, ${srt.length} lyric lines -> 02_previz_threejs/public/data.json`);
