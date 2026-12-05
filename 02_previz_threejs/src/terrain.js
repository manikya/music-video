// Terrain helpers shared by the sets: noise-displaced mountain ranges (ring/arc strips with smooth normals),
// a tiling canopy texture and a silver-oak style shade-tree geometry. Deterministic, no assets to load.
import * as THREE from 'three';
import { snoise, mulberry, mergeGeometries } from './assets.js';

export const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

let _canopy;
/** Neutral grey tiling speckle (forest canopy): multiplies the vertex colours so distant forest has a texture, not a plain colour. */
export function canopyTexture() {
  if (_canopy) return _canopy;
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const cx = cv.getContext('2d'), rnd = mulberry(31);
  cx.fillStyle = 'rgb(165,165,165)'; cx.fillRect(0, 0, S, S);
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * S, y = rnd() * S, r = 1.5 + rnd() * 5, l = Math.floor(70 + rnd() * 150);
    cx.fillStyle = `rgba(${l},${l},${l},0.5)`;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      if (x + dx < -r || x + dx > S + r || y + dy < -r || y + dy > S + r) continue;
      cx.beginPath(); cx.arc(x + dx, y + dy, r, 0, 6.2832); cx.fill();
    }
  }
  _canopy = new THREE.CanvasTexture(cv);
  _canopy.wrapS = _canopy.wrapT = THREE.RepeatWrapping; _canopy.colorSpace = THREE.SRGBColorSpace; _canopy.anisotropy = 4;
  return _canopy;
}

/**
 * A mountain range as a curved strip (full ring or an arc) around (cx, cz). Heights come from 2D noise, so the ridge line is irregular
 * with spurs and saddles; the cross-section rises fast from the near edge to a crest at `crest` (0..1) and falls away behind.
 * Ends of an arc sink below `sink` so they melt into the sea / lowland. Smooth vertex normals.
 *   o.colorFn({ hn, slope, n, x, z, nx, ny, nz }) -> THREE.Color, called per vertex after normals exist.
 *   o.basic: unlit + fog:false (baked colours; used where the preset's fog is too dense to ever show the range).
 */
