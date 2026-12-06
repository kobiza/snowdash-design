# Automated Testing: How Claude Tests Every Build in the Browser

This is the one test strategy every session follows. **Claude runs the tests itself.** The user publishes builds, rides and gives feedback. The user doesn't run the Test runner, record baselines or paste bot reports for these checks.

Related files:
- [`baselines/`](baselines/README.md): stored bot baselines (data) and their index.
- [`specs/`](specs/): the standard run specs used below.
- [`bot-test-runner.md`](bot-test-runner.md): what the bot levels measure.
- [`ui-glossary.md`](ui-glossary.md): UI names.
- [`tests/`](tests/README.md): the closed regression test set (exact inputs and outputs, triage statuses, definition of done for a run).

## 1. Principles
1. **Same code as the game.** Tests run the published game in a browser, through its own dev API. Never run a copy of the sim elsewhere.
2. **Compare only like with like.** Ride hashes depend on the machine's math (`context.machine.mathFingerprint`). Compare ride hashes only against a baseline or report with the same fingerprint. `configHash` and map hashes don't depend on the machine.
3. **Every result is verified from the report.** Read `context` (build, map hash, `tuning.source`, `differsFromDefaults`) before reading any result. Never assume what ran.
4. **A baseline changes only with the user's OK.** A `changed` cell is an alarm to explain, not something to overwrite.
5. **Timing is never compared.** Ignore `ms`, `elapsedSeconds`, `exportedAt` and `workers`. Timings are only reported as speed figures.

## 2. Setup
| What | Value |
|---|---|
| Published build | `https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/` (non-production; the user publishes it) |
| Dev mode | add `?dev`, or the game ignores run specs |
| URL mode | `?dev#runspec=<URL-encoded JSON, or gzip + base64url>` shows the report in `<pre id="swish-run-report">` |
| Script API | `await swishRun(spec)` returns the report. `swishRunStatus`: `idle` / `running` / `done` / `error`. `swishRunProgress`: `{done, total, elapsedSeconds}`. `swishRunError`. `await swishRunChecks()` runs the run-spec checks. `swishRunEncode(spec)` gives the compressed fragment |
| Known fingerprints | `6d935606`: the user's Mac and the desktop app's built-in browser (baseline stored). `67a6dd00`: the platform AI's headless Chrome 153. `eb8640f0`: Node (the platform AI's check suite and the game's built-in baseline) |

**Browser:** use Claude in Chrome when it's connected. Otherwise use the desktop app's built-in browser; it is allowed for this site because the user asked us to test it. Whatever the browser, **read the fingerprint first** (step 2 below) and pick the baseline file for it.

## 3. Standard procedure
1. **Open** `<URL>?dev` (no fragment). If the user just published, reload so the browser doesn't serve a cached build.
2. **Check the build and the machine.** Run the smoke spec from `specs/smoke.json` (§4, T0) and read:
   - `report.context.build`: it must be the build the user says is published. A different value means a stale or cached build. Stop and tell the user.
   - `report.context.machine.mathFingerprint`: it picks the baseline file.
3. **Run the tests for the occasion** (§4). For runs longer than ~20 s, start without `await` and poll:
   ```js
   window.__r = null; window.__e = null;
   swishRun(spec).then(r => window.__r = r).catch(e => window.__e = String(e)); 'started'
   ```
   ```js
   for (let i = 0; i < 50 && !window.__r && !window.__e; i++) await new Promise(r => setTimeout(r, 1000));
   window.__r ? {done: true, run: window.__r.run} : {done: false, err: window.__e, progress: swishRunProgress}
   ```
4. **Extract only what you need** inside the page: counts, failing cells and baseline counts. A full report is ~800 KB; never dump it. To bring many values out (for example 1,080 cell hashes), return one compact string. If the tool saves an oversized result to a file, parse that file with Python.
5. **Report and log** (§7).

## 4. Test levels
| Level | When | Spec | Expect | Time (11 workers) |
|---|---|---|---|---|
| **T0 Smoke** | every session that tests, and every new build | `specs/smoke.json` and `await swishRunChecks()` | `swishRunChecks` all pass (8/8 in 1k.3); `context.build` as expected | ~1 s + ~7 s |
| **T1 Bot regression** | every new build; before any tuning analysis on a new build | `specs/baseline-check-ladder.json` with the baseline file inline as `baseline` | `report.baseline.cells` = `{same: 144, changed: 0, none: 0}`, no warnings | ~10 s |
| **T2 Tuning sweep** | when we evaluate config changes (variants) | a spec built for the question, e.g. `specs/ramp-sweep-cap12.json` | compared to the previous sweep or to the tuning log | ~47 s for 1,080 cells |
| **T3 Full maps** | after map or bot changes | all test maps × built-in characters × levels 1–3, Built-in defaults | report-only for now (no baseline for Tempo ladder / Arc track / Rollers yet) | minutes |

