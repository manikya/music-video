// Per-shot light rig (key / fill / rim / practicals) layered on top of the look.js preset.
// The preset stays the ambient + sky base; this adds motivated, directional light per shot.
// Everything is a pure function of (shot, u, t): no wall-clock, no accumulated state.
//
// light: {
//   key|fill|rim: { type: spot|point|dir, pos, target, color, intensity, angle(deg), penumbra, distance,
//                   castShadow, flicker, posTo, targetTo, span }
//   practicals: [{ type: point|spot, pos, color, intensity, distance, flicker }]
//   ambient: { key: mult, hemi: mult }   scale the preset's moon/sun and hemisphere fill for this shot
//   exposure: multiplier on the preset exposure,  grade: preset name | { preset, ...overrides },
//   bloom: { strength, radius, threshold }
// }
// pos / target accept: [x,y,z] | 'M'|'F'|'P'|'W' (that figure's chest height, 'F@1.6' = at 1.6 m)
//   | { at: 'F', off: [x,y,z] } (figure-relative) | { cam: [x,y,z] } (camera-relative, x right y up z forward)
//   | { behind: 'F', d: 2, side: 1, up: 1.5, off: [x,y,z] } (d metres past the figure as seen from the camera, negative = toward the camera;
//     side metres to the camera's right, up metres above the figure's chest; off = extra world offset)
// intensity (and angle) may be keyframed: [[u, value], ...] over the shot (u 0..1).
// Units are physical (three r155+): spot/point in candelas, dir in lux-ish. flicker = 0..1 amplitude.
import * as THREE from 'three';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * (3 - 2 * x);
const _v = new THREE.Vector3(), _q = new THREE.Vector3(), _v2 = new THREE.Vector3();

// a number, or keyframes [[u, number], ...]
export function kvNum(v, u, d = 0) {
  if (v == null) return d;
  if (!Array.isArray(v)) return v;
  if (u <= v[0][0]) return v[0][1];
  for (let i = 0; i < v.length - 1; i++) {
    const [ua, a] = v[i], [ub, b] = v[i + 1];
    if (u < ub) return a + (b - a) * smooth(clamp01((u - ua) / Math.max(1e-6, ub - ua)));
  }
  return v.at(-1)[1];
}

/** Deterministic flame/candle noise in about [-1, 1], from song time only. */
export function flickerNoise(t, seed = 0) {
  return 0.5 * Math.sin(t * 6.2 + seed * 1.7) + 0.3 * Math.sin(t * 14.7 + seed * 2.9 + 1.3) + 0.2 * Math.sin(t * 31.3 + seed * 4.1 + 2.1) + 0.25 * Math.sin(t * 2.3 + seed);
}

/** Resolve a position spec to a world point (writes into out). */
export function resolvePoint(spec, ctx, out = new THREE.Vector3()) {
  if (Array.isArray(spec)) return out.set(spec[0], spec[1], spec[2]);
  if (typeof spec === 'string') {
    const [who, h] = spec.split('@');
    const f = ctx.figs[who];
    if (!f) return out.set(0, 1.4, 0);
    return out.copy(f.root.position).add(_q.set(0, h ? +h : 1.35 * f.root.scale.y, 0));
  }
  if (spec?.behind) { // d metres beyond the figure as seen from the camera (negative: toward the camera), plus off
    resolvePoint(spec.behind, ctx, out);
    _q.copy(out).sub(ctx.camera.position); _q.y = 0; if (_q.lengthSq() < 1e-6) _q.set(0, 0, -1); _q.normalize();
    out.addScaledVector(_q, spec.d ?? 2);
    if (spec.side) out.x += -_q.z * spec.side, out.z += _q.x * spec.side; // + = camera right
    return out.add(_v2.set(...(spec.off ?? [0, 0, 0]))).add(_q.set(0, spec.up ?? 0, 0));
  }
  if (spec?.cam) { // camera-relative: x right, y up, z forward
    const c = ctx.camera;
    return out.set(spec.cam[0], spec.cam[1], -spec.cam[2]).applyQuaternion(c.quaternion).add(c.position);
  }
  if (spec?.at) { resolvePoint(spec.at, ctx, out); return out.add(_q.set(...(spec.off ?? [0, 0, 0]))); }
  return out.set(0, 1.4, 0);
}
const isKeyed = (a) => Array.isArray(a) && Array.isArray(a[0]) && typeof a[0][0] === 'number' && Array.isArray(a[0][1]);
function posAt(spec, specTo, u, ctx, out) {
  resolvePoint(spec, ctx, out);
  if (specTo) { resolvePoint(specTo, ctx, _v); out.lerp(_v, smooth(clamp01(u))); }
  return out;
}

