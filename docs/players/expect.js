// Agent-side evaluator for swish-run.scenario/v1 (the format of phase 1o), until swish.scenario.run exists.
// Inject into the published game page (?dev). Uses only swish.simulate and swish.exportMap.
// Limits vs. 1o: samples are 10 Hz (moments are interpolated), `time` is the moment the rider's z crosses
// the section end (interpolated); with no window, metrics cover the start to the finish; skidTime is skidStart → next carveStart. See README.md.
window.swishExpect = (() => {
  const secCache = {};
  async function section(mapId, seg) {
    const k = mapId + '/' + seg;
    if (!secCache[k]) {
      const ex = await swish.exportMap(mapId, { segment: seg });
      const s = ex.sections.find(x => x.name === seg);
      const gates = ex.gates.list.filter(g => g.section === seg);
      secCache[k] = { z0: s.z0, z1: s.z1, gates, idx: new Set(gates.map(g => g.index)), hash: ex.context && ex.context.map && ex.context.map.hash };
    }
    return secCache[k];
  }
  const OPS = {
    '==': (a, b) => a === b, '!=': (a, b) => a !== b, '<': (a, b) => a < b, '<=': (a, b) => a <= b,
    '>': (a, b) => a > b, '>=': (a, b) => a >= b, between: (a, b) => a >= b[0] && a <= b[1],
  };
  function unwrap(hs) { const o = [hs[0]]; for (let i = 1; i < hs.length; i++) { let d = hs[i] - hs[i - 1]; while (d > 180) d -= 360; while (d < -180) d += 360; o.push(o[i - 1] + d); } return o; }

  async function run(sc, opts = {}) {
    const sec = await section(sc.map.id, sc.segment);
    const lastIn = Math.max(...sc.inputs.map(r => r[0]));
    const ticks = sc.ticks || Math.max(lastIn + 240, 1500);
    const L = await swish.simulate({
      map: sc.map.id, segment: sc.segment, character: sc.character || 'base',
      config: (sc.config && sc.config.name) || 'Built-in defaults', overlay: sc.overlay || {}, inputs: sc.inputs, ticks,
    });
    const f = L.timeline.sampleFields, S = L.timeline.samples, ev = L.timeline.events;
    const col = n => f.indexOf(n);
    const T = S.map(r => r[0]), Z = S.map(r => r[col('z')]), H = unwrap(S.map(r => r[col('heading')]));
    // section end
    let tEnd = null;
    for (let i = 1; i < S.length; i++) if (Z[i - 1] < sec.z1 && Z[i] >= sec.z1) { tEnd = T[i - 1] + (T[i] - T[i - 1]) * (sec.z1 - Z[i - 1]) / (Z[i] - Z[i - 1]); break; }
    const tMax = tEnd != null ? tEnd : T[T.length - 1];
    const at = (arr, t) => { if (t <= T[0]) return arr[0]; for (let i = 1; i < T.length; i++) if (T[i] >= t) return arr[i - 1] + (arr[i] - arr[i - 1]) * (t - T[i - 1]) / (T[i] - T[i - 1]); return arr[arr.length - 1]; };
    const colArr = n => S.map(r => r[col(n)]);
    const crashed = ev.some(e => e.type === 'crash' || e.type === 'crashed');
    const spEnd = S[S.length - 1][col('speed')];
    const ended = tEnd != null ? 'finished' : crashed ? 'crashed' : spEnd < 0.5 ? 'stopped' : 'in progress';
    const inSec = e => !/gate/.test(e.type) || sec.idx.has(e.index);
    const E = ev.filter(inSec);

    function win(x) { return x.window || [0, tMax]; } // an explicit window may run past the finish
    function evIn(type, w, fields) {
      return E.filter(e => e.type === type && e.t >= w[0] && e.t <= w[1] && (!fields || Object.entries(fields).every(([k, v]) => e[k] === v)));
    }
    function sampIn(name, w) { const a = colArr(name); const o = []; T.forEach((t, i) => { if (t >= w[0] && t <= w[1]) o.push(a[i]); }); return o; }
    function moment(x, w) {
      if (typeof x.at === 'number') return x.at;
      const m = /^firstEvent:(\w+)$/.exec(x.at || '');
      if (!m) return null;
      const e = evIn(m[1], w)[0];
      return e ? e.t : undefined;
    }
    function metric(x) {
      const w = win(x);
      switch (x.metric) {
        case 'ended': return ended;
        case 'time': return tEnd == null ? null : +tEnd.toFixed(2);
        case 'gatesPassed': return evIn('gatePassed', w).length;
        case 'gatesMissed': return evIn('gateMissed', w).length;
        case 'skidStarts': return evIn('skidStart', w).length;
        case 'skidTime': { let s = 0; for (const k of evIn('skidStart', w)) { const c = E.find(e => e.type === 'carveStart' && e.t > k.t); s += Math.min(c ? c.t : w[1], w[1]) - k.t; } return +s.toFixed(2); }
        case 'minCarve': return +Math.min(...sampIn('carve', w)).toFixed(2);
        case 'maxSlip': return +Math.max(...sampIn('slip', w)).toFixed(2);
        case 'maxEdgeLoad': return +Math.max(...sampIn('edgeLoad', w)).toFixed(2);
        case 'minSpeed': return +Math.min(...sampIn('speed', w)).toFixed(2);
        case 'maxSpeed': return +Math.max(...sampIn('speed', w)).toFixed(2);
        case 'speedOut': return +at(colArr('speed'), tMax).toFixed(2);
        case 'crashes': return E.filter(e => /crash/.test(e.type) && e.t >= w[0] && e.t <= w[1]).length;
        case 'takeoffs': return evIn('takeoff', w).length;
        case 'landings': return evIn('landed', w).length;
        case 'pumps': return evIn('pump', w).length;
        case 'event': return evIn(x.type, w, x.fields).length;
        case 'speedAt': case 'headingAt': case 'carveAt': case 'xAt': case 'zAt': case 'turnedSince': {
          const t = moment(x, w);
          if (t === undefined) return 'no event';
          if (t === null) return 'bad at';
          if (x.metric === 'turnedSince') return +Math.abs(at(H, t) - at(H, w[0])).toFixed(1);
          if (x.metric === 'headingAt') return +at(H, t).toFixed(1);
          const n = { speedAt: 'speed', carveAt: 'carve', xAt: 'x', zAt: 'z' }[x.metric];
          return +at(colArr(n), t).toFixed(2);
        }
        default: throw new Error('unknown metric ' + x.metric);
      }
    }
    const results = (sc.expect || []).map(x => {
      let actual, pass;
      try {
        actual = metric(x);
        if (x.op === 'exists') pass = typeof actual === 'number' && actual > 0;
        else if (x.op === 'absent') pass = actual === 0;
        else if (typeof actual !== 'number' && typeof x.value === 'number') pass = false;
        else pass = OPS[x.op](actual, x.value);
      } catch (e) { actual = 'error: ' + e.message; pass = false; }
      return { label: x.label || x.metric, metric: x.metric, op: x.op, value: x.value, actual, pass };
    });
    return {
      id: sc.id, player: sc.player, status: results.every(r => r.pass) ? 'pass' : 'fail', finalHash: L.finalHash,
      ended, time: tEnd == null ? null : +tEnd.toFixed(2), results, log: opts.keepLog ? L : undefined,
    };
  }
  return { run, section };
})();
