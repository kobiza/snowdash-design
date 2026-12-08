/* Swish Run rider kit (parts): torso, head, goggles, gloves, boots, skis, poles (block style)
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';
import { V, TAU, hash3, vnoise, col, shade, mix, loft, limb, GB, box, ico, cyl, place } from './math.js';
import { PC, PATS, mesh } from './paint.js';
import { cw, allowed, firstAllowed } from './catalog.js';

export const GEARDARK = '#1b1d22';

// Bodies: the same parts with other proportions, so every gear item fits both. Man is all 1 (the original sizes).
// shoulder/chest/waist/hip: torso width at those heights; hipX: leg spacing; leg/arm: limb thickness; hand: glove size.
export const BODIES = {
  man: { shoulder: 1, chest: 1, waist: 1, hip: 1, hipX: 1, leg: 1, arm: 1, hand: 1 },
  woman: { shoulder: 0.86, chest: 0.94, waist: 0.86, hip: 0.95, hipX: 0.96, leg: 0.96, arm: 0.86, hand: 0.9 },
};
export const bodyOf = look => BODIES[look.body && look.body.id] || BODIES.man;
// Width factor along the torso (chest-local y): hip below the hem, waist, chest, shoulder, then 1 at the collar.
export function fitX(B, y) {
  const K = [[-0.035, B.hip], [0.1, B.waist], [0.29, B.chest], [0.44, B.shoulder], [0.53, 1]];
  if (y <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) if (y <= K[i + 1][0]) { const t = (y - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[i][1] + (K[i + 1][1] - K[i][1]) * t; }
  return 1;
}
export const scaleRings = (rs, k) => (k === 1 ? rs : rs.map(r => ({ ...r, rx: r.rx * k, rz: r.rz * k })));

export function pantsPaint(look, off = 0) {
  const c = cw(look, 'bottom');
  if (PATS.on && c.pat) return () => PC(PATS.bottom);
  if (!c.camo) return () => c.base;
  return ctr => {
    const s = 0.06, q = vnoise(ctr.x / s + off, ctr.y / s + off * 2, ctr.z / s) * 0.7 + vnoise(ctr.x / (s / 2) + 9, ctr.y / (s / 2), ctr.z / (s / 2) + off) * 0.3;
    return q < 0.38 ? c.camo[1] : q < 0.52 ? c.camo[0] : q < 0.64 ? c.camo[2] : c.camo[3];
  };
}

// Ski shapes: length, waist width, sidecut, tip rise/length, tail rise/length.
export const SKI = {
  allmtn: { L: 1.65, w: 0.074, sc: 0.03, tip: 0.1, tipL: 0.23, tail: 0.02, tailL: 0.1 },
  twin: { L: 1.65, w: 0.08, sc: 0.026, tip: 0.1, tipL: 0.22, tail: 0.085, tailL: 0.2, twin: true },
  race: { L: 1.78, w: 0.064, sc: 0.034, tip: 0.065, tipL: 0.18, tail: 0.012, tailL: 0.08 },
  powder: { L: 1.72, w: 0.108, sc: 0.026, tip: 0.13, tipL: 0.38, tail: 0.05, tailL: 0.2 },
  park: { L: 1.55, w: 0.086, sc: 0.012, tip: 0.08, tipL: 0.2, tail: 0.075, tailL: 0.2, twin: true },
  retro: { L: 1.8, w: 0.07, sc: 0.008, tip: 0.13, tipL: 0.22, tail: 0.0, tailL: 0.05, point: true },
};
export function ski(look, x, zc) {
  const c = cw(look, 'skis'), S = SKI[look.skis.id] || SKI.allmtn;
  const k = S.L / 1.65, z0 = -0.72 * k, z1 = 0.93 * k, N = 32, b = new GB(), st = [];
  const sp = PATS.on && c.pat ? { ...c.pat, axis: c.pat.axis || 1, local: true } : null;
  if (sp) sp.base = sp.axis === 2 ? -z1 : z0;
  for (let i = 0; i <= N; i++) {
    const z = z0 + (z1 - z0) * i / N;
    const u = z > 0.1 ? (z - 0.1) / (z1 - 0.1) : (z - 0.1) / (0.1 - z0);
    let w = S.w + S.sc * Math.min(1, u * u);
    if (S.point && z > z1 - 0.22) w *= Math.max(0.06, (z1 - z) / 0.22);
    else if (z > z1 - 0.07) w *= 0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - ((z - (z1 - 0.07)) / 0.07) ** 2));
    if (z < z0 + 0.06) w *= 0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - (((z0 + 0.06) - z) / 0.06) ** 2));
    let y = 0;
    if (z > z1 - S.tipL) y += S.tip * ((z - (z1 - S.tipL)) / S.tipL) ** 2;
    if (z < z0 + S.tailL) y += S.tail * (((z0 + S.tailL) - z) / S.tailL) ** 2;
    const t = 0.006 + 0.014 * (1 - Math.min(1, Math.abs(u) ** 3));
    st.push({ z, w, y, t });
  }
  const P = (s, xx, top) => V(xx, s.y + (top ? s.t : 0), s.z);
  for (let i = 0; i < N; i++) {
    const a = st[i], d = st[i + 1];
    const xs = s => [-s.w / 2, -s.w * 0.17, s.w * 0.17, s.w / 2];
    const xa = xs(a), xd = xs(d);
    for (let q = 0; q < 3; q++) b.quad(P(a, xa[q], 1), P(a, xa[q + 1], 1), P(d, xd[q + 1], 1), P(d, xd[q], 1), V(0, 1, 0));
    b.quad(P(a, xa[0], 0), P(a, xa[3], 0), P(d, xd[3], 0), P(d, xd[0], 0), V(0, -1, 0));
    b.quad(P(a, xa[0], 0), P(d, xd[0], 0), P(d, xd[0], 1), P(a, xa[0], 1), V(-1, 0, 0));
    b.quad(P(a, xa[3], 0), P(d, xd[3], 0), P(d, xd[3], 1), P(a, xa[3], 1), V(1, 0, 0));
  }
  const tipZ = z1 - S.tipL * 0.55, tailZ = z0 + S.tailL * 0.55;
  const paint = (ctr, n) => {
    if (n.y < -0.5) return '#2a2d33';
    if (n.y < 0.5) return c.edge;
    const z = ctr.z, rel = Math.abs(ctr.x);
    if (z > tipZ || (S.twin && z < tailZ)) return c.tip;
    if (!sp && rel < 0.012 && z > -0.45 * k && z < tipZ - 0.06) return c.stripe;
    if (z > tipZ - 0.24 && z < tipZ - 0.19) return c.stripe;
    return sp ? PC(sp) : c.base;
  };
  const g = new THREE.Group();
  g.add(mesh(b.geo(), paint, 'hard'));
  g.add(mesh(box(0.07, 0.03, 0.07, 0, 0.03, 0.2), GEARDARK, 'hard'));
  g.add(mesh(box(0.075, 0.045, 0.09, 0, 0.035, -0.17), GEARDARK, 'hard'));
  g.add(mesh(box(0.076, 0.012, 0.02, 0, 0.05, -0.13), c.stripe, 'hard'));
  g.position.set(x, 0, zc);
  return g;
}

export function pole(look, hand, tip, segs = 6) {
  const g = new THREE.Group();
  const top = hand.clone().add(V(0, 0.07, 0));
  const L = top.distanceTo(tip);
  const pc = cw(look, 'poles');
  const shaft = new THREE.Group(); shaft.add(mesh(cyl(0.011, 0.008, L, segs), pc.shaft, 'hard'));
  shaft.add(mesh(cyl(0.019, 0.017, 0.15, segs === 4 ? 4 : 7), pc.grip, 'hard'));
  const basket = mesh(cyl(0.045, 0.045, 0.012, segs === 4 ? 6 : 8), pc.basket, 'hard'); basket.position.y = -(L - 0.09); shaft.add(basket);
  place(shaft, top, tip); g.add(shaft);
  return g;
}


/* =====================================================================
   Block style: chamfered boxes, colour zones follow the geometry edges.
   ===================================================================== */
