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
