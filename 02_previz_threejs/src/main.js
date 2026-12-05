// Forbidden Love — three.js previz. Song time drives everything; any frame can be rendered
// deterministically with window.previz.renderAt(t) (used by tools/02_record.mjs).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import GUI from 'lil-gui';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { StickFigure, resolvePose, blendPose } from './figure.js';
import { HumanFigure, preloadHumans } from './human.js';
import { Look, PRESETS } from './look.js';
import { SETS } from './sets/index.js';
import { preloadAssets, puffTexture } from './assets.js';
import { LightRig } from './lights.js';
import { Post } from './post.js';
import { makePiano, makeBench, makeSheet, makePencil, makeRing, makeHandset, makeSpoon, coilCord } from './props.js';
import { handTargets, pianoBase } from './hands.js';

const W = 1920, H = 1080, BAND = 804;           // 2.39:1 band inside a 16:9 frame
const params = new URLSearchParams(location.search);
const RECORD = params.has('record'), CLEAN = params.has('clean');
const DEV = import.meta.env.DEV || params.has('dev'); // the camera/YAML dev panel: dev server, or ?dev=1 on the shared build
const CAPSULES = params.get('capsules') === '1'; // ?capsules=1: the old capsule mannequins instead of the GLB humans
const NOPOST = params.get('nopost') === '1', NOLIGHTS = params.get('nolights') === '1'; // ?nopost=1: plain render; ?nolights=1: look.js preset only
if (RECORD) document.body.classList.add('record');
if (CLEAN) document.body.classList.add('clean');

const data = await (await fetch('data.json')).json(); // relative: the app is also served from a sub-path (/previz/)
const shots = data.shots;
document.getElementById('loading').remove();

// ── renderer ────────────────────────────────────────────────────────────────
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.localClippingEnabled = true; // hand-only crops (HumanFigure.setHandOnly)
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.autoClear = false;
stage.prepend(renderer.domElement);
// the stage is always 1920x1080; in the browser it is scaled to fit above the control bar
const NOTES_W = 360;
let notesOn = !RECORD;
try { notesOn = !RECORD && localStorage.getItem('previz.notes') !== '0'; } catch {}
document.body.classList.toggle('notes', notesOn);
const fit = () => {
  const left = notesOn ? NOTES_W : 0;
  const s = RECORD ? 1 : Math.min((innerWidth - left) / W, (innerHeight - 52) / H);
  stage.style.transform = `scale(${s})`;
  stage.style.left = RECORD ? '0' : `${left + (innerWidth - left - W * s) / 2}px`;
  stage.style.top = RECORD ? '0' : `${(innerHeight - 52 - H * s) / 2}px`;
};
fit(); addEventListener('resize', fit);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / BAND, 0.05, 2000);
await Promise.all([preloadAssets(renderer), CAPSULES ? null : preloadHumans(data.shots.flatMap((sh) => sh.figs.map((f) => f.model ?? f.who)))]); // GLB characters + Poly Haven textures + HDRIs (public/textures, public/hdri) before sets/looks are built
const look = new Look(scene, renderer);
// soft on-camera fill for dark shots (fx.fill = candela); previz readability only
const fillLight = new THREE.PointLight(0xdfe6ff, 0, 12, 2);
scene.add(fillLight);
const rig = new LightRig(scene);   // per-shot key/fill/rim/practicals from previz.yaml `light:` (src/lights.js)
const post = NOPOST ? null : new Post(renderer, scene, camera, W, BAND); // bloom + DOF + grade + grain (src/post.js)
let frameInfo = { u: 0, t: 0, e: 0 };
const DEBUGCAM = params.get('debugcam')?.split(',').map(Number);

// ── sets (built lazily, cached) ─────────────────────────────────────────────
let seed = 42;
const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const sets = {};
function getSet(name) {
  if (name === 'none') return null;
  if (!sets[name]) {
    seed = 1000 + name.length * 97;
    const s = SETS[name]({ THREE, rng, quality: 'high' });
    s.group.name = `set-${name}`;
    s.group.traverse((o) => { if (o.isMesh) { o.receiveShadow = true; if (o.castShadow === undefined || o.castShadow === false) o.castShadow = !o.material?.transparent; } });
    scene.add(s.group);
    sets[name] = s;
  }
  return sets[name];
}

