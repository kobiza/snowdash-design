# Agent Playbook: What We Can Do Ourselves, and When

Since phases 1k.3 and 1k.4, the agent drives the published game directly through a browser. The game exposes every dev tool as a console API (`window.swish`). The agent can test, export, replay and simulate without the user, in seconds or minutes instead of hours.

This doc says **which capability to use for which situation**. Read it at the start of any session that analyzes, tunes, tests or writes a prompt. The mechanics (URL, procedures, baselines, known failures) are in [`automated-testing.md`](automated-testing.md). The tuning loop and analysis methods are in [`tuning-workflow.md`](tuning-workflow.md).

## 1. The big change
**Before:** the user rode, pressed buttons, pasted JSON, and waited for the platform AI. One question cost one round trip with the user, often several.

**Now:** the agent answers most "what if" and "did it break" questions itself, before involving the user. **The user's time is spent on what only a human can give:** how it feels, whether it's fun, publishing builds, and decisions.

Default stance: **verify and pre-test before you ask.** Never ask the user for something the API can give you.

## 2. Capabilities
| Capability | API | Answers | Cost |
|---|---|---|---|
| Build and machine info | `swish.info()` | Which build is live? Which fingerprint? Is the live tuning default? | instant |
| Full check suite | `swish.checks({filter?})` | Did the build break anything? (sim, maps, layers, bots, exports, glossary, API) | ~14 s |
| Bot runs (run spec) | `swish.run(spec)` | How do bots do across maps × characters × levels × config variants? | ~1 s per 24 cells; full ladder sweep 47 s |
| Bot regression | `swish.run` with `baseline` | Did any default-config bot ride change? | ~10 s |
| Replay | `swish.replay(runLog)` | Does this run log reproduce here? What were its cues? | < 1 s |
| **Simulate** | `swish.simulate({map, segment, character, environment, overlay, inputs, ticks, entrySpeed, entryHeading, sampleHz})` | **The same presses under a different config**: what changes in path, speed, skid, gates? | 6–17 ms per ride |
| Scripted run | `swish.scriptedRun({map, segment, overlay})` | How does the ideal scripted line do under a config? Test-map segments only; returns a timeline with its inputs | < 1 s |
| Scenarios | `swish.scenario.validate(sc)`, `swish.scenario.run([sc], {logs:'all', sampleHz:120})`, `swish.scenario.watchLink(sc, {at, compare})` | Exact inputs + expectations (the closed test set, feel probes); a Watch link for the user | ~0.1 s per ride, ~2 s on Berms |
| Surface | `await swish.surfaceAt({map, x, z})` → `{y, normal}`; `swish.visual.surfaceGap` | The sim's own snow (Newton reference, wall shapes); drawn snow vs sim snow | instant |
| Cell run log | `swish.cellRunLog(report, cell)` | The exact bot ride of a cell, as a run log to analyze | < 1 s |
| Exports | `swish.exportMap(id)`, `exportConfig()`, `exportCharacter(id)`, `exportEnvironment(id)`, `exportGlossary()`, `listMaps()` | Current maps, config layers, characters, UI names | instant |
| Tuning, presets, characters, maps, baselines (writes) | `swish.tuning.set/reset`, `presets.*`, `characters.*`, `maps.recalibrate/accept`, `baselines.record` | Dry run by default: what *would* change | instant |

