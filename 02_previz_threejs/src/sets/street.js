// street: wet lane outside the courtyard gate. Layout/marks follow SETS_SPEC.md; wet asphalt PBR, plaster walls, foliage, streetlamp.
import * as THREE from 'three';
import { pbr, flat, wbox, groundUV, mergeGeometries, mulberry } from '../assets.js';

export default function build() {
  const g = new THREE.Group(); g.userData.outdoor = true; // human hair breeze runs only in outdoor sets
  const rnd = mulberry(55);
  // wet dark asphalt (spec: roughness 0.25, metalness 0.2): texture roughness scaled down so lights/glints reflect
  const asphalt = pbr('asphalt', { color: '#24272b', roughness: 0.3, metalness: 0.2, normalScale: 0.7 });
  const wallMat = pbr('plaster', { color: '#5a5650', roughness: 1 });
  const dark = pbr('planks', { color: '#3a2a20', roughness: 0.8 });

  // lane x -3..3, z 0..-40
  { const gg = new THREE.PlaneGeometry(6, 42, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, -19); groundUV(gg, 3); g.add(new THREE.Mesh(gg, asphalt)); }
  // dark earth round the lane and the courtyard floor behind the gate (no bare gap showing the sky)
  { const ge = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2).translate(0, -0.03, -10), pbr('laterite', { color: '#2a2622', roughness: 1 })); g.add(ge);
    const gc = new THREE.PlaneGeometry(10, 8).rotateX(-Math.PI / 2).translate(0, 0.005, 5); groundUV(gc, 2.4); g.add(new THREE.Mesh(gc, pbr('terracotta', { color: '#5a4a3a', roughness: 0.9 }))); }
  // puddles: glassy patches that mirror the lamp and the courtyard glow
  const puddle = new THREE.MeshStandardMaterial({ color: '#0e1114', roughness: 0.05, metalness: 0.5, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let i = 0; i < 9; i++) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.5 + rnd() * 0.9, 20), puddle);
    p.rotation.x = -Math.PI / 2; p.scale.set(1 + rnd() * 1.2, 1.6 + rnd() * 1.5, 1);
    p.position.set((rnd() - 0.5) * 3.8, 0.012, -1 - i * 3.6 - rnd() * 1.5); g.add(p);
  }
  // verges / gutters
  for (const x of [-2.9, 2.9]) wbox(g, [0.3, 0.12, 40], [x, 0.04, -20], flat('#3a3a38', { roughness: 0.9 }), 2);

  // garden walls (2 m) both sides with coping, piers every 5 m, and dark foliage masses above (instanced)
  for (const x of [-3, 3]) {
    wbox(g, [0.2, 2, 40], [x, 1, -20], wallMat, 2.5);
    wbox(g, [0.32, 0.1, 40], [x, 2.05, -20], flat('#4a4640', { roughness: 0.9 }), 2);
    for (let z = -2.5; z > -40; z -= 5) wbox(g, [0.4, 2.2, 0.4], [x, 1.1, z], wallMat, 2.5);
  }
  {
    const leaf = pbr('grass', { color: '#2a3a28', roughness: 1, normalScale: 1.2 });
    const n = 80, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), leaf, n), o = new THREE.Object3D(), c = new THREE.Color();
    let k = 0;
    for (const x of [-3, 3]) for (let i = 0; i < n / 2; i++) {
      const s = 0.6 + rnd() * 0.7;
      o.position.set(x + (x < 0 ? -0.3 : 0.3) + (rnd() - 0.5) * 0.5, 2.1 + rnd() * 0.8, -i * 1.0 + (rnd() - 0.5) * 0.4); o.scale.set(s * 1.1, s * 0.8, s * 1.4); o.rotation.set(0, rnd() * 3, 0); o.updateMatrix();
      im.setMatrixAt(k, o.matrix); im.setColorAt(k, c.set('#26321f').lerp(new THREE.Color('#3c5030'), rnd())); k++;
    }
    g.add(im);
    // a few tall trees leaning over the lane (trunk behind the wall, canopy above)
    const trunk = new THREE.CylinderGeometry(0.12, 0.2, 7, 7).translate(0, 3.5, 0);
    for (const [x, z] of [[-3.8, -6], [3.8, -11], [-3.8, -21], [3.8, -29], [-3.8, -35]]) {
      const t = new THREE.Mesh(trunk, dark); t.position.set(x, 0, z); g.add(t);
      for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + rnd() * 0.6, 1), leaf); b.position.set(x * 0.7 + (rnd() - 0.5) * 2, 6.2 + rnd() * 1.6, z + (rnd() - 0.5) * 2.2); b.scale.y = 0.65; g.add(b); }
    }
  }
  // wall at z = +1 with the courtyard gate: solid wall pieces around a 1.8 x 2 m glowing opening (spec: glow plane at z 1.01)
  wbox(g, [20, 2.6, 0.2], [-10.95, 1.3, 1], wallMat, 2.5); wbox(g, [20, 2.6, 0.2], [10.95, 1.3, 1], wallMat, 2.5);
  wbox(g, [1.8, 0.55, 0.2], [0, 2.33, 1], wallMat, 2.5);
  wbox(g, [1.8, 0.1, 0.24], [0, 2.05, 1], dark, 0.6);
  for (const x of [-0.95, 0.95]) wbox(g, [0.12, 2.05, 0.26], [x, 1.02, 1], dark, 0.6);
  // the gate opening: the lantern-lit courtyard seen through it (a painted amber glow with lantern dots, never a flat white slab)
  const gateTex = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160; const cx = cv.getContext('2d'), r = mulberry(8);
    cx.fillStyle = '#4a280e'; cx.fillRect(0, 0, 128, 160);
    const gr = cx.createRadialGradient(64, 90, 4, 64, 90, 90); gr.addColorStop(0, 'rgba(255,170,80,0.9)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 160);
    for (let i = 0; i < 9; i++) { const x = 8 + i * 14, y = 24 + Math.sin(i * 0.7) * 10 + r() * 6; cx.fillStyle = '#ffc070'; cx.beginPath(); cx.arc(x, y, 3.2, 0, 7); cx.fill(); }
    for (let i = 0; i < 6; i++) { cx.fillStyle = 'rgba(20,10,4,0.75)'; const x = 20 + r() * 88, w = 8 + r() * 6; cx.fillRect(x, 100 + r() * 20, w, 60); cx.beginPath(); cx.arc(x + w / 2, 98 + r() * 20, w * 0.55, 0, 7); cx.fill(); } // guests as silhouettes
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2), new THREE.MeshBasicMaterial({ map: gateTex, color: '#b8a48c', side: THREE.DoubleSide }));
  glow.geometry = new THREE.PlaneGeometry(10, 5.6); glow.position.set(0, 2.3, 5.5); g.add(glow); // far behind the gate so she stays visible walking out of it
  const cl = new THREE.PointLight('#ff9d4a', 1.5, 8, 2); cl.position.set(0, 2, 2.2); g.add(cl);
  // lanterns of the gathering glimmering above the wall behind the gate, each with a soft halo
  { const lm = new THREE.MeshBasicMaterial({ color: '#c88438' }), hv = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,170,80,0.7)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
    for (let i = 0; i < 9; i++) { const x = -3.2 + i * 0.8, z = 2.6 + (i % 3) * 1.4, y = 3.3 + Math.sin(i * 1.3) * 0.25;
      const lb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), lm); lb.position.set(x, y, z); lb.scale.y = 1.25; g.add(lb);
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: hv, transparent: true, depthWrite: false, fog: false, opacity: 0.55 })); h.scale.set(1.1, 1.1, 1); h.position.set(x, y, z); g.add(h); } }
  // a warm spill on the wet ground below the gate + its long reflection streak down the lane (a fake mirror: additive gradient)
  { const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshBasicMaterial({ color: '#ffb766', transparent: true, opacity: 0.1, depthWrite: false })); sp.rotation.x = -Math.PI / 2; sp.position.set(0, 0.02, -0.5); g.add(sp);
    const streak = (col, w, len, x, z, op) => { const cv = document.createElement('canvas'); cv.width = 32; cv.height = 128; const cx = cv.getContext('2d'), gr = cx.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 32, 128);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.025, z); g.add(m); };
    streak('#c8782a', 1.5, 8, 0, -4.4, 0.42); streak('#ffb060', 0.5, 6, 0.2, -3.6, 0.35); streak('#d89040', 0.35, 6, -0.7, -3.4, 0.2); streak('#ffa850', 0.45, 7, 2.6, -17.4, 0.3); }
  // extra standing water along the walking line, so the lane shines
  for (const [x, z, sx] of [[0.3, -3.2, 1.6], [-0.6, -5.5, 1.2], [0.5, -7.2, 1.4]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.8, 20), puddle); p.rotation.x = -Math.PI / 2; p.scale.set(sx, 1.4, 1); p.position.set(x, 0.013, z); g.add(p); }

  // streetlamp at (2.6, 0, -14): pole 4.5 m, arm, lamp head, glass, bulb + PointLight (~150 cd)
  const metal = flat('#2c2b29', { metalness: 0.6, roughness: 0.5 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.5, 12), metal); pole.position.set(2.6, 2.25, -14); g.add(pole);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.4, 12), metal); base.position.set(2.6, 0.2, -14); g.add(base);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.16, 14), metal); hood.position.set(2.6, 4.62, -14); g.add(hood);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffc880' })); globe.position.set(2.6, 4.4, -14); g.add(globe);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffa850' })); bulb.position.set(2.6, 4.35, -14); bulb.visible = false; g.add(bulb);
  const l = new THREE.PointLight('#ffa850', 150, 30, 2); l.position.set(2.6, 4.35, -14); g.add(l);
  // a faint halo around the lamp
  { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,190,110,0.8)'); gr.addColorStop(1, 'rgba(255,190,110,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, fog: false, opacity: 0.55 })); halo.scale.set(2.2, 2.2, 1); halo.position.set(2.6, 4.4, -14); g.add(halo); }
  // a utility pole with sagging wires further down the lane
  { const up = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 7, 8), dark); up.position.set(-2.6, 3.5, -26); g.add(up); wbox(g, [1.6, 0.08, 0.08], [-2.6, 6.6, -26], dark, 1);
    const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 21 }, (_, i) => new THREE.Vector3(-2.6 + 0.6 * Math.sin(i), 6.6 - 0.5 * Math.sin((i / 20) * Math.PI), -26 + (i / 20) * 12 - 6))), new THREE.LineBasicMaterial({ color: '#15171a' })); void wire; }
  void mergeGeometries;
  return {
    group: g,
    update() {},
    marks: {
      gate: new THREE.Vector3(0, 0, 1),
      walkTo: new THREE.Vector3(0, 0, -9),
      lamp: new THREE.Vector3(2.6, 4.5, -14),
    },
    options: {},
  };
}
