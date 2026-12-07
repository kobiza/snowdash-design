/* Swish Run rider kit (rider): poses, assembly, public API
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';
import { V, limb, box, place, ik, col, shade } from './math.js';
import { PC, PATS, mesh, bakePat, patSpec } from './paint.js';
import { GEAR, RIDERS, cw, cwList } from './catalog.js';
import { BP, bl, zones, vFront, pantsPaint, bTorso, bHead, bGlove, bBoot, ski, pole } from './parts.js';

export const POSES = {
  'Standing': { lean: 0.04, pelvis: [0, 0.985, -0.02], ax: 0.12, az: 0.02, hand: [0.27, 1.0, 0.17], elbow: s => V(s * 0.45, -0.6, -0.65), tip: [0.32, 0.21], head: 0.03, headOff: [0, 0.108, 0.03] },
  'Ski stance': { lean: 0.2, pelvis: [0, 0.86, -0.07], ax: 0.125, az: 0.05, hand: [0.32, 0.93, 0.3], elbow: s => V(s, -0.15, -0.55), tip: [0.43, null], head: -0.02, headOff: [0, 0.118, 0.055] },
};
function assemble(look, poseName = 'Standing') {
  PATS.on = true;
  const P = POSES[poseName];
  const root = new THREE.Group();
  const lean = P.lean, pelvis = V(...P.pelvis);
  const pc = cw(look, 'bottom'), skiPants = look.bottom.id === 'ski', jacket = look.top.id === 'jacket', tc = cw(look, 'top');
  PATS.top = patSpec(look, 'top', pelvis.y + (jacket ? -0.075 : -0.13));
  PATS.bottom = patSpec(look, 'bottom', 0.12);
  PATS.gloves = patSpec(look, 'gloves', 0);
  PATS.boots = patSpec(look, 'boots', 0.04);
  const TF = k => (PATS.top ? PC(PATS.top) : col(tc[k]));
  const chest = new THREE.Group(); chest.position.copy(pelvis); chest.rotation.x = lean; root.add(chest);
  PATS.slot = 'top'; chest.add(bTorso(look));
  PATS.slot = 'bottom';
  const pp = pantsPaint(look, 3);
  // pelvis: one wide block as broad as the jacket, legs come out below the crotch line; belt at the jacket hem
  const hips = new THREE.Group(); hips.position.copy(pelvis); hips.rotation.x = lean * 0.55; root.add(hips);
  hips.add(mesh(bl([
    { y: -0.215, rx: 0.17, rz: 0.118, z: -0.006 },
    { y: -0.15, rx: 0.186, rz: 0.13, z: -0.008 },
    { y: -0.06, rx: 0.188, rz: 0.132, z: -0.008 },
    { y: 0.06, rx: 0.18, rz: 0.12, z: -0.006 }]), pp));
  const beltC = skiPants && pc.band ? (look.bottom.cw === 0 ? '#e3a72f' : pc.band) : '#2a2d33';
  hips.add(mesh(bl([{ y: -0.112, rx: 0.194, rz: 0.137, z: -0.008 }, { y: -0.072, rx: 0.194, rz: 0.137, z: -0.008 }], { capTop: false, capBot: false }), beltC, 'hard'));
  hips.add(mesh(box(0.06, 0.05, 0.014, 0, -0.092, 0.132), shade(beltC, 0.8), 'hard'));
  root.updateMatrixWorld(true);
  const toW = v => v.clone().applyMatrix4(chest.matrixWorld);
  for (const side of [-1, 1]) {
    const hip = V(side * 0.09, pelvis.y - 0.1, pelvis.z), ankle = V(side * P.ax, 0.155, P.az);
    const knee = ik(hip, ankle, 0.37, 0.45, V(side * 0.15, 0, 1));
    const thighL = hip.distanceTo(knee), shinL = knee.distanceTo(ankle);
    PATS.slot = 'bottom';
    const thigh = new THREE.Group();
    thigh.add(mesh(limb(thighL, skiPants ? [{ t: -0.04, rx: 0.084, rz: 0.09 }, { t: 0.35, rx: 0.09, rz: 0.094 }, { t: 1.1, rx: 0.084, rz: 0.088 }] : [{ t: -0.04, rx: 0.09, rz: 0.096 }, { t: 0.35, rx: 0.098, rz: 0.102 }, { t: 1.1, rx: 0.092, rz: 0.096 }], 8, { phase: BP, n: 6, capTop: false, capBot: true }), pantsPaint(look, side * 5)));
    if (!skiPants) { thigh.add(mesh(box(0.032, 0.11, 0.09, side * 0.094, -0.55 * thighL, 0), pc.pocket)); thigh.add(mesh(box(0.038, 0.024, 0.096, side * 0.097, -0.55 * thighL + 0.055, 0), shade(pc.pocket, 0.88))); }
    place(thigh, hip, knee); root.add(thigh);
    const ch = vFront(0.032);
    const shin = new THREE.Group();
    const shinRings = skiPants
      ? [{ t: -0.1, rx: 0.084, rz: 0.088 }, { t: 0.3, rx: 0.085, rz: 0.09, dy: ch }, { t: 0.4, rx: 0.086, rz: 0.091, dy: ch }, { t: 0.84, rx: 0.088, rz: 0.093 }]
      : [{ t: -0.1, rx: 0.09, rz: 0.094 }, { t: 0.75, rx: 0.11, rz: 0.115 }, { t: 1.12, rx: 0.122, rz: 0.127 }];
    const shinPaint = skiPants && pc.lower ? zones([col(pc.lower), col(pc.band), col(pc.base)], col(pc.base)) : pantsPaint(look, side * 7 + 2);
    shin.add(mesh(limb(shinL, shinRings, 8, { phase: BP, n: 6, capTop: true, capBot: false }), shinPaint));
    place(shin, knee, ankle); root.add(shin);
    PATS.slot = 'boots'; root.add(bBoot(look, ankle, Math.atan2(knee.z - ankle.z, knee.y - ankle.y)));
    PATS.slot = 'skis'; root.add(ski(look, side * P.ax, 0.06));
    PATS.slot = 'top';
    const shoulder = toW(V(side * 0.168, 0.41, -0.005)), hand = V(side * P.hand[0], P.hand[1], P.hand[2]);
    const elbow = ik(shoulder, hand, 0.29, 0.27, P.elbow(side));
    const uL = shoulder.distanceTo(elbow), fL = elbow.distanceTo(hand);
    const upper = new THREE.Group();
    upper.add(mesh(limb(uL, [{ t: -0.24, rx: 0.07, rz: 0.08 }, { t: 0.25, rx: 0.077, rz: 0.074 }, { t: 1.12, rx: 0.064, rz: 0.061 }], 8, { phase: BP, n: 6, capBot: false }), TF('sleeve')));
    place(upper, shoulder, elbow, toW(V(0, 0, 1)).sub(toW(V(0, 0, 0)))); root.add(upper);
    const fore = new THREE.Group();
    const cuffC = jacket ? col(tc.trim) : shade(tc.sleeve, 0.82);
    fore.add(mesh(limb(fL, [{ t: -0.12, rx: 0.065, rz: 0.062 }, { t: 0.8, rx: 0.061, rz: 0.058 }, { t: 1.0, rx: 0.061, rz: 0.058 }], 8, { phase: BP, n: 6, capTop: false }), zones([cuffC, TF('sleeve')], cuffC)));
    place(fore, elbow, hand); root.add(fore);
    const dir = hand.clone().sub(elbow).normalize();
    PATS.slot = 'gloves'; const gl = bGlove(look, side); place(gl, hand.clone().sub(dir.clone().multiplyScalar(0.02)), hand.clone().add(dir), V(side * 0.2, 0.3, 1)); root.add(gl);
    PATS.slot = 'poles'; root.add(pole(look, hand.clone().add(dir.clone().multiplyScalar(0.06)), V(side * P.tip[0], 0, P.tip[1] ?? hand.z - 0.5), 4));
  }
  const neck = toW(V(0, 0.545, 0.012));
  const hpos = neck.clone().add(V(...P.headOff));
  PATS.head = patSpec(look, 'head', hpos.y - 0.07);
  const head = bHead(look); head.position.copy(hpos); head.rotation.x = P.head; root.add(head); root.userData.head = head.position.clone();
  // neck: runs from inside the collar to inside the head, so it follows the lean and never sticks out in front of the collar
  const nTop = hpos.clone().add(V(0, -0.1, 0).applyAxisAngle(V(1, 0, 0), P.head)), nBot = toW(V(0, 0.47, -0.004));
  PATS.slot = head.userData.neckSlot; const neckG = new THREE.Group();
  neckG.add(mesh(limb(nTop.distanceTo(nBot), [{ t: -0.15, rx: 0.064, rz: 0.066 }, { t: 1.0, rx: 0.062, rz: 0.064 }], 8, { phase: BP, n: 6, capTop: false, capBot: false }), head.userData.neckCol));
  place(neckG, nTop, nBot); root.add(neckG);
  bakePat(root);
  PATS.slot = '';
  return root;
}

/* ---------------- public API ---------------- */
export const KIT = 'swish-run.rider-kit/v1';
export { RIDERS };
export const POSE_NAMES = Object.keys(POSES);
export const SLOTS = Object.keys(GEAR);
// Build one rider. look = { slot: { id, cw } } for every slot in GEAR. Returns the root group (rider space,
// feet on y = 0, facing +Z) and the head centre (for portrait cameras). Every mesh has userData.slot.
export function buildRider(look, pose = 'Standing') {
  const root = assemble(look, POSES[pose] ? pose : 'Standing');
  return { root, head: root.userData.head.clone(), look, pose };
}
// Triangles and meshes in total and per slot (slots: the GEAR slots plus 'poles').
export function riderStats(root) {
  const bySlot = {}; let triangles = 0, meshes = 0;
  root.traverse(m => { if (!m.isMesh) return; const t = m.geometry.attributes.position.count / 3; meshes++; triangles += t; const s = m.userData.slot || 'other'; bySlot[s] = (bySlot[s] || 0) + t; });
  return { triangles, meshes, bySlot };
}
// Geometry fingerprint: rider-space positions and colours of every mesh in build order, rounded to 1e-5,
// plus each mesh's slot and print spec. Same code -> same hash; any change in shape or colour changes it.
export function riderHash(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), v = new THREE.Vector3();
  let h = 0x811c9dc5, triangles = 0, meshes = 0;
  const mixI = n => { h ^= n & 0xffff; h = Math.imul(h, 16777619); h ^= (n >>> 16) & 0xffff; h = Math.imul(h, 16777619); };
  const mixS = s => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } };
  const r5 = (k, x) => (typeof x === 'number' ? Math.round(x * 1e5) / 1e5 : x);
  root.traverse(m => {
    if (!m.isMesh) return;
    meshes++;
    M.multiplyMatrices(inv, m.matrixWorld);
    const p = m.geometry.attributes.position, c = m.geometry.attributes.color;
    triangles += p.count / 3;
    mixS(m.userData.slot || ''); mixS(JSON.stringify(m.geometry.userData.patSpec || null, r5));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(M);
      mixI(Math.round(v.x * 1e5)); mixI(Math.round(v.y * 1e5)); mixI(Math.round(v.z * 1e5));
      if (c) { mixI(Math.round(c.getX(i) * 1e5)); mixI(Math.round(c.getY(i) * 1e5)); mixI(Math.round(c.getZ(i) * 1e5)); }
    }
  });
  return { format: 'swish-run.rider-hash/v1', hash: (h >>> 0).toString(16).padStart(8, '0'), triangles, meshes };
}
// Loadout JSON (swish-run.loadout/v1) <-> look. One body for now ('average').
export function toLoadout(look) {
  return { format: 'swish-run.loadout/v1', body: 'average', items: Object.fromEntries(SLOTS.map(s => [s, { id: look[s].id, colorway: look[s].cw }])) };
}
export function fromLoadout(loadout, fallback = RIDERS[0].look) {
  const look = structuredClone(fallback);
  for (const s of SLOTS) {
    const it = loadout && loadout.items && loadout.items[s];
    if (!it || !GEAR[s].options.some(o => o.id === it.id)) continue;
    look[s] = { id: it.id, cw: Math.max(0, Math.min(it.colorway | 0, cwList(s, it.id).length - 1)) };
  }
  return look;
}
// Every option and colourway, for gear rows and items(): [{ slot, id, label, colorways: [{ name, rarity, swatch }] }]
export function catalogItems() {
  const out = [];
  for (const [slot, d] of Object.entries(GEAR)) for (const o of d.options) out.push({ slot, id: o.id, label: o.label, colorways: cwList(slot, o.id).map(c => ({ name: c.name, rarity: c.rarity || 'standard', swatch: swatchCss(slot, c) })) });
  return out;
}

