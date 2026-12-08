# Swish Run — Visual Pass 3.2a: Rider Kit, Part 1 of 2 (copy only)

## Why
We built the riders ourselves, outside the game, in a three.js "Character Studio": a character (man or woman, skin, hair, beard) dressed from one gear collection: 8 example riders, printed suits (flames, zebra, leopard, tiger, camo, galaxy…), 6 ski shapes, 3 goggle shapes, helmet and beanie, neck gaiters, bandanas and poles. I want them in the game **exactly as they are**. The kit is about 75 KB, so it comes in two prompts. **This one only copies the first four files.** Nothing is wired, imported or removed yet; that's 3.2b.

## The rider kit protocol (this holds for every kit prompt from now on)
We build the riders and the gear outside the game, in our Character Studio, and send them to you as the **rider kit**: plain JavaScript files you copy verbatim into `riderkit/`. This first hand-off comes in three prompts (3.2a copy part 1, 3.2b copy part 2 and the Locker, 3.2c character setup). After that, new gear comes as **kit drops**: a prompt that carries only the changed kit files and a new `riderkit/MANIFEST.json`.
- **`riderkit/` is ours.** Never edit, format or convert a file in it. Every piece of glue lives in your own files outside it.
- **`riderkit/MANIFEST.json`** names the kit release (`version`) and lists every kit file with its bytes and SHA-256. It is copied verbatim like the rest.
- **The Locker is data-driven.** Slots, options, colourways, rarities, suits, bodies and starter outfits all come from the kit (`catalogItems()`, `SUITS`, `STARTER`, `allowed`). Nothing in your code lists items by name, so a kit drop that adds items needs no change outside `riderkit/`. A drop that does need glue (a new slot, a new kind of control) says so in its own section.
- **Proof of a copy:** the SHA-256 of every file matches the manifest, and the triangle and mesh counts per preset rider match the drop's table. Claude then compares `swish.locker.hashes()` with the studio in the same browser after publish.

## Rules
- **Copy the kit files verbatim.** No TypeScript conversion, no added or removed comments, no formatting, no renames, no reordering, no "fixes" (unused variables, `==`, lint), no splitting or merging files. Each file uses LF line endings and ends with exactly one newline.
- After writing them, compute the **SHA-256 of each file** in the workspace and compare it with the table. If one differs, find the differing lines and fix only those, until all match. Report the hashes and how many fix rounds the copy needed.
- If something in the kit truly can't work in the game as written, **stop and ask me** before changing it.
- **Don't import these files anywhere yet** and don't change any other file. `parts.js` imports `catalog.js`, which arrives in 3.2b, so nothing would run anyway.
- No changes to the game: the build, the Locker, the race and every check stay as they are.

## 1. Copy these four files into `riderkit/` (next to the Locker code)

| File | Bytes | SHA-256 |
|---|---|---|
| `riderkit/math.js` | 6,742 | `c20f249f1c4e47c161795a8afb9d75555b3bec7d93f677ce6e9a674af5f0dd5e` |
| `riderkit/paint.js` | 8,538 | `b2c1e89264b19520a3ff256fae77df854833f89608911e208820828a41c44b17` |
| `riderkit/parts.js` | 24,444 | `26b52d49691d530e81aef6c389d986efb22122383dfddaea4730ddfffe275535` |
| `riderkit/rider.d.ts` | 2,188 | `71d6e00c7014da36cffbaa1eb56067c95c159ae409e0104fe8e50cfdd1247541` |

- `rider.d.ts` declares the kit's public API for your TypeScript (`rider.js`, in 3.2b, is the only file you'll import).
- The kit imports only `three` and was built and checked on `three` 0.184.0.

## Out of scope
- Everything except the copy: no wiring, no Locker changes, no removed 3.0 files, no glossary changes.

