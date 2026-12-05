// Lighting presets (the colour script), sky dome, rain.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { HDRI } from './assets.js';

// ── height fog ─────────────────────────────────────────────────────────────────────────────────────────────────────
// A FogExp2 whose density is NEGATIVE switches every fogged material to height fog: mist that lies in the valley (dense at path level,
// thinning with altitude) instead of a flat wall. |density| = extinction at y = 0 (per metre); it falls off as exp(-HF_K * y) with a small
// floor so far hills still haze. The optical depth along the view ray is integrated analytically (camera -> fragment), so a figure at eye
// level is only lightly veiled while ridges across the valley dissolve. Positive density = stock behaviour.
const HF_K = 0.2, HF_FLOOR = 0.2;
THREE.ShaderChunk.fog_pars_vertex = `
#ifdef USE_FOG
	varying float vFogDepth;
	varying vec3 vFogVP;
#endif`;
THREE.ShaderChunk.fog_vertex = `
#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
	vFogVP = mvPosition.xyz;
#endif`;
THREE.ShaderChunk.fog_pars_fragment = `
#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	varying vec3 vFogVP;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`;
THREE.ShaderChunk.fog_fragment = `
#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor;
		vec3 fogCol = fogColor;
		if (fogDensity < 0.0) {
			vec3 wv = transpose(mat3(viewMatrix)) * vFogVP;                 // camera -> fragment, world axes
			float L = length(wv), yc = cameraPosition.y, yp = yc + wv.y, dy = yp - yc;
			float ec = exp(-${HF_K.toFixed(3)} * max(yc, -2.0)), ep = exp(-${HF_K.toFixed(3)} * max(yp, -2.0));
			float avg = abs(dy) < 0.002 ? ec : (ec - ep) / (${HF_K.toFixed(3)} * dy);
			float tau = -fogDensity * L * (avg + ${HF_FLOOR.toFixed(3)}) / ${(1 + HF_FLOOR).toFixed(3)};
			fogFactor = 1.0 - exp(-tau);
		} else {
			fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
		}
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
		vec3 fogCol = fogColor;
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogCol, fogFactor );
#endif`;

// sky: [zenith, horizon, ground]; key: directional light (moon/sun); hemi: fill; fog: [color, density]
export const PRESETS = {
  bluehour:    { sky: ['#0d1430', '#3a3550', '#0a0f16'], glow: ['#e0965a', 0.35], key: ['#8fa6d8', 0.9, [-0.5, 0.55, -1]], hemi: ['#4a5a84', '#141420', 1.3], fog: ['#1a2236', 0.006], exposure: 1.45 },
  night:       { sky: ['#05080f', '#141c2e', '#05070a'], glow: ['#6d84b0', 0.25], key: ['#9fb4e0', 1.6, [-0.6, 0.8, -0.7]], hemi: ['#34446a', '#0c0c14', 1.0], fog: ['#0b1220', 0.008], exposure: 1.5 },
  interior:    { sky: ['#020203', '#050608', '#020203'], glow: null, key: ['#6d7fa8', 0.35, [-0.3, 0.8, -1]], hemi: ['#2a3244', '#0c0a08', 0.45], fog: null, exposure: 1.5 },
  fog_morning: { sky: ['#a9b8b6', '#d6dccd', '#6c7a68'], glow: ['#ffd89a', 0.5], key: ['#ffe0ae', 2.6, [0.28, 0.2, -1]], hemi: ['#c4d0c8', '#4a5a44', 0.8], fog: ['#bccbbc', -0.04], exposure: 0.8 },
  golden:      { sky: ['#e8b070', '#f6d9a0', '#7a5a38'], glow: ['#ffd27a', 0.8], key: ['#ffc77a', 3.2, [0.8, 0.35, -0.6]], hemi: ['#ffe0b0', '#6a4a2a', 1.1], fog: ['#e8c890', 0.012], exposure: 1.0 },
  evening:     { sky: ['#0b1420', '#1d2a3a', '#08090b'], glow: ['#3c4c66', 0.2], key: ['#7d90b8', 0.6, [-0.4, 0.8, 0.5]], hemi: ['#3a4660', '#24180c', 0.9], fog: ['#141c26', 0.01], exposure: 1.6 },
  drizzle:     { sky: ['#0e141c', '#26303c', '#0a0c10'], glow: null, key: ['#8a9ab8', 0.6, [0.2, 0.8, -0.5]], hemi: ['#3c4858', '#141418', 0.9], fog: ['#1c242e', 0.04], exposure: 1.45 },
  predawn:     { sky: ['#2a2450', '#7a5a86', '#14121c'], glow: ['#e8a0a0', 0.5], key: ['#b8a8d8', 0.8, [-0.3, 0.3, -1]], hemi: ['#7a6aa0', '#2a2228', 1.2], fog: ['#4a3e62', 0.004], exposure: 1.3 },
  dawn:        { sky: ['#3a3868', '#d89a8a', '#1a1620'], glow: ['#ffb08a', 0.8], key: ['#ffc0a0', 1.6, [-0.1, 0.18, -1]], hemi: ['#a890b8', '#2a2026', 0.9], fog: ['#a88a98', 0.003], exposure: 1.0 },
  sunrise:     { sky: ['#7a90b8', '#f2c8a0', '#3a3430'], glow: ['#ffd8a0', 1.0], key: ['#ffd8b0', 2.6, [0, 0.12, -1]], hemi: ['#e0d0c0', '#4a4038', 1.2], fog: ['#e8d0b8', 0.003], exposure: 0.95 },
  black:       { sky: ['#000000', '#000000', '#000000'], glow: null, key: ['#000000', 0, [0, 1, 0]], hemi: ['#000000', '#000000', 0], fog: null, exposure: 1 },
};

