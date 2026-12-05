// Shared asset layer for sets + look: Poly Haven PBR textures (CC0, see public/CREDITS.md), HDRIs,
// procedural helpers (water normals, foam, frond atlas, UV baking). Everything here is deterministic.
import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

const BASE = import.meta.env.BASE_URL || '/';
const TEX_NAMES = ['sand', 'rock', 'laterite', 'grass', 'plaster', 'roof', 'planks', 'terracotta', 'asphalt', 'fabric'];
const HDRI_NAMES = ['bluehour', 'sunset', 'night', 'overcast'];

export const TEX = {};   // name -> { map, normalMap, roughnessMap }
export const HDRI = {};  // name -> THREE.DataTexture (equirect, float/half)

let maxAniso = 8;

function loadTex(url, srgb, loader) {
  return new Promise((res) => {
    loader.load(url, (t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = maxAniso;
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      res(t);
    }, undefined, () => res(null)); // a missing map is not fatal: the material falls back to colour only
  });
}

export async function preloadAssets(renderer) {
  if (renderer) maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tl = new THREE.TextureLoader();
  const hl = new HDRLoader();
  const jobs = [];
  for (const n of TEX_NAMES) {
    TEX[n] = {};
    jobs.push(loadTex(`${BASE}textures/${n}_diff.jpg`, true, tl).then((t) => (TEX[n].map = t)));
    jobs.push(loadTex(`${BASE}textures/${n}_nor.jpg`, false, tl).then((t) => (TEX[n].normalMap = t)));
    jobs.push(loadTex(`${BASE}textures/${n}_rough.jpg`, false, tl).then((t) => (TEX[n].roughnessMap = t)));
  }
  for (const n of HDRI_NAMES) {
    jobs.push(new Promise((res) => hl.load(`${BASE}hdri/${n}.hdr`, (t) => {
      t.mapping = THREE.EquirectangularReflectionMapping; clampHDR(t, 2); HDRI[n] = t; res();
    }, undefined, () => res())));
  }
  await Promise.all(jobs);
}

/** Clamp the sun disc: a 100000x texel makes every rough surface facing it blow out after PMREM. */
function clampHDR(t, max) {
  const d = t.image.data;
  if (d instanceof Uint16Array) { const cap = THREE.DataUtils.toHalfFloat(max); for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) if (d[i + k] > cap && d[i + k] < 0x7c00) d[i + k] = cap; }
  else if (d instanceof Float32Array) for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) if (d[i + k] > max) d[i + k] = max;
  t.needsUpdate = true;
}

// ── materials ───────────────────────────────────────────────────────────────
const matCache = new Map();
/** PBR material from a Poly Haven set. UVs are baked in metres / tile (see projectUV), so repeat stays 1.
 *  Cached: pass the same opts to share. Falls back to plain colour when the textures are absent. */
export function pbr(name, o = {}) {
  const key = name + JSON.stringify(o);
  if (matCache.has(key)) return matCache.get(key);
  const t = TEX[name] ?? {};
  const { color = '#ffffff', roughness = 1, metalness = 0, normalScale = 1, ...rest } = o;
  const m = new THREE.MeshStandardMaterial({
    color, roughness, metalness, map: t.map ?? null, normalMap: t.normalMap ?? null, roughnessMap: t.roughnessMap ?? null, ...rest,
  });
  m.normalScale.set(normalScale, normalScale);
  matCache.set(key, m);
  return m;
}
/** Plain (shared) colour material for small details. */
export function flat(color, o = {}) {
  const key = 'flat' + color + JSON.stringify(o);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o }));
  return matCache.get(key);
}

// ── geometry helpers ────────────────────────────────────────────────────────
/** Bake planar UVs per triangle from its dominant normal axis (metres / tile). Converts to non-indexed.
 *  Geometry must already be in its final (world/object) space. */
