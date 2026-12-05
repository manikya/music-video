// Hand IK targets for the v6 poses: piano keys (deterministic playing from song time), the song sheet, the telephone, hand-in-hand,
// holding a child, hugging knees. Each pose may carry _ikL / _ikR = a mode name; a mode returns a world-space hand target
// { p, roll, fing, pole } (or null). Two keyframed poses are blended by lerping the targets (or fading the IK weight when only one has a mode).
import * as THREE from 'three';
import { PIANO } from './props.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ROLL = { L: 1.45, R: -1.45 };      // palm down (forearm roll about its own axis)
// Absolute grips: c = curl of index, middle, ring, pinky (0 straight .. ~1.2 fist), th = thumb [flex (negative = extend), oppose (swing across the palm), twist],
// sp = optional finger spread. human.js reads these as fingerAdj[side] objects; props are mounted on the matching points by HumanFigure.attach.
export const GRIPS = {
  pencil: { c: [0.55, 0.95, 1.1, 1.15], th: [-0.35, 0.3, 0] },       // pinch: thumb pad and index pad hold the pencil, middle finger supports it, ring + pinky tucked
  spoon: { c: [0.6, 0.85, 1.0, 1.05], th: [-0.2, 0.3, 0] },
  handset: { c: [0.8, 0.9, 0.95, 0.95], th: [0.0, 0.5, 0] },          // fingers wrap the bakelite handle, thumb across it
  hold: { c: [0.55, 0.6, 0.65, 0.7], th: [0.0, 0.35, 0] },            // hand in hand: loosely closed, thumb over the other hand
  flat: { c: [0.12, 0.14, 0.16, 0.2], th: [0.0, -0.1, 0] },           // relaxed flat hand (on the sheet, on the lid)
  point: { c: [-0.1, 1.0, 1.05, 1.1], th: [0.3, 0.4, 0] },            // index extended (the dial)
  arch: { c: [0.4, 0.45, 0.5, 0.45], th: [0.0, 0.3, 0] },             // pianist's relaxed arch
  clasp: { c: [0.7, 0.75, 0.8, 0.8], th: [0.1, 0.3, 0] },
  open: { c: [0.2, 0.22, 0.25, 0.28], th: [0.0, 0.0, 0] },
};
const grip = (c, side, name, extra = {}) => { c.out.fingers[side.toLowerCase()] = { ...GRIPS[name], ...extra }; };
export const HAND_GRIP_PENCIL = [-0.017, -0.1625, 0.1125]; // pencil tip in the hand node (see HAND_GRIP in human.js: pos + 0.05 * dir)
const smooth = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/** Where the pianist's hand is (white-key index, float) and how hard each finger presses (0..1), from song time only. */
export function playState(t, side, base) {
  const beat = t * 1.25;
  const L = side === 'L';
  const c = base + (L ? -5.2 : 5.2) + (L ? 2.4 * Math.sin(beat * 0.5) + 1.2 * Math.sin(beat * 1.3) : 3.1 * Math.sin(beat * 0.43 + 1) + 1.5 * Math.sin(beat * 1.1 + 0.4));
  const press = [0, 1, 2, 3, 4].map((i) => {
    const ph = beat * (L ? 0.5 : 1) * Math.PI + i * (L ? 1.9 : 1.3) + (L ? 0 : 0.7);
    return Math.max(0, Math.sin(ph)) ** 5;
  });
  return { c, press };
}

const FINGER_KEY = [0, 1, 2, 3, 4]; // thumb..pinky -> offset in white keys from the hand centre
const keyOf = (c, side, i) => Math.round(c) + (side === 'L' ? [2, 1, 0, -1, -2][i] : [-2, -1, 0, 1, 2][i]);

export function pianoBase(piano, fig) {
  const lp = piano.worldToLocal(fig.root.position.clone());
  return (lp.x - PIANO.x0) / PIANO.keyW - 0.5;
}