// Sky/environment per preset. mode: 'sky' = three/addons Sky (atmospheric, sun from the key light unless elev is set),
// 'hdri' = Poly Haven HDRI as background, 'gradient' = the old dome (dense fog, nothing to see).
// envI = scene.environmentIntensity (PMREM of the sky / HDRI), bgI = background intensity, gain = Sky brightness.
export const ENV = {
  bluehour:    { mode: 'hdri', hdri: 'bluehour', envI: 0.18, bgI: 0.4 },
  night:       { mode: 'hdri', hdri: 'night', envI: 0.3, bgI: 0.8 },
  interior:    { mode: 'hdri', hdri: 'night', envI: 0.1, bgI: 0.3 },
  fog_morning: { mode: 'gradient', hdri: 'overcast', envI: 0.45 },
  golden:      { mode: 'sky', hdri: 'sunset', envI: 0.6, turb: 6, ray: 1.6, mie: 0.006, g: 0.85, gain: 0.5 },
  evening:     { mode: 'hdri', hdri: 'bluehour', envI: 0.3, bgI: 0.35 },
  drizzle:     { mode: 'hdri', hdri: 'overcast', envI: 0.22, bgI: 0.1 },
  predawn:     { mode: 'sky', hdri: 'bluehour', envI: 0.55, elev: -2, turb: 4, ray: 2.2, mie: 0.004, g: 0.8, gain: 3 },
  dawn:        { mode: 'sky', hdri: 'sunset', envI: 0.55, elev: 3, turb: 6, ray: 2.0, mie: 0.008, g: 0.9, gain: 0.7 },
  sunrise:     { mode: 'sky', hdri: 'sunset', envI: 0.6, elev: 6, turb: 5, ray: 1.5, mie: 0.006, g: 0.88, gain: 0.6 },
  black:       { mode: 'gradient', hdri: null, envI: 0 },
};