export function projectUV(geo, tile = 2, offset = [0, 0, 0]) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    n.crossVectors(b.clone().sub(a), c.clone().sub(a));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    for (let k = 0; k < 3; k++) {
      const v = k === 0 ? a : k === 1 ? b : c;
      let u, w;
      if (ay >= ax && ay >= az) { u = v.x + offset[0]; w = v.z + offset[2]; }
      else if (ax >= az) { u = v.z + offset[2]; w = v.y + offset[1]; }
      else { u = v.x + offset[0]; w = v.y + offset[1]; }
      uv[(i + k) * 2] = u / tile; uv[(i + k) * 2 + 1] = w / tile;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

/** A box at world position `v` with world-scale UVs. Mesh sits at the origin (geometry is pre-translated). */
export function wbox(parent, size, v, mat, tile = 2) {
  const geo = new THREE.BoxGeometry(...size);
  geo.translate(...v);
  const m = new THREE.Mesh(projectUV(geo, tile), mat);
  parent.add(m);
  return m;
}

/** Top-down planar UVs for ground planes (already rotated to XZ). Keeps the index and smooth normals. */
export function groundUV(geo, tile = 4, offset = [0, 0]) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + offset[0]) / tile; uv[i * 2 + 1] = (p.getZ(i) + offset[1]) / tile; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

// ── deterministic noise ─────────────────────────────────────────────────────
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** cheap smooth 3D value-ish noise (sum of sines), range about -1..1 */
export function snoise(x, y, z = 0) {
  return (Math.sin(x * 1.7 + Math.sin(y * 1.3 + z)) + Math.sin(y * 2.1 + Math.sin(z * 1.1 + x * 0.7)) + Math.sin(z * 1.9 + x * 1.3 + Math.sin(y * 0.9))) / 3;
}

// ── procedural textures ─────────────────────────────────────────────────────
/** Tileable ocean normal map (sum of random plane waves). Stand-in for waternormals.jpg (not shipped with r187). */
export function waterNormalsTexture(size = 512) {
  const rnd = mulberry(77);
  const waves = [];
  for (let i = 0; i < 64; i++) {
    const oct = i % 4;
    const k = 1 + Math.floor(rnd() * (3 + oct * 7));
    const ang = rnd() * Math.PI * 2;
    waves.push({ kx: Math.round(Math.cos(ang) * k), ky: Math.round(Math.sin(ang) * k), ph: rnd() * 6.283, a: (0.4 + rnd()) / (1 + k * 0.5) });
  }
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let s = 0;
    for (const w of waves) s += w.a * Math.sin(((w.kx * x + w.ky * y) / size) * 6.2831853 + w.ph);
    h[y * size + x] = s;
  }
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const cx = cv.getContext('2d'), img = cx.createImageData(size, size);
  const S = 0.8;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = h[y * size + ((x + 1) % size)] - h[y * size + ((x + size - 1) % size)];
    const dy = h[((y + 1) % size) * size + x] - h[((y + size - 1) % size) * size + x];
    let nx = -dx * S, ny = -dy * S, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const o = (y * size + x) * 4;
    img.data[o] = (nx * 0.5 + 0.5) * 255; img.data[o + 1] = (ny * 0.5 + 0.5) * 255; img.data[o + 2] = (nz * 0.5 + 0.5) * 255; img.data[o + 3] = 255;
  }
  cx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = maxAniso;
  return t;
}

/** Lacy foam alpha (tileable in x): bright blobs/streaks. Red channel used as alpha. */
export function foamTexture(w = 512, h = 128) {
  const rnd = mulberry(5);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d');
  cx.fillStyle = '#000'; cx.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const x = rnd() * w, y = Math.pow(rnd(), 1.6) * h, r = 1 + rnd() * 5, a = 0.25 + rnd() * 0.6;
    const wrap = x < r * 3 ? w : x > w - r * 3 ? -w : 0;
    for (const dx of wrap ? [0, wrap] : [0]) {
      const g = cx.createRadialGradient(x + dx, y, 0, x + dx, y, r * 2);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      cx.fillStyle = g; cx.fillRect(x + dx - r * 2, y - r * 2, r * 4, r * 4);
    }
  }
  // fade out towards both strip edges (v), leading edge (bottom) harder
  const grad = cx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(0.18, 'rgba(0,0,0,0)'); grad.addColorStop(0.8, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,1)');
  cx.fillStyle = grad; cx.fillRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace;
  return t;
}

