// Procedural props for the v6 story: upright piano (+ bench, song sheet, pencil), telephone handset, spoon.
// Everything here is a pure function of song time (no accumulated state). Piano local frame: origin on the floor at the
// centre of the footprint, the player sits on the +Z side, keys face +Z, X to the player's right.
import * as THREE from 'three';
import { mulberry } from './assets.js';

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const box = (parent, size, pos, mat, rot) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  m.position.set(...pos); if (rot) m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
};
const cyl = (parent, r0, r1, h, pos, mat, seg = 16) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
  m.position.set(...pos); m.castShadow = true; parent.add(m); return m;
};

// ── handwritten song sheet: wavy pseudo-handwriting, never real letters ─────────────────────────────────────────────
let _sheetTex;
export function songSheetTexture() {
  if (_sheetTex) return _sheetTex;
  const W = 512, H = 720, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d'), rnd = mulberry(2024);
  // aged paper
  const g = cx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#efe4c6'); g.addColorStop(1, '#dfd0aa');
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  for (let i = 0; i < 1400; i++) { cx.fillStyle = `rgba(120,90,50,${0.02 + rnd() * 0.05})`; cx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 3); }
  const edge = cx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); edge.addColorStop(0, 'rgba(120,80,30,0)'); edge.addColorStop(1, 'rgba(120,80,30,0.28)');
  cx.fillStyle = edge; cx.fillRect(0, 0, W, H);
  // faint fold lines + staff-ish ruled lines
  cx.strokeStyle = 'rgba(90,70,40,0.12)'; cx.lineWidth = 1;
  for (let y = 70; y < H - 40; y += 24) { cx.beginPath(); cx.moveTo(34, y); cx.lineTo(W - 30, y); cx.stroke(); }
  // title: a long loose scribble, underlined
  const scribble = (x0, y, len, size, dark) => {
    cx.strokeStyle = `rgba(36,30,26,${dark})`; cx.lineWidth = 1.5 + rnd() * 0.8; cx.lineCap = 'round'; cx.lineJoin = 'round';
    let x = x0; cx.beginPath(); cx.moveTo(x, y);
    while (x < x0 + len) {
      const w = 14 + rnd() * 46; // one "word"
      let k = 0;
      while (k < w && x < x0 + len) {
        const a = size * (0.5 + rnd() * 0.8);
        cx.bezierCurveTo(x + 2, y - a, x + 5, y + a * 0.6, x + 7 + rnd() * 3, y - a * (rnd() * 0.8) + (rnd() - 0.5) * 2);
        x += 7 + rnd() * 5; k += 8;
        if (rnd() < 0.18) { cx.moveTo(x - 4, y - size * 1.1); cx.lineTo(x - 2, y + size * 0.5); cx.moveTo(x, y); }
      }
      x += 10 + rnd() * 12; cx.moveTo(x, y);
    }
    cx.stroke();
  };
  scribble(70, 52, 250, 12, 0.9);
  cx.strokeStyle = 'rgba(36,30,26,0.55)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(66, 66); cx.bezierCurveTo(160, 72, 260, 62, 330, 68); cx.stroke();
  // verses: lines of scribble, a few crossed out, chord marks above some lines
  let y = 112;
  for (let v = 0; v < 4; v++) {
    for (let l = 0; l < 4; l++) {
      scribble(48 + rnd() * 10, y, 300 + rnd() * 130, 8 + rnd() * 3, 0.78);
      if (rnd() < 0.3) scribble(48 + rnd() * 80, y - 15, 30 + rnd() * 70, 6, 0.6); // chord letters, unreadable
      if (rnd() < 0.14) { cx.strokeStyle = 'rgba(36,30,26,0.8)'; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(60, y + 2); cx.lineTo(60 + 120 + rnd() * 120, y - 3); cx.stroke(); } // struck-out line
      y += 24;
    }
    y += 18;
  }
  // margin note and a pencil smudge
  cx.save(); cx.translate(W - 38, H - 120); cx.rotate(-Math.PI / 2); scribble(0, 0, 130, 7, 0.55); cx.restore();
  cx.fillStyle = 'rgba(70,60,50,0.12)'; cx.beginPath(); cx.ellipse(W * 0.6, H * 0.86, 40, 12, 0.3, 0, 7); cx.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; _sheetTex = t;
  return t;
}

