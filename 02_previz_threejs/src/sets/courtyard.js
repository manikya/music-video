// courtyard: lantern-lit evening gathering. Layout/marks follow SETS_SPEC.md; PBR walls/roofs/paving, instanced lights.
import * as THREE from 'three';
import { pbr, flat, wbox, polyGeo, groundUV, mulberry } from '../assets.js';

export default function build() {
  const g = new THREE.Group(); g.userData.outdoor = true; // human hair breeze runs only in outdoor sets
  const rnd = mulberry(17);
  const paving = pbr('terracotta', { color: '#b5a48e', roughness: 0.9 });
  const wall = pbr('plaster', { color: '#ddd4c4', roughness: 1 });
  const lowWall = pbr('plaster', { color: '#b8ad9c', roughness: 1 });
  const timber = pbr('planks', { color: '#6a4630', roughness: 0.8 });
  const dark = pbr('planks', { color: '#4a2e1e', roughness: 0.8 });
  const roofMat = pbr('roof', { color: '#a85a3e', roughness: 0.85, side: THREE.DoubleSide });
  const glass = flat('#1a1612', { roughness: 0.2, metalness: 0.2 });

  // ground: open square x, z -11..11, pale clay tiles
  { const gg = new THREE.PlaneGeometry(22, 22).rotateX(-Math.PI / 2); groundUV(gg, 2.4); g.add(new THREE.Mesh(gg, paving)); }
  // outside the walls: packed earth so nothing floats
  { const gg = new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2).translate(0, -0.03, 0); groundUV(gg, 6); g.add(new THREE.Mesh(gg, pbr('laterite', { color: '#6a5a48', roughness: 1 }))); }

  // low buildings on three sides (-X, -Z, +Z): white walls, windows with shutters, raised veranda, timber pillars, eave roofs sloping to the court
  const sides = [
    { name: 'W', along: 'z', fixed: -10.8, dir: 1 },    // wall at x = -10.8, court side +x
    { name: 'N', along: 'x', fixed: -10.8, dir: 1 },    // wall at z = -10.8, court side +z
    { name: 'S', along: 'x', fixed: 10.8, dir: -1 },    // wall at z = 10.8, court side -z
  ];
  for (const s of sides) {
    const horiz = s.along === 'x'; // wall runs along x at z = fixed
    const wsz = horiz ? [22, 2.5, 0.4] : [0.4, 2.5, 22];
    wbox(g, wsz, horiz ? [0, 1.25, s.fixed] : [s.fixed, 1.25, 0], wall, 2.5);
    // plinth, veranda floor strip and eave roof
    const vx = s.fixed + s.dir * 0.8;
    wbox(g, horiz ? [22, 0.25, 0.4] : [0.4, 0.25, 22], horiz ? [0, 0.12, s.fixed + s.dir * 0.1] : [s.fixed + s.dir * 0.1, 0.12, 0], flat('#7a7066', { roughness: 0.95 }), 2);
    wbox(g, horiz ? [22, 0.1, 1.2] : [1.2, 0.1, 22], horiz ? [0, 0.15, vx - s.dir * 0.2] : [vx - s.dir * 0.2, 0.15, 0], pbr('planks', { color: '#6a4a34', roughness: 0.8 }), 1.2);
    // eave: slopes down from the wall top (y 2.7) out over the court to y 2.45, 1.7 m deep
    const e = s.dir * 1.9, w0 = s.fixed;
    const faces = horiz
      ? [[[-11, 2.9, w0], [11, 2.9, w0], [11, 2.45, w0 + e], [-11, 2.45, w0 + e]]].map((f) => (s.dir > 0 ? f : f.slice().reverse()))
      : [[[w0, 2.9, 11], [w0, 2.9, -11], [w0 + e, 2.45, -11], [w0 + e, 2.45, 11]]].map((f) => (s.dir > 0 ? f : f.slice().reverse()));
    g.add(new THREE.Mesh(polyGeo(faces, 1.6), roofMat));
    // timber pillars w/ brackets at q = -8..8 step 4 (spec) + fascia beam
    for (let q = -8; q <= 8; q += 4) {
      const px = horiz ? q : s.fixed + s.dir * 1.0, pz = horiz ? s.fixed + s.dir * 1.0 : q;
      wbox(g, [0.16, 2.7, 0.16], [px, 1.35, pz], timber, 0.8);
      wbox(g, [0.14, 0.14, 0.14], [px, 0.2, pz], flat('#6a6a68', { roughness: 0.9 }), 0.5);
    }
    wbox(g, horiz ? [22, 0.18, 0.12] : [0.12, 0.18, 22], horiz ? [0, 2.62, s.fixed + s.dir * 1.0] : [s.fixed + s.dir * 1.0, 2.62, 0], dark, 1);
    // windows + door on the wall face with shutters
    for (let q = -8; q <= 8; q += 4) {
      const off = q + 2; // windows between the pillars
      const wx = horiz ? off : s.fixed + s.dir * 0.21, wz = horiz ? s.fixed + s.dir * 0.21 : off;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), glass); win.position.set(wx, 1.4, wz); if (!horiz) win.rotation.y = s.dir > 0 ? Math.PI / 2 : -Math.PI / 2; else win.rotation.y = s.dir > 0 ? 0 : Math.PI; g.add(win);
      const fw = (sx, sy, ox, oy) => wbox(g, horiz ? [sx, sy, 0.07] : [0.07, sy, sx], horiz ? [wx + ox, 1.4 + oy, wz + s.dir * 0.02] : [wx + s.dir * 0.02, 1.4 + oy, wz + ox], dark, 0.5);
      fw(1.14, 0.07, 0, 0.68); fw(1.14, 0.07, 0, -0.68); fw(0.07, 1.4, -0.54, 0); fw(0.07, 1.4, 0.54, 0); fw(0.05, 1.3, 0, 0);
      for (const sd of [-1, 1]) fw(0.5, 1.34, sd * 0.78, 0); // closed-open shutter leaves beside the window
    }
  }
  // +X side: low wall with a 2 m gate opening centred at (11, 0, 0), pillars + a lintel lamp niche
  wbox(g, [0.35, 1.3, 9], [10.8, 0.65, -5.5], lowWall, 2.5);
  wbox(g, [0.35, 1.3, 9], [10.8, 0.65, 5.5], lowWall, 2.5);
  for (const z of [-1.1, 1.1]) { wbox(g, [0.5, 2.1, 0.5], [10.8, 1.05, z], lowWall, 2.5); wbox(g, [0.6, 0.12, 0.6], [10.8, 2.16, z], flat('#7a7066'), 1); }
  for (const z of [-10.9, 10.9]) wbox(g, [0.5, 1.7, 0.5], [10.8, 0.85, z], lowWall, 2.5);
  wbox(g, [0.4, 0.06, 9.1], [10.8, 1.33, -5.5], flat('#8a7e72', { roughness: 0.9 }), 1); wbox(g, [0.4, 0.06, 9.1], [10.8, 1.33, 5.5], flat('#8a7e72', { roughness: 0.9 }), 1);

  // terracotta pots with plants along the edges
  const potMat = pbr('terracotta', { color: '#c07050', roughness: 0.85 }), leaf = pbr('grass', { color: '#4a6a34', roughness: 1 });
  for (const [x, z] of [[-9.6, -3], [-9.6, 4], [-4, -9.6], [6, -9.6], [-5, 9.6], [7, 9.6], [9.6, -1.6], [9.6, 1.6]]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.55, 14), potMat); pot.position.set(x, 0.28, z); g.add(pot);
    const pl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 1), leaf); pl.position.set(x, 0.85, z); pl.scale.set(1, 0.9, 1); g.add(pl);
  }

  // hanging lanterns: 4 strings x 10 along x, sagging; instanced emissive lanterns, 6 point lights, string lines, eave fairy lights
  const lantMat = new THREE.MeshBasicMaterial({ color: '#ffcf8a' });
  const lants = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 14, 10), lantMat, 40), o = new THREE.Object3D();
  const lineMat = new THREE.LineBasicMaterial({ color: '#2a2018' });
  let li = 0;
  for (let s = 0; s < 4; s++) {
    const z0 = -7 + s * 4, pts = [];
    for (let i = 0; i < 10; i++) {
      const x = -8 + i * 1.7, z = z0 + Math.sin((i * Math.PI) / 9) * 1.2, y = 3.7 - Math.sin((i * Math.PI) / 9) * 0.5;
      o.position.set(x, y, z); o.scale.set(1, 1.25, 1); o.updateMatrix(); lants.setMatrixAt(li++, o.matrix);
      pts.push(new THREE.Vector3(x, y + 0.2, z));
      if (i === 2 && s < 2) { const pl = new THREE.PointLight('#ffb766', 6, 10, 2); pl.position.set(x, y, z); g.add(pl); }
      if (i === 6 && s >= 2) { const pl = new THREE.PointLight('#ffb766', 6, 10, 2); pl.position.set(x, y, z); g.add(pl); }
    }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
  }
  g.add(lants);
  { const nf = 80, fairy = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffe9bf' }), nf); let k = 0;
    for (let q = -10; q < 10 && k < nf; q += 0.55) { o.scale.set(1, 1, 1); o.position.set(q, 2.38, -8.9 + Math.sin(q * 3) * 0.02); o.updateMatrix(); fairy.setMatrixAt(k++, o.matrix); o.position.set(q, 2.38, 8.9); o.updateMatrix(); if (k < nf) fairy.setMatrixAt(k++, o.matrix); }
    fairy.count = k; g.add(fairy); }

  // small side table beside his spot (08E: he sets the untouched glass down on it)
  { const tb = new THREE.Group(), tm = pbr('planks', { color: '#6a4630', roughness: 0.8 });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 24), tm); top.position.y = 0.86;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.84, 10), tm); leg.position.y = 0.42;
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.03, 20), tm); ft.position.y = 0.015;
    tb.add(top, leg, ft); tb.position.set(-5.42, 0, 3.97); g.add(tb); }
  // guests: dark, soft silhouettes that read as people from behind (shoulders, neck, hair), idle sway, two walkers, one foreground crosser (08D)
  const people = [];
  const cloth = ['#3e3a36', '#34383d', '#443b33', '#3a3340'].map((c) => pbr('fabric', { color: c, roughness: 1 }));
  const hairM = flat('#16120f', { roughness: 0.9 }), skinM = flat('#4a3628', { roughness: 0.9 });
  const mkGuest = (i, saree) => {
    const q = new THREE.Group(), m = cloth[i % cloth.length], inner = new THREE.Group(); q.add(inner);
    const body = new THREE.Mesh(saree ? new THREE.ConeGeometry(0.36, 1.1, 14) : new THREE.CapsuleGeometry(0.2, 0.8, 4, 12), m);
    body.position.y = 0.6;
    const sh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.3, 4, 10), m); sh.rotation.z = Math.PI / 2; sh.position.y = 1.2; // shoulder line
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.1, 10), skinM); neck.position.y = 1.3;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), skinM); head.position.y = 1.45; head.scale.set(0.9, 1.1, 1);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.112, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairM); hair.position.set(0, 1.46, -0.012); hair.scale.set(0.95, 1.1, 1.02); hair.rotation.x = -0.35; // covers crown and back of the head
    inner.add(body, sh, neck, head, hair);
    if (saree) { const pa = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.05), m); pa.position.set(-0.12, 0.98, -0.1); pa.rotation.z = 0.12; inner.add(pa); } // saree end over the shoulder
    return q;
  };
  // [x, z, facing (deg, 0 = +z)]: nobody sits on the 08C eyeline (M -> F) except two soft ones framing her
  const spots = [[-1.9, 1.3, 150], [-1.35, 0.17, 110], [1.6, 2.4, 210], [3.4, 3.4, 250], [-3.2, -2.6, 70], [-0.8, -3.4, 120], [2.24, -0.77, 140], [8.2, -1.2, 270], [6.9, -6.1, 200], [2.0, -5.4, 160], [-2.6, 6.2, 120], [0.4, 6.8, 140]];
  for (let i = 0; i < spots.length; i++) {
    const q = mkGuest(i, i % 4 === 0);
    q.position.set(spots[i][0], 0, spots[i][1]); q.rotation.y = (spots[i][2] * Math.PI) / 180;
    g.add(q); people.push(q);
  }
  const crosser = mkGuest(3, true); crosser.visible = false; g.add(crosser);
  void rnd;
  return {
    group: g,
    update(t) {
      people.forEach((p, i) => { p.rotation.z = 0.025 * Math.sin(t * 0.8 + i); });
      // 08D (2:33-2:37): a guest crosses close to the camera, between her and the lantern, from her left to right
      const k = (t - 154.2) / 2.3;
      crosser.visible = k > 0 && k < 1;
      if (crosser.visible) {
        const e = k * k * (3 - 2 * k);
        crosser.position.set(4.3 + 0.55 * (1.1 - 2.2 * e) + 0.0, 0, -3.05 + 0.84 * (1.1 - 2.2 * e) - 0.0);
        crosser.rotation.y = Math.atan2(-0.55, -0.84);
      }
    },
    marks: {
      his: new THREE.Vector3(-6, 0, 4),
      hers: new THREE.Vector3(5, 0, -3.5),
      mother: new THREE.Vector3(5.6, 0, -3.7),
      gate: new THREE.Vector3(11, 0, 0),
    },
    options: {},
  };
}
