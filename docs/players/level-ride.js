// A human-like player by level: replans each gate from the real state (one main press per gate, plus an
// optional correction tap before it when no single press reaches the gate). The press starts with the
// level's reaction delay and seeded spread; the release is chosen by eye (the length that best reaches the
// gate from that real start), then gets the level's hold bias and half its spread. Always returns the inputs it actually pressed.
// Inject into the published game page (?dev) after one-press.js. Pilot code. See README.md.
window.LEVELS = {
  //          spread ±s   late start   hold bias   aim: max |offset| preferred (gate half width 2.25 m)
  skilled: { err: 0.04, late: 0.00, holdBias: 0.00, poleGap: 1.25 },
  average: { err: 0.08, late: 0.08, holdBias: 0.10, poleGap: 0.90 },
  weak:    { err: 0.15, late: 0.18, holdBias: 0.25, poleGap: 0.50 },
};
window.levelRide = async function ({
  map = 'slalom-ladder', segment, overlay = {}, level = 'skilled', seed = 1,
  starts = [0, 0.15, 0.3, 0.45, 0.6, 0.9, 1.3, 1.8], holds = [0.1, 0.2, 0.3, 0.5, 0.7, 1.0, 1.3],
  taps = [[0, 0.06], [0, 0.12], [0.15, 0.06], [0.15, 0.12]],
}) {
  const P = LEVELS[level];
  let s = (seed * 7919 + level.length * 131) >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 * 2 - 1; };
  const probe = await swish.simulate({ map, segment, overlay, inputs: [[1, 0, 0]], ticks: 240 });
  const g0 = Math.min(...probe.timeline.events.filter(e => /gate/.test(e.type)).map(e => e.index));
  const ex = await swish.exportMap(map, { segment });
  const G = ex.gates.list.filter(g => g.section === segment), nG = G.length;
  let inputs = [[1, 0, 0]], free = 1, sims = 0, notes = [], presses = [];
  const kept = []; // gates passed so far: a new press must not break them (it may start before the skier reaches the last one)
  const okFor = (ev, k) => {
    for (const j of kept) { const x = ev.find(y => y.index === g0 + j && /gate/.test(y.type)); if (!x || x.type !== 'gatePassed') return null; }
    const e = ev.find(x => x.index === g0 + k && /gate/.test(x.type));
    return e && e.type === 'gatePassed' ? e : null;
  };
  const tryPlan = async (pre, k) => {
    let best = null;
    for (const dir of [1, -1]) for (const st of starts) for (const T of holds) {
      const base = pre.length ? pre[pre.length - 1][0] : free;
      const a = base + Math.round(st * 120), b = a + Math.max(1, Math.round(T * 120));
      const L = await swish.simulate({ map, segment, overlay, inputs: [...inputs, ...pre, [a, dir, 0], [b, 0, 0]], ticks: b + 300 });
      sims++;
      const ev = L.timeline.events;
      const e = okFor(ev, k);
      if (!e) continue;
      if (ev.some(x => x.type === 'skidStart' && x.tick > free && x.tick <= e.tick + 30)) continue;
      const f = L.timeline.sampleFields, row = L.timeline.samples.filter(x => x[0] <= e.t).pop();
      let angErr = 0;
      if (k + 1 < nG) {
        const nx = G[k + 1].center[0] - row[f.indexOf('x')], nz = G[k + 1].center[1] - row[f.indexOf('z')];
        angErr = Math.abs(row[f.indexOf('velDir')] - Math.atan2(-nx, nz) * 180 / Math.PI);
      }
      const sc = row[f.indexOf('speed')] - angErr * 0.15 - Math.max(0, Math.abs(e.offset) - P.poleGap) * 2;
      if (!best || sc > best.sc) best = { sc, a, b, dir };
    }
    return best;
  };
  for (let k = 0; k < nG; k++) {
    let pre = [], best = await tryPlan([], k);
    if (!best) for (const tdir of [1, -1]) for (const [ts, tl] of taps) {
      const ta = free + Math.round(ts * 120), tb = ta + Math.round(tl * 120);
      const cand = await tryPlan([[ta, tdir, 0], [tb, 0, 0]], k);
      if (cand && (!best || cand.sc > best.sc)) { best = cand; pre = [[ta, tdir, 0], [tb, 0, 0]]; }
    }
    if (!best) {
      // A human doesn't give up: skip this gate and aim for the next; after the last gate, turn back down the fall line.
      notes.push({ tick: free, text: `Gate ${k + 1} is lost; aiming for the next one` });
      if (k === nG - 1) {
        const L = await swish.simulate({ map, segment, overlay, inputs, ticks: free + 2 }); sims++;
        const f = L.timeline.sampleFields, h = L.timeline.samples[L.timeline.samples.length - 1][f.indexOf('heading')];
        if (Math.abs(h) > 15) {
          const a = free + 1, b = a + Math.round(Math.abs(h) / 60 * 120);
          inputs.push([a, h > 0 ? -1 : 1, 0], [b, 0, 0]); free = b;
          presses.push([+(a / 120).toFixed(2), h > 0 ? -1 : 1, +((b - a) / 120).toFixed(2), 'recover']);
        }
      }
      continue;
    }
    // execute with the level's habits
    const jit = () => Math.round(rnd() * P.err * 120);
    const shift = Math.round(P.late * 120);
    for (let i = 0; i < pre.length; i += 2) {
      const ta = Math.max(free + 1, pre[i][0] + shift + jit()), tb = Math.max(ta + 1, ta + (pre[i + 1][0] - pre[i][0]) + Math.round(jit() / 2));
      inputs.push([ta, pre[i][1], 0], [tb, 0, 0]); free = tb;
      presses.push([+(ta / 120).toFixed(2), pre[i][1], +((tb - ta) / 120).toFixed(2), 'tap']);
      notes.push({ tick: ta, text: `Correction tap ${pre[i][1] > 0 ? 'right' : 'left'} before gate ${k + 1}` });
    }
    const na = Math.max(free + 1, best.a + shift + jit());
    // Release by eye: from the real (late, jittered) start, pick the release that best reaches the gate,
    // as a human watching the next gate would; then add the level's hold bias and half its spread.
    let eye = best.b - best.a, eyeSc = -1e9;
    for (let d = -36; d <= 36; d += 3) {
      const len = best.b - best.a + d; if (len < 1) continue;
      const L = await swish.simulate({ map, segment, overlay, inputs: [...inputs, [na, best.dir, 0], [na + len, 0, 0]], ticks: na + len + 300 });
      sims++;
      const ev = L.timeline.events, e = okFor(ev, k);
      if (!e || ev.some(x => x.type === 'skidStart' && x.tick > free && x.tick <= e.tick + 30)) continue;
      let angErr = 0;
      if (k + 1 < nG) {
        const f = L.timeline.sampleFields, row = L.timeline.samples.filter(x => x[0] <= e.t).pop();
        const nx = G[k + 1].center[0] - row[f.indexOf('x')], nz = G[k + 1].center[1] - row[f.indexOf('z')];
        angErr = Math.abs(row[f.indexOf('velDir')] - Math.atan2(-nx, nz) * 180 / Math.PI);
      }
      const sc = -Math.max(0, Math.abs(e.offset) - P.poleGap) * 2 - angErr * 0.15 - Math.abs(d) * 0.001;
      if (sc > eyeSc) { eyeSc = sc; eye = len; }
    }
    const nb = Math.max(na + 1, na + eye + Math.round(P.holdBias * 120) + Math.round(jit() / 2));
    inputs.push([na, best.dir, 0], [nb, 0, 0]); free = nb;
    { const L = await swish.simulate({ map, segment, overlay, inputs, ticks: nb + 300 }); sims++;
      kept.splice(0, kept.length, ...Array.from({ length: k + 1 }, (_, j) => j).filter(j => {
        const x = L.timeline.events.find(y => y.index === g0 + j && /gate/.test(y.type)); return x && x.type === 'gatePassed'; })); }
    presses.push([+(na / 120).toFixed(2), best.dir, +((nb - na) / 120).toFixed(2), 'hold']);
    if (k === 0) notes.push({ tick: na, text: `${level}: one hold per gate (spread ±${P.err}s, ${P.late}s late, holds +${P.holdBias}s)` });
  }
  return { segment, level, seed, inputs, notes, presses, sims, g0 };
};
