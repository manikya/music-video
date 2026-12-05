// coast: beach, cove, sea, headland cliff with his house. Layout/marks follow SETS_SPEC.md; surfaces are PBR.
import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';
import buildHouse from './coast_house.js';
import { ringRange, smoothstep, bakeLight } from '../terrain.js';
import {
  pbr, flat, wbox, projectUV, groundUV, polyGeo, hipFaces, mergeGeometries, waterNormalsTexture, foamTexture, frondTexture,
  rockGeometry, snoise, mulberry,
} from '../assets.js';

export default function build(ctx) {
  const { rng } = ctx;
  const g = new THREE.Group(); g.userData.outdoor = true; // human hair breeze runs only in outdoor sets
  const lowQ = ctx.quality === 'low';

  // ── terrain helpers ───────────────────────────────────────────────────────
  // beach slopes from y 0 at the shoreline (z 0) up to y 1.5 at z 30 (spec); dunes only behind z 6
  const sandY = (z) => Math.max(0, Math.min(30, z)) * 0.05;
  const sandH = (x, z) => sandY(z) + (z > 6 ? Math.min(1, (z - 6) / 6) * (0.1 * snoise(x * 0.17, z * 0.21) + 0.06 * snoise(x * 0.6, z * 0.5)) : 0);

  // ── sea (three Water, normal-map waves, driven by song time) ──────────────
  const waterNormals = waterNormalsTexture(512);
  const water = new Water(new THREE.PlaneGeometry(2400, 2400), {
    textureWidth: lowQ ? 256 : 512, textureHeight: lowQ ? 256 : 512, waterNormals, sunDirection: new THREE.Vector3(0.7, 0.7, 0),
    sunColor: 0xffffff, waterColor: 0x1d2a36, distortionScale: 2.2, fog: true, alpha: 1,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0, -1200);
  water.material.uniforms.size.value = 1.3;
  water.userData.onLook = (st) => {
    const u = water.material.uniforms;
    u.sunDirection.value.copy(st.sunDir).normalize();
    u.sunColor.value.copy(st.sunColor).multiplyScalar(st.waterSpec ?? 1); // waterSpec (previz.yaml sky:) tames the sun glitter
    u.distortionScale.value = (st.waterSpec ?? 1) < 1 ? 2.2 * (0.4 + 0.6 * st.waterSpec) : 2.2;
    // sea colour: slate blue lifted towards the horizon colour of the current sky
    const base = new THREE.Color('#1d2a36');
    const lum = Math.min(1, 0.2126 * st.horizon.r + 0.7152 * st.horizon.g + 0.0722 * st.horizon.b);
    u.waterColor.value.copy(base).multiplyScalar(0.6 + lum * 1.2).lerp(st.horizon, 0.18 * (0.5 + lum));
  };
  g.add(water);

  // ── beach: 2k sand, wet near the water, dunes behind ──────────────────────
  const BX0 = -300, BX1 = 25, BZ0 = -4, BZ1 = 30;
  const beachGeo = new THREE.PlaneGeometry(BX1 - BX0, BZ1 - BZ0, lowQ ? 80 : 160, 68);
  beachGeo.rotateX(-Math.PI / 2);
  beachGeo.translate((BX0 + BX1) / 2, 0, (BZ0 + BZ1) / 2);
  {
    const a = beachGeo.attributes.position, col = new Float32Array(a.count * 3);
    const wet = new THREE.Color('#33373c'), dry = new THREE.Color('#c4b8a8'), c = new THREE.Color();
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), z = a.getZ(i);
      a.setY(i, sandH(x, z) - (z < 0 ? 0.15 : 0));
      const k = THREE.MathUtils.smoothstep(z + 0.35 * snoise(x * 0.3, 1) , 0.6, 9);
      c.copy(wet).lerp(dry, k).multiplyScalar(0.92 + 0.12 * snoise(x * 0.4, z * 0.4));
      col.set([c.r, c.g, c.b], i * 3);
    }
    beachGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    beachGeo.computeVertexNormals();
    groundUV(beachGeo, 5);
  }
  const beach = new THREE.Mesh(beachGeo, pbr('sand', { color: '#8f98a4', vertexColors: true, roughness: 0.85, normalScale: 0.8 }));
  g.add(beach);

  // wet sheen: glossy dark film that the swash drags up and down the sand
  const sheenMat = new THREE.MeshStandardMaterial({ color: '#2a241f', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(325, 1), sheenMat);
  sheen.rotation.x = -Math.PI / 2; sheen.position.x = (BX0 + BX1) / 2; sheen.renderOrder = 1;
  g.add(sheen);

  // persistent damp band: glossy film that fades up the beach from the waterline, ragged edge, so the wet sand always catches the sky
  {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 64; const cx = cv.getContext('2d'), im = cx.createImageData(1024, 64);
    for (let x = 0; x < 1024; x++) { const edge = 0.35 + 0.28 * snoise(x * 0.012, 3) + 0.12 * snoise(x * 0.07, 9); for (let y = 0; y < 64; y++) { const v = 1 - y / 63, k = Math.max(0, Math.min(1, (v - (1 - edge)) / Math.max(0.05, edge))), a = Math.round(255 * Math.pow(k, 0.8) * (0.8 + 0.2 * snoise(x * 0.2, y * 0.3))); const o = (y * 1024 + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = a; im.data[o + 3] = 255; } }
    cx.putImageData(im, 0, 0);
    const at = new THREE.CanvasTexture(cv); at.wrapS = THREE.RepeatWrapping; at.repeat.set(10, 1);
    const damp = new THREE.Mesh(new THREE.PlaneGeometry(325, 5), new THREE.MeshStandardMaterial({ color: '#2b251f', roughness: 0.14, metalness: 0, transparent: true, opacity: 0.6, alphaMap: at, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, envMapIntensity: 1.6 }));
    damp.rotation.x = -Math.PI / 2; damp.position.set((BX0 + BX1) / 2, 0.03, 1.6); damp.renderOrder = 1; g.add(damp);
    damp.position.y = sandY(1.6) + 0.025; damp.rotation.x = -Math.PI / 2 - Math.atan(0.05) ; // follows the beach slope
  }
  // small pebbles (thousands of tiny stones, denser toward the tide line and around the rocks) and the wrack line: dark seaweed windrow with tangles
  {
    const dm = new THREE.Object3D(), pg = new THREE.IcosahedronGeometry(1, 0);
    const spots = [];
    for (let i = 0; spots.length < (lowQ ? 500 : 1400) && i < 20000; i++) {
      const x = -150 + rng() * 175, z = 0.2 + Math.pow(rng(), 1.5) * 24;
      if (x > -1 && x < 6.5 && z < 6.6 && rng() < 0.75) continue;                // keep the footprint zone mostly clean
      spots.push([x, z, 0.012 + rng() * rng() * 0.05]);
    }
    const pm = new THREE.InstancedMesh(pg, pbr('rock', { color: '#ffffff', roughness: 0.75, normalScale: 0.5 }), spots.length), pc = new THREE.Color();
    const cols = ['#8b8479', '#6f6a62', '#b3aa98', '#4e4a46', '#9a8a72', '#c4bba8', '#5f6660'];
    spots.forEach(([x, z, r], i) => {
      dm.position.set(x, sandH(x, z) + r * 0.2, z); dm.rotation.set(rng() * 3, rng() * 3, rng() * 3); dm.scale.set(r * (1 + rng() * 0.6), r * (0.55 + rng() * 0.3), r * (0.9 + rng() * 0.5)); dm.updateMatrix(); pm.setMatrixAt(i, dm.matrix);
      pm.setColorAt(i, pc.set(cols[Math.floor(rng() * cols.length)]).multiplyScalar(0.75 + rng() * 0.4));
    });
    g.add(pm);
    // seaweed: flattened dark clumps along the high-tide line z ~ 7 (wandering), thicker in drifts
    const wg = new THREE.IcosahedronGeometry(1, 1), wp = wg.attributes.position, v = new THREE.Vector3();
    for (let k = 0; k < wp.count; k++) { v.fromBufferAttribute(wp, k); const d = 1 + 0.45 * snoise(v.x * 3 + 1, v.y * 3, v.z * 3); wp.setXYZ(k, v.x * d, v.y * d * 0.3, v.z * d); }
    wg.computeVertexNormals();
    const N = lowQ ? 160 : 420, wm = new THREE.InstancedMesh(wg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, metalness: 0 }), N), wc = new THREE.Color();
    const wcols = ['#2a2a18', '#34301c', '#1f2415', '#3f3320', '#262a17'];
    for (let i = 0; i < N; i++) {
      const x = -160 + rng() * 185, drift = 0.5 + 0.5 * snoise(x * 0.05, 4), z = 7.2 + 1.6 * snoise(x * 0.03, 2) + 0.5 * snoise(x * 0.2, 6) + (rng() - 0.5) * (0.4 + 0.9 * drift), r = 0.05 + rng() * 0.14 * (0.4 + drift);
      if (x > -1.5 && x < 7 && rng() < 0.6) { dm.position.set(x, -9, z); } else dm.position.set(x, sandH(x, z) + r * 0.12, z);
      dm.rotation.set(0, rng() * 6.28, 0); dm.scale.set(r * (1.5 + rng() * 2.2), r * 0.6, r * (0.6 + rng() * 0.8)); dm.updateMatrix(); wm.setMatrixAt(i, dm.matrix);
      wm.setColorAt(i, wc.set(wcols[Math.floor(rng() * wcols.length)]).multiplyScalar(0.8 + rng() * 0.4));
    }
    g.add(wm);
  }

  // foam: three animated alpha strips (swash front, trailing lace, shore break), all functions of song time
  const foamTex = foamTexture();
  const mkFoam = (w, depth, tile) => {
    const t = foamTex.clone(); t.needsUpdate = true; t.repeat.set(tile, 1); t.wrapS = THREE.RepeatWrapping;
    const m = new THREE.MeshStandardMaterial({ color: '#f4f6f4', roughness: 0.9, transparent: true, alphaMap: t, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(325, depth), m);
    mesh.rotation.x = -Math.PI / 2; mesh.position.x = (BX0 + BX1) / 2; mesh.renderOrder = 2;
    g.add(mesh);
    return { mesh, tex: t, m };
  };
  const foamA = mkFoam(325, 1.3, 40), foamB = mkFoam(325, 0.9, 55), foamC = mkFoam(325, 2.2, 30);

  // ── rocks: displaced basalt, instanced ────────────────────────────────────
  const rockMat = pbr('rock', { color: '#6a6a70', roughness: 1, normalScale: 1.2 });
  const rockGeos = [rockGeometry(11, 2), rockGeometry(23, 2), rockGeometry(37, 2)];
  const rockSpots = [];
  const addRock = (x, z, r, sy = 0.8, sink = 0.3, y0) => rockSpots.push({ x, z, r, sy, sink, y: y0 });
  for (let i = 0; i < 26; i++) addRock(-34 + rng() * 18, -4 + rng() * 7, 0.5 + rng() * 2);        // cluster x -34..-16 (x > -16 stays clear)
  for (let i = 0; i < 8; i++) addRock(-18 + rng() * 10, -3.5 + rng() * 3, 0.4 + rng() * 0.9);      // a few in the surf
  for (let i = 0; i < 34; i++) addRock(-60 + rng() * 80, 2 + rng() * 30, 0.1 + rng() * 0.28, 0.7, 0.3); // pebbles/stones
  for (let i = 0; i < 18; i++) addRock(-150 + rng() * 100, -3 + rng() * 9, 0.5 + rng() * 2.2);     // western shore
  for (let i = 0; i < 18; i++) addRock(22 + rng() * 4, -14 + rng() * 54, 0.8 + rng() * 2.0, 0.9, 0.5);   // cliff foot, beach side
  for (let i = 0; i < 12; i++) addRock(26 + rng() * 40, -16 + rng() * 3, 0.8 + rng() * 2.2, 0.9, 0.9, 0); // cliff foot, sea side
  const buckets = rockGeos.map(() => []);
  rockSpots.forEach((s, i) => buckets[i % 3].push(s));
  const dummy = new THREE.Object3D();
  buckets.forEach((list, bi) => {
    const im = new THREE.InstancedMesh(rockGeos[bi], rockMat, list.length);
    list.forEach((s, i) => {
      const y = s.y ?? Math.max(0, sandH(s.x, s.z)) ;
      dummy.position.set(s.x, y + s.r * (0.45 - s.sink), s.z);
      dummy.rotation.set(0, rng() * 6.28, 0);
      dummy.scale.set(s.r * (0.85 + rng() * 0.5), s.r * s.sy * (0.8 + rng() * 0.5), s.r * (0.85 + rng() * 0.5));
      dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    });
    g.add(im);
  });
  // the big wave-hit boulder: (-12, 0, -1.5), radius 2
  const hit = new THREE.Mesh(rockGeometry(5, 3), rockMat);
  hit.position.set(-12, 1.05, -1.5); hit.scale.set(2.1, 2.3, 2.0); hit.rotation.y = 0.6;
  g.add(hit);

  // ── headland: displaced rock mass with a grass top, y = 25 ────────────────
  {
    const geo = new THREE.BoxGeometry(64, 25, 55, 44, 16, 38);
    const p = geo.attributes.position, n = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = n.getX(i), nz = n.getZ(i), ny = n.getY(i);
      if (Math.abs(ny) > 0.5) continue; // top/bottom stay flat
      if (y > 12.5 - 0.3) continue;     // rim stays exactly on the spec outline
      const ledge = 0.5 + 0.5 * snoise(y * 0.28, (x + z) * 0.07, 3);
      const band = (y + 0.0 * x) * 0.62 + 0.9 * snoise(x * 0.05 + z * 0.04, y * 0.08, 5), strata = 0.55 * Math.abs((((band % 1) + 1) % 1) - 0.5) * 2; // harder / softer beds: stepped relief
      const rough = 3.4 * ledge + 1.4 * snoise(x * 0.5 + z * 0.4, y * 0.6, 7) + 0.8 * snoise(x * 1.3, y * 1.1 + z, 4) + strata;
      const out = nx < -0.5 || nz < -0.5 ? Math.max(0, rough) : 0; // only the faces toward the beach and the sea get shaped (outwards)
      p.setXYZ(i, x + nx * out, y, z + nz * out);
    }
    geo.computeVertexNormals();
    geo.translate(58, 12.5, 12.5);
    { // colour: banded sedimentary beds (ochre / grey / rust / dark), vertical iron-stain streaks, wet dark base with salt-white lip, lichen and scrub tufts on the ledges
      const q = geo.attributes.position, nn = geo.attributes.normal, cl = new Float32Array(q.count * 3), cc = new THREE.Color();
      const beds = ['#8a7762', '#9a8870', '#6b625a', '#7d6a56', '#a29078', '#5d5750', '#85705a'].map((h) => new THREE.Color(h));
      const rust = new THREE.Color('#7a4a30'), dark = new THREE.Color('#3c3631'), lichen = new THREE.Color('#7f8a5c'), salt = new THREE.Color('#b9b2a2');
      for (let i = 0; i < q.count; i++) {
        const x = q.getX(i), y = q.getY(i), z = q.getZ(i), ny = nn.getY(i);
        const bnd = y * 0.62 + 0.9 * snoise(x * 0.05 + z * 0.04, y * 0.08, 5), bi = Math.floor(bnd), fb = bnd - bi;
        const hsh = (k) => { const v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
        cc.copy(beds[Math.floor(hsh(bi) * beds.length)]).lerp(beds[Math.floor(hsh(bi + 1) * beds.length)], smoothstep(0.7, 1, fb) * 0.7);
        cc.multiplyScalar(0.88 + 0.22 * snoise(x * 1.1 + z * 0.9, y * 1.6, 6) + 0.08 * (fb < 0.12 ? -1 : 0));     // bed joints a touch darker
        const st = Math.pow(0.5 + 0.5 * snoise((x + z) * 0.9, y * 0.06, 1), 3);                                 // vertical streaks
        cc.lerp(rust, st * 0.45 * smoothstep(3, 14, y)).lerp(dark, st * 0.35);
        cc.lerp(dark, (1 - smoothstep(0, 4.5, y)) * 0.55 + (1 - smoothstep(0, 1.2, y)) * 0.2);                   // wet / weed-dark base
        cc.lerp(salt, smoothstep(0.5, 0.95, 0.5 + 0.5 * snoise(x * 0.7 + z * 0.6, y * 0.9, 12)) * 0.22 * smoothstep(3, 6, y) * (1 - smoothstep(6, 14, y)));
        cc.lerp(lichen, Math.max(0, snoise(x * 0.8 + z * 0.8, y * 0.5, 15)) * 0.4 * ((ny > 0.2) ? 1 : 0.4) * smoothstep(6, 22, y)); // lichen / scrub on ledges up high
        cl[i * 3] = cc.r; cl[i * 3 + 1] = cc.g; cl[i * 3 + 2] = cc.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(cl, 3));
    }
    const cliffMat = pbr('rock', { color: '#ffffff', vertexColors: true, roughness: 1, normalScale: 1.4 });
    const mesh = new THREE.Mesh(projectUV(geo, 5),
      [cliffMat, cliffMat, pbr('grass', { color: '#8b9a62', roughness: 1 }), cliffMat, cliffMat, cliffMat]);
    g.add(mesh);
  }
  // grass is tiled in metres via per-face UV; give the top a real tile size
  // (top faces get the 5 m tile above; fine for a distant hillside)

  // hinterland and far hills so high shots never see void
  const grassMat = pbr('grass', { color: '#7e8d58', roughness: 1 });
  const inland = new THREE.PlaneGeometry(BX1 - BX0, 280, 64, 24); inland.rotateX(-Math.PI / 2); inland.translate((BX0 + BX1) / 2, 0, BZ1 + 140 - 1);
  { const a = inland.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, 1.5 + 0.8 * snoise(x * 0.04, z * 0.05) * Math.min(1, (z - 30) / 30) + Math.max(0, (z - 90)) * 0.03); } inland.computeVertexNormals(); groundUV(inland, 6); }
  g.add(new THREE.Mesh(inland, grassMat));
  // lowland east/south of the headland (the headland is an isolated promontory standing on it)
  for (const [x0, x1, z0, z1] of [[20, 1000, 36, 700], [88, 1000, 0, 36]]) {
    const lg = new THREE.PlaneGeometry(x1 - x0, z1 - z0, Math.ceil((x1 - x0) / 20), Math.ceil((z1 - z0) / 20)); lg.rotateX(-Math.PI / 2); lg.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const a = lg.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, 1.5 + 1.2 * snoise(a.getX(i) * 0.02, a.getZ(i) * 0.025) + Math.max(0, a.getZ(i) - 100) * 0.02);
    lg.computeVertexNormals(); groundUV(lg, 6); g.add(new THREE.Mesh(lg, grassMat));
  }
  // layered ranges: foothills -> forested ridges -> far blue mountains inland and to the east/west, low headlands across the bay.
  // Noise-displaced strips with smooth normals; colours go forest green -> hazy blue with distance (scene fog adds the rest).
  {
    const haze = new THREE.Color('#54677a'), forest = new THREE.Color('#1c3122'), forest2 = new THREE.Color('#2c452c'), meadow = new THREE.Color('#4f5c3a'), rockC = new THREE.Color('#524f48'), cc = new THREE.Color();
    const mk = (R, width, H, arc, seed, tint, base = 2, crest = 0.42) => {
      const m = ringRange({
        cx: 0, cz: 15, R, width, H, arc, seed, base, crest, step: R > 600 ? 14 : 9, rows: 14, uvTile: 45 + R * 0.05,
        colorFn: (v) => {
          cc.copy(forest).lerp(forest2, v.n * 0.8 + 0.2 * v.n2);
          cc.lerp(meadow, smoothstep(0.55, 0.95, v.hn) * 0.7);
          cc.lerp(rockC, smoothstep(0.42, 0.8, v.slope) * 0.6);
          cc.multiplyScalar((0.8 + 0.3 * v.n2) * bakeLight(v, [-0.3, 0.8, -0.3], 0.6, 1.0));
          return cc.lerp(haze, tint);
        },
      });
      m.userData.skipLook = true; g.add(m);
    };
    // inland (+z), east (+x), west (-x)
    mk(210, 160, 30, [0.08, Math.PI - 0.08], 1, 0.0, 1.5);
    mk(340, 220, 64, [-0.15, Math.PI + 0.15], 2, 0.16, 1.5, 0.4);
    mk(560, 300, 118, [-0.3, Math.PI + 0.3], 3, 0.34, 0, 0.4);
    mk(860, 420, 190, [-0.5, Math.PI + 0.5], 4, 0.52, -2, 0.4);
    // headlands across the bay (-z): low and long, half under water at the ends
    mk(760, 200, 52, [4.45, 5.0], 5, 0.4, -5, 0.5);
    mk(780, 200, 64, [5.3, 5.95], 6, 0.45, -5, 0.5);
    mk(1050, 260, 95, [4.2, 6.1], 7, 0.62, -6, 0.5);
  }

  // scrub bushes on the back of the beach, the hinterland and the cliff top (instanced)
  {
    const bush = new THREE.IcosahedronGeometry(1, 1);
    const spots = [];
    for (let i = 0; i < 90; i++) spots.push([-120 + rng() * 140, 31 + rng() * 40, 0.5 + rng() * 1.0, 'b']);
    for (let i = 0; i < 70; i++) spots.push([27 + rng() * 60, -10 + rng() * 48, 0.5 + rng() * 1.1, 'c']);
    const im = new THREE.InstancedMesh(bush, pbr('grass', { color: '#5d7040', roughness: 1 }), spots.length);
    spots.forEach(([x, z, s, k], i) => {
      const hx = k === 'c' ? 25 : sandH(x, Math.min(z, 30)) + (z > 30 ? 0 : 0);
      const y = k === 'c' ? 25 : z > 30 ? 1.5 : sandH(x, z);
      if (k === 'c' && x > 33 && x < 57 && z > -1 && z < 23) { dummy.position.set(x, -50, z); } else dummy.position.set(x, y + s * 0.3, z);
      dummy.rotation.set(0, rng() * 6, 0); dummy.scale.set(s * 1.3, s * 0.7, s * 1.3);
      dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    });
    g.add(im);
  }

  // ── his house: see coast_house.js (lit window (40, 26.6, 8) kept exactly) ───
  buildHouse(g, { lowQ });

  // ── palms: instanced trunks + frond crowns, crowns sway with song time ─────
  const trunkGeo = (() => {
    const rings = 16, rad = 7, H = 7.4;
    const pos = [], uv = [], idx = [];
    for (let r = 0; r <= rings; r++) {
      const k = r / rings, y = k * H, lean = 0.9 * k * k, bump = 1 + 0.12 * Math.sin(r * 2.6) * (1 - k * 0.3), radius = (0.24 - 0.11 * k) * bump;
      for (let a = 0; a <= rad; a++) {
        const th = (a / rad) * Math.PI * 2;
        pos.push(lean + Math.cos(th) * radius, y, Math.sin(th) * radius); uv.push(a / rad * 1.2, y * 0.6);
      }
    }
    for (let r = 0; r < rings; r++) for (let a = 0; a < rad; a++) { const i = r * (rad + 1) + a; idx.push(i, i + rad + 1, i + 1, i + 1, i + rad + 1, i + rad + 2); }
    const g2 = new THREE.BufferGeometry();
    g2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g2.setIndex(idx); g2.computeVertexNormals();
    return g2;
  })();
  const TOP = new THREE.Vector3(0.9, 7.4, 0);
  const crownGeo = (() => {
    const parts = [], F = 11;
    for (let f = 0; f < F; f++) {
      const ang = (f / F) * Math.PI * 2 + (f % 2) * 0.15, len = 3.0 + (f % 3) * 0.35, droop = 1.0 + (f % 2) * 0.5, seg = 6;
      const pos = [], uv = [], idx = [];
      for (let s = 0; s <= seg; s++) {
        const k = s / seg, out = k * len, y = 0.5 * k * len * (1 - k * droop * 0.9) + 0.15, w = 0.55 * Math.sin(Math.PI * Math.min(1, k * 0.85 + 0.12));
        for (const side of [-1, 1]) {
          const lx = out, lz = side * w * 0.5;
          pos.push(Math.cos(ang) * lx - Math.sin(ang) * lz, y - Math.abs(side) * w * 0.12, Math.sin(ang) * lx + Math.cos(ang) * lz);
          uv.push(side < 0 ? 0 : 1, k);
        }
      }
      for (let s = 0; s < seg; s++) { const i = s * 2; idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); }
      const gg = new THREE.BufferGeometry();
      gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx);
      parts.push(gg.toNonIndexed());
    }
    const m = mergeGeometries(parts); m.computeVertexNormals(); return m;
  })();
  const palmSpots = [
    [35, 0, 25], [54, 2, 25], [60, 20, 25], [38, 20, 25], [70, 30, 25], [48, 17, 25], [33, 33, 25], [78, 8, 25], [62, 36, 25],
    [-18, 24], [-5, 26], [8, 24], [18, 27], [-40, 25], [-62, 27], [-95, 24], [-30, 30], [2, 33], [-80, 33],
  ].map(([x, z, y]) => ({ x, z, y: y ?? sandH(x, z), s: 0.85 + rng() * 0.4, ry: rng() * 6.28, ph: rng() * 6.28 }));
  const trunks = new THREE.InstancedMesh(trunkGeo, pbr('planks', { color: '#7a6650', roughness: 1, normalScale: 1.5 }), palmSpots.length);
  const crowns = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ map: frondTexture(), alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.75, color: '#a0b870' }), palmSpots.length);
  crowns.frustumCulled = false; trunks.frustumCulled = false;
  const base = new THREE.Matrix4(), sway = new THREE.Matrix4(), tr = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  palmSpots.forEach((s, i) => {
    base.compose(new THREE.Vector3(s.x, s.y, s.z), q.setFromEuler(e.set(0, s.ry, 0)), new THREE.Vector3(s.s, s.s, s.s));
    trunks.setMatrixAt(i, base);
  });
  g.add(trunks, crowns);
  const setCrowns = (t) => palmSpots.forEach((s, i) => {
    base.compose(new THREE.Vector3(s.x, s.y, s.z), q.setFromEuler(e.set(0, s.ry, 0)), new THREE.Vector3(s.s, s.s, s.s));
    tr.makeTranslation(TOP.x, TOP.y, TOP.z);
    sway.makeRotationFromEuler(e.set(0.05 * Math.sin(t * 0.8 + s.ph), 0.04 * Math.sin(t * 0.37 + s.ph), 0.06 * Math.sin(t * 0.9 + s.ph * 1.7)));
    crowns.setMatrixAt(i, base.clone().multiply(tr).multiply(sway));
  });
  setCrowns(0);

  // ── footprints ────────────────────────────────────────────────────────────
  const dents = [];
  const dentMat = new THREE.MeshBasicMaterial({ color: '#1d2126', transparent: true, opacity: 0.7, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  const footGeo = (() => { // bare foot, toes along +y: heel + arch strip + ball pad + five toes
    const gs = [], add = (r, x, y, sx, sy) => { const c = new THREE.CircleGeometry(r, 14); c.scale(sx, sy, 1); c.translate(x, y, 0); gs.push(c); };
    add(0.05, 0.0, -0.1, 1, 1.15); add(0.032, 0.012, -0.03, 0.9, 1.6); add(0.058, 0.0, 0.07, 1, 1.25);
    [[-0.035, 0.145, 0.026], [-0.012, 0.162, 0.022], [0.012, 0.164, 0.02], [0.034, 0.156, 0.018], [0.052, 0.14, 0.015]].forEach(([x, y, r]) => add(r, x, y, 1, 1.1));
    return mergeGeometries(gs.map((g) => g.toNonIndexed()));
  })();
  for (let i = 0; i < 10; i++) {
    const d = new THREE.Mesh(footGeo, dentMat.clone());
    const z = 6 - i * 0.55, side = i % 2 ? 1 : -1;
    d.rotation.x = -Math.PI / 2; d.rotation.z = Math.atan2(-0.5, -0.55); d.scale.set(side * -2.1, 2.1, 2.1);
    d.position.set(i * 0.5 + 0.14 * side * 0.74, sandY(z) + 0.012, z + 0.14 * side * 0.67);
    dents.push(d); g.add(d);
  }


  // ── "final image" mode (fx: { final: true }, 11C): soft damp footprints, one smooth thin foam edge, a glossy wet film that the wave leaves behind.
  // Everything here is hidden unless setFinal(true, u) is called, so the other sea shots are untouched.
  const FIN = { on: false, u: 0, zf: -0.3, zw: -0.3 };
  const slope = Math.atan(0.05);
  const fin = new THREE.Group(); fin.visible = false; g.add(fin);
  const edgeAlpha = (() => { // lead edge (v = 0, up the beach) is a thin bright line, a translucent wash trails off towards the sea; very gentle waviness along x, no speckle
    const w = 512, h = 128, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d'), im = cx.createImageData(w, h);
    for (let x = 0; x < w; x++) {
      const ph = (x / w) * Math.PI * 2, wob = 0.012 * Math.sin(ph * 7 + 1) + 0.008 * Math.sin(ph * 19 + 2) + 0.005 * Math.sin(ph * 41), wash = 0.78 + 0.22 * Math.sin(ph * 5 + 0.5);
      for (let y = 0; y < h; y++) {
        const d = (h - 1 - y) / (h - 1) + wob; // 0 at the lead edge
        const edge = Math.min(1, Math.max(0, d / 0.012)), line = Math.exp(-Math.pow(d / 0.07, 2)), tail = Math.exp(-d / 0.3) * (1 - Math.min(1, Math.max(0, (d - 0.6) / 0.4)));
        const a = d < 0 ? 0 : Math.min(1, edge * (0.9 * line + 0.4 * wash * tail));
        const o = (y * w + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = Math.round(a * 255); im.data[o + 3] = 255;
      }
    }
    cx.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.repeat.set(12, 1);
    return t;
  })();
  const finFoam = new THREE.Mesh(new THREE.PlaneGeometry(325, 1.1), new THREE.MeshBasicMaterial({ color: '#fff3e6', transparent: true, alphaMap: edgeAlpha, opacity: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  finFoam.rotation.x = -Math.PI / 2 - slope; finFoam.position.x = (BX0 + BX1) / 2; finFoam.renderOrder = 4; fin.add(finFoam);
  const wetAlpha = (() => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 128; const cx = cv.getContext('2d'); const gr = cx.createLinearGradient(0, 0, 0, 128); // top = sea side
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.62, '#fff'); gr.addColorStop(0.9, '#555'); gr.addColorStop(1, '#000'); cx.fillStyle = gr; cx.fillRect(0, 0, 4, 128);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; return t; })();
  const finWet = new THREE.Mesh(new THREE.PlaneGeometry(325, 1), new THREE.MeshStandardMaterial({ color: '#4a3d34', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.85, alphaMap: wetAlpha, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, envMapIntensity: 2.4 }));
  finWet.rotation.x = -Math.PI / 2 - slope; finWet.position.x = (BX0 + BX1) / 2; finWet.renderOrder = 3; fin.add(finWet);
  const printTex = (() => { // soft bare footprint: a pale raised rim around a darker damp hollow, both blurred
    const w = 128, h = 256, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d');
    const px = (x) => (x / 0.4 + 0.5) * w, py = (y) => (0.5 - (y - 0.015) / 0.8) * h, sc = w / 0.4;
    const blobs = [[0, -0.1, 0.05, 0.0575], [0.012, -0.03, 0.029, 0.052], [0, 0.07, 0.058, 0.0725], [-0.035, 0.145, 0.026, 0.029], [-0.012, 0.162, 0.022, 0.024], [0.012, 0.164, 0.02, 0.022], [0.034, 0.156, 0.018, 0.02], [0.052, 0.14, 0.015, 0.0165]];
    const draw = (grow, col, blur) => { cx.save(); cx.filter = `blur(${blur}px)`; cx.fillStyle = col; for (const [x, y, rx, ry] of blobs) { cx.beginPath(); cx.ellipse(px(x), py(y), (rx + grow) * sc, (ry + grow) * sc, 0, 0, 7); cx.fill(); } cx.restore(); };
    draw(0.012, 'rgba(232,214,190,0.55)', 3); draw(0.0, 'rgba(22,16,12,0.95)', 1.4);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const fprints = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.8), new THREE.MeshStandardMaterial({ map: printTex, transparent: true, roughness: 0.95, envMapIntensity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
    const z = 6 - i * 0.55, side = i % 2 ? 1 : -1;
    m.rotation.x = -Math.PI / 2; m.rotation.z = Math.atan2(-0.5, -0.55); m.scale.set(side * -2.1, 2.1, 2.1); m.renderOrder = 2;
    m.position.set(i * 0.5 + 0.14 * side * 0.74, sandY(z) + 0.014, z + 0.14 * side * 0.67); m.userData.z = z + 0.14 * side * 0.67;
    fprints.push(m); fin.add(m);
  }
  const clamp01 = (x) => Math.min(1, Math.max(0, x)), sm01 = (x) => x * x * (3 - 2 * x);
  const finalWave = () => { // one wave, tied to the shot (u): slides up the print trail, then draws back leaving glossy wet sand
    const a = sm01(clamp01((FIN.u - 0.2) / 0.5)), r = sm01(clamp01((FIN.u - 0.74) / 0.26));
    FIN.zw = -0.3 + 7.0 * a; FIN.zf = FIN.zw - 3.6 * r;
    finFoam.position.z = FIN.zf - 0.55; finFoam.position.y = sandY(FIN.zf - 0.55) + 0.03;
    finFoam.material.opacity = 0.92 * (1 - 0.35 * r) * clamp01((FIN.u - 0.12) / 0.1);
    const z0 = -0.5, len = Math.max(0.2, FIN.zw + 0.6 - z0); finWet.scale.y = len; finWet.position.z = z0 + len / 2; finWet.position.y = sandY(z0 + len / 2) + 0.02;
    fprints.forEach((m) => { m.material.opacity = 1 - sm01(clamp01((FIN.zw - (m.userData.z - 0.35)) / 0.5)); });
  };

  // foam light response (MeshStandard so it already reacts to the key; sea sparkle lives in Water)
  const swash = (t) => {
    const ph = (t * Math.PI * 2) / 7;
    return 0.5 + 0.5 * Math.sin(ph);
  };
  const animate = (t) => {
    water.material.uniforms.time.value = t * 0.9;
    const s = swash(t), zf = -0.3 + 2.6 * s;
    const place = (f, z, op) => { f.mesh.position.z = z; f.mesh.position.y = Math.max(0.012, sandY(z) - (z < 0 ? 0.15 : 0)) + 0.025 + (z < 0.2 ? 0.0 : 0); f.m.opacity = op; f.tex.offset.x = (t * 0.01) % 1; };
    // front: strongest at the top of the run-up, always a visible lace edge
    place(foamA, zf, 0.22 + 0.33 * s);
    // trailing foam, a little behind the front
    place(foamB, zf - 0.85 - 0.3 * Math.sin(t * 0.5), 0.2 + 0.22 * s);
    // breaking line out in the shallows that slides the other way
    place(foamC, -1.2 - 0.9 * s, 0.35 + 0.25 * (1 - s));
    foamB.tex.offset.x = 0.37 + (t * 0.014) % 1; foamC.tex.offset.x = 0.71 - (t * 0.008) % 1;
    // wet sheen follows the front
    const sz0 = -0.2, sz1 = zf + 0.3;
    sheen.scale.y = Math.max(0.1, sz1 - sz0); sheen.position.z = (sz0 + sz1) / 2; sheen.position.y = sandY((sz0 + sz1) / 2) + 0.012;
    sheenMat.opacity = 0.25 + 0.4 * s;
    setCrowns(t);
    const f = FIN.on; fin.visible = f; foamA.mesh.visible = foamB.mesh.visible = foamC.mesh.visible = sheen.visible = !f;
    if (f) finalWave();
  };
  animate(0);

  return {
    group: g,
    update(t) { animate(t); },
    marks: {
      herBeach: new THREE.Vector3(-2, 0, 1.2),
      beachWalkStart: new THREE.Vector3(-25, 0, 1.5),
      beachWalkEnd: new THREE.Vector3(15, 0, 1.5),
      boulder: new THREE.Vector3(-12, 0, -1.5),
      cliffEdge: new THREE.Vector3(27.5, 25, 2),
      houseWindow: new THREE.Vector3(40, 26.6, 8),
      footprints: new THREE.Vector3(5, 0, 2),
    },
    options: {
      setPalms(v) { trunks.visible = crowns.visible = v; }, // fx: { noPalms: true } hides every palm (01A: fronds distract behind him)
      setFinal(on, u = 0) { FIN.on = !!on; FIN.u = u; },
      setFootprints(v, e = 0) {
        if (FIN.on) { dents.forEach((d) => { d.visible = false; }); fprints.forEach((m) => { m.visible = v; }); return; }
        dents.forEach((d, i) => {
          d.visible = v;
          d.material.opacity = 9 - i < e * 10 ? 0 : 0.7; // the water end (i = 9) goes first
        });
      },
    },
  };
}
