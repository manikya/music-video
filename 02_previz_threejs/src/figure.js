// Jointed 3D stick figure with layered poses and a procedural walk.
// Faces +Z at yaw 0. Rotations: limbs hang along -Y, so negative X swings a limb forward;
// spine/neck positive X bends forward. The figure's left side is +X.
import * as THREE from 'three';

const LOOK = {
  M: { height: 1.75, color: 0x3d5f94, hair: 'short', saree: false },
  F: { height: 1.62, color: 0x8e2b3c, hair: 'long', saree: true },
  P: { height: 1.6, color: 0x8b9096, hair: 'long', saree: true }, // her mother, grey and faceless
  W: { height: 1.6, color: 0xa890d0, hair: 'long', saree: false }, // his wife: lavender dress
  D: { height: 1.15, color: 0xd9a24a, hair: 'long', saree: false }, // his daughter, 6
  S: { height: 0.95, color: 0x7fa6cf, hair: 'short', saree: false }, // his little son, 3
};

// Partial joint targets in radians. Layered left to right with "a+b+c".
const J = (x = 0, y = 0, z = 0) => [x, y, z];
export const POSES = {
  stand: { shoulderL: J(0, 0, 0.08), shoulderR: J(0, 0, -0.08), elbowL: J(-0.12), elbowR: J(-0.12) },
  sit: { hipL: J(-1.35, 0, -0.04), hipR: J(-1.35, 0, 0.04), kneeL: J(1.35), kneeR: J(1.35), spine: J(0.06), _seat: 0.46 },
  lap: { shoulderL: J(-0.1, 0, -0.05), shoulderR: J(-0.1, 0, 0.05), elbowL: J(-0.95, 0, 0.3), elbowR: J(-0.95, 0, -0.3) }, // hands resting in the lap
  desk: { spine: J(0.18), shoulderL: J(-0.8, 0, 0.1), shoulderR: J(-0.8, 0, -0.1), elbowL: J(-0.75), elbowR: J(-0.75) },
  write: { spine: J(0.22), shoulderL: J(-0.75, 0, 0.12), elbowL: J(-0.8), shoulderR: J(-0.95, 0, -0.05), elbowR: J(-0.65), neck: J(0.25) },
  hold: { shoulderR: J(-0.45, 0, -0.1), elbowR: J(-1.35), curlR: J(0.55) },
  glass: { shoulderR: J(-0.35, 0, -0.12), elbowR: J(-1.45), curlR: J(0.4) },
  reach: { shoulderR: J(-1.4, 0, -0.05), elbowR: J(-0.08), curlR: J(-0.2) },
  'reach-low': { shoulderR: J(-0.65, 0, -0.08), elbowR: J(-0.25), curlR: J(-0.15) },
  'reach-table': { spine: J(0.15), shoulderR: J(-1.05, 0, -0.05), elbowR: J(-0.45), shoulderL: J(-0.7, 0, 0.1), elbowL: J(-0.8) },
  // 05D the only touch: his left forearm stretched across the table, her right hand coming to rest on his wrist
  'touch-his': { shoulderR: J(0.8, 0, 0.1), elbowR: J(0.75) }, // near (right) arm drops to the lap, out of frame
  'touch-her': { shoulderL: J(0.7, 0, -0.1), elbowL: J(0.8), shoulderR: J(-0.06, 0, 0), wristR: J(0, -0.45, 0) },
  chord: { curlL: J(0.35) },
  'lift-off': { curlL: J(-0.6), liftL: J(0.09) }, // fingers leave the strings
  'hand-mouth': { shoulderR: J(-1.25, 0, 0.3), elbowR: J(-2.15) },
  pocket: { shoulderL: J(-0.6, 0, 0.3), elbowL: J(-1.9, 0, -1.0) }, // left hand flat over the shirt pocket (the notebook)
  guitar: { shoulderL: J(-0.55, 0, -0.2), elbowL: J(-1.15, 0.3), shoulderR: J(-0.3, 0, -0.12), elbowR: J(-1.05), curlL: J(0.5), curlR: J(-0.1) }, // arms around the body, right hand at the waist
  'hand-chest': { shoulderR: J(-0.55, 0, 0.35), elbowR: J(-1.95) },
  'arms-folded': { shoulderL: J(-0.45, 0, -0.22), shoulderR: J(-0.45, 0, 0.22), elbowL: J(-1.9, 0.4), elbowR: J(-1.9, -0.4) },
  'shade-eyes': { shoulderR: J(-2.05, 0, 0.35), elbowR: J(-1.75) },
  laugh: { spine: J(0.1), neck: J(-0.25), shoulderR: J(-1.15, 0, 0.32), elbowR: J(-2.0) },
  'head-down': { neck: J(0.48) },
  'head-up': { neck: J(-0.5) },
  'look-back': { spine: J(0, 0.45), neck: J(0, 1.0) },
  'look-back-r': { spine: J(0, -0.45), neck: J(0, -1.0) },
  // couple poses (his wife W): hand on his shoulder (left arm), bending to kiss his hair, leaning in to whisper, arm offered / hooked through
  'hand-on-shoulder': { shoulderL: J(-0.95, 0, 0.2), elbowL: J(-0.4), curlL: J(0.1) },
  'kiss-down': { spine: J(0.75), neck: J(0.2) },
  'lean-in': { spine: J(0.06, 0, -0.1), neck: J(0, 0, -0.18) },
  'link-l': { shoulderL: J(-0.25, 0, 0.3), elbowL: J(-1.15) },   // his left arm offered, elbow out
  'link-r': { shoulderR: J(-0.3, 0, -0.55), elbowR: J(-1.05) },  // her right arm hooked through it
  // lying poses for the couple in bed (06B): W curled on her side toward him, his arm around her, head tilted to kiss her forehead
  'lie-curl': { _body: [-Math.PI / 2, -Math.PI / 2, 0], hipL: J(-0.7), hipR: J(-0.85), kneeL: J(1.0), kneeR: J(1.15), spine: J(0.35), neck: J(-0.05), shoulderL: J(-0.9, 0, 0.1), shoulderR: J(-1.1, 0, -0.1), elbowL: J(-1.2), elbowR: J(-1.4) },
  'arm-around': { shoulderL: J(-1.5, 0, 0.9), elbowL: J(-0.1, 0, 1.4) },
  'kiss-turn': { neck: J(0.7, 1.1, 0.1) },
  'look-left-lie': { neck: J(0, -1.0, 0) },
  lie: { _body: [-Math.PI / 2, 0, 0], shoulderL: J(0, 0, 0.1), shoulderR: J(0, 0, -0.1) },
  'lie-side': { _body: [-Math.PI / 2, Math.PI / 2, 0], hipL: J(-0.5), hipR: J(-0.6), kneeL: J(0.7), kneeR: J(0.8), shoulderL: J(-0.6), shoulderR: J(-0.5), elbowL: J(-0.8), elbowR: J(-0.9) },
};
// her in the narrow bed (06A): lie-side with one hand up beside the ear (thumb on the gold stud), head resting on the pillow
POSES['lie-hum'] = { ...POSES['lie-side'], _hide: 1, hipL: J(-0.15, 0, -0.1), hipR: J(-0.2, 0, 0.5), kneeL: J(0.3), kneeR: J(0.35), shoulderR: J(-1.3, 0, 0.55), elbowR: J(-2.5), curlR: J(0.3), wristR: J(-0.15, 0.3, 0), neck: J(0.05), spine: J(0.1), shoulderL: J(-0.9, 0, -0.2), elbowL: J(-2.0) };

