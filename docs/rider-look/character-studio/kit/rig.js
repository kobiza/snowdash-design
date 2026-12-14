/* Swish Run rider kit (rig): the posable rider for the race (R1)
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up (the snow normal), units are metres.
   buildRig(look) builds every part once as a rigid segment; setPose(rig, channels) then moves and turns
   the segments every frame from the race's pose channels, with no allocations. */
import * as THREE from 'three';
import { V, limb, box, ico, col, shade } from './math.js';
import { PATS, mesh, bakePat, patSpec, PC } from './paint.js';
import { cw } from './catalog.js';
import { BP, bl, zones, vFront, pantsPaint, bTorso, bHead, bGlove, bBoot, ski, pole, bodyOf, scaleRings, SKI } from './parts.js';
import { POSES } from './rider.js';

/* ---------------- channels ---------------- */
// The race pose driver's channels, plus `stand` (Locker and studio only; the race never sets it), and two inputs the
// race view sets (1.1.1): `race` (1 in the race: the deeper race stance, RACE below; the Locker leaves it at 0) and
// `ground` (1 = on the snow: the skis stay on the snow while `air` eases out after a landing; 0 or missing = they may
// come up, as in 1.1.0).
export const CHANNELS = {
  crouch: [0, 1], tuck: [0, 1], lean: [-0.75, 0.75], angulation: [0, 1], brace: [0, 1], twist: [-0.9, 0.9],
  air: [0, 1], extend: [0, 0.9], absorb: [0, 1], surge: [0, 1], crashed: [0, 1], chatter: [0, 1.5], load: [0, 2], stand: [0, 1],
  race: [0, 1], ground: [0, 1],
};
const CH_KEYS = Object.keys(CHANNELS);
export const ROOT_KEYS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll'];
// The Locker poses as channel presets (the rig gives the same look as buildRider in these poses).
export const PRESETS = {
  'Standing': { stand: 1 },
  'Ski stance': {},
  'Crouch': { crouch: 1, tuck: 1 },
};