let _frond;
/** Palm frond atlas: rib + leaflets, colour with alpha (use with alphaTest). */
export function frondTexture() {
  if (_frond) return _frond;
  const w = 128, h = 256, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d'), rnd = mulberry(9);
  cx.clearRect(0, 0, w, h);
  cx.strokeStyle = '#4a5a2a'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(w / 2, h); cx.lineTo(w / 2, 0); cx.stroke();
  for (let i = 0; i < 46; i++) {
    const y = h - 8 - i * (h - 16) / 46, len = (w / 2 - 2) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, (h - y) / h * 0.95 + 0.08)));
    for (const s of [-1, 1]) {
      cx.strokeStyle = `hsl(${88 + rnd() * 22},${42 + rnd() * 14}%,${20 + rnd() * 14}%)`;
      cx.lineWidth = 5;
      cx.beginPath(); cx.moveTo(w / 2, y); cx.quadraticCurveTo(w / 2 + s * len * 0.6, y - 10, w / 2 + s * len, y + 14 + rnd() * 6); cx.stroke();
    }
  }
  _frond = new THREE.CanvasTexture(cv); _frond.colorSpace = THREE.SRGBColorSpace; _frond.anisotropy = 4;
  return _frond;
}

/** Soft radial puff / glow sprite */
let _puff;
export function puffTexture() {
  if (_puff) return _puff;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
  _puff = new THREE.CanvasTexture(cv);
  return _puff;
}

/** Displaced rock geometry (unit-ish radius), per-face planar UVs, flat-ish shading. */
export function rockGeometry(seed, detail = 2, tile = 2.2) {
  const rnd = mulberry(seed);
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const p = geo.attributes.position, ph = [rnd() * 9, rnd() * 9, rnd() * 9];
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const d = 1 + 0.28 * snoise(v.x * 2.1 + ph[0], v.y * 2.1 + ph[1], v.z * 2.1 + ph[2]) + 0.1 * snoise(v.x * 5 + ph[2], v.y * 5 + ph[0], v.z * 5 + ph[1]);
    v.multiplyScalar(d);
    v.y *= 0.82; if (v.y < -0.45) v.y = -0.45 + (v.y + 0.45) * 0.2; // flattened base
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return projectUV(geo, tile);
}

/** Planar polygons (CCW seen from outside) -> flat-shaded geometry with UVs in metres/tile along the face plane
 *  (u along the first edge, v up the face). faces: [[ [x,y,z], ... ], ...] */
export function polyGeo(faces, tile = 1) {
  const pos = [], uv = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  for (const f of faces) {
    const P = f.map((v) => new THREE.Vector3(...v));
    const e1 = B.subVectors(P[1], P[0]).clone().normalize();
    const nrm = new THREE.Vector3().crossVectors(A.subVectors(P[1], P[0]), C.subVectors(P[2], P[0])).normalize();
    const e2 = new THREE.Vector3().crossVectors(nrm, e1);
    for (let i = 1; i < P.length - 1; i++) for (const q of [P[0], P[i], P[i + 1]]) {
      pos.push(q.x, q.y, q.z);
      const d = q.clone().sub(P[0]); uv.push(d.dot(e1) / tile, d.dot(e2) / tile);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
/** Hip roof faces: eave rectangle centred (cx,cz) at y0, w (x) by d (z), rising h to a ridge of length rl along x. */
export function hipFaces(cx, cz, y0, w, d, h, rl) {
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, r0 = cx - rl / 2, r1 = cx + rl / 2, y1 = y0 + h;
  return [
    [[x0, y0, z1], [x1, y0, z1], [r1, y1, cz], [r0, y1, cz]],   // +z slope
    [[x1, y0, z0], [x0, y0, z0], [r0, y1, cz], [r1, y1, cz]],   // -z slope
    [[x1, y0, z1], [x1, y0, z0], [r1, y1, cz]],                 // +x hip
    [[x0, y0, z0], [x0, y0, z1], [r0, y1, cz]],                 // -x hip
  ];
}
/** Seeded merge helper (positions/normals/uvs only). */
export { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