**API gotchas** (learned 2026-12-06/07):
- **Pass tuning keys as `overlay`, never `config`.** `simulate` and `scriptedRun` ignore `config` keys silently (this voided a whole sweep and tuning log #66's first numbers). Check `configHash` in the result if in doubt.
- `simulate` always runs from the spawn: there is **no `start` option** (scenarios have `start {speed, heading}`; `simulate` has `entrySpeed` / `entryHeading`). `sampleHz` takes only 10 / 12 / 15 / 20 / 24 / 30 / 40 / 60 / 120; at 120 the sample index is the tick. Samples are rounded to 2 decimals, so count by tick, not by rounded time.
- With no tick limit, `simulate` rides past the segment and counts the next segment's gates. Count only the segment's own gates (z range from `exportMap(id).sections`).
- Scenarios reject unknown fields (e.g. a `note` on a rule): strip them first. Scenario `notes` don't change the hash.
- On Berms `scenario.run` is ~2 s per ride: search with `simulate`, use `scenario.run` only for final numbers.
- `swish.info()` is async, and its build **label can lag** (1s showed "phase-1r", 1x showed "bug-4"): trust `simCode`.
- Timeline fields since 1y include `loadN`, `crossTilt`, `surfaceTurn`, `skiTurn`, `skiDir`, `mountainAngle`, `overturn`, `pumpWin`. On tilted snow compare `skiDir` (not `heading`) with `velDir`. See `physics-model.md`.

Writes with `{apply: true}` change only the agent's own browser storage. They never affect the user's game, but they do change what later agent runs see as "My current tuning". Avoid them; prefer configs passed in specs and simulations.

## 3. Playbooks by situation

### 3.1 The user published a new build
1. `swish.info()`: confirm the build label. If it's stale, reload, then tell the user.
2. T0b `swish.checks()`: compare with the known machine-bound failures in `automated-testing.md`.
3. T1 bot regression: expect 144/144 `same`. Also compare the built-in baseline with the repo file.
4. If the phase claims something specific (for example "the hiss no longer fires on clean carves"), **test that claim directly** with `simulate`, `replay` or a run spec. Don't trust the AI's report alone.
5. Refresh exports that changed: new map hashes go to `maps/`, and glossary changes to `ui-glossary.json` / `.md`.
6. Update `queue.md` with what was verified and what wasn't.

### 3.2 The user reports a feeling or a problem ("it turns late", "too slow", "felt fun")
1. Get the run log. The user's rides happen in the user's own browser, so ask for **Copy last run (L)**. Then check it: `swish.replay(runLog)` must match its final hash. A mismatch means a different build or machine; say so.
2. Analyze as `tuning-workflow.md` §5 describes.
3. **Counterfactuals on the user's own presses:** `swish.simulate` with the run log's spawn and input rows, under the candidate configs (one key at a time, then the combination). Report what each candidate changes in *their* ride: gate misses, skid time, speed at each gate, turn lag.
4. Offer the user one or two candidates to **ride**, not ten. Give them as paste JSON for **Tune › Data › Paste**. The bots and simulations narrow the field; the user judges the feel.
5. Log fun or boring remarks in `fun-log.md`.

Caveat: simulating the same inputs under a new config shows how the physics answers *those* presses. A real player adapts their timing. Use it to see direction and size ("the skid at gate 3 disappears", "you'd arrive 1.2 m/s faster"), not as a verdict on feel.

### 3.3 A tuning question ("should the default ramp be 0.25 or 0.5?")
1. **Bot sweep:** a run spec with one variant per candidate value, all built-in characters, levels 2 and 3, on the relevant maps. L2 tells whether the physics allows the line; L3 tells whether a human-like player manages it.
2. **Sensitivity:** if it's unclear which key matters, sweep keys one at a time around the current value (±25%, ±50%) and rank them by effect on pass counts and speed.
3. **Scripted line** under each candidate (`scriptedRun`) to separate "the ideal line got harder" from "the bot technique can't cope".
4. **User's rides:** replay a saved run log under each candidate (`simulate`) for the human angle.
5. Pick the **one or two** candidates worth the user's ride. Log the sweep in the tuning log (`tuning-workflow.md` §9).
6. Only a value that holds up in bots **and** in the user's ride becomes a default, through a build prompt.
7. **Definition of done for a feel change** (2026-12-05, used for 1r and 1y): (1) safety green: `swish.checks()`, bot baseline, the closed test set; (2) the target feel goal passes; (3) no other goal drops; (4) the user rides it and confirms the feel; (5) only then a **defaults-only** prompt promotes it, quoting frozen hashes the new build must reproduce with no overlay; (6) the test-set baseline and bot baselines are re-recorded with the user's OK (`tests/README.md` §6). New mechanics go in behind a knob that defaults to off, so hashes hold until the promote.

### 3.4 Before writing a build prompt
1. **Can the panel do it?** If the change is a config value, prototype it with overlays in specs and simulations first. Usually no build is needed until the value is chosen.
2. **Measure the "before" now:** run the checks, the bot specs and the simulations the prompt will refer to, and quote those numbers in the prompt. Then the AI's report can be compared with real numbers.
3. **Write the acceptance checks so the agent can run them:** name the spec, the cells, the expected counts and hashes. Avoid checks only a human can do, unless feel is the point.
4. State in the prompt which bot rides are allowed to change. Anything else that changes is a regression.

### 3.5 The platform AI reports "done"
1. Ask the user to publish, if they haven't. Then run §3.1.
2. Check every number the report claims. Claims that weren't tested ("I haven't run the full suite") are open until the agent runs them.
3. Write the result in `queue.md`: verified, not verified, and known differences.

### 3.6 Something changed that shouldn't have (T1 `changed`, a hash moved)
1. `configHash` changed → a config change (a default, a character, a bot key). Diff `exportConfig()` against the last saved config in `configs/`.
2. `configHash` is the same but `rideHash` changed → the sim, the bots or the map changed. Check `simCode` and the map hashes (`listMaps()`).
3. `cellRunLog` for a changed cell, then compare its inputs and path with the baseline's ride. Find the first tick where they differ.
4. Report to the user with the cells and both hashes. The fix or the re-record is the user's decision.

### 3.7 Map questions
- `listMaps()` and `exportMap(id)` replace "please paste the map". Save new hashes in `maps/`.
- Geometry checks (`tuning-workflow.md` §5.3) work directly on the export. `scriptedRun` and bot L1/L2 show whether a cell is rideable.
- **Recalibrate:** dry run only (no `apply`). It shows the new pitches without changing anything.

### 3.8 Feel and physics questions: the autonomous cycle (user decision, 2026-12-04)
The user asks a question ("how do fast turns feel?", "how do jumps feel?"). The agent runs the whole cycle alone, and the user comes in at the end.

1. **Write the inputs yourself.** Technique timings ("crouch 0.3 s before the end of the climb", "release at the lip") are computed from the map export and the player state, and become exact input rows for `simulate` or the stepper. Never hand the user riding instructions in order to reproduce something.
2. **Test by player profile:** weak, average, skilled and perfect (the perfect player tuned to the question: maximum speed, height or carve). Use several seeds per human profile, and compare the profiles: skill payoff is the gap between them.
3. **Measure, then judge against the targets** in the probe catalog and the fun guards from `fun-log.md`.
4. **Report at the end:** what you learned, what you think should change and why (with numbers), and a replay link for every moment you talk about. Then ask once whether the user wants to verify: watch a replay, or ride a trial link.
5. **The user's part is mostly the eyes:** they watch a replay with the input overlay and say how it looked ("at 23 s it looked odd"). Riding it themselves is the user's choice ("let me feel it too"), not the default.

**"Does it still feel good?"** Run your own test first. Escalate to the user only if the result is ambiguous:
- profiles or maps disagree (e.g. the change helps the skilled player and hurts the weak one),
- the difference is within the seed spread,
- a target is missing, or two targets or a fun guard pull in opposite directions,
- the question is about looks or fun, which no metric settles.

When you escalate, say what you ran, what came out, why it is ambiguous, and give one replay or trial link to decide on.

**Links you send the user** (lessons 2026-12-05):
- **Send real rides, not mechanism probes.** A lab probe (e.g. a 3 s hold from a spawn already 30° across the hill) looks broken to a viewer ("runs off right, comes back at 6 s", tuning log #62). Send a ride a player could make, with the "before" as a ghost (`compare`).
- **Check every Watch link before sending:** the link copied exactly (Chrome blocks or truncates long outputs; build links locally with `tests/watch.py` or `pro-rides.py`), open it, the hash matches, and look at the moment you name (`&at=`). A hash-only change on an open page doesn't reload it: reload.

## 4. Rules
1. **Verify before you ask.** If the API can answer it, don't ask the user.
2. **Numbers from runs, not from memory.** Every claim about bots, hashes or a build comes from a run in this session or from a logged run (`queue.md`, the tuning log), with its build and fingerprint.
3. **Same fingerprint for ride hashes.** `configHash` and map hashes compare anywhere; ride hashes only within one fingerprint.
4. **No writes to stored state** (`apply: true`) without a reason, and never on the user's behalf: the agent's browser isn't the user's game.
5. **Baselines change only with the user's OK** (`automated-testing.md` §5).
6. **Bots and simulations narrow; the user decides.** Feel and fun can't be computed. Bring the user the best one or two candidates with the numbers, and ask them to ride.
7. **Log it:** sweeps and findings go to the tuning log, build checks to `queue.md`, fun to `fun-log.md`, maps to `maps/`.
8. **Keep runs small first.** Try one segment and one character to check the spec, then run the full sweep.
9. **Don't dump big JSON into the chat.** Extract counts, failures and the few cells that matter inside the page. Bring large exports out through the oversized-result file and parse them in Python.
10. **Read what the user rode before diagnosing.** Every run log carries `context.tuning` (source, `differsFromDefaults`, value sources). The user's rides often carry a pasted override still in "My current tuning", and **the preview site and the published site keep separate "My current tuning"** (fun log #18: the same canyon felt right in preview at σ 1 and wrong on published at σ 0).
11. **Comparisons run on Base with the map's default environment**, unless the question is about a character (characters change keys, e.g. Purple's ramp). Say so in the report.
12. **Ride instructions name everything:** map, segment, character, environment, and the exact Tune field. For a panel change say which field, `=1.5` vs `×1.5` (× on a key whose neutral value is 0 does nothing), and check the effective column. When a new paste replaces an earlier one, say "this replaces the previous".
13. **Ask before every test run** (`AGENTS.md`). When the user says "published, run it / check it" after you proposed runs, that is the yes for the runs you just proposed, not for new ones.
14. **One step at a time.** The user wants an orderly process: say what the step is, what done looks like, run it, report, and stop for approval before the next stage (user, 2026-12-05/06, after "I feel we're in a loop").

## 5. What still needs the user
- **Riding, feel, fun** (the core of the game), and the run logs of their rides.
- **Publishing** each build.
- **Decisions:** defaults, baseline re-records, which prompt to send.
- **Sending prompts** to the platform AI.

## 6. Ideas for later
- **Trial links:** a `?dev#tuning=<overlay>` fragment that applies a config for that session only, without saving it. Then the agent can send the user a link to ride a candidate, instead of paste JSON.
- **Riding in the app's browser pane:** if the user rides in the Claude desktop app's browser pane, the agent can read `swish.lastRun()` directly, with no copy-paste. Check first that the frame rate and feel there match the user's normal browser.
- **Baselines for the other test maps** (Tempo ladder, Arc track, Rollers) and for scripted rides, so T1 covers more than the Slalom ladder.
- **Cross-machine math:** after that phase, one baseline and one set of hashes for every machine.