/* ---------------- body pose: a flat vector, blended from the channels ---------------- */
// lean: upper-body pitch forward; p*: pelvis (x always 0); ax/az: ankle x and z (the ski sits 1 cm ahead of the ankle);
// h*: hand in the upper body's frame, from the pelvis (hx is outward), so the arms go where the chest goes; e*: elbow pole (ex outward); tx: pole tip x (outward), tz: pole tip z
// relative to the pelvis; head: head pitch; o*: head offset from the neck top; hair: hair swing; lift: skis drawn up (air).
const F = { lean: 0, px: 1, py: 2, pz: 3, ax: 4, az: 5, hx: 6, hy: 7, hz: 8, ex: 9, ey: 10, ez: 11, tx: 12, tz: 13, head: 14, ox: 15, oy: 16, oz: 17, hair: 18, lift: 19 };
const NF = 20;
function fromPose(P) {
  const b = new Float64Array(NF), e = P.elbow(1);
  b[F.lean] = P.lean; b[F.px] = P.pelvis[0]; b[F.py] = P.pelvis[1]; b[F.pz] = P.pelvis[2];
  b[F.ax] = P.ax; b[F.az] = P.az;
  const hy = P.hand[1] - P.pelvis[1], hz = P.hand[2] - P.pelvis[2], c = Math.cos(P.lean), s = Math.sin(P.lean);
  b[F.hx] = P.hand[0]; b[F.hy] = hy * c + hz * s; b[F.hz] = -hy * s + hz * c;
  b[F.ex] = e.x; b[F.ey] = e.y; b[F.ez] = e.z;
  b[F.tx] = P.tip[0]; b[F.tz] = (P.tip[1] ?? P.hand[2] - 0.5) - P.pelvis[2];
  b[F.head] = P.head; b[F.ox] = P.headOff[0]; b[F.oy] = P.headOff[1]; b[F.oz] = P.headOff[2]; b[F.hair] = P.hairSwing;
  return b;
}
const B_SKI = fromPose(POSES['Ski stance']), B_STAND = fromPose(POSES['Standing']), B_CROUCH = fromPose(POSES['Crouch']);
// Leaning the upper body forward also brings the head forward and down, the head looks up and the hair swings back
// (the slopes of the Ski stance -> Crouch change).
const LS = { head: (B_CROUCH[F.head] - B_SKI[F.head]) / (B_CROUCH[F.lean] - B_SKI[F.lean]), oy: (B_CROUCH[F.oy] - B_SKI[F.oy]) / (B_CROUCH[F.lean] - B_SKI[F.lean]), oz: (B_CROUCH[F.oz] - B_SKI[F.oz]) / (B_CROUCH[F.lean] - B_SKI[F.lean]), hair: (B_CROUCH[F.hair] - B_SKI[F.hair]) / (B_CROUCH[F.lean] - B_SKI[F.lean]) };
const delta = (o) => { const d = new Float64Array(NF); for (const k in o) d[F[k]] += o[k]; if (o.lean) { d[F.head] += o.lean * LS.head; d[F.oy] += o.lean * LS.oy; d[F.oz] += o.lean * LS.oz; d[F.hair] += o.lean * LS.hair; } return d; };
// Ski stance -> Crouch is split between the two channels the race sets together when crouch is held:
// crouch takes the knee bend (most of the hip drop, the stance) and part of the forward lean; tuck takes the arms,
// the poles and the rest (so the auto tuck at speed alone gives arms forward, poles back, hips a little lower).
const CROUCH_SHARE = [0.45, 0.6, 0.6, 0.6, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0.45, 0.45, 0.45, 0.45, 0.45, 0];
const D_CROUCH = new Float64Array(NF), D_TUCK = new Float64Array(NF), D_STAND = new Float64Array(NF);
for (let i = 0; i < NF; i++) { const d = B_CROUCH[i] - B_SKI[i]; D_CROUCH[i] = d * CROUCH_SHARE[i]; D_TUCK[i] = d * (1 - CROUCH_SHARE[i]); D_STAND[i] = B_STAND[i] - B_SKI[i]; }
// The other channels, per unit (see the channel meanings in docs/rider-look/pose-recordings/README.md).
// When the hips drop they also come forward over the feet (shins lean into the boots, knees ahead of the toes), as in
// the Crouch pose: a ski crouch, never a "chair sitting" one. Hand deltas are in the upper body's frame.
const D_EXTEND = delta({ py: 0.1, pz: -0.03, lean: -0.14, hz: -0.03 }); // hips up, upper body back
const D_ABSORB = delta({ py: -0.15, pz: 0.08, lean: 0.36, hy: 0.06, hz: 0.06 }); // hips drop and forward, upper body forward, hands ahead
const D_LOAD = delta({ py: -0.04, pz: 0.02, lean: 0.06, hy: 0.015 }); // pressed into the snow, upper body level (load runs 0..2)
const D_BRACE = delta({ py: 0.03, lean: -0.1, hx: 0.12, hy: 0.02, hz: -0.06, ex: 0.3, ax: 0.02 }); // skid: up a little, upright, arms wide
const D_AIR = delta({ pz: 0.05, lean: 0.24, hx: 0.06, hy: 0.06, hz: 0.06, tz: -0.1, lift: 0.14 }); // arms forward and out, knees drawn up
const D_SURGE = delta({ pz: 0.05, lean: -0.08 }); // pump: hips forward, upper body back a little
const D_CRASH = delta({ py: -0.16, pz: 0.08, lean: 0.35, hx: 0.16, hz: -0.05, ex: 0.3 }); // placeholder until the R4 tumble
const DRIVE = [['crouch', D_CROUCH], ['tuck', D_TUCK], ['stand', D_STAND], ['extend', D_EXTEND], ['absorb', D_ABSORB], ['load', D_LOAD], ['brace', D_BRACE], ['air', D_AIR], ['surge', D_SURGE], ['crashed', D_CRASH]];
// Limits that keep the knees out of the jacket when channels stack up (a tuck landing: crouch + tuck + absorb + air):
// the hips go no lower than 0.66 m, the upper body leans forward at most 0.85 rad, and in the air the skis come up
// only while the hips stay at least 0.42 m above the ankles (the Crouch pose has 0.475 m).
const LIM = { py: [0.66, 1.0], lean: [-0.15, 0.85], hipToAnkle: 0.42 };
// The race stance (1.1.1): the Locker poses read well up close, but from the chase camera, on a slope, they read
// nearly upright. With race = 1 the body goes lower and leans further forward: `base` always, `crouch` and `tuck` per
// unit of those channels, with their own limits. setRace() changes them (studio tuning).
// The poles (tx, tz: tip target) go back and out, and in the race they keep their length (see solve), so the tips
// trail behind, off the snow; a crouch brings them in along the body. User-approved 2026-12-12 ("B" stance, poles back).
// The deepest checked: 0 knee-in-jacket frames on the 12 recordings, 8 riders, every frame (a deeper "C" put the knees
// in the jacket; a forward-lean limit of 1.15 did too for bulky tops in a crouched carve, so it is 1.1).
export const RACE = {
  base: { py: -0.09, pz: 0.05, lean: 0.22, tx: 0.3, tz: -1.7 },
  crouch: { py: -0.08, pz: 0.03, lean: 0.25, tx: -0.25 },
  tuck: { py: -0.03, lean: 0.12, hx: -0.05, hy: -0.05 },
  py: 0.55, lean: 1.1,
};
let D_RACE = delta(RACE.base), D_RACE_C = delta(RACE.crouch), D_RACE_T = delta(RACE.tuck);
export function setRace(o) {
  for (const k in o) RACE[k] = typeof o[k] === 'object' ? { ...o[k] } : o[k];
  D_RACE = delta(RACE.base); D_RACE_C = delta(RACE.crouch); D_RACE_T = delta(RACE.tuck);
  return RACE;
}
const num = (v, d = 0) => (typeof v === 'number' && v === v ? v : d);
// channels -> body pose vector (out: Float64Array(NF)); returns out.
export function channelsToBody(ch, out = new Float64Array(NF)) {
  out.set(B_SKI);
  for (let k = 0; k < DRIVE.length; k++) { const w = num(ch[DRIVE[k][0]]); if (w) { const d = DRIVE[k][1]; for (let i = 0; i < NF; i++) out[i] += w * d[i]; } }
  const r = Math.min(1, Math.max(0, num(ch.race)));
  if (r) { const wc = r * num(ch.crouch), wt = r * num(ch.tuck); for (let i = 0; i < NF; i++) out[i] += r * D_RACE[i] + wc * D_RACE_C[i] + wt * D_RACE_T[i]; }
  out[F.py] = Math.min(LIM.py[1], Math.max(LIM.py[0] + r * (RACE.py - LIM.py[0]), out[F.py]));
  out[F.lean] = Math.min(LIM.lean[1] + r * (RACE.lean - LIM.lean[1]), Math.max(LIM.lean[0], out[F.lean]));
  out[F.lift] = num(ch.ground) >= 0.5 ? 0 : Math.max(0, Math.min(out[F.lift], out[F.py] - 0.1 - ANKLE_ON_SKI.y - LIM.hipToAnkle));
  return out;
}

