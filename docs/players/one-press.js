// One held press per gate: beam search over (direction, start delay after the last release, hold length).
// Inject into the published game page (?dev). Uses only swish.simulate and swish.exportMap.
// Pilot code, phase-1l (simCode 61dfc9c4). See README.md.
window.onePress = async function ({
  map = 'slalom-ladder', segment, overlay = {}, B = 4, MAXOFF = 99,
  starts = [0, 0.15, 0.3, 0.45, 0.6, 0.9, 1.3, 1.8],
  holds = [0.1, 0.2, 0.3, 0.5, 0.7, 1.0, 1.3],
}) {
  const probe = await swish.simulate({ map, segment, overlay, inputs: [[1, 0, 0]], ticks: 240 });
  const g0 = Math.min(...probe.timeline.events.filter(e => /gate/.test(e.type)).map(e => e.index));
  const ex = await swish.exportMap(map, { segment });
  const G = ex.gates.list.filter(g => g.section === segment);
  const nG = G.length;
  let beam = [{ inputs: [[1, 0, 0]], free: 1, speeds: [], presses: [] }];
  let sims = 0;
  for (let k = 0; k < nG; k++) {
    const cand = [];
    for (const p of beam) for (const dir of [1, -1]) for (const s of starts) for (const T of holds) {
      const a = p.free + Math.round(s * 120), b = a + Math.max(1, Math.round(T * 120));
      const inputs = [...p.inputs, [a, dir, 0], [b, 0, 0]];
      const L = await swish.simulate({ map, segment, overlay, inputs, ticks: b + 300 });
      sims++;
      const ev = L.timeline.events;
      let ok = true, gp = null;
      for (let j = 0; j <= k; j++) {
        const e = ev.find(x => x.index === g0 + j && /gate/.test(x.type));
        if (!e || e.type !== 'gatePassed') { ok = false; break; }
        if (j === k) gp = e;
      }
      if (!ok) continue;
      if (ev.some(e => e.type === 'skidStart' && e.tick <= gp.tick + 30)) continue;
      if (Math.abs(gp.offset) > MAXOFF) continue;
      const f = L.timeline.sampleFields, row = L.timeline.samples.filter(x => x[0] <= gp.t).pop();
      const sp = row[f.indexOf('speed')];
      let angErr = 0;
      if (k + 1 < nG) {
        const nx = G[k + 1].center[0] - row[f.indexOf('x')], nz = G[k + 1].center[1] - row[f.indexOf('z')];
        angErr = Math.abs(row[f.indexOf('velDir')] - Math.atan2(-nx, nz) * 180 / Math.PI);
      }
      cand.push({ inputs, free: b, speeds: [...p.speeds, +sp.toFixed(2)],
        presses: [...p.presses, [+(a / 120).toFixed(2), dir, T]], score: sp - angErr * 0.15 });
    }
    if (!cand.length) return { segment, passed: k, of: nG, sims, best: beam[0], g0 };
    cand.sort((x, y) => y.score - x.score);
    const seen = new Set(); beam = [];
    for (const c of cand) {
      const key = c.presses.map(p => p.join(',')).join(';');
      if (seen.has(key)) continue;
      seen.add(key); beam.push(c);
      if (beam.length >= B) break;
    }
  }
  return { segment, passed: nG, of: nG, sims, best: beam[0], g0 };
};