// ── figures + props ─────────────────────────────────────────────────────────
const figs = {};   // who -> the figure used by the current shot (rig / post / eye lines look up by who)
const pool = {};   // model name -> figure (one per outfit; capsules ignore outfits)
const figFor = (who, model) => {
  const key = CAPSULES ? who : (model ?? who);
  if (!pool[key]) { pool[key] = CAPSULES ? new StickFigure(who) : new HumanFigure(who, {}, key); pool[key].root.visible = false; scene.add(pool[key].root); }
  return pool[key];
};
const propMat = {
  notebook: new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.85, emissive: 0x120a05, emissiveIntensity: 0.4 }),
  wood: new THREE.MeshStandardMaterial({ color: 0xb06a30, roughness: 0.55, emissive: 0x3a1c08, emissiveIntensity: 0.35 }),
  glass: new THREE.MeshStandardMaterial({ color: 0xcfe0ea, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.45 }),
  cup: new THREE.MeshStandardMaterial({ color: 0x8c7b64, roughness: 0.55 }),
  door: new THREE.MeshBasicMaterial({ color: 0xffb867 }),
};
let _doorGrad;
function doorGradient() {
  if (_doorGrad) return _doorGrad;
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128;
  const cx = cv.getContext('2d');
  // rich amber: molten orange core, deep burnt-amber edges, brighter low (floor bounce) and darker at the lintel
  const gr = cx.createRadialGradient(32, 78, 3, 32, 70, 84);
  gr.addColorStop(0, '#ffa648'); gr.addColorStop(0.35, '#f07d22'); gr.addColorStop(0.7, '#b84a12'); gr.addColorStop(1, '#6a2208');
  cx.fillStyle = gr; cx.fillRect(0, 0, 64, 128);
  const vg = cx.createLinearGradient(0, 0, 0, 128);
  vg.addColorStop(0, 'rgba(60,14,0,0.55)'); vg.addColorStop(0.45, 'rgba(60,14,0,0)'); vg.addColorStop(1, 'rgba(255,170,70,0.25)');
  cx.fillStyle = vg; cx.fillRect(0, 0, 64, 128);
  _doorGrad = new THREE.CanvasTexture(cv); _doorGrad.colorSpace = THREE.SRGBColorSpace;
  return _doorGrad;
}
function makeProp(type) {
  if (type === 'notebook') { const m = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.15, 0.02), propMat.notebook); m.castShadow = true; return m; }
  if (type === 'guitar') { // origin at the neck grip, body hanging down -Y, face toward +Z
    const g = new THREE.Group();
    const dark = new THREE.MeshStandardMaterial({ color: 0x1c110b, roughness: 0.6 });
    const fretM = new THREE.MeshStandardMaterial({ color: 0xcfc8b8, roughness: 0.3, metalness: 0.8, emissive: 0x5a5448, emissiveIntensity: 0.5 });
    const part = (geo, x, y, z, mat = propMat.wood) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    for (const [r, y] of [[0.14, -0.62], [0.11, -0.4]]) { const c = part(new THREE.CylinderGeometry(r, r, 0.09, 28), 0, y, 0); c.rotation.x = Math.PI / 2; }
    const sh = part(new THREE.CylinderGeometry(0.07, 0.07, 0.092, 20), 0.0, -0.51, 0); sh.rotation.x = Math.PI / 2; sh.scale.set(1.5, 1, 1); // waist fill between the bouts
    part(new THREE.BoxGeometry(0.04, 0.55, 0.03), 0, -0.02, 0.03);                       // neck
    part(new THREE.BoxGeometry(0.044, 0.5, 0.011), 0, 0.0, 0.0505, dark);                // fretboard
    for (let i = 0; i < 15; i++) part(new THREE.BoxGeometry(0.046, 0.0035, 0.003), 0, 0.23 - i * (0.5 / 15) * (1 - i * 0.012), 0.057, fretM); // frets
    part(new THREE.BoxGeometry(0.062, 0.12, 0.028), 0, 0.33, 0.03, dark);                // headstock
    for (let i = 0; i < 6; i++) { const pg = part(new THREE.CylinderGeometry(0.008, 0.008, 0.022, 8), (i < 3 ? -1 : 1) * 0.036, 0.3 + (i % 3) * 0.035, 0.03, fretM); pg.rotation.z = Math.PI / 2; }
    const hole = part(new THREE.CylinderGeometry(0.045, 0.045, 0.002, 24), 0, -0.4, 0.0455, dark); hole.rotation.x = Math.PI / 2; // sound hole
    part(new THREE.BoxGeometry(0.09, 0.02, 0.012), 0, -0.64, 0.05, dark);                // bridge
    const strMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.35, metalness: 0.8, emissive: 0x6a6458, emissiveIntensity: 0.5 });
    for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.0025, 0.97, 0.0025), strMat); st.position.set((i - 2.5) * 0.0075, -0.17, 0.0585); g.add(st); } // six strings, nut to bridge
    return g;
  }
  if (type === 'piano') return makePiano();
  if (type === 'piano_bench') return makeBench();
  if (type === 'song_sheet') return makeSheet();
  if (type === 'pencil') return makePencil();
  if (type === 'ring') return makeRing();
  if (type === 'handset') return makeHandset();
  if (type === 'spoon') return makeSpoon();
  if (type === 'door') { // a lit doorway seen from far away (her house on the beach)
    const g = new THREE.Group();
    const frameM = new THREE.Mesh(new THREE.BoxGeometry(5, 3.4, 0.3), new THREE.MeshStandardMaterial({ color: 0x2a2622, roughness: 1 }));
    frameM.position.y = 1.7; g.add(frameM);
    const litM = new THREE.MeshBasicMaterial({ color: 0xffffff, map: doorGradient() }); // warm core fading to deeper amber at the edges: not a flat card
    const lit = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), litM); lit.position.set(0, 1.05, 0.16); g.add(lit);
    const pl = new THREE.PointLight(0xffb867, 8, 10, 2); pl.position.set(0, 1.2, 1.2); g.add(pl);
    // soft warm halo spilling past the frame around her silhouette (additive, depth-tested so she stays in front of it)
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTexture(), color: 0xff8a3a, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.set(2.6, 3.4, 1); halo.position.set(0, 1.15, 0.2); g.add(halo);
    g.userData.setOpen = (o) => { // 1 = open, 0 = shut: the lit gap narrows from one side
      lit.scale.x = Math.max(0.001, o); lit.position.x = -0.5 * (1 - o); lit.visible = o > 0.005; pl.intensity = 8 * o;
      halo.material.opacity = 0.34 * o; halo.scale.x = 0.4 + 2.2 * o; halo.position.x = -0.5 * (1 - o); halo.visible = o > 0.005;
    };
    return g;
  }
  if (type === 'glow') { // a distant practical light (his oil-lamp window seen from the beach)
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffb04a, fog: false })));
    const pl = new THREE.PointLight(0xffa040, 30, 12, 2); g.add(pl);
    const core = g.children[0];
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTexture(), color: 0xff9a3a, fog: false, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.set(0, 0, 1); g.add(halo);
    // prop options: open = key timeline 0..1 (fade), light = point-light intensity (0 = none, so it can sit far away without spilling), halo = halo size
    g.userData.setOpen = (o, pr = {}) => {
      pl.intensity = (pr.light ?? 30) * o; pl.visible = pl.intensity > 0.001;
      core.visible = halo.visible = o > 0.005; core.scale.setScalar(Math.max(0.01, o));
      halo.material.opacity = (pr.haloOpacity ?? 0.7) * o; halo.scale.set((pr.halo ?? 0) * (0.5 + 0.5 * o), (pr.halo ?? 0) * (0.5 + 0.5 * o), 1);
    };
    return g;
  }
  if (type === 'glass') { const g = new THREE.CylinderGeometry(0.035, 0.03, 0.12, 14, 1, true); return new THREE.Mesh(g, propMat.glass); }
  return new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.07, 14), propMat.cup);
}
const FLAT_PROPS = new Set(['piano', 'piano_bench', 'song_sheet', 'handset', 'pencil', 'ring', 'spoon']); // upright props: default rot [0,0,0]
const propPool = [];
function prop(i, type) {
  if (!propPool[i] || propPool[i].userData.type !== type) {
    if (propPool[i]) propPool[i].removeFromParent();
    propPool[i] = makeProp(type); propPool[i].userData.type = type;
  }
  return propPool[i];
}