// ── story v6: piano, phone, hand-in-hand, floor, window, child ───────────────────────────────────────────────────────
// _ikL / _ikR name a hand-IK mode (src/hands.js); the FK joints below are the capsule fallback and the base the IK fades from.
const PIANO_FK = { spine: J(0.14), shoulderL: J(-0.8, 0, 0.1), shoulderR: J(-0.8, 0, -0.1), elbowL: J(-0.7), elbowR: J(-0.7) };
POSES['piano-sit'] = { ...PIANO_FK, _ikL: 'keys-rest', _ikR: 'keys-rest' };                    // hands resting on the keys (use with sit)
POSES['piano-play'] = { ...PIANO_FK, _ikL: 'keys-play', _ikR: 'keys-play' };                   // both hands playing, fingers moving from song time
POSES['piano-lift'] = { ...PIANO_FK, spine: J(0.04), neck: J(-0.08), shoulderL: J(-0.55, 0, 0.12), shoulderR: J(-0.55, 0, -0.12), _ikL: 'keys-lift', _ikR: 'keys-lift' }; // hands lift off the last chord
POSES['piano-write'] = { ...PIANO_FK, spine: J(0.3), neck: J(0.2), _ikL: 'keys-rest', _ikR: 'sheet-write' }; // pencil to the sheet on the music stand, left hand on the keys
POSES['piano-stop'] = { ...PIANO_FK, spine: J(0.2), neck: J(0.2), _ikL: 'with-R', _ikR: 'sheet-write' };      // the ring hand reaches over and stops the pencil
POSES['piano-lid'] = { ...PIANO_FK, spine: J(0.22), neck: J(0.2), _ikL: 'keys-lift', _ikR: 'lid' };           // right hand closes the key cover
POSES['piano-hold'] = { ...PIANO_FK, spine: J(0.2), neck: J(0.2), _ikL: 'sheet-hold', _ikR: 'sheet-write' };
POSES['bench-share'] = { spine: J(0.04, 0, 0.1), neck: J(0.1, 0, 0.5), shoulderL: J(-0.15, 0, -0.05), shoulderR: J(-0.25, 0, -0.1), elbowL: J(-0.95, 0, 0.3), elbowR: J(-1.0, 0, -0.3) }; // her head on his shoulder (to her right)
POSES['hands-l'] = { shoulderL: J(-0.3, 0, 0.35), elbowL: J(-0.4), _ikL: 'link' };         // walking hand in hand: his left hand linked
POSES['hands-r'] = { shoulderR: J(-0.5, 0, -0.45), elbowR: J(-0.25), spine: J(0.05, 0, -0.05), _ikR: 'link' }; // her right hand linked (she leads, leaning ahead)
POSES['hand-ear'] = { shoulderR: J(-0.9, 0, -0.3), elbowR: J(-2.1), _ikR: 'ear-touch' }; // 06A: right hand up, thumb resting on the gold stud
POSES['phone-hover'] = { shoulderL: J(-0.7, 0, 0.15), elbowL: J(-1.0), _ikL: 'cradle-hover' };
POSES['phone-hover-bent'] = { spine: J(0.22), neck: J(0.1), shoulderL: J(-0.7, 0, 0.15), elbowL: J(-1.0), _ikL: 'cradle-hover-bent' }; // 10C: leans toward the table so the hovering arm stays bent
POSES['phone-ear'] = { shoulderL: J(-0.9, 0, 0.5), elbowL: J(-2.2), _ikL: 'ear' };
POSES['phone-dial'] = { shoulderR: J(-0.7, 0, -0.1), elbowR: J(-1.1), _ikR: 'dial' };
POSES['phone-hang'] = { shoulderL: J(-0.7, 0, 0.15), elbowL: J(-1.0), _ikL: 'cradle-lower' };
POSES['window-lean'] = { spine: J(0.03, 0, -0.06), neck: J(0.08, 0.0, -0.42), shoulderL: J(-0.1, 0, 0.05), shoulderR: J(-0.5, 0, -0.1), elbowR: J(-1.5, 0, -0.2), elbowL: J(-0.3) }; // forehead against the frame (to her left)
POSES['floor-sit-knees'] = { _seat: 0, hipL: J(-2.3, 0, -0.1), hipR: J(-2.3, 0, 0.1), kneeL: J(2.5), kneeR: J(2.5), spine: J(0.3), neck: J(0.35), shoulderL: J(-0.8, 0, 0.1), shoulderR: J(-0.8, 0, -0.1), elbowL: J(-1.5, 0, 0.5), elbowR: J(-1.5, 0, -0.5), _ikL: 'hug-knees', _ikR: 'hug-knees' };
// child (D) and the people around her: arms up to be lifted, hanging legs while carried, her arms round his neck, his hands under her arms
// P's hand lands on F (hand IK; P only): the FK arm is the fallback, the IK moves the hand onto her forearm / shoulder
POSES['hand-front-l'] = { shoulderL: J(-0.55, 0, -0.2), elbowL: J(-1.95), curlL: J(0.3) }; // her left forearm raised across the chest (02B1: her mother's hand takes it)
// pose names: take-forearm-<P hand>-<F arm> / on-shoulder-<P hand>-<F shoulder>, e.g. take-forearm-L-l = P's left hand on F's left forearm
for (const S of ['L', 'R']) for (const t of ['l', 'r']) {
  const sg = S === 'L' ? 1 : -1;
  POSES[`take-forearm-${S}-${t}`] = { ['shoulder' + S]: J(-0.8, 0, 0.1 * sg), ['elbow' + S]: J(-0.8), ['_ik' + S]: 'take-forearm-' + t };
  POSES[`on-shoulder-${S}-${t}`] = { ['shoulder' + S]: J(-1.0, 0, 0.2 * sg), ['elbow' + S]: J(-0.7), ['_ik' + S]: 'on-shoulder-' + t };
}
POSES['reach-up'] = { shoulderL: J(-2.9, 0, 0.15), shoulderR: J(-2.9, 0, -0.15), elbowL: J(-0.15), elbowR: J(-0.15), neck: J(-0.15) };
POSES.dangle = { hipL: J(-0.2), hipR: J(-0.1), kneeL: J(0.35), kneeR: J(0.5) };
POSES['hug-neck'] = { shoulderL: J(-2.3, 0, 0.5), shoulderR: J(-2.3, 0, -0.5), elbowL: J(-0.7), elbowR: J(-0.7), _ikL: 'hug-neck', _ikR: 'hug-neck' };
POSES['hug-legs'] = { spine: J(0.15), shoulderL: J(-1.0, 0, 0.1), shoulderR: J(-1.0, 0, -0.1), elbowL: J(-0.6), elbowR: J(-0.6), _ikL: 'hug-legs', _ikR: 'hug-legs' };
POSES['lift-child'] = { spine: J(-0.08), shoulderL: J(-0.8, 0, 0.1), shoulderR: J(-0.8, 0, -0.1), elbowL: J(-0.9), elbowR: J(-0.9), _ikL: 'hold-child', _ikR: 'hold-child' };
POSES.serve = { spine: J(0.2), shoulderR: J(-0.9, 0, -0.1), elbowR: J(-0.9), _ikR: 'serve' };
const JOINTS = ['spine', 'neck', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'hipL', 'hipR', 'kneeL', 'kneeR'];
// extra channels only the GLB humans use (the capsules ignore them): finger curl 0 open .. 1 fist (x of the triple), wrist rotation, and liftL (x: metres the left hand lifts off the guitar neck)
const EXTRA = ['curlL', 'curlR', 'wristL', 'wristR', 'liftL'];
const ALL = [...JOINTS, ...EXTRA];
const CURL_REST = 0.22; // relaxed hand