export const BP = TAU / 16;
export const bl = (rings, o = {}) => loft(rings, 8, { phase: BP, n: 6, ...o });
export const bandOf = i => Math.floor(i / 16);
export const colOf = i => Math.floor((i % 16) / 2);
export const zones = (cols, fallback) => (ctr, n, i) => cols[Math.min(bandOf(i), cols.length - 1)] ?? fallback;
export const vFront = k => a => k * Math.max(0, Math.cos(a));

export function bTorso(look) {
  const jacket = look.top.id === 'jacket', c = cw(look, 'top');
  const F = k => (PATS.top ? PC(PATS.top) : col(c[k]));
  const g = new THREE.Group(), B = bodyOf(look), fit = rs => rs.map(r => ({ ...r, rx: r.rx * fitX(B, r.y) }));
  if (jacket) {
    const rings = fit([
      { y: -0.075, rx: 0.2, rz: 0.15, z: 0.012 },
      { y: -0.035, rx: 0.202, rz: 0.152, z: 0.01 },
      { y: 0.08, rx: 0.19, rz: 0.14, z: 0.006 },
      { y: 0.29, rx: 0.197, rz: 0.138, dy: vFront(-0.075) },
      { y: 0.44, rx: 0.212, rz: 0.13 },
      { y: 0.5, rx: 0.165, rz: 0.1 },
      { y: 0.53, rx: 0.09, rz: 0.08 },
    ]);
    const body = F('body'), top = F('top');
    g.add(mesh(bl(rings, { seed: 21 }), zones([shade(c.body, 0.82), body, body, top, top, top], top)));
    const front = y => { for (let i = 0; i < rings.length - 1; i++) { const a = rings[i], b = rings[i + 1]; if (y >= a.y && y <= b.y) { const fa = a.rz * 0.985 + (a.z || 0), fb = b.rz * 0.985 + (b.z || 0); return fa + (fb - fa) * (y - a.y) / (b.y - a.y); } } return rings[0].rz; };
    const zb = new GB();
    for (let y = -0.075; y < 0.5; y += 0.05) { const y2 = Math.min(0.5, y + 0.05); zb.quad(V(-0.008, y, front(y) + 0.004), V(0.008, y, front(y) + 0.004), V(0.008, y2, front(y2) + 0.004), V(-0.008, y2, front(y2) + 0.004), V(0, 0, 1)); }
    g.add(mesh(zb.geo(), c.zip, 'hard'));
    for (const s of [-1, 1]) { const z = mesh(box(0.009, 0.12, 0.006, 0, 0, 0), c.zip, 'hard'); z.position.set(s * 0.1, 0.13, front(0.13) + 0.002); z.rotation.z = s * 0.55; g.add(z); }
    g.add(mesh(bl([{ y: 0.47, rx: 0.124, rz: 0.112 }, { y: 0.52, rx: 0.122, rz: 0.11 }, { y: 0.537, rx: 0.122, rz: 0.11 }], { capTop: false, capBot: false }), zones([top, col(c.trim)])));
  } else if (look.top.id === 'onesie') {
    // Costume onesie (panda): a plush one-piece with no hem, a long body that runs into the costume pants' hips,
    // a black yoke over the shoulders (lower at the back, like a panda's shoulder band) and a front zip.
    const rings = fit([
      { y: -0.13, rx: 0.2, rz: 0.15 }, { y: -0.08, rx: 0.202, rz: 0.152 }, { y: 0.06, rx: 0.194, rz: 0.146 },
      { y: 0.3, rx: 0.202, rz: 0.146 }, { y: 0.37, rx: 0.206, rz: 0.142 }, { y: 0.44, rx: 0.21, rz: 0.135 }, { y: 0.5, rx: 0.158, rz: 0.105 }, { y: 0.53, rx: 0.09, rz: 0.08 },
    ]);
    const body = F('body'), yoke = col(c.yoke);
    g.add(mesh(bl(rings, { seed: 23 }), (ctr, n, i) => { const b = bandOf(i); return b >= 4 || (b === 3 && n.z < 0.35) ? yoke : body; }));
    g.add(mesh(box(0.014, 0.4, 0.008, 0, 0.12, 0.149), shade(c.body, 0.86), 'hard'));
    g.add(mesh(bl([{ y: 0.47, rx: 0.124, rz: 0.112 }, { y: 0.532, rx: 0.12, rz: 0.108 }], { capTop: false, capBot: false }), yoke));
  } else {
    const rings = fit([
      { y: -0.13, rx: 0.2, rz: 0.15 }, { y: -0.08, rx: 0.2, rz: 0.15 }, { y: 0.06, rx: 0.19, rz: 0.142 },
      { y: 0.3, rx: 0.2, rz: 0.145 }, { y: 0.44, rx: 0.205, rz: 0.135 }, { y: 0.5, rx: 0.155, rz: 0.105 }, { y: 0.53, rx: 0.09, rz: 0.08 },
    ]);
    const b2 = k => (PATS.top ? PC(PATS.top) : c.body2 ? mix(c.body2, c.body, k) : col(c.body));
    g.add(mesh(bl(rings, { seed: 22 }), zones([shade(c.body, 0.84), b2(0), b2(0.45), b2(0.8), b2(1), b2(1)], b2(1))));
    g.add(mesh(box(0.22, 0.11, 0.022, 0, 0.04, 0.142, v => { if (v.y > 0) v.x *= 0.8; }), PATS.top ? col(c.hood) : shade(c.body2 ? c.body2 : c.body, 0.9)));
    const hood = mesh(bl([{ y: -0.08, rx: 0.11, rz: 0.035 }, { y: 0.08, rx: 0.12, rz: 0.04 }]), c.hood); hood.position.set(0, 0.43, -0.16); hood.rotation.x = -0.25; g.add(hood);
    g.add(mesh(bl([{ y: 0.48, rx: 0.124, rz: 0.112 }, { y: 0.532, rx: 0.12, rz: 0.108 }], { capTop: false, capBot: false }), c.hood));
    for (const s of [-1, 1]) g.add(mesh(box(0.009, 0.12, 0.009, s * 0.035, 0.42, 0.14), '#ece2c8', 'hard'));
  }
  return g;
}