// ── helpers ─────────────────────────────────────────────────────────────────
const V = (a) => new THREE.Vector3(...a);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * (3 - 2 * x);
const ease = (u, kind) => (kind === 'linear' ? u : kind === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u));
const lerpA = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
function keyed(list, u, fallback) {
  // [[u, value], ...] -> [valueA, valueB, w]
  if (!list || !list.length) return [fallback, fallback, 0];
  if (u <= list[0][0]) return [list[0][1], list[0][1], 0];
  for (let i = 0; i < list.length - 1; i++) {
    const [ua, a] = list[i], [ub, b] = list[i + 1];
    if (u < ub) return [a, b, smooth(clamp01((u - ua) / Math.max(1e-6, ub - ua)))];
  }
  const last = list.at(-1)[1];
  return [last, last, 0];
}
// a number, or keyframes [[u, number], ...]
const kv = (v, u, d = 0) => { if (v == null) return d; if (!Array.isArray(v)) return v; const [a, b, w] = keyed(v, u, d); return a + (b - a) * w; };
// keyframed path [[u, [x,y,z]], ...] -> position + distance walked so far (drives the walk cycle)
function pathAt(path, u) {
  const [a, b, w] = keyed(path, u, path[0][1]);
  const pos = lerpA(a, b, w);
  let dist = 0;
  for (let i = 0; i < path.length - 1 && path[i][0] < u; i++) {
    const [ua, pa] = path[i], [ub, pb] = path[i + 1];
    const f = u >= ub ? 1 : smooth(clamp01((u - ua) / Math.max(1e-6, ub - ua)));
    dist += Math.hypot(pb[0] - pa[0], pb[2] - pa[2]) * f;
  }
  let moving = false;
  for (let i = 0; i < path.length - 1; i++) if (u > path[i][0] && u < path[i + 1][0] && Math.hypot(path[i + 1][1][0] - path[i][1][0], path[i + 1][1][2] - path[i][1][2]) > 0.05) moving = true;
  return { pos, dist, moving };
}
// vertical sensor: 2x anamorphic on Super 35 (18.6 mm) for 2.39:1, spherical Super 35 (14 mm) for 16:9
const lensFov = (mm, aspect) => (2 * Math.atan((aspect > 2 ? 18.6 : 14) / 2 / mm) * 180) / Math.PI;
const shotAt = (t) => shots.find((s) => t >= s.t0 && t < s.t1) ?? shots.at(-1);
const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

// ── per-frame evaluation ────────────────────────────────────────────────────
let lastShot = null, lastSet = null;
const free = { on: false };
const hud = document.getElementById('hud'), lyricEl = document.getElementById('lyric');
const whiteEl = document.getElementById('white'), titleEl = document.getElementById('titlecard');
titleEl.innerHTML = `${data.title_si}<small>${data.title_en}</small>`;

function camAt(s, u) {
  const c = s.cam, e = ease(u, c.ease);
  if (c.orbit) {
    const o = c.orbit, a = ((o.from + (o.to - o.from) * e) * Math.PI) / 180;
    const ctr = V(o.center), r = o.radius + ((o.radiusTo ?? o.radius) - o.radius) * e;
    return { pos: new THREE.Vector3(ctr.x + r * Math.sin(a), ctr.y + o.height, ctr.z + r * Math.cos(a)), look: new THREE.Vector3(ctr.x, ctr.y + (o.lookY ?? 1.2), ctr.z) };
  }
  if (c.keys?.length) { // keyframed camera: [[u, pos, look], ...], eased between keys
    const k = c.keys;
    let i = 0;
    while (i < k.length - 2 && u >= k[i + 1][0]) i++;
    const [ua, pa, la] = k[i], [ub, pb, lb] = k[Math.min(i + 1, k.length - 1)];
    const w = u <= ua ? 0 : u >= ub ? 1 : smooth((u - ua) / Math.max(1e-6, ub - ua));
    return { pos: V(lerpA(pa, pb, w)), look: V(lerpA(la, lb, w)) };
  }
  const pos = V(lerpA(c.pos, c.to ?? c.pos, e));
  const lk = V(lerpA(c.look, c.lookTo ?? c.look, e));
  return { pos, look: lk };
}

