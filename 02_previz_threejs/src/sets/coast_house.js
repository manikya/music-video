// His house on the headland (coast set): a modest Sri Lankan coastal house.
// Hip roof of half-round clay tiles (instanced), lime-washed plaster walls with damp at the base, front veranda with round white pillars,
// a low parapet and steps, louvred shutters + window bars, a coconut-wood/tin side shed, a frangipani, pots, a clothes line.
// The footprint (x 40..50, z 4..12, ground y 25) and the lit window (40, 26.6, 8) on the -X wall are exactly as in SETS_SPEC.md.
import * as THREE from 'three';
import { pbr, flat, projectUV, polyGeo, hipFaces, mergeGeometries, snoise, mulberry } from '../assets.js';

const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function buildHouse(g, { lowQ = false } = {}) {
  const rnd = mulberry(1187);
  const GY = 25; // headland top
  // ── materials ─────────────────────────────────────────────────────────────
  const wallMat = pbr('plaster', { color: '#ffffff', roughness: 1, vertexColors: true, normalScale: 1.3 });
  const whiteMat = pbr('plaster', { color: '#e9e1d0', roughness: 1, normalScale: 1.2 });
  const timber = pbr('planks', { color: '#6a4a30', roughness: 0.8 });
  const doorWood = pbr('planks', { color: '#5a3820', roughness: 0.7 });
  const shutterMat = pbr('planks', { color: '#7aa192', roughness: 0.75, emissive: '#2a4a40', emissiveIntensity: 0.22 }); // faded teal-green painted louvres, lifted so they still read at blue hour (albedo + a small self-fill)
  const stone = pbr('rock', { color: '#8a8a8a' });
  const floorTile = pbr('terracotta', { color: '#b88a70', roughness: 0.8 });
  const iron = flat('#1c1c1e', { metalness: 0.6, roughness: 0.5 });
  const brass = flat('#b18a3d', { metalness: 0.75, roughness: 0.35 });
  const darkGlass = new THREE.MeshStandardMaterial({ color: '#10161c', roughness: 0.15, metalness: 0.3 });
  const roofBase = pbr('roof', { color: '#7a4232', roughness: 0.9, side: THREE.DoubleSide });
  const shedWood = pbr('planks', { color: '#4a3a2c', roughness: 0.95 });
  const tinBase = flat('#6d6f6c', { metalness: 0.5, roughness: 0.6, side: THREE.DoubleSide });
  const leafMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });

  // ── geometry accumulation (one merged mesh per material) ─────────────────
  const acc = new Map();
  const put = (mat, geo) => { if (!acc.has(mat)) acc.set(mat, []); acc.get(mat).push(geo); };
  const I = new THREE.Matrix4();
  const box = (mat, [w, h, d], [x, y, z], o = {}) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    if (o.rx || o.ry || o.rz) geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)));
    geo.translate(x, y, z);
    if (o.M) geo.applyMatrix4(o.M);
    put(mat, projectUV(geo, o.tile ?? 1));
  };
  const cyl = (mat, rt, rb, h, [x, y, z], o = {}) => {
    const geo = new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 14, 1, o.open ?? false);
    if (o.rx || o.rz) geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx || 0, 0, o.rz || 0)));
    geo.translate(x, y, z);
    if (o.M) geo.applyMatrix4(o.M);
    put(mat, projectUV(geo, o.tile ?? 1));
  };
  const lm = (px, py, pz, yaw) => new THREE.Matrix4().makeTranslation(px, py, pz).multiply(new THREE.Matrix4().makeRotationY(yaw));

  // lime-washed box with damp / mildew at the base and rain streaks, via vertex colours (world-space noise)
  const lime = new THREE.Color('#dcd3be'), damp = new THREE.Color('#8e8a74'), moss = new THREE.Color('#5f6a4c'), dirt = new THREE.Color('#7a6c58'), c = new THREE.Color();
  const limeBox = (size, [x, y, z], seg, baseY = GY, mat = wallMat) => {
    const geo = new THREE.BoxGeometry(size[0], size[1], size[2], ...seg);
    geo.translate(x, y, z);
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), top = y + size[1] / 2;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), h = py - baseY;
      const n1 = 0.5 + 0.5 * snoise(px * 1.1 + pz * 0.9, pz * 1.3 - px * 0.4, 2);
      const dk = 1 - sm(0.15, 0.55 + 0.55 * n1, h);                       // damp rising from the ground, ragged tide line
      c.copy(lime).lerp(damp, dk * 0.8);
      const mk = (1 - sm(0.0, 0.35 + 0.2 * n1, h)) * sm(0.35, 0.7, 0.5 + 0.5 * snoise(px * 2.3, pz * 2.1, 9)); // mildew near the ground
      c.lerp(moss, mk * 0.55);
      c.lerp(dirt, (1 - sm(0, 0.25, h)) * 0.35);                          // splash
      const streak = Math.pow(0.5 + 0.5 * snoise(px * 3.2 + pz * 3.2, py * 0.15, 1), 3);
      c.multiplyScalar((1 - 0.17 * streak * sm(top - 2.2, top - 0.1, py)) * (0.94 + 0.1 * snoise(px * 0.9, pz * 0.9 + py * 0.5, 4)) * (1 - 0.1 * sm(top - 0.5, top, py)));
      col.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    put(mat, projectUV(geo, 3));
  };

  // ── main block ────────────────────────────────────────────────────────────
  limeBox([10, 4.5, 8], [45, 27.25, 8], lowQ ? [24, 10, 20] : [36, 16, 28]);
  box(stone, [10.3, 0.5, 8.3], [45, 25.25, 8], { tile: 2 });                       // plinth
  box(timber, [12, 0.16, 10], [45, 29.45, 8], { tile: 1.5 });                       // soffit under the eaves
  // fascia boards round the eaves (whitewashed timber)
  for (const z of [3, 13]) box(whiteMat, [12.1, 0.2, 0.05], [45, 29.52, z]);
  for (const x of [39, 51]) box(whiteMat, [0.05, 0.2, 10.1], [x, 29.52, 8]);

  // roof: textured base + instanced half-round tiles + ridge and hip caps
  g.add(new THREE.Mesh(polyGeo(hipFaces(45, 8, 29.5, 12, 10, 2.5, 5), 1.6), roofBase));
  const ribGeo = (() => { const gg = new THREE.CylinderGeometry(1, 1, 1, 7, 1, true, Math.PI / 2, Math.PI); gg.rotateX(Math.PI / 2); gg.translate(0, 0, 0.5); return gg; })();
  const ribs = []; // { M: Matrix4, col: Color }
  const roofCols = ['#a95f3c', '#a15838', '#b06a45', '#985333', '#80684c'].map((s) => new THREE.Color(s));
  const V = (a) => new THREE.Vector3(...a);
  const basisM = (X, Y, Z, pos, sx, sy, sz) => new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(pos).multiply(new THREE.Matrix4().makeScale(sx, sy, sz));
  /** Tile ribs on a planar face: eave edge E0->E1, ridge edge R0->R1 (R0 == R1 for a hip apex). */
  const slopeRibs = (E0, E1, R0, R1, spacing, rad, cols = roofCols, lift = 0.01) => {
    E0 = V(E0); E1 = V(E1); R0 = V(R0); R1 = V(R1);
    const e = E1.clone().sub(E0), W = e.length(); e.normalize();
    const eM = E0.clone().add(E1).multiplyScalar(0.5), rM = R0.clone().add(R1).multiplyScalar(0.5);
    const s = rM.clone().sub(eM), L = s.length(); s.normalize();
    const rw = R1.distanceTo(R0) / 2;
    const Y = new THREE.Vector3().crossVectors(e, s).normalize(); if (Y.y < 0) Y.negate();
    const X = new THREE.Vector3().crossVectors(Y, s);
    for (let uc = -W / 2 + spacing / 2; uc < W / 2; uc += spacing) {
      const a = Math.abs(uc);
      const len = a <= rw ? L : L * Math.max(0, (W / 2 - a) / (W / 2 - rw));
      if (len < 0.25) continue;
      const pos = eM.clone().addScaledVector(e, uc).addScaledVector(Y, lift).addScaledVector(s, -0.04);
      ribs.push({ M: basisM(X, Y, s, pos, rad, rad, len + 0.04), col: cols[Math.floor(rnd() * cols.length)] });
    }
  };
  const mainSp = 0.2, mainR = 0.062;
  slopeRibs([39, 29.5, 13], [51, 29.5, 13], [42.5, 32, 8], [47.5, 32, 8], mainSp, mainR);
  slopeRibs([51, 29.5, 3], [39, 29.5, 3], [47.5, 32, 8], [42.5, 32, 8], mainSp, mainR);
  slopeRibs([51, 29.5, 13], [51, 29.5, 3], [47.5, 32, 8], [47.5, 32, 8], mainSp, mainR);
  slopeRibs([39, 29.5, 3], [39, 29.5, 13], [42.5, 32, 8], [42.5, 32, 8], mainSp, mainR);
  // caps along the ridge and the four hips (bigger half-rounds)
  const capCols = [new THREE.Color('#8f4f33'), new THREE.Color('#9c5a3a')];
  const cap = (A, B, rad = 0.15) => {
    A = V(A); B = V(B); const Z = B.clone().sub(A), len = Z.length(); Z.normalize();
    const Yp = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3().crossVectors(Yp, Z).normalize(), Y = new THREE.Vector3().crossVectors(Z, X);
    ribs.push({ M: basisM(X, Y, Z, A.addScaledVector(Y, 0.02), rad, rad, len), col: capCols[Math.floor(rnd() * 2)] });
  };
  cap([42.4, 32.0, 8], [47.6, 32.0, 8], 0.17);
  cap([51, 29.52, 13], [47.5, 32, 8]); cap([51, 29.52, 3], [47.5, 32, 8]); cap([39, 29.52, 13], [42.5, 32, 8]); cap([39, 29.52, 3], [42.5, 32, 8]);

  // veranda lean-to roof (+z side), same tiles
  const vz0 = 12.0, vz1 = 14.4, vy0 = 29.35, vy1 = 28.85;
  g.add(new THREE.Mesh(polyGeo([[[39.8, vy1, vz1], [50.2, vy1, vz1], [50.2, vy0, vz0], [39.8, vy0, vz0]]], 1.6), roofBase));
  slopeRibs([39.8, vy1, vz1], [50.2, vy1, vz1], [39.8, vy0, vz0], [50.2, vy0, vz0], mainSp, mainR);
  box(whiteMat, [10.4, 0.14, 0.06], [45, vy1 - 0.02, vz1 + 0.03]);                       // fascia
  box(timber, [10.4, 0.28, 0.3], [45, 28.8, 13.6]);                                       // beam on the pillars

  // ── veranda: floor, parapet, round pillars, steps ────────────────────────
  limeBox([10.8, 0.55, 1.8], [45, 25.275, 12.9], [20, 2, 4], GY);
  box(floorTile, [10.6, 0.05, 1.7], [45, 25.575, 12.9], { tile: 1.2 });
  const parapet = (cx, w) => { limeBox([w, 0.8, 0.22], [cx, 26.0, 13.6], [Math.max(2, Math.round(w / 0.3)), 3, 1], 25.6); box(whiteMat, [w + 0.08, 0.06, 0.32], [cx, 26.43, 13.6]); };
  parapet(42.25, 3.5); parapet(47.75, 3.5);
  for (const sx of [40.5, 49.5]) { limeBox([0.22, 0.8, 1.6], [sx, 26.0, 12.8], [1, 3, 4], 25.6); box(whiteMat, [0.32, 0.06, 1.7], [sx, 26.43, 12.8]); }
  const pillar = (x, yBase) => {
    const hTop = 28.65, h = hTop - yBase - 0.3;
    box(whiteMat, [0.4, 0.22, 0.4], [x, yBase + 0.11, 13.6]);                              // plinth block
    cyl(whiteMat, 0.125, 0.15, h, [x, yBase + 0.22 + h / 2, 13.6], { seg: 16, tile: 1.2 });
    box(whiteMat, [0.36, 0.1, 0.36], [x, hTop - 0.05, 13.6]);                              // capital
    cyl(whiteMat, 0.17, 0.13, 0.08, [x, hTop - 0.14, 13.6], { seg: 16 });
  };
  for (const x of [40.5, 42.5, 47.5, 49.5]) pillar(x, 26.46);
  for (const x of [44.0, 46.0]) pillar(x, 25.6);
  box(stone, [2.4, 0.2, 0.5], [45, 25.1, 14.55], { tile: 1 });                              // steps (ground 25.0 -> veranda 25.6)
  box(stone, [2.4, 0.4, 0.5], [45, 25.2, 14.05], { tile: 1 });
  box(stone, [2.6, 0.2, 0.4], [45, 25.5, 13.6], { tile: 1 });

  // ── doors and windows ─────────────────────────────────────────────────────
  const shutter = (M, hx, hy, s, w, h, ang) => { // hinged at (hx, hy) in wall-local space; the panel extends along s*x, swung outwards by ang
    const P = new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().makeTranslation(hx, hy, 0.09)).multiply(new THREE.Matrix4().makeRotationY(-s * ang));
    box(shutterMat, [0.06, h, 0.04], [s * 0.03, 0, 0], { M: P }); box(shutterMat, [0.06, h, 0.04], [s * (w - 0.03), 0, 0], { M: P });
    box(shutterMat, [w, 0.08, 0.04], [s * w / 2, h / 2 - 0.04, 0], { M: P }); box(shutterMat, [w, 0.08, 0.04], [s * w / 2, -h / 2 + 0.04, 0], { M: P });
    const n = Math.floor((h - 0.2) / 0.085);
    for (let i = 0; i < n; i++) box(shutterMat, [w - 0.1, 0.075, 0.012], [s * w / 2, -((n - 1) * 0.085) / 2 + i * 0.085, 0], { M: P, rx: 0.75 });
  };
  const glassGeos = [];
  const windowKit = (M, w, h, o = {}) => {
    const t = 0.09;
    box(timber, [w + 2 * t, t, 0.12], [0, h / 2 + t / 2, 0.04], { M }); box(timber, [w + 2 * t, t, 0.12], [0, -h / 2 - t / 2, 0.04], { M });
    box(timber, [t, h, 0.12], [-w / 2 - t / 2, 0, 0.04], { M }); box(timber, [t, h, 0.12], [w / 2 + t / 2, 0, 0.04], { M });
    box(whiteMat, [w + 0.34, 0.07, 0.22], [0, -h / 2 - t - 0.035, 0.09], { M });               // sill
    box(whiteMat, [w + 0.4, 0.1, 0.1], [0, h / 2 + t + 0.1, 0.05], { M });                      // plaster hood above
    box(timber, [0.05, h, 0.04], [0, 0, 0.035], { M }); box(timber, [w, 0.05, 0.04], [0, h * 0.12, 0.035], { M });
    if (!o.lit) { const pg = new THREE.PlaneGeometry(w, h).toNonIndexed(); pg.translate(0, 0, 0.012); pg.applyMatrix4(M); glassGeos.push(pg); }
    if (o.bars) { const n = Math.round(w / 0.14); for (let i = 0; i <= n; i++) box(iron, [0.018, h + 0.06, 0.018], [-w / 2 + (w * i) / n, 0, 0.1], { M }); for (const yy of [-h * 0.3, h * 0.12]) box(iron, [w + 0.04, 0.025, 0.02], [0, yy, 0.1], { M }); }
    const sw = o.sw ?? w / 2 + 0.05, hy = 0;
    if (o.shut === 'open') { shutter(M, -w / 2 - t - 0.01, hy, -1, sw, h + 0.1, o.ang ?? 1.0); shutter(M, w / 2 + t + 0.01, hy, 1, sw, h + 0.1, o.ang ?? 1.0); }
    else if (o.shut === 'closed') { shutter(M, -w / 2 - t - 0.01, hy, 1, sw + 0.02, h + 0.1, 0); shutter(M, w / 2 + t + 0.01, hy, -1, sw + 0.02, h + 0.1, 0); }
    else if (o.shut === 'half') { shutter(M, -w / 2 - t - 0.01, hy, -1, sw, h + 0.1, 1.2); shutter(M, w / 2 + t + 0.01, hy, -1, sw + 0.02, h + 0.1, 0.0); }
  };
  // lit window on the -X wall: centred exactly (40, 26.6, 8), 1.2 x 1.5 (spec); the glow plane sits at x = 39.99 as before
  const Mlit = lm(40, 26.6, 8, -Math.PI / 2);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5).applyMatrix4(new THREE.Matrix4().multiplyMatrices(Mlit, new THREE.Matrix4().makeTranslation(0, 0, 0.01))), new THREE.MeshBasicMaterial({ color: '#ffb35c' }));
  g.add(win);
  windowKit(Mlit, 1.2, 1.5, { lit: true, bars: true, shut: 'open', ang: 0.95, sw: 0.62 });
  // the man at his desk, painted into the lit pane: a soft back-lit seated figure (bowed head, neck, sloping shoulders, forearm on the desk), warm lamp behind, rain-streaked glass in front
  {
    const W = 512, H = 640, k = W / 1.2, X = (x) => (x / 1.2 + 0.5) * W, Y = (y) => (0.5 - y / 1.5) * H;
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
    const [room, rx] = mk();
    // lit room: warm wall, lamp bloom at the left of the desk, falls off to deep amber at the corners
    let gr = rx.createRadialGradient(X(-0.2), Y(-0.1), 10, X(0.0), Y(0.0), 520);
    gr.addColorStop(0, '#ffd89a'); gr.addColorStop(0.35, '#f2a04a'); gr.addColorStop(0.8, '#a8561c'); gr.addColorStop(1, '#6a3010');
    rx.fillStyle = gr; rx.fillRect(0, 0, W, H);
    gr = rx.createRadialGradient(X(-0.38), Y(-0.36), 2, X(-0.38), Y(-0.36), 150);
    gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(0.25, 'rgba(255,225,160,0.85)'); gr.addColorStop(1, 'rgba(255,190,100,0)');
    rx.fillStyle = gr; rx.fillRect(0, 0, W, H);
    // the man, drawn on his own canvas so he can be blurred a little (he is behind the wet glass)
    const [mc, mx] = mk();
    const shape = (c, dx = 0, dy = 0) => {
      const P = (x, y) => [X(x) + dx, Y(y) + dy];
      // head (bowed forward toward the desk) and neck
      c.beginPath(); c.ellipse(X(0.04) + dx, Y(0.2) + dy, 0.092 * k, 0.118 * k, 0.15, 0, 7); c.fill();
      c.beginPath(); c.moveTo(...P(-0.045, 0.12)); c.lineTo(...P(0.075, 0.12)); c.lineTo(...P(0.085, -0.03)); c.lineTo(...P(-0.06, -0.03)); c.closePath(); c.fill();
      // shoulders and back: neck base, trapezius slope to a rounded shoulder cap, arms down to the desk
      c.beginPath(); c.moveTo(...P(-0.06, -0.015));
      c.bezierCurveTo(...P(-0.13, -0.03), ...P(-0.2, -0.05), ...P(-0.245, -0.12));
      c.bezierCurveTo(...P(-0.275, -0.17), ...P(-0.27, -0.3), ...P(-0.255, -0.42));
      c.lineTo(...P(-0.24, -0.6)); c.lineTo(...P(0.25, -0.6)); c.lineTo(...P(0.27, -0.4));
      c.bezierCurveTo(...P(0.285, -0.3), ...P(0.28, -0.17), ...P(0.25, -0.12));
      c.bezierCurveTo(...P(0.2, -0.05), ...P(0.14, -0.03), ...P(0.085, -0.015)); c.closePath(); c.fill();
      // right forearm angled down to the paper
      c.beginPath(); c.moveTo(...P(0.25, -0.3)); c.lineTo(...P(0.3, -0.4)); c.lineTo(...P(0.2, -0.54)); c.lineTo(...P(0.13, -0.5)); c.closePath(); c.fill();
    };
    mx.filter = 'blur(7px)'; mx.fillStyle = 'rgba(255,200,120,0.75)'; shape(mx, -9, -6);           // lamp-side rim light
    mx.filter = 'blur(4.5px)'; mx.fillStyle = '#22110a'; shape(mx);
    mx.filter = 'none';
    rx.save(); rx.filter = 'blur(1.5px)'; rx.drawImage(mc, 0, 0); rx.restore();
    // desk top and a sheet of paper lit by the lamp
    rx.save(); rx.filter = 'blur(2px)';
    rx.fillStyle = '#5a3016'; rx.fillRect(0, Y(-0.56), W, H); 
    rx.fillStyle = 'rgba(255,214,150,0.55)'; rx.beginPath(); rx.ellipse(X(-0.38), Y(-0.6), 0.3 * k, 0.05 * k, 0, 0, 7); rx.fill();
    rx.fillStyle = '#ffe6bd'; rx.save(); rx.translate(X(0.18), Y(-0.6)); rx.rotate(-0.12); rx.fillRect(-0.12 * k, -0.035 * k, 0.24 * k, 0.07 * k); rx.restore();
    rx.restore();
    // lamp: a small shade and hot core
    rx.save(); rx.filter = 'blur(1.5px)'; rx.fillStyle = '#7a3c12'; rx.beginPath(); rx.moveTo(X(-0.45), Y(-0.3)); rx.lineTo(X(-0.31), Y(-0.3)); rx.lineTo(X(-0.35), Y(-0.4)); rx.lineTo(X(-0.41), Y(-0.4)); rx.fill(); rx.restore();
    // streaked, misted glass over everything
    const rr = mulberry(77);
    rx.save(); rx.fillStyle = 'rgba(255,214,170,0.10)'; rx.fillRect(0, 0, W, H); rx.filter = 'blur(1px)';
    for (let i = 0; i < 70; i++) {
      const x = rr() * W, y0 = rr() * H, len = 60 + rr() * 260, wob = (rr() - 0.5) * 14, wd = 1 + rr() * 2.2;
      rx.strokeStyle = `rgba(255,236,205,${0.12 + rr() * 0.25})`; rx.lineWidth = wd; rx.beginPath(); rx.moveTo(x, y0); rx.bezierCurveTo(x + wob, y0 + len * 0.3, x - wob, y0 + len * 0.7, x + wob * 0.5, y0 + len); rx.stroke();
      rx.fillStyle = `rgba(255,240,215,${0.25 + rr() * 0.3})`; rx.beginPath(); rx.ellipse(x + wob * 0.5, y0 + len, wd * 1.5, wd * 2.4, 0, 0, 7); rx.fill();
    }
    rx.restore();
    const tex = new THREE.CanvasTexture(room); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    win.material.dispose(); win.material = new THREE.MeshBasicMaterial({ map: tex });
  }
  const wl = new THREE.PointLight('#ffb35c', 6, 15, 2); wl.position.set(39.7, 26.6, 8); g.add(wl);
  // sea-side (-z) wall: two windows, closed louvres
  for (const x of [42, 48]) windowKit(lm(x, 26.7, 4, Math.PI), 1.1, 1.4, { bars: true, shut: 'closed' });
  // front (+z) wall: two windows with bars + half-open shutters, door in the middle
  for (const x of [41.7, 48.3]) windowKit(lm(x, 26.75, 12, 0), 1.0, 1.4, { bars: true, shut: 'open', ang: 1.15 });
  { // front door, teak, panelled, with white surround, transom louvre and a brass pull
    const M = lm(45, 26.7, 12, 0);
    box(whiteMat, [1.7, 0.16, 0.2], [0, 1.2, 0.08], { M }); box(timber, [1.44, 0.12, 0.14], [0, 1.16, 0.05], { M });
    box(timber, [0.12, 2.2, 0.14], [-0.66, 0, 0.05], { M }); box(timber, [0.12, 2.2, 0.14], [0.66, 0, 0.05], { M });
    box(doorWood, [1.2, 2.2, 0.05], [0, 0, 0.02], { M, tile: 1 });
    for (const [px, w] of [[-0.29, 0.46], [0.29, 0.46]]) { box(doorWood, [w, 0.78, 0.03], [px, 0.62, 0.055], { M }); box(doorWood, [w, 0.46, 0.03], [px, -0.12, 0.055], { M }); box(doorWood, [w, 0.52, 0.03], [px, -0.78, 0.055], { M }); }
    box(brass, [0.04, 0.2, 0.05], [0.5, -0.05, 0.1], { M });
    box(stone, [1.5, 0.08, 0.5], [0, -1.12, 0.3], { M });
  }
  // east wall (hidden by the shed except a vent) and a small vent on the sea gable
  box(iron, [0.5, 0.1, 0.03], [45, 29.0, 3.98]);
  // the garden: low lime wall with a gate gap and gate posts, and a trodden path to the steps
  const gw = (x0, x1) => { limeBox([x1 - x0, 0.9, 0.35], [(x0 + x1) / 2, 25.45, 20], [Math.round((x1 - x0) / 0.35), 3, 1], GY); box(whiteMat, [x1 - x0 + 0.06, 0.06, 0.45], [(x0 + x1) / 2, 25.93, 20]); };
  gw(33, 44.2); gw(45.8, 57);
  for (const x of [44.2, 45.8]) { limeBox([0.4, 1.3, 0.4], [x, 25.65, 20], [2, 4, 2], GY); box(whiteMat, [0.5, 0.08, 0.5], [x, 26.34, 20]); }
  { const pg = new THREE.PlaneGeometry(1.6, 5.4, 2, 6); pg.rotateX(-Math.PI / 2); pg.translate(45, GY + 0.012, 17.5);
    const m = new THREE.Mesh(projectUV(pg.toNonIndexed(), 1.4), pbr('laterite', { color: '#a06a4a', roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 })); g.add(m); }

  // ── side shed: tin roof on timber posts against the east wall, firewood + barrel + coconuts ──
  const sx0 = 50.05, sx1 = 53.9, sz0 = 5.0, sz1 = 10.6, sy0 = 28.1, sy1 = 26.95;
  g.add(new THREE.Mesh(polyGeo([[[sx1, sy1, sz0], [sx1, sy1, sz1], [sx0, sy0, sz1], [sx0, sy0, sz0]]], 1.5), tinBase));
  const tinCols = ['#8b8f8d', '#7d807e', '#8a6a4a', '#7a5a42', '#9a9d9a'].map((s) => new THREE.Color(s));
  slopeRibs([sx1, sy1, sz0], [sx1, sy1, sz1], [sx0, sy0, sz0], [sx0, sy0, sz1], 0.15, 0.05, tinCols, 0.012);
  for (const z of [sz0 + 0.1, sz1 - 0.1]) { cyl(shedWood, 0.055, 0.065, sy1 - GY + 0.02, [sx1 - 0.15, GY + (sy1 - GY) / 2, z], { seg: 7 }); }
  box(shedWood, [0.1, 0.12, sz1 - sz0], [sx1 - 0.1, sy1 - 0.1, (sz0 + sz1) / 2]); // eave beam
  box(shedWood, [3.7, 1.95, 0.06], [sx0 + 1.95, GY + 0.975, sz0 + 0.05], { tile: 0.8 }); // plank back wall (sea side)
  box(shedWood, [2.2, 0.9, 0.06], [sx0 + 1.1, GY + 2.2, sz0 + 0.05], { tile: 0.8 });
  box(shedWood, [0.06, 1.9, 2.0], [sx1 - 0.2, GY + 0.95, sz0 + 1.1], { tile: 0.8 });     // short side screen
  const wood = flat('#6a4a30', { roughness: 0.95 }), ends = flat('#a8845a', { roughness: 0.9 });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) cyl(wood, 0.075, 0.075, 0.9, [sx0 + 0.55, GY + 0.08 + r * 0.14, sz0 + 0.5 + i * 0.16 + r * 0.08], { rx: 0, rz: Math.PI / 2, seg: 6 });
  cyl(flat('#2c3a4c', { roughness: 0.6, metalness: 0.4 }), 0.3, 0.3, 0.9, [sx0 + 2.2, GY + 0.45, sz1 - 0.55], { seg: 14 });  // water barrel
  const cocoGeo = new THREE.IcosahedronGeometry(0.11, 1);
  const cocoM = flat('#6a4a2a', { roughness: 1 });
  for (let i = 0; i < 12; i++) { const cg = cocoGeo.clone(); cg.scale(1, 1.15, 1); cg.translate(sx0 + 1.5 + (i % 4) * 0.2 + (rnd() - 0.5) * 0.06, GY + 0.1 + Math.floor(i / 8) * 0.17, sz0 + 0.5 + Math.floor((i % 8) / 4) * 0.2); put(cocoM, projectUV(cg, 1)); }

  // ── clothes line behind the house (sea side) with a few cloths ────────────
  { const y = GY + 2.15, z = 1.4, xa = 40.4, xb = 49.6;
    for (const x of [xa, xb]) cyl(shedWood, 0.04, 0.05, 2.3, [x, GY + 1.15, z], { seg: 6 });
    // sagging line
    const pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push(new THREE.Vector3(xa + (xb - xa) * k, y - 0.28 * Math.sin(k * Math.PI), z)); }
    const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.008, 4), flat('#bdb6a6', { roughness: 0.9 })); g.add(line);
    const cloths = [[41.4, 1.0, 1.15, '#2f4b78'], [43.0, 0.55, 0.8, '#efe9dc'], [44.0, 0.9, 1.4, '#8e2f36'], [46.2, 0.6, 0.75, '#d8cfa8'], [47.5, 1.1, 1.0, '#3a6a52']];
    const parts = [];
    for (const [cx, w, hgt, col] of cloths) {
      const pg = new THREE.PlaneGeometry(w, hgt, 5, 3), p = pg.attributes.position, cc = new THREE.Color(col), kx = (cx - xa) / (xb - xa), ly = y - 0.28 * Math.sin(kx * Math.PI);
      const a = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i); p.setXYZ(i, cx + px, ly - 0.03 + py - hgt / 2, z + 0.05 * Math.sin(px * 5 + cx) * (1 - (py + hgt / 2) / hgt * 0.4)); a.set([cc.r, cc.g, cc.b], i * 3); }
      pg.setAttribute('color', new THREE.BufferAttribute(a, 3)); pg.deleteAttribute('uv'); parts.push(pg.toNonIndexed());
    }
    const cm = mergeGeometries(parts); cm.computeVertexNormals();
    g.add(new THREE.Mesh(cm, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })));
  }

  // flush merged meshes
  for (const [mat, geos] of acc) {
    const m = new THREE.Mesh(mergeGeometries(mat === darkGlass ? geos : geos), mat); g.add(m);
  }
  if (glassGeos.length) g.add(new THREE.Mesh(mergeGeometries(glassGeos), darkGlass));

  // roof ribs as one instanced mesh
  { const im = new THREE.InstancedMesh(ribGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.82, side: THREE.DoubleSide }), ribs.length);
    ribs.forEach((r, i) => { im.setMatrixAt(i, r.M); im.setColorAt(i, r.col); });
    im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; g.add(im); }

  // ── plants: pots (veranda + by the steps) ─────────────────────────────────
  const plantParts = [], potGeos = [];
  const paint = (geo, col) => { const a = new Float32Array(geo.attributes.position.count * 3), cc = new THREE.Color(col); for (let i = 0; i < a.length; i += 3) { a[i] = cc.r; a[i + 1] = cc.g; a[i + 2] = cc.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); const o = geo.index ? geo.toNonIndexed() : geo; o.deleteAttribute('uv'); return o; };
  const greens = ['#3f6a34', '#4a7a3a', '#365c30', '#5a8a42'], crotons = ['#b0602a', '#c8a03a', '#8a3a22', '#4a7a3a'];
  const pot = (x, y, z, s, kind) => {
    const lg = new THREE.LatheGeometry([[0, 0], [0.14, 0], [0.2, 0.2], [0.23, 0.32], [0.215, 0.33], [0.19, 0.3], [0, 0.29]].map(([r, h]) => new THREE.Vector2(r * s, h * s)), 14);
    lg.translate(x, y, z); potGeos.push(projectUV(lg, 0.6));
    const cols = kind === 'croton' ? crotons : greens;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.28 + rnd(), r = (0.1 + rnd() * 0.1) * s, bh = (kind === 'fern' ? 0.28 : 0.4 + rnd() * 0.25) * s;
      const b = new THREE.IcosahedronGeometry(bh, 1); b.scale(1, kind === 'fern' ? 0.6 : 1.1, 1);
      b.translate(x + Math.cos(a) * r, y + 0.3 * s + bh * 0.8 + (i % 2) * 0.1 * s, z + Math.sin(a) * r);
      plantParts.push(paint(b, cols[(i + Math.floor(x)) % cols.length]));
    }
  };
  pot(41.35, 25.6, 12.55, 1.0, 'croton'); pot(48.65, 25.6, 12.55, 1.1, 'fern');
  pot(43.35, GY, 15.0, 1.25, 'fern'); pot(46.65, GY, 15.0, 1.25, 'croton');
  pot(40.85, 26.48, 13.55, 0.7, 'fern');                                                      // on the parapet
  g.add(new THREE.Mesh(mergeGeometries(potGeos), pbr('terracotta', { color: '#c07a55', roughness: 0.9, side: THREE.DoubleSide })));

  // ── frangipani (araliya) at the front-left: thick grey forking limbs (3 levels, kinked), paddle leaves in rosettes at the tips,
  //    flower clusters (white petals, yellow throat) standing above the leaves ─
  {
    const tx = 36.6, tz = 15.6, tp = [], fr = mulberry(77);
    const limb = (a, b, r0, r1, col = '#8a8478') => {
      const d = b.clone().sub(a), len = d.length();
      const cg = new THREE.CylinderGeometry(r1, r0, len, 6); cg.translate(0, len / 2, 0);
      cg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); cg.translate(a.x, a.y, a.z); tp.push(paint(cg, col));
    };
    const tips = [], up = new THREE.Vector3(0, 1, 0);
    const branch = (p0, dir, len, r, depth) => {
      // kinked limb: two segments with a bend
      const mid = p0.clone().addScaledVector(dir, len * 0.55);
      const d2 = dir.clone().add(new THREE.Vector3(fr() - 0.5, (fr() - 0.35) * 0.5, fr() - 0.5).multiplyScalar(0.6)).normalize();
      const end = mid.clone().addScaledVector(d2, len * 0.5);
      limb(p0, mid, r, r * 0.82); limb(mid, end, r * 0.82, r * 0.62);
      if (depth === 0) { tips.push(end, mid.clone().addScaledVector(d2, len * 0.2)); return; }
      const n = depth === 2 ? 3 : 2;
      for (let k = 0; k < n; k++) {
        const ang = (k / n) * 6.28 + fr() * 1.2, out = new THREE.Vector3(Math.cos(ang), 0.55 + fr() * 0.5, Math.sin(ang)).normalize();
        branch(end, d2.clone().multiplyScalar(0.35).add(out.multiplyScalar(0.85)).normalize(), len * (0.62 + fr() * 0.15), r * 0.58, depth - 1);
      }
    };
    const trunkTop = new THREE.Vector3(tx - 0.08, GY + 0.95, tz + 0.04);
    limb(new THREE.Vector3(tx, GY - 0.05, tz), new THREE.Vector3(tx - 0.04, GY + 0.5, tz + 0.02), 0.2, 0.17); limb(new THREE.Vector3(tx - 0.04, GY + 0.5, tz + 0.02), trunkTop, 0.17, 0.14);
    branch(trunkTop, new THREE.Vector3(-0.5, 1, 0.2).normalize(), 0.9, 0.11, 2);
    branch(trunkTop, new THREE.Vector3(0.5, 1, -0.4).normalize(), 1.0, 0.11, 2);
    branch(trunkTop, new THREE.Vector3(0.15, 1, 0.7).normalize(), 0.8, 0.09, 1);
    const leafCols = ['#4f7a3c', '#5b8844', '#44703a', '#6a9250'], paddle = new THREE.IcosahedronGeometry(1, 1), pp = paddle.attributes.position;
    for (let k = 0; k < pp.count; k++) pp.setXYZ(k, pp.getX(k) * 0.16, pp.getY(k) * 0.05, pp.getZ(k) * 0.48);  // long narrow paddle, tip along +Z
    const flowerGeo = (cx, cy, cz, tilt) => { // 5 petals fanned round a yellow throat
      const out = [];
      for (let k = 0; k < 5; k++) {
        const pg = new THREE.IcosahedronGeometry(0.05, 0); pg.scale(0.7, 0.18, 1.5); pg.translate(0, 0, 0.05); pg.rotateX(-0.15 - tilt); pg.rotateY((k / 5) * 6.28 + cx * 13);
        pg.translate(cx, cy, cz); out.push(paint(pg, k % 2 ? '#f8f2de' : '#fffaec'));
      }
      const th = new THREE.IcosahedronGeometry(0.02, 0); th.translate(cx, cy + 0.01, cz); out.push(paint(th, '#f0c640'));
      return out;
    };
    for (const t of tips) {
      const nL = 7;
      for (let k = 0; k < nL; k++) { // rosette of drooping paddle leaves around the tip
        const lf = paddle.clone(); lf.scale(1.3, 1.3, 1.3);
        lf.rotateX(0.45 + fr() * 0.35); lf.rotateY((k / nL) * 6.28 + fr() * 0.6); lf.translate(t.x, t.y + 0.05, t.z);
        tp.push(paint(lf, leafCols[Math.floor(fr() * 4)]));
      }
      for (let k = 0; k < 3; k++) { const px = t.x + (fr() - 0.5) * 0.3, pz = t.z + (fr() - 0.5) * 0.3, py = t.y + 0.16 + fr() * 0.14; for (const fg of flowerGeo(px, py, pz, fr() * 0.4)) tp.push(fg); } // flower cluster
    }
    g.add(new THREE.Mesh(mergeGeometries(tp), leafMat));
  }
  // plants merged mesh
  g.add(new THREE.Mesh(mergeGeometries(plantParts), leafMat));
}