export function resolvePose(spec) {
  const out = { _seat: null, _body: null, _ikL: null, _ikR: null };
  for (const j of ALL) out[j] = [0, 0, 0];
  out.curlL[0] = out.curlR[0] = CURL_REST;
  for (const name of String(spec || 'stand').split('+')) {
    const p = POSES[name.trim()];
    if (!p) { console.warn('unknown pose', name); continue; }
    for (const [k, v] of Object.entries(p)) {
      if (k === '_seat' || k === '_body' || k === '_hide' || k === '_ikL' || k === '_ikR') out[k] = v;
      else out[k] = [out[k][0] + v[0], out[k][1] + v[1], out[k][2] + v[2]];
    }
  }
  return out;
}
export function blendPose(a, b, w) {
  const o = {};
  for (const j of ALL) o[j] = a[j].map((v, i) => v + (b[j][i] - v) * w);
  o._seat = a._seat == null && b._seat == null ? null : (a._seat ?? 0) * (1 - w) + (b._seat ?? 0) * w;
  if (a._seat == null && b._seat != null) o._seatW = w; else if (a._seat != null && b._seat == null) o._seatW = 1 - w; else o._seatW = a._seat != null ? 1 : 0;
  o._seatVal = a._seat ?? b._seat;
  o._hide = Math.max(a._hide ?? 0, b._hide ?? 0);
  o._body = a._body || b._body ? (a._body ?? [0, 0, 0]).map((v, i) => v + ((b._body ?? [0, 0, 0])[i] - v) * w) : null;
  return o;
}