// per-shot `frame: { who, size, eyes, fill }`: the camera aims so that figure's eyes sit at `eyes` (fraction from the top of the picture), and with
// `fill` (head height as a fraction of the picture) it also dollies along the line to the eyes. size picks the defaults: ecu / cu / mcu.
const FRAME_BY_SIZE = { ecu: { eyes: 0.42, fill: 0.85 }, cu: { eyes: 0.38, fill: 0.6 }, mcu: { eyes: 0.33, fill: 0.42 } };
const _v = new THREE.Vector3(), _l = new THREE.Vector3(), _n = new THREE.Vector3();
function aimFrame(fr, pos, lk, u) {
  const fig = figs[fr.who];
  if (!fig?.headBox || !fig.root.visible) return { pos, look: lk }; // capsule fallback: keep the authored camera
  const d = FRAME_BY_SIZE[fr.size] ?? FRAME_BY_SIZE.cu;
  const eye = fig.eyePoint(new THREE.Vector3());
  const goal = 1 - 2 * kv(fr.eyes, u, d.eyes); // ndc y of the eyes
  const fill = fr.fill === 'auto' ? d.fill : kv(fr.fill, u, 0);
  const p = pos.clone();
  const point = (q) => { camera.position.copy(p); camera.lookAt(lk); camera.updateMatrixWorld(true); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); return _n.copy(q).project(camera); };
  if (fill) {
    const [crown, chin] = fig.headBox();
    for (let i = 0; i < 3; i++) {
      const h = Math.abs(point(crown).y - point(chin).y) / 2;
      if (h < 1e-4) break;
      _l.copy(p).sub(eye).multiplyScalar(Math.min(2.5, Math.max(0.4, h / fill)));
      p.copy(eye).add(_l);
    }
  }
  const ndcY = (dy) => {
    camera.position.copy(p); _l.copy(lk); _l.y += dy; camera.lookAt(_l);
    camera.updateMatrixWorld(true); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    return _v.copy(eye).project(camera).y;
  };
  const R = Math.max(1, p.distanceTo(lk)) * 1.2;
  let lo = -R, hi = R; // a higher look target moves the eyes down the picture
  for (let i = 0; i < 28; i++) { const mid = (lo + hi) / 2; if (ndcY(mid) > goal) lo = mid; else hi = mid; }
  return { pos: p, look: lk.clone().setY(lk.y + (lo + hi) / 2) };
}

// projected head boxes (top of head .. chin) in normalized picture coords (0,0 = top-left of the letterboxed picture), for the recorder's crop check
function headBoxes(s) {
  camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  const heads = [];
  for (const [who, fig] of Object.entries(figs)) {
    if (!fig.root.visible || !fig.headBox) continue;
    const pts = fig.headBox();
    if (!pts) continue;
    let front = true, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      const c = _v.copy(p).applyMatrix4(camera.matrixWorldInverse);
      if (c.z > -0.05) front = false;
      c.copy(p).project(camera);
      x0 = Math.min(x0, (c.x + 1) / 2); x1 = Math.max(x1, (c.x + 1) / 2);
      y0 = Math.min(y0, (1 - c.y) / 2); y1 = Math.max(y1, (1 - c.y) / 2);
    }
    heads.push({ who, front, top: pts.length ? (1 - _l.copy(pts[0]).project(camera).y) / 2 : 0, bottom: (1 - _l.copy(pts[1]).project(camera).y) / 2, left: x0, right: x1, y0, y1 });
  }
  return { id: s.id, heads };
}