/* ---------------- allocation-free helpers ---------------- */
const _qT = new THREE.Quaternion(), _qI = new THREE.Quaternion();
const _a = V(), _b = V(), _c = V(), _d = V(), _p = V(), _X = V(), _Y = V(), _Z = V(), _M = new THREE.Matrix4();
const AX = V(1, 0, 0), AY = V(0, 1, 0), AZ = V(0, 0, 1), ONE = V(1, 1, 1);
// Orient o so its local +Y points from e to s and it sits at s (same maths as math.js place()).
function placeTo(o, s, e, fwd) {
  _Y.subVectors(s, e).normalize();
  _Z.copy(fwd).addScaledVector(_Y, -fwd.dot(_Y)).normalize();
  _X.crossVectors(_Y, _Z);
  o.quaternion.setFromRotationMatrix(_M.makeBasis(_X, _Y, _Z));
  o.position.copy(s);
}
// Two-bone IK into out (same maths as math.js ik()).
function ikTo(out, R, T, L1, L2, pole) {
  _d.subVectors(T, R); const len = Math.min(_d.length(), L1 + L2 - 1e-4); _d.normalize();
  const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + len * len - L2 * L2) / (2 * L1 * len), -1, 1));
  _p.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
  return out.copy(R).addScaledVector(_d, Math.cos(a) * L1).addScaledVector(_p, Math.sin(a) * L1);
}
const LEG = [0.37, 0.45], ARM = [0.29, 0.27], LEG_MAX = 0.37 + 0.45 - 0.004, ARM_MAX = 0.29 + 0.27 - 0.004;
const ANKLE_ON_SKI = V(0, 0.155, -0.01); // the ankle in the ski's frame: the boot is fixed to the ski

