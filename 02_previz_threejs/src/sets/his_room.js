// his_room: study with a window onto a moonlit sea. Layout/marks follow SETS_SPEC.md; PBR surfaces + furniture detail.
import * as THREE from 'three';
import { pbr, flat, wbox, mulberry, puffTexture } from '../assets.js';

function nightSeaTexture() {
  // dark sea + sky backdrop seen through the window: gradient, stars, moon glow and a moonlit band (procedural, deterministic)
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d'), rnd = mulberry(31);
  const g = cx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#050914'); g.addColorStop(0.5, '#0c1a2a'); g.addColorStop(0.52, '#1b3347'); g.addColorStop(0.56, '#0e1a26'); g.addColorStop(1, '#070d15');
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { cx.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.7})`; const s = rnd() < 0.1 ? 2 : 1; cx.fillRect(rnd() * W, rnd() * H * 0.5, s, s); }
  // moon glow (moon disc is a separate mesh) + glitter path on the water
  const mx = W * 0.396, my = H * 0.29, mg = cx.createRadialGradient(mx, my, 0, mx, my, 120);
  mg.addColorStop(0, 'rgba(240,235,200,0.55)'); mg.addColorStop(1, 'rgba(240,235,200,0)'); cx.fillStyle = mg; cx.fillRect(mx - 120, my - 120, 240, 240);
  for (let i = 0; i < 400; i++) { const y = H * 0.55 + Math.pow(rnd(), 1.5) * H * 0.4, x = mx + (rnd() - 0.5) * (20 + (y - H * 0.55) * 0.6); cx.fillStyle = `rgba(200,215,230,${0.1 + rnd() * 0.35})`; cx.fillRect(x, y, 2 + rnd() * 10, 1); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export default function build(ctx) {
  const g = new THREE.Group();
  const timber = pbr('planks', { color: '#8a6040', roughness: 0.9 });
  const darkTimber = pbr('planks', { color: '#5a3a24', roughness: 0.8 });
  const floorMat = pbr('planks', { color: '#7a5030', roughness: 0.75 });
  const wallMat = pbr('plaster', { color: '#8f8778', roughness: 1 });
  const S = (c, o = {}) => flat(c, o);
  const add = (geo, mat, pos) => { const m = new THREE.Mesh(geo, mat); m.position.copy(pos); g.add(m); return m; };

  // floor, walls (window wall at z = -2 with a real 1.2 x 1.5 opening, sill 0.9), skirting
  wbox(g, [5, 0.1, 4], [0, -0.05, 0], floorMat, 1.4);
  wbox(g, [5, 3.2, 0.1], [0, 1.6, 2.05], wallMat, 2.5);
  wbox(g, [0.1, 3.2, 4.2], [-2.55, 1.6, 0], wallMat, 2.5);
  wbox(g, [0.1, 3.2, 4.2], [2.55, 1.6, 0], wallMat, 2.5);
  wbox(g, [1.9, 3.2, 0.2], [-1.55, 1.6, -2.1], wallMat, 2.5); wbox(g, [1.9, 3.2, 0.2], [1.55, 1.6, -2.1], wallMat, 2.5);
  wbox(g, [1.2, 0.9, 0.2], [0, 0.45, -2.1], wallMat, 2.5); wbox(g, [1.2, 0.8, 0.2], [0, 2.8, -2.1], wallMat, 2.5);
  for (const [sx, sz, x, z] of [[5, 0.03, 0, 1.96], [0.03, 4, -2.48, 0], [0.03, 4, 2.48, 0]]) wbox(g, [sx, 0.14, sz], [x, 0.07, z], darkTimber, 1);
  // ceiling beams (no ceiling plane: shots from above stay open)
  for (const z of [-1.2, 0, 1.2]) wbox(g, [5, 0.14, 0.12], [0, 3.13, z], darkTimber, 1);

  // beyond the window: night sea backdrop (z -80) + moon disc at (-25, 30, -90)
  const sea = add(new THREE.PlaneGeometry(240, 120), new THREE.MeshBasicMaterial({ map: nightSeaTexture(), fog: false, toneMapped: false, color: '#7a8696' }), new THREE.Vector3(0, 4.6, -80)); // horizon (53% down the texture) lands at y = 1, as in the spec
  const moon = add(new THREE.CircleGeometry(2, 24), new THREE.MeshBasicMaterial({ color: '#f4efd0', fog: false }), new THREE.Vector3(-25, 30, -79.8));
  void moon;

  // window: frame, cross mullion, glass with rain streaks
  const glass = add(new THREE.PlaneGeometry(1.2, 1.5), new THREE.MeshBasicMaterial({ color: '#b5cde0', transparent: true, opacity: 0.15, depthWrite: false }), new THREE.Vector3(0, 1.65, -1.995));
  void glass;
  for (const x of [-0.6, 0.6]) wbox(g, [0.08, 1.62, 0.1], [x, 1.65, -2.02], darkTimber, 1);
  for (const y of [0.9, 2.4]) wbox(g, [1.28, 0.08, 0.1], [0, y, -2.02], darkTimber, 1);
  wbox(g, [0.04, 1.5, 0.05], [0, 1.65, -2.02], darkTimber, 1); wbox(g, [1.2, 0.04, 0.05], [0, 1.65, -2.02], darkTimber, 1);
  wbox(g, [1.5, 0.06, 0.3], [0, 0.88, -1.9], darkTimber, 1); // sill
  // curtains: two fabric panels pulled to the sides
  const fabric = pbr('fabric', { color: '#6a5a4c', roughness: 1, side: THREE.DoubleSide });
  for (const s of [-1, 1]) wbox(g, [0.35, 2.3, 0.06], [s * 0.95, 1.7, -1.85], fabric, 0.6);
  wbox(g, [2.3, 0.03, 0.03], [0, 2.9, -1.85], S('#b69247', { metalness: 0.6, roughness: 0.4 }), 1);

  // (the old desk is gone: the upright piano stands against the west wall, placed per shot as a prop; the lamps sit on its top)

  // electric lamp (tungsten) on the piano top, (-2.2, 1.46, -0.2)
  const dlG = new THREE.Group(); dlG.position.set(-2.75, 0.7, 1.5); g.add(dlG);
  const addTo = (grp, geo, mat, pos) => { const m = new THREE.Mesh(geo, mat); m.position.copy(pos); m.castShadow = true; grp.add(m); return m; };
  const lampShade = addTo(dlG, new THREE.ConeGeometry(0.11, 0.15, 20, 1, true), S('#65412a', { side: THREE.DoubleSide, emissive: '#ffb070', emissiveIntensity: 0.25 }), new THREE.Vector3(0.55, 1.12, -1.7));
  addTo(dlG, new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8), S('#2a2218'), new THREE.Vector3(0.55, 0.94, -1.7));
  addTo(dlG, new THREE.CylinderGeometry(0.06, 0.07, 0.02, 20), S('#2a2218'), new THREE.Vector3(0.55, 0.77, -1.7));
  const bulb = addTo(dlG, new THREE.SphereGeometry(0.025, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), new THREE.Vector3(0.55, 1.07, -1.7));
  const dl = new THREE.PointLight('#ffb070', 10, 6, 2); dl.position.set(0.55, 1.05, -1.7); dlG.add(dl);

  // pahana oil lamp on the piano top at (-2.05, 1.46, -1.2), at the front edge to the right of the music stand so it rakes across the sheet: footed brass dish + wick + teardrop flame
  const lampG = new THREE.Group(); lampG.position.set(-1.7, 0.7, 0.4); g.add(lampG);
  const brass = S('#b69247', { metalness: 0.75, roughness: 0.3 });
  const FL = [[0, 0], [0.0055, 0.004], [0.0085, 0.013], [0.0075, 0.026], [0.0035, 0.039], [0, 0.05]].map(([r, y]) => new THREE.Vector2(r, y));
  const flame = new THREE.Group(); flame.position.set(-0.35, 0.925, -1.6); lampG.add(flame);       // base of the flame sits on the wick; update() leans / shrinks it
  const flameOuter = new THREE.Mesh(new THREE.LatheGeometry(FL, 14), new THREE.MeshBasicMaterial({ color: '#ff9b2e', transparent: true, opacity: 0.9, depthWrite: false })); flame.add(flameOuter);
  const flameCore = new THREE.Mesh(new THREE.LatheGeometry(FL, 10), new THREE.MeshBasicMaterial({ color: '#ffe7a0', transparent: true, opacity: 0.95, depthWrite: false })); flameCore.scale.set(0.5, 0.62, 0.5); flameCore.position.y = 0.002; flame.add(flameCore);
  const pl = new THREE.PointLight('#ffaa44', 4, 4, 2); pl.position.set(-0.35, 0.95, -1.6); lampG.add(pl);
  addTo(lampG, new THREE.CylinderGeometry(0.05, 0.065, 0.025, 24), brass, new THREE.Vector3(-0.35, 0.775, -1.6));
  addTo(lampG, new THREE.CylinderGeometry(0.011, 0.016, 0.11, 12), brass, new THREE.Vector3(-0.35, 0.84, -1.6));
  addTo(lampG, new THREE.TorusGeometry(0.022, 0.008, 8, 16), brass, new THREE.Vector3(-0.35, 0.84, -1.6)).rotation.x = Math.PI / 2;
  addTo(lampG, new THREE.CylinderGeometry(0.05, 0.022, 0.03, 24), brass, new THREE.Vector3(-0.35, 0.91, -1.6));
  addTo(lampG, new THREE.CylinderGeometry(0.004, 0.004, 0.02, 6), S('#e8dcc0'), new THREE.Vector3(-0.35, 0.925, -1.6));

  const deskNotebook = new THREE.Group(); g.add(deskNotebook); deskNotebook.visible = false; // kept for the setDeskNotebook option (no desk any more)

  // bookshelf on the back wall (z +1.9), x -2..0: shelves, uprights, instanced books
  for (let y = 0.5; y < 2.4; y += 0.55) wbox(g, [2, 0.05, 0.28], [-1, y, 1.86], darkTimber, 0.8);
  for (const x of [-2, -1, 0]) wbox(g, [0.04, 1.95, 0.28], [x, 1.45, 1.86], darkTimber, 0.8);
  wbox(g, [2.04, 1.95, 0.02], [-1, 1.45, 1.99], darkTimber, 0.8);
  {
    const rnd = mulberry(8), n = 90, books = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), S('#ffffff', { roughness: 0.85 }), n), o = new THREE.Object3D(), pal = ['#80402e', '#3d5360', '#8c7641', '#4a3a2c', '#6b2a2a', '#2f4a3c', '#b0a080'];
    let i = 0;
    for (let shelf = 0; shelf < 3 && i < n; shelf++) {
      let x = -1.95;
      while (x < -0.08 && i < n) {
        const w = 0.03 + rnd() * 0.05, h = 0.26 + rnd() * 0.18, d = 0.16 + rnd() * 0.06;
        o.position.set(x + w / 2, 0.525 + shelf * 0.55 + h / 2, 1.86); o.scale.set(w, h, d); o.rotation.set(0, 0, rnd() < 0.06 ? 0.15 : 0); o.updateMatrix();
        books.setMatrixAt(i, o.matrix); books.setColorAt(i, new THREE.Color(pal[Math.floor(rnd() * pal.length)])); i++; x += w + 0.004;
      }
    }
    books.count = i; g.add(books);
  }
  // rug (fabric) under desk/chair, framed picture and a wall clock
  { const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), pbr('fabric', { color: '#7a4a3a', roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-1.0, 0.006, -0.7);
    const uv = rug.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 2); g.add(rug); }
  wbox(g, [0.04, 0.5, 0.4], [-2.46, 1.7, 0.6], darkTimber, 0.5); wbox(g, [0.02, 0.4, 0.3], [-2.43, 1.7, 0.6], S('#2a3038'), 0.5);
  { const clk = add(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 24), S('#d8d0bc'), new THREE.Vector3(2.45, 2.3, 0.4)); clk.rotation.z = Math.PI / 2; }

  let diningShade, diningLight;
  const propGlass = new THREE.MeshStandardMaterial({ color: 0xcfe0ea, roughness: 0.1, transparent: true, opacity: 0.4 });

  // ═══ his dining room (11A / 11B): a second room of this set, 14 m east of the study ══════════════════════════════════
  // room x 11.5..16.5, z -2.5..2.5; doorway in the south wall at x 12.4; table 13.45..14.95 x -0.65..0.25; hanging lamp over it
  const DX = 14;
  const dWall = pbr('plaster', { color: '#b3a186', roughness: 1 });
  const dFloor = pbr('planks', { color: '#8a6040', roughness: 0.7 });
  const dTimber = pbr('planks', { color: '#6a4630', roughness: 0.8 });
  wbox(g, [5.2, 0.1, 5.2], [DX, -0.05, 0], dFloor, 1.4);
  wbox(g, [5.2, 3.0, 0.12], [DX, 1.5, -2.56], dWall, 2.5);                       // north wall
  wbox(g, [0.12, 3.0, 5.2], [11.44, 1.5, 0], dWall, 2.5);                        // west wall
  wbox(g, [0.12, 3.0, 5.2], [16.56, 1.5, 0], dWall, 2.5);                        // east wall
  wbox(g, [2.3, 3.0, 0.12], [12.4 - 0.5 - 1.15, 1.5, 2.56], dWall, 2.5);          // south wall left of the door
  wbox(g, [3.65, 3.0, 0.12], [12.4 + 0.5 + 1.825, 1.5, 2.56], dWall, 2.5);        // south wall right of the door
  wbox(g, [1.0, 0.9, 0.12], [12.4, 2.55, 2.56], dWall, 2.5);                      // above the door
  for (const x of [-0.53, 0.53]) wbox(g, [0.08, 2.1, 0.2], [12.4 + x, 1.05, 2.56], dTimber, 0.8);
  wbox(g, [1.14, 0.08, 0.2], [12.4, 2.12, 2.56], dTimber, 0.8);
  // the dark passage behind the door
  wbox(g, [1.4, 0.04, 1.6], [12.4, -0.02, 3.3], dFloor, 1);
  wbox(g, [1.4, 2.6, 0.05], [12.4, 1.3, 4.1], S('#0b0907'), 1);
  for (const x of [-0.7, 0.7]) wbox(g, [0.05, 2.6, 1.6], [12.4 + x, 1.3, 3.3], S('#1b1611'), 1);
  for (const z of [-1.5, 0.2, 1.7]) wbox(g, [5.2, 0.16, 0.14], [DX, 2.92, z], dTimber, 0.8);   // ceiling beams
  for (const [sx, sz, x, z] of [[5.2, 0.03, DX, -2.48], [0.03, 5, 11.52, 0], [0.03, 5, 16.48, 0]]) wbox(g, [sx, 0.14, sz], [x, 0.07, z], dTimber, 1);
  // sideboard + framed photos on the north wall, a window with curtains on the east wall
  wbox(g, [1.6, 0.85, 0.42], [13.0, 0.425, -2.27], dTimber, 0.8);
  wbox(g, [1.5, 0.02, 0.4], [13.0, 0.86, -2.27], S('#3a2416'), 1);
  for (const [x, y] of [[12.6, 1.7], [13.0, 1.72], [13.4, 1.68]]) { wbox(g, [0.24, 0.3, 0.03], [x, y, -2.48], dTimber, 0.4); wbox(g, [0.19, 0.25, 0.01], [x, y, -2.46], S('#8a7f6e'), 0.4); }
  wbox(g, [0.05, 1.3, 1.1], [16.46, 1.5, 0.3], dTimber, 0.6);
  wbox(g, [0.02, 1.2, 1.0], [16.45, 1.5, 0.3], new THREE.MeshBasicMaterial({ color: '#0d1830' }), 1);
  for (const dz of [-0.45, 1.05]) wbox(g, [0.06, 1.7, 0.3], [16.4, 1.45, dz], pbr('fabric', { color: '#8a6a4a', roughness: 1, side: THREE.DoubleSide }), 0.6);
  // table (1.5 x 0.9, top 0.75) and four chairs
  const tTop = pbr('planks', { color: '#7a4a2a', roughness: 0.55 });
  wbox(g, [1.5, 0.05, 0.9], [14.2, 0.725, -0.2], tTop, 0.8);
  wbox(g, [1.34, 0.1, 0.74], [14.2, 0.65, -0.2], dTimber, 0.8);
  for (const x of [13.5, 14.9]) for (const z of [-0.6, 0.2]) wbox(g, [0.07, 0.7, 0.07], [x, 0.35, z], dTimber, 0.5);
  wbox(g, [1.52, 0.012, 0.5], [14.2, 0.752, -0.2], S('#8a7f68', { roughness: 0.95 }), 1); // a table runner
  const chair = (cx, cz, yawDeg) => {
    const c = new THREE.Group(); c.position.set(cx, 0, cz); c.rotation.y = (yawDeg * Math.PI) / 180; g.add(c);
    const bx = (sz, p, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(...sz), m); q.position.set(...p); q.castShadow = true; c.add(q); };
    bx([0.46, 0.04, 0.44], [0, 0.45, 0], timber);
    for (const x of [-0.2, 0.2]) for (const z of [-0.18, 0.18]) bx([0.04, 0.45, 0.04], [x, 0.225, z], darkTimber);
    for (const x of [-0.2, 0.2]) bx([0.04, 0.45, 0.04], [x, 0.7, -0.18], darkTimber);
    for (const y of [0.62, 0.76]) bx([0.4, 0.07, 0.02], [0, y, -0.18], timber);
  };
  // chair faces its yaw direction (yaw 0: toward +Z, its back toward -Z)
  chair(13.0, -0.2, 90);      // M, west end, facing east
  chair(13.95, -0.98, 0);     // W, north side, facing south
  chair(13.95, 0.58, 180);    // D, south side, facing north (booster cushion)
  wbox(g, [0.3, 0.1, 0.3], [13.95, 0.52, 0.58], S('#7a2a2a', { roughness: 1 }), 1);
  chair(15.45, -0.2, -90);    // spare chair at the east end
  // dishes: rice, curries, sambol, plates, glasses, jug
  const clay = S('#a89c84', { roughness: 0.4 }), steel = S('#c4c7cb', { metalness: 0.8, roughness: 0.35 });
  const dish = (x, z, r, h, food, foodY) => {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.7, h, 24), clay); bowl.position.set(x, 0.758 + h / 2, z); bowl.castShadow = true; g.add(bowl);
    if (food) { const f = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.004, 24), food); f.position.set(x, 0.758 + (foodY ?? h * 0.8), z); g.add(f); }
  };
  const food = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 });
  const riceM = new THREE.MeshStandardMaterial({ color: '#c9c3b4', roughness: 0.9 });
  const rice = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), riceM); rice.position.set(14.2, 0.822, -0.2); rice.scale.y = 0.75; g.add(rice);
  dish(14.2, -0.2, 0.15, 0.065, null);
  dish(14.55, -0.38, 0.075, 0.05, food('#d68a2a'));    // dhal
  dish(14.55, -0.02, 0.075, 0.05, food('#6b3418'));    // meat curry
  dish(14.82, -0.2, 0.07, 0.05, food('#4d7a2e'));      // gotukola / greens
  dish(13.85, -0.2, 0.05, 0.035, food('#c8341c'));     // pol sambol
  for (const [x, z] of [[13.62, -0.2], [13.95, -0.55], [13.95, 0.15]]) { // plates with a little rice and curry
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.02, 28), clay); p.position.set(x, 0.772, z); p.castShadow = true; g.add(p);
    const r = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), riceM); r.position.set(x - 0.02, 0.782, z); r.scale.y = 0.6; g.add(r);
    const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.008, 14), food('#c27a22')); cu.position.set(x + 0.04, 0.784, z + 0.02); g.add(cu);
  }
  for (const [x, z] of [[13.5, 0.12], [14.3, 0.12]]) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.1, 14, 1, true), propGlass); gl.position.set(x, 0.81, z); g.add(gl); }
  { const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.2, 16), S('#b7b9a8', { roughness: 0.3 })); jug.position.set(14.75, 0.86, 0.12); jug.castShadow = true; g.add(jug); }
  { const spn = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.006, 0.02), steel); spn.position.set(14.2, 0.77, -0.45); g.add(spn); }
  // hanging lamp: cord, brass cap, wide shade, warm bulb, one warm point light
  { const cx2 = 14.2, cz2 = -0.2;
    addTo(g, new THREE.CylinderGeometry(0.004, 0.004, 1.1, 6), S('#1a1612'), new THREE.Vector3(cx2, 2.45, cz2));
    addTo(g, new THREE.CylinderGeometry(0.03, 0.04, 0.05, 12), brass, new THREE.Vector3(cx2, 1.93, cz2));
    diningShade = addTo(g, new THREE.ConeGeometry(0.27, 0.2, 28, 1, true), S('#6f5a38', { side: THREE.DoubleSide, emissive: '#ffb468', emissiveIntensity: 0.25 }), new THREE.Vector3(cx2, 1.82, cz2));
    addTo(g, new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe2b0' }), new THREE.Vector3(cx2, 1.76, cz2));
    diningLight = new THREE.PointLight('#ffb468', 5, 9, 2); diningLight.position.set(cx2, 1.7, cz2); g.add(diningLight);
  }

  // rain streaks on the glass, driven by song time (no accumulated state)
  const rain = [];
  let glassRain = 1, power = true, lampK = 1, draft = 0;
  const rainMat = new THREE.MeshBasicMaterial({ color: '#cde2ee', transparent: true, opacity: 0.35, depthWrite: false });
  for (let i = 0; i < 14; i++) rain.push(add(new THREE.PlaneGeometry(0.015, 0.25), rainMat, new THREE.Vector3(-0.55 + (i % 7) * 0.18, 1.05 + Math.floor(i / 7) * 0.5, -2.03)));
  void puffTexture;

  return {
    group: g,
    update(t) {
      // a steady oil flame; draft 0..1 (fx.draft) bends it over, shrinks it and makes it gutter (07E)
      const gut = Math.max(0, draft - 0.55) / 0.45, fl = 0.8 + 0.3 * Math.sin(t * 13) + (draft > 0 ? 0.25 * Math.sin(t * 31 + 1.3) * draft : 0);
      flame.scale.set(1 - 0.25 * gut, Math.max(0.15, fl * (1 - 0.7 * gut)), 1 - 0.25 * gut);
      flame.rotation.z = -(0.9 * Math.min(1, draft * 1.25) + 0.06 * Math.sin(t * 17) * draft) + 0.03 * Math.sin(t * 9);
      flame.position.x = -0.35 + 0.012 * Math.sin(t * 9) - 0.012 * draft;
      pl.intensity = (3.5 + 1.5 * Math.sin(t * 11)) * (1 - 0.6 * Math.min(1, draft) - 0.3 * gut);
      rain.forEach((r, i) => {
        r.position.y = 0.9 + ((t * 0.35 + i * 0.17) % 1.5);
        r.visible = i < Math.round(rain.length * glassRain);
      });
      dl.intensity = power ? 10 : 0;
      if (diningLight) diningLight.intensity = 5 * lampK;
      lampShade.material.emissiveIntensity = power ? 0.25 : 0;
      bulb.material.color.set(power ? '#ffd9a0' : '#2a2018'); // power cut: the electric bulb is dark
    },
    marks: {
      window: new THREE.Vector3(0, 1.65, -2),
      pahana: new THREE.Vector3(-2.05, 1.46, -1.2),
      piano: new THREE.Vector3(-2.18, 0, -0.7),   // piano origin; rotate the prop 90 deg so the keys face +X
      bench: new THREE.Vector3(-1.25, 0, -0.7),
      windowOutside: new THREE.Vector3(0, 1.65, -2.6),
      dining: new THREE.Vector3(14, 0, 0), door: new THREE.Vector3(12.4, 0, 2.5), tableM: new THREE.Vector3(13.62, 0.78, -0.2), bowl: new THREE.Vector3(14.2, 0.85, -0.2),
    },
    options: {
      setDeskNotebook(v) { deskNotebook.visible = v; }, // hidden when the notebook is an animated prop
      setGlassRain(v) { glassRain = v; },           // 0..1 rain streaks on the window
      setPower(v) { power = v; },
      setDraft(v) { draft = v; },                   // 0..1: the oil flame leans over and gutters (fx.draft)
      setLamp(v) { lampK = v; },                    // dining lamp level (fx.lamp)                   // false = power cut, desk lamp dark (07)
    },
  };
}