function evaluate(t) {
  const s = shotAt(t);
  const u = clamp01((t - s.t0) / (s.t1 - s.t0));
  const fantasy = s.aspect === '16:9';

  // set
  if (s.set !== lastSet) {
    for (const [n, st] of Object.entries(sets)) st.group.visible = n === s.set;
    lastSet = s.set;
  }
  const set = getSet(s.set);
  if (set) { set.group.visible = true; set.options?.setVariant?.(s.variant ?? 'her'); set.options?.setFinal?.(!!s.fx.final, u); set.update?.(t); }
  const opt = set?.options ?? {};
  opt.setDeskNotebook?.(!s.props.some((p) => p.type === 'notebook' && !p.attach));
  opt.setGlassRain?.(kv(s.fx.glassRain, u, 1));
  opt.setPower?.(s.fx.power !== false);
  opt.setPalms?.(!s.fx.noPalms);
  opt.setShutters?.(kv(s.fx.shutters, u, 1));
  opt.setWind?.(!!s.fx.wind);
  opt.setLamp?.(s.fx.lamp ?? 1);
  opt.setDraft?.(kv(s.fx.draft, u, 0));
  if (set?.options?.setFootprints) {
    const fp = s.fx.footprints;
    set.options.setFootprints(!!fp || (s.id >= '11A' && s.id < '11D'), fp ? smooth(clamp01((u - fp[0]) / (fp[1] - fp[0]))) : 0);
  }

  // props that stand free (piano, bench, sheet on its stand...) are placed before the figures: the hand IK aims at them
  const attachedNow = (pr) => pr.attach && !(pr.release != null && u >= pr.release) && !(pr.grab != null && u < pr.grab);
  const placeFree = (pr, i) => {
    const m = prop(i, pr.type);
    m.visible = true;
    if (pr.on === 'piano') { // sheet lying on the piano's stand or on the keys
      const pi = s.props.findIndex((q) => q.type === 'piano');
      const pm = pi >= 0 ? prop(pi, 'piano') : null;
      const mount = pm?.userData.mounts?.[pr.mount ?? 'stand'];
      if (mount) {
        if (m.parent !== mount) mount.add(m);
        const ky = (pr.mount ?? 'stand') === 'stand' ? 0.138 : 0;
        const [m0, m1] = pr.move ?? [0, 1], w = pr.to ? clamp01((u - m0) / Math.max(1e-6, m1 - m0)) : 0;
        const at = pr.at ?? [0, 0, 0];
        m.position.set(at[0] + ((pr.to?.[0] ?? at[0]) - at[0]) * w, ky + at[1] + ((pr.to?.[1] ?? at[1]) - at[1]) * w, at[2] + ((pr.to?.[2] ?? at[2]) - at[2]) * w);
        m.rotation.set(0, 0, (pr.rot?.[2] ?? 0) * Math.PI / 180); m.scale.setScalar(pr.scale ?? 1);
        return;
      }
    }
    if (m.parent !== scene) scene.add(m);
    const [m0, m1] = pr.move ?? [0, 1];
    const w = pr.to ? clamp01((u - m0) / Math.max(1e-6, m1 - m0)) : 0;
    m.position.set(...(pr.path ? pathAt(pr.path, u).pos : lerpA(pr.at, pr.to ?? pr.at, w)));
    const r = (pr.rot ?? (FLAT_PROPS.has(pr.type) ? [0, 0, 0] : [-90, 0, 0])).map((d) => (d * Math.PI) / 180);
    m.rotation.set(r[0] + (pr.spin ?? 0) * w * Math.PI * 2, r[1] + (pr.spin ?? 0) * w * 1.3, r[2]);
    m.scale.setScalar(pr.scale ?? 1);
  };
  let pianoObj = null, sheetObj = null;
  s.props.forEach((pr, i) => {
    if (!attachedNow(pr)) placeFree(pr, i);
    if (pr.type === 'piano') { pianoObj = prop(i, 'piano'); pianoObj.userData.setLid?.(kv(pr.lid, u, 0)); pianoObj.userData.update?.(t); pianoObj.updateMatrixWorld(true); }
    if (pr.type === 'song_sheet' && !sheetObj) { sheetObj = prop(i, 'song_sheet'); sheetObj.userData.flutter = kv(pr.flutter, u, 0); sheetObj.userData.update?.(t); }
  });
  if (pianoObj) pianoObj.updateMatrixWorld(true);
  if (sheetObj) sheetObj.updateMatrixWorld(true);

  // figures
  const used = new Set();
  const camNow = camAt(s, u).pos; // eye lines may target the camera ("cam")
  const looks = [];
  const placed = [];
  for (const f of s.figs) {
    if (!['M', 'F', 'P', 'W', 'D', 'S'].includes(f.who)) continue;
    const fig = figs[f.who] = figFor(f.who, f.model);
    used.add(fig);
    const [m0, m1] = f.move ?? [0, 1];
    const mw = f.to ? clamp01((u - m0) / Math.max(1e-6, m1 - m0)) : 0;
    const pa_ = f.path ? pathAt(f.path, u) : null;
    const p = pa_ ? pa_.pos : lerpA(f.at, f.to ?? f.at, mw);
    fig.root.position.set(...p);
    fig.root.scale.setScalar(f.scale ?? 1); // >1 only to keep tiny far figures visible in previz
    const [ya, yb, yw] = keyed(f.yaws, u, f.yaw ?? 0);
    fig.root.rotation.y = ((ya + (yb - ya) * yw) * Math.PI) / 180;
    const [pa, pb, pw] = keyed(f.poses, u, f.pose ?? 'stand');
    const pose = blendPose(resolvePose(pa), resolvePose(pb), pw);
    const moving = pa_ ? pa_.moving : f.to && u > m0 && u < m1;
    const dist = pa_ ? pa_.dist : f.to ? Math.hypot(f.to[0] - f.at[0], f.to[2] - f.at[2]) * mw : 0;
    if (fig.setFace) { // GLB humans only: expression, eye line, faceless option
      const [fa, fb, fw] = keyed(f.face, u, 'neutral');
      fig.look = null;
      fig.setFaceless(!!f.faceless); fig.setHandOnly(f.handOnly ?? null); fig.setTone(f.tone ?? 1);
      fig.holdGuitar = s.props.find((pr) => pr.type === 'guitar' && pr.attach?.startsWith(f.who + '.'))?.scale ?? s.props.some((pr) => pr.type === 'guitar' && pr.attach?.startsWith(f.who + '.'));
      fig.setFace(fa, fb, fw, t);
      if (f.lookAt != null) looks.push([fig, f.lookAt]);
    }
    fig.ik = null; fig.fingerAdj = null;
    const wph = moving ? (dist / 0.72) * Math.PI : null;
    fig.apply(pose, wph, moving ? 1 : 0);
    fig.root.visible = true;
    placed.push({ fig, f, A: resolvePose(pa), B: resolvePose(pb), w: pw });
  }
  // eye lines after every figure is posed: "F" | "M" | [x,y,z] | "cam", or keyframes [[u, target], ...]
  const lookPt = (spec) => (spec === 'cam' ? camNow.clone() : typeof spec === 'string' ? (figs[spec]?.eyePoint?.() ?? V([0, 1.5, 0])) : V(spec));
  const lookKeyed = (l) => Array.isArray(l) && Array.isArray(l[0]);
  const aims = looks.map(([fig, l]) => {
    if (!lookKeyed(l)) return [fig, lookPt(l)];
    const [a, b, w] = keyed(l, u, l[0][1]);
    return [fig, lookPt(a).lerp(lookPt(b), w)];
  });
  for (const [fig, pt] of aims) fig.setLook(pt, 1);
  // hand IK (piano keys, sheet, phone, hand-in-hand, child): after every figure has its FK pose so they can aim at each other
  const pressMap = {};
  let dialRot = 0;
  for (const p of placed) {
    if (!p.fig.setIK || !(p.A._ikL || p.A._ikR || p.B._ikL || p.B._ikR)) continue;
    const link = (q) => q._ikL === 'link' || q._ikR === 'link';
    const other = placed.find((o) => o !== p && (o.A._ikL === 'link' || o.A._ikR === 'link' || o.B._ikL === 'link' || o.B._ikR === 'link')) ?? placed.find((o) => o !== p);
    const c = { fig: p.fig, byWho: figs, t, u, piano: pianoObj, sheet: sheetObj, set, partner: other?.fig, partnerSide: other && (other.A._ikL === 'link' || other.B._ikL === 'link') ? 'l' : 'r' };
    void link;
    if (pianoObj) c.pbase = pianoBase(pianoObj, p.fig);
    const res = handTargets(c, p.A, p.B, p.w);
    if (!res) continue;
    for (const [k, v] of Object.entries(res.press ?? {})) pressMap[k] = Math.max(pressMap[k] ?? 0, v);
    if (res.dial != null) dialRot = res.dial;
    p.fig.setFingers(res.fingers);
    p.fig.setIK(res.ik);
  }
  pianoObj?.userData.press?.(pressMap);
  opt.setDial?.(dialRot);
  for (const fig of Object.values(pool)) if (!used.has(fig)) fig.root.visible = false;

  // props
  s.props.forEach((pr, i) => {
    const m = prop(i, pr.type);
    m.visible = true;
    if (!attachedNow(pr)) { m.userData.setOpen?.(kv(pr.open, u, 1), pr); return; } // placed above, before the figures
    if (pr.attach) { // release: u = let go of it at that point and leave it at `at`; grab: u = picked up at that point
      const [who, part] = pr.attach.split('.');
      const host = figs[who]?.[part];
      const human = figs[who]?.attach?.(part, m, pr.type, pr.scale ?? 1); // GLB human: mounted on the hand / torso
      if (!human && host && m.parent !== host) host.add(m);
      if (human) { /* mounted by HumanFigure */ }
      else if (pr.type === 'guitar') { m.position.set(0.02, 0.06, 0.1); m.rotation.set(0.15, 0, 0.1); m.scale.setScalar((pr.scale ?? 1) / 0.68); } // hand is scaled 0.68
      else { m.position.set(0, -0.09, 0.03); m.rotation.set(0.2, 0, 0); m.scale.setScalar(pr.scale ?? 1); }
    }
    m.userData.setOpen?.(kv(pr.open, u, 1), pr);
  });
  // telephone cord: from the base to wherever the handset is (coiled, with a sag)
  if (opt.setCordEnd) {
    const hi = s.props.findIndex((q) => q.type === 'handset');
    const hs = hi >= 0 ? prop(hi, 'handset') : null;
    if (hs) { hs.updateMatrixWorld(true); opt.setCordEnd(hs.localToWorld(hs.userData.cordEnd.clone())); } else opt.setCordEnd(null);
  }
  for (let i = s.props.length; i < propPool.length; i++) if (propPool[i]) propPool[i].visible = false;

  // lighting (re-framed per shot)
  if (s !== lastShot) {
    const focus = s.figs[0] ? V(s.figs[0].at) : V(s.cam.look ?? s.cam.orbit?.center ?? [0, 0, 0]);
    {
      const ov = s.set === 'coast' && (s.cam.pos?.[1] ?? 0) > 15 ? { shadowSpan: 60 } : {};
      if (s.sky) { const { sun, zen, hor, gnd, ...env } = s.sky; if (sun) ov.sunDir = sun; if (zen || hor) ov.sky = [zen ?? '#3a3868', hor ?? '#d89a8a', gnd ?? '#1a1620']; ov.env = env; }  // per-shot sky: { sun: [x,y,z], elev, gain, ray, turb, mie, envI ... }
      look.set(s.time, focus, ov);
    }
    if (!NOLIGHTS) rig.setShot(s.light, look, renderer);
    lastShot = s;
    if (!RECORD) renderNotes(s);
    hud.innerHTML = `<b>${s.id}</b><span>${s.title}</span><span style="opacity:.6">${s.section}</span><span class="tc">${fmt(s.t0)}–${fmt(s.t1)}</span>`;
  }

  // camera
  const aspect = fantasy ? W / H : W / BAND;
  camera.aspect = aspect;
  camera.fov = lensFov(s.lens || 35, aspect);
  camera.updateProjectionMatrix();
  if (!free.on) {
    const { pos, look: lk0 } = camAt(s, u);
    const sh = s.cam.shake ?? 0;
    if (sh) {
      pos.x += sh * (Math.sin(t * 1.7) + 0.5 * Math.sin(t * 3.1 + 1));
      pos.y += sh * (Math.sin(t * 2.3 + 2) + 0.5 * Math.sin(t * 4.3));
    }
    const fr = s.frame ? aimFrame(s.frame, pos, lk0, u) : { pos, look: lk0 };
    camera.position.copy(fr.pos); camera.lookAt(fr.look);
  }
  if (DEBUGCAM) { camera.position.set(DEBUGCAM[0], DEBUGCAM[1], DEBUGCAM[2]); camera.lookAt(DEBUGCAM[3], DEBUGCAM[4], DEBUGCAM[5]); }
  if (!NOLIGHTS) rig.update(t, u, camera, figs);
  frameInfo = { u, t, e: ease(u, s.cam.ease) };
  fillLight.intensity = kv(s.fx.fill, u, 0);
  fillLight.position.copy(camera.position).add(new THREE.Vector3(0.3, 0.4, 0).applyQuaternion(camera.quaternion));
  camera.updateMatrixWorld(true);
  window.__frameInfo = headBoxes(s);

  // fx + overlays
  look.update(t, camera, kv(s.fx.rain, u, 0));
  const blur = s.fx.blur ? s.fx.blur[0] + (s.fx.blur[1] - s.fx.blur[0]) * smooth(u) : 0;
  renderer.domElement.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
  const wOut = s.fx.whiteout ? smooth(clamp01((u - s.fx.whiteout[0]) / (s.fx.whiteout[1] - s.fx.whiteout[0]))) : 0;
  const wIn = s.fx.whitein ? 1 - smooth(clamp01((u - s.fx.whitein[0]) / (s.fx.whitein[1] - s.fx.whitein[0]))) : 0;
  whiteEl.style.opacity = Math.max(wOut, wIn).toFixed(3);
  titleEl.style.display = s.fx.title ? 'flex' : 'none';
  titleEl.style.opacity = s.fx.title ? Math.min(1, u * 3, (1 - u) * 4).toFixed(3) : '0';
  const L = data.lyrics.find((l) => t >= l.start && t < l.end);
  const col = L?.who ? data.characters[L.who]?.card_color : null;
  const key = L ? L.text : '';
  if (lyricEl.dataset.k !== key) {
    lyricEl.dataset.k = key;
    lyricEl.innerHTML = L ? `<div class="si">${col ? `<span class="who" style="background:${col}">${L.who}</span>` : ''}${L.text}</div><div class="en">${L.en}</div>` : '';
  }
  lyricEl.style.bottom = fantasy ? '40px' : '24px';
  return s;
}