function limb(len, r, mat) {
  const g = new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 4, 10);
  g.translate(0, -len / 2, 0);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
}

export class StickFigure {
  constructor(who) {
    const L = LOOK[who] ?? LOOK.P;
    this.who = who;
    this.handScale = 0.68;
    const Ht = (this.height = L.height);
    const mat = new THREE.MeshStandardMaterial({ color: L.color, roughness: 0.65, emissive: L.color, emissiveIntensity: 0.28 });
    const skin = new THREE.MeshStandardMaterial({ color: 0x8a5a3c, roughness: 0.7, emissive: 0x3a2010, emissiveIntensity: 0.5 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    this.dims = { leg: 0.53 * Ht, thigh: 0.245 * Ht, shin: 0.245 * Ht, torso: 0.3 * Ht, neck: 0.04 * Ht, headR: 0.065 * Ht, sw: 0.11 * Ht, ua: 0.17 * Ht, fa: 0.15 * Ht };
    const d = this.dims, r = 0.032 * Ht;

    this.root = new THREE.Group();
    this.root.name = `fig-${who}`;
    this.body = new THREE.Group();
    this.body.position.y = d.leg;
    this.root.add(this.body);
    const j = (this.j = {});
    j.spine = new THREE.Group(); this.body.add(j.spine);
    const torso = new THREE.CapsuleGeometry(r * 1.9, d.torso - r * 3.6, 4, 12); torso.translate(0, d.torso / 2, 0);
    const torsoM = new THREE.Mesh(torso, mat); torsoM.castShadow = true; j.spine.add(torsoM);
    const chest = new THREE.Group(); chest.position.y = d.torso; j.spine.add(chest);
    j.neck = new THREE.Group(); chest.add(j.neck);
    const neckM = limb(d.neck + r, r * 0.9, skin); neckM.rotation.x = Math.PI; j.neck.add(neckM);
    const head = new THREE.Group(); head.position.y = d.neck + d.headR; j.neck.add(head);
    const headM = new THREE.Mesh(new THREE.SphereGeometry(d.headR, 20, 14), skin); headM.scale.set(0.9, 1.08, 0.95); headM.castShadow = true; head.add(headM);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(d.headR * 0.12, 8, 6), dark); e.position.set(sx * d.headR * 0.33, d.headR * 0.12, d.headR * 0.86); head.add(e); }
    const nose = new THREE.Mesh(new THREE.ConeGeometry(d.headR * 0.13, d.headR * 0.35, 8), skin); nose.rotation.x = Math.PI / 2; nose.position.set(0, -d.headR * 0.08, d.headR * 0.97); head.add(nose);
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x0c0a09, roughness: 0.8 });
    if (L.hair === 'short') {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(d.headR * 1.04, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), hairMat); cap.position.y = d.headR * 0.08; cap.rotation.x = -0.25; head.add(cap);
    } else {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(d.headR * 1.06, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat); cap.position.y = d.headR * 0.05; cap.rotation.x = -0.35; head.add(cap);
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(d.headR * 0.55, d.headR * 1.6, 4, 10), hairMat); tail.position.set(0, -d.headR * 1.25, -d.headR * 0.75); tail.rotation.x = 0.15; head.add(tail);
    }
    this.head = head;

    const arm = (side) => {
      const sh = new THREE.Group(); sh.position.set(side * d.sw, -r * 0.6, 0); chest.add(sh);
      sh.add(limb(d.ua, r, mat));
      const el = new THREE.Group(); el.position.y = -d.ua; sh.add(el);
      el.add(limb(d.fa, r * 0.85, skin));
      const hand = new THREE.Group(); hand.position.y = -d.fa; hand.scale.setScalar(0.68); el.add(hand);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(r * 2.4, r * 2.8, r * 1.1), skin); palm.position.y = -r * 1.4; hand.add(palm);
      for (let f = 0; f < 4; f++) { const fg = limb(r * 2.2, r * 0.32, skin); fg.position.set((f - 1.5) * r * 0.62, -r * 2.8, 0); hand.add(fg); }
      const th = limb(r * 1.6, r * 0.34, skin); th.position.set(-side * r * 1.3, -r * 1.2, r * 0.4); th.rotation.z = side * 0.6; hand.add(th);
      return { sh, el, hand };
    };
    const aL = arm(1), aR = arm(-1);
    j.shoulderL = aL.sh; j.elbowL = aL.el; j.shoulderR = aR.sh; j.elbowR = aR.el;
    this.handL = aL.hand; this.handR = aR.hand;

    const leg = (side) => {
      const hp = new THREE.Group(); hp.position.set(side * 0.05 * Ht, 0, 0); this.body.add(hp);
      hp.add(limb(d.thigh, r * 1.15, mat));
      const kn = new THREE.Group(); kn.position.y = -d.thigh; hp.add(kn);
      kn.add(limb(d.shin, r, mat));
      const foot = new THREE.Mesh(new THREE.BoxGeometry(r * 2.2, r * 1.4, r * 5), dark); foot.position.set(0, -d.shin - r * 0.3, r * 1.6); kn.add(foot);
      return { hp, kn };
    };
    const lL = leg(1), lR = leg(-1);
    j.hipL = lL.hp; j.kneeL = lL.kn; j.hipR = lR.hp; j.kneeR = lR.kn;

    if (L.saree) {
      // flared saree skirt hiding the legs, plus a pallu over the left shoulder
      const sMat = new THREE.MeshStandardMaterial({ color: L.color, roughness: 0.7, emissive: L.color, emissiveIntensity: 0.12, side: THREE.DoubleSide });
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(r * 3.4, r * 7.2, d.leg - 0.02, 16, 1, true), sMat);
      skirt.position.y = -(d.leg - 0.02) / 2; skirt.castShadow = true;
      this.skirt = skirt; this.body.add(skirt);
      const pallu = new THREE.Mesh(new THREE.BoxGeometry(r * 3.2, d.torso * 0.95, r * 0.5), sMat);
      pallu.position.set(d.sw * 0.55, d.torso * 0.5, -r * 1.6); pallu.rotation.z = -0.35; j.spine.add(pallu);
    }
    this.pose = resolvePose('stand');
  }

  /** Apply a blended pose plus optional walk phase (radians, 0 = not walking). */
  apply(pose, walkPhase = null, walkAmt = 0) {
    const d = this.dims;
    for (const k of JOINTS) this.j[k].rotation.set(...pose[k]);
    // sitting lowers the pelvis to seat height
    const seatW = pose._seatW ?? 0;
    this.body.position.y = d.leg + ((pose._seatVal ?? d.leg) - d.leg) * seatW;
    if (pose._body) { this.body.rotation.set(...pose._body); this.body.position.y = 0; } else this.body.rotation.set(0, 0, 0);
    if (this.skirt) {
      // a sitting saree folds forward; keep it simple by shortening it
      this.skirt.scale.y = 1 - 0.55 * seatW;
      this.skirt.position.y = -((d.leg - 0.02) * this.skirt.scale.y) / 2;
      this.skirt.rotation.x = -0.35 * seatW;
    }
    if (walkPhase != null && walkAmt > 0) {
      const s = Math.sin(walkPhase), c = Math.cos(walkPhase), a = walkAmt;
      this.j.hipL.rotation.x += -0.42 * s * a; this.j.hipR.rotation.x += 0.42 * s * a;
      this.j.kneeL.rotation.x += 0.55 * Math.max(0, s) * a; this.j.kneeR.rotation.x += 0.55 * Math.max(0, -s) * a;
      this.j.shoulderL.rotation.x += 0.3 * s * a; this.j.shoulderR.rotation.x += -0.3 * s * a;
      this.body.position.y += Math.abs(c) * 0.025 * a;
      if (this.skirt) this.skirt.rotation.z = 0.06 * s * a;
    } else if (this.skirt) this.skirt.rotation.z = 0;
  }
}
