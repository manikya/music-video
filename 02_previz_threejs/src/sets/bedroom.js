// bedroom: heritage four-poster bedroom (her room / his room). Layout/marks follow SETS_SPEC.md; PBR + furniture detail.
import * as THREE from 'three';
import { pbr, flat, wbox } from '../assets.js';

export default function build() {
  const g = new THREE.Group();
  const floor = pbr('planks', { color: '#6a4a30', roughness: 0.7 });
  const wall = pbr('plaster', { color: '#81796d', roughness: 1 });
  const dark = pbr('planks', { color: '#4e3220', roughness: 0.75 });
  const timber = pbr('planks', { color: '#72492c', roughness: 0.8 });
  const sheets = flat('#d8d4ca', { roughness: 1 });
  const pillowMat = flat('#ece8de', { roughness: 1 });
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 14);

  // floor + walls (x = +3, z = +3, z = -2.5); the x = -3 wall has two slatted window openings
  wbox(g, [6, 0.1, 5.5], [0, -0.05, 0.25], floor, 1.4);
  wbox(g, [6, 3.6, 0.1], [0, 1.8, 3.05], wall, 2.5);
  wbox(g, [6, 3.6, 0.1], [0, 1.8, -2.55], wall, 2.5);
  wbox(g, [0.1, 3.6, 5.5], [3.05, 1.8, 0.25], wall, 2.5);
  for (const [z0, z1] of [[-2.5, -1.5], [-0.3, 0.6], [1.8, 3]]) wbox(g, [0.1, 3.6, z1 - z0], [-3.05, 1.8, (z0 + z1) / 2], wall, 2.5);
  for (const z of [-0.9, 1.2]) { wbox(g, [0.1, 0.4, 1.2], [-3.05, 0.2, z], wall, 2.5); wbox(g, [0.1, 1.0, 1.2], [-3.05, 3.1, z], wall, 2.5); }
  // tall slatted windows on x = -3 (z -1.5..-0.3 and 0.6..1.8, 2.2 m from y 0.4): frame + vertical wooden slats
  for (const z of [-0.9, 1.2]) {
    for (const dz of [-0.62, 0.62]) wbox(g, [0.14, 2.3, 0.07], [-3.02, 1.5, z + dz], dark, 0.6);
    for (const y of [0.37, 2.63]) wbox(g, [0.14, 0.08, 1.3], [-3.02, y, z], dark, 0.6);
    wbox(g, [0.16, 0.06, 1.34], [-2.99, 0.4, z], dark, 0.6);
    const slats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 2.2, 0.06), timber, 10), o = new THREE.Object3D();
    for (let i = 0; i < 10; i++) { o.position.set(-3.01, 1.5, z - 0.54 + i * 0.12); o.rotation.set(0, 0, 0); o.updateMatrix(); slats.setMatrixAt(i, o.matrix); }
    g.add(slats);
  }
  // skirting + ceiling beams
  wbox(g, [6, 0.16, 0.04], [0, 0.08, 2.96], dark, 1); wbox(g, [6, 0.16, 0.04], [0, 0.08, -2.46], dark, 1); wbox(g, [0.04, 0.16, 5.5], [2.96, 0.08, 0.25], dark, 1);
  for (const z of [-1.5, 0, 1.5]) wbox(g, [6, 0.16, 0.14], [0, 3.52, z], dark, 1);

  const grand = new THREE.Group(); g.add(grand); // his four-poster room furniture (06B); her narrow girlhood bed (06A) replaces it
  // four-poster bed: mattress top at y 0.6, white sheets, two pillows, turned posts to 2.2, frame, headboard at z -1.25
  wbox(grand, [1.7, 0.32, 2.15], [0, 0.34, -0.15], dark, 0.8);                         // base/frame
  wbox(grand, [1.6, 0.18, 2.1], [0, 0.6 - 0.09, -0.15], sheets, 0.9);                  // mattress (top 0.6)
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 1.5), sheets); duvet.position.set(0, 0.64, 0.05); grand.add(duvet);
  for (const x of [-0.4, 0.4]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12), pillowMat); p.scale.set(0.55, 0.1 / 0.5, 0.35); p.position.set(x, 0.68, -0.95); grand.add(p); }
  const postGeo = lathe([[0.001, 0], [0.05, 0], [0.05, 0.25], [0.035, 0.35], [0.06, 0.5], [0.035, 0.7], [0.03, 1.5], [0.04, 1.6], [0.05, 1.7], [0.03, 2.2], [0.001, 2.2]]);
  for (const x of [-0.9, 0.9]) for (const z of [-1.25, 0.95]) { const p = new THREE.Mesh(postGeo, dark); p.position.set(x, 0, z); grand.add(p); }
  wbox(grand, [1.9, 0.08, 0.08], [0, 2.2, -1.25], dark, 0.6); wbox(grand, [1.9, 0.08, 0.08], [0, 2.2, 0.95], dark, 0.6);
  for (const x of [-0.9, 0.9]) wbox(grand, [0.08, 0.08, 2.28], [x, 2.2, -0.15], dark, 0.6);
  wbox(grand, [1.8, 0.55, 0.1], [0, 0.55, -1.25], dark, 0.8);                           // headboard
  wbox(grand, [1.5, 0.35, 0.03], [0, 0.6, -1.19], timber, 0.5);                         // carved panel
  wbox(grand, [1.9, 1.2, 0.06], [0, 1.6, -1.27], dark, 0.8);                            // tall headboard back
  wbox(grand, [1.8, 0.4, 0.06], [0, 0.4, 0.95], dark, 0.8);                             // footboard
  // chest at the foot, bedside table, rug
  wbox(grand, [1.2, 0.45, 0.5], [0, 0.225, 1.55], timber, 0.7); wbox(grand, [1.24, 0.05, 0.54], [0, 0.47, 1.55], dark, 0.7);
  wbox(grand, [0.45, 0.55, 0.4], [1.3, 0.275, -1.0], timber, 0.6); wbox(grand, [0.5, 0.04, 0.45], [1.3, 0.57, -1.0], dark, 0.6);
  { const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), pbr('fabric', { color: '#8a4a3a', roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.1, 0.006, 0.3);
    const uv = rug.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 5); grand.add(rug); }
  // small dark framed photo above the headboard at (0, 1.8, -2.45)
  wbox(grand, [0.5, 0.4, 0.05], [0, 1.8, -2.46], dark, 0.5);
  wbox(grand, [0.42, 0.32, 0.02], [0, 1.8, -2.43], flat('#28211d', { roughness: 0.4 }), 0.5);
  wbox(grand, [0.3, 0.2, 0.01], [0, 1.8, -2.42], flat('#4a4238', { roughness: 0.5 }), 0.5);


  // her narrow girlhood bed (06A): plain iron/wood single bed along the back wall, thin mattress, cotton sheet, one pillow, a small stool + candle-less nightstand
  const narrow = new THREE.Group(); g.add(narrow);
  const cotton = flat('#a9a8a2', { roughness: 1 }), nPillow = flat('#b4b2aa', { roughness: 1 });
  const iron = flat('#2a2623', { roughness: 0.6 });
  const nx = 0.45, nz0 = -2.4, nz1 = -0.3; // bed spans z -2.4 .. -0.3, centred on x 0.45, width 0.9
  wbox(narrow, [0.9, 0.12, 2.1], [nx, 0.28, (nz0 + nz1) / 2], timber, 0.8);          // frame
  wbox(narrow, [0.84, 0.16, 2.0], [nx, 0.42, (nz0 + nz1) / 2], cotton, 0.9);         // thin mattress, top at 0.5
  const pil = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12), nPillow); pil.scale.set(0.7, 0.2, 0.5); pil.position.set(nx, 0.57, -2.1); narrow.add(pil);
  for (const x of [nx - 0.45, nx + 0.45]) for (const z of [nz0 - 0.03, nz1 + 0.03]) wbox(narrow, [0.05, 0.4, 0.05], [x, 0.2, z], iron, 0.5); // legs
  for (const x of [nx - 0.45, nx + 0.45]) wbox(narrow, [0.05, 0.9, 0.05], [x, 0.7, nz0 - 0.03], timber, 0.5);                             // headboard posts
  wbox(narrow, [0.9, 0.5, 0.04], [nx, 0.78, nz0 - 0.03], timber, 0.8); wbox(narrow, [0.94, 0.05, 0.06], [nx, 1.06, nz0 - 0.03], dark, 0.8); // plain timber headboard (no bars)
  wbox(narrow, [0.9, 0.03, 0.03], [nx, 0.55, nz1 + 0.03], iron, 0.5);                                                                   // foot rail
  wbox(narrow, [0.4, 0.4, 0.34], [nx - 0.85, 0.2, -2.2], timber, 0.7); wbox(narrow, [0.44, 0.03, 0.38], [nx - 0.85, 0.41, -2.2], dark, 0.7); // nightstand by the bed
  // plain cotton bedsheet over her (06A): a draped heightfield following the side-lying silhouette, chest to feet, hanging over the long edge
  {
    const sheetMat = flat('#d9d6cc', { roughness: 1 }); sheetMat.side = THREE.DoubleSide;
    const zA = -1.6, zB = -0.26, W = 1.3, NX = 52, NZ = 70;
    const prof = [[-1.6, 0.3], [-1.5, 0.33], [-1.4, 0.34], [-1.3, 0.34], [-1.2, 0.28], [-1.1, 0.24], [-0.95, 0.27], [-0.8, 0.21], [-0.6, 0.12], [-0.4, 0.09], [-0.26, 0.06]]; // body height above the mattress along z
    const prf = (z) => { for (let i = 1; i < prof.length; i++) if (z <= prof[i][0]) { const [a, b] = [prof[i - 1], prof[i]], t = (z - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (t * t * (3 - 2 * t)); } return prof[prof.length - 1][1]; };
    const geo = new THREE.PlaneGeometry(W, zB - zA, NX, NZ); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i), v = p.getZ(i) + (zB + zA) / 2; // u across bed (0 = centre line), v = world z
      const cx = 0.03; // body ridge sits slightly toward her back
      const d = (u - cx) / (u < cx ? 0.4 : 0.26), ridge = Math.exp(-d * d * 0.9) * prf(v);
      const edge = Math.abs(u) - 0.42; // past the mattress edge: the sheet falls away
      let y = 0.515 + ridge + 0.014 * Math.sin(v * 11 + u * 6 + 1.0) * Math.exp(-d * d * 0.5) + 0.006 * Math.sin(u * 17 + v * 5) + 0.008 * Math.sin(v * 27 - u * 9) * Math.exp(-d * d * 0.7);
      let x = u;
      if (edge > 0 && u < 0) { y = 0.515 + ridge * Math.max(0, 1 - edge / 0.1) - 0.02 * Math.min(edge / 0.08, 1); x = u; if (edge > 0.1) y = 0.47; } // far side: tucked under the mattress
      else if (edge > 0) { const f = Math.min(edge / 0.16, 1); y = 0.515 + ridge * (1 - f) - 0.26 * f * (0.8 + 0.2 * Math.sin(v * 9)); x = Math.sign(u) * (0.42 + 0.02 * f + Math.max(0, edge - 0.16) * 0.0); if (edge > 0.16) y = Math.min(y, 0.255); }
      if (v < -1.75) y -= (-1.75 - v) * 0.0; // top hem stays level
      p.setXYZ(i, nx + x, y, v);
    }
    geo.computeVertexNormals();
    const sheet = new THREE.Mesh(geo, sheetMat); sheet.castShadow = true; sheet.receiveShadow = false; narrow.add(sheet); sheet.visible = false; // (06A: she now sits on the bed, no sheet over her) no self-shadow: acne on the folds reads as a grid
  }
  narrow.visible = false;

  // sheer curtains, billowing with song time
  const curtains = [];
  const sheer = new THREE.MeshStandardMaterial({ color: '#e8e1d5', transparent: true, opacity: 0.38, side: THREE.DoubleSide, roughness: 1, depthWrite: false });
  for (const z of [-0.9, 1.2]) {
    wbox(g, [0.05, 0.05, 1.6], [-2.92, 2.75, z], dark, 0.5);
    for (let q = 0; q < 5; q++) {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 2.1, 3, 1), sheer);
      c.rotation.y = Math.PI / 2; c.position.set(-2.94, 1.5, z - 0.42 + q * 0.21); g.add(c); curtains.push(c);
    }
  }
  return {
    group: g,
    update(t) {
      curtains.forEach((c, i) => (c.position.x = -2.94 + 0.12 * Math.sin(t * 0.7 + i)));
    },
    marks: {
      bedEdgeRight: new THREE.Vector3(0.85, 0, 0),
      pillowL: new THREE.Vector3(-0.4, 0.68, -0.95),
      pillowR: new THREE.Vector3(0.4, 0.68, -0.95),
      windowL: new THREE.Vector3(-3, 1.5, -0.9),
    },
    options: {
      setVariant(v) {
        const her = v !== 'his';
        grand.visible = !her; narrow.visible = her;
        duvet.scale.y = v === 'his' ? 1.6 : 1;
        duvet.position.x = v === 'his' ? -0.3 : 0;
      },
    },
  };
}
