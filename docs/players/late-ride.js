// Late-entry player (tuning log #96): one press per gate, planned on time from the real state (a clean line
// first; a skidding line only if no clean one exists), then pressed `late` seconds late. The release is chosen
// by eye and MAY skid, so a physics where a late rider can save the gate by braking shows it.
// Works on generated maps (`map` = a spec like {gen:'slalom', v, t, m, w, n}). Pilot code: greedy gate by gate,
// a lost gate can cascade; treat results as direction. Always pass `overlay` ({} = Built-in defaults).
// First gate sits ~3 s after the spawn, so `starts` reaches 2.4 s.
window.lateRide = async function ({ map, overlay = {}, late = 0, poleGap = 1.0,
  starts = [0, 0.15, 0.3, 0.45, 0.6, 0.9, 1.3, 1.8, 2.4], holds = [0.2, 0.3, 0.5, 0.7, 1.0, 1.3, 1.6] }) {
  const ex = await swish.exportMap(map); const G = ex.gates.list, nG = G.length;
  let inputs = [[1, 0, 0]], free = 1, sims = 0; const kept = [], lost = [], skidSaves = [];
  const gateEv = (ev, j) => ev.find(y => y.index === j && /gate/.test(y.type));
  const okFor = (ev, k) => { for (const j of kept) { const x = gateEv(ev, j); if (!x || x.type !== 'gatePassed') return null; } const e = gateEv(ev, k); return e && e.type === 'gatePassed' ? e : null; };
  const scoreAt = (L, e, k) => { const f = L.timeline.sampleFields, row = L.timeline.samples.filter(x => x[0] <= e.t).pop(); let ang = 0;
    if (k + 1 < nG) { const nx = G[k + 1].center[0] - row[f.indexOf('x')], nz = G[k + 1].center[1] - row[f.indexOf('z')]; ang = Math.abs(row[f.indexOf('velDir')] - Math.atan2(-nx, nz) * 180 / Math.PI); }
    return row[f.indexOf('speed')] - ang * 0.15 - Math.max(0, Math.abs(e.offset) - poleGap) * 2; };
  const skidIn = (ev, e) => ev.some(x => x.type === 'skidStart' && x.tick > free && x.tick <= e.tick + 30);
  const tryPlan = async (k, allowSkid) => { let best = null;
    for (const dir of [1, -1]) for (const st of starts) for (const T of holds) {
      const a = free + Math.round(st * 120), b = a + Math.round(T * 120);
      const L = await swish.simulate({ map, overlay, inputs: [...inputs, [a, dir, 0], [b, 0, 0]], ticks: b + 300 }); sims++;
      const ev = L.timeline.events, e = okFor(ev, k); if (!e) continue; if (!allowSkid && skidIn(ev, e)) continue;
      const sc = scoreAt(L, e, k); if (!best || sc > best.sc) best = { sc, a, b, dir }; }
    return best; };
  for (let k = 0; k < nG; k++) {
    const best = (await tryPlan(k, false)) || (await tryPlan(k, true));
    if (!best) { lost.push(k + 1); continue; }
    const na = Math.max(free + 1, best.a + Math.round(late * 120));
    let eye = null, eyeSc = -1e9, eyeSkid = false;
    for (let d = -36; d <= 72; d += 3) { const len = best.b - best.a + d; if (len < 1) continue;
      const L = await swish.simulate({ map, overlay, inputs: [...inputs, [na, best.dir, 0], [na + len, 0, 0]], ticks: na + len + 300 }); sims++;
      const ev = L.timeline.events, e = okFor(ev, k); if (!e) continue;
      const sc = scoreAt(L, e, k) - Math.abs(d) * 0.001; if (sc > eyeSc) { eyeSc = sc; eye = len; eyeSkid = skidIn(ev, e); } }
    const len = eye ?? (best.b - best.a);
    inputs.push([na, best.dir, 0], [na + len, 0, 0]); free = na + len;
    if (eye === null) lost.push(k + 1); else if (eyeSkid) skidSaves.push(k + 1);
    const L = await swish.simulate({ map, overlay, inputs, ticks: free + 300 }); sims++;
    kept.splice(0, kept.length, ...Array.from({ length: k + 1 }, (_, j) => j).filter(j => { const x = gateEv(L.timeline.events, j); return x && x.type === 'gatePassed'; }));
  }
  const F = await swish.simulate({ map, overlay, inputs, ticks: free + 900, sampleHz: 20 });
  const f = F.timeline.sampleFields, S = F.timeline.samples;
  const lastGate = F.timeline.events.filter(x => /gate/.test(x.type)).pop();
  return { passed: F.summary.gates.passed, total: F.summary.gates.total, lastGateT: lastGate ? +lastGate.t.toFixed(2) : null,
    minSpeed: +Math.min(...S.filter(r => !lastGate || r[0] <= lastGate.t).map(r => r[f.indexOf('speed')])).toFixed(1),
    skidS: +(S.filter(r => (!lastGate || r[0] <= lastGate.t) && r[f.indexOf('carve')] < 0.6).length / 20).toFixed(2),
    lost, skidSaves, inputs, sims };
};