export function makeSheet() {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(0.19, 0.265, 6, 8);
  const mat = new THREE.MeshStandardMaterial({ map: songSheetTexture(), roughness: 0.9, side: THREE.DoubleSide, emissive: '#3a2f1c', emissiveMap: songSheetTexture(), emissiveIntensity: 0.4 });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m);
  const base = geo.attributes.position.array.slice();
  g.userData.flutter = 0;
  g.userData.update = (t) => { // wind lifts the top corners; a pure function of song time
    const f = g.userData.flutter; if (!f) return;
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], k = (y + 0.1325) / 0.265; // 0 at the bottom edge, 1 at the top
      p.setZ(i, f * k * k * (0.035 * Math.sin(t * 7.1 + x * 18) + 0.02 * Math.sin(t * 12.3 + y * 9) + 0.025 * Math.sin(t * 3.1)));
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  return g;
}

export function makePencil() {
  // a plain hexagonal yellow-wood pencil, 17.5 cm. Origin at the grip point, tip down (-Y) 5 cm below it, eraser 12.5 cm above. All matte (no emissive, no metal): it must never read as a light streak.
  const g = new THREE.Group();
  const flat = (color, rough = 0.8, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, flatShading: true, envMapIntensity: 0.25, ...o });
  const R = 0.004; // across corners (7 mm across flats)
  cyl(g, R, R, 0.132, [0, 0.034, 0], flat('#b98a1a', 0.9), 6);                 // lacquered body (y -0.032 .. 0.1)
  cyl(g, R, 0.0012, 0.014, [0, -0.039, 0], flat('#d9b98c', 0.92), 6);           // sharpened wood cone
  cyl(g, 0.0012, 0.0003, 0.004, [0, -0.048, 0], flat('#2c2c2e', 0.7), 6);       // graphite point
  cyl(g, R * 1.04, R * 1.04, 0.012, [0, 0.106, 0], flat('#9c978d', 0.6, { metalness: 0.25 }), 6); // dull ferrule
  cyl(g, R * 0.98, R * 0.98, 0.013, [0, 0.1185, 0], flat('#bf7479', 0.95), 6);  // eraser
  g.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  return g;
}

// ── upright piano ───────────────────────────────────────────────────────────────────────────────────────────────────
export const PIANO = { keys: 52, keyW: 0.0235, x0: -0.611, keyTop: 0.735, keyZ: 0.40, standY: 1.215, standZ: 0.215 };