function draw(s) {
  const fantasy = s.aspect === '16:9';
  renderer.setScissorTest(false);
  renderer.setClearColor(0x000000, 1);
  renderer.setViewport(0, 0, W, H); renderer.clear();
  if (s.time === 'black') return;
  const y = fantasy ? 0 : (H - BAND) / 2, h = fantasy ? H : BAND;
  renderer.setViewport(0, y, W, h); renderer.setScissor(0, y, W, h); renderer.setScissorTest(true);
  if (post) post.render({ shot: s, ...frameInfo, figs, w: W, h });
  else renderer.render(scene, camera);
}

// ── shot description panel (browser only) ─────────────────────────────────
const notesEl = document.getElementById('notes');
const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function renderNotes(s) {
  const i = s.info ?? {}, pal = data.palette?.[s.section];
  const lines = data.lyrics.filter((l) => l.end > s.t0 + 0.05 && l.start < s.t1 - 0.05);
  const nx = shots[shots.indexOf(s) + 1];
  const row = (h, v, cls = '') => (v && v !== '-' ? `<h4>${h}</h4><p class="${cls}">${esc(v)}</p>` : '');
  notesEl.innerHTML = `
    <div class="id">${esc(s.id)}</div>
    <div class="title">${esc(s.title)}</div>
    <div class="meta">${fmt(s.t0)}–${fmt(s.t1)} · ${(s.t1 - s.t0).toFixed(1)} s · scene ${s.scene} · ${esc(s.section)}</div>
    <div class="chips">${[i.frame, s.lens && s.lens + ' mm', s.aspect, i.fn, i.location].filter(Boolean).map((c) => `<span class="chip">${esc(c)}</span>`).join('')}${s.viral ? '<span class="chip v">9:16 promo</span>' : ''}</div>
    ${row('Start frame', i.start_frame)}${row('Action', s.action, 'action')}
    ${row('Camera', s.move)}${row('Why this move', i.why)}
    ${row('Micro-action', i.micro)}${row('Pressure', i.pressure)}${row('Motif', i.motif)}
    <h4>Light</h4><p>${pal ? pal.tones.map((c) => `<span class="sw" style="background:${c}"></span>`).join('') : ''}${esc(i.light)}${pal ? `<br><span style="color:#7d7a74">grade: ${esc(pal.grade)}</span>` : ''}</p>
    ${row('Sound', i.sound)}${row('End frame', i.end_frame)}${row('Risk', i.risk)}
    ${lines.length ? `<h4>Lyrics</h4>${lines.map((l) => `<div class="lyr"><div class="si">${l.who ? `<span class="who" style="background:${data.characters[l.who]?.card_color}">${l.who}</span>` : ''}${esc(l.text)}</div><div class="en">${esc(l.en)}</div></div>`).join('')}` : ''}
    ${s.note ? `<div class="note">previz: ${esc(s.note)}</div>` : ''}
    ${nx ? `<div class="next">next → <b>${esc(nx.id)}</b> ${esc(nx.title)}</div>` : ''}`;
  notesEl.scrollTop = 0;
}
const setNotes = (v) => {
  notesOn = v; document.body.classList.toggle('notes', v); fit();
  try { localStorage.setItem('previz.notes', v ? '1' : '0'); } catch {}
};
document.getElementById('notesBtn').onclick = () => setNotes(!notesOn);

