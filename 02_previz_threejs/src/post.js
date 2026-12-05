// Film-style post pipeline (EffectComposer):
//   scene (MSAA, HDR, with a depth texture) -> UnrealBloom -> depth-of-field (focus pull) -> grade + vignette + grain -> OutputPass
// The composer renders at the band size (1920x804 for 2.39:1, 1920x1080 for the 16:9 fantasy shots) and the
// final OutputPass blits into the scissor viewport that draw() sets, so letterboxing and renderAt(t) stay exact.
// Deterministic: grain is seeded by the 24 fps frame index of song time, nothing reads the clock.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CopyShader } from 'three/addons/shaders/CopyShader.js';
import { resolvePoint, kvNum } from './lights.js';

const rgb = (r, g, b) => new THREE.Vector3(r, g, b);

// ── colour grade presets (linear, before the ACES output transform) ──────────
// lift: added to blacks, gain: multiplies, gamma: mid-tone (>1 brightens), contrast around mid grey,
// temp: +warm / -cool, shadow/high: split-tone multipliers, bloom: [strength, radius, threshold]
export const GRADES = {
  neutral:       { lift: rgb(0, 0, 0), gain: rgb(1, 1, 1), gamma: 1.0, contrast: 1.0, sat: 1.0, temp: 0, shadow: rgb(1, 1, 1), shadowAmt: 0, high: rgb(1, 1, 1), highAmt: 0, vig: 0.28, grain: 0.04, bloom: [0.2, 0.5, 0.9] },
  warm_amber:    { lift: rgb(0.004, 0.002, 0), gain: rgb(1.06, 1.0, 0.86), gamma: 1.0, contrast: 1.06, sat: 1.05, temp: 0.28, shadow: rgb(1.0, 0.86, 0.74), shadowAmt: 0.45, high: rgb(1.08, 1.0, 0.86), highAmt: 0.3, vig: 0.42, grain: 0.055, bloom: [0.5, 0.65, 0.55] },
  moon_blue:     { lift: rgb(0.0, 0.002, 0.008), gain: rgb(0.92, 1.0, 1.1), gamma: 1.0, contrast: 1.08, sat: 0.86, temp: -0.22, shadow: rgb(0.78, 0.92, 1.12), shadowAmt: 0.55, high: rgb(1.08, 1.02, 0.92), highAmt: 0.25, vig: 0.42, grain: 0.06, bloom: [0.5, 0.6, 0.5] },
  dawn_violet:   { lift: rgb(0.006, 0.0, 0.01), gain: rgb(1.03, 0.97, 1.07), gamma: 1.0, contrast: 1.04, sat: 1.0, temp: 0.0, shadow: rgb(0.95, 0.82, 1.1), shadowAmt: 0.5, high: rgb(1.1, 0.98, 0.9), highAmt: 0.35, vig: 0.38, grain: 0.05, bloom: [0.5, 0.7, 0.8] },
  golden_dream:  { lift: rgb(0.01, 0.007, 0.002), gain: rgb(1.08, 1.02, 0.9), gamma: 1.05, contrast: 0.96, sat: 1.1, temp: 0.2, shadow: rgb(1.04, 0.92, 0.82), shadowAmt: 0.3, high: rgb(1.1, 1.02, 0.88), highAmt: 0.4, vig: 0.3, grain: 0.035, bloom: [0.6, 0.9, 1.1] },
  overcast_grey: { lift: rgb(0.008, 0.008, 0.008), gain: rgb(0.98, 1.0, 1.02), gamma: 1.0, contrast: 0.9, sat: 0.68, temp: -0.04, shadow: rgb(0.95, 1.0, 1.04), shadowAmt: 0.3, high: rgb(1, 1, 1), highAmt: 0, vig: 0.3, grain: 0.055, bloom: [0.15, 0.6, 1.2] },
};
export function resolveGrade(g) {
  const name = typeof g === 'string' ? g : g?.preset ?? 'neutral';
  const base = { ...(GRADES[name] ?? GRADES.neutral) };
  if (g && typeof g === 'object') for (const [k, v] of Object.entries(g)) if (k !== 'preset') base[k] = Array.isArray(v) && v.length === 3 && k !== 'bloom' ? rgb(...v) : v;
  return base;
}

