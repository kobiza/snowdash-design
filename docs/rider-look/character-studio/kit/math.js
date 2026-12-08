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