/* ---------------- build ---------------- */
// Build the rider once. opts.pose: the Locker pose (or a channel set) the geometry and prints are made in
// (default 'Ski stance'; the Locker builds in its own pose so the look matches buildRider exactly).
export function buildRig(look, opts = {}) {
  PATS.on = true;
  const B = bodyOf(look), pose = opts.pose ?? 'Ski stance';
  const ch0 = typeof pose === 'string' ? (PRESETS[pose] || PRESETS['Ski stance']) : pose;
  const rig = {
    look, B, root: new THREE.Group(), body: new Float64Array(NF), ch: {}, sides: [], hoodie: look.top.id === 'hoodie',
    pelvis: V(), head: V(), qC: new THREE.Quaternion(), qH: new THREE.Quaternion(), qRY: new THREE.Quaternion(), qHRY: new THREE.Quaternion(), qHead: new THREE.Quaternion(),
    mC: new THREE.Matrix4(), fwdC: V(), fwdRY: V(), fwdH: V(), neckTop: V(), neckBot: V(), report: { legReach: 0, armReach: 0, pelvisDrop: 0 },
  };
  const skiHalfW = (SKI[look.skis.id] || SKI.allmtn).w / 2;
  for (const side of [-1, 1]) rig.sides.push({ side, skiHalfW, hip: V(), knee: V(), ankle: V(), skiPos: V(), qS: new THREE.Quaternion(), shoulder: V(), elbow: V(), hand: V(), top: V(), tip: V(), dir: V(), pole: V() });
  for (const k of CH_KEYS) rig.ch[k] = num(ch0[k], k === 'angulation' ? 0.45 : 0);
  channelsToBody(rig.ch, rig.body);
  solve(rig, 0);
  const root = rig.root, bp = rig.body, P = rig.pelvis;
  const pc = cw(look, 'bottom'), skiPants = look.bottom.id === 'ski', onesie = look.bottom.id === 'onesie', jacket = look.top.id === 'jacket', tc = cw(look, 'top');
  PATS.top = patSpec(look, 'top', bp[F.py] + (jacket ? -0.075 : -0.13));
  PATS.bottom = patSpec(look, 'bottom', 0.12);
  PATS.gloves = patSpec(look, 'gloves', 0);
  PATS.boots = patSpec(look, 'boots', 0.04);
  const TF = k => (PATS.top ? PC(PATS.top) : col(tc[k]));
  const chest = new THREE.Group(); root.add(chest); rig.chest = chest;
  PATS.slot = 'top'; chest.add(bTorso(look));
  PATS.slot = 'bottom';
  const pp = pantsPaint(look, 3);
  const hips = new THREE.Group(); root.add(hips); rig.hips = hips;
  const hipW = rs => rs.map(r => ({ ...r, rx: r.rx * B.hip }));
  hips.add(mesh(bl(hipW([
    { y: -0.215, rx: 0.17, rz: 0.118, z: -0.006 },
    { y: -0.15, rx: 0.186, rz: 0.13, z: -0.008 },
    { y: -0.06, rx: 0.188, rz: 0.132, z: -0.008 },
    { y: 0.06, rx: 0.18, rz: 0.12, z: -0.006 }])), onesie ? pc.hip : pp));
  if (onesie) {
    const tail = mesh(ico(0.044, 0.042, 0.036, 0), pc.tail); tail.position.set(0, -0.12, -0.15); hips.add(tail);
  } else {
    const beltC = skiPants && pc.band ? (look.bottom.cw === 0 ? '#e3a72f' : pc.band) : '#2a2d33';
    hips.add(mesh(bl(hipW([{ y: -0.112, rx: 0.194, rz: 0.137, z: -0.008 }, { y: -0.072, rx: 0.194, rz: 0.137, z: -0.008 }]), { capTop: false, capBot: false }), beltC, 'hard'));
    hips.add(mesh(box(0.06, 0.05, 0.014, 0, -0.092, 0.132), shade(beltC, 0.8), 'hard'));
  }
  for (const S of rig.sides) {
    const side = S.side;
    const thighL = S.hip.distanceTo(S.knee), shinL = S.knee.distanceTo(S.ankle);
    PATS.slot = 'bottom';
    const thigh = new THREE.Group();
    thigh.add(mesh(limb(thighL, scaleRings(skiPants ? [{ t: -0.04, rx: 0.084, rz: 0.09 }, { t: 0.35, rx: 0.09, rz: 0.094 }, { t: 1.1, rx: 0.084, rz: 0.088 }] : [{ t: -0.04, rx: 0.09, rz: 0.096 }, { t: 0.35, rx: 0.098, rz: 0.102 }, { t: 1.1, rx: 0.092, rz: 0.096 }], B.leg), 8, { phase: BP, n: 6, capTop: false, capBot: true }), pantsPaint(look, side * 5)));
    if (!skiPants && !onesie) { thigh.add(mesh(box(0.032, 0.11, 0.09, side * 0.094 * B.leg, -0.55 * thighL, 0), pc.pocket)); thigh.add(mesh(box(0.038, 0.024, 0.096, side * 0.097 * B.leg, -0.55 * thighL + 0.055, 0), shade(pc.pocket, 0.88))); }
    root.add(thigh); S.thigh = thigh; S.thighL = thighL;
    const ch = vFront(0.032);
    const shin = new THREE.Group();
    const shinRings = skiPants
      ? [{ t: -0.1, rx: 0.084, rz: 0.088 }, { t: 0.3, rx: 0.085, rz: 0.09, dy: ch }, { t: 0.4, rx: 0.086, rz: 0.091, dy: ch }, { t: 0.84, rx: 0.088, rz: 0.093 }]
      : [{ t: -0.1, rx: 0.09, rz: 0.094 }, { t: 0.75, rx: 0.11, rz: 0.115 }, { t: 1.12, rx: 0.122, rz: 0.127 }];
    const shinPaint = skiPants && pc.lower ? zones([col(pc.lower), col(pc.band), col(pc.base)], col(pc.base)) : pantsPaint(look, side * 7 + 2);
    shin.add(mesh(limb(shinL, scaleRings(shinRings, B.leg), 8, { phase: BP, n: 6, capTop: true, capBot: false }), shinPaint));
    root.add(shin); S.shin = shin; S.shinL = shinL;
    // foot: the ski and the boot on it move together, so the boot can never slide on the ski
    const foot = new THREE.Group(); root.add(foot); S.foot = foot;
    PATS.slot = 'boots'; const boot = bBoot(look, ANKLE_ON_SKI, 0); foot.add(boot); S.cuff = boot.children[boot.children.length - 1];
    PATS.slot = 'skis'; const sk = ski(look, 0, 0); foot.add(sk); S.ski = sk;
    PATS.slot = 'top';
    const upper = new THREE.Group();
    upper.add(mesh(limb(S.shoulder.distanceTo(S.elbow), scaleRings([{ t: -0.24, rx: 0.07, rz: 0.08 }, { t: 0.25, rx: 0.077, rz: 0.074 }, { t: 1.0, rx: 0.063, rz: 0.06 }], B.arm), 8, { phase: BP, n: 6, capBot: true }), TF('sleeve')));
    root.add(upper); S.upper = upper;
    const puff = new THREE.Group();
    puff.add(mesh(bl(scaleRings([{ y: -0.05, rx: 0.05, rz: 0.047 }, { y: -0.022, rx: 0.061, rz: 0.058 }, { y: 0.022, rx: 0.061, rz: 0.058 }, { y: 0.05, rx: 0.05, rz: 0.047 }], B.arm)), TF('sleeve')));
    root.add(puff); S.puff = puff;
    const fore = new THREE.Group();
    const cuffC = jacket ? col(tc.trim) : shade(tc.sleeve, 0.82);
    fore.add(mesh(limb(S.elbow.distanceTo(S.hand), scaleRings([{ t: 0, rx: 0.063, rz: 0.06 }, { t: 0.8, rx: 0.061, rz: 0.058 }, { t: 1.0, rx: 0.061, rz: 0.058 }], B.arm), 8, { phase: BP, n: 6, capTop: true }), zones([cuffC, TF('sleeve')], cuffC)));
    root.add(fore); S.fore = fore;
    PATS.slot = 'gloves'; const gl = bGlove(look, side); if (B.hand !== 1) gl.scale.setScalar(B.hand); root.add(gl); S.glove = gl;
    // pole: built straight down from the grip; setPose aims it and stretches only the shaft to the tip
    PATS.slot = 'poles'; const pl = pole(look, V(0, -0.07, 0), V(0, -S.poleL, 0), 4); root.add(pl);
    S.poleG = pl.children[0]; S.poleShaft = S.poleG.children[0]; S.poleBasket = S.poleG.children[2]; S.poleL0 = S.poleL;
    S.poleG.position.set(0, 0, 0); S.poleG.quaternion.identity();
  }
  PATS.head = patSpec(look, 'head', rig.head.y - 0.07);
  const head = bHead(look); root.add(head); rig.headG = head; rig.hairPivot = head.userData.hairPivot || null;
  PATS.slot = head.userData.neckSlot; const neckG = new THREE.Group();
  rig.neckL0 = rig.neckTop.distanceTo(rig.neckBot);
  neckG.add(mesh(limb(rig.neckL0, [{ t: -0.15, rx: 0.064, rz: 0.066 }, { t: 1.0, rx: 0.062, rz: 0.064 }], 8, { phase: BP, n: 6, capTop: false, capBot: false }), head.userData.neckCol));
  root.add(neckG); rig.neckG = neckG; rig.neck = neckG.children[0];
  apply(rig);
  bakePat(root);
  PATS.slot = '';
  root.userData.head = rig.head;
  return rig;
}