const skyVert = `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const skyFrag = `
uniform vec3 zen; uniform vec3 hor; uniform vec3 gnd; uniform vec3 glowCol; uniform float glowAmt; uniform vec3 sunDir;
varying vec3 vDir;
void main(){
  float y = vDir.y;
  vec3 c = y > 0.0 ? mix(hor, zen, pow(clamp(y,0.0,1.0), 0.55)) : mix(hor, gnd, pow(clamp(-y*3.0,0.0,1.0), 0.6));
  float g = pow(max(dot(normalize(vDir), normalize(sunDir)), 0.0), 6.0);
  c += glowCol * g * glowAmt;
  float disc = smoothstep(0.9975, 0.9998, dot(normalize(vDir), normalize(sunDir)));
  c += glowCol * disc * glowAmt * 1.4;
  gl_FragColor = vec4(c, 1.0);
}`;

function makeSky(gainDefault = 1) {
  const sky = new Sky();
  sky.material.fragmentShader = sky.material.fragmentShader
    .replace('uniform float time;', 'uniform float time;\nuniform float skyGain;')
    .replace('gl_FragColor = vec4( texColor, 1.0 );', 'gl_FragColor = vec4( texColor * skyGain, 1.0 );');
  sky.material.uniforms.skyGain = { value: gainDefault };
  sky.material.fog = false;
  return sky;
}
function styleSky(sky, e, sunDir) {
  const u = sky.material.uniforms;
  u.turbidity.value = e.turb ?? 4; u.rayleigh.value = e.ray ?? 1.5; u.mieCoefficient.value = e.mie ?? 0.005; u.mieDirectionalG.value = e.g ?? 0.85;
  u.skyGain.value = e.gain ?? 1; u.showSunDisc.value = e.disc ?? 0.25; u.sunPosition.value.copy(sunDir); u.cloudCoverage.value = e.cloud ?? 0.45;
}

export class Look {
  constructor(scene, renderer) {
    this.scene = scene; this.renderer = renderer;
    this.skyU = { zen: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, gnd: { value: new THREE.Color() }, glowCol: { value: new THREE.Color() }, glowAmt: { value: 0 }, sunDir: { value: new THREE.Vector3(0, 0.2, -1) } };
    // look.sky is the group that follows the camera: old gradient dome + atmospheric Sky (one is visible per preset)
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ uniforms: this.skyU, vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false, fog: false }));
    this.dome.renderOrder = -1;
    this.atmo = makeSky(); this.atmo.scale.setScalar(1500); this.atmo.renderOrder = -1; this.atmo.frustumCulled = false;
    this.sky = new THREE.Group(); this.sky.add(this.dome, this.atmo);
    scene.add(this.sky);
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envCache = new Map();
    this.envSky = makeSky(); this.envSky.scale.setScalar(50);
    this.envScene = new THREE.Scene(); this.envScene.add(this.envSky);
    this.state = { name: null, sunDir: new THREE.Vector3(0, 0.2, -1), sunColor: new THREE.Color('#fff'), horizon: new THREE.Color(), mode: 'gradient' };
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 0.5); scene.add(this.hemi);
    this.key = new THREE.DirectionalLight(0xffffff, 1);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.02;
    scene.add(this.key, this.key.target);
    this.fog = new THREE.FogExp2(0x000000, 0.01);
    this.rain = makeRain(); scene.add(this.rain.obj);
    this.name = null;
  }

  _env(name, e, sunDir) {
    const k = e.mode === 'sky' ? 'sky:' + name : 'hdri:' + e.hdri;
    if (this.envCache.has(k)) return this.envCache.get(k);
    let tex = null;
    if (e.mode === 'sky') {
      styleSky(this.envSky, e, sunDir);
      tex = this.pmrem.fromScene(this.envScene, 0, 1, 100).texture;
    } else if (HDRI[e.hdri]) tex = this.pmrem.fromEquirectangular(HDRI[e.hdri]).texture;
    this.envCache.set(k, tex);
    return tex;
  }

  /** Apply a preset; keep the shadow camera centred on the subject. */
  set(name, focus = new THREE.Vector3(), overrides = {}) {
    const p = { ...(PRESETS[name] ?? PRESETS.night), ...overrides };
    if (overrides.sunDir) p.key = [p.key[0], p.key[1], overrides.sunDir]; // per-shot sun azimuth (previz.yaml `sky.sun`)
    const e = { ...(ENV[name] ?? ENV.night), ...(overrides.env ?? {}) };
    this.name = name;
    const [z, h, g] = p.sky;
    this.skyU.zen.value.set(z); this.skyU.hor.value.set(h); this.skyU.gnd.value.set(g);
    this.skyU.glowCol.value.set(p.glow?.[0] ?? '#000'); this.skyU.glowAmt.value = p.glow?.[1] ?? 0;
    const dir = new THREE.Vector3(...p.key[2]).normalize();
    this.skyU.sunDir.value.copy(dir);
    this.key.color.set(p.key[0]); this.key.intensity = p.key[1];
    // shadows from the key, framed around the focus point
    const span = overrides.shadowSpan ?? 12;
    this.key.position.copy(focus).addScaledVector(dir, 60);
    this.key.target.position.copy(focus);
    const sc = this.key.shadow.camera; sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.near = 1; sc.far = 160; sc.updateProjectionMatrix();
    this.hemi.color.set(p.hemi[0]); this.hemi.groundColor.set(p.hemi[1]);
    if (p.fog) { this.fog.color.set(p.fog[0]); this.fog.density = p.fog[1]; this.scene.fog = this.fog; } else this.scene.fog = null;
    this.renderer.toneMappingExposure = p.exposure;

    // sky / environment
    let sunDir = dir.clone();
    if (e.elev !== undefined) { const el = THREE.MathUtils.degToRad(e.elev); const h2 = Math.hypot(dir.x, dir.z) || 1; sunDir.set(dir.x / h2 * Math.cos(el), Math.sin(el), dir.z / h2 * Math.cos(el)); }
    const env = e.envI > 0 ? this._env(name, e, sunDir) : null;
    this.scene.environment = env; this.scene.environmentIntensity = e.envI ?? 0;
    // the env map carries ambient now: trim the old hemisphere fill so exposures still read the same
    this.hemi.intensity = p.hemi[2] * (env ? 0.6 : 1);
    this.dome.visible = e.mode === 'gradient';
    this.atmo.visible = e.mode === 'sky';
    if (e.mode === 'sky') styleSky(this.atmo, e, sunDir);
    if (e.mode === 'hdri' && HDRI[e.hdri]) { this.scene.background = HDRI[e.hdri]; this.scene.backgroundIntensity = e.bgI ?? 1; this.scene.backgroundBlurriness = 0; }
    else this.scene.background = null;
    // for sets that react to the look (sea colour, sun glints)
    const st = this.state; st.name = name; st.mode = e.mode; st.sunDir.copy(sunDir); st.sunColor.set(p.key[0]); st.horizon.set(p.sky[1]); st.fog = p.fog; st.exposure = p.exposure; st.preset = p; st.waterSpec = e.waterSpec ?? 1; st.waterMix = e.waterMix ?? 0.18;
    this.scene.userData.lookState = st; // post.js reads the sun direction from here (god rays)
    this.scene.traverse((o) => o.userData?.onLook?.(st));
  }

  update(t, camera, rainAmt) {
    this.sky.position.copy(camera.position);
    this.atmo.material.uniforms.time.value = t;
    this.rain.update(t, camera, rainAmt);
  }
}

// Rain: streaks in a box that follows the camera. Pure function of t.
function makeRain(N = 4000) {
  const pos = new Float32Array(N * 6);
  const seed = new Float32Array(N * 3);
  let s = 1234567;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) { seed[i * 3] = rnd(); seed[i * 3 + 1] = rnd(); seed[i * 3 + 2] = rnd(); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: 0xb8c8dc, transparent: true, opacity: 0.35, depthWrite: false, fog: false });
  const obj = new THREE.LineSegments(geo, mat);
  obj.frustumCulled = false;
  const B = 14, H = 10, V = 9, LEN = 0.35;
  return {
    obj,
    update(t, cam, amt) {
      obj.visible = amt > 0.01;
      if (!obj.visible) return;
      mat.opacity = 0.18 + 0.3 * amt;
      const n = Math.floor(N * amt);
      const c = cam.position;
      for (let i = 0; i < N; i++) {
        const o = i * 6;
        if (i >= n) { pos.fill(0, o, o + 6); continue; }
        const x = c.x + (seed[i * 3] - 0.5) * B, z = c.z + (seed[i * 3 + 2] - 0.5) * B;
        const y = c.y - H / 2 + (((seed[i * 3 + 1] * H - V * t) % H) + H) % H;
        pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
        pos[o + 3] = x + 0.04; pos[o + 4] = y + LEN; pos[o + 5] = z;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