// ── scene pass: renders into an MSAA HDR target that keeps a depth texture for the DOF ─────────────
class ScenePass extends Pass {
  constructor(scene, camera, w, h) {
    super();
    this.scene = scene; this.camera = camera;
    this.needsSwap = false;
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(w, h) });
    this.rt.depthTexture.type = THREE.UnsignedIntType;
    this.copy = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.clone(CopyShader.uniforms), vertexShader: CopyShader.vertexShader, fragmentShader: CopyShader.fragmentShader, depthTest: false, depthWrite: false }));
    this.copy.material.uniforms.tDiffuse.value = this.rt.texture;
  }
  setSize(w, h) { this.rt.setSize(w, h); }
  render(renderer, writeBuffer, readBuffer) {
    const prevAuto = renderer.autoClear, prevTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(this.rt);
    renderer.autoClear = false;
    renderer.setClearColor(0x000000, 1);
    renderer.clear(true, true, true);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(readBuffer); // copy the resolved colour into the composer's chain
    this.copy.render(renderer);
    renderer.setRenderTarget(prevTarget);
    renderer.autoClear = prevAuto;
  }
  dispose() { this.rt.dispose(); this.copy.material.dispose(); this.copy.dispose(); }
}

// ── depth of field: thin-lens circle of confusion from the depth texture, disc gather, highlight-weighted bokeh ──
const DofShader = {
  uniforms: {
    tDiffuse: { value: null }, tDepth: { value: null },
    near: { value: 0.05 }, far: { value: 2000 }, focus: { value: 3 }, focalLen: { value: 35 }, fstop: { value: 4 },
    sensorH: { value: 18.6 }, resY: { value: 804 }, maxCoc: { value: 9 }, texel: { value: new THREE.Vector2(1 / 1920, 1 / 804) }, enabled: { value: 0 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
  uniform sampler2D tDiffuse; uniform sampler2D tDepth;
  uniform float near, far, focus, focalLen, fstop, sensorH, resY, maxCoc, enabled; uniform vec2 texel;
  varying vec2 vUv;
  float dist(vec2 uv){ float d = texture2D(tDepth, uv).x; float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
  float coc(float s){ // s metres -> blur radius in pixels (thin lens)
    float f = focalLen, S = s * 1000.0, F = focus * 1000.0;
    float c = (f * f / (fstop * max(F - f, 1.0))) * abs(S - F) / max(S, 1.0);
    return min(c * resY / sensorH * 0.5, maxCoc);
  }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    vec4 base = texture2D(tDiffuse, vUv);
    if (enabled < 0.5) { gl_FragColor = base; return; }
    float dc = dist(vUv);
    float c0 = coc(dc);
    vec3 acc = base.rgb; float wsum = 1.0;
    float rot = hash(gl_FragCoord.xy) * 6.2831853;
    const int N = 56;
    for (int i = 1; i <= N; i++) {
      float r = sqrt(float(i) / float(N)) * maxCoc;
      float a = float(i) * 2.39996323 + rot;
      vec2 uv = vUv + vec2(cos(a), sin(a)) * r * texel;
      float ds = dist(uv);
      float cs = coc(ds);
      // a sample contributes when its own blur disc reaches this pixel
      float w = clamp(cs - r + 1.0, 0.0, 1.0);
      // a far, blurry sample must not smear over a sharper pixel that sits in front of it
      if (ds > dc * 1.02) w *= clamp(c0 / max(cs, 0.001), 0.0, 1.0);
      if (w <= 0.0) continue;
      vec3 s = texture2D(tDiffuse, uv).rgb;
      float lum = dot(s, vec3(0.2126, 0.7152, 0.0722));
      w *= (1.0 + 3.0 * clamp(lum - 0.6, 0.0, 6.0)); // bright practicals bloom into bokeh discs
      acc += s * w; wsum += w;
    }
    vec3 blurred = acc / wsum;
    gl_FragColor = vec4(blurred, base.a);
  }`,
};

// ── god rays: radial march toward the sun through the sky mask (depth == far) = sun shafts past trees, ridges and bushes ─────────
// Enabled per shot by previz.yaml light.rays: number (strength) or { strength, density, decay, tint, haze }. Needs the sun in front of the camera.
const RaysShader = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, sunUV: { value: new THREE.Vector2(0.5, 0.5) }, strength: { value: 0 }, density: { value: 0.95 }, decay: { value: 0.965 }, haze: { value: 0.35 }, tint: { value: new THREE.Vector3(1, 0.88, 0.62) }, aspect: { value: 2.39 }, near: { value: 0.05 }, far: { value: 2000 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
  uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform vec2 sunUV; uniform vec3 tint; uniform float strength, density, decay, haze, aspect, near, far; varying vec2 vUv;
  float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
  float mask(vec2 uv){ float d = texture2D(tDepth, uv).x; if (d > 0.99999) return 1.0; return haze * smoothstep(120.0, 700.0, lin(d)); }   // sky = full; far hills in the mist glow a little
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    vec4 base = texture2D(tDiffuse, vUv);
    if (strength <= 0.0) { gl_FragColor = base; return; }
    const int N = 56;
    vec2 delta = (vUv - sunUV) * density / float(N);
    vec2 uv = vUv - delta * hash(gl_FragCoord.xy);   // jitter hides banding
    float illum = 1.0, acc = 0.0;
    for (int i = 0; i < N; i++) { uv -= delta; acc += mask(clamp(uv, 0.001, 0.999)) * illum; illum *= decay; }
    acc /= float(N);
    vec2 q = (vUv - sunUV) * vec2(aspect, 1.0);
    float fall = 1.0 / (1.0 + 1.6 * dot(q, q));
    gl_FragColor = vec4(base.rgb + tint * acc * fall * strength, base.a);
  }`,
};

// ── grade + vignette + grain ────────────────────────────────────────────────
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    lift: { value: rgb(0, 0, 0) }, gain: { value: rgb(1, 1, 1) }, gammaV: { value: 1 }, contrast: { value: 1 }, sat: { value: 1 }, temp: { value: 0 },
    shadow: { value: rgb(1, 1, 1) }, shadowAmt: { value: 0 }, high: { value: rgb(1, 1, 1) }, highAmt: { value: 0 },
    vig: { value: 0.3 }, grain: { value: 0.05 }, frame: { value: 0 }, res: { value: new THREE.Vector2(1920, 804) },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
  uniform sampler2D tDiffuse; uniform vec3 lift, gain, shadow, high; uniform float gammaV, contrast, sat, temp, shadowAmt, highAmt, vig, grain, frame; uniform vec2 res;
  varying vec2 vUv;
  float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  void main(){
    vec3 c = texture2D(tDiffuse, vUv).rgb;
    c *= vec3(1.0 + 0.2 * temp, 1.0 + 0.02 * temp, 1.0 - 0.2 * temp);
    c = max(c * gain + lift, 0.0);
    c = pow(c / 0.18, vec3(contrast)) * 0.18;
    c = pow(c, vec3(1.0 / gammaV));
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(c, c * shadow, (1.0 - smoothstep(0.0, 0.3, l)) * shadowAmt);
    c = mix(c, c * high, smoothstep(0.35, 2.0, l) * highAmt);
    c = mix(vec3(l), c, sat);
    vec2 p = (vUv - 0.5) * vec2(res.x / res.y, 1.0);
    float d = length(p) / (0.5 * length(vec2(res.x / res.y, 1.0)));
    c *= 1.0 - vig * smoothstep(0.3, 1.05, d) * smoothstep(0.3, 1.05, d + 0.15);
    vec2 g = floor(gl_FragCoord.xy / 1.0) + frame * vec2(17.13, 31.71);
    float n = hash(g) + hash(g + 7.7) - 1.0;           // triangular noise, deterministic in the frame index
    c *= 1.0 + n * grain * (0.6 + 0.8 * l / (1.0 + l)) ;
    c += n * grain * 0.006;
    gl_FragColor = vec4(max(c, 0.0), 1.0);
  }`,
};

export class Post {
  constructor(renderer, scene, camera, W, H) {
    this.renderer = renderer; this.size = [W, H];
    this.composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));
    this.composer.setPixelRatio(1);
    this.scenePass = new ScenePass(scene, camera, W, H);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.6, 0.8);
    // bloom the *excess* over the threshold (not the whole pixel), so big bright skies do not veil the frame
    this.bloom.materialHighPassFilter.fragmentShader = `
      uniform sampler2D tDiffuse; uniform vec3 defaultColor; uniform float defaultOpacity; uniform float luminosityThreshold; uniform float smoothWidth; varying vec2 vUv;
      void main(){ vec4 t = texture2D(tDiffuse, vUv); float l = dot(t.rgb, vec3(0.2126, 0.7152, 0.0722));
        float k = max(l - luminosityThreshold, 0.0); gl_FragColor = vec4(min(t.rgb * (k / max(l, 1e-4)), vec3(6.0)), 1.0); }`;
    this.bloom.materialHighPassFilter.needsUpdate = true;
    this.dof = new ShaderPass(DofShader);
    this.dof.uniforms.tDepth.value = this.scenePass.rt.depthTexture;
    this.rays = new ShaderPass(RaysShader);
    this.rays.uniforms.tDepth.value = this.scenePass.rt.depthTexture;
    this.grade = new ShaderPass(GradeShader);
    this.out = new OutputPass();
    this.composer.addPass(this.scenePass); this.composer.addPass(this.rays); this.composer.addPass(this.bloom); this.composer.addPass(this.dof); this.composer.addPass(this.grade); this.composer.addPass(this.out);
    this.camera = camera;
    const q = new URLSearchParams(location.search); // debugging: ?nobloom=1 ?nodof=1 ?nograde=1
    this.noBloom = q.get('nobloom') === '1'; this.noDof = q.get('nodof') === '1'; this.noGrade = q.get('nograde') === '1';
    this.setSize(W, H);
  }

  setSize(w, h) {
    this.size = [w, h];
    this.composer.setSize(w, h);
    this.dof.uniforms.texel.value.set(1 / w, 1 / h);
    this.dof.uniforms.resY.value = h;
    this.grade.uniforms.res.value.set(w, h);
    this.dof.uniforms.tDepth.value = this.scenePass.rt.depthTexture;
    this.rays.uniforms.tDepth.value = this.scenePass.rt.depthTexture; this.rays.uniforms.aspect.value = w / h;
  }

  /** Render the frame into the renderer's current viewport/scissor. ctx: { shot, u, t, e (eased u), figs, w, h, exposure } */
  render({ shot, u, t, e, figs, w, h }) {
    if (w !== this.size[0] || h !== this.size[1]) this.setSize(w, h);
    const g = resolveGrade(shot.light?.grade);
    const gu = this.grade.uniforms;
    gu.lift.value.copy(g.lift); gu.gain.value.copy(g.gain); gu.gammaV.value = g.gamma; gu.contrast.value = g.contrast; gu.sat.value = g.sat; gu.temp.value = g.temp;
    gu.shadow.value.copy(g.shadow); gu.shadowAmt.value = g.shadowAmt; gu.high.value.copy(g.high); gu.highAmt.value = g.highAmt;
    gu.vig.value = g.vig; gu.grain.value = g.grain; gu.frame.value = Math.floor(t * 24 + 1e-6);
    // bloom: threshold is in pre-exposure linear light, so it follows the shot's exposure
    const b = shot.light?.bloom ?? {};
    const [bs, br, bt] = g.bloom;
    this.bloom.strength = b.strength ?? bs; this.bloom.radius = b.radius ?? br;
    this.bloom.threshold = (b.threshold ?? bt) / Math.max(0.3, this.renderer.toneMappingExposure);
    // focus pull
    const cam = shot.cam, du = this.dof.uniforms;
    const ctx = { camera: this.camera, figs };
    const dist = (spec) => {
      if (typeof spec === 'number') return spec;
      const p = resolvePoint(spec, ctx); const fwd = new THREE.Vector3(); this.camera.getWorldDirection(fwd);
      return Math.max(0.3, p.sub(this.camera.position).dot(fwd));
    };
    const hasDof = cam.focus != null || cam.fstop != null;
    du.enabled.value = hasDof ? 1 : 0;
    if (hasDof) {
      const f0 = cam.focus == null ? 5 : dist(cam.focus), f1 = cam.focusTo != null ? dist(cam.focusTo) : f0;
      du.focus.value = f0 + (f1 - f0) * e;
      du.fstop.value = kvNum(cam.fstop, u, 2.8);
      du.focalLen.value = shot.lens || 35;
      du.sensorH.value = w / h > 2 ? 18.6 : 14;
      du.near.value = this.camera.near; du.far.value = this.camera.far;
    }
    // god rays: sun screen position from the look state (look.js), only when the sun is in front of the camera
    const ru = this.rays.uniforms, rc = shot.light?.rays, st = this.scenePass.scene.userData.lookState;
    ru.strength.value = 0; this.rays.enabled = !!rc && !!st;
    if (rc && st) {
      const o = typeof rc === 'number' ? { strength: rc } : rc;
      const sd = st.sunDir.clone().normalize(), fwd = new THREE.Vector3(); this.camera.getWorldDirection(fwd);
      const facing = sd.dot(fwd);
      const p = this.camera.position.clone().addScaledVector(sd, 1000).project(this.camera);
      ru.sunUV.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5);
      ru.strength.value = kvNum(o.strength, u, 0.5) * THREE.MathUtils.smoothstep(facing, -0.05, 0.45);
      ru.density.value = o.density ?? 0.95; ru.decay.value = o.decay ?? 0.965; ru.haze.value = o.haze ?? 0.35;
      ru.tint.value.set(...(o.tint ?? [1, 0.88, 0.62])); ru.near.value = this.camera.near; ru.far.value = this.camera.far;
    }
    this.bloom.enabled = !this.noBloom; this.grade.enabled = !this.noGrade;
    if (this.noDof) du.enabled.value = 0;
    this.composer.render();
  }
}