/* ---------------- pose ---------------- */
// Solve the joints from rig.body and the lean/twist/edge channels (all into preallocated vectors).
function solve(rig, t) {
  const bp = rig.body, ch = rig.ch, B = rig.B;
  const lean = num(ch.lean), ang = num(ch.angulation, 0.45), brace = num(ch.brace), twist = num(ch.twist), chatter = num(ch.chatter);
  const judder = chatter ? Math.sin(t * 102) * chatter : 0; // ~16 Hz: the race's +1.7 rad per frame at 60 fps, per second here
  const legRoll = -lean, upRoll = -lean * (1 - ang), hipRoll = -lean * (1 - 0.5 * ang);
  const upYaw = -twist * brace, hipYaw = upYaw * 0.4;
  // orientations
  const qA = rig.qRY, qB = rig.qHRY;
  qA.setFromAxisAngle(AZ, upRoll); _qT.setFromAxisAngle(AY, upYaw); qA.multiply(_qT);
  qB.setFromAxisAngle(AZ, hipRoll); _qT.setFromAxisAngle(AY, hipYaw); qB.multiply(_qT);
  rig.qC.copy(qA); _qT.setFromAxisAngle(AX, bp[F.lean]); rig.qC.multiply(_qT);
  rig.qH.copy(qB); _qT.setFromAxisAngle(AX, bp[F.lean] * 0.55); rig.qH.multiply(_qT);
  rig.qHead.setFromAxisAngle(AZ, upRoll * 0.5); _qT.setFromAxisAngle(AY, upYaw * 0.7); rig.qHead.multiply(_qT); _qT.setFromAxisAngle(AX, bp[F.head]); rig.qHead.multiply(_qT);
  // pelvis: the body inclines into the turn about the line between the skis on the snow
  const P = rig.pelvis.set(bp[F.px], bp[F.py] + judder * 0.006, bp[F.pz]);
  if (legRoll) { _qT.setFromAxisAngle(AZ, legRoll); P.applyQuaternion(_qT); }
  // skis on the snow, along the root; tipped onto the edge on the lean side (the edge stays on the snow)
  const edge = lean + judder * 0.04, sgn = edge >= 0 ? 1 : -1;
  let drop = 0;
  for (const S of rig.sides) {
    const s = S.side, zs = bp[F.az] + 0.01, piv = s * bp[F.ax] + sgn * S.skiHalfW;
    S.qS.setFromAxisAngle(AZ, -edge);
    S.skiPos.set(s * bp[F.ax] - piv, 0, 0).applyQuaternion(S.qS); S.skiPos.x += piv; S.skiPos.y += bp[F.lift]; S.skiPos.z = zs;
    S.ankle.copy(ANKLE_ON_SKI).applyQuaternion(S.qS).add(S.skiPos);
    S.hip.set(s * 0.09 * B.hipX, -0.1, 0).applyQuaternion(qB).add(P);
    // keep the boots reachable: if a leg can't reach its ski, the hips come down (never the skis up)
    _a.subVectors(S.hip, S.ankle); const h2 = _a.x * _a.x + _a.z * _a.z;
    if (h2 + _a.y * _a.y > LEG_MAX * LEG_MAX) drop = Math.max(drop, h2 < LEG_MAX * LEG_MAX ? _a.y - Math.sqrt(LEG_MAX * LEG_MAX - h2) : _a.y);
  }
  rig.report.pelvisDrop = drop;
  if (drop) { P.y -= drop; for (const S of rig.sides) S.hip.y -= drop; }
  rig.mC.compose(P, rig.qC, ONE);
  rig.fwdC.copy(AZ).applyQuaternion(rig.qC); rig.fwdRY.copy(AZ).applyQuaternion(qA); rig.fwdH.copy(AZ).applyQuaternion(qB);
  let legErr = 0, armErr = 0;
  for (const S of rig.sides) {
    const s = S.side;
    _c.set(s * 0.15, 0, 1).applyQuaternion(S.qS);
    ikTo(S.knee, S.hip, S.ankle, LEG[0], LEG[1], _c);
    legErr = Math.max(legErr, S.knee.distanceTo(S.ankle) - LEG[1]);
    S.shoulder.set(s * 0.168 * B.shoulder, 0.41, -0.005).applyMatrix4(rig.mC);
    S.hand.set(s * bp[F.hx], bp[F.hy], bp[F.hz]).applyQuaternion(rig.qC).add(P);
    _a.subVectors(S.hand, S.shoulder); const ad = _a.length();
    if (ad > ARM_MAX) S.hand.copy(S.shoulder).addScaledVector(_a, ARM_MAX / ad);
    S.pole.set(s * bp[F.ex], bp[F.ey], bp[F.ez]).applyQuaternion(qA);
    ikTo(S.elbow, S.shoulder, S.hand, ARM[0], ARM[1], S.pole);
    armErr = Math.max(armErr, S.elbow.distanceTo(S.hand) - ARM[1]);
    S.dir.subVectors(S.hand, S.elbow).normalize();
    // pole: grip in the hand, tip toward its target; shortened only where the tip would go under the snow
    S.top.copy(S.hand).addScaledVector(S.dir, 0.06); _a.set(0, 0.07, 0).applyQuaternion(qA); S.top.add(_a);
    S.tip.set(s * bp[F.tx], -bp[F.py], bp[F.tz]).applyQuaternion(qA).add(P); // tip target, relative to the pelvis
    _a.subVectors(S.tip, S.top); let L = _a.length();
    if (S.tip.y < 0 && S.top.y > 0) { const k = S.top.y / (S.top.y - S.tip.y); L *= k; S.tip.copy(S.top).addScaledVector(_a, k); }
    // race (1.1.1): the pole keeps its own length and only points at the target, so with the target far behind on
    // the snow the tip trails behind, off the snow (held back, as a racer carries them); still never under the snow.
    const rr = rig.ch.race;
    if (rr && S.poleL0) {
      const Lr = L + (S.poleL0 - L) * rr; _a.subVectors(S.tip, S.top).normalize(); S.tip.copy(S.top).addScaledVector(_a, Lr); L = Lr;
      if (S.tip.y < 0 && S.top.y > 0) { const k = S.top.y / (S.top.y - S.tip.y); L *= k; S.tip.copy(S.top).addScaledVector(_a, L); }
    }
    S.poleL = L;
  }
  rig.report.legReach = legErr; rig.report.armReach = armErr;
  // head and neck
  rig.neckTop.set(0, 0.545, 0.012).applyMatrix4(rig.mC);
  rig.head.set(bp[F.ox], bp[F.oy], bp[F.oz]).applyQuaternion(qA).add(rig.neckTop);
  rig.neckTop.set(0, -0.06, 0).applyQuaternion(rig.qHead).add(rig.head);
  rig.neckBot.set(0, 0.47, -0.004).applyMatrix4(rig.mC);
}