export function makePiano() {
  const g = new THREE.Group();
  const wood = M('#3b2113', { roughness: 0.42, metalness: 0.02 });
  const woodDark = M('#2a170e', { roughness: 0.5 });
  const woodWorn = M('#4b2b19', { roughness: 0.35 });
  const brass = M('#b69247', { metalness: 0.8, roughness: 0.3 });
  const ivory = M('#e8dfc6', { roughness: 0.38 });
  const ebony = M('#161210', { roughness: 0.3 });
  const felt = M('#5c1d1d', { roughness: 1 });
  const silk = M('#4a2a1e', { roughness: 0.95 });

  // case: plinth, lower body, upper body, top lid, back panel against the wall
  box(g, [1.58, 0.1, 0.62], [0, 0.05, -0.02], woodDark);
  box(g, [1.5, 0.52, 0.5], [0, 0.36, -0.05], wood);
  box(g, [1.5, 0.64, 0.5], [0, 1.1, -0.05], wood);              // y 0.78 .. 1.42 behind the front line z 0.20
  box(g, [1.56, 0.04, 0.58], [0, 1.44, -0.03], woodWorn);       // top lid
  box(g, [1.46, 0.025, 0.02], [0, 1.4, 0.205], woodDark);        // moulding under the top
  box(g, [0.5, 0.36, 0.01], [0, 0.34, 0.205], woodDark);         // recessed knee panel
  // key bed, cheek blocks, key slip
  box(g, [1.5, 0.05, 0.3], [0, 0.665, 0.34], wood);
  for (const s of [-1, 1]) box(g, [0.14, 0.2, 0.34], [s * 0.68, 0.76, 0.35], wood);
  box(g, [1.22, 0.035, 0.022], [0, 0.69, 0.485], woodWorn);
  box(g, [1.22, 0.006, 0.02], [0, 0.7, 0.229], felt);            // red felt strip behind the keys
  // key cover rail + fallboard front (the closed fallboard is the lid group below)
  box(g, [1.5, 0.06, 0.02], [0, 0.82, 0.21], woodWorn);
  // music desk: silk panel, frame, ledge
  box(g, [1.2, 0.32, 0.01], [0, 1.25, 0.205], silk);
  for (const s of [-1, 1]) box(g, [0.03, 0.34, 0.02], [s * 0.615, 1.25, 0.21], woodWorn);
  box(g, [1.26, 0.03, 0.02], [0, 1.415, 0.21], woodWorn);
  box(g, [1.26, 0.022, 0.07], [0, 1.074, 0.235], woodWorn);       // ledge the sheet stands on
  box(g, [1.26, 0.03, 0.012], [0, 1.092, 0.265], woodWorn);       // its lip
  // pedals + lyre
  for (const [x, a] of [[-0.07, 0], [0, 0], [0.07, 0]]) {
    box(g, [0.035, 0.012, 0.13], [x, 0.075, 0.27], brass, [a, 0, 0]);
    box(g, [0.012, 0.1, 0.01], [x, 0.14, 0.2], brass);
  }
  for (const s of [-1, 1]) box(g, [0.025, 0.2, 0.02], [s * 0.12, 0.13, 0.23], woodWorn);
  // wheels and a little wear: front casters
  for (const s of [-1, 1]) cyl(g, 0.02, 0.02, 0.02, [s * 0.68, 0.01, 0.2], brass, 10).rotation.z = Math.PI / 2;

  // keys: 52 white (pivot at the back edge) + 36 black
  const white = [], black = [];
  const wGeo = new THREE.BoxGeometry(PIANO.keyW - 0.0018, 0.02, 0.2); wGeo.translate(0, 0, 0.1);
  const bGeo = new THREE.BoxGeometry(0.0135, 0.016, 0.1); bGeo.translate(0, 0, 0.05);
  for (let i = 0; i < PIANO.keys; i++) {
    const k = new THREE.Mesh(wGeo, ivory); k.position.set(PIANO.x0 + (i + 0.5) * PIANO.keyW, 0.715, 0.275); k.castShadow = k.receiveShadow = true; g.add(k); white.push(k);
    const n = i % 7; // A0 start: A B C D E F G ; black key after A C D F G
    if (i < PIANO.keys - 1 && [0, 2, 3, 5, 6].includes(n)) {
      const b = new THREE.Mesh(bGeo, ebony); b.position.set(PIANO.x0 + (i + 1) * PIANO.keyW, 0.735, 0.275); b.castShadow = b.receiveShadow = true; g.add(b); black.push(b);
    }
  }
  g.userData.keysWhite = white;

  // candle sconces: brass swing arms with a candle each
  const flames = [];
  for (const s of [-1, 1]) {
    const x = s * 0.5;
    box(g, [0.014, 0.014, 0.16], [x, 1.14, 0.29], brass);
    box(g, [0.03, 0.03, 0.012], [x, 1.14, 0.215], brass);
    cyl(g, 0.026, 0.018, 0.012, [x, 1.152, 0.36], brass);
    cyl(g, 0.012, 0.012, 0.09, [x, 1.2, 0.36], M('#efe6cf', { roughness: 0.7 }), 10);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.032, 8), new THREE.MeshBasicMaterial({ color: '#ffc060' }));
    fl.position.set(x, 1.262, 0.36); g.add(fl); flames.push(fl);
  }

  // the key cover: hinged at the back, closed = flat over the keys, open = standing up
  const lid = new THREE.Group(); lid.position.set(0, 0.772, 0.232); g.add(lid);
  const lidBoard = box(lid, [1.46, 0.016, 0.27], [0, 0, 0.135], wood);
  box(lid, [1.4, 0.004, 0.2], [0, 0.009, 0.135], woodWorn);
  const setLid = (v) => { lid.rotation.x = -1.42 * (1 - Math.min(1, Math.max(0, v))); }; // 0 = open, 1 = closed over the keys
  void lidBoard;
  setLid(0);

  // mount points
  const stand = new THREE.Object3D(); stand.position.set(0, PIANO.standY, PIANO.standZ + 0.07); stand.rotation.x = -0.1; g.add(stand); // in front of the silk panel (the old -0.2 tilt sank the top half of the sheet into it) g.add(stand);
  const onKeys = new THREE.Object3D(); onKeys.position.set(0, 0.762, 0.375); onKeys.rotation.x = -Math.PI / 2; g.add(onKeys);
  g.userData.mounts = { stand, keys: onKeys };
  g.userData.lid = lid;
  g.userData.setLid = setLid;
  // fingertip target on white key i (0..51), front third of the key, world space
  g.userData.keyPoint = (i, out = new THREE.Vector3(), depth = 0, z = PIANO.keyZ) => {
    g.updateMatrixWorld(true);
    return out.set(PIANO.x0 + (Math.min(PIANO.keys - 1, Math.max(0, i)) + 0.5) * PIANO.keyW, PIANO.keyTop - 0.012 * depth, z).applyMatrix4(g.matrixWorld);
  };
  // press: map of white key index -> depth 0..1 (black keys follow their left neighbour)
  g.userData.press = (map) => {
    white.forEach((k, i) => { k.rotation.x = (map?.[i] ?? 0) * 0.055; });
    black.forEach((b, j) => { b.rotation.x = 0; void j; });
  };
  g.userData.update = (t) => {
    flames.forEach((f, i) => { f.scale.set(1, 0.85 + 0.25 * Math.sin(t * 11 + i * 2.1) + 0.1 * Math.sin(t * 23 + i), 1); f.position.x = (i ? 1 : -1) * 0.5 + 0.002 * Math.sin(t * 8 + i); });
  };
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}

