// tea_path: misty estate footpath. Layout/marks follow SETS_SPEC.md; textured hillside, instanced tea hedges and shade trees.
import * as THREE from 'three';
import { pbr, flat, groundUV, mergeGeometries, mergeVertices, projectUV, snoise, mulberry, rockGeometry } from '../assets.js';
import { ringRange, shadeTreeGeo, smoothstep } from '../terrain.js';

// rolling hillside height: flat (y = 0) within 1.5 m of the path (z = 0), +-1.5 m elsewhere
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const hillY = (x, z) => 1.5 * Math.sin(x * 0.07) * Math.cos(z * 0.12) * sm(1.5, 4.5, Math.abs(z)) * (Math.abs(z) < 1.5 ? 0 : 1);
// hill-country valley: the land rises to a ~14 m terrace on both sides of the path, starting 10 m out (so the path area and every mark stay as before)
const rise = (x, z) => { const a = Math.abs(z); return 14 * sm(10, 75, a) + 3 * snoise(x * 0.02 + 3, z * 0.03) * sm(12, 50, a) + 5 * snoise(x * 0.01, z * 0.012 + 2) * sm(75, 130, a); };
export const teaH = (x, z) => hillY(x, z) + rise(x, z);

// tea-leaf texture: dense overlapping leaf flecks in several greens with dark gaps (tile ~0.5 m); also drives a bump map
let _leafTex;
function leafTexture() {
  if (_leafTex) return _leafTex;
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d'), rnd = mulberry(77);
  cx.fillStyle = '#6a7a52'; cx.fillRect(0, 0, S, S);
  const greens = ['#8aa060', '#74904c', '#5e7c3e', '#9db26c', '#4a6a34', '#34502a'];
  for (let n = 0; n < 2600; n++) {
    const x = rnd() * S, y = rnd() * S, a = rnd() * 6.283, l = 5 + rnd() * 9, w = 2.2 + rnd() * 3;
    cx.fillStyle = greens[Math.floor(rnd() * greens.length)]; cx.globalAlpha = 0.55 + rnd() * 0.45;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const X = x + dx, Y = y + dy; if (X < -20 || X > S + 20 || Y < -20 || Y > S + 20) continue; cx.save(); cx.translate(X, Y); cx.rotate(a); cx.beginPath(); cx.ellipse(0, 0, l, w, 0, 0, 6.283); cx.fill(); cx.restore(); }
  }
  cx.globalAlpha = 0.5; cx.fillStyle = '#1c2a16'; for (let n = 0; n < 260; n++) { const x = rnd() * S, y = rnd() * S; cx.beginPath(); cx.arc(x, y, 1.5 + rnd() * 3.5, 0, 6.283); cx.fill(); } // gaps between shoots
  _leafTex = new THREE.CanvasTexture(cv); _leafTex.wrapS = _leafTex.wrapT = THREE.RepeatWrapping; _leafTex.colorSpace = THREE.SRGBColorSpace; _leafTex.anisotropy = 8;
  return _leafTex;
}
const leafMaterial = () => new THREE.MeshStandardMaterial({ map: leafTexture(), bumpMap: leafTexture(), bumpScale: 1.2, vertexColors: true, roughness: 0.88, metalness: 0, envMapIntensity: 0.5 });