function keysTarget(mode, side, c) {
  const { piano, t } = c;
  if (!piano) return null;
  const base = c.pbase;
  const kp = piano.userData.keyPoint;
  if (mode === 'keys-play') {
    const st = playState(t, side, base);
    const mean = st.press.reduce((a, b) => a + b, 0) / 5;
    const p = kp(st.c, V(), mean * 0.9, PIANO.keyZ + 0.01);
    c.out.press ??= {};
    st.press.forEach((v, i) => { if (v > 0.2) c.out.press[keyOf(st.c, side, i)] = Math.max(c.out.press[keyOf(st.c, side, i)] ?? 0, v); });
    { const pr = [st.press[1], st.press[2], st.press[3], st.press[4]], base = GRIPS.arch.c; // fingers stay arched; the one that strikes curls a little more and the thumb follows its own press
      c.out.fingers[side.toLowerCase()] = { c: base.map((b, i) => b + 0.3 * pr[i]), th: [0.05 + 0.25 * st.press[0], 0.3, 0] }; }
    return { p, roll: ROLL[side], fing: 0.115, hand: 0 };
  }
  const rest = mode === 'keys-rest' || mode === 'keys-lift';
  if (rest) {
    const idx = base + (side === 'L' ? -5.5 : 5.5);
    const p = kp(idx, V(), 0.15, PIANO.keyZ + 0.01);
    if (mode === 'keys-lift') { // the hands rise off the last chord, drift back toward the player and open
      p.y += 0.15; p.addScaledVector(V(0, 0, 1).applyQuaternion(piano.getWorldQuaternion(new THREE.Quaternion())), 0.07);
      c.out.fingers[side.toLowerCase()] = { c: [0.12, 0.16, 0.2, 0.25], th: [-0.1, 0.1, 0] };
    } else grip(c, side, 'arch', { c: [0.3, 0.34, 0.38, 0.36] });
    return { p, roll: ROLL[side] * (mode === 'keys-lift' ? 0.85 : 1), fing: 0.115 };
  }
  return null;
}

function sheetPoint(c, x, y) {
  c.sheet.updateMatrixWorld(true);
  return c.sheet.localToWorld(V(x, y, 0.012));
}

function phoneTarget(mode, side, c) {
  const m = c.set?.marks; if (!m?.cradle) return null;
  const F = c.fig;
  const cradle = m.cradle.clone();
  const hb = F.headBox?.();
  if (mode === 'ear' && hb) {
    const ear = hb[side === 'L' ? 2 : 3].clone();
    const out = ear.clone().sub(hb[side === 'L' ? 3 : 2]).normalize();
    const p = ear.clone().addScaledVector(out, 0.05).add(V(0, -0.05, 0));
    // slight forward of the ear: toward the face direction of the head
    const fwd = V(0, 0, 1).applyQuaternion(F.root.quaternion);
    p.addScaledVector(fwd, 0.015);
    grip(c, side, 'handset');
    return { p, roll: side === 'L' ? 1.3 : -1.3, fing: 0.06, pole: side === 'L' ? [1, -0.4, -0.2] : [-1, -0.4, -0.2] };
  }
  if (mode === 'cradle-hover-bent') { // hover a little higher and nearer to her so the arm keeps a bent elbow (the forearm hangs from a relaxed, folded arm)
    const toF = F.bonePoint('pelvis', V()).sub(cradle); toF.y = 0; toF.normalize();
    grip(c, side, 'open', { c: [0.35, 0.4, 0.45, 0.5], th: [0, 0.4, 0] });
    return { p: cradle.clone().add(V(0, 0.15, 0)).addScaledVector(toF, 0.07), roll: side === 'L' ? 1.0 : -1.0, fing: 0.07, pole: side === 'L' ? [0.6, -1, -0.2] : [-0.6, -1, -0.2] };
  }
  if (mode === 'cradle-hover') { grip(c, side, 'open', { c: [0.35, 0.4, 0.45, 0.5], th: [0, 0.4, 0] }); return { p: cradle.clone().add(V(0, 0.12, 0)), roll: side === 'L' ? 1.0 : -1.0, fing: 0.07 }; }
  if (mode === 'cradle-grip') { grip(c, side, 'handset'); return { p: cradle.clone().add(V(0, 0.03, 0)), roll: side === 'L' ? 1.0 : -1.0, fing: 0.07 }; }
  if (mode === 'cradle-lower') { grip(c, side, 'handset'); return { p: cradle.clone().add(V(0, 0.05, 0)), roll: side === 'L' ? 1.0 : -1.0, fing: 0.07 }; }
  if (mode === 'dial' && m.dial) {
    // the index finger drags the rotary dial around digit by digit
    const ph = (c.t * 0.55) % 1, digit = Math.floor(c.t * 0.55) % 7;
    const arc = [1.0, 1.7, 0.7, 2.2, 1.2, 1.9, 0.9][digit];
    const rot = ph < 0.5 ? (ph / 0.5) * arc : ph < 0.75 ? arc * (1 - (ph - 0.5) / 0.25) : 0;
    c.out.dial = rot;
    const a = 1.3 + rot;
    const p = m.dial.clone().add(m.dialX.clone().multiplyScalar(Math.cos(a) * 0.048)).add(m.dialY.clone().multiplyScalar(Math.sin(a) * 0.048)).addScaledVector(m.dialN, 0.012);
    grip(c, side, 'point');
    return { p, roll: side === 'L' ? 0.4 : -0.4, fing: 0.025 };
  }
  return null;
}

