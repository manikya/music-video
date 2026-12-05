// veranda: teak deck over a misty valley. Layout/marks follow SETS_SPEC.md; PBR timber, tiled roof edge, layered hills.
import * as THREE from 'three';
import { pbr, flat, wbox, polyGeo, puffTexture, snoise, mulberry, projectUV, mergeGeometries } from '../assets.js';
import { ringRange, shadeTreeGeo, smoothstep, bakeLight } from '../terrain.js';

export default function build() {
  const g = new THREE.Group(); g.userData.outdoor = true; // human hair breeze runs only in outdoor sets
  const rnd = mulberry(21);
  const teak = pbr('planks', { color: '#a06a40', roughness: 0.7 });
  const dark = pbr('planks', { color: '#6a4228', roughness: 0.75 });
  const light = pbr('planks', { color: '#b98050', roughness: 0.65 });
  const brass = flat('#b18a3d', { metalness: 0.75, roughness: 0.3 });
  const ceramic = flat('#efe6d6', { roughness: 0.35 });

  // deck x -3..3, z -2.2..2: 13 planks, each with its own UV offset so the grain differs
  for (let i = 0; i < 13; i++) {
    const m = wbox(g, [0.44, 0.08, 4.2], [-2.78 + i * 0.46, 0, -0.1], i % 3 === 0 ? light : i % 2 ? teak : dark, 3);
    m.geometry.translate(0, 0, 0); const uv = m.geometry.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) + i * 0.37, uv.getY(j));
  }
  wbox(g, [6.2, 0.2, 0.3], [0, -0.14, 2.05], dark, 1);       // front fascia
  for (const x of [-2.6, 0, 2.6]) wbox(g, [0.12, 0.2, 4.3], [x, -0.17, -0.1], dark, 1); // joists
  // railing along z = -2.2: posts, balusters, top rail (height 0.95)
  for (let x = -3; x <= 3; x++) wbox(g, [0.08, 0.95, 0.08], [x, 0.47, -2.15], dark, 0.6);
  for (let i = 0; i < 24; i++) { const x = -2.88 + i * 0.25; wbox(g, [0.03, 0.6, 0.03], [x, 0.45, -2.15], teak, 0.4); }
  wbox(g, [6.2, 0.07, 0.12], [0, 0.97, -2.15], dark, 1); wbox(g, [6.2, 0.05, 0.08], [0, 0.12, -2.15], dark, 1);
  // veranda posts (+-2.9, 0, -2.1) up to 2.8 with brackets, beam and overhang strip, tiled roof
  for (const x of [-2.9, 2.9]) { wbox(g, [0.16, 2.8, 0.16], [x, 1.4, -2.1], dark, 0.8); wbox(g, [0.4, 0.1, 0.1], [x, 2.7, -2.1], dark, 0.5); wbox(g, [0.06, 0.4, 0.06], [x - Math.sign(x) * 0.1, 2.55, -2.1], dark, 0.5); wbox(g, [0.3, 0.05, 0.3], [x, 0.03, -2.1], flat('#6a6a68', { roughness: 0.9 }), 1); }
  wbox(g, [6.6, 0.2, 0.5], [0, 2.8, -2.1], dark, 1);
  const roofMat = pbr('roof', { color: '#b0603e', roughness: 0.85, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(polyGeo([[[-3.5, 2.95, -2.7], [3.5, 2.95, -2.7], [3.5, 3.3, -1.3], [-3.5, 3.3, -1.3]]], 1.6), roofMat));
  for (let i = 0; i < 9; i++) { const rg = new THREE.BoxGeometry(0.08, 0.1, 1.5); rg.rotateX(-Math.atan2(0.35, 1.4)); rg.translate(-3.2 + i * 0.8, 3.07, -2.0); g.add(new THREE.Mesh(projectUV(rg, 1), dark)); }

  // small table at (0, 0, -0.8): top at y = 0.72, 0.8 x 0.6
  wbox(g, [0.8, 0.04, 0.6], [0, 0.7, -0.8], teak, 0.8);                  // top surface = 0.72
  wbox(g, [0.7, 0.08, 0.5], [0, 0.64, -0.8], dark, 0.5);
  for (const x of [-0.34, 0.34]) for (const z of [-1.06, -0.54]) wbox(g, [0.05, 0.64, 0.05], [x, 0.32, z], dark, 0.5);
  // two wooden chairs: L at (-0.65, 0, -0.8) facing +X, R at (0.65, 0, -0.8) facing -X (backs on the outer side)
  for (const [cx, dir] of [[-0.65, 1], [0.65, -1]]) {
    wbox(g, [0.5, 0.05, 0.5], [cx, 0.43, -0.8], teak, 0.6);
    for (const dx of [-0.22, 0.22]) for (const dz of [-0.22, 0.22]) wbox(g, [0.045, 0.43, 0.045], [cx + dx, 0.215, -0.8 + dz], dark, 0.4);
    const bx = cx - dir * 0.235;
    for (const dz of [-0.22, 0.22]) wbox(g, [0.045, 0.55, 0.045], [bx, 0.7, -0.8 + dz], dark, 0.4);
    for (const y of [0.62, 0.78, 0.94]) wbox(g, [0.03, 0.08, 0.44], [bx, y, -0.8], teak, 0.4);
    wbox(g, [0.04, 0.05, 0.5], [bx, 1.0, -0.8], dark, 0.4);
  }
  // cups + saucers (-0.15, 0.72, -0.8) and (0.15, 0.72, -0.8), handles, brass tray with a teapot
  for (const x of [-0.15, 0.15]) {
    // hollow lathe cup (outer wall, rim, inner wall, floor) so the tea surface shows inside; 7.5 cm across, 6.5 cm tall
    const cupGeo = new THREE.LatheGeometry([[0, 0], [0.026, 0], [0.031, 0.006], [0.037, 0.03], [0.04, 0.065], [0.0375, 0.067], [0.034, 0.06], [0.03, 0.03], [0.025, 0.012], [0, 0.011]].map(([r, y]) => new THREE.Vector2(r, y)), 28);
    const cup = new THREE.Mesh(cupGeo, ceramic); cup.material = ceramic.clone(); cup.material.side = THREE.DoubleSide; cup.position.set(x, 0.732, -0.8); g.add(cup);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 8, 14, Math.PI), cup.material); handle.position.set(x + 0.038, 0.766, -0.8); handle.rotation.z = -Math.PI / 2; g.add(handle);
    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.0335, 24), flat('#7a3f14', { roughness: 0.12, metalness: 0.2 })); tea.rotation.x = -Math.PI / 2; tea.position.set(x, 0.789, -0.8); g.add(tea);
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.012, 24), ceramic); saucer.position.set(x, 0.726, -0.8); g.add(saucer);
  }
  { const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.025, 28), brass); tray.position.set(0, 0.733, -0.5); tray.scale.z = 0.7; g.add(tray);
    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), ceramic); pot.position.set(0, 0.8, -0.5); pot.scale.y = 0.85; g.add(pot);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.07, 8), ceramic); spout.position.set(0.075, 0.82, -0.5); spout.rotation.z = -0.9; g.add(spout);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), brass); lid.position.set(0, 0.86, -0.5); g.add(lid); }

  // steam: soft sprites rising over each cup, looping in update(t)
  const steam = [], puff = puffTexture();
  for (const x of [-0.15, 0.15]) for (let i = 0; i < 3; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: '#fff', transparent: true, opacity: 0.35, depthWrite: false }));
    s.scale.set(0.07, 0.11, 1); s.position.set(x, 0.95 + i * 0.12, -0.8); s.userData.x0 = x; g.add(s); steam.push([s, i]);
  }

  // valley beyond: soft rolling tea slopes. Smooth-shaded flattened half-ellipsoids (128x48 segments, low-frequency relief only),
  // a tea-row canvas texture (contour rows of bushes follow the latitude lines of the sphere UVs), and every layer tinted toward the
  // haze colour with distance so the far ridges melt into the sky (the scene fog adds the rest).
  const teaTex = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const cx = cv.getContext('2d');
    cx.fillStyle = '#51663a'; cx.fillRect(0, 0, 512, 512);
    const rows = 16, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh, gr = cx.createLinearGradient(0, y, 0, y + rh);
      gr.addColorStop(0, '#7a9150'); gr.addColorStop(0.45, '#667f43'); gr.addColorStop(0.8, '#4a6034'); gr.addColorStop(1, '#40552d'); // lit crown of the bush row, shaded gap
      cx.fillStyle = gr; cx.fillRect(0, y, 512, rh);
    }
    for (let i = 0; i < 5200; i++) { const l = Math.random(); cx.fillStyle = l < 0.5 ? 'rgba(150,190,90,0.18)' : 'rgba(30,60,20,0.2)'; cx.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 1 + Math.random() * 2); } // leaf speckle
    for (let i = 0; i < 7; i++) { cx.fillStyle = 'rgba(230,215,160,0.10)'; cx.fillRect(0, Math.random() * 512, 512, 2 + Math.random() * 4); }  // paths / terraces
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.repeat.set(14, 22); return t;
  })();
  const haze = new THREE.Color('#d6c9a2');
  const hillMats = [0, 1, 2, 3].map((i) => new THREE.MeshStandardMaterial({ map: teaTex, color: new THREE.Color('#ffffff').lerp(haze, [0.25, 0.45, 0.65, 0.82][i]), roughness: 1, metalness: 0, envMapIntensity: 0.35, emissive: haze.clone().multiplyScalar(0.05 * i), flatShading: false }));
  // hills sit in a ring 55-130 m out (bearing 0 = the -z the 05A/05D cameras face; 05B/05C look along +x / -x),
  // so they are behind the railing and well clear of the deck/table. Each layer's crest is ~4 deg above the eye line
  // (eye ~1.1 m), so only the ridge tops show above the railing in the distance.
  const hills = [];
  const K = 6, eyeY = 1.1, crestTan = Math.tan(THREE.MathUtils.degToRad(4));
  for (let i = 0; i < 4; i++) {
    const r = 45 - i * 7, geo = new THREE.SphereGeometry(r, 128, 48, 0, Math.PI * 2, 0, Math.PI / 2), p = geo.attributes.position, v = new THREE.Vector3(), ph = i * 3.7;
    for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j); const d = 1 + 0.05 * snoise(v.x * 0.05 + ph, v.z * 0.05, v.y * 0.04) + 0.02 * snoise(v.x * 0.13, v.z * 0.13 + ph, 1); p.setXYZ(j, v.x * d, v.y * (d + 0.1 * snoise(v.x * 0.03, v.z * 0.03 + ph)), v.z * d); }
    geo.computeVertexNormals();
    const dist = 60 + i * 22, crestY = eyeY + dist * crestTan;
    for (let c = 0; c < K; c++) {
      const bearing = (c / K) * Math.PI * 2 + i * 0.5 + (rnd() - 0.5) * 0.3, d = dist * (0.92 + 0.16 * rnd());
      const cx = Math.sin(bearing) * d, cz = -Math.cos(bearing) * d, cy = crestY - r * 0.25;
      const h = new THREE.Mesh(geo, hillMats[i]); h.scale.set(1.1 + 0.4 * rnd(), 0.25, 1); h.rotation.y = rnd() * Math.PI * 2; h.position.set(cx, cy, cz); g.add(h); hills.push({ m: h, i, cx, cz, r, sx: h.scale.x });
    }
  }
  // ── distant blue mountain ranges behind the hills: unlit + fog:false with baked light and aerial perspective (the scene fog is far too
  // dense at this range to ever show them), three layers growing paler and bluer with distance ──
  {
    const haze = new THREE.Color('#e6e0cc'), cc = new THREE.Color();
    const layers = [
      { R: 560, W: 300, H: 120, seed: 31, lo: '#456b88', hi: '#5f89a6', a: 0.1 },
      { R: 820, W: 420, H: 210, seed: 32, lo: '#6a8eaa', hi: '#88a9c2', a: 0.28 },
      { R: 1150, W: 500, H: 270, seed: 33, lo: '#7f9cb6', hi: '#9cb4c8', a: 0.34 },
    ];
    for (const L of layers) {
      const lo = new THREE.Color(L.lo), hi = new THREE.Color(L.hi);
      const m = ringRange({ R: L.R, width: L.W, H: L.H, seed: L.seed, base: -2, sink: -30, basic: true, step: 12, rows: 12, crest: 0.4,
        colorFn: (v) => {
          cc.copy(lo).lerp(hi, smoothstep(0.1, 0.9, v.hn)).multiplyScalar((0.9 + 0.16 * v.n2) * bakeLight(v, [0.6, 0.4, -0.7], 0.68, 1.1));
          cc.lerp(haze, L.a); return cc.lerp(haze, 1 - smoothstep(0.0, 0.22, v.hn)); // foot of every range dissolves into the horizon haze
        } });
      g.add(m);
    }
  }
  // ── shade trees (silver oak) and estate paths on the near slopes: heights from raycasts down onto the hill meshes ──
  {
    g.updateMatrixWorld(true);
    const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), org = new THREE.Vector3();
    const hit = (hl, x, z) => { org.set(x, 400, z); ray.set(org, down); const r = ray.intersectObject(hl.m, false)[0]; return r ? r.point.y : null; };
    const oakGeo = shadeTreeGeo(9, 12, 1), spots = [], dummy = new THREE.Object3D();
    for (const hl of hills) {
      if (hl.i > 2) continue;
      const n = hl.i === 0 ? 7 : 5;
      for (let k = 0; k < n; k++) {
        const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * hl.r * hl.sx * 0.75, x = hl.cx + Math.cos(a) * rr, z = hl.cz + Math.sin(a) * rr, y = hit(hl, x, z);
        if (y !== null && y > 2) spots.push([x, y, z, 0.8 + rnd() * 0.6, rnd() * 6, hl.i]);
      }
    }
    const oaks = new THREE.InstancedMesh(oakGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.4, fog: false, color: new THREE.Color('#d2d8c2').lerp(haze, 0.14) }) /* fog off: at 60-110 m the golden fog turns the greens to cream, so the haze is baked into the tint */, spots.length);
    spots.forEach(([x, y, z, sc, ry], i) => { dummy.position.set(x, y - 0.3, z); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(sc); dummy.updateMatrix(); oaks.setMatrixAt(i, dummy.matrix); });
    oaks.frustumCulled = false; g.add(oaks);
    // estate paths: pale switchbacks climbing a few of the nearest hills
    const pathMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d6bf94').lerp(haze, 0.25), roughness: 1, envMapIntensity: 0.35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const parts = [];
    for (const hl of hills.filter((q) => q.i < 2)) {
      if (rnd() < 0.35) continue;
      const len = Math.hypot(hl.cx, hl.cz), dx = -hl.cx / len, dz = -hl.cz / len, px = -dz, pz = dx, R0 = hl.r * hl.sx * 0.7, ph = rnd() * 6, pts = [];
      for (let t = 0; t <= 1.001; t += 0.025) {
        const d = R0 * (1 - 0.95 * t), sw = R0 * 0.32 * Math.sin(t * 9 + ph) * (0.25 + 0.75 * t), x = hl.cx + dx * d + px * sw, z = hl.cz + dz * d + pz * sw, y = hit(hl, x, z);
        if (y !== null) pts.push([x, y + 0.08, z]);
      }
      if (pts.length < 6) continue;
      const pos = [], idx = [], wd = 1.5 + 0.02 * len;
      pts.forEach((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], r = pts[Math.max(0, i - 1)], tx = q[0] - r[0], tz = q[2] - r[2], tl = Math.hypot(tx, tz) || 1, sx = -tz / tl, sz = tx / tl;
        pos.push(p[0] + sx * wd, p[1], p[2] + sz * wd, p[0] - sx * wd, p[1], p[2] - sz * wd); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setIndex(idx); pg.computeVertexNormals();
      if (pg.attributes.normal.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } pg.setIndex(idx); pg.computeVertexNormals(); }
      pg.deleteAttribute('normal'); pg.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
      parts.push(pg.toNonIndexed());
    }
    if (parts.length) { const pm = new THREE.Mesh(mergeGeometries(parts), pathMat); pm.frustumCulled = false; g.add(pm); }
  }
  // far ridge silhouette to meet the horizon
  const far = new THREE.Mesh(new THREE.SphereGeometry(120, 48, 16), flat('#d6c9a2', { roughness: 1 })); far.scale.set(2.2, 0.16, 1); far.position.set(0, -22, -230); g.add(far);

  return {
    group: g,
    update(t) {
      steam.forEach(([s, i]) => {
        const a = (t * 0.3 + i * 0.2) % 1;
        s.position.y = 0.8 + a * 0.35;
        s.position.x = s.userData.x0 + 0.02 * Math.sin(t * 1.3 + i * 2);
        s.scale.set(0.05 + a * 0.08, 0.08 + a * 0.1, 1);
        s.material.opacity = 0.45 * Math.sin(Math.PI * a);
      });
    },
    marks: {
      tableTop: new THREE.Vector3(0, 0.72, -0.8),
      chairL: new THREE.Vector3(-0.65, 0, -0.8),
      chairR: new THREE.Vector3(0.65, 0, -0.8),
      cupL: new THREE.Vector3(-0.15, 0.72, -0.8),
      cupR: new THREE.Vector3(0.15, 0.72, -0.8),
    },
    options: {},
  };
}
