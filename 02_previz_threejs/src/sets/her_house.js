// her_house: her doorway and the warm hallway behind it. Layout/marks follow SETS_SPEC.md; PBR surfaces + details.
import * as THREE from 'three';
import { pbr, flat, wbox, mulberry, foamTexture, puffTexture } from '../assets.js';
import { coilCord } from '../props.js';

export default function build() {
  const g = new THREE.Group();
  const wall = pbr('plaster', { color: '#9a8a70', roughness: 1 });
  const timber = pbr('planks', { color: '#6a4630', roughness: 0.8 });
  const darkTimber = pbr('planks', { color: '#4a2e1e', roughness: 0.8 });
  const floor = pbr('planks', { color: '#7a5636', roughness: 0.6 });
  const fabric = pbr('fabric', { color: '#8a6a4a', roughness: 1 });

  // wall at z = 0 with a real 1.0 x 2.2 m doorway (spec), on the camera side it is a plain dim wall
  wbox(g, [3.5, 2.8, 0.15], [-2.25, 1.4, 0], wall, 2.5);
  wbox(g, [3.5, 2.8, 0.15], [2.25, 1.4, 0], wall, 2.5);
  wbox(g, [1.0, 0.6, 0.15], [0, 2.5, 0], wall, 2.5);
  // timber door frame with architrave, threshold and a carved lintel
  wbox(g, [0.09, 2.25, 0.22], [-0.545, 1.125, 0], darkTimber, 0.8);
  wbox(g, [0.09, 2.25, 0.22], [0.545, 1.125, 0], darkTimber, 0.8);
  wbox(g, [1.18, 0.09, 0.22], [0, 2.245, 0], darkTimber, 0.8);
  wbox(g, [1.5, 0.12, 0.26], [0, 2.36, 0], timber, 0.8);
  wbox(g, [1.0, 0.04, 0.3], [0, 0.02, 0], darkTimber, 0.8);
  wbox(g, [0.14, 2.3, 0.04], [-0.64, 1.15, -0.1], timber, 0.8); wbox(g, [0.14, 2.3, 0.04], [0.64, 1.15, -0.1], timber, 0.8);
  // skirting along the wall, both sides
  wbox(g, [7.9, 0.16, 0.04], [0, 0.08, -0.095], darkTimber, 0.8); wbox(g, [7.9, 0.16, 0.04], [0, 0.08, 0.095], darkTimber, 0.8);

  // dim room on the camera side: plank floor + left open so any camera position works
  wbox(g, [8, 0.08, 4], [0, -0.04, -2], pbr('planks', { color: '#3a2e24', roughness: 0.85 }), 1.4);

  // hallway behind her (z > 0): 2.5 m wide, 8 m deep, warm timber floor, ceiling with beams
  wbox(g, [2.5, 0.08, 8], [0, -0.04, 4], floor, 1.2);
  wbox(g, [2.5, 0.06, 8.1], [0, 2.53, 4], darkTimber, 1.2);
  for (let z = 0.8; z < 8; z += 1.6) wbox(g, [2.5, 0.16, 0.12], [0, 2.42, z], timber, 0.8);
  wbox(g, [2.5, 2.8, 0.1], [0, 1.4, 8.05], wall, 2.5);
  for (const x of [-1.25, 1.25]) {
    wbox(g, [0.08, 2.5, 8], [x, 1.25, 4], wall, 2.5);
    wbox(g, [0.04, 0.14, 8], [x - Math.sign(x) * 0.04, 0.07, 4], darkTimber, 0.8); // skirting
  }
  // timber louvred shutters on both side walls (frame + slats), closed
  for (const side of [-1, 1]) for (const z of [2.2, 5.0]) {
    const x = side * 1.19;
    wbox(g, [0.05, 1.7, 0.06], [x, 1.35, z - 0.45], darkTimber, 0.6); wbox(g, [0.05, 1.7, 0.06], [x, 1.35, z + 0.45], darkTimber, 0.6);
    wbox(g, [0.05, 0.06, 0.96], [x, 0.52, z], darkTimber, 0.6); wbox(g, [0.05, 0.06, 0.96], [x, 2.18, z], darkTimber, 0.6);
    wbox(g, [0.04, 0.05, 0.94], [x, 1.35, z], darkTimber, 0.6);
    const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.04, 0.86), timber, 20), o = new THREE.Object3D();
    for (let i = 0; i < 20; i++) { o.position.set(x - side * 0.01, 0.58 + i * 0.08, z); o.rotation.set(side * 0.0, 0, 0.5 * side); o.updateMatrix(); sl.setMatrixAt(i, o.matrix); }
    g.add(sl);
  }
  // cane chair (0.75, 0, 3.5): seat, legs, curved-ish back with cane weave panel
  wbox(g, [0.55, 0.04, 0.5], [0.75, 0.42, 3.5], timber, 0.6);
  for (const dx of [-0.24, 0.24]) for (const dz of [-0.21, 0.21]) wbox(g, [0.04, 0.42, 0.04], [0.75 + dx, 0.21, 3.5 + dz], darkTimber, 0.4);
  for (const dx of [-0.24, 0.24]) wbox(g, [0.04, 0.55, 0.04], [0.75 + dx, 0.7, 3.71], darkTimber, 0.4);
  wbox(g, [0.5, 0.4, 0.02], [0.75, 0.72, 3.71], pbr('fabric', { color: '#b89a68', roughness: 1 }), 0.3);
  wbox(g, [0.5, 0.04, 0.04], [0.75, 0.94, 3.71], darkTimber, 0.4);
  // runner rug
  { const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 6.5), fabric); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.006, 4.2);
    const uv = rug.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 8); g.add(rug); }
  // small framed photo on the side wall at (1.2, 1.6, 2.5)
  wbox(g, [0.04, 0.34, 0.26], [1.2, 1.6, 2.5], darkTimber, 0.4);
  wbox(g, [0.02, 0.28, 0.2], [1.18, 1.6, 2.5], flat('#29211c', { roughness: 0.4 }), 0.4);
  wbox(g, [0.01, 0.2, 0.14], [1.17, 1.6, 2.5], flat('#6a5e50', { roughness: 0.6 }), 0.4);

  // warm wall sconces: brass backplate + frosted glass + PointLight (~5 cd)
  const brass = flat('#b69247', { metalness: 0.7, roughness: 0.35 });
  const glow = new THREE.MeshBasicMaterial({ color: '#ffd9a0' });
  for (let i = 0; i < 4; i++) {
    const side = i % 2 ? 1 : -1, z = 1.5 + i * 1.8;
    wbox(g, [0.04, 0.22, 0.1], [side * 1.22, 1.8, z], brass, 0.4);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), glow); bulb.position.set(side * 1.12, 1.82, z); g.add(bulb);
    const l = new THREE.PointLight('#ffbe78', 5, 5, 2); l.position.set(side * 1, 1.8, z); g.add(l);
  }

  // faceless guests, back and forth across the hallway at z 3..6
  const guests = [];
  const gm = [pbr('fabric', { color: '#6a625a', roughness: 1 }), flat('#6a625a')];
  for (let i = 0; i < 4; i++) {
    const q = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.75, 4, 10), gm[0]);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), gm[1]);
    body.position.y = 0.55; head.position.y = 1.15; q.add(body, head);
    q.position.set(-0.75 + i * 0.5, 0, 3 + i * 0.8);
    g.add(q); guests.push(q);
  }
  const S0 = (c, o = {}) => flat(c, o);

  // night-room per-frame (pure function of song time): breakers, glitter shimmer, curtain sway, cord
  const nightUpdate = (t) => {
    foams.forEach((m, i) => {
      const f = (t * (0.055 + i * 0.006) + i / foams.length) % 1;           // 0 = far, 1 = at the shore
      m.position.z = -34 + f * 24.5; m.scale.set(1, 0.6 + f * 1.1, 1);
      m.material.opacity = 0.75 * Math.sin(Math.PI * Math.min(1, f * 1.15)) ** 1.3 * (0.6 + 0.4 * Math.sin(i * 3.1 + t * 0.4));
      m.material.map.offset.x = (i * 0.31 + t * 0.003 * (i % 2 ? 1 : -1)) % 1;
    });
    swash.material.opacity = 0.14 + 0.1 * Math.sin(t * 0.7);
    ribbon.material.map.offset.y = (t * 0.04) % 1; ribbon.material.opacity = 0.28 + 0.08 * Math.sin(t * 1.3);
    const wind = windOn ? 1 : 0.15;
    for (const c of curtGeo) {
      const p = c.geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = c.base[i * 3 + 1], k = Math.min(1, -y / 2.3);
        p.setZ(i, wind * k * (0.07 + 0.05 * Math.sin(t * 0.9 + c.d)) * (1 + 0.5 * Math.sin(t * 1.7 + c.base[i * 3] * 6 + y * 3)) * shutters);
        p.setX(i, c.base[i * 3] + c.d * wind * k * 0.04 * Math.sin(t * 1.1) * shutters);
      }
      p.needsUpdate = true;
    }
    if (cordEnd !== undefined) {
      const a = cordA, b = cordEnd ?? new THREE.Vector3(18.62, 0.68, -0.98);
      coilCord(cordMesh, a, b, 0.2, 30, 0.007);
      cordMesh.visible = true;
    }
  };
  let windOn = false;
  const cordA = new THREE.Vector3(18.7, 0.68, -0.8);

  // ═══ her night room (03B-03D, 10C-10F): a second room of this set, 20 m east of the doorway ═══════════════════════════
  // room x 17.5..22.5, z -2.5..2.5; sea-facing window in the north wall at x 20 (1.4 m wide, sill 0.95, head 2.3) with louvred shutters
  // that open (options.setShutters), a curtain, a low phone table on the west wall (rotary landline + coiled cord), the moonlit sea outside.
  const NX = 20;
  const nWall = pbr('plaster', { color: '#6a6a5c', roughness: 1, normalScale: 1.8 }); // lime-washed, aged, dark enough for moonlight // lime-washed, aged, much darker so moonlight does not blow it out
  const nFloor = pbr('planks', { color: '#6a4a30', roughness: 0.7 });
  wbox(g, [5.2, 0.1, 5.2], [NX, -0.05, 0], nFloor, 1.4);
  wbox(g, [0.12, 3.0, 5.4], [17.44, 1.5, 0], nWall, 2.5);                         // west wall
  wbox(g, [0.12, 3.0, 5.4], [22.56, 1.5, 0], nWall, 2.5);                         // east wall
  wbox(g, [5.4, 3.0, 0.12], [NX, 1.5, 2.56], nWall, 2.5);                         // south wall
  wbox(g, [1.9, 3.0, 0.2], [NX - 0.7 - 0.95 - 0.0, 1.5, -2.6], nWall, 2.5);       // north wall, left of the window (x 17.5..19.3)
  wbox(g, [1.9, 3.0, 0.2], [NX + 0.7 + 0.95, 1.5, -2.6], nWall, 2.5);             // right of the window (x 20.7..22.5)
  wbox(g, [1.4, 0.95, 0.2], [NX, 0.475, -2.6], nWall, 2.5);                       // under the window
  wbox(g, [1.4, 0.7, 0.2], [NX, 2.65, -2.6], nWall, 2.5);                         // above the window
  for (const z of [-1.3, 0.2, 1.7]) wbox(g, [5.2, 0.16, 0.14], [NX, 2.92, z], darkTimber, 0.8);
  for (const [sx, sz, x, z] of [[5.2, 0.03, NX, -2.48], [0.03, 5, 17.52, 0], [0.03, 5, 22.48, 0], [5.2, 0.03, NX, 2.48]]) wbox(g, [sx, 0.14, sz], [x, 0.07, z], darkTimber, 1);
  // window frame, sill, head
  for (const x of [-0.72, 0.72]) wbox(g, [0.08, 1.4, 0.22], [NX + x, 1.65, -2.52], darkTimber, 0.8);
  wbox(g, [1.52, 0.08, 0.22], [NX, 2.34, -2.52], darkTimber, 0.8);
  wbox(g, [1.62, 0.05, 0.3], [NX, 0.975, -2.42], timber, 0.8);                  // sill (a ledge she could lean on)
  // shutters: two louvred leaves hinged at the jambs, swing into the room (0 closed .. 1 open ~100 deg)
  const shutM = pbr('planks', { color: '#46564c', roughness: 0.85, normalScale: 1.3 }); // weathered sea-green painted wood
  const shutterLeaf = (dir) => {
    const hinge = new THREE.Group(); hinge.position.set(NX + dir * 0.7, 0, -2.44); g.add(hinge);
    const leaf = new THREE.Group(); leaf.position.x = -dir * 0.35; hinge.add(leaf);
    const bx = (sz, p, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(...sz), shutM); q.position.set(...p); q.castShadow = q.receiveShadow = true; leaf.add(q); };
    bx([0.7, 0.07, 0.045], [0, 1.0 + 1.325 + 0.0 - 0.0, 0], darkTimber); bx([0.7, 0.07, 0.045], [0, 1.0 - 0.0 + 0.0 - 0.0 + 0.0, 0], darkTimber);
    for (const x of [-0.31, 0.31]) bx([0.08, 1.4, 0.045], [x, 1.65, 0], darkTimber);
    for (let i = 0; i < 12; i++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.035, 0.012), shutM); sl.position.set(0, 1.08 + i * 0.1, 0); sl.rotation.x = 0.55; sl.castShadow = true; leaf.add(sl); }
    bx([0.5, 0.06, 0.05], [0, 1.65, 0], darkTimber);
    return hinge;
  };
  const shL = shutterLeaf(-1), shR = shutterLeaf(1); // dir = which jamb: -1 left (x 19.3), +1 right (x 20.7)
  // curtain panels (sheer cotton) either side, swaying with the sea breeze
  const curtGeo = [], curtMat = new THREE.MeshStandardMaterial({ color: '#2a2620', roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const curtains = [-1, 1].map((d) => {
    const geo = new THREE.PlaneGeometry(0.55, 2.3, 6, 14); geo.translate(0, -1.15, 0);
    const m = new THREE.Mesh(geo, curtMat); m.position.set(NX + d * 0.98, 2.4, -2.28); m.castShadow = true; g.add(m);
    curtGeo.push({ geo, base: geo.attributes.position.array.slice(), d, m }); return m;
  });
  wbox(g, [2.5, 0.03, 0.03], [NX, 2.42, -2.27], flat('#b69247', { metalness: 0.6, roughness: 0.4 }), 1);
  // ── the world outside: dark beach, sea with breaking foam lines, moon + glitter path, distant headland ──
  const sandM = new THREE.MeshStandardMaterial({ color: '#3a3a40', roughness: 1 });
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(120, 8), sandM); sand.rotation.x = -Math.PI / 2; sand.position.set(NX, -0.55, -6.7); g.add(sand);
  const seaTex = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const cx = cv.getContext('2d'), r = mulberry(11);
    const gr = cx.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#16283c'); gr.addColorStop(1, '#0a1220'); cx.fillStyle = gr; cx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 300; i++) { cx.fillStyle = `rgba(120,150,190,${0.05 + r() * 0.12})`; cx.fillRect(r() * 256, r() * 256, 6 + r() * 30, 1); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 40); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 800), new THREE.MeshBasicMaterial({ map: seaTex, color: '#8aa0bc', fog: false })); sea.rotation.x = -Math.PI / 2; sea.position.set(NX, -0.7, -400); g.add(sea);
  // sky + moon + stars + the far headland, one backdrop 420 m away
  const skyTex = (() => { const W = 2048, H = 1024, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d'), r = mulberry(5);
    const gr = cx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#03060d'); gr.addColorStop(0.6, '#0d1a30'); gr.addColorStop(0.93, '#2a4466'); gr.addColorStop(1, '#3a5878'); cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < 380; i++) { cx.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.7})`; const q = r() < 0.08 ? 2 : 1; cx.fillRect(r() * W, r() * H * 0.8, q, q); }
    const mx = 760, my = 560, mg = cx.createRadialGradient(mx, my, 0, mx, my, 240); mg.addColorStop(0, 'rgba(235,235,215,0.55)'); mg.addColorStop(1, 'rgba(235,235,215,0)'); cx.fillStyle = mg; cx.fillRect(mx - 240, my - 240, 480, 480);
    // thin cloud bars crossing the moon
    for (let i = 0; i < 5; i++) { cx.fillStyle = `rgba(20,34,56,${0.35 + r() * 0.3})`; cx.beginPath(); cx.ellipse(mx - 200 + r() * 600, my - 60 + r() * 140, 160 + r() * 220, 5 + r() * 9, 0, 0, 7); cx.fill(); }
    // headland silhouette: long dark ridge on the right, a few lit windows
    cx.fillStyle = '#05080e'; cx.beginPath(); cx.moveTo(1200, H);
    const hy = (x) => H - 110 - 70 * Math.exp(-(((x - 1560) / 260) ** 2)) - 36 * Math.exp(-(((x - 1900) / 140) ** 2)) - 12 * Math.sin(x * 0.03) - 4 * Math.sin(x * 0.11);
    for (let x = 1200; x <= W; x += 8) cx.lineTo(x, hy(x) + 70); cx.lineTo(W, H); cx.closePath(); cx.fill();
    cx.fillStyle = '#ffc070'; for (const x of [1470, 1488, 1624]) cx.fillRect(x, hy(x) + 70 + 4, 3, 3);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(900, 450), new THREE.MeshBasicMaterial({ map: skyTex, fog: false, toneMapped: false, color: '#9aa4b4' })); sky.position.set(NX, 218, -420); g.add(sky);
  const moonM = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#f4efd6', fog: false, toneMapped: false })); moonM.position.set(NX - 70 + 0, 110, -419); g.add(moonM);
  // glitter path: a ribbon from the moon's foot toward the shore, additive, shimmering with song time
  const glit = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 512; const cx = cv.getContext('2d'), r = mulberry(21);
    cx.fillStyle = '#000'; cx.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 700; i++) { const y = Math.pow(r(), 0.8) * 512, w = 6 + r() * 40; cx.fillStyle = `rgba(230,236,230,${0.15 + r() * 0.7})`; cx.fillRect(64 - w / 2 + (r() - 0.5) * 30, y, w, 1 + (y / 512) * 2); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ribbon = (() => { const gm = new THREE.BufferGeometry(); const n = 24, pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) { const s = i / n, z = -398 + s * 388, x = NX - 70 * (1 - s) + 0, w = 6 + s * s * 40; pos.push(x - w, -0.66, z, x + w, -0.66, z); uv.push(0, s * 3, 1, s * 3); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gm.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gm.setIndex(idx);
    const m = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ map: glit, color: '#8696a8', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.3 })); g.add(m); return m; })();
  // breaking foam lines rolling in toward the beach (z -9 .. -34), all functions of song time
  const foamT = foamTexture();
  const foams = [];
  for (let i = 0; i < 6; i++) {
    const tx = foamT.clone(); tx.needsUpdate = true; tx.repeat.set(14 + i * 3, 1); tx.offset.x = i * 0.31;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 2.4), new THREE.MeshBasicMaterial({ map: tx, color: '#cfe0ee', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 }));
    m.rotation.x = -Math.PI / 2; m.position.set(NX, -0.66, -20); g.add(m); foams.push(m);
  }
  const swash = new THREE.Mesh(new THREE.PlaneGeometry(260, 1.4), new THREE.MeshBasicMaterial({ map: foamT, color: '#c0d2e2', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.5 })); swash.rotation.x = -Math.PI / 2; swash.position.set(NX, -0.54, -9.2); g.add(swash);
  // rocks below the window for the breakers to hit
  { const rm = flat('#1a1d22', { roughness: 0.9 }), rr = mulberry(40);
    for (let i = 0; i < 9; i++) { const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + rr() * 1.1, 1), rm); rk.position.set(NX - 12 + rr() * 24, -0.5, -8.5 - rr() * 3); rk.scale.set(1.3, 0.7, 1); g.add(rk); } }
  // ── furniture ──
  const stool = new THREE.Group(); stool.position.set(19.45, 0, -0.9); g.add(stool);
  { const bx = (sz, p, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(...sz), m); q.position.set(...p); q.castShadow = true; stool.add(q); };
    bx([0.42, 0.04, 0.4], [0, 0.45, 0], timber); for (const x of [-0.17, 0.17]) for (const z of [-0.15, 0.15]) bx([0.04, 0.45, 0.04], [x, 0.225, z], darkTimber); bx([0.34, 0.03, 0.03], [0, 0.2, 0.15], darkTimber); bx([0.34, 0.03, 0.03], [0, 0.2, -0.15], darkTimber); }
  const TX = 0.2; const tbl = new THREE.Group(); tbl.position.x = TX; g.add(tbl); // phone table group, moved toward her stool so she reaches it
  // phone table (west wall) and the rotary landline
  wbox(tbl, [0.5, 0.04, 0.62], [18.58, 0.6, -0.9], timber, 0.6);
  for (const x of [18.4, 18.76]) for (const z of [-1.17, -0.63]) wbox(tbl, [0.04, 0.58, 0.04], [x, 0.29, z], darkTimber, 0.4);
  wbox(tbl, [0.4, 0.03, 0.5], [18.58, 0.28, -0.9], darkTimber, 0.4);
  wbox(tbl, [0.3, 0.004, 0.4], [18.6, 0.622, -0.9], S0('#46423a'), 0.5);               // doily
  const phone = new THREE.Group(); phone.position.set(18.62, 0.62, -0.9); phone.rotation.y = -0.6; tbl.add(phone); // turned a little toward the camera side so the dial and the receiver both read
  const bk = new THREE.MeshStandardMaterial({ color: '#7a1f1a', roughness: 0.25, metalness: 0.1 });
  const brassP = S0('#9c7f3c', { metalness: 0.45, roughness: 0.5 });
  { const bx = (geo, p, m, rot) => { const q = new THREE.Mesh(geo, m); q.position.set(...p); if (rot) q.rotation.set(...rot); q.castShadow = true; phone.add(q); return q; };
    bx(new THREE.BoxGeometry(0.26, 0.04, 0.24), [0, 0.02, 0], bk);                 // base plate
    bx(new THREE.BoxGeometry(0.2, 0.05, 0.2), [-0.01, 0.065, 0], bk);              // body, top at 0.09
    bx(new THREE.BoxGeometry(0.06, 0.03, 0.17), [-0.045, 0.1, 0], bk);             // raised ridge under the receiver
    for (const z of [-0.07, 0.07]) { bx(new THREE.BoxGeometry(0.02, 0.026, 0.02), [-0.04, 0.128, z], brassP); bx(new THREE.BoxGeometry(0.03, 0.006, 0.026), [-0.04, 0.143, z], brassP); } // cradle forks
  }
  // the dial: finger plate with 10 holes, rotates with the dialling hand
  const dialGroup = new THREE.Group(); dialGroup.position.set(0.03, 0.105, 0); dialGroup.rotation.z = -0.5; phone.add(dialGroup);
  { for (let i = 0; i < 10; i++) { const a = 1.3 + i * 0.5 + 0.0; const h = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 10), S0('#1a0e0c')); h.position.set(Math.cos(a) * 0.044, 0.009, Math.sin(a) * 0.044); dialGroup.add(h); }
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.006, 28), S0('#b9ae92')); disc.position.y = 0.004; dialGroup.add(disc);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 12), brassP); cap.position.y = 0.011; dialGroup.add(cap); }
  const cordMesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.5 })); cordMesh.castShadow = true; cordMesh.frustumCulled = false; g.add(cordMesh);
  let cordEnd = null;
  // small brass table lamp on the phone table: the dim warm practical for her face
  { const lb = flat('#b69247', { metalness: 0.6, roughness: 0.4 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.14, 14), lb); base.position.set(18.5, 0.69, -1.12); tbl.add(base);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.13, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#7a4e28', side: THREE.DoubleSide })); shade.position.set(18.5, 0.83, -1.12); tbl.add(shade);
    const lampL = new THREE.PointLight('#ffb067', 0.5, 4.5, 2); lampL.position.set(18.55, 0.85, -1.05); tbl.add(lampL); }
  // bed against the south wall + a woven mat, so the dark room reads as a bedroom
  wbox(g, [2.0, 0.28, 1.0], [NX + 1.4, 0.34, 1.95], darkTimber, 0.8);
  wbox(g, [1.92, 0.14, 0.92], [NX + 1.4, 0.55, 1.95], pbr('fabric', { color: '#7a6a58', roughness: 1 }), 0.6);
  wbox(g, [0.5, 0.1, 0.36], [NX + 2.05, 0.66, 1.95], S0('#cdc3b0'), 0.4);
  { const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), pbr('fabric', { color: '#6a4a38', roughness: 1 })); mat.rotation.x = -Math.PI / 2; mat.position.set(NX - 0.1, 0.006, -0.2); g.add(mat); }
  // a faint moonlight patch on the floor and the east wall, from the window (a decal, so the room keeps its shape in dark shots)
  { const patch = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ map: puffTexture(), color: '#6d86b4', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })); patch.rotation.x = -Math.PI / 2; patch.position.set(NX + 0.2, 0.012, -1.3); g.add(patch); }
  let shutters = 1;
  const setShut = (v) => { shutters = Math.min(1, Math.max(0, v)); shL.rotation.y = -shutters * 1.75; shR.rotation.y = shutters * 1.75; };
  setShut(1);

  // marks for the hand IK (world space)
  const nightMarks = (() => {
    phone.updateMatrixWorld(true); g.updateMatrixWorld(true);
    const dl = new THREE.Vector3(0.03, 0.105, 0).applyMatrix4(phone.matrixWorld);
    const q = phone.getWorldQuaternion(new THREE.Quaternion());
    const n = new THREE.Vector3(Math.sin(0.5), Math.cos(0.5), 0).normalize().applyQuaternion(q); // dial plane normal (tilted toward +X)
    cordA.copy(phone.localToWorld(new THREE.Vector3(-0.1, 0.045, 0.06)));
    const cr = phone.localToWorld(new THREE.Vector3(-0.04, 0.157, 0));
    return {
      doorway: new THREE.Vector3(0, 0, 0.1), motherHand: new THREE.Vector3(-0.45, 1.1, -0.15),
      cradle: cr,   // where the handset rests, axis Z, cups up
      dial: dl, dialN: n, dialX: new THREE.Vector3(Math.cos(0.5), -Math.sin(0.5), 0).applyQuaternion(q), dialY: new THREE.Vector3(0, 0, 1).applyQuaternion(q),
      window: new THREE.Vector3(NX, 1.5, -2.5), phoneTable: new THREE.Vector3(18.58 + TX, 0.62, -0.9), stool: new THREE.Vector3(19.45, 0, -0.9),
    };
  })();

  return {
    group: g,
    update(t) {
      nightUpdate(t);
      guests.forEach((q, i) => (q.position.x = -0.8 + ((t * 0.22 + i * 0.31) % 1.6)));
    },
    marks: nightMarks,
    options: {
      setShutters: setShut,                         // 0 closed .. 1 open (fx.shutters)
      setWind: (v) => { windOn = !!v; g.userData.outdoor = !!v; }, // sea breeze through the open shutters: curtains + hair breeze (fx.wind)
      setDial: (a) => { dialGroup.rotation.y = a; }, // rotary dial turned by the dialling finger
      setCordEnd: (v) => { cordEnd = v ?? null; },
    },
  };
}
