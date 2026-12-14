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
| **T0b Full suite** | every new build (from 1k.4) | `await swish.checks()` | 94/94, 0 skipped (count by `status`) | ~14–24 s |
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

**After phase 1k.4** (`window.swish`): also compare the game's built-in baseline with our file, `JSON.stringify(sortKeys(await swish.baselines.export(fp)))` against the repo file. A difference means the platform AI changed a built-in baseline without asking. Report it to the user; don't accept it silently. With 1k.4, use `swish.checks()` for the full suite, `swish.exportMap(id)` to refresh `maps/`, and `swish.exportGlossary()` to refresh the glossary, instead of asking the user to paste them.

**Expected suite result on `6d935606`** (phase-1k.4, bundle `index-mUV8k1r7.js`, 2026-12-03): **94/94 pass, 0 skipped**, including a first run in fresh storage started right after load. The *live state untouched* check now compares only the state the API can change (11 keys); the game's own keys, such as `swish-run.quality`, are left out.

The four checks that used to fail on this machine (*No regression* ×2, *Neutral values*, *Purple (1j) others unchanged*) now have expected hashes per fingerprint and pass here. Reference values on `6d935606`: Repeatable state `3765e5aa`, Test Mountain replay `7dd7b940`, ladder v20-r20 replay `1a1fb07a`, Rollers `b3b7592c`, scripted rides `3eabb4d0` / `fc2a3dd0`, neutral values `7dd7b940`, Purple-check others base `7f278d32/24a1db44`, green `215ca372/cf601cf0`, orange `729b5737/a37ab35f`, yellow `8ab615f8/c3cd40db`, teal `12e0518d/8d750a66`.

**Skipped checks:** on a fingerprint with no recorded hashes, the four fingerprint checks come back `status: "skipped"` ("no reference for this machine"). They still have `pass: true`, so count by `status`, not by `pass`. `swish.checks()` returns `skipped` totals. On a new machine, a skipped check means "not compared": record references for it (with the user's OK) before relying on the suite there.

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
- Add a row to the tuning log in `tuning-workflow.md` §9 for T2 runs and for any T1 `changed`.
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
| A tool result comes back blocked or cut | Claude in Chrome blocks JS results that contain `?`, `&`, `=`, `#` or base64-like text, and truncates results at ~1,000–3,000 characters. Return compact JSON with those characters replaced, or save the data out through the local save server (§8.1) |
| A call times out at ~45 s | CDP limit. Start long loops without `await` (into `window.__x`) and poll in calls under ~39 s |
| Every sim suddenly takes ~3 s | several old loops are still running in the page (a re-inject doesn't stop them). Reload the page, run one loop |
| A Watch link opens the old ride | a hash-only change on an open page doesn't reload it. Reload after navigating |
| `\uXXXX` in a script breaks the tool input | write the backslash as `\x5c` |
| `swish.visual.perf` or plain `requestAnimationFrame` locked at exactly 33.3 ms/frame (30 FPS), even with no work | an artifact of the desktop app's browser pane at its default (responsive) size, not the game. Set a fixed viewport (e.g. 1000×750 with `resize_window`), measure, then reset to `desktop`. Seen 2026-12-03: 30 FPS in responsive mode vs. 118 at a 2000×1500 canvas on the same build. Confirmed in the user's Chrome via Claude in Chrome the same day: 116–118 FPS at a full-window 3456×1814 canvas for every swish style. Prefer Claude in Chrome for FPS measurements |
| `swish.checks()` fails "Display (1n.1) 6: gate, no tick…" (key held, tick doesn't move) and "(1n.1) 8" | the desktop app's built-in pane is hidden (its session isn't open in a window; rAF ~24 fps). Seen 2026-12-08 on bug-6; the same build passed 161/0 in Claude in Chrome. Run the suite in Chrome, or with the pane in view |

### 8.1 Moving big data in and out of the page (2026-12-06/07)
- **In:** send large payloads (test suites, player code, a map) as gzip + base64 and decode them in the page with `DecompressionStream('gzip')` (a small helper, e.g. `__gunz(b64)`); the gzip CRC proves the copy is exact. A closure-free player function can be installed with `(0, eval)('(' + src + ')')`.
- **Out, and in from files:** run a tiny local HTTP server as a background task that serves the scratchpad on `http://127.0.0.1:8765` (with CORS) and accepts `POST /save?name=X`, writing the body to `scratchpad/out/`. The page `fetch`es suite files from it and POSTs results to it; then parse them with Python. This is how test-set runs (`tests/results/run-<n>.json`) and big sweeps come out without hitting the output limits. Start it again in each new session; nothing in the repo depends on it.

### 8.2 Hashes and fingerprints, in short
- `simCode` is an FNV-1a hash of the step function's source text, so the preview (unminified) and the published (minified) build show different `simCode` values for the same physics. Compare `simCode` only between published builds.
- Reference rides on `6d935606`: Slalom ladder v20-r20 with inputs `[[1,0,0],[60,1,0],[180,0,0]]`, `ticks` 400 → `95fb3765` on the old defaults (cap 0) and `016b9856` with cap 1.05 + ramp 0.15 (both from 1p.1/1q). After 1y the acceptance and regression hashes live in the closed test set (`tests/`) and the 1y prompt.
- Two built-in bot baselines exist: Node `eb8640f0` (the AI's) and `6d935606` (the user's machine). The AI tends to re-record only its own: check the `6d935606` one after each build.

## 9. Limits
- The user publishes each build; Claude can't publish.
- Baselines exist only for the Slalom ladder on fingerprint `6d935606` so far.
- Fingerprints that differ may still give equal rides (seen in 1k.3: `67a6dd00` matched `6d935606` on the small spec). Until the cross-machine math phase, still compare only equal fingerprints.
- `swish.simulate` logs have no cue layer: `cueHiss` / `cueShake` are always 0 there (seen on phase 1p, 2026-12-05). Check warnings with `swish.replay(log)` (`cues.warnedSkids`, `averageLead`, `shortestLead`).