function bodyTarget(mode, side, c) {
  const F = c.fig;
  const P = mode === 'hug-neck' || mode === 'hug-legs' ? c.byWho?.M : mode === 'hold-child' ? c.byWho?.D : c.partner;
  const left = V(1, 0, 0).applyQuaternion(F.root.quaternion), fwd = V(0, 0, 1).applyQuaternion(F.root.quaternion);
  const sgn = side === 'L' ? 1 : -1;
  if (mode === 'link' && P) { // two figures hold hands: both hands go to the midpoint between the two hip-height reach points
    const a = F.bonePoint('upperarm_' + side.toLowerCase(), V()), b = P.bonePoint('upperarm_' + (c.partnerSide ?? 'l'), V());
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y = Math.min(a.y, b.y) - 0.5;
    grip(c, side, 'hold');
    return { p: mid, roll: side === 'L' ? 0.5 : -0.5, fing: 0.075, pole: side === 'L' ? [0.5, -1, 0.1] : [-0.5, -1, 0.1] };
  }
  if ((mode === 'take-forearm-l' || mode === 'take-forearm-r' || mode === 'on-shoulder-l' || mode === 'on-shoulder-r') && c.byWho?.F) { // P's hand lands on F (her forearm / her shoulder)
    const T = c.byWho.F, ts = mode.endsWith('-l') ? 'l' : 'r';
    if (mode.startsWith('take-forearm')) {
      const e = T.bonePoint('lowerarm_' + ts, V()), h = T.bonePoint('hand_' + ts, V());
      const p = e.clone().lerp(h, 0.55); p.y += 0.035; // fingers wrap the top of the forearm
      grip(c, side, 'clasp', { c: [0.5, 0.55, 0.6, 0.6], th: [0.0, 0.2, 0] });
      return { p, roll: side === 'L' ? 0.9 : -0.9, fing: 0.05, pole: side === 'L' ? [1, -0.3, 0.2] : [-1, -0.3, 0.2] };
    }
    const sh = T.bonePoint('upperarm_' + ts, V()); sh.lerp(T.bonePoint('neck_01', V()), 0.2); sh.y += 0.012; sh.addScaledVector(V(0, 0, 1).applyQuaternion(T.root.quaternion), -0.025); // on the top of the shoulder, toward the neck
    grip(c, side, 'open', { c: [0.25, 0.3, 0.33, 0.36], th: [0.1, 0.2, 0] });
    return { p: sh, roll: side === 'L' ? 0.7 : -0.7, fing: 0.04, pole: side === 'L' ? [0.8, -1, 0.3] : [-0.8, -1, 0.3] };
  }
  if (mode === 'hug-knees') {
    const pel = F.bonePoint('pelvis', V());
    const p = pel.clone().addScaledVector(fwd, 0.4).addScaledVector(left, sgn * 0.06); p.y += 0.34;
    grip(c, side, 'clasp');
    return { p, roll: side === 'L' ? 0.3 : -0.3, fing: 0.05, pole: side === 'L' ? [1, -0.5, -0.3] : [-1, -0.5, -0.3] };
  }
  if (mode === 'hold-child' && P) { // hands under the child's arms / around the ribs
    const r = P.bonePoint('spine_02', V());
    const pl = V(1, 0, 0).applyQuaternion(P.root.quaternion);
    const p = r.clone().addScaledVector(left, sgn * 0.13).addScaledVector(pl, 0);
    // keep the hand on its own side of the child
    void pl;
    grip(c, side, 'open', { c: [0.25, 0.28, 0.3, 0.32], th: [0, -0.15, 0] });
    return { p, roll: side === 'L' ? 0.2 : -0.2, fing: 0.07, pole: side === 'L' ? [0.7, -1, 0.1] : [-0.7, -1, 0.1] };
  }
  if (mode === 'hug-neck' && P) { // the child's arms around his neck
    const n = P.bonePoint('neck_01', V());
    const pl = V(1, 0, 0).applyQuaternion(P.root.quaternion), pf = V(0, 0, 1).applyQuaternion(P.root.quaternion);
    const p = n.clone().addScaledVector(pl, sgn * 0.09).addScaledVector(pf, -0.02); p.y += 0.0;
    grip(c, side, 'clasp');
    return { p, roll: side === 'L' ? 0.3 : -0.3, fing: 0.03, pole: side === 'L' ? [1, 0.2, 0.3] : [-1, 0.2, 0.3] };
  }
  if (mode === 'hug-legs' && P) { // her arms around his thighs
    const n = P.bonePoint('pelvis', V());
    const pf = V(0, 0, 1).applyQuaternion(P.root.quaternion);
    const p = n.clone().addScaledVector(pf, 0.12).add(V(0, 0.28, 0));
    grip(c, side, 'clasp');
    return { p, roll: 0, fing: 0.03 };
  }
  if (mode === 'serve' && c.set?.marks?.plate) { // W spoons rice from the bowl onto his plate
    const a = c.set.marks.bowl.clone(), b = c.set.marks.plate.clone();
    const ph = (c.t * 0.5) % 1, k = smooth(clamp01(ph * 2)), back = smooth(clamp01(ph * 2 - 1));
    const p = a.clone().lerp(b, k * (1 - back)).add(V(0, 0.16 + 0.08 * Math.sin(k * Math.PI * (1 - back)), 0));
    grip(c, side, 'spoon');
    return { p, roll: side === 'L' ? 0.4 : -0.4, fing: 0.07 };
  }
  return null;
}