// A curved shell that follows the block head (superellipse n=6) across a list of angles (degrees, 0 = front).
// d0/d1: inner/outer offset from the head surface; top/bot(u): edge heights, u = -1..1 across the whole angle list.
export const se6 = v => Math.sign(v) * Math.pow(Math.abs(v), 1 / 3);
// R(y, angleDeg) gives the radii the shell sits on at that height and angle.
export function arcShell(angs, i0, i1, d0, d1, top, bot, R) {
  const b = new GB(), N = angs.length - 1, U = k => k / N * 2 - 1;
  const P = (k, d, y) => { const a = angs[k] * Math.PI / 180, r = R(y, angs[k]); return V(se6(Math.sin(a)) * (r.rx + d), y, se6(Math.cos(a)) * (r.rz + d)); };
  for (let k = i0; k < i1; k++) {
    const m = (angs[k] + angs[k + 1]) / 360 * Math.PI, out = V(Math.sin(m), 0, Math.cos(m));
    const t0 = top(U(k)), t1 = top(U(k + 1)), b0 = bot(U(k)), b1 = bot(U(k + 1));
    b.quad(P(k, d1, b0), P(k + 1, d1, b1), P(k + 1, d1, t1), P(k, d1, t0), out);
    b.quad(P(k, d0, b0), P(k + 1, d0, b1), P(k + 1, d0, t1), P(k, d0, t0), out.clone().negate());
    b.quad(P(k, d0, t0), P(k + 1, d0, t1), P(k + 1, d1, t1), P(k, d1, t0), V(0, 1, 0));
    b.quad(P(k, d0, b0), P(k + 1, d0, b1), P(k + 1, d1, b1), P(k, d1, b0), V(0, -1, 0));
  }
  for (const [k, s] of [[i0, -1], [i1, 1]]) {
    const a = angs[k] * Math.PI / 180, tg = V(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(s), t = top(U(k)), bb = bot(U(k));
    b.quad(P(k, d0, bb), P(k, d1, bb), P(k, d1, t), P(k, d0, t), tg);
  }
  return b.geo();
}
export const HEAD_RINGS = [{ y: -0.115, rx: 0.084, rz: 0.09 }, { y: -0.03, rx: 0.097, rz: 0.103 }, { y: 0.07, rx: 0.099, rz: 0.105 }, { y: 0.115, rx: 0.078, rz: 0.084 }];
export const headR = y => {
  const r = HEAD_RINGS; if (y <= r[0].y) return r[0];
  for (let i = 0; i < r.length - 1; i++) if (y <= r[i + 1].y) { const t = (y - r[i].y) / (r[i + 1].y - r[i].y); return { rx: r[i].rx + (r[i + 1].rx - r[i].rx) * t, rz: r[i].rz + (r[i + 1].rz - r[i].rz) * t }; }
  return r[r.length - 1];
};
// Goggle shapes: frame across all angles, lens panel (mirror shader) across l0..l1, nose notch at the centre.
export const GOG = {
  pano: { angs: [-84, -56, -28, 0, 28, 56, 84], l0: 1, l1: 5, H: 0.074, f: 0.009, depth: 0.02, tc: 0.12, bc: 0.22, notch: 0.02 },
  classic: { angs: [-82, -54, -25, 0, 25, 54, 82], l0: 1, l1: 5, H: 0.058, f: 0.015, depth: 0.018, tc: 0.25, bc: 0.4, notch: 0.016 },
  flat: { angs: [-83, -55, -21, 0, 21, 55, 83], l0: 1, l1: 5, H: 0.068, f: 0.01, depth: 0.027, tc: 0, bc: 0.05, notch: 0.026 },
};
// Headwear: one helmet (rounded shell, rim trim, two top ribs, a goggle clip at the back) and a beanie (folded cuff, lower at the back).
const HELMET_RINGS = [
  { y: -0.064, rx: 0.11, rz: 0.118, dy: vFront(0.092) }, { y: -0.054, rx: 0.112, rz: 0.12, dy: vFront(0.092) },
  { y: 0.02, rx: 0.115, rz: 0.123 }, { y: 0.08, rx: 0.11, rz: 0.117 }, { y: 0.122, rx: 0.09, rz: 0.096 }, { y: 0.143, rx: 0.054, rz: 0.06, dome: 0.006 }];
const backDrop = k => a => -k * Math.max(0, -Math.cos(a));
// Costume hood (panda): a plush hood over the whole head. The front of the two lower rings is lifted, which leaves
// a face opening from the brim down; the sides come down over the cheeks. A black lining (the same rings, mirrored
// so its faces point inward) fills the gap between hood and head. The goggles sit on the face, their strap over the hood.
const HOOD_RINGS = [
  { y: -0.165, rx: 0.1, rz: 0.116, dy: vFront(0.235) }, { y: -0.07, rx: 0.121, rz: 0.13, dy: vFront(0.155) },
  { y: 0.09, rx: 0.123, rz: 0.131 }, { y: 0.14, rx: 0.1, rz: 0.108 }, { y: 0.172, rx: 0.056, rz: 0.062, dome: 0.008 }];
export const HOOD_STRAP = { rx: 0.13, rz: 0.138 };
const BEANIE_RINGS = [
  { y: 0.046, rx: 0.115, rz: 0.122, dy: backDrop(0.066) }, { y: 0.088, rx: 0.116, rz: 0.123 }, { y: 0.09, rx: 0.108, rz: 0.115 },
  { y: 0.145, rx: 0.082, rz: 0.088 }, { y: 0.172, rx: 0.04, rz: 0.044 }];
export function bHead(look) {
  const g = new THREE.Group();
  // skin, face (clean / beard / moustache) and neck (none / gaiter / bandana) are separate slots.
  // A gaiter or bandana covers the lower face, so the beard, moustache and nose are not built under it.
  PATS.slot = 'skin';
  const sk = cw(look, 'skin'), nk = look.neck.id, nc = cw(look, 'neck');
  const cover = nk === 'gaiter' || nk === 'bandana';
  const skinC = col(sk.a);
  const jaw = nk === 'bandana' ? ((ctr, n, i) => (hash3(i, 3, 9) < 0.3 ? col(nc.b) : col(nc.a))) : null;
  g.add(mesh(bl(HEAD_RINGS), (ctr, n, i) => (bandOf(i) === 0 && cover ? (jaw ? jaw(ctr, n, i) : col(nc.a)) : skinC)));
  g.userData.neckCol = cover ? col(nc.a) : skinC;
  g.userData.neckSlot = cover ? 'neck' : 'skin';
  if (nk === 'bandana') {
    PATS.slot = 'neck';
    const b = new GB(), p1 = V(-0.075, -0.04, 0.106), p2 = V(0.075, -0.04, 0.106), p3 = V(0, -0.155, 0.098);
    b.tri(p1, p2, p3, V(0, 0, 1)); b.tri(p1.clone().setZ(0.098), p2.clone().setZ(0.098), p3.clone().setZ(0.09), V(0, 0, -1));
    g.add(mesh(b.geo(), (ctr, n, i) => (i % 2 ? col(nc.b) : col(nc.a))));
  }
  const hairC = cw(look, 'hair').a;
  if (!cover) {
    PATS.slot = 'face';
    // facial hair takes the hair colour; an option the body can't have (a beard on a woman) builds as clean shaven
    const fid = allowed(look, 'face', look.face.id) ? look.face.id : 'clean';
    if (fid === 'beard') g.add(mesh(arcShell([-100, -70, -36, 0, 36, 70, 100], 0, 6, -0.003, 0.011, u => -0.09 + 0.03 * Math.abs(u), u => -0.142 + 0.04 * u * u, headR), hairC));
    if (fid === 'goatee') g.add(mesh(arcShell([-34, -17, 0, 17, 34], 0, 4, -0.003, 0.011, u => -0.098 + 0.01 * Math.abs(u), u => -0.146 + 0.02 * u * u, headR), hairC));
    if (fid !== 'clean') g.add(mesh(box(0.07, 0.015, 0.02, 0, -0.072, headR(-0.07).rz * 0.97 + 0.01, v => { if (v.y < 0) v.x *= 1.15; }), shade(hairC, 0.9)));
    PATS.slot = 'skin';
    g.add(mesh(box(0.03, 0.036, 0.024, 0, -0.038, headR(-0.038).rz * 0.974 + 0.01, v => { if (v.y > 0) v.z -= 0.008; }), shade(sk.a, 0.95)));
  }
  // hair: a short band at the nape under the headwear (every style), plus the style's tail at the back.
  // Tails start below the helmet rim and the goggle strap, and hang clear of the jacket's back.
  PATS.slot = 'hair';
  g.add(mesh(arcShell([115, 145, 180, 215, 245], 0, 4, -0.002, 0.007, () => -0.025, u => -0.1 + 0.012 * u * u, headR), hairC));
  // Tails hang from a pivot at the tie point (userData.hairPivot); the pose swings it back (hairSwing), so the hair
  // clears the jacket's back in a deep stance and reads as motion.
  // Under a costume hood the hair is tucked in: only the nape band is built (and it sits inside the hood).
  const hood = look.head.id === 'hood';
  const hid = hood ? 'tucked' : allowed(look, 'hair', look.hair.id) ? look.hair.id : firstAllowed(look, 'hair'), tie = shade(hairC, 0.72);
  const piv = new THREE.Group(), HT = new THREE.Group(); piv.position.set(0, -0.075, -0.11); HT.position.set(0, 0.075, 0.11); piv.add(HT);
  const tail = (a, b, r0, r1) => { const t = new THREE.Group(); t.add(mesh(limb(a.distanceTo(b), [{ t: -0.05, rx: r0 * 0.85, rz: r0 * 0.72 }, { t: 0.3, rx: r0, rz: r0 * 0.82 }, { t: 1, rx: r1, rz: r1 * 0.85 }], 6, { phase: BP, n: 6 }), hairC)); return place(t, a, b); };
  if (hid === 'ponytail') {
    g.add(mesh(ico(0.03, 0.02, 0.026, 0), tie).translateY(-0.075).translateZ(-0.112));
    HT.add(tail(V(0, -0.08, -0.122), V(0, -0.2, -0.215), 0.034, 0.012));
  } else if (hid === 'braid') {
    g.add(mesh(ico(0.026, 0.02, 0.024, 0), tie).translateY(-0.075).translateZ(-0.11));
    for (let i = 0; i < 5; i++) HT.add(mesh(ico(0.025 - i * 0.0018, 0.03, 0.021 - i * 0.0012, 0), hairC).translateX((i % 2 ? 1 : -1) * 0.004).translateY(-0.098 - 0.046 * i).translateZ(-0.126 - 0.02 * i));
    HT.add(mesh(ico(0.012, 0.014, 0.011, 0), tie).translateY(-0.315).translateZ(-0.21));
    HT.add(tail(V(0, -0.322, -0.212), V(0, -0.36, -0.22), 0.014, 0.006));
  } else if (hid === 'bun') {
    g.add(mesh(ico(0.046, 0.036, 0.036, 1), hairC).translateY(-0.105).translateZ(-0.128));
    g.add(mesh(ico(0.03, 0.012, 0.03, 0), tie).translateY(-0.105).translateZ(-0.108));
  } else if (hid === 'pigtails') {
    for (const s of [-1, 1]) {
      g.add(mesh(ico(0.022, 0.018, 0.022, 0), tie).translateX(s * 0.07).translateY(-0.072).translateZ(-0.09));
      HT.add(tail(V(s * 0.072, -0.08, -0.096), V(s * 0.105, -0.17, -0.19), 0.026, 0.01));
    }
  }
  if (HT.children.length) { g.add(piv); g.userData.hairPivot = piv; }
  // ski goggles: chunky frame, a protruding mirrored lens with a nose notch, and a wide strap with a stripe
  // that runs over the headwear at the back (it must read from behind).
  PATS.slot = 'goggles';
  const G = GOG[look.goggles.id] || GOG.pano, gc = cw(look, 'goggles');
  const helmet = look.head.id === 'helmet';
  const GR = helmet || hood ? () => ({ rx: 0.109, rz: 0.117 }) : () => ({ rx: 0.098, rz: 0.104 });
  const top = u => G.H / 2 * (1 - G.tc * u * u), bot = u => -G.H / 2 * (1 - G.bc * u * u) + G.notch * Math.max(0, 1 - Math.abs(u) * 3);
  const N = G.angs.length - 1, gog = new THREE.Group();
  gog.add(mesh(arcShell(G.angs, 0, N, 0.002, G.depth, u => top(u) + G.f, u => bot(u) - G.f, GR), gc.frame, 'hard'));
  const lens = gc.mid ? { type: 'mirror', c0: gc.bot, c1: gc.mid, c2: gc.top, k: 1 } : { type: 'mirror', c0: gc.bot, c1: gc.top };
  Object.assign(lens, { base: -G.H / 2, scale: 1 / G.H, local: true });
  gog.add(mesh(arcShell(G.angs, G.l0, G.l1, G.depth - 0.002, G.depth + 0.006, top, bot, GR), PC(lens), 'lens'));
  const h0 = headR(0), SA = [80, 115, 148, 180, 212, 245, 280];
  const SR = helmet ? () => ({ rx: 0.119, rz: 0.129 }) : hood ? () => HOOD_STRAP : (y, a) => {
    const t = Math.min(1, Math.max(0, ((a > 180 ? 360 - a : a) - 95) / 45));
    return { rx: h0.rx + 0.004 + (0.115 - h0.rx) * t, rz: h0.rz + 0.004 + (0.122 - h0.rz) * t };
  };
  gog.add(mesh(arcShell(SA, 0, 6, 0, 0.006, () => 0.02, () => -0.02, SR), gc.strap));
  gog.add(mesh(arcShell(SA, 0, 6, 0.005, 0.0075, () => 0.0065, () => -0.0065, SR), gc.strap2));
  if (helmet) gog.add(mesh(box(0.034, 0.03, 0.012, 0, 0, -0.134), shade(cw(look, 'head').b, 1), 'hard'));
  g.add(gog);
  // headwear
  PATS.slot = 'head';
  const hc = cw(look, 'head');
  const H = k => (PATS.head ? PC(PATS.head) : col(hc[k]));
  if (helmet) {
    const helm = mesh(bl(HELMET_RINGS, { capBot: false }), (ctr, n, i) => (bandOf(i) === 0 ? col(hc.b) : H('a')), 'hard');
    helm.position.z = -0.004; g.add(helm);
    for (const x of [-0.03, 0.03]) g.add(mesh(box(0.014, 0.012, 0.12, x, 0.134, -0.012, v => { if (Math.abs(v.z) > 0.03) v.y -= 0.012; }), shade(hc.a, 0.78), 'hard'));
  } else if (hood) {
    // a = hood (cream), b = ears, eye patches and nose (black), lining = inside of the hood
    // the lower band's front half is a dark trim that frames the face opening (so the face never melts into the hood)
    const trim = col(hc.lining || hc.b);
    g.add(mesh(bl(HOOD_RINGS, { capBot: false, seed: 24 }), (ctr, n, i) => (bandOf(i) === 0 && ctr.z > 0.01 ? trim : H('a'))));
    g.add(mesh(bl(HOOD_RINGS.map(r => ({ ...r, rx: -r.rx * 0.95, rz: r.rz * 0.95 })), { capBot: false }), hc.lining || shade(hc.b, 1)));
    // round ears on top, tilted out: the main silhouette cue, sized to read in the 64 px portrait
    for (const s of [-1, 1]) { const ear = mesh(ico(0.048, 0.046, 0.022, 0), hc.b); ear.position.set(s * 0.08, 0.158, -0.012); ear.rotation.set(-0.15, 0, -s * 0.55); g.add(ear); }
    // the costume's face on the hood above the brim: tilted eye patches with a small eye each, and a nose
    for (const s of [-1, 1]) {
      const patch = mesh(box(0.042, 0.03, 0.012, 0, 0, 0, v => { if (v.y > 0) v.x *= 0.75; }), hc.b); patch.position.set(s * 0.043, 0.118, 0.112); patch.rotation.set(-0.45, 0, s * 0.45); g.add(patch);
      const eye = mesh(box(0.011, 0.011, 0.008), hc.a); eye.position.set(s * 0.045, 0.121, 0.118); eye.rotation.set(-0.45, 0, 0); g.add(eye);
    }
    const nose = mesh(box(0.026, 0.015, 0.014, 0, 0, 0, v => { if (v.y < 0) v.x *= 0.55; }), hc.b); nose.position.set(0, 0.099, 0.124); nose.rotation.x = -0.4; g.add(nose);
  } else {
    const bean = new THREE.Group();
    bean.add(mesh(bl(BEANIE_RINGS, { capBot: false }), zones([shade(hc.a, 0.9), shade(hc.a, 0.9), H('a'), H('a')], H('a'))));
    const pom = mesh(ico(0.04, 0.038, 0.04, 0, 0.08, 21), hc.b); pom.position.set(0, 0.196, -0.004); bean.add(pom);
    g.add(bean);
  }
  return g;
}

export function bGlove(look, side) {
  const c = cw(look, 'gloves'), mitt = look.gloves.id === 'mitt';
  const A = PATS.gloves ? PC(PATS.gloves) : c.a;
  const g = new THREE.Group();
  g.add(mesh(bl([{ y: -0.035, rx: 0.056, rz: 0.052 }, { y: 0.035, rx: 0.059, rz: 0.055 }]), c.b));
  if (look.gloves.id === 'paw') {
    // Costume paws: a round, thumbless mitt with a pad on the palm
    g.add(mesh(bl([{ y: -0.15, rx: 0.036, rz: 0.03 }, { y: -0.128, rx: 0.05, rz: 0.044 }, { y: -0.07, rx: 0.054, rz: 0.046 }, { y: -0.03, rx: 0.05, rz: 0.044 }], { seed: 25 }), A));
    g.add(mesh(box(0.05, 0.05, 0.01, 0, -0.095, 0.044), c.pad));
    return g;
  }
  const w = mitt ? 0.09 : 0.084, len = mitt ? 0.11 : 0.098;
  g.add(mesh(box(w, len, 0.074, 0, -0.035 - len / 2, 0.006, v => { if (v.y < 0) { v.x *= 0.88; v.z *= 0.85; } }), A));
  const th = mesh(box(0.03, 0.058, 0.03), A); th.position.set(-side * 0.04, -0.07, 0.03); th.rotation.z = side * 0.35; g.add(th);
  return g;
}

export function bBoot(look, ankle, shinAngle) {
  const bc = cw(look, 'boots');
  const S = PATS.boots ? PC(PATS.boots) : col(bc.shell);
  const g = new THREE.Group(); g.position.copy(ankle);
  const soleY = 0.035 - ankle.y;
  g.add(mesh(box(0.124, 0.03, 0.31, 0, soleY + 0.015, 0.035), GEARDARK, 'hard'));
  g.add(mesh(box(0.116, 0.085, 0.27, 0, soleY + 0.03 + 0.0425, 0.04, v => { if (v.z > 0 && v.y > 0) v.y -= 0.035; if (v.z > 0) v.x *= 0.9; }), S, 'hard'));
  g.add(mesh(box(0.12, 0.014, 0.05, 0, soleY + 0.072, 0.09), bc.buckle, 'hard'));
  const cuff = mesh(bl([{ y: -0.06, rx: 0.068, rz: 0.078 }, { y: -0.005, rx: 0.068, rz: 0.078 }, { y: 0.015, rx: 0.069, rz: 0.079 }, { y: 0.06, rx: 0.069, rz: 0.079 }, { y: 0.08, rx: 0.07, rz: 0.08 }, { y: 0.1, rx: 0.07, rz: 0.08 }]),
    zones([S, col(bc.buckle), S, col(bc.buckle), S], S), 'hard');
  cuff.rotation.x = shinAngle; cuff.position.z = -0.005; g.add(cuff);
  return g;
}