export default function build(ctx) {
  const { rng } = ctx;
  const g = new THREE.Group(); g.userData.outdoor = true; // human hair breeze runs only in outdoor sets
  const lowQ = ctx.quality === 'low';

  // ground: grass PBR, finer grid so the flat strip beside the path is real
  const ground = new THREE.PlaneGeometry(300, 80, lowQ ? 150 : 300, lowQ ? 40 : 80);
  ground.rotateX(-Math.PI / 2);
  { const p = ground.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color('#7d8c52'), b = new THREE.Color('#566a3a'), c = new THREE.Color(), outerC = new THREE.Color('#52663a');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i); p.setY(i, teaH(x, z));
      c.copy(a).lerp(b, 0.5 + 0.5 * snoise(x * 0.09, z * 0.11)).multiplyScalar(0.85 + 0.2 * snoise(x * 0.5, z * 0.45));
      c.lerp(outerC, smoothstep(0.55, 1, Math.max(Math.abs(x) / 150, Math.abs(z) / 40))); // melt into the outer hillside colour so the plane edge is invisible
      col.set([c.r, c.g, c.b], i * 3);
    }
    ground.setAttribute('color', new THREE.BufferAttribute(col, 3)); ground.computeVertexNormals(); groundUV(ground, 3); }
  g.add(new THREE.Mesh(ground, pbr('grass', { vertexColors: true, roughness: 1, normalScale: 1.2 })));

  // outer hillside to hide the edge: the same valley profile continued out, softly rolling
  const outer = new THREE.PlaneGeometry(900, 700, lowQ ? 90 : 150, lowQ ? 70 : 120); outer.rotateX(-Math.PI / 2);
  { const p = outer.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color('#5f7040'), b = new THREE.Color('#44592f'), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, teaH(x, z) - 0.5); c.copy(a).lerp(b, 0.5 + 0.5 * snoise(x * 0.03, z * 0.03)); col.set([c.r, c.g, c.b], i * 3); }
    outer.setAttribute('color', new THREE.BufferAttribute(col, 3)); outer.computeVertexNormals(); groundUV(outer, 6); }
  g.add(new THREE.Mesh(outer, pbr('grass', { vertexColors: true, roughness: 1 })));
  // far plateau: the same valley profile out to +-1600 m on a coarse grid, so the outer hillside never ends in an edge against the sky
  { const far = new THREE.PlaneGeometry(3200, 3200, lowQ ? 64 : 110, lowQ ? 64 : 110); far.rotateX(-Math.PI / 2);
    const p = far.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color('#4d5f3a');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, teaH(x, z) - 1.2); col.set([c.r, c.g, c.b], i * 3); }
    far.setAttribute('color', new THREE.BufferAttribute(col, 3)); far.computeVertexNormals();
    g.add(new THREE.Mesh(far, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))); }
  // ridge lines beyond the terrace: unlit, baked aerial perspective: fog-coloured foot, crest a shade deeper and greener, higher spurs lighter with distance
  {
    const fogC = new THREE.Color('#cdd5c6'), cc = new THREE.Color();
    for (const [R, W, H, seed, crestHex, lerpFar] of [[330, 260, 24, 11, '#7f9582', 0.0], [560, 300, 52, 12, '#9db0a2', 0.15]]) {
      const crest = new THREE.Color(crestHex);
      g.add(ringRange({ cx: 0, cz: 0, R, width: W, H, seed, basic: true, step: 12, rows: 12, base: -8, sink: -12,
        colorFn: (v) => cc.copy(fogC).lerp(crest, smoothstep(0.03, 0.55, v.hn) * (1 - lerpFar)).multiplyScalar(0.96 + 0.08 * v.n2 + 0.05 * (0.5 - v.slope * 4)) }));
    }
  }

  // path: red laterite strip, 0.8 m wide, with worn muddy edges; slight S-curve only beyond |x| > 15 (kept straight here)
  const pathG = new THREE.PlaneGeometry(300, 0.8, 300, 1); pathG.rotateX(-Math.PI / 2);
  { const p = pathG.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.02 + 0.015 * snoise(p.getX(i) * 1.7, 2)); groundUV(pathG, 1.4); }
  g.add(new THREE.Mesh(pathG, pbr('laterite', { color: '#a06a4a', roughness: 0.95, normalScale: 1.3 })));
  const edgeG = new THREE.PlaneGeometry(300, 1.5, 300, 1); edgeG.rotateX(-Math.PI / 2);
  { const p = edgeG.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.012); groundUV(edgeG, 1.6, [3, 0]); }
  g.add(new THREE.Mesh(edgeG, pbr('laterite', { color: '#6e5a40', roughness: 1, transparent: true, opacity: 0.75, depthWrite: false })));

  // tea hedges beside the path: continuous trimmed rows (one ribbon mesh per side), 1.0 m wide at the shoulders with a flat plucking table on top,
  // clump-scale and leaf-scale irregularity on the surface, dark shaded gaps between rows, new yellow-green flush on the tips.
  const o = new THREE.Object3D(), c = new THREE.Color();
  {
    const rowsN = lowQ ? 5 : 7, STEP = lowQ ? 0.3 : 0.2, SEC = 13, X0 = -100, X1 = 100;
    const pos = [], col = [], uv = [], idx = [];
    const flush = new THREE.Color('#8fae48'), leaf = new THREE.Color('#4d7632'), deep = new THREE.Color('#2a4a24'), shade = new THREE.Color('#14240f');
    for (const side of [-1, 1]) for (let r = 0; r < rowsN; r++) {
      const zAt = (x) => side * (1.5 + r * 1.35 + 0.1 * Math.sin(x * 0.05 + r * 1.7 + side) + 0.05 * snoise(x * 0.1, r * 3 + side));
      const hw = 0.46 + 0.04 * Math.sin(r * 2.1 + side), v0 = pos.length / 3;
      const nCol = Math.floor((X1 - X0) / STEP);
      for (let i = 0; i <= nCol; i++) {
        const x = X0 + i * STEP, zc = zAt(x), zn = zAt(x + 0.3) - zAt(x - 0.3), tl = Math.hypot(0.6, zn), sx = -zn / tl, sz = 0.6 / tl;
        let arc = 0, py0 = 0;
        const tableH = 0.72 + 0.05 * snoise(x * 0.15 + r * 5, side * 2) + (r === 0 ? -0.05 : 0);   // pruned height drifts slowly along the row
        for (let j = 0; j < SEC; j++) {
          const a = -1 + (2 * j) / (SEC - 1), off = a * hw, px = x + sx * off, pz = zc + sz * off;
          const aa = Math.abs(a), shoulder = Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, aa - 0.55) / 0.45, 2.2)), 0.7); // flat table, rounded shoulders, vertical-ish sides
          const clump = 0.045 * snoise(x * 2.1 + r * 7, a * 1.6, side) + 0.035 * snoise(x * 6.5, a * 4 + r, 3 + side) + 0.018 * snoise(x * 17, a * 9, 8); // shoots and leaf tufts
          const sag = -0.03 * Math.abs(snoise(x * 0.9 + r, 11)) ;                                          // a missing/short patch now and then
          const y = hillY(px, pz) + 0.05 + (tableH + clump + sag) * shoulder - 0.04 * (1 - shoulder);
          pos.push(px, y, pz); if (j > 0) arc += Math.hypot(hw * 2 / (SEC - 1), y - py0); py0 = y;
          const n = 0.5 + 0.5 * snoise(x * 0.9 + r * 3, a * 2, 5 + side), tip = Math.min(1, Math.max(0, (shoulder - 0.55) / 0.45)) * (0.55 + 0.45 * Math.max(0, snoise(x * 3.2, a * 3, 9)));
          c.copy(deep).lerp(leaf, Math.min(1, shoulder * 1.2)).lerp(flush, tip * (0.25 + 0.6 * n)).lerp(shade, (1 - shoulder) * 0.6);
          col.push(c.r, c.g, c.b);
          uv.push(x / 1.6, arc / 1.6 + r * 0.37);
        }
        if (i > 0) for (let j = 0; j < SEC - 1; j++) { const a0 = v0 + (i - 1) * SEC + j, b0 = a0 + 1, c0 = a0 + SEC, d0 = c0 + 1; if (side > 0) idx.push(a0, c0, b0, b0, c0, d0); else idx.push(a0, b0, c0, b0, d0, c0); }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    if (geo.attributes.normal.getY(Math.floor(geo.attributes.position.count / 2) + 6) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } geo.setIndex(idx); geo.computeVertexNormals(); }
    g.add(new THREE.Mesh(geo, leafMaterial()));
    // leaf tufts on the plucking tables of the nearest rows: small fans of tilted leaves give the top a ragged, leafy silhouette and sun sparkle
    {
      const lf = (len, wid, tilt, yaw) => { // one bent diamond leaf growing up and out from the origin
        const pg = new THREE.BufferGeometry(), v = [0, 0, 0, -wid, len * 0.35, 0, wid, len * 0.35, 0, 0, len, 0];
        pg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute([0.45, 0.6, 0.35, 0.8, 0.95, 0.6, 0.8, 0.95, 0.6, 1, 1, 0.8], 3)); pg.setIndex([0, 2, 1, 1, 2, 3]);
        pg.rotateX(tilt); pg.rotateY(yaw); return pg.toNonIndexed();
      };
      const fan = mergeGeometries([0, 1, 2, 3, 4].map((k) => lf(0.085 + 0.02 * (k % 2), 0.026, 0.55 + 0.35 * ((k * 7) % 3) / 2, (k / 5) * 6.283 + 0.4 * k))); fan.computeVertexNormals();
      const nearRows = lowQ ? 2 : 4, XT0 = -20, XT1 = 20, per = lowQ ? 60 : 150, cnt = Math.floor((XT1 - XT0) * 0.9 * per);
      const n = 2 * nearRows * cnt;
      const tuft = new THREE.InstancedMesh(fan, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), n), tc = new THREE.Color();
      const greensT = ['#4f8a34', '#5f9a3c', '#3e7430', '#76a844', '#8cb84a'];
      let k2 = 0;
      for (const side of [-1, 1]) for (let r = 0; r < nearRows; r++) {
        const zAt = (x) => side * (1.5 + r * 1.35 + 0.1 * Math.sin(x * 0.05 + r * 1.7 + side) + 0.05 * snoise(x * 0.1, r * 3 + side));
        for (let i = 0; i < cnt; i++) {
          const x = XT0 + rng() * (XT1 - XT0), a = (rng() * 2 - 1) * 0.82, zc = zAt(x), hw = 0.46 + 0.04 * Math.sin(r * 2.1 + side);
          const tableH = 0.72 + 0.05 * snoise(x * 0.15 + r * 5, side * 2) + (r === 0 ? -0.05 : 0), aa = Math.abs(a);
          const shoulder = Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, aa - 0.55) / 0.45, 2.2)), 0.7);
          const px = x, pz = zc + a * hw, clump = 0.045 * snoise(x * 2.1 + r * 7, a * 1.6, side) + 0.035 * snoise(x * 6.5, a * 4 + r, 3 + side);
          o.position.set(px, hillY(px, pz) + 0.05 + (tableH + clump) * shoulder - 0.01, pz); o.rotation.set(0, rng() * 6.28, 0); const sc = 0.7 + rng() * 0.8; o.scale.set(sc, sc * (0.7 + rng() * 0.6), sc); o.updateMatrix();
          tuft.setMatrixAt(k2, o.matrix); tuft.setColorAt(k2, tc.set(greensT[Math.floor(rng() * greensT.length)]).multiplyScalar(0.8 + rng() * 0.4)); k2++;
        }
      }
      tuft.count = k2; tuft.frustumCulled = false; g.add(tuft);
      // a few untrimmed tea shrubs (1.1-1.5 m) at the path edge for foreground depth in the close shots: dark leaf mass + dense fans on a dome
      const wild = [[4.4, 1.18, 1.35], [14, 1.1, 1.3], [-14, -1.1, 1.4]];
      const per2 = lowQ ? 250 : 700, wt = new THREE.InstancedMesh(fan, tuft.material, wild.length * per2);
      const mass = new THREE.IcosahedronGeometry(1, 2), mp = mass.attributes.position, mv = new THREE.Vector3(); mass.deleteAttribute('uv');
      for (let i = 0; i < mp.count; i++) { mv.fromBufferAttribute(mp, i); const d = 1 + 0.22 * snoise(mv.x * 2.5, mv.y * 2.5, mv.z * 2.5); mp.setXYZ(i, mv.x * d, mv.y * d, mv.z * d); }
      mass.computeVertexNormals();
      const mm = new THREE.InstancedMesh(mass, new THREE.MeshStandardMaterial({ color: '#2d5a28', roughness: 0.95 }), wild.length);
      let kw = 0;
      wild.forEach(([wx, wz, wh], wi) => {
        const rr = 0.5 + 0.1 * (wi % 3), hy = hillY(wx, wz);
        o.position.set(wx, hy + wh * 0.5, wz); o.rotation.set(0, wi * 1.7, 0); o.scale.set(rr * 0.9, wh * 0.5, rr * 0.9); o.updateMatrix(); mm.setMatrixAt(wi, o.matrix);
        for (let i = 0; i < per2; i++) {
          const th = rng() * 6.283, ph = Math.acos(rng() * 0.95), q = 0.85 + rng() * 0.2; // upper dome only
          o.position.set(wx + Math.sin(ph) * Math.cos(th) * rr * q, hy + wh * 0.5 + Math.cos(ph) * wh * 0.5 * q, wz + Math.sin(ph) * Math.sin(th) * rr * q);
          o.rotation.set(0, rng() * 6.28, 0); const sc = 0.7 + rng() * 0.6; o.scale.set(sc, sc, sc); o.updateMatrix();
          wt.setMatrixAt(kw, o.matrix); wt.setColorAt(kw, tc.set(greensT[Math.floor(rng() * greensT.length)]).multiplyScalar(0.75 + rng() * 0.4)); kw++;
        }
      });
      wt.count = kw; wt.frustumCulled = false; mm.frustumCulled = false; g.add(mm, wt);
    }
    // dark soil strips in the row gaps (under the bushes, so the gaps read as shade, not lawn)
    const soil = new THREE.PlaneGeometry(200, 0.5, 2, 1); soil.rotateX(-Math.PI / 2);
    for (const side of [-1, 1]) for (let r = 0; r <= rowsN; r++) { const sg = soil.clone(); sg.translate(0, 0, side * (1.5 + (r - 0.5) * 1.35)); const p = sg.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, hillY(p.getX(k), p.getZ(k)) + 0.02); g.add(new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: '#2a2018', roughness: 1 }))); }
  }

  // contour tea rows on the terraces: continuous trimmed hedges (one merged ribbon mesh) following slow warps of the slope
  {
    const SEC = 7, pos = [], col = [], uv = [], idx = [], top = new THREE.Color('#5d8238'), mid = new THREE.Color('#3f6430'), low = new THREE.Color('#1f351d'), cc = new THREE.Color();
    const xs = []; for (let x = -150; x <= 150.01; x += 1.0) xs.push(x);
    const rowsPerSide = lowQ ? 20 : 31;
    for (const side of [-1, 1]) for (let k = 0; k < rowsPerSide; k++) {
      if (k % 9 === 8) continue; // a picking path between blocks
      const base0 = 12.6 + k * 1.45, wk = 0.35 + 0.65 * Math.min(1, k / 8);
      const zAt = (x) => side * (base0 + wk * (2.6 * snoise(x * 0.04 + side * 7, 1.3) + 0.8 * snoise(x * 0.11 + 2, side * 3)));
      const v0 = pos.length / 3;
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i], zc = zAt(x), zn = zAt(x + 0.5) - zAt(x - 0.5), tl = Math.hypot(1, zn), sx = -zn / tl, sz = 1 / tl; // horizontal normal of the row
        for (let j = 0; j < SEC; j++) {
          const a = -1 + (2 * j) / (SEC - 1), off = a * 0.6, px = x + sx * off, pz = zc + sz * off;
          const prof = Math.pow(Math.max(0, 1 - a * a), 0.55), bump = 0.06 * snoise(x * 2.3 + k, a * 2, side) + 0.04 * snoise(x * 5, k * 3, 2);
          pos.push(px, teaH(px, pz) - 0.04 + (0.62 + bump) * prof, pz);
          const n = 0.5 + 0.5 * snoise(x * 0.8 + k * 2, side, 5);
          cc.copy(low).lerp(mid, smoothstep(0, 0.55, prof)).lerp(top, smoothstep(0.55, 1, prof) * (0.45 + 0.55 * n)); col.push(cc.r, cc.g, cc.b);
          uv.push(x / 2.4, (a * 0.5 + 0.5) * 0.4 + k * 0.37);
        }
        if (i > 0) for (let j = 0; j < SEC - 1; j++) { const a0 = v0 + (i - 1) * SEC + j, b0 = a0 + 1, c0 = a0 + SEC, d0 = c0 + 1; if (side > 0) idx.push(a0, c0, b0, b0, c0, d0); else idx.push(a0, b0, c0, b0, d0, c0); }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    if (geo.attributes.normal.getY(Math.floor(pos.length / 6)) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } geo.setIndex(idx); geo.computeVertexNormals(); }
    g.add(new THREE.Mesh(geo, leafMaterial()));
  }

  // shade trees: silver-oak / grevillea (terrain.js shadeTreeGeo): a slimmer, taller variant scattered near the path plus bigger oaks on the terraces, instanced
  {
    const treeGeo = shadeTreeGeo(4, 8.5, 1), treeSpots = [];
    for (let i = 0; i < 30; i++) { const x = -110 + rng() * 220, z = (rng() < 0.5 ? -1 : 1) * (10 + rng() * 30); treeSpots.push([x, z]); }
    const trees = new THREE.InstancedMesh(treeGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), treeSpots.length);
    treeSpots.forEach(([x, z], i) => { o.position.set(x, teaH(x, z) - 0.1, z); o.rotation.set((rng() - 0.5) * 0.06, rng() * 6, (rng() - 0.5) * 0.06); const s = 0.9 + rng() * 0.5; o.scale.set(s, s, s); o.updateMatrix(); trees.setMatrixAt(i, o.matrix); });
    g.add(trees);
  }
  { const oakGeo = shadeTreeGeo(7, 11, 0), oakSpots = [];
    for (let i = 0; i < 56; i++) { const x = -140 + rng() * 280, z = (rng() < 0.5 ? -1 : 1) * (11 + rng() * 50); oakSpots.push([x, z]); }
    const oaks = new THREE.InstancedMesh(oakGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), oakSpots.length);
    oakSpots.forEach(([x, z], i) => { o.position.set(x, teaH(x, z) - 0.15, z); o.rotation.set((rng() - 0.5) * 0.05, rng() * 6, (rng() - 0.5) * 0.05); const s = 0.8 + rng() * 0.55; o.scale.set(s, s, s); o.updateMatrix(); oaks.setMatrixAt(i, o.matrix); });
    g.add(oaks); }
  // rocky outcrops half-buried in the terraces
  { const rg = [rockGeometry(41, 2), rockGeometry(57, 2)], spots = [[-34, 15], [-33, 17], [-35.5, 13.5], [-8, -16], [-6.5, -17], [19, 21], [21, 20], [38, -19], [40, -18], [37, -21.5], [-50, -24], [10, 33], [-20, 29], [52, 27], [-12, -34]];
    const rm = pbr('rock', { color: '#7d7a70', roughness: 1, normalScale: 1.2 });
    rg.forEach((geo, gi) => { const list = spots.filter((_, i) => i % 2 === gi), im = new THREE.InstancedMesh(geo, rm, list.length);
      list.forEach(([x, z], i) => { const sc = 0.9 + rng() * 1.8; o.position.set(x, teaH(x, z) + sc * 0.1, z); o.rotation.set(0, rng() * 6, 0); o.scale.set(sc * 1.3, sc * 0.9, sc); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
      g.add(im); }); }
  // a few stones / tufts along the path edge
  { const st = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), pbr('rock', { color: '#8a8070', roughness: 1 }), 40);
    for (let i = 0; i < 40; i++) { const x = -48 + rng() * 96, z = (rng() < 0.5 ? -1 : 1) * (0.55 + rng() * 0.5), s = 0.04 + rng() * 0.09; o.position.set(x, 0.02, z); o.rotation.set(rng() * 3, rng() * 3, 0); o.scale.set(s * 1.4, s, s); o.updateMatrix(); st.setMatrixAt(i, o.matrix); }
    g.add(st); }

  return {
    group: g,
    update() {},
    marks: {
      pathLeft: new THREE.Vector3(-12, 0, 0),
      pathRight: new THREE.Vector3(12, 0, 0),
      passPoint: new THREE.Vector3(0, 0, 0),
    },
    options: {},
  };
}