// ── playback + UI ───────────────────────────────────────────────────────────
const audio = document.getElementById('audio');
let tNow = 0;
const scrub = document.getElementById('scrub'), head = scrub.querySelector('u'), timeEl = document.getElementById('time');
for (const s of shots) { const i = document.createElement('i'); i.style.left = `${(s.t0 / data.duration) * 100}%`; scrub.appendChild(i); }
const seek = (t) => { tNow = Math.max(0, Math.min(data.duration - 0.01, t)); audio.currentTime = tNow; };
scrub.addEventListener('pointerdown', (e) => { const r = scrub.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * data.duration); });
const playBtn = document.getElementById('play');
const toggle = () => (audio.paused ? audio.play() : audio.pause());
playBtn.onclick = toggle;
audio.onplay = () => (playBtn.textContent = '❚❚ Pause');
audio.onpause = () => (playBtn.textContent = '▶ Play');
const jump = (d) => { const i = shots.indexOf(shotAt(tNow)); const n = shots[Math.max(0, Math.min(shots.length - 1, i + d))]; seek(n.t0 + 0.001); };
document.getElementById('prev').onclick = () => jump(-1);
document.getElementById('next').onclick = () => jump(1);
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'Space') { e.preventDefault(); toggle(); }
  if (e.code === 'ArrowRight') jump(1);
  if (e.code === 'ArrowLeft') jump(-1);
  if (e.key === '.') seek(tNow + 1 / 24);
  if (e.key === ',') seek(tNow - 1 / 24);
  if (e.key === 'i' || e.key === 'I') setNotes(!notesOn);
});