Inject the baseline into the T1 spec in the page:
```js
const spec = /* contents of specs/baseline-check-ladder.json */;
spec.baseline = /* contents of baselines/slalom-ladder@54542a7d.math-<fingerprint>.json */;
const r = await swishRun(spec);
({counts: r.baseline.cells, source: r.baseline.source, warnings: r.warnings ?? null,
  changed: r.variants.flatMap(v => v.maps.flatMap(m => m.cells)).filter(c => c.baseline === 'changed').map(c => [c.cell, c.status, c.rideHash])})
```
If `warnings` says the baseline's math differs from this machine, the baseline wasn't used. Find or record the right one (§5).

## 5. Baselines
**What a baseline is:** for one map and one machine fingerprint, with Built-in defaults and the 6 built-in characters, it stores every level 2 and 3 cell as `status gatesPassed rideHash`.

Format (the game's own, also the format of **Results › Copy bot baseline**):
```json
{"build": "phase-1k.3", "date": "2026-12-03", "math": "6d935606", "map": "54542a7d",
 "cells": {"L2 base v14-r28": "pass 5 1957fdd8", "L3 base v14-r28": "pass 5 18f7f744", "...": "..."}}
```
- File name: `baselines/<map-id>@<map-hash>.math-<fingerprint>.json`. List each file in `baselines/README.md`.
- **Record a new baseline only when:**
  - there's no baseline for this map and fingerprint (a new machine or browser), or
  - the user approved a change to default bot rides (a new default, a bot technique change, a map change). Say which cells change and why before asking.
- **How to record:**
  1. Run Built-in defaults, levels 2 and 3, all built-in characters, `variants: []`.
  2. In the page, build `cells` from the report, keyed `L<level> <character> <segment>`, with the value `` `${status} ${parseInt(ride.gates)} ${rideHash}` `` (level 1 skipped).
  3. Write the file without retyping hashes: rebuild it in Python from a saved report, or from an oversized tool result saved to a file.
  4. Check that the SHA-256 of `JSON.stringify(baseline)` in the page equals the SHA-256 of the compact JSON in Python.
  5. Run T1 with the new file: expect all `same`.
  6. Do a tamper test once per new file: change one hash, and that cell must show `changed`.
- Never delete an old baseline from history. Replace the file in a commit that names the reason.
- The device storage baseline (**Results › Record bot baseline…**) is optional for the user. The repo files are the reference.

## 6. Reading results
- **T1 `changed` cells:** the bot rode differently on the defaults. Check `configHash` first. If it changed, the config changed (a default, a character or a bot key), so list the differing keys. If `configHash` is the same but the `rideHash` changed, the sim, the bot code or the map changed. Ask the platform AI which, with the cell names and both hashes.
- **Pass counts** by variant and level, plus the required checks (`maps[].expectations`, e.g. `ladder-c-cells-l3`).
- **Bot levels:** L2 failing means the physics may not allow the line. L3 failing while L2 passes is bot technique, not proof that a human can't do it.
- **Reuse:** cells marked `reusedFrom` are copies of identical configs, which is expected (e.g. Green and Purple under cap 1.2).

## 7. Reporting
- Tell the user, in Hebrew: build, fingerprint, the T0/T1 result in one line, then the T2 findings with a small table.
- Add a row to the tuning log in `tuning-workflow.md` §7 for T2 runs and for any T1 `changed`.
- Update `queue.md` when a test verifies a phase.
- Name UI things by their glossary labels.

## 8. Troubleshooting
| Symptom | Cause / action |
|---|---|
| `swishRun` is undefined | `?dev` missing, or a build before phase 1k.3 |
| `context.build` is older than expected | stale cache or not yet published: reload, then ask the user |
| Run refuses: map hash mismatch | the browser holds a device recalibration, or the map changed. Report both hashes |
| Baseline ignored (math warning) | a different fingerprint. Use or record the matching baseline |
| Run seems stuck | read `swishRunStatus`, `swishRunProgress` and `swishRunError`. Don't wait blindly |
| Claude in Chrome isn't connected | use the built-in browser and say so in one line |

## 9. Limits
- The user publishes each build; Claude can't publish.
- Baselines exist only for the Slalom ladder on fingerprint `6d935606` so far.
- Fingerprints that differ may still give equal rides (seen in 1k.3: `67a6dd00` matched `6d935606` on the small spec). Until the cross-machine math phase, still compare only equal fingerprints.
