// Recipe player: executes a map's recipe rule on the ride as it happens. No search: one or two simulate calls
// per feature, to find when the rider reaches it. See ../map-recipes.md (§2 rule format, §4 recipe player, §8–9 runs).
// Inject into the published game page (?dev). First rule: Pump (technique.md §2.1), for the Rollers map.
//
// Pump rule v2 (2026-12-06, after run 1):
//   top      : the game's own "top", which arms the pump window (measured with extend events, phase-1r e490620e):
//              whichever comes first of (a) the snow under the skis stops climbing (surface pitch crosses 0; before it a
//              release pops) and (b) an `absorbCrest` event (the crouched rider would have left the snow here).
//              On a downhill base (a) comes before the geometric crest; at speed (b) can come first. If neither happens
//              (e.g. 0.75 m rollers on the 8.3° base at 16 m/s), the roller can't be pumped at all.
//              The game's best moment is ~0.2 s after the top (pump window 0.25 s); labels early / best / late.
//   trigger  : the top is LEAD s ahead (time at the rider's current speed, read from the ride itself)
//   action   : crouch, but never before the trough in front of that roller
//   end      : release REL s after the rider passes the top; if the rider is in the air then, keep the crouch
//              (absorb the landing) and release LAND s after touchdown (land and pump)
//   no top   : hold the crouch over the roller (absorb), release in the next trough
//   stand    : between rollers
// Geometry: roller feature (z0, z1, amp = peak-to-trough H, wavelength λ): crest k at z0 + λ(k + 1/2), trough at z0 + λk
// (checked on the rider's height, run 1). Surface downhill slope = tan(base) + (πH/λ)·sin(2π(z − crest)/λ), so the top is at
// crest − (λ/2π)·asin(tan(base)·λ/(πH)), when tan(base)·λ/(πH) ≤ 1. Base pitch from terrain.generator.profile.
//
// Phase 1t: the game now logs every window (`pumpWindow` event, `pumpWin` field) and absorbCrest is NOT a reason
// (the reasons are groundFallsAway / backsideStart / downslopeLanding; best = window tick + 14). v3 should read the window
// from the log instead of the geometry below (map-recipes.md §10).
// v1 (run 1) used the geometric crest as the top: wrong on small rollers (the game's top is earlier, or absent).
window.recipeRide = async function ({ map = 'rollers', segment, config = { name: 'Built-in defaults', values: {} }, overlay = {},
  LEAD = 0.5, REL = 0.2, LAND = 0.05, holdAll = false, none = false }) {
  const ex = await swish.exportMap(map, { segment });
  const sec = ex.sections.find(s => s.name === segment);
  const gen = ex.terrain.generator;
  const feat = gen.features.find(f => f.type === 'rollers' && f.z0 >= sec.z0 && f.z0 < sec.z1);
  const lam = feat.wavelength, H = feat.amp, n = Math.round((feat.z1 - feat.z0) / lam);
  const pitchAt = (z) => { const P = gen.profile; for (let i = 1; i < P.length; i++) if (z <= P[i][0]) { const [z0, p0] = P[i - 1], [z1, p1] = P[i]; return p0 + (p1 - p0) * (z - z0) / (z1 - z0); } return P[P.length - 1][1]; };
  const rollers = Array.from({ length: n }, (_, k) => {
    const crest = feat.z0 + lam * (k + 0.5), trough = feat.z0 + lam * k, q = Math.tan(pitchAt(crest) * Math.PI / 180) * lam / (Math.PI * H);
    return { crest, trough, next: feat.z0 + lam * (k + 1), top: q <= 1 ? crest - lam / (2 * Math.PI) * Math.asin(q) : null, q: +q.toFixed(3) };
  });
  const sim = (inputs) => swish.simulate({ map, segment, config, overlay, inputs, ticks: 120 * 20, sampleHz: 120 });
  const tickAt = (L, zz) => { const F = L.timeline.sampleFields, S = L.timeline.samples, iz = F.indexOf('z'), it = F.indexOf('t');
    for (let i = 1; i < S.length; i++) if (S[i - 1][iz] < zz && S[i][iz] >= zz) { const a = S[i - 1], b = S[i]; return Math.round((a[it] + (b[it] - a[it]) * (zz - a[iz]) / (b[iz] - a[iz]) - S[0][it]) * 120) + 1; }
    return null; };
  const airAt = (L, tick) => { const F = L.timeline.sampleFields, S = L.timeline.samples; const r = S[Math.min(S.length - 1, Math.max(0, tick - 1))]; return r ? r[F.indexOf('air')] : 0; };
  const touchdownAfter = (L, tick) => { const F = L.timeline.sampleFields, S = L.timeline.samples, ia = F.indexOf('air'); for (let i = tick; i < S.length; i++) if (!S[i][ia] && S[i - 1] && S[i - 1][ia]) return i + 1; return null; };
  if (none) return { inputs: [[1, 0, 0]], rollers, notes: [{ tick: 1, text: 'No input' }] };
  if (holdAll) return { inputs: [[1, 0, 1]], rollers, notes: [{ tick: 1, text: 'Crouch held the whole way' }] };
  let inputs = [[1, 0, 0]]; const notes = [], plan = [];
  for (let k = 0; k < n; k++) {
    const R = rollers[k];
    let L = await sim(inputs);
    const target = R.top ?? (R.crest - lam / 4);   // no pitch top: aim the crouch at the middle of the up face
    let tg = tickAt(L, target), tt = tickAt(L, R.trough);
    if (tg == null) break;
    const last = inputs[inputs.length - 1][0];
    const down = Math.max(last + 1, tt ?? 1, tg - Math.round(LEAD * 120));
    inputs.push([down, 0, 1]);
    L = await sim(inputs);
    let up, why;
    const ac0 = R.top == null && L.timeline.events.find(e => e.type === 'absorbCrest' && e.tick > down && e.tick < (tickAt(L, R.next) ?? 1e9));
    if (ac0) {                                // no pitch top, but the crouched rider would have taken off: that is the top
      tg = ac0.tick; up = tg + Math.round(REL * 120); why = `release ${REL} s after the top (absorbCrest)`;
      if (airAt(L, up)) { const td = touchdownAfter(L, up); if (td) { up = td + Math.round(LAND * 120); why = 'in the air at the release point: absorb the landing, release just after touchdown'; } }
    } else if (R.top == null) {               // no top: absorb the whole roller, stand up in the next trough
      up = Math.max(down + 1, tickAt(L, R.next) ?? (down + 120)); why = 'no top here: absorb, stand in the trough';
    } else {
      tg = tickAt(L, R.top) ?? tg;
      const ac = L.timeline.events.find(e => e.type === 'absorbCrest' && e.tick > down && e.tick < (tickAt(L, R.next) ?? 1e9));
      if (ac && ac.tick < tg) tg = ac.tick;
      up = Math.max(down + 1, tg + Math.round(REL * 120)); why = `release ${REL} s after the top`;
      if (airAt(L, up)) { const td = touchdownAfter(L, up); if (td) { up = td + Math.round(LAND * 120); why = 'in the air at the release point: absorb the landing, release just after touchdown'; } }
    }
    inputs.push([up, 0, 0]);
    plan.push({ roller: k + 1, top: R.top && +R.top.toFixed(2), crest: R.crest, q: R.q, crouch: down, release: up, why });
    notes.push({ tick: down, text: `Roller ${k + 1}: crouch (${((tg - down) / 120).toFixed(2)} s before the ${R.top == null ? 'crest' : 'top'})` });
    notes.push({ tick: up, text: `Roller ${k + 1}: ${why}` });
  }
  return { inputs, rollers, plan, notes };
};
