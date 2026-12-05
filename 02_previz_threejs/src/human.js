// HumanFigure: the rigged MakeHuman GLB characters (public/characters/{M,F,P,W}.glb) behind the same interface as StickFigure.
// The capsule joint model (10 joints, layered poses, procedural walk) is retargeted onto the game_engine rig:
//   every bone keeps a "hang" orientation (rest pose with the A-pose arms straightened to hang along -Y) and each pose joint is
//   a rotation in the parent's model-aligned frame, exactly like the capsule hierarchy: world = F_parent * R * hang.
// Faces +Z at yaw 0, left side is +X, root.position = feet (lie poses: hips).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const BASE = import.meta.env.BASE_URL || '/';
const CACHE = {};

/** Load the GLBs a set of model names needs (clones are made per figure); cached by model name. */
export async function preloadHumans(models = ['M', 'F', 'P', 'W']) {
  const loader = new GLTFLoader();
  await Promise.all([...new Set(models)].map(async (k) => { CACHE[k] ??= await loader.loadAsync(`${BASE}characters/${k}.glb`); }));
}

const SKIN = { M: 0x7a5844, F: 0x835c48, P: 0x7f5a46, W: 0x865f4a, D: 0x8a6350, S: 0x8a6350 };
const SKIN_TINT = new THREE.Color(0.9, 0.8, 0.77); // multiplies the skin texture: takes the orange out toward a neutral brown
const DOWN = new THREE.Vector3(0, -1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const Y = new THREE.Vector3(0, 1, 0);
const QI = new THREE.Quaternion();
const eul = (a, k = 1) => new THREE.Quaternion().setFromEuler(new THREE.Euler(a[0] * k, a[1] * k, a[2] * k, 'XYZ'));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ARKit weights per named expression (keys that a mesh lacks are skipped)
export const FACES = {
  neutral: {},
  smile: { mouthSmileLeft: 0.8, mouthSmileRight: 0.8, browInnerUp: 0.1 },
  polite: { mouthSmileLeft: 0.35, mouthSmileRight: 0.35 },
  'polite-smile': { mouthSmileLeft: 0.62, mouthSmileRight: 0.62, browInnerUp: 0.18, eyeBlinkLeft: 0.1, eyeBlinkRight: 0.1 }, // composed social smile, a beat too long (02B1)
  warm: { mouthSmileLeft: 0.6, mouthSmileRight: 0.6, browInnerUp: 0.05 },         // his wife: an easy, fond smile
  giggle: { mouthSmileLeft: 0.95, mouthSmileRight: 0.95, jawOpen: 0.22, eyeBlinkLeft: 0.2, eyeBlinkRight: 0.2 },
  tender: { mouthSmileLeft: 0.4, mouthSmileRight: 0.4, eyeBlinkLeft: 0.85, eyeBlinkRight: 0.85 }, // eyes lowered, kissing / asleep
  hum: { jawOpen: 0.07, mouthSmileLeft: 0.12, mouthSmileRight: 0.12, browInnerUp: 0.25 },                            // humming, eyes open, wistful
  'hum-soft': { jawOpen: 0.06, mouthSmileLeft: 0.18, mouthSmileRight: 0.18, browInnerUp: 0.15, eyeBlinkLeft: 0.55, eyeBlinkRight: 0.55 }, // the same, lids heavy
  asleep: { mouthSmileLeft: 0.12, mouthSmileRight: 0.12, eyeBlinkLeft: 1, eyeBlinkRight: 1 },
  laugh: { mouthSmileLeft: 1, mouthSmileRight: 1, jawOpen: 0.4, eyeBlinkLeft: 0.35, eyeBlinkRight: 0.35 },
  sad: { mouthFrownLeft: 0.75, mouthFrownRight: 0.75, browInnerUp: 0.7, eyeBlinkLeft: 0.12, eyeBlinkRight: 0.12 },
  'eyes-closed': { eyeBlinkLeft: 1, eyeBlinkRight: 1 },
  tearful: { mouthFrownLeft: 0.55, mouthFrownRight: 0.55, browInnerUp: 1, eyeBlinkLeft: 0.4, eyeBlinkRight: 0.4 },
  // the strongest weeping the 10 ARKit morphs allow: brows pulled up and together, eyes squeezed, mouth dragged down and slightly open
  crying: { mouthFrownLeft: 1, mouthFrownRight: 1, browInnerUp: 1, browDownLeft: 0.28, browDownRight: 0.28, eyeBlinkLeft: 0.62, eyeBlinkRight: 0.62, jawOpen: 0.14 },
  sobbing: { mouthFrownLeft: 1, mouthFrownRight: 1, browInnerUp: 1, browDownLeft: 0.4, browDownRight: 0.4, eyeBlinkLeft: 0.85, eyeBlinkRight: 0.85, jawOpen: 0.3 },
  worried: { mouthFrownLeft: 0.3, mouthFrownRight: 0.3, browInnerUp: 0.9 },
  stern: { browDownLeft: 0.6, browDownRight: 0.6, mouthFrownLeft: 0.2, mouthFrownRight: 0.2 },
};
const FACE_KEYS = ['browDownLeft', 'browDownRight', 'browInnerUp', 'eyeBlinkLeft', 'eyeBlinkRight', 'jawOpen', 'mouthFrownLeft', 'mouthFrownRight', 'mouthSmileLeft', 'mouthSmileRight'];

const GUITAR = { pos: [0.15, 0.16, 0.17], rot: [0.08, 0, -0.8], scale: 0.95 }; // strap position in the chest frame (spine_02)
const SPINE = [['spine_01', 0.3], ['spine_02', 0.35], ['spine_03', 0.35]];
const FINGERS = ['index', 'middle', 'ring', 'pinky'];
const HAND_GRIP = { pencil: { p: [-0.022, -0.125, 0.08], d: [0.1, -0.75, 0.65] } }; // hand-node frame, see attach()
const CURL = [1.15, 1.35, 0.9]; // per phalanx at curl = 1 (radians)

export class HumanFigure {
  /** who = M|F|P|W (skin, faceless, logic); model = GLB name (outfit), default who. */
  constructor(who, opts = {}, model = who) {
    const src = CACHE[model];
    if (!src) throw new Error(`HumanFigure ${model}: call preloadHumans() first`);
    this.who = who; this.modelName = model;
    this.handScale = 1;
    this.faceless = !!opts.faceless;
    this.root = new THREE.Group(); this.root.name = `fig-${model}`;
    this.pivot = new THREE.Group(); this.root.add(this.pivot);
    this.model = SkeletonUtils.clone(src.scene);
    this.pivot.add(this.model);

    this.morphMeshes = [];
    this.model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      o.frustumCulled = false;
      let m = o.material;
      if (/long01/.test(o.name) && /_hair$/.test(m?.name ?? '')) { m = o.material = m.clone(); this._hairMesh = o; this._hairMat(m); } // per-figure copy: its own sway uniforms
      if (m?.name?.endsWith('_skin')) { m.color.copy(SKIN_TINT); m.roughness = 0.75; m.emissiveMap = m.map; m.emissive.set(0xffffff); m.emissiveIntensity = 0.06; } // keeps faces readable in dark shots
      if (m?.name?.endsWith('_eyes') || /eye/i.test(o.name) && !/lash|brow/i.test(o.name)) { // tame the glint: no emissive, damped env/spec, rougher, slightly dimmer whites
        for (const mm of [].concat(m)) {
          if (!mm || /lash|brow/i.test(mm.name || '')) continue;
          if ('emissiveIntensity' in mm) { mm.emissiveIntensity = 0; mm.emissiveMap = null; }
          if ('envMapIntensity' in mm) mm.envMapIntensity = 0.12;
          if ('roughness' in mm) mm.roughness = Math.max(mm.roughness ?? 0, 0.55);
          if ('metalness' in mm) mm.metalness = 0;
          if ('specularIntensity' in mm) mm.specularIntensity = 0.15;
          if (mm.specularColor) mm.specularColor.setScalar(0.25);
          if ('clearcoat' in mm) mm.clearcoat = 0;
          if (mm.color) mm.color.multiplyScalar(0.8);
          if (!mm.userData.vignette) { // darker, greyer sclera toward the rim of each eyeball: kills the white specks at the lid corners, keeps the iris and centre bright (eye atlas: two balls, centres below in uv)
            mm.userData.vignette = true;
            mm.onBeforeCompile = (sh) => {
              sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'float eyeEdge = 0.0;\nvoid main() {').replace('#include <opaque_fragment>', `
                { float lo = dot(outgoingLight, vec3(0.3, 0.59, 0.11)); outgoingLight = mix(outgoingLight, vec3(lo) * vec3(1.0, 0.8, 0.7), 0.8 * eyeEdge) * mix(1.0, 0.2, eyeEdge); }
                #include <opaque_fragment>`).replace('#include <map_fragment>', `#include <map_fragment>
                { float d = min(distance(vMapUv, vec2(0.703, 0.297)), distance(vMapUv, vec2(0.289, 0.707)));
                  float vg = smoothstep(0.105, 0.165, d); eyeEdge = vg;
                  float lu = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
                  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lu) * vec3(1.0, 0.82, 0.74), 0.7 * vg) * mix(1.0, 0.3, vg); }`);
            };
            mm.customProgramCacheKey = () => 'eye-vignette';
          }
          mm.needsUpdate = true;
        }
      }
      if (/_(brows|lashes)$/.test(m?.name ?? '')) { // thin cut-out cards: any PBR specular/env reflection on them reads as white glints, so use a matte (Lambert) material with the same alpha texture, darkened
        const lm = new THREE.MeshLambertMaterial({ map: m.map, alphaTest: m.alphaTest || 0.5, side: THREE.DoubleSide, color: new THREE.Color(/_brows$/.test(m.name) ? 0.42 : 0.55) });
        lm.name = m.name; o.material = lm; m.dispose?.();
      } else if (/_hair$/.test(m?.name ?? '')) { m.roughness = 0.9; if ('specularIntensity' in m) m.specularIntensity = 0.25; if ('envMapIntensity' in m) m.envMapIntensity = 0.3; } // no white glints on the hairline
      if (m?.name?.endsWith('_shirt')) m.color.multiplyScalar(0.5); // a cream shirt clips to white under the warm lamps (see setTone)
      if (m?.color && !m.name?.endsWith('_eyes') && !(this.cloth ??= new Map()).has(m)) this.cloth.set(m, { c: m.color.clone(), e: m.emissiveIntensity });
      if (o.morphTargetDictionary) this.morphMeshes.push(o);
    });
    this.root.updateMatrixWorld(true);

    // bones in parent-first order with their rest data
    this.bones = {}; this.list = [];
    this.model.traverse((o) => { if (o.isBone) { o.userData.__i = this.list.length; this.list.push(o); this.bones[o.name] = o; } });
    const wq = (b) => b.getWorldQuaternion(new THREE.Quaternion());
    const wp = (b) => b.getWorldPosition(new THREE.Vector3());
    const B = this.bones;
    this.rest = {};
    for (const b of this.list) this.rest[b.name] = { w: wq(b), pos: wp(b), lp: b.position.clone() };
    // hang orientation: arms straightened to point down, fingers follow their hand
    const corr = {};
    for (const s of ['l', 'r']) {
      const seg = (a, c) => this.rest[c].pos.clone().sub(this.rest[a].pos).normalize();
      corr[`upperarm_${s}`] = new THREE.Quaternion().setFromUnitVectors(seg(`upperarm_${s}`, `lowerarm_${s}`), DOWN);
      corr[`lowerarm_${s}`] = new THREE.Quaternion().setFromUnitVectors(seg(`lowerarm_${s}`, `hand_${s}`), DOWN);
      corr[`hand_${s}`] = new THREE.Quaternion().setFromUnitVectors(seg(`hand_${s}`, `middle_01_${s}`), DOWN);
      for (const f of ['thumb', ...FINGERS]) for (const i of [1, 2, 3]) corr[`${f}_0${i}_${s}`] = corr[`hand_${s}`];
    }
    for (const b of this.list) { b.userData.hang = (corr[b.name] ?? QI).clone().multiply(this.rest[b.name].w); }
    // standing rest: sole height and pelvis height in model space
    this.restFootY = this.rest.foot_l.pos.y;
    this.pelvisRest = this.rest.pelvis.pos.clone();
    this.height = new THREE.Box3().setFromObject(this.model).max.y;

    // attach points in the capsule's hand frame: Y toward the wrist, -Y along the fingers, Z = palm normal (arms hanging)
    for (const s of ['l', 'r']) {
      const n = new THREE.Object3D(); n.name = `hand-${s}`;
      n.quaternion.copy(B[`hand_${s}`].userData.hang).invert().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (s === 'l' ? -1 : 1) * Math.PI / 2));
      B[`hand_${s}`].add(n);
      this[s === 'l' ? 'handL' : 'handR'] = n;
    }
    // chest frame (model axes aligned) for the guitar
    this.chest = new THREE.Object3D();
    this.chest.quaternion.copy(B.spine_02.userData.hang).invert();
    B.spine_02.add(this.chest);
    // faceless mask: a blank skin-tone oval over the face (P only; off unless asked)
    this.mask = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: SKIN[who] ?? 0x8c5e42, roughness: 0.8, emissive: SKIN[who] ?? 0x8c5e42, emissiveIntensity: 0.15 }));
    this.mask.scale.set(0.082, 0.108, 0.078);
    this.mask.position.set(0, 0.07, 0.05);
    this.mask.quaternion.copy(B.head.userData.hang).invert();
    this.mask.castShadow = true;
    B.head.add(this.mask);
    this.mask.visible = this.faceless;
    // her gold stud earrings (F only), on both ears, in the head bone's model-aligned frame
    if (who === 'F') {
      const gold = new THREE.MeshStandardMaterial({ color: 0xd9a63a, metalness: 0.9, roughness: 0.3, emissive: 0x6a4a10, emissiveIntensity: 0.5 });
      this.studs = [];
      for (const sx of [-1, 1]) {
        const st = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), gold);
        st.position.set(sx * 0.082, 0.0, -0.005); st.quaternion.copy(B.head.userData.hang).invert(); // ear lobe: tune with ?studdbg
        B.head.add(st); this.studs.push(st);
      }
    }

    // head extents relative to the head bone in its own (model-aligned) frame, from the bind-pose skin + hair vertices
    this.headExt = this._measureHead();
    if (this.hairU) this.hairU.neckY.value = this.rest.neck_01.pos.y - this.root.position.y; // model space (the clone sits at the origin until placed)

    this.face = { a: 'neutral', b: 'neutral', w: 0 };
    this.blinkPhase = (who.charCodeAt(0) * 0.731) % 4;
    this.look = null;
    this.holdGuitar = false;
    this.ik = null; this.fingerAdj = null;
    this.pose = null;
    this._last = null;
  }

  /** Hair secondary motion: a vertex bend on the long hair below the neck, driven by uniforms set per frame from shot time (deterministic). */
  _hairMat(m) {
    this.hairU = { sway: { value: new THREE.Vector3() }, breeze: { value: new THREE.Vector3() }, t: { value: 0 }, neckY: { value: 1.45 }, span: { value: 0.45 } };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.hairU);
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'uniform vec3 sway; uniform vec3 breeze; uniform float t; uniform float neckY; uniform float span;\nvoid main() {')
        .replace('#include <skinning_vertex>', `#include <skinning_vertex>
          { float k = clamp((neckY - position.y) / span, 0.0, 1.0); k = k * k * (3.0 - 2.0 * k) * k;       // 0 at the neck, 1 at the tips, weighted to the tips
            float ph = t * 1.7 + position.y * 5.0 + position.x * 3.0;
            vec3 o = sway + breeze * vec3(sin(ph), 0.3 * sin(ph * 0.7 + 1.0), 0.6 * sin(ph * 0.83 + 2.0));
            transformed += o * k; }`);
    };
    m.customProgramCacheKey = () => 'hair-sway';
  }

  /** Scale skin, hair and cloth albedo (the cream shirt and faces clip under close warm lamps): 1 = default, 0.5 = darker. */
  setTone(k) { for (const [m, b] of this.cloth ?? []) { m.color.copy(b.c).multiplyScalar(k); m.emissiveIntensity = b.e * k; } }

  /** Crop to one forearm and hand ('L' | 'R' | null): every material is clipped behind the wrist and the other arm collapses. Used for hand close-ups. */
  setHandOnly(spec) { // 'L' | 'R' | null, or 'R:0.34' = also keep that many metres of forearm behind the wrist (default 0.09)
    if (spec === this.handOnlySpec) return;
    this.handOnlySpec = spec;
    const side = spec ? String(spec)[0] : null;
    this.handBack = spec && String(spec).includes(':') ? parseFloat(String(spec).split(':')[1]) : 0.09;
    this.handOnly = side;
    this.clip ??= Array.from({ length: 6 }, () => new THREE.Plane());
    this.model.traverse((o) => {
      if (!o.isMesh) return;
      o.material.clippingPlanes = side ? this.clip : null;
      o.material.needsUpdate = true;
    });
    const hide = side === 'L' ? 'r' : side === 'R' ? 'l' : null;
    for (const s of ['l', 'r']) this.bones[`upperarm_${s}`].scale.setScalar(s === hide ? 1e-4 : 1);
  }

  setFaceless(v) { this.faceless = !!v; this.mask.visible = this.faceless; }

  /** Expression: blend of two named faces (w = 0..1) plus the automatic blink at song time t. */
  setFace(a, b, w, t) { this.face = { a: a || 'neutral', b: b || a || 'neutral', w: w || 0, t: t ?? 0 }; this._morph(); }

  _morph() {
    const f = this.face, A = FACES[f.a] ?? FACES.neutral, Bf = FACES[f.b] ?? FACES.neutral;
    const wts = {};
    for (const k of FACE_KEYS) wts[k] = (A[k] ?? 0) * (1 - f.w) + (Bf[k] ?? 0) * f.w;
    // blink: every ~4 s (per-figure phase), 0.18 s long, from song time
    const p = (((f.t ?? 0) + this.blinkPhase) % 4.1 + 4.1) % 4.1;
    const bl = p < 0.18 ? Math.sin((p / 0.18) * Math.PI) : 0;
    wts.eyeBlinkLeft = Math.max(wts.eyeBlinkLeft, bl);
    wts.eyeBlinkRight = Math.max(wts.eyeBlinkRight, bl);
    for (const m of this.morphMeshes) {
      const d = m.morphTargetDictionary;
      for (const k of FACE_KEYS) if (k in d) m.morphTargetInfluences[d[k]] = wts[k];
    }
  }

  _measureHead() {
    const H = this.rest.head.pos, v = new THREE.Vector3();
    let skinTop = -1e9, hairTop = -1e9, hw = 0;
    this.model.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes?.position) return;
      const mn = o.material?.name ?? '', hair = mn.endsWith('_hair');
      if (!mn.endsWith('_skin') && !hair) return;
      const pos = o.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        if (v.y < H.y - 0.02) continue;
        if (hair) hairTop = Math.max(hairTop, v.y); else { skinTop = Math.max(skinTop, v.y); hw = Math.max(hw, Math.abs(v.x - H.x)); }
      }
    });
    const top = Math.max(skinTop, hairTop);
    if (new URLSearchParams(location.search).has('headdbg')) console.warn('head', this.who, 'bone', H.y.toFixed(3), 'skinTop', (skinTop - H.y).toFixed(3), 'hairTop', (hairTop - H.y).toFixed(3), 'hw', hw.toFixed(3));
    return { top: top - H.y, chin: skinTop - 0.225 - H.y, hw: Math.min(hw, 0.1) };
  }

  /** Head box in world space (after the last apply): crown, chin and the ear line, for framing and the crop check. */
  headBox() {
    const b = this.bones.head, F = this._F?.get(b);
    if (!F) return null;
    const q = new THREE.Quaternion().multiplyQuaternions(this.root.quaternion, this.pivot.quaternion).multiply(F);
    const o = b.getWorldPosition(new THREE.Vector3()), k = this.root.scale.y, e = this.headExt;
    const at = (x, y, z) => new THREE.Vector3(x, y, z).multiplyScalar(k).applyQuaternion(q).add(o);
    return [at(0, e.top, 0), at(0, e.chin, 0.05), at(e.hw, 0, 0), at(-e.hw, 0, 0)];
  }

  /** World point of the eyes (after the last apply). */
  eyePoint(out = new THREE.Vector3()) {
    this.root.updateMatrixWorld(true);
    return this.bones.head.getWorldPosition(out).add(new THREE.Vector3(0, 0.07 * this.root.scale.y, 0));
  }

  /** Turn head/neck toward a world point (null = off). w = 0..1 blend with the pose's own neck angles. */
  setLook(point, w = 1) {
    this.look = point ? { point: point.clone(), w } : null;
    if (this._last) this.apply(...this._last);
  }

  /** Mount a prop at an attach point; returns true when handled here. */
  attach(part, m, type, scale = 1) {
    if (type === 'guitar') {
      // strapped on: body against the torso (back to the belly, face forward), neck up and to the player's left
      this.chest.add(m);
      m.position.set(...GUITAR.pos); m.rotation.set(...GUITAR.rot); m.scale.setScalar(scale * GUITAR.scale);
      return true;
    }
    if (type === 'ring') { // gold band on the ring finger's proximal phalanx (child of the finger bone, axis along the finger)
      const sd = part === 'handL' ? 'l' : 'r', b1 = this.bones[`ring_01_${sd}`], b2 = this.bones[`ring_02_${sd}`];
      if (!b1 || !b2) return false;
      if (m.parent !== b1) b1.add(m);
      const d = b2.position.clone(); m.position.copy(d).multiplyScalar(0.3); m.quaternion.setFromUnitVectors(Z, d.normalize()); m.scale.setScalar(scale);
      return true;
    }
    const host = this[part];
    if (!host) return false;
    if (m.parent !== host) host.add(m);
    // grip frames in the hand node (x radial(-)/ulnar(+) for the right hand, mirrored for the left; y toward the wrist; z palm normal): props sit between thumb and fingers
    const sx = part === 'handL' ? -1 : 1;
    const place = (pos, dir, up) => { // origin at pos, local -Y along dir (tip / handle axis), local +Z toward up
      const d = new THREE.Vector3(dir[0] * sx, dir[1], dir[2]).normalize(), y = d.clone().negate();
      const z = new THREE.Vector3(up[0] * sx, up[1], up[2]); z.addScaledVector(y, -z.dot(y)).normalize();
      const x = new THREE.Vector3().crossVectors(y, z);
      m.position.set(pos[0] * sx, pos[1], pos[2]); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); m.scale.setScalar(scale);
    };
    if (type === 'handset') { m.position.set(0, -0.07, 0.03); m.rotation.set(0, 0, Math.PI / 2 * sx); m.scale.setScalar(scale); return true; } // handle across the palm under the curled fingers, cups toward the palm normal
    if (type === 'pencil') { place(HAND_GRIP.pencil.p, HAND_GRIP.pencil.d, [0, 0, 1]); return true; } // pinched between thumb pad and index pad, tip beyond the fingers
    if (type === 'spoon') { place([-0.02, -0.1, 0.06], [0.0, -0.6, 0.8], [0, 0, 1]); return true; }
    m.position.set(0, -0.08, 0.04); m.rotation.set(0.2, 0, 0); m.scale.setScalar(scale);
    return true;
  }

  /** Apply a blended pose plus optional walk phase (radians, 0 = not walking). Same signature as StickFigure. */
  apply(pose, walkPhase = null, walkAmt = 0) {
    this._last = [pose, walkPhase, walkAmt];
    this.pose = pose;
    const J = {};
    for (const k of Object.keys(pose)) if (Array.isArray(pose[k])) J[k] = pose[k].slice();
    if (walkPhase != null && walkAmt > 0) {
      const s = Math.sin(walkPhase), a = walkAmt;
      J.hipL[0] += -0.42 * s * a; J.hipR[0] += 0.42 * s * a;
      J.kneeL[0] += 0.55 * Math.max(0, s) * a; J.kneeR[0] += 0.55 * Math.max(0, -s) * a;
      J.shoulderL[0] += 0.3 * s * a; J.shoulderR[0] += -0.3 * s * a;
      J.elbowL[0] += -0.12 * a; J.elbowR[0] += -0.12 * a;      // arms swing with a soft elbow
      J.spine[1] += 0.06 * s * a;                             // slight counter-twist of the shoulders
    }
    // pass 1 without the look-at, then aim the head from the real head position
    let lookYP = null;
    if (this.look) {
      this._solve(J, pose, walkPhase, walkAmt, null);
      lookYP = this._aim(J);
    }
    this._solve(J, pose, walkPhase, walkAmt, lookYP);
    this._sway(J, walkPhase, walkAmt, lookYP);
  }

  /** 1 when the visible set is flagged outdoor (set builders put group.userData.outdoor = true), else 0: no breeze indoors. */
  _outdoor() {
    const sc = this.root.parent; if (!sc) return 1;
    for (const o of sc.children) if (o.visible && o.name?.startsWith('set-')) return o.userData.outdoor ? 1 : 0;
    return 1;
  }

  /** Hair sway targets (model-space metres at the tips): head turn / tilt lag, walk bob, plus a tiny breeze, all from shot time and pose only. */
  _sway(J, walkPhase, walkAmt, lookYP) {
    const U = this.hairU;
    if (!U) return;
    const t = this.face.t ?? 0, nk = J.neck;
    const yaw = lookYP ? lookYP.yaw * lookYP.w : nk[1], pitch = lookYP ? lookYP.pitch * lookYP.w : nk[0];
    const lying = Math.abs(this.pose._body?.[0] ?? 0) > 0.7;
    let x = -yaw * 0.03 + nk[2] * 0.03, z = -Math.max(0, pitch) * 0.025;   // hair trails a turn, swings back out of the way of the chest
    if (walkPhase != null && walkAmt > 0) { const s = Math.sin(walkPhase * 0.5); x += 0.012 * s * walkAmt; z += -0.012 * walkAmt - 0.014 * Math.abs(Math.cos(walkPhase)) * walkAmt; }
    const amp = lying ? 0.4 : 1;
    U.sway.value.set(clamp(x, -0.05, 0.05) * amp, 0.004 * Math.sin(t * 1.1) * 0, clamp(z, -0.05, 0.01) * amp);
    U.breeze.value.set(0.006, 0.003, 0.004).multiplyScalar(amp * this._outdoor());   // breeze only where the visible set is outdoors
    U.t.value = t;
  }

  _aim(J) {
    // direction from the eyes to the target in the figure's own frame (yaw only: the root turns, the pivot may lie down)
    const eye = this.eyePoint(new THREE.Vector3());
    const d = this.look.point.clone().sub(eye);
    const inv = new THREE.Quaternion().copy(this.root.quaternion).invert();
    d.applyQuaternion(inv).applyQuaternion(new THREE.Quaternion().copy(this.pivot.quaternion).invert());
    const h = Math.hypot(d.x, d.z);
    const yaw = Math.atan2(d.x, d.z) - J.spine[1];
    const pitch = Math.atan2(-d.y, Math.max(h, 1e-3));
    const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
    return { yaw: clamp(wrap(yaw), -1.25, 1.25), pitch: clamp(pitch, -0.55, 0.55), w: this.look.w };
  }

  _solve(J, pose, walkPhase, walkAmt, lookYP) {
    const R = {};                                   // own rotation per bone name
    const set = (n, q) => { R[n] = q; };
    for (const [n, k] of SPINE) set(n, eul(J.spine, k));
    let nk = J.neck.slice();
    if (lookYP) { const w = lookYP.w; nk = [nk[0] + (lookYP.pitch - nk[0]) * w, nk[1] + (lookYP.yaw - nk[1]) * w, nk[2]]; }
    set('neck_01', eul(nk, 0.4)); set('head', eul(nk, 0.6));
    for (const [s, S] of [['l', 'L'], ['r', 'R']]) {
      const eb = J[`elbow${S}`], wr = J[`wrist${S}`];
      // forearm roll (y) is shared between lowerarm and hand so the skin twists over the whole forearm instead of pinching at the wrist
      const roll = eb[1] + wr[1];
      set(`upperarm_${s}`, eul(J[`shoulder${S}`])); set(`lowerarm_${s}`, eul([eb[0], roll * 0.5, eb[2]]));
      set(`hand_${s}`, eul([wr[0], roll * 0.5, wr[2]]));
      set(`thigh_${s}`, eul(J[`hip${S}`])); set(`calf_${s}`, eul(J[`knee${S}`]));
      const c0 = J[`curl${S}`][0], sg = s === 'l' ? -1 : 1, fa = this.fingerAdj?.[s]; // left fingers curl toward -X, right toward +X; fingerAdj = per-finger curl offsets (index..pinky, thumb) for piano / dial
      const c = clamp(c0, -0.4, 1.2);
      if (fa && !Array.isArray(fa)) {
        // absolute grip: fa.c = [index, middle, ring, pinky] curl (0 open .. 1.3), fa.sp = optional per-finger spread, fa.th = [flex, oppose, twist] for the thumb (oppose swings the thumb across the palm)
        const w = fa.w ?? 1; // 0 = relaxed FK hand, 1 = grip
        FINGERS.forEach((f, fi) => {
          const cf = c0 + (clamp(fa.c[fi], -0.4, 1.4) - c0) * w, sp = (fa.sp?.[fi] ?? 0) * w;
          [1, 2, 3].forEach((i) => { const q = new THREE.Quaternion().setFromAxisAngle(Z, sg * cf * (fa.k?.[i - 1] ?? CURL[i - 1]) * (1 - fi * 0.04)); if (i === 1 && sp) q.premultiply(new THREE.Quaternion().setFromAxisAngle(Y, sg * sp)); set(`${f}_0${i}_${s}`, q); });
        });
        const [tf, to, tw] = fa.th ?? [0, 0, 0];
        const tfl = c + (tf - c) * w, top = to * w, ttw = (tw ?? 0) * w;
        [1, 2, 3].forEach((i) => {
          const q = new THREE.Quaternion().setFromAxisAngle(Y, sg * (i === 1 ? top : top * 0.25) + (i === 1 ? sg * ttw : 0));
          q.multiply(new THREE.Quaternion().setFromAxisAngle(Z, sg * tfl * [0.55, 0.8, 0.7][i - 1]));
          set(`thumb_0${i}_${s}`, q);
        });
        continue;
      }
      FINGERS.forEach((f, fi) => { const cf = clamp(c0 + (fa?.[fi] ?? 0), -0.4, 1.3); [1, 2, 3].forEach((i) => set(`${f}_0${i}_${s}`, new THREE.Quaternion().setFromAxisAngle(Z, sg * cf * CURL[i - 1] * (1 - fi * 0.04)))); });
      const ct = clamp(c + (fa?.[4] ?? 0), -0.4, 1.3);
      const tq = (i) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0.45, 0, 1).normalize(), sg * ct * [0.5, 0.7, 0.6][i - 1] * 0.8);
      [1, 2, 3].forEach((i) => set(`thumb_0${i}_${s}`, tq(i)));
    }

    // guitar: both hands reach the instrument (two-bone IK)
    let ik = null;
    if (this.holdGuitar) ik = this._guitarTargets(J.liftL?.[0] ?? 0);
    else if (this.ik && !this._noIK) {
      // world-space hand targets (piano keys, phone, a child...): a first pass without IK settles the pivot, then the targets go into model space
      this._noIK = true; this._solve(J, pose, walkPhase, walkAmt, lookYP); this._noIK = false;
      ik = this._worldTargets();
    }

    const W = new Map(), F = new Map(), P = new Map();
    const tmp = new THREE.Quaternion(), v = new THREE.Vector3();
    for (const b of this.list) {
      const par = b.parent?.isBone ? b.parent : null;
      const Wp = par ? W.get(par) : QI;
      const pp = par ? P.get(par) : new THREE.Vector3();
      const pos = par ? v.copy(this.rest[b.name].lp).applyQuaternion(Wp).add(pp).clone() : this.rest[b.name].pos.clone();
      P.set(b, pos);
      let own = R[b.name];
      if (ik && ik[b.name]) { this._fkOwn = R; own = this._ikRot(b, ik, F, P, pos, par); }
      let Fb = (par ? F.get(par) : QI).clone();
      if (own) Fb.multiply(own);
      if (b.name === 'foot_l' || b.name === 'foot_r') Fb = new THREE.Quaternion(); // feet stay flat on the ground
      F.set(b, Fb);
      const desired = Fb.clone().multiply(b.userData.hang);
      W.set(b, desired);
      b.quaternion.copy(tmp.copy(Wp).invert().multiply(desired));
    }
    this._P = P; this._W = W; this._F = F;
    for (const o of this.skirts ??= (() => { const a = []; this.model.traverse((m) => { if (m.isMesh && /_skirt$/.test(m.material?.name ?? '')) a.push(m); }); return a; })()) o.visible = !(pose._hide > 0.5); // lying under a sheet: the stiff skirt would poke through it

    // placement: ground the feet, seat the pelvis, lay the body down
    const ground = -(Math.min(P.get(this.bones.foot_l).y, P.get(this.bones.foot_r).y) - this.restFootY);
    const seatW = pose._seatW ?? 0;
    let pelvisY = this.pelvisRest.y + ground;
    if (seatW > 0 && pose._seatVal != null) pelvisY = pelvisY * (1 - seatW) + (pose._seatVal * (this.height / 1.75) + 0.075) * seatW;
    const pelvis = P.get(this.bones.pelvis);
    if (pose._body) {
      const e = new THREE.Euler(pose._body[0], pose._body[1], pose._body[2], 'XYZ');
      this.pivot.quaternion.setFromEuler(e);
      const bw = clamp(Math.abs(pose._body[0]) / 1.4, 0, 1);
      const target = new THREE.Vector3(0, pelvisY * (1 - bw), 0);
      this.pivot.position.copy(target).sub(pelvis.clone().applyQuaternion(this.pivot.quaternion));
    } else {
      this.pivot.quaternion.identity();
      this.pivot.position.set(0, pelvisY - pelvis.y, 0);
    }
    if (walkPhase != null && walkAmt > 0) this.pivot.position.y += Math.abs(Math.cos(walkPhase)) * 0.012 * walkAmt;
    this.root.updateMatrixWorld(true);
    if (this.handOnly) {
      const sd = this.handOnly === 'L' ? 'l' : 'r';
      const el = this.bones[`lowerarm_${sd}`].getWorldPosition(new THREE.Vector3()), wr = this.bones[`hand_${sd}`].getWorldPosition(new THREE.Vector3());
      const dir = wr.clone().sub(el).normalize();
      // keep only a box around the forearm and hand: wrist - 0.09 .. wrist + 0.3 along the arm, +-0.11 across
      const u = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize();
      const v = new THREE.Vector3().crossVectors(dir, u).normalize();
      const mid = wr.clone().addScaledVector(dir, 0.07), hw = 0.11;
      const k = (i, n, p) => this.clip[i].setFromNormalAndCoplanarPoint(n, p);
      k(0, dir, wr.clone().addScaledVector(dir, -(this.handBack ?? 0.09))); k(1, dir.clone().negate(), wr.clone().addScaledVector(dir, 0.3));
      k(2, u, mid.clone().addScaledVector(u, -hw)); k(3, u.clone().negate(), mid.clone().addScaledVector(u, hw));
      k(4, v, mid.clone().addScaledVector(v, -hw)); k(5, v.clone().negate(), mid.clone().addScaledVector(v, hw));
    }
  }

  /** World-space hand targets for the next apply(): { L: { p: Vector3, pole?: [x,y,z] (figure-local), fing?, roll?, w? }, R: ... } or null. */
  setIK(spec) { this.ik = spec; if (this._last) this.apply(...this._last); }
  /** Per-finger curl offsets { l: [index, middle, ring, pinky, thumb], r: [...] } or null (the pianist's moving fingers). */
  setFingers(f) { this.fingerAdj = f; }
  /** World position of a bone (after the last apply). */
  bonePoint(name, out = new THREE.Vector3()) { this.root.updateMatrixWorld(true); return this.bones[name].getWorldPosition(out); }

  _worldTargets() {
    const inv = new THREE.Matrix4().copy(this.pivot.matrixWorld).invert();
    const rq = new THREE.Quaternion().copy(this.root.quaternion).invert();
    const out = {};
    for (const [S, s] of [['L', 'l'], ['R', 'r']]) {
      const t = this.ik[S]; if (!t || !t.p) continue;
      const pole = new THREE.Vector3(...(t.pole ?? (S === 'L' ? [0.7, -1, -0.5] : [-0.7, -1, -0.5])));
      out[`upperarm_${s}`] = { m: t.p.clone().applyMatrix4(inv), pole, fing: t.fing, off: t.off, roll: t.roll ?? 0, w: t.w ?? 1 };
      out[`lowerarm_${s}`] = {};
    }
    void rq;
    return out;
  }

  // ── guitar IK ─────────────────────────────────────────────────────────────
  _guitarTargets(lift = 0) {
    // guitar-space points: left hand on the neck, right hand over the strings near the sound hole
    const gm = new THREE.Matrix4().compose(new THREE.Vector3(...GUITAR.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...GUITAR.rot)), new THREE.Vector3().setScalar(GUITAR.scale * (+this.holdGuitar || 1)));
    const pt = (x, y, z) => new THREE.Vector3(x, y, z);
    return {
      upperarm_l: { g: pt(0, 0.02, 0.05 + lift), gm, pole: new THREE.Vector3(0.7, -1, -0.5) },
      lowerarm_l: {},
      upperarm_r: { g: pt(0.0, -0.41, 0.10), gm, pole: new THREE.Vector3(-0.7, -1, -0.5) },
      lowerarm_r: {},
    };
  }

  _ikRot(b, ik, F, P, pos, par) {
    const s = b.name.endsWith('_l') ? 'l' : 'r';
    const Fp = F.get(par);
    if (b.name.startsWith('upperarm')) {
      const lu = this.rest[`lowerarm_${s}`].lp.length() * 1, ll = this.rest[`hand_${s}`].lp.length();
      const S = pos, spec = ik[b.name];
      const sp = this.bones.spine_02;
      const T = spec.m ? spec.m.clone() : spec.g.clone().applyMatrix4(spec.gm).applyQuaternion(F.get(sp)).add(P.get(sp));
      const d = T.clone().sub(S);
      // the target is where the FINGERS should land: solve for the wrist, then back it off along the forearm by the finger length (2 passes)
      const fing = spec.fing ?? (0.085 * this.root.scale.y);
      let E, Tc, dn, dist, tgt = T.clone();
      const passes = spec.off ? 12 : 4; // an offset target (pencil tip) swings the wrist with the forearm direction: damped fixed-point iteration
      for (let pass = 0; pass < passes; pass++) {
        const dd = tgt.clone().sub(S);
        dist = clamp(dd.length(), Math.abs(lu - ll) + 1e-3, lu + ll - 1e-3);
        dn = dd.normalize();
        const pn = spec.pole.clone().normalize(); pn.addScaledVector(dn, -pn.dot(dn)).normalize();
        const cosA = (lu * lu + dist * dist - ll * ll) / (2 * lu * dist);
        const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
        E = S.clone().addScaledVector(dn, lu * cosA).addScaledVector(pn, lu * sinA);
        Tc = S.clone().addScaledVector(dn, dist);
        if (pass < passes - 1) {
          const dl = Tc.clone().sub(E).normalize();
          if (spec.off) { // spec.off = hand-node point (m) that must land on the target (the pencil tip): back the wrist off by it, using the hand frame the forearm would have
            let q = new THREE.Quaternion().setFromUnitVectors(DOWN, dl);
            if (spec.roll) q = new THREE.Quaternion().setFromAxisAngle(dl, spec.roll).multiply(q);
            q.multiply(new THREE.Quaternion().setFromAxisAngle(Y, (s === 'l' ? -1 : 1) * Math.PI / 2));
            tgt.lerp(T.clone().sub(new THREE.Vector3(...spec.off).applyQuaternion(q)), pass < 2 ? 0.7 : 0.4);
          } else tgt = T.clone().addScaledVector(dl, -fing);
        }
      }
      this._ikE = this._ikE || {};
      this._ikE[s] = { dl: Tc.sub(E).normalize(), roll: spec.roll ?? 0, w: spec.w ?? 1, fk: this._fkOwn?.[`lowerarm_${s}`] };
      const du = E.sub(S).normalize();
      const sw = new THREE.Quaternion().setFromUnitVectors(DOWN, du);
      const q = Fp.clone().invert().multiply(sw);
      const w = spec.w ?? 1;
      return w >= 1 ? q : this._fkOwn[b.name].clone().slerp(q, w);
    }
    // lowerarm
    const e = this._ikE[s];
    let sw = new THREE.Quaternion().setFromUnitVectors(DOWN, e.dl);
    if (e.roll) sw = new THREE.Quaternion().setFromAxisAngle(e.dl, e.roll).multiply(sw);
    const q = F.get(par).clone().invert().multiply(sw);
    return e.w >= 1 ? q : this._fkOwn[b.name].clone().slerp(q, e.w);
  }
}