## Done when
- The four files are in `riderkit/` and their SHA-256 values match the table.
- `npm run check` passes as before (the new files aren't imported).
- Report back: the four SHA-256 values and how many fix rounds the copy needed.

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

### `riderkit/math.js`

```js
/* Swish Run rider kit (math): vectors, noise, colour helpers, faceted geometry builders
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const TAU = Math.PI * 2;

// ---------- deterministic noise ----------
export function rng(seed) { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
export function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
export function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const s = t => t * t * (3 - 2 * t); const u = s(x - xi), v = s(y - yi), w = s(z - zi);
  let r = 0;
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++)
    r += (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w) * hash3(xi + dx, yi + dy, zi + dz);
  return r;
}

// ---------- colour + painting ----------
export const tmpC = new THREE.Color();
export const col = hex => new THREE.Color(hex);
export const shade = (hex, f) => col(hex).multiplyScalar(f);
export const mix = (a, b, t) => col(a).lerp(col(b), t);

// ---------- geometry helpers ----------
// Loft: rings stacked along Y (ascending). ring = {y, rx, rz, x, z, n (superellipse), j (jitter)}
export function loft(rings, seg, o = {}) {
  const { jitter = 0, seed = 7, phase = 0, capTop = true, capBot = true } = o;
  const R = rng(seed), pos = [], idx = [];
  const se = (v, n) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
  for (const r of rings) {
    for (let j = 0; j < seg; j++) {
      const ang = phase + j / seg * TAU, n = r.n || o.n || 2;
      const jt = 1 + (R() * 2 - 1) * (r.j ?? jitter);
      pos.push((r.x || 0) + se(Math.sin(ang), n) * r.rx * jt, r.y + (r.dy ? r.dy(ang) : 0), (r.z || 0) + se(Math.cos(ang), n) * r.rz * jt);
    }
  }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * seg + j, b = i * seg + (j + 1) % seg, c = (i + 1) * seg + j, d = (i + 1) * seg + (j + 1) % seg;
    idx.push(a, b, c, b, d, c);
  }
  if (capBot) { const r0 = rings[0], B = pos.length / 3; pos.push(r0.x || 0, r0.y - (r0.dome || 0), r0.z || 0); for (let j = 0; j < seg; j++) idx.push(B, (j + 1) % seg, j); }
  if (capTop) { const L = rings.length - 1, rl = rings[L], T = pos.length / 3; pos.push(rl.x || 0, rl.y + (rl.dome || 0), rl.z || 0); for (let j = 0; j < seg; j++) idx.push(T, L * seg + j, L * seg + (j + 1) % seg); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
// A limb segment drawn from y=0 (start joint) down to y=-L (end joint). rings by t (0..1 along the bone).
export function limb(L, rs, seg, o) { return loft(rs.map(r => ({ ...r, y: -r.t * L })).sort((p, q) => p.y - q.y), seg, o); }

// Triangle soup builder that orients each face along a hint.
export class GB {
  constructor() { this.p = []; }
  tri(a, b, c, hint) {
    if (hint) { const n = V().subVectors(b, a).cross(V().subVectors(c, a)); if (n.dot(hint) < 0) [b, c] = [c, b]; }
    this.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  }
  quad(a, b, c, d, hint) { this.tri(a, b, c, hint); this.tri(a, c, d, hint); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); return g; }
}
// Curved band around the Y axis (goggle frames, lenses, straps, collars). u runs -1..1 across the arc.
export function arcBand(rIn, rOut, a0, a1, seg, top, bot, zs = 1) {
  const g = new GB();
  const P = (r, a, y) => V(r * Math.sin(a), y, r * Math.cos(a) * zs);
  const U = a => (a - a0) / (a1 - a0) * 2 - 1;
  const T = typeof top === 'function' ? top : () => top, B = typeof bot === 'function' ? bot : () => bot;
  for (let k = 0; k < seg; k++) {
    const a = a0 + (a1 - a0) * k / seg, b = a0 + (a1 - a0) * (k + 1) / seg, m = (a + b) / 2;
    const ta = T(U(a)), tb = T(U(b)), ba = B(U(a)), bb = B(U(b));
    const rad = V(Math.sin(m), 0, Math.cos(m));
    g.quad(P(rOut, a, ba), P(rOut, b, bb), P(rOut, b, tb), P(rOut, a, ta), rad);
    g.quad(P(rIn, a, ba), P(rIn, b, bb), P(rIn, b, tb), P(rIn, a, ta), rad.clone().negate());
    g.quad(P(rIn, a, ta), P(rIn, b, tb), P(rOut, b, tb), P(rOut, a, ta), V(0, 1, 0));
    g.quad(P(rIn, a, ba), P(rIn, b, bb), P(rOut, b, bb), P(rOut, a, ba), V(0, -1, 0));
  }
  const closed = Math.abs(a1 - a0 - TAU) < 1e-6;
  if (!closed) {
    const end = (a, s) => g.quad(P(rIn, a, B(U(a))), P(rOut, a, B(U(a))), P(rOut, a, T(U(a))), P(rIn, a, T(U(a))), V(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(s));
    end(a0, -1); end(a1, 1);
  }
  return g.geo();
}
export function box(w, h, d, x = 0, y = 0, z = 0, edit) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (edit) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i); edit(v); p.setXYZ(i, v.x, v.y, v.z); } }
  g.translate(x, y, z); return g;
}
export function ico(rx, ry, rz, detail = 1, jitter = 0, seed = 3) {
  const g = new THREE.IcosahedronGeometry(1, detail); const p = g.attributes.position; const R = rng(seed);
  const cache = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!cache.has(key)) cache.set(key, 1 + (R() * 2 - 1) * jitter);
    const k = cache.get(key); p.setXYZ(i, p.getX(i) * rx * k, p.getY(i) * ry * k, p.getZ(i) * rz * k);
  }
  return g;
}
export function cyl(r0, r1, L, seg = 6) { const g = new THREE.CylinderGeometry(r1, r0, L, seg, 1); g.translate(0, -L / 2, 0); return g; }

// Orient an object so its local +Y points from end to start and it sits at start.
export function place(o, s, e, fwd = V(0, 0, 1)) {
  const Y = s.clone().sub(e).normalize();
  const Z = fwd.clone().sub(Y.clone().multiplyScalar(fwd.dot(Y))).normalize();
  const X = V().crossVectors(Y, Z);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  o.position.copy(s); return o;
}
// Two-bone IK: returns the middle joint.
export function ik(R, T, L1, L2, pole) {
  const d = T.clone().sub(R); const len = Math.min(d.length(), L1 + L2 - 1e-4); const u = d.normalize();
  const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + len * len - L2 * L2) / (2 * L1 * len), -1, 1));
  const p = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))).normalize();
  return R.clone().add(u.clone().multiplyScalar(Math.cos(a) * L1)).add(p.multiplyScalar(Math.sin(a) * L1));
}
```

### `riderkit/paint.js`

```js
/* Swish Run rider kit (paint): per-face colour, the print shader, mesh()
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';
import { V, col, tmpC } from './math.js';
import { cw } from './catalog.js';

export const PC = spec => { const c = new THREE.Color(1, 1, 1); c.pat = spec; return c; };
export const PATS = { on: false, slot: '' };

export function finalize(g, paint) {
  if (g.index) g = g.toNonIndexed();
  const p = g.attributes.position, n = p.count;
  const out = new Float32Array(n * 3), mask = new Float32Array(n);
  const a = V(), b = V(), c = V(), ctr = V(), e1 = V(), e2 = V(), nor = V();
  let spec = null;
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    ctr.copy(a).add(b).add(c).multiplyScalar(1 / 3);
    e1.subVectors(b, a); e2.subVectors(c, a); nor.crossVectors(e1, e2).normalize();
    let k = typeof paint === 'function' ? paint(ctr, nor, i / 3) : paint;
    if (!(k instanceof THREE.Color)) k = tmpC.set(k);
    const m = k.pat ? 1 : 0; if (m) spec = k.pat;
    for (let v = 0; v < 3; v++) { out[(i + v) * 3] = k.r; out[(i + v) * 3 + 1] = k.g; out[(i + v) * 3 + 2] = k.b; mask[i + v] = m; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  g.setAttribute('pmask', new THREE.BufferAttribute(mask, 1));
  g.setAttribute('bpos', new THREE.BufferAttribute(new Float32Array(p.array), 3));
  g.userData.patSpec = spec;
  g.computeVertexNormals();
  return g;
}

export const MAT = {
  cloth: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92 }),
  hard: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.5 }),
  lens: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.2, metalness: 0.1, side: THREE.DoubleSide }),
  snow: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }),
};

/* Pattern shader: procedural prints (flames, zebra, leopard...) drawn in rider space,
   so a print runs on across pieces. Faces painted with PC(spec) get it; others keep their flat colour. */
export const PAT_ID = { flames: 1, zebra: 2, leopard: 3, tiger: 4, camo: 5, pixel: 6, checker: 7, chevron: 8, dots: 9, galaxy: 10, fade: 11, mirror: 12, wood: 13, retro: 14 };
const PAT_GLSL = `
uniform int uPat; uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
uniform float uBase; uniform float uScale; uniform int uAxis; uniform float uK;
varying float vMask; varying vec3 vB;
float ph(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float pn(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(ph(i), ph(i + vec3(1.0, 0.0, 0.0)), f.x), mix(ph(i + vec3(0.0, 1.0, 0.0)), ph(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(ph(i + vec3(0.0, 0.0, 1.0)), ph(i + vec3(1.0, 0.0, 1.0)), f.x), mix(ph(i + vec3(0.0, 1.0, 1.0)), ph(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
float pf(vec3 p) { return 0.5 * pn(p) + 0.25 * pn(p * 2.03 + 7.1) + 0.125 * pn(p * 4.01 + 3.7); }
float aa(float d) { float w = max(fwidth(d), 1e-5); return smoothstep(-w, w, d); }
float bnd(float d, float w) { return 1.0 - aa(abs(d) - w); }
float wor(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); float d1 = 8.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 g = vec3(float(x), float(y), float(z));
    vec3 o = vec3(ph(i + g), ph(i + g + 11.3), ph(i + g + 27.1));
    d1 = min(d1, length(g + o - f));
  }
  return d1;
}
vec3 patCol(vec3 p0) {
  vec3 p = p0;
  if (uAxis == 1) p = vec3(p0.x, p0.z, p0.y);
  if (uAxis == 2) p = vec3(p0.x, -p0.z, p0.y);
  vec3 q = p * uScale; float hs = (p.y - uBase) * uScale;
  vec3 c = uC0;
  if (uPat == 1) {
    float n = pn(vec3(q.x * 9.0, q.y * 1.6, q.z * 9.0));
    float r = 1.0 - abs(n * 2.0 - 1.0);
    float m = pf(vec3(q.x * 4.0, q.y * 1.2 + 3.0, q.z * 4.0));
    float o = 0.08 + 0.42 * r * r + 0.28 * m - hs;
    c = mix(uC0, uC1, aa(o));
    c = mix(c, uC2, aa(o - 0.17 - 0.1 * m));
  } else if (uPat == 2) {
    float v = sin(q.y * 44.0 + 7.0 * pf(q * 2.5)) - (pf(q * 5.0 + 3.0) - 0.45) * 1.4;
    c = mix(uC0, uC1, aa(v - 0.15));
  } else if (uPat == 3) {
    vec3 r = q * 16.0 + 0.7 * vec3(pn(q * 5.0), pn(q * 5.0 + 4.0), pn(q * 5.0 + 8.0));
    float d = wor(r);
    c = mix(uC0, uC2, 1.0 - aa(d - 0.22));
    c = mix(c, uC1, bnd(d - 0.32, 0.07) * aa(pn(r * 3.0) - 0.3));
  } else if (uPat == 4) {
    float v = sin(q.y * 34.0 + 5.0 * pf(q * 2.0)) - 0.42 - 0.9 * (pn(q * 7.0) - 0.5);
    c = mix(uC0, uC1, aa(v));
  } else if (uPat == 5) {
    float n = pf(q * 6.0);
    c = uC1; c = mix(c, uC0, aa(n - 0.36)); c = mix(c, uC2, aa(n - 0.46)); c = mix(c, uC3, aa(n - 0.56));
  } else if (uPat == 6) {
    float n = pf(floor(q * 30.0) / 30.0 * 6.0);
    c = n < 0.36 ? uC1 : n < 0.46 ? uC0 : n < 0.56 ? uC2 : uC3;
  } else if (uPat == 7) {
    vec3 g = floor(q * 14.0);
    c = mod(g.x + g.y + g.z, 2.0) < 0.5 ? uC0 : uC1;
  } else if (uPat == 8) {
    float v = q.y * 7.0 - abs(q.x) * 5.0;
    c = fract(v) < 0.36 ? (mod(floor(v), 2.0) < 0.5 ? uC1 : uC2) : uC0;
  } else if (uPat == 9) {
    vec3 g = floor(q * 14.0); float d = length(fract(q * 14.0) - 0.5);
    c = mix(uC0, ph(g) < 0.5 ? uC1 : uC2, 1.0 - aa(d - 0.28));
  } else if (uPat == 10) {
    c = mix(uC0, uC1, smoothstep(0.3, 0.65, pf(q * 3.0)));
    c = mix(c, uC2, 0.8 * smoothstep(0.5, 0.75, pf(q * 5.0 + 9.0)));
    vec3 g = floor(q * 55.0); float d = length(fract(q * 55.0) - 0.5);
    c = mix(c, vec3(1.0), step(0.93, ph(g)) * (1.0 - aa(d - 0.2)));
  } else if (uPat == 11 || uPat == 12) {
    float t = clamp(hs, 0.0, 1.0);
    c = uK > 0.5 ? (t < 0.5 ? mix(uC0, uC1, t * 2.0) : mix(uC1, uC2, t * 2.0 - 1.0)) : mix(uC0, uC1, t);
    if (uPat == 12) { float v = p.x * 0.75 + p.y; c = mix(c, vec3(1.0), bnd(v - 0.02, 0.008) * 0.5 + bnd(v - 0.046, 0.004) * 0.4); }
  } else if (uPat == 13) {
    float v = sin(q.x * 260.0 + 9.0 * pf(vec3(q.x * 3.0, q.y * 0.7, q.z * 3.0)));
    c = mix(uC0, uC1, aa(v - 0.55));
  } else if (uPat == 14) {
    float s = hs + p.x * 0.5;
    c = mix(c, uC1, bnd(s - 0.30, 0.04)); c = mix(c, uC2, bnd(s - 0.39, 0.03)); c = mix(c, uC3, bnd(s - 0.46, 0.02));
  }
  return c;
}
`;
const patCache = new Map();
export function patMat(base, s) {
  const key = base + JSON.stringify(s);
  if (patCache.has(key)) return patCache.get(key);
  const m = MAT[base].clone();
  const U = {
    uPat: { value: PAT_ID[s.type] || 0 }, uC0: { value: col(s.c0 || '#000000') }, uC1: { value: col(s.c1 || s.c0 || '#000000') },
    uC2: { value: col(s.c2 || s.c1 || '#000000') }, uC3: { value: col(s.c3 || s.c2 || s.c1 || '#000000') },
    uBase: { value: s.base || 0 }, uScale: { value: s.scale || 1 }, uAxis: { value: s.axis || 0 }, uK: { value: s.k || 0 },
  };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute float pmask;\nattribute vec3 bpos;\nvarying float vMask;\nvarying vec3 vB;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vMask = pmask; vB = bpos;');
    sh.fragmentShader = PAT_GLSL + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  if (vMask > 0.5) diffuseColor.rgb = patCol(vB);');
  };
  m.customProgramCacheKey = () => 'swish-pat';
  patCache.set(key, m); return m;
}
export function mesh(g, paint, mat = 'cloth') {
  const geo = finalize(g, paint), s = geo.userData.patSpec;
  const m = new THREE.Mesh(geo, s ? patMat(mat, s) : MAT[mat]);
  m.castShadow = true; m.receiveShadow = true; m.userData.slot = PATS.slot; return m;
}
// After assembly: write rider-space positions into bpos so prints line up across pieces.
export function bakePat(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), v = V();
  root.traverse(m => {
    const s = m.isMesh && m.geometry.userData.patSpec; if (!s || s.local) return;
    M.multiplyMatrices(inv, m.matrixWorld);
    const p = m.geometry.attributes.position, b = m.geometry.attributes.bpos;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); b.setXYZ(i, v.x, v.y, v.z); }
    b.needsUpdate = true;
  });
}
export const patSpec = (look, slot, base) => { const c = cw(look, slot); return PATS.on && c.pat ? { ...c.pat, base: c.pat.base ?? base } : null; };
```

### `riderkit/parts.js`

```js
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
```

### `riderkit/rider.d.ts`

```ts
/* Types for rider.js (swish-run.rider-kit/v1). Declares only the public API. */
import type { Group, Vector3 } from 'three';

export type Slot = 'body' | 'skin' | 'hair' | 'face' | 'head' | 'goggles' | 'neck' | 'top' | 'bottom' | 'gloves' | 'boots' | 'skis' | 'poles';
export type Body = 'man' | 'woman';
export type Rarity = 'standard' | 'rare' | 'legendary';
export type Look = Record<Slot, { id: string; cw: number }>;
export interface Loadout { format: 'swish-run.loadout/v1'; body: Body; items: Record<string, { id: string; colorway: number }> }
export interface RiderModel { root: Group; head: Vector3; look: Look; pose: string }
export interface RiderStats { triangles: number; meshes: number; bySlot: Record<string, number> }
export interface RiderHash { format: 'swish-run.rider-hash/v1'; hash: string; triangles: number; meshes: number }
export interface CatalogItem { slot: Slot; group: 'character' | 'gear'; id: string; label: string; bodies?: Body[]; colorways: { name: string; rarity: Rarity; swatch: string }[] }

export const KIT: 'swish-run.rider-kit/v1';
export const KIT_VERSION: string;
export const SLOTS: Slot[];
export const POSE_NAMES: string[];
export const POSES: Record<string, unknown>;
export const RIDERS: { name: string; look: Look }[];
export interface Suit { name: string; top: [string, string]; bottom: [string, string]; rarity?: Rarity }
export const SUITS: Suit[];
export const STARTER: Record<Body, Look>;
export function newRider(body?: Body, character?: Partial<Pick<Look, 'skin' | 'hair' | 'face'>>): Look;
export function fitBody(look: Look): Look;
export function suitOf(look: Look): string | null;
export function wearSuit(look: Look, name: string): Look;
export function allowed(look: Look, slot: Slot, id: string): boolean;
export function buildRider(look: Look, pose?: string): RiderModel;
export function riderStats(root: Group): RiderStats;
export function riderHash(root: Group): RiderHash;
export function toLoadout(look: Look): Loadout;
export function fromLoadout(loadout: unknown, fallback?: Look): Look;
export function catalogItems(): CatalogItem[];
export function swatchCss(slot: Slot, colorway: Record<string, unknown>): string;
```