function patSwatch(p) {
  const a = p.c0, b = p.c1, d = p.c2 || p.c1;
  switch (p.type) {
    case 'zebra': case 'tiger': return `repeating-linear-gradient(160deg, ${a} 0 4px, ${b} 4px 7px)`;
    case 'flames': return `radial-gradient(circle at 50% 125%, ${d} 0 32%, ${b} 32% 58%, ${a} 58%)`;
    case 'leopard': case 'dots': return `radial-gradient(circle, ${b} 0 2px, transparent 2.5px) 0 0/8px 8px, radial-gradient(circle, ${d} 0 2px, transparent 2.5px) 4px 4px/8px 8px, ${a}`;
    case 'checker': return `conic-gradient(${a} 0 25%, ${b} 0 50%, ${a} 0 75%, ${b} 0) 0 0/10px 10px`;
    case 'chevron': return `repeating-linear-gradient(45deg, ${a} 0 4px, ${b} 4px 7px, ${a} 7px 11px, ${d} 11px 14px)`;
    case 'retro': return `linear-gradient(160deg, ${a} 0 40%, ${b} 40% 52%, ${d} 52% 62%, ${p.c3} 62% 70%, ${a} 70%)`;
    case 'fade': return `linear-gradient(0deg, ${a}, ${b}${p.c2 ? ', ' + p.c2 : ''})`;
    case 'galaxy': return `radial-gradient(circle at 30% 30%, #fff 0 1px, transparent 1.5px), radial-gradient(circle at 68% 62%, #fff 0 1px, transparent 1.5px), radial-gradient(circle at 40% 70%, ${d}, transparent 60%), radial-gradient(circle at 60% 30%, ${b}, ${a} 70%)`;
    case 'wood': return `repeating-linear-gradient(90deg, ${a} 0 3px, ${b} 3px 4px)`;
    default: return `conic-gradient(${a} 0 30%, ${b} 30% 55%, ${d} 55% 80%, ${p.c3 || a} 80%)`;
  }
}
// CSS background for a colourway swatch (gear rows, shop). c = the colourway object from GEAR.
export function swatchCss(slot, c) {
  if (c.pat) return patSwatch(c.pat);
  if (slot === 'goggles') return `radial-gradient(circle, transparent 52%, ${c.frame} 54%), linear-gradient(0deg, ${c.bot}, ${c.mid ? c.mid + ', ' : ''}${c.top})`;
  const vals = Object.entries(c).filter(([k, v]) => typeof v === 'string' && v.startsWith('#')).map(([, v]) => v);
  const a = vals[0], b = vals[1] || vals[0], d = vals[2] || b;
  return `conic-gradient(${a} 0 50%, ${b} 50% 80%, ${d} 80% 100%)`;
}