export function ringRange(o) {
  const { cx = 0, cz = 0, R, width, H, seed = 1, arc = null, base = 0, sink = -12, crest = 0.42, colorFn, basic = false, step = 8, rows = 14, uvTile = 60 } = o;
  const a0 = arc ? arc[0] : 0, a1 = arc ? arc[1] : Math.PI * 2;
  const cols = Math.max(24, Math.ceil(((a1 - a0) * R) / step));
  const nv = (cols + 1) * (rows + 1);
  const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), hv = new Float32Array(nv);
  const ph = seed * 13.7, fade = arc ? Math.min(0.3, (a1 - a0) * 0.28) : 0;
  const env = (s) => { const k = crest; const up = smoothstep(0, k, s), dn = Math.pow(1 - smoothstep(k, 1, s), 1.25); return up * dn * (1 + 0.12 * (1 - s)); };
  let envMax = 0; for (let i = 0; i <= 200; i++) envMax = Math.max(envMax, env(i / 200));
  for (let i = 0; i <= cols; i++) {
    const th = a0 + ((a1 - a0) * i) / cols;
    const m = arc ? smoothstep(a0, a0 + fade, th) * (1 - smoothstep(a1 - fade, a1, th)) : 1;
    for (let j = 0; j <= rows; j++) {
      const s = j / rows, r = R + (s - 0.5) * width, x = cx + r * Math.cos(th), z = cz + r * Math.sin(th);
      const lw = snoise(x * 0.0032 + ph, z * 0.0032, ph * 0.5), md = snoise(x * 0.0085, z * 0.0085 + ph, 2);
      const peak = Math.min(1.15, Math.max(0, 0.55 + 0.95 * lw + 0.3 * md));
      const ridged = 1 - Math.abs(snoise(x * 0.011 + ph, z * 0.011, 5));
      const detail = 0.2 * ridged + 0.06 * snoise(x * 0.045, z * 0.045 + ph, 1) + 0.03 * snoise(x * 0.14, z * 0.14, ph);
      let h = H * (env(s) / envMax) * (0.22 + 0.78 * peak + detail) * m;
      h = Math.max(0, h);
      const y = sink + (base - sink) * m + h;
      const k = i * (rows + 1) + j;
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uv[k * 2] = x / uvTile; uv[k * 2 + 1] = z / uvTile; hv[k] = h / H;
    }
  }
  const idx = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const a = i * (rows + 1) + j, b = a + 1, c = a + rows + 1, d = c + 1;
    idx.push(a, b, c, b, d, c); // faces up for a ring seen from its centre
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // make sure the surface faces up (winding depends on ring direction)
  if (geo.attributes.normal.getY(Math.floor(nv / 2)) < 0) { const ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } geo.computeVertexNormals(); }
  const col = new Float32Array(nv * 3), nrm = geo.attributes.normal;
  for (let k = 0; k < nv; k++) {
    const x = pos[k * 3], z = pos[k * 3 + 2], ny = nrm.getY(k);
    const c = colorFn({ hn: hv[k], slope: 1 - ny, n: 0.5 + 0.5 * snoise(x * 0.05, z * 0.05, 3), n2: 0.5 + 0.5 * snoise(x * 0.3, z * 0.3, 8), x, z, nx: nrm.getX(k), ny, nz: nrm.getZ(k) });
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('hn', new THREE.BufferAttribute(hv, 1));
  const mat = basic
    ? new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })
    : new THREE.MeshStandardMaterial({ vertexColors: true, map: canopyTexture(), roughness: 1, metalness: 0, envMapIntensity: 0.5 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false;
  if (!basic) { aerialise(mat); mesh.userData.onLook = aerialLook; }
  return mesh;
}

// ── aerial perspective for lit ranges at the low-sun grades (predawn / dawn / sunrise) ─────────────────────────────
// The scene's FogExp2 turns every range beyond ~600 m into one flat fog colour (paper cut-outs). For these presets the fog term of the
// range material is replaced by: distance haze that warms toward the sun (forward scattering), a valley-haze gradient (the foot of each
// ridge melts, the crest stays readable), and a warm rim on the grazing edges when the sun is behind the ridge. Lit / shadow sides come
// from the real key light, which stays in the shader. Other presets keep the stock fog. Driven by look.js through userData.onLook.
const AER = { uAer: { value: 0 }, uSun: { value: new THREE.Vector3(0, 0.1, -1) }, uSunCol: { value: new THREE.Color() }, uHaze: { value: new THREE.Color() }, uK: { value: 1 / 2400 } };
const AER_PRESETS = { predawn: 0.8, dawn: 1, sunrise: 0.9 };
function aerialLook(st) {
  const k = AER_PRESETS[st.name] ?? 0;
  AER.uAer.value = k;
  AER.uSun.value.copy(st.sunDir).normalize();
  AER.uSunCol.value.copy(st.sunColor);
  const f = st.fog ? new THREE.Color(st.fog[0]) : st.horizon;
  AER.uHaze.value.copy(st.horizon).lerp(f, 0.4);
}
function aerialise(mat) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, AER);
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute float hn; varying float vHn;\nvoid main() {\n  vHn = hn;');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'uniform float uAer; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uHaze; uniform float uK; varying float vHn;\nvoid main() {')
      .replace('#include <fog_fragment>', `
      if (uAer > 0.001) {
        vec3 vN = normalize(vNormal), vV = normalize(vViewPosition);
        vec3 sunV = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
        float dist = length(vViewPosition);
        float toSun = max(dot(-vV, sunV), 0.0);
        // warm rim on grazing edges when the sun is behind the ridge
        float rim = pow(1.0 - clamp(dot(vN, vV), 0.0, 1.0), 2.2) * smoothstep(0.1, 0.7, toSun);
        gl_FragColor.rgb += uSunCol * rim * 0.32 * (0.35 + 0.65 * smoothstep(0.1, 0.8, vHn)) * uAer;
        // haze: distance + valley gradient, warmer toward the sun
        float a = 1.0 - exp(-dist * uK);
        a = max(a, pow(1.0 - vHn, 2.0) * 0.8 * smoothstep(150.0, 900.0, dist));
        vec3 hc = mix(uHaze, uHaze * 0.55 + uSunCol * 0.6, pow(toSun, 3.0) * 0.7);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, hc, clamp(a * uAer, 0.0, 0.92));
      } else {
        #include <fog_fragment>
      }`);
  };
  mat.customProgramCacheKey = () => 'aerial-range';
  mat.needsUpdate = true;
}