const MODES = { 'keys-play': keysTarget, 'keys-rest': keysTarget, 'keys-lift': keysTarget };
function modeTarget(mode, side, c) {
  if (!mode) return null;
  if (MODES[mode]) return MODES[mode](mode, side, c);
  if (mode === 'sheet-write') {
    if (!c.sheet) return null;
    const ph = (c.t * 0.45) % 1;
    const line = Math.floor(c.t * 0.45) % 3;
    const x = -0.07 + 0.14 * ph + 0.004 * Math.sin(c.t * 9), y = 0.045 - line * 0.016 + 0.003 * Math.sin(c.t * 14);
    grip(c, side, 'pencil');
    const sx = side === 'L' ? -1 : 1, g = HAND_GRIP_PENCIL;
    return { p: sheetPoint(c, x, y), off: [g[0] * sx, g[1], g[2]], roll: ROLL[side] * 1.38, fing: 0.05, pole: side === 'L' ? [0.7, -1, -0.5] : [-0.5, -1, -0.6] };
  }
  if (mode === 'lid') { // the hand rides the front edge of the key cover as it closes
    const lid = c.piano?.userData.lid; if (!lid) return null;
    c.piano.updateMatrixWorld(true);
    const p = lid.localToWorld(V(0, 0.03, 0.22));
    grip(c, side, 'flat');
    return { p, roll: ROLL[side] * 0.9, fing: 0.1 };
  }
  if (mode === 'sheet-hold') {
    if (!c.sheet) return null;
    grip(c, side, 'flat', { c: [0.2, 0.22, 0.25, 0.3] });
    return { p: sheetPoint(c, -0.1, -0.1), roll: ROLL[side] * 0.6, fing: 0.06 };
  }
  if (mode === 'with-R') { // the ring hand reaches over and stops the writing hand
    const r = c.right; if (!r) return null;
    grip(c, side, 'flat');
    return { p: r.p.clone().add(V(0.0, 0.0, 0)).addScaledVector(V(1, 0, 0), -0.035).add(V(0, 0.012, 0.0)), roll: ROLL.L * 0.8, fing: 0.05 };
  }
  if (mode === 'ear-touch') { // sitting, one hand up to the ear: the thumb pad rests on the gold stud, fingers loosely curled behind the jaw
    const F = c.fig, st = F.studs?.[side === 'R' ? 0 : 1]; if (!st) return null;
    const stud = st.getWorldPosition(V());
    const out = stud.clone().sub(F.bonePoint('head', V())); out.y = 0; out.normalize();
    const fwd = V(0, 0, 1).applyQuaternion(F.root.quaternion);
    const p = stud.clone().addScaledVector(out, 0.012).addScaledVector(fwd, 0.1).add(V(0, -0.005, 0));
    grip(c, side, 'open', { c: [0.7, 0.8, 0.9, 0.95], th: [-0.45, 0.1, 0] });
    return { p, roll: side === 'L' ? 1.2 : -1.2, fing: 0.075, pole: side === 'L' ? [1, -0.5, -0.3] : [-1, -0.5, -0.3] };
  }
  if (['ear', 'cradle-hover', 'cradle-hover-bent', 'cradle-grip', 'cradle-lower', 'dial'].includes(mode)) return phoneTarget(mode, side, c);
  return bodyTarget(mode, side, c);
}

