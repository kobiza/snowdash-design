# Swish Run — Rider Kit Drop 1.0.1

## Why
A fix to existing parts from our Character Studio. The game runs kit 1.0.0; this drop brings it to 1.0.1. It follows the rider kit protocol (3.2a): copy the changed files verbatim, check every file against the new manifest, no glue changes, no redesign.

## What's new
- Fix: in Ski stance and Crouch a see-through gap showed between the chin and the collar (the neck's open top end dropped below the chin when the neck leans back). The neck's top end now sits higher inside the head. Every rider's riderHash changes in every pose; triangles and meshes stay the same. Only `rider.js` changes.

## Rules
- **Copy the kit files verbatim.** No TypeScript conversion, no added or removed comments, no formatting, no renames, no reordering, no "fixes" (unused variables, `==`, lint), no splitting or merging files. Each file uses LF line endings and has **no final newline** (your file tools trim it, so the bytes and SHA-256 in the tables are of each file without it).
- After writing them, compute the **SHA-256 of each file** in the workspace and compare it with the table. If one differs, find the differing lines and fix only those, until all match. Report the hashes and how many fix rounds the copy needed.
- If something in the kit truly can't work in the game as written, **stop and ask me** before changing it.
- **Only `riderkit/` changes.** The Locker is data-driven, so the new items show up by themselves. If something doesn't, that's a gap in the glue from 3.2b: tell me what, and fix that glue so it reads the kit, rather than naming the new items.
- No changes to the simulation, physics, gates, bots, checks, config defaults or the race skier.

## 1. Replace these files in `riderkit/`

| File | Bytes | SHA-256 |
|---|---|---|
| `riderkit/rider.js` | 16,461 | `66378ab497fd9d7893f30da9ad3a17a580b97162e0465b3b83ee900810f06308` |
| `riderkit/MANIFEST.json` | 856 | `24e67139a0b6848830f99c884eee42fcb01c529ac8cdb39c8f5987030d8b6bbb` |

The other kit files stay as they are; after the copy, every file must match the new `MANIFEST.json`.

## Done when
- Every kit file matches `MANIFEST.json`, and `swish.locker.kit().version` is `1.0.1`.
- Triangles and meshes per rider match this table, in every pose:

| Rider | Triangles | Meshes |
|---|---|---|
| Kai | 2,568 | 58 |
| Nova | 2,612 | 59 |
| Blaze | 2,632 | 60 |
| Zee | 2,732 | 69 |
| Roar | 2,616 | 60 |
| Pix | 2,652 | 63 |
| Rad | 2,580 | 59 |
| Luna | 2,636 | 58 |

- The race is unchanged: same hashes as the build before this drop, in Node.
- Report back: the SHA-256 values and fix rounds; any file outside `riderkit/` you had to touch, and why.

## How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude. Claude also compares `swish.locker.hashes()` with the studio in the same browser, so don't try to match geometry hash values yourself (only the SHA-256 of the files and the triangle and mesh counts).
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- If a spec can't be built as written, stop and ask in one short message before working around it.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: only for menus, layout and input, in one planned pass of scripts under 8 s each (the preview cuts scripts at ~10 s). Never for rides or sim hashes: Node covers those, and Claude checks on-screen ride results after publish. For a picture of a ride, use shot mode at a given tick.
- Tables, sweeps and bot runs: only the ones this prompt asks you to produce. Claude produces the rest after publish.
- Report: one line per acceptance item, and anything not confirmed.

## The kit files (copy verbatim)

### `riderkit/rider.js`

```js
/* Swish Run rider kit (rider): poses, assembly, public API
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';
import { V, limb, box, ico, place, ik, col, shade } from './math.js';
import { PC, PATS, mesh, bakePat, patSpec } from './paint.js';
import { GEAR, RIDERS, SUITS, STARTER, cw, cwList, pick, allowed, firstAllowed } from './catalog.js';
import { BP, bl, zones, vFront, pantsPaint, bTorso, bHead, bGlove, bBoot, ski, pole, bodyOf, scaleRings } from './parts.js';

export const POSES = {
  'Standing': { lean: 0.04, pelvis: [0, 0.985, -0.02], ax: 0.12, az: 0.02, hand: [0.27, 1.0, 0.17], elbow: s => V(s * 0.45, -0.6, -0.65), tip: [0.32, 0.21], head: 0.03, headOff: [0, 0.108, 0.03], hairSwing: 0.12 },
  'Ski stance': { lean: 0.2, pelvis: [0, 0.86, -0.07], ax: 0.125, az: 0.05, hand: [0.32, 0.93, 0.3], elbow: s => V(s, -0.15, -0.55), tip: [0.43, null], head: -0.02, headOff: [0, 0.118, 0.055], hairSwing: 0.55 },
  // Crouch: a ski crouch, not a squat: the shins lean ~40° forward into the boots, the knees go ahead of the toes,
  // the hips stay over the feet, the back leans forward, the hands reach ahead and the poles point back.
  'Crouch': { lean: 0.75, pelvis: [0, 0.73, 0.0], ax: 0.13, az: 0.06, hand: [0.24, 0.86, 0.44], elbow: s => V(s * 0.6, -0.5, -0.4), tip: [0.34, -0.45], head: -0.1, headOff: [0, 0.085, 0.095], hairSwing: 0.95 },
};
function assemble(look, poseName = 'Standing') {
  PATS.on = true;
  const P = POSES[poseName], B = bodyOf(look);
  const root = new THREE.Group();
  const lean = P.lean, pelvis = V(...P.pelvis);
  const pc = cw(look, 'bottom'), skiPants = look.bottom.id === 'ski', onesie = look.bottom.id === 'onesie', jacket = look.top.id === 'jacket', tc = cw(look, 'top');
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
  const hipW = rs => rs.map(r => ({ ...r, rx: r.rx * B.hip }));
  hips.add(mesh(bl(hipW([
    { y: -0.215, rx: 0.17, rz: 0.118, z: -0.006 },
    { y: -0.15, rx: 0.186, rz: 0.13, z: -0.008 },
    { y: -0.06, rx: 0.188, rz: 0.132, z: -0.008 },
    { y: 0.06, rx: 0.18, rz: 0.12, z: -0.006 }])), onesie ? pc.hip : pp));
  if (onesie) {
    // costume pants: no belt (the onesie runs on), cream hips and a short round tail at the back
    const tail = mesh(ico(0.044, 0.042, 0.036, 0), pc.tail); tail.position.set(0, -0.12, -0.15); hips.add(tail);
  } else {
    const beltC = skiPants && pc.band ? (look.bottom.cw === 0 ? '#e3a72f' : pc.band) : '#2a2d33';
    hips.add(mesh(bl(hipW([{ y: -0.112, rx: 0.194, rz: 0.137, z: -0.008 }, { y: -0.072, rx: 0.194, rz: 0.137, z: -0.008 }]), { capTop: false, capBot: false }), beltC, 'hard'));
    hips.add(mesh(box(0.06, 0.05, 0.014, 0, -0.092, 0.132), shade(beltC, 0.8), 'hard'));
  }
  root.updateMatrixWorld(true);
  const toW = v => v.clone().applyMatrix4(chest.matrixWorld);
  for (const side of [-1, 1]) {
    const hip = V(side * 0.09 * B.hipX, pelvis.y - 0.1, pelvis.z), ankle = V(side * P.ax, 0.155, P.az);
    const knee = ik(hip, ankle, 0.37, 0.45, V(side * 0.15, 0, 1));
    const thighL = hip.distanceTo(knee), shinL = knee.distanceTo(ankle);
    PATS.slot = 'bottom';
    const thigh = new THREE.Group();
    thigh.add(mesh(limb(thighL, scaleRings(skiPants ? [{ t: -0.04, rx: 0.084, rz: 0.09 }, { t: 0.35, rx: 0.09, rz: 0.094 }, { t: 1.1, rx: 0.084, rz: 0.088 }] : [{ t: -0.04, rx: 0.09, rz: 0.096 }, { t: 0.35, rx: 0.098, rz: 0.102 }, { t: 1.1, rx: 0.092, rz: 0.096 }], B.leg), 8, { phase: BP, n: 6, capTop: false, capBot: true }), pantsPaint(look, side * 5)));
    if (!skiPants && !onesie) { thigh.add(mesh(box(0.032, 0.11, 0.09, side * 0.094 * B.leg, -0.55 * thighL, 0), pc.pocket)); thigh.add(mesh(box(0.038, 0.024, 0.096, side * 0.097 * B.leg, -0.55 * thighL + 0.055, 0), shade(pc.pocket, 0.88))); }
    place(thigh, hip, knee); root.add(thigh);
    const ch = vFront(0.032);
    const shin = new THREE.Group();
    const shinRings = skiPants
      ? [{ t: -0.1, rx: 0.084, rz: 0.088 }, { t: 0.3, rx: 0.085, rz: 0.09, dy: ch }, { t: 0.4, rx: 0.086, rz: 0.091, dy: ch }, { t: 0.84, rx: 0.088, rz: 0.093 }]
      : [{ t: -0.1, rx: 0.09, rz: 0.094 }, { t: 0.75, rx: 0.11, rz: 0.115 }, { t: 1.12, rx: 0.122, rz: 0.127 }];
    const shinPaint = skiPants && pc.lower ? zones([col(pc.lower), col(pc.band), col(pc.base)], col(pc.base)) : pantsPaint(look, side * 7 + 2);
    shin.add(mesh(limb(shinL, scaleRings(shinRings, B.leg), 8, { phase: BP, n: 6, capTop: true, capBot: false }), shinPaint));
    place(shin, knee, ankle); root.add(shin);
    PATS.slot = 'boots'; root.add(bBoot(look, ankle, Math.atan2(knee.z - ankle.z, knee.y - ankle.y)));
    PATS.slot = 'skis'; root.add(ski(look, side * P.ax, 0.06));
    PATS.slot = 'top';
    const shoulder = toW(V(side * 0.168 * B.shoulder, 0.41, -0.005)), hand = V(side * P.hand[0], P.hand[1], P.hand[2]);
    const elbow = ik(shoulder, hand, 0.29, 0.27, P.elbow(side));
    // elbow: both sleeve parts run into the joint and a rounded puff (same block style, no wider than the
    // sleeve) sits on it along the bend, so from any side the bend reads as one padded sleeve with no step or gap.
    const du = elbow.clone().sub(shoulder).normalize(), df = hand.clone().sub(elbow).normalize();
    const uL = shoulder.distanceTo(elbow), fL = elbow.distanceTo(hand);
    const upper = new THREE.Group();
    upper.add(mesh(limb(uL, scaleRings([{ t: -0.24, rx: 0.07, rz: 0.08 }, { t: 0.25, rx: 0.077, rz: 0.074 }, { t: 1.0, rx: 0.063, rz: 0.06 }], B.arm), 8, { phase: BP, n: 6, capBot: true }), TF('sleeve')));
    place(upper, shoulder, elbow, toW(V(0, 0, 1)).sub(toW(V(0, 0, 0)))); root.add(upper);
    const chord = du.clone().add(df).normalize(), puff = new THREE.Group();
    puff.add(mesh(bl(scaleRings([{ y: -0.05, rx: 0.05, rz: 0.047 }, { y: -0.022, rx: 0.061, rz: 0.058 }, { y: 0.022, rx: 0.061, rz: 0.058 }, { y: 0.05, rx: 0.05, rz: 0.047 }], B.arm)), TF('sleeve')));
    place(puff, elbow, elbow.clone().sub(chord), du.clone().sub(df).add(V(0, 0, 1e-3))); root.add(puff);
    const fore = new THREE.Group();
    const cuffC = jacket ? col(tc.trim) : shade(tc.sleeve, 0.82);
    fore.add(mesh(limb(fL, scaleRings([{ t: 0, rx: 0.063, rz: 0.06 }, { t: 0.8, rx: 0.061, rz: 0.058 }, { t: 1.0, rx: 0.061, rz: 0.058 }], B.arm), 8, { phase: BP, n: 6, capTop: true }), zones([cuffC, TF('sleeve')], cuffC)));
    place(fore, elbow, hand); root.add(fore);
    const dir = hand.clone().sub(elbow).normalize();
    PATS.slot = 'gloves'; const gl = bGlove(look, side); place(gl, hand.clone().sub(dir.clone().multiplyScalar(0.02)), hand.clone().add(dir), V(side * 0.2, 0.3, 1)); if (B.hand !== 1) gl.scale.setScalar(B.hand); root.add(gl);
    PATS.slot = 'poles'; root.add(pole(look, hand.clone().add(dir.clone().multiplyScalar(0.06)), V(side * P.tip[0], 0, P.tip[1] ?? hand.z - 0.5), 4));
  }
  const neck = toW(V(0, 0.545, 0.012));
  const hpos = neck.clone().add(V(...P.headOff));
  PATS.head = patSpec(look, 'head', hpos.y - 0.07);
  // the hair swings back with the pose, and further over a hoodie's hood
  const head = bHead(look); head.position.copy(hpos); head.rotation.x = P.head; if (head.userData.hairPivot) head.userData.hairPivot.rotation.x = P.hairSwing + (look.top.id === 'hoodie' ? 0.35 : 0); root.add(head); root.userData.head = head.position.clone();
  // neck: runs from inside the collar to inside the head, so it follows the lean and never sticks out in front of the collar.
  // Its open top end sits 6 cm below the head centre: when the neck leans back (head forward in Ski stance and Crouch),
  // the tilted rim stays inside the head instead of dropping below the chin and leaving a see-through gap (1.0.1).
  const nTop = hpos.clone().add(V(0, -0.06, 0).applyAxisAngle(V(1, 0, 0), P.head)), nBot = toW(V(0, 0.47, -0.004));
  PATS.slot = head.userData.neckSlot; const neckG = new THREE.Group();
  neckG.add(mesh(limb(nTop.distanceTo(nBot), [{ t: -0.15, rx: 0.064, rz: 0.066 }, { t: 1.0, rx: 0.062, rz: 0.064 }], 8, { phase: BP, n: 6, capTop: false, capBot: false }), head.userData.neckCol));
  place(neckG, nTop, nBot); root.add(neckG);
  bakePat(root);
  PATS.slot = '';
  return root;
}

/* ---------------- public API ---------------- */
export const KIT = 'swish-run.rider-kit/v1';
// Kit release. Every kit drop sent to the game bumps it; riderkit/MANIFEST.json carries the same value.
export const KIT_VERSION = '1.0.1';
export { RIDERS, SUITS, STARTER };
// A new player's look: the starter outfit for that body, with any character slots given (skin, hair, face) on top.
export function newRider(body = 'man', character = {}) {
  const look = structuredClone(STARTER[body] || STARTER.man);
  for (const s of ['skin', 'hair', 'face']) if (character[s] && GEAR[s].options.some(o => o.id === character[s].id)) look[s] = { id: character[s].id, cw: character[s].cw | 0 };
  return fitBody(look);
}
// After a body change: any character option the body can't have (short hair on a woman, a beard on a woman)
// becomes the body's first allowed option; the colour stays.
export function fitBody(look) {
  for (const s of ['hair', 'face']) if (!allowed(look, s, look[s].id)) look[s] = { id: firstAllowed(look, s), cw: s === 'hair' ? look.hair.cw : 0 };
  return look;
}
// The suit the look wears (its top and pants match one of SUITS), or null.
export function suitOf(look) {
  const f = (slot, [id, n]) => look[slot].id === id && cw(look, slot).name === n;
  const s = SUITS.find(x => f('top', x.top) && f('bottom', x.bottom)); return s ? s.name : null;
}
// Put a suit on: sets the top and the pants together. Returns the same look.
export function wearSuit(look, name) {
  const s = SUITS.find(x => x.name === name); if (!s) return look;
  look.top = pick('top', ...s.top); look.bottom = pick('bottom', ...s.bottom); return look;
}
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
// Loadout JSON (swish-run.loadout/v1) <-> look. body is 'man' or 'woman' (an old 'average' reads as 'man');
// items holds every other slot, the character slots (skin, hair, face) included.
export function toLoadout(look) {
  return { format: 'swish-run.loadout/v1', body: look.body.id, items: Object.fromEntries(SLOTS.filter(s => s !== 'body').map(s => [s, { id: look[s].id, colorway: look[s].cw }])) };
}
export function fromLoadout(loadout, fallback = RIDERS[0].look) {
  const look = structuredClone(fallback);
  if (loadout && GEAR.body.options.some(o => o.id === loadout.body)) look.body = { id: loadout.body, cw: 0 };
  else if (loadout && loadout.body === 'average') look.body = { id: 'man', cw: 0 };
  for (const s of SLOTS) {
    if (s === 'body') continue;
    const it = loadout && loadout.items && loadout.items[s];
    if (!it || !GEAR[s].options.some(o => o.id === it.id)) continue;
    look[s] = { id: it.id, cw: Math.max(0, Math.min(it.colorway | 0, cwList(s, it.id).length - 1)) };
  }
  return fitBody(look);
}
// Every option and colourway, for gear rows and items(): [{ slot, group, id, label, bodies?, colorways: [{ name, rarity, swatch }] }]
// group 'character' = picked at the start (body, skin, hair, facial hair); 'gear' = worn and won. bodies limits an option.
export { allowed };
export function catalogItems() {
  const out = [];
  for (const [slot, d] of Object.entries(GEAR)) for (const o of d.options) out.push({ slot, group: d.group || 'gear', id: o.id, label: o.label, ...(o.bodies ? { bodies: o.bodies } : {}), colorways: cwList(slot, o.id).map(c => ({ name: c.name, rarity: c.rarity || 'standard', swatch: swatchCss(slot, c) })) });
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
```

### `riderkit/MANIFEST.json`

```json
{
  "kit": "swish-run.rider-kit/v1",
  "version": "1.0.1",
  "files": {
    "math.js": {
      "bytes": 6741,
      "sha256": "853e6146b4d1cc675b41dfdf5bee8b12209a7674bb05d82c540e4f27ccefef3c"
    },
    "paint.js": {
      "bytes": 8537,
      "sha256": "d49c7a8bb41a4f004483093709cbaf23b771839336eb8cc3eb645129f4f1382c"
    },
    "parts.js": {
      "bytes": 24443,
      "sha256": "ec94c4238528497b4d9b25b054bcc7b51699a110dfc345972429c219d9710cd1"
    },
    "rider.d.ts": {
      "bytes": 2187,
      "sha256": "f83fce7a4fcfe1ce422acc308cb534877ba1b03d64604d9c6e716406f5431d94"
    },
    "catalog.js": {
      "bytes": 21607,
      "sha256": "30e569b81304ba57710f81fee6fd54072a56fc09f9cbb9e3e2f314fa53ed2ac8"
    },
    "rider.js": {
      "bytes": 16461,
      "sha256": "66378ab497fd9d7893f30da9ad3a17a580b97162e0465b3b83ee900810f06308"
    }
  }
}
```
