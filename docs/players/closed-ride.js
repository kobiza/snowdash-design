// A reacting one-press player with execution error: replans each press from the real state,
// then executes it with a seeded timing error of ±err s on the start and on the length.
// Inject into the published game page (?dev). Pilot code, phase-1l (simCode 61dfc9c4). See README.md.
function swishRng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

window.closedRide = async function ({
  map = 'slalom-ladder', segment, overlay = {}, err = 0.1, seed = 1, minPoleGap = 1.25,
  starts = [0, 0.15, 0.3, 0.45, 0.6, 0.9, 1.3, 1.8],
  holds = [0.1, 0.2, 0.3, 0.5, 0.7, 1.0, 1.3],
}) {
  const r = swishRng(seed * 977 + Math.round(err * 1000));
  const probe = await swish.simulate({ map, segment, overlay, inputs: [[1, 0, 0]], ticks: 240 });
  const g0 = Math.min(...probe.timeline.events.filter(e => /gate/.test(e.type)).map(e => e.index));
  const ex = await swish.exportMap(map, { segment });
  const G = ex.gates.list.filter(g => g.section === segment);
  const nG = G.length;
  let inputs = [[1, 0, 0]], free = 1, skid = false;
  for (let k = 0; k < nG; k++) {
    let best = null;
    for (const dir of [1, -1]) for (const s of starts) for (const T of holds) {
      const a = free + Math.round(s * 120), b = a + Math.max(1, Math.round(T * 120));
      const L = await swish.simulate({ map, segment, overlay, inputs: [...inputs, [a, dir, 0], [b, 0, 0]], ticks: b + 300 });
      const ev = L.timeline.events;
      let ok = true, gp = null;
      for (let j = 0; j <= k; j++) {
        const e = ev.find(x => x.index === g0 + j && /gate/.test(x.type));
        if (!e || e.type !== 'gatePassed') { ok = false; break; }
        if (j === k) gp = e;
      }
      if (!ok) continue;
      if (ev.some(e => e.type === 'skidStart' && e.tick <= gp.tick + 30)) continue;
      const f = L.timeline.sampleFields, row = L.timeline.samples.filter(x => x[0] <= gp.t).pop();
      let angErr = 0;
      if (k + 1 < nG) {
        const nx = G[k + 1].center[0] - row[f.indexOf('x')], nz = G[k + 1].center[1] - row[f.indexOf('z')];
        angErr = Math.abs(row[f.indexOf('velDir')] - Math.atan2(-nx, nz) * 180 / Math.PI);
      }
      // prefer |offset| <= minPoleGap (gate half width 2.25 m, so 1.25 keeps ≥ 1 m from the pole)
      const sc = row[f.indexOf('speed')] - angErr * 0.15 - Math.max(0, Math.abs(gp.offset) - minPoleGap) * 2;
      if (!best || sc > best.sc) best = { sc, a, b, dir };
    }
    if (!best) return { passed: k, of: nG, skid };
    const da = Math.round((r() * 2 - 1) * err * 120), dl = Math.round((r() * 2 - 1) * err * 120);
    const na = Math.max(free + 1, best.a + da), nb = Math.max(na + 1, best.b + da + dl);
    inputs = [...inputs, [na, best.dir, 0], [nb, 0, 0]];
    free = nb;
    const L = await swish.simulate({ map, segment, overlay, inputs, ticks: nb + 300 });
    const e = L.timeline.events.find(x => x.index === g0 + k && /gate/.test(x.type));
    if (L.timeline.events.some(x => x.type === 'skidStart' && (!e || x.tick <= e.tick))) skid = true;
    if (!e || e.type !== 'gatePassed') return { passed: k, of: nG, skid, missedAfterNoise: true };
  }
  return { passed: nG, of: nG, skid, inputs };
};