/** Resolve both hands for one figure. pa/pb = resolved poses (keyframe A and B), w = blend. Returns { ik, fingers, press, dial } or null. */
export function handTargets(c, pa, pb, w) {
  c.out = { fingers: { l: null, r: null } };
  const res = {};
  for (const side of ['R', 'L']) { // right first: the left may follow it ('with-R')
    const key = '_ik' + side;
    const ma = pa[key], mb = pb[key];
    if (!ma && !mb) continue;
    if (side === 'L') c.right = res.R && res.R.p ? res.R : null;
    const ta = modeTarget(ma, side, c);
    const tb = mb === ma ? ta : modeTarget(mb, side, c);
    if (!ta && !tb) continue;
    if (ta && tb) {
      res[side] = { ...tb, p: ta.p.clone().lerp(tb.p, w), roll: ta.roll + (tb.roll - ta.roll) * w, fing: ta.fing + (tb.fing - ta.fing) * w, pole: w < 0.5 ? ta.pole : tb.pole, w: 1 };
    } else if (ta) res[side] = { ...ta, w: 1 - w };
    else res[side] = { ...tb, w };
  }
  if (!res.L && !res.R) return null;
  for (const S of ['L', 'R']) { const f = c.out.fingers[S.toLowerCase()]; if (f && !Array.isArray(f) && res[S]) f.w = (f.w ?? 1) * (res[S].w ?? 1); } // the grip fades in/out with the IK blend
  return { ik: res, fingers: c.out.fingers, press: c.out.press, dial: c.out.dial };
}
