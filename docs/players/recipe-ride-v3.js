// Recipe player v3 (2026-12-08): the Pump rule, read from the game's own pump window (phase 1t `pumpWindow` events).
// Inject into the published game page (?dev). Results: ../map-recipes.md §11, ../recipe-runs-rollers-03.json.
//
// Rule v3, per roller k (trough = z0 + λk, next trough = z0 + λ(k+1)):
//   crouch : at the trough, i.e. from the start of the up face (2a's "trough-to-crest" timing); skipped if already crouched
//   release: at the window's bestTick + REL (REL in s, default 0), for the first `pumpWindow` after the crouch and before
//            the next trough. No window: keep the crouch (absorb) and go on.
//   modes  : 'v3'    stand after the release until the next trough
//            'flick' crouch again FLICK s after the release (default 0.15 s): the pump is a short flick up, so the
//                    rider keeps the tuck between rollers
//            'hold'  crouch held the whole way;  'none'  no input
// Measure: time and speed where the rider crosses the segment's end (section z1), takeoffs, air, pumpWindow outcomes.
// Options: overlay (tuning keys, never `config`), entrySpeed (speed sweep on a Rollers cell).
window.R3 = {};
R3.ex = await swish.exportMap('rollers');
R3.geo = (seg) => { const s = R3.ex.sections.find(q => q.name === seg); const f = R3.ex.terrain.generator.features.find(q => q.type === 'rollers' && q.z0 >= s.z0 && q.z0 < s.z1); return { z1: s.z1, z0: f.z0, lam: f.wavelength, n: Math.round((f.z1 - f.z0) / f.wavelength) }; };
R3.sim = (seg, inputs, o) => swish.simulate({ map: 'rollers', segment: seg, inputs, ticks: 120 * 18, sampleHz: 120, overlay: o.overlay || {}, ...(o.entrySpeed ? { entrySpeed: o.entrySpeed } : {}) });
R3.tickAt = (L, zz) => { const F = L.timeline.sampleFields, S = L.timeline.samples, iz = F.indexOf('z'); for (let i = 1; i < S.length; i++) if (S[i - 1][iz] < zz && S[i][iz] >= zz) return i + 1; return null; };
R3.measure = (L, g) => { const F = L.timeline.sampleFields, S = L.timeline.samples, iz = F.indexOf('z'), is = F.indexOf('speed'), ia = F.indexOf('air');
  let end = null; for (let i = 1; i < S.length; i++) if (S[i - 1][iz] < g.z1 && S[i][iz] >= g.z1) { const a = S[i - 1], b = S[i], f = (g.z1 - a[iz]) / (b[iz] - a[iz]); end = { t: (i - 1 + f) / 120, v: a[is] + (b[is] - a[is]) * f }; break; }
  let to = 0, air = 0; for (let i = 1; i < S.length && (!end || i / 120 <= end.t); i++) { if (S[i][ia] && !S[i - 1][ia]) to++; if (S[i][ia]) air++; }
  const pw = L.timeline.events.filter(e => e.type === 'pumpWindow' && e.z < g.z1); const out = {}; pw.forEach(e => out[e.outcome] = (out[e.outcome] || 0) + 1);
  return { t: end ? +end.t.toFixed(2) : null, v: end ? +end.v.toFixed(2) : null, to, air: +(air / 120).toFixed(2), crash: L.ended, pw: out }; };
R3.ride = async (seg, o = {}) => { const g = R3.geo(seg); const mode = o.mode || 'v3', REL = Math.round((o.REL || 0) * 120), FL = Math.round((o.FLICK ?? 0.15) * 120);
  if (mode === 'none') { const L = await R3.sim(seg, [[1, 0, 0]], o); return { inputs: [[1, 0, 0]], ...R3.measure(L, g) }; }
  if (mode === 'hold') { const L = await R3.sim(seg, [[1, 0, 1]], o); return { inputs: [[1, 0, 1]], ...R3.measure(L, g) }; }
  let inputs = [[1, 0, 0]]; let L = await R3.sim(seg, inputs, o);
  for (let k = 0; k < g.n; k++) { const trough = g.z0 + g.lam * k, next = g.z0 + g.lam * (k + 1);
    const crouched = inputs[inputs.length - 1][2] === 1; const last = inputs[inputs.length - 1][0];
    let down = last;
    if (!crouched) { const tt = R3.tickAt(L, trough) ?? 1; down = Math.max(last + 1, tt); inputs.push([down, 0, 1]); L = await R3.sim(seg, inputs, o); }
    const tn = R3.tickAt(L, next) ?? 1e9;
    const w = L.timeline.events.find(e => e.type === 'pumpWindow' && e.tick > down && e.tick < tn);
    if (!w) continue;
    const up = Math.max(down + 1, w.bestTick + REL); inputs.push([up, 0, 0]);
    if (mode === 'flick') inputs.push([up + FL, 0, 1]);
    L = await R3.sim(seg, inputs, o); }
  return { inputs, ...R3.measure(L, g) }; };
