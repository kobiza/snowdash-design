// Closed test set runner (docs/tests/README.md). Inject into the published game (?dev) in Claude in Chrome.
// Usage:
//   SWT.start({suites, config: 'baseline'|'working', overlay, stage, knownGaps, snapshots})   // runs in the background
//   SWT.poll()       -> {done, progress} ; SWT.summary() -> compact results ; SWT.result -> full results
// suites: the parsed docs/tests/pilot/*.json files (or only their tests up to the stage, same shape).
// overlay: {} for baseline, working.json overlay for working. knownGaps: id patterns ('TL-overhold-*') from
// working.json baselineKnownGaps (baseline runs only). snapshots: {testId: hash} for this config and fingerprint.
// Uses only the game's own API: swish.info, swish.scenario.run (logs at 120 Hz), swish.replay.
window.SWT = (() => {
  const S = { result: null, error: null, progress: { done: 0, total: 0, phase: 'idle' } };
  const r3 = v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
  const glob = p => new RegExp('^' + p.trim().split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');

  // ---- scenario building ----
  function scenario(suite, t, overlay, idSuffix = '') {
    const d = suite.defaults;
    const sc = {
      format: 'swish-run.scenario/v1', id: t.id + idSuffix, title: t.title, player: 'probe',
      map: t.map || d.map, segment: t.segment, character: t.character || d.character,
      environment: t.environment || d.environment, config: t.config || d.config,
      overlay, start: t.start || null, inputs: t.inputs,
      expect: (t.rules || []).filter(r => !r.by).map(({ scope, note, ...r }) => r),
    };
    if (t.until != null) sc.until = t.until;
    return sc;
  }

  // ---- log helpers (timeline samples at 120 Hz) ----
  function series(log) {
    const tl = log.timeline, f = tl.sampleFields, ix = Object.fromEntries(f.map((k, i) => [k, i]));
    return { ix, rows: tl.samples, events: tl.events || [] };
  }
  const inWin = (row, ix, w) => !w || (row[ix.t] >= w[0] - 1e-9 && row[ix.t] <= w[1] + 1e-9);
  const sampleAt = (s, t) => s.rows.find(r => r[s.ix.t] >= t - 1e-9) || s.rows[s.rows.length - 1];
  const val = (s, field, t) => sampleAt(s, t)[s.ix[field]];

  function runnerRule(rule, res) {
    const s = res.series;
    if (rule.sample) {
      // fromTick: rows from that tick on (sample index = tick at 120 Hz); t is rounded to 2 decimals, so a time window can't cut between two ticks
      const rows = rule.fromTick != null ? s.rows.slice(rule.fromTick) : s.rows.filter(r => inWin(r, s.ix, rule.window)), k = s.ix[rule.sample];
      if (k == null) return { pass: false, actual: null, detail: 'no sample field ' + rule.sample };
      if (rule.op === 'absMax<=') { const a = Math.max(...rows.map(r => Math.abs(r[k]))); return { pass: a <= rule.value, actual: r3(a) }; }
      if (rule.op === 'near') { const a = val(s, rule.sample, rule.at); return { pass: Math.abs(a - rule.value) <= rule.tol, actual: r3(a) }; }
      if (rule.op === 'nonIncreasing') { let worst = 0; for (let i = 1; i < rows.length; i++) worst = Math.max(worst, rows[i][k] - rows[i - 1][k]); return { pass: worst <= 0, actual: r3(worst), detail: 'largest rise' }; }
    }
    if (rule.events) {
      const n = s.events.filter(e => e.type === rule.events).length;
      if (rule.op === 'count==') return { pass: n === rule.value, actual: n };
    }
    if (rule.replay) {
      const a = rule.replay.split('.').reduce((o, k) => (o == null ? o : o[k]), res.replay);
      if (rule.op === '>=') return { pass: a != null && a >= rule.value, actual: r3(a) };
    }
    return { pass: false, actual: null, detail: 'unknown runner rule' };
  }

  function record(item, res) {
    const s = res.series, m = res.measure || {};
    const firstSkid = s.events.find(e => e.type === 'skidStart');
    const [name, arg] = item.split(':');
    switch (name) {
      case 'headingAt': return r3(val(s, 'heading', +arg));
      case 'speedAt': return r3(val(s, 'speed', +arg));
      case 'mountainAngleAt': return r3(val(s, 'mountainAngle', +arg));
      case 'radius': {
        const [a, b] = arg.split('-').map(Number), rows = s.rows.filter(r => inWin(r, s.ix, [a, b]));
        let dist = 0; for (let i = 1; i < rows.length; i++) dist += rows[i][s.ix.speed] * (rows[i][s.ix.t] - rows[i - 1][s.ix.t]);
        const dh = Math.abs(rows[rows.length - 1][s.ix.heading] - rows[0][s.ix.heading]) * Math.PI / 180;
        return dh > 1e-6 ? r3(dist / dh) : null;
      }
      case 'firstSkidTime': return firstSkid ? r3(firstSkid.t) : null;
      case 'mountainAngleAtSkid': return firstSkid ? r3(val(s, 'mountainAngle', firstSkid.t)) : null;
      case 'speedAtSkid': return firstSkid ? r3(val(s, 'speed', firstSkid.t)) : null;
      case 'speedAtSkid+1': return firstSkid ? r3(val(s, 'speed', firstSkid.t + 1)) : null;
      case 'maxMountainAngle': return r3(Math.max(...s.rows.map(r => Math.abs(r[s.ix.mountainAngle]))));
      case 'maxFallAngle': return r3(Math.max(...s.rows.map(r => Math.abs(r[s.ix.fallAngle]))));
      default: return r3(m[name] ?? null);
    }
  }

  function mirror(a, b, tol) {
    const A = a.series, B = b.series, n = Math.min(A.rows.length, B.rows.length);
    let dh = 0, dx = 0, ds = 0;
    for (let i = 0; i < n; i++) {
      dh = Math.max(dh, Math.abs(A.rows[i][A.ix.heading] + B.rows[i][B.ix.heading]));
      dx = Math.max(dx, Math.abs(A.rows[i][A.ix.x] + B.rows[i][B.ix.x]));
      ds = Math.max(ds, Math.abs(A.rows[i][A.ix.speed] - B.rows[i][B.ix.speed]));
    }
    const pass = A.rows.length === B.rows.length && dh <= tol.heading && dx <= tol.x && ds <= tol.speed;
    return { pass, actual: { heading: r3(dh), x: r3(dx), speed: r3(ds), samples: [A.rows.length, B.rows.length] } };
  }

  async function runBatch(scs) {
    const R = await swish.scenario.run(scs, { logs: 'all', sampleHz: 120 });
    return { context: R.context, byId: Object.fromEntries(R.scenarios.map(s => [s.id, s])) };
  }

  async function run({ suites, config, overlay, stage = 1, knownGaps = [], snapshots = {} }) {
    const info = await swish.info();
    const gaps = config === 'baseline' ? knownGaps.map(glob) : [];
    const all = suites.flatMap(su => su.tests.filter(t => t.stage <= stage).map(t => ({ su, t })));
    const rides = all.filter(x => x.t.kind === 'ride'), compares = all.filter(x => x.t.kind === 'compare');
    S.progress = { done: 0, total: all.length, phase: 'rides' };
    const res = {};
    // 1. rides
    for (const { su, t } of rides) {
      if (!Array.isArray(t.inputs)) { res[t.id] = { id: t.id, result: 'fail', error: 'inputs not recorded: ' + t.inputs }; continue; }
      const sc = scenario(su, t, overlay);
      const bad = await swish.scenario.validate(sc);
      if (bad && bad.length) { res[t.id] = { id: t.id, result: 'fail', error: 'validation: ' + JSON.stringify(bad) }; continue; }
      let out;
      try { out = (await runBatch([sc])).byId[t.id]; } catch (e) { res[t.id] = { id: t.id, result: 'fail', error: String(e) }; continue; }
      const r = { id: t.id, suite: su.suite, finalHash: out.finalHash, configHash: out.configHash, finalTick: out.finalTick, status: out.status, measure: out.measure, series: series(out.log), log: out.log };
      if ((t.rules || []).some(x => x.replay)) r.replay = await swish.replay(out.log);
      // rules
      const gameRules = (t.rules || []).filter(x => !x.by), rows = [];
      gameRules.forEach((rule, i) => { const e = out.expectations[i] || {}; rows.push({ label: rule.label, scope: !!rule.scope, pass: !!e.pass, actual: r3(e.actual), detail: e.detail }); });
      (t.rules || []).filter(x => x.by === 'runner').forEach(rule => rows.push({ label: rule.label, scope: false, ...runnerRule(rule, r) }));
      r.rules = rows;
      r.record = Object.fromEntries((t.record || []).map(k => [k, record(k, r)]));
      const failed = rows.filter(x => !x.scope && !x.pass);
      // Out of scope only if the scope line was crossed before the first failure (a skid at 42 deg in a
      // hold that later passes 95 deg is a failure, not out of scope). Fixed after run 1, 2026-12-06.
      const crossT = (t.rules || []).filter(x => x.scope && x.metric === 'maxMountainAngle')
        .map(x => (r.series.rows.find(row => inWin(row, r.series.ix, x.window) && Math.abs(row[r.series.ix.mountainAngle]) > x.value) || [])[r.series.ix.t])
        .filter(v => v != null);
      const firstFailT = Math.min(Infinity, ...(t.rules || []).filter((x, i) => !x.scope && rows.find(rw => rw.label === x.label && !rw.pass)).map(x => {
        if (x.metric === 'skidStarts') { const e = r.series.events.find(e => e.type === 'skidStart' && (!x.window || (e.t >= x.window[0] && e.t <= x.window[1]))); return e ? e.t : 0; }
        if (x.metric === 'minCarve') { const row = r.series.rows.find(row => inWin(row, r.series.ix, x.window) && row[r.series.ix.carve] < x.value); return row ? row[r.series.ix.t] : 0; }
        if (x.events) { const e = r.series.events.find(e => e.type === x.events); return e ? e.t : 0; } // e.g. the first overturn event (fixed after run 2)
        return 0; // unknown timing: treat the failure as coming first
      }));
      const outScope = rows.some(x => x.scope && !x.pass) && (failed.length === 0 || (crossT.length > 0 && Math.min(...crossT) < firstFailT));
      const snap = snapshots[t.id];
      r.snapshot = !t.snapshot ? 'n/a' : snap == null ? 'new' : snap === out.finalHash ? 'same' : 'changed';
      const gap = gaps.some(g => g.test(t.id));
      r.result = outScope ? 'out of scope' : failed.length ? (gap ? 'known gap' : 'fail') : r.snapshot === 'changed' ? 'changed' : r.snapshot === 'new' ? 'new' : 'pass';
      if (gap && !failed.length && !outScope) r.gapPassed = true; // a known gap that passes is a surprise
      res[t.id] = r;
      S.progress.done++;
    }
    // 2. compares
    S.progress.phase = 'compares';
    for (const { su, t } of compares) {
      const a = res[t.a];
      if (!a || !a.series) { res[t.id] = { id: t.id, result: 'fail', error: 'ride ' + t.a + ' missing' }; S.progress.done++; continue; }
      let c;
      if (t.relation === 'mirror') {
        const b = res[t.b];
        c = b && b.series ? mirror(a, b, t.tol) : { pass: false, actual: null, detail: 'ride ' + t.b + ' missing' };
      } else if (t.relation === 'sameHash' && a.result === 'out of scope') {
        // "the rule never acts" only applies below the line; past it the rule is meant to act (fixed after run 2)
        res[t.id] = { id: t.id, suite: su.suite, relation: t.relation, pass: true, actual: null, result: 'out of scope', detail: 'ride ' + t.a + ' is out of scope' };
        S.progress.done++; continue;
      } else if (t.relation === 'sameHash') {
        const ta = su.tests.find(x => x.id === t.a);
        try {
          const out = (await runBatch([scenario(su, { ...ta, rules: [] }, { ...overlay, ...t.bPatch }, '-b')])).byId[t.a + '-b'];
          c = { pass: out.finalHash === a.finalHash, actual: { a: a.finalHash, b: out.finalHash } };
        } catch (e) { c = { pass: false, actual: null, detail: String(e) }; }
      }
      res[t.id] = { id: t.id, suite: su.suite, relation: t.relation, ...c, result: c.pass ? 'pass' : 'fail' };
      S.progress.done++;
    }
    S.progress.phase = 'done';
    return { context: { build: info.build, simCode: info.simCode, math: info.machine && info.machine.mathFingerprint, config, overlay, stage, date: new Date().toISOString().slice(0, 10) }, results: res };
  }

  function summary() {
    if (!S.result) return null;
    const R = Object.values(S.result.results), counts = {};
    R.forEach(r => { counts[r.result] = (counts[r.result] || 0) + 1; });
    return {
      context: S.result.context, counts,
      tests: R.map(r => ({ id: r.id, result: r.result, gapPassed: r.gapPassed, hash: r.finalHash, configHash: r.configHash, snapshot: r.snapshot, error: r.error,
        failed: (r.rules || []).filter(x => !x.pass).map(x => [x.label, x.actual, x.scope ? 'scope' : '']),
        record: r.record, actual: r.relation ? r.actual : undefined })),
    };
  }

  return {
    start(opts) { S.result = null; S.error = null; run(opts).then(r => (S.result = r)).catch(e => (S.error = String(e && e.stack || e))); return 'started'; },
    poll: () => ({ done: !!S.result || !!S.error, error: S.error, progress: S.progress }),
    summary, get result() { return S.result; }, scenario,
  };
})();