// Move the built segments to the solved joints.
function apply(rig) {
  const bp = rig.body;
  rig.chest.position.copy(rig.pelvis); rig.chest.quaternion.copy(rig.qC);
  rig.hips.position.copy(rig.pelvis); rig.hips.quaternion.copy(rig.qH);
  for (const S of rig.sides) {
    placeTo(S.thigh, S.hip, S.knee, rig.fwdH);
    _b.copy(AZ).applyQuaternion(S.qS); placeTo(S.shin, S.knee, S.ankle, _b);
    S.foot.position.copy(S.skiPos); S.foot.quaternion.copy(S.qS);
    // boot cuff follows the shin (angle in the ski's frame)
    _a.subVectors(S.knee, S.skiPos); _qI.copy(S.qS).invert(); _a.applyQuaternion(_qI);
    S.cuff.rotation.x = Math.atan2(_a.z - ANKLE_ON_SKI.z, _a.y - ANKLE_ON_SKI.y);
    placeTo(S.upper, S.shoulder, S.elbow, rig.fwdC);
    _a.subVectors(S.elbow, S.shoulder).normalize(); _b.subVectors(S.hand, S.elbow).normalize();
    _c.copy(_a).add(_b).normalize(); _d.copy(S.elbow).sub(_c); _p.copy(_a).sub(_b); _p.z += 1e-3;
    placeTo(S.puff, S.elbow, _d, _p);
    placeTo(S.fore, S.elbow, S.hand, rig.fwdRY);
    _a.copy(S.hand).addScaledVector(S.dir, -0.02); _b.copy(S.hand).add(S.dir); _c.set(S.side * 0.2, 0.3, 1).applyQuaternion(rig.qRY);
    placeTo(S.glove, _a, _b, _c);
    placeTo(S.poleG, S.top, S.tip, AZ);
    S.poleShaft.scale.y = S.poleL / S.poleL0; S.poleBasket.position.y = -(S.poleL - 0.09);
  }
  rig.headG.position.copy(rig.head); rig.headG.quaternion.copy(rig.qHead);
  if (rig.hairPivot) rig.hairPivot.rotation.x = bp[F.hair] + (rig.hoodie ? 0.35 : 0);
  placeTo(rig.neckG, rig.neckTop, rig.neckBot, rig.fwdRY);
  rig.neck.scale.y = rig.neckTop.distanceTo(rig.neckBot) / rig.neckL0;
}

// Pose the rig from the race's channels (any missing channel is 0; angulation defaults to 0.45) and, if given,
// the root placement px, py, pz, yaw, pitch, roll (Euler YXZ, as the race view sets it). ch.t (seconds) drives the
// chatter judder. No allocations.
export function setPose(rig, ch) {
  const c = rig.ch;
  for (let i = 0; i < CH_KEYS.length; i++) { const k = CH_KEYS[i]; c[k] = num(ch[k], k === 'angulation' ? 0.45 : 0); }
  channelsToBody(c, rig.body);
  solve(rig, num(ch.t));
  apply(rig);
  if (typeof ch.px === 'number') {
    rig.root.position.set(ch.px, num(ch.py), num(ch.pz));
    rig.root.rotation.set(num(ch.pitch), num(ch.yaw), num(ch.roll), 'YXZ');
  }
  return rig;
}