export function makeBench() {
  const g = new THREE.Group();
  const wood = M('#3b2113', { roughness: 0.45 });
  const cushion = M('#5c1d1d', { roughness: 1 });
  box(g, [1.0, 0.045, 0.34], [0, 0.44, 0], wood);
  box(g, [0.96, 0.04, 0.3], [0, 0.4825, 0], cushion);
  for (const x of [-0.44, 0.44]) for (const z of [-0.13, 0.13]) box(g, [0.045, 0.42, 0.045], [x, 0.21, z], wood);
  box(g, [0.9, 0.04, 0.03], [0, 0.18, -0.13], wood); box(g, [0.9, 0.04, 0.03], [0, 0.18, 0.13], wood);
  return g;
}

// ── telephone handset (hand-held bakelite, origin at the grip centre, long axis Y, cups toward +Z) ────────────────────
export function makeHandset() {
  // classic telephone receiver: a curved bakelite handle with a fat earpiece and mouthpiece, cups facing +Z (toward the ear), origin at the grip centre
  const g = new THREE.Group();
  const bk = M('#7a1f1a', { roughness: 0.22, metalness: 0.1 });
  const dk = M('#2a1512', { roughness: 0.6 });
  const brass = M('#8f7433', { roughness: 0.5, metalness: 0.3 });
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -0.105, 0.03), new THREE.Vector3(0, 0, -0.06), new THREE.Vector3(0, 0.105, 0.03));
  const grip = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.016, 10, false), bk); grip.castShadow = true; g.add(grip);
  for (const s of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.028, 24), bk); c.rotation.x = Math.PI / 2; c.position.set(0, s * 0.105, 0.03); c.castShadow = true; g.add(c);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 8, 24), brass); rim.position.set(0, s * 0.105, 0.046); g.add(rim);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.004, 20), dk); cap.rotation.x = Math.PI / 2; cap.position.set(0, s * 0.105, 0.046); g.add(cap);
    for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.002, 6), brass); h.rotation.x = Math.PI / 2; const a = i * 1.2566; h.position.set(Math.cos(a) * 0.016, s * 0.105 + Math.sin(a) * 0.016, 0.0485); g.add(h); }
  }
  g.userData.cordEnd = new THREE.Vector3(0, -0.145, 0.03); // where the coiled cord leaves the handset (local)
  return g;
}

export function makeRing() {
  // a plain gold wedding band, 18 mm inside diameter, worn on the ring finger (HumanFigure.attach mounts it on that finger bone, axis along the finger)
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: '#d9a63a', metalness: 1, roughness: 0.22, emissive: '#6a4a10', emissiveIntensity: 0.25 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.0098, 0.0026, 10, 28), gold); band.castShadow = true; g.add(band);
  return g;
}

export function makeSpoon() {
  const g = new THREE.Group(), steel = M('#c9ccd0', { metalness: 0.85, roughness: 0.3 });
  cyl(g, 0.004, 0.003, 0.2, [0, 0, 0], steel, 6);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), steel); bowl.scale.set(1, 0.4, 1.4); bowl.position.set(0, -0.11, 0.0); g.add(bowl);
  return g;
}

/** Coiled telephone cord as a tube between two world points with a sag; rebuilt each frame (cheap). */
export function coilCord(mesh, a, b, sag = 0.22, turns = 26, r = 0.012) {
  const pts = [], n = 160, dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
  const d = dir.clone().normalize();
  const side = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize();
  const up = new THREE.Vector3().crossVectors(side, d).normalize();
  for (let i = 0; i <= n; i++) {
    const s = i / n, p = a.clone().addScaledVector(dir, s);
    p.y -= sag * 4 * s * (1 - s) * Math.min(1, len + 0.3);
    const ang = s * turns * Math.PI * 2;
    p.addScaledVector(side, Math.cos(ang) * r).addScaledVector(up, Math.sin(ang) * r);
    pts.push(p);
  }
  mesh.geometry?.dispose();
  mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.0022, 5, false);
}
