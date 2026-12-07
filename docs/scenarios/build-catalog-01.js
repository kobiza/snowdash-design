// Catalog 01 (turning): builds the swish-run.scenario/v1 objects. Inject into the published game (?dev)
// after players/one-press.js, players/level-ride.js and players/expect.js. Made on simCode b74da84c (6d935606).
// Probes are fixed inputs. Level rides are regenerated: levelRide({segment, overlay: CANDIDATE, level, seed})
// is deterministic on the same simCode. Perfect plans and the anomaly rides are stored below as made.
window.CAT01 = (() => {
  const CANDIDATE = { steerCarveCap: 1.05, steerRamp: 0.15, overturnAngle: 100, overturnFade: 15 }; // overturn keys need phase 1p (simCode bb3632b3)
  const CELLS = ['v17-r14', 'v17-r10', 'v20-r20', 'v20-r14'];
  const PERFECT_TIME = { 'v17-r14': 12.61, 'v17-r10': null, 'v20-r20': 9.49, 'v20-r14': 10.47 };
  const PERFECT_INPUTS = {
    'v17-r14': [[1,0,0],[55,-1,0],[211,0,0],[319,1,0],[475,0,0],[631,-1,0],[751,0,0],[967,1,0],[1003,0,0],[1057,1,0],[1117,0,0]],
    'v17-r10': [[1,0,0],[55,-1,0],[211,0,0],[367,1,0],[427,0,0],[481,1,0],[565,0,0],[781,-1,0],[937,0,0]],
    'v20-r20': [[1,0,0],[19,-1,0],[175,0,0],[211,1,0],[367,0,0],[475,-1,0],[631,0,0],[685,1,0],[805,0,0],[1021,-1,0],[1033,0,0]],
    'v20-r14': [[1,0,0],[19,-1,0],[175,0,0],[283,1,0],[439,0,0],[511,-1,0],[547,0,0],[565,-1,0],[685,0,0],[793,1,0],[949,0,0]],
  };
  const rows = s => { const n = s.split(' ').map(Number), o = []; for (let i = 0; i < n.length; i += 3) o.push(n.slice(i, i + 3)); return o; };
  // Anomaly rides worth watching (see README "Results, run 1")
  const ANOMALY_INPUTS = {
    'fast-v20-r14-weak-s2': rows('1 0 0 62 -1 0 174 0 0 179 -1 0 260 0 0 286 1 0 303 0 0 331 1 0 536 0 0 544 -1 0 559 0 0 578 -1 0 767 0 0 790 -1 0 805 0 0 853 1 0 1056 0 0'),
    'fast-v20-r20-average-s2': rows('1 0 0 51 -1 0 143 0 0 145 -1 0 197 0 0 252 1 0 381 0 0 460 -1 0 562 0 0 779 1 0 944 0 0'),
    'fast-v17-r14-skilled-s3': rows('1 0 0 58 -1 0 141 0 0 211 -1 0 263 0 0 284 -1 0 292 0 0 446 1 0 601 0 0 619 1 0 631 0 0 736 -1 0 885 0 0 1103 1 0 1221 0 0'),
  };
  const base = (id, seg, title, player) => ({
    format: 'swish-run.scenario/v1', id, title, player, map: { id: 'slalom-ladder', hash: '54542a7d' }, segment: seg,
    character: 'base', environment: 'map default', config: { name: 'Built-in defaults', values: {} }, overlay: CANDIDATE, start: null,
  });
  function probes() {
    const P = [], spd = { 'v14-r28': 14, 'v17-r28': 17, 'v20-r28': 20 };
    for (const seg of Object.keys(spd)) {
      const v = spd[seg];
      for (const dir of [1, -1]) {
        const d = dir > 0 ? 'right' : 'left', s = base(`g1b-overhold-${v}-${d}`, seg, `Hold ${d} 3 s from a straight run at ${v} m/s`, 'probe');
        s.inputs = [[1, 0, 0], [30, dir, 0], [390, 0, 0]];
        s.until = 4; // ride on past the hold to see a late skid
        s.notes = [{ tick: 30, text: `Hold ${d} 3 s: a carve first, then it should break into a skid 100 to 120 degrees from the fall line` }];
        s.expect = [
          { metric: 'event', type: 'skidStart', op: 'exists', window: [0.25, 3.25], label: 'The over-long hold breaks into a skid' },
          { metric: 'fallAngleAt', op: 'between', value: [100, 120], window: [0.25, 3.25], at: 'firstEvent:skidStart', label: '…when the skis point 100 to 120 degrees from the fall line' },
        ];
        P.push(s);
      }
      for (const T of (v === 14 ? [0.4, 0.8, 1.0] : [0.4, 0.8, 1.2])) {
        const b = 30 + Math.round(T * 120), w = [0.25, +(b / 120).toFixed(2)];
        const s = base(`g1-arc-${v}-${T}`, seg, `Hold right ${T} s at ${v} m/s: a clean arc`, 'probe');
        s.inputs = [[1, 0, 0], [30, 1, 0], [b, 0, 0]];
        s.notes = [{ tick: 30, text: `Hold right ${T} s: should stay on the edge` }];
        s.expect = [
          { metric: 'skidStarts', op: '==', value: 0, window: w, label: 'No skid' },
          { metric: 'minCarve', op: '>=', value: 0.85, window: w, label: 'Stays carving (min carve at least 0.85)' },
          { metric: 'maxFallAngle', op: '<=', value: 95, window: w, label: 'Stays within 95 degrees of the fall line (else the case is out of scope)' },
        ];
        P.push(s);
      }
      const s = base(`g5-tap-${v}`, seg, `Tap right 0.1 s at ${v} m/s: a small correction`, 'probe');
      s.inputs = [[1, 0, 0], [30, 1, 0], [42, 0, 0]];
      s.notes = [{ tick: 30, text: 'Tap right 0.1 s' }];
      s.expect = [
        { metric: 'turnedSince', op: 'between', value: [1, 12], window: [0.25, 0.65], at: 0.65, label: 'Turns 1 to 12 degrees' },
        { metric: 'skidStarts', op: '==', value: 0, window: [0.25, 1.0], label: 'No skid' },
      ];
      P.push(s);
    }
    return P;
  }
  function fast(seg, level, inputs, notes = [], seed = null) {
    const v = +seg.slice(1, 3), pt = PERFECT_TIME[seg], nG = 5;
    const E = {
      perfect: [{ metric: 'gatesPassed', op: '==', value: nG, label: 'All gates' }, { metric: 'skidStarts', op: '==', value: 0, label: 'No skid' }, { metric: 'speedOut', op: '>=', value: v - 3, label: `Keeps speed (out at least ${v - 3} m/s)` }],
      skilled: [{ metric: 'gatesPassed', op: '==', value: nG, label: 'All gates' }, { metric: 'skidStarts', op: '==', value: 0, label: 'No skid' }, { metric: 'time', op: '<=', value: pt ? +(pt + 0.3).toFixed(2) : 99, label: 'Within 0.3 s of the perfect ride' }],
      average: [{ metric: 'ended', op: '==', value: 'finished', label: 'Finishes' }, { metric: 'gatesPassed', op: '>=', value: nG - 1, label: 'Misses at most one gate' }, { metric: 'skidTime', op: '<=', value: 0.3, label: 'Skids at most 0.3 s' }, { metric: 'time', op: '<=', value: pt ? +(pt + 1).toFixed(2) : 99, label: 'Within 1 s of the perfect ride' }],
      weak: [{ metric: 'ended', op: '==', value: 'finished', label: 'Finishes (no stop, no crash)' }, { metric: 'gatesPassed', op: '>=', value: nG - 2, label: 'Passes at least 3 gates' }, { metric: 'minSpeed', op: '>=', value: 8, label: 'A mistake costs speed, not the run (never below 8 m/s)' }, { metric: 'skidTime', op: '<=', value: 1.0, label: 'No long skid (at most 1 s)' }],
    }[level];
    const s = base(`fast-${seg}-${level}${seed ? '-s' + seed : ''}`, seg, `${level[0].toUpperCase() + level.slice(1)}: ${seg}, one hold per gate`, level);
    return Object.assign(s, { inputs, notes, expect: E });
  }
  async function build({ regenerate = false } = {}) {
    const out = probes();
    for (const c of CELLS) out.push(fast(c, 'perfect', PERFECT_INPUTS[c], [{ tick: PERFECT_INPUTS[c][1][0], text: 'Perfect: best one-hold-per-gate plan found by search' }]));
    for (const c of CELLS) for (const level of ['skilled', 'average', 'weak']) for (const seed of [1, 2, 3, 4, 5]) {
      const id = `fast-${c}-${level}-s${seed}`;
      if (ANOMALY_INPUTS[id] && !regenerate) { out.push(fast(c, level, ANOMALY_INPUTS[id], [], seed)); continue; }
      if (!regenerate) continue; // ~20 s per ride
      const r = await levelRide({ segment: c, overlay: CANDIDATE, level, seed });
      out.push(fast(c, level, r.inputs, r.notes, seed));
    }
    return out;
  }
  return { CANDIDATE, CELLS, probes, fast, build };
})();