// ── dev panel: refine cameras and copy the YAML back into project/previz.yaml ─
const controls = new OrbitControls(camera, renderer.domElement);
controls.enabled = false;
if (!RECORD && DEV) {
  const gui = new GUI({ title: 'Previz' });
  const st = { shot: shots[0].id, free: false, speed: 1, copied: '' };
  gui.add(st, 'shot', shots.map((s) => s.id)).name('jump to shot').onChange((id) => seek(shots.find((s) => s.id === id).t0 + 0.001));
  gui.add(st, 'speed', [0.25, 0.5, 1]).name('playback speed').onChange((v) => (audio.playbackRate = v));
  gui.add(st, 'free').name('free camera (orbit)').onChange((v) => {
    free.on = v; controls.enabled = v;
    if (v) { const s = shotAt(tNow); const c = camAt(s, clamp01((tNow - s.t0) / (s.t1 - s.t0))); controls.target.copy(c.look); controls.update(); }
  });
  const r3 = (v) => [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2)];
  gui.add({ f() { const s = shotAt(tNow); delete s.cam.orbit; s.cam.pos = r3(camera.position); s.cam.look = r3(controls.target); } }, 'f').name('set START from view');
  gui.add({ f() { const s = shotAt(tNow); delete s.cam.orbit; s.cam.pos ??= r3(camera.position); s.cam.to = r3(camera.position); s.cam.lookTo = r3(controls.target); } }, 'f').name('set END from view');
  gui.add({ f() { const s = shotAt(tNow); s.cam.lens = s.lens; const txt = `${s.id}:\n  set: ${s.set}\n  time: ${s.time}\n  cam: ${JSON.stringify(s.cam)}\n` + (s.figs.length ? `  figs: ${JSON.stringify(s.figs)}\n` : '') + (s.props.length ? `  props: ${JSON.stringify(s.props)}\n` : '') + (Object.keys(s.fx).length ? `  fx: ${JSON.stringify(s.fx)}\n` : ''); navigator.clipboard.writeText(txt); console.log(txt); } }, 'f').name('copy shot YAML');
  const info = gui.addFolder('lens (mm)');
  const lensSt = { mm: 35 };
  info.add(lensSt, 'mm', 18, 135, 1).name('override lens').onChange((v) => { shotAt(tNow).lens = v; });
}

function frame() {
  if (!audio.paused) tNow = audio.currentTime;
  const s = evaluate(tNow);
  if (free.on) controls.update();
  draw(s);
  head.style.left = `${(tNow / data.duration) * 100}%`;
  timeEl.textContent = `${fmt(tNow)} · ${s.id}`;
  if (!RECORD) requestAnimationFrame(frame);
}

// ── API for the recorder ────────────────────────────────────────────────────
window.previz = {
  data, scene, look, camera, renderer, figs, evaluate, // handles for debugging / tooling
  shots: shots.map((s) => ({ id: s.id, t0: s.t0, t1: s.t1 })),
  async renderAt(t) {
    tNow = t;
    const s = evaluate(t);
    draw(s);
    renderer.getContext().finish?.();
    await new Promise((r) => requestAnimationFrame(() => r()));
    return s.id;
  },
  // Stage 2b: the evaluated scene at time t as a binary glTF (base64) + what Blender needs to relight it.
  // The sky dome and rain are left out (Blender builds its own sky; rain is added in the AI pass).
  async exportAt(t) {
    tNow = t;
    const s = evaluate(t);
    const u = clamp01((t - s.t0) / (s.t1 - s.t0));
    const { look: lookAt } = camAt(s, u);
    const hidden = [look.sky, look.rain.obj, look.hemi, look.key, rig.group].filter((o) => o.visible); // Blender rebuilds sky, sun and ambient
    hidden.forEach((o) => (o.visible = false));
    const cam = camera.clone(); cam.name = 'ShotCamera'; scene.add(cam);
    let glb;
    try { glb = await new GLTFExporter().parseAsync(scene, { binary: true, onlyVisible: true, maxTextureSize: 1024 }); }
    finally { scene.remove(cam); hidden.forEach((o) => (o.visible = true)); }
    const bytes = new Uint8Array(glb);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    const fantasy = s.aspect === '16:9';
    return {
      glb: btoa(bin),
      meta: {
        id: s.id, title: s.title, t, u, set: s.set, time: s.time, preset: PRESETS[s.time] ?? PRESETS.night,
        aspect: fantasy ? '16:9' : '2.39', width: W, height: fantasy ? H : BAND,
        cam: { pos: camera.position.toArray(), look: (DEBUGCAM ? new THREE.Vector3(DEBUGCAM[3], DEBUGCAM[4], DEBUGCAM[5]) : lookAt).toArray(), fov: camera.fov, lens: s.lens },
        fill: kv(s.fx.fill, u, 0), rain: kv(s.fx.rain, u, 0), fx: s.fx,
      },
    };
  },
};
// warm up every set once so recording has no hitches
for (const s of shots) if (s.set !== 'none') getSet(s.set);
window.previzReady = true;
if (!RECORD) requestAnimationFrame(frame); else evaluate(0), draw(shotAt(0));