export class LightRig {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group(); this.group.name = 'light-rig';
    scene.add(this.group);
    this.slots = {};   // slot name -> { light, type, cfg }
    this.active = [];
    this.cfg = null;
  }

  _slot(name, type) {
    let s = this.slots[name];
    if (s && s.type !== type) { this.group.remove(s.light, s.light.target ?? s.light); s.light.dispose?.(); s = null; }
    if (!s) {
      const light = type === 'spot' ? new THREE.SpotLight(0xffffff, 0, 0, Math.PI / 4, 0.5, 2)
        : type === 'dir' ? new THREE.DirectionalLight(0xffffff, 0) : new THREE.PointLight(0xffffff, 0, 0, 2);
      light.name = `rig-${name}`;
      this.group.add(light);
      if (light.target) this.group.add(light.target);
      s = this.slots[name] = { light, type };
    }
    return s;
  }

  /** Configure for a shot (call when the shot changes, after look.set()). */
  setShot(cfg, look, renderer) {
    this.cfg = cfg ?? null;
    for (const s of Object.values(this.slots)) s.light.visible = false;
    this.active = [];
    this.look = look;
    // the preset's own lights, optionally scaled for this shot
    this.baseKey = look.key.intensity; this.baseHemi = look.hemi.intensity;
    this.baseExposure = renderer.toneMappingExposure; this.renderer = renderer;
    if (!cfg) return;
    look.key.intensity = this.baseKey * kvNum(cfg.ambient?.key, 0, 1);
    look.hemi.intensity = this.baseHemi * kvNum(cfg.ambient?.hemi, 0, 1);
    renderer.toneMappingExposure = this.baseExposure * kvNum(cfg.exposure, 0, 1);
    const add = (name, c, role) => {
      if (!c) return;
      const type = c.type ?? (role === 'practical' ? 'point' : 'spot');
      const s = this._slot(name, type), L = s.light;
      L.visible = true;
      L.color.set(c.color ?? '#ffffff');
      L.castShadow = !!c.castShadow;
      if (type !== 'dir') { L.distance = c.distance ?? 0; L.decay = c.decay ?? 2; }
      if (type === 'spot') L.penumbra = c.penumbra ?? 0.6;
      if (L.castShadow) {
        L.shadow.mapSize.set(c.shadowRes ?? 1024, c.shadowRes ?? 1024);
        L.shadow.bias = -0.0004; L.shadow.normalBias = 0.02; L.shadow.radius = 3;
        if (type === 'dir') { const sp = c.span ?? 8, sc = L.shadow.camera; sc.left = -sp; sc.right = sp; sc.top = sp; sc.bottom = -sp; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix(); }
        else { L.shadow.camera.near = 0.1; L.shadow.camera.far = Math.max(8, c.distance ?? 40); }
      }
      s.cfg = c; s.seed = this.active.length + 1;
      this.active.push(s);
    };
    add('key', cfg.key, 'key'); add('fill', cfg.fill, 'fill'); add('rim', cfg.rim, 'rim');
    (cfg.practicals ?? []).forEach((p, i) => add(`p${i}`, p, 'practical'));
  }

  /** Per frame: positions, aim, animated intensity, flicker. */
  update(t, u, camera, figs) {
    const ctx = { camera, figs };
    if (this.cfg) { // ambient.key / ambient.hemi / exposure may be keyframed [[u, v], ...] too
      this.look.key.intensity = this.baseKey * kvNum(this.cfg.ambient?.key, u, 1);
      this.look.hemi.intensity = this.baseHemi * kvNum(this.cfg.ambient?.hemi, u, 1);
      this.renderer.toneMappingExposure = this.baseExposure * kvNum(this.cfg.exposure, u, 1);
    }
    for (const s of this.active) {
      const c = s.cfg, L = s.light;
      posAt(c.pos ?? [0, 3, 0], c.posTo, u, ctx, L.position);
      if (L.target) { posAt(c.target ?? 'M', c.targetTo, u, ctx, L.target.position); L.target.updateMatrixWorld(); }
      if (s.type === 'dir' && c.pos) { /* dir position only sets the direction */ }
      if (s.type === 'spot') L.angle = (kvNum(c.angle, u, 40) * Math.PI) / 180;
      let i = kvNum(c.intensity, u, 1);
      if (c.flicker) i *= Math.max(0, 1 + c.flicker * flickerNoise(t, s.seed));
      L.intensity = i;
    }
  }

  restore() { /* look.set() re-applies the preset values on the next shot change */ }
}