/** Lambert-ish baked light for basic (unlit) ranges. */
export const bakeLight = (n, L = [0.45, 0.6, 0.65], lo = 0.72, hi = 1.12) => {
  const d = n.nx * L[0] + n.ny * L[1] + n.nz * L[2];
  return lo + (hi - lo) * Math.min(1, Math.max(0, d * 0.5 + 0.5));
};

/** Silver-oak / grevillea style shade tree: tall straight trunk (about 1 unit = 1 m tall at scale 1, height `h`), a few thin
 *  limbs and a sparse, feathery canopy of grey-green clumps. One merged geometry with vertex colours. */
export function shadeTreeGeo(seed = 4, h = 9, tint = 0) {
  const rnd = mulberry(seed), parts = [];
  const paint = (geo, col) => {
    const a = new Float32Array(geo.attributes.position.count * 3), c = new THREE.Color(col);
    for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); return g;
  };
  const trunk = new THREE.CylinderGeometry(0.07 * h / 7, 0.2 * h / 7, h * 0.82, 7); trunk.translate(0, h * 0.41, 0); parts.push(paint(trunk, '#4d4033'));
  const nLimb = 4;
  for (let i = 0; i < nLimb; i++) {
    const a = rnd() * 6.28, hh = h * (0.5 + 0.1 * i), L = h * (0.18 + rnd() * 0.12);
    const limb = new THREE.CylinderGeometry(0.03 * h / 7, 0.06 * h / 7, L, 5); limb.translate(0, L / 2, 0); limb.rotateZ(-0.9); limb.rotateY(a); limb.translate(0, hh, 0); parts.push(paint(limb, '#4d4033'));
  }
  // feathery layered crown: many small flattened clumps in a tapering column (silver oak / grevillea), muted grey-greens, lighter on top, shadowed beneath
  const greens = ['#5b6a4c', '#4f5f46', '#6a7659', '#46543f', '#738063'];
  const nBlob = 64, tmp = new THREE.Color(), dn = [];
  const paintShaded = (geo, col, h0, h1) => { // vertical gradient inside the clump + tiny noise
    const a = new Float32Array(geo.attributes.position.count * 3), c = new THREE.Color(col), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const t = Math.min(1, Math.max(0, (p.getY(k) - h0) / Math.max(1e-4, h1 - h0))); const f = 0.62 + 0.5 * t + 0.08 * (rnd() - 0.5); tmp.copy(c).multiplyScalar(f); tmp.lerp(new THREE.Color('#8d9a84'), 0.12 * t); a[k * 3] = tmp.r; a[k * 3 + 1] = tmp.g; a[k * 3 + 2] = tmp.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    const g2 = geo.index ? geo.toNonIndexed() : geo; g2.deleteAttribute('uv'); return g2;
  };
  for (let i = 0; i < nBlob; i++) {
    const r0 = h * (0.034 + rnd() * 0.04);
    const b = new THREE.IcosahedronGeometry(r0, 1), bp = b.attributes.position, v = new THREE.Vector3();
    for (let k = 0; k < bp.count; k++) { v.fromBufferAttribute(bp, k); const d = 1 + 0.35 * snoise(v.x * 9 + i, v.y * 9, v.z * 9); bp.setXYZ(k, v.x * d * 1.25, v.y * d * 0.95, v.z * d * 1.25); }
    b.computeVertexNormals();
    const yy = h * (0.44 + 0.56 * Math.pow(rnd(), 0.85)), tt = (yy / h - 0.46) / 0.54;
    const a = rnd() * 6.28, rr = h * (0.03 + 0.2 * rnd()) * (1 - 0.55 * tt) * (0.55 + 0.6 * Math.sin(Math.min(1, (yy / h - 0.4) * 2.2) * 3.0));
    b.translate(Math.cos(a) * rr, yy, Math.sin(a) * rr);
    parts.push(paintShaded(b, greens[(i + tint) % 5], yy - r0, yy + r0 * 0.6));
  }
  return mergeGeometries(parts);
}
