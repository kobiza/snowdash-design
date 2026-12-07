# Swish Run — Phase 1o: Scenario Tests and Watch Mode

This prompt is self-contained. Build on the current build (phase-1l and later: `window.swish` console API behind `?dev`, `swish.simulate`, run logs `swish-run.runlog/v1`, the bot runner with run specs and Web Workers, `swishRunEncode` for URL fragments, Replay).

**This is a tools-only phase.** Nothing here changes the sim, input handling, tick timing, `finalHash`, replay, any bot ride or any default. `simCode` must not change. Every existing check must give the same result and the same hashes as before.

## Why
We are moving feel testing from "the user rides and describes" to "the agent tests and the user watches". The agent (Claude, driving the published game through the console API) computes what a player of a given level should press on a map, for example: "a skilled player crouches at 3.0 s for 0.4 s, crouches again at 10.0 s for 0.4 s, and at 30.0 s holds right for 10 s", together with what should happen ("the run finishes within 30 s", "no skid", "the landing is absorbed"). It runs hundreds of these in the simulation and brings the user **only the cases where the expectation failed**.

For each of those cases the user must be able to:
1. **Open it from a link** and watch the ride, with every press shown on screen and the agent's notes as captions, so they can judge whether the physics looks real and whether the presses are what a player would do.
2. **Try the same moves themselves**, with the presses shown ahead of time as cues, then compare their ride with the scenario's.
3. **Point at a moment** ("at 23 s it looked odd") by marking it.

Today the agent can already compute inputs and run them (`swish.simulate`), but there is no test format with expectations, no batch runner for such tests, and no way to show the user a ride with its presses. `swish.simulate` also samples at 10 Hz, which is too coarse for timing checks.

## 1. Scenario format `swish-run.scenario/v1`
A scenario is one ride with fixed inputs and the expectations about it. JSON:

```json
{
  "format": "swish-run.scenario/v1",
  "id": "v20-r20-skilled-overhold-01",
  "title": "Skilled: one hold per gate, then one hold far too long",
  "player": "skilled",
  "map": {"id": "slalom-ladder", "hash": "54542a7d"},
  "segment": "v20-r20",
  "character": "base",
  "environment": "map default",
  "config": {"name": "Built-in defaults", "values": {}},
  "overlay": {"steerCarveCap": 1.05, "steerRamp": 0.15},
  "start": null,
  "inputs": [[1, 0, 0], [47, -1, 0], [160, 0, 0], [290, 1, 0], [398, 0, 0], [514, -1, 0], [639, 0, 0], [698, 1, 0], [834, 0, 0], [915, -1, 0], [1025, 0, 0], [1100, 1, 0], [2300, 0, 0]],
  "notes": [
    {"tick": 47, "text": "One hold per gate, ~1 s each"},
    {"tick": 1100, "text": "Hold right 10 s: expect a skid before ~120° of turn"}
  ],
  "expect": [
    {"metric": "gatesPassed", "op": "==", "value": 5, "label": "All gates"},
    {"metric": "time", "op": "<=", "value": 9.5, "label": "Within 9.5 s"},
    {"metric": "skidStarts", "op": "==", "value": 0, "window": [0, 9.1], "label": "Clean through the gates"},
    {"metric": "event", "type": "skidStart", "op": "exists", "window": [9.2, 19.2], "label": "The over-long hold breaks"},
    {"metric": "turnedSince", "op": "<=", "value": 120, "window": [9.17, 19.2], "at": "firstEvent:skidStart", "label": "…before 120° of turn"}
  ]
}
```

- **`inputs`**: the same rows as `swish.simulate` and the run log (`[tick, turn, crouch]`, each row held until the next).
- **`start`**: `null` = the segment's spawn. Otherwise `{x, z, heading, speed}` overrides it (as the `entrySpeed` test hook from 1m, if present, extended to position and heading).
- **`overlay`**: config keys on top of `config`, for this scenario only. It never touches **My current tuning**.
- **`player`**: a free label (e.g. weak / average / skilled / perfect) used for grouping in reports. The game doesn't interpret it.
- **`notes`**: captions shown in Watch mode at their tick (§3). Stored in the run log the scenario produces, as `timeline.notes`.
- **`expect`**: a list of checks. Each has `metric`, `op` (`==`, `!=`, `<`, `<=`, `>`, `>=`, `between`, `exists`, `absent`), `value` (or `ref`: the name of another metric to compare with), an optional `window: [t0, t1]` in seconds from the start, and an optional `label`. Supported metrics:
  - **Whole ride or window:** `ended` (finished / crashed / stopped / in progress), `time` (segment time, as `segments[].measure.time`), `gatesPassed`, `gatesMissed`, `skidStarts`, `skidTime`, `minCarve`, `maxSlip`, `maxEdgeLoad`, `speedOut`, `minSpeed`, `maxSpeed`, `takeoffs`, `airTime`, `maxHeight` (above the snow), `landings`, `landingsAbsorbed`, `maxImpact`, `crashes`, `pumps`, `terrainPumps`, `pops`, `distance`.
  - **At a moment:** `speedAt`, `headingAt`, `turnedSince` (absolute degrees of heading change from `window[0]` to `at`), `carveAt`, `xAt`, `zAt`, `airAt`, with `"at": <seconds>` or `"at": "firstEvent:<type>"` (the first such event inside `window`; if there is none, the expectation fails with "no event").
  - **Events:** `"metric": "event"` with `type` (any run-log event type, e.g. `skidStart`, `gateMissed`, `takeoff`, `landed`, `extend`) and optional `fields` to match (e.g. `{"result": "terrainPump", "label": "best"}`), with `exists` / `absent` or a count comparison.
  - An unknown metric, op or field fails validation with a clear error (never skipped silently).
- **Validation:** an unknown map, segment, character, environment or config key stops the scenario with a list of every error, as run specs do. A map hash that differs from the browser's map stops it too, naming both hashes.

## 2. Running scenarios
- **`swish.scenario.run(scenario | [scenarios], {workers?})`**: runs headless, in the existing Web Worker pool (one scenario per job, the in-page fallback when workers aren't available), and resolves with a **scenario report** `swish-run.scenarioreport/v1`:
  - `context` block as in other exports (build, simCode, map hashes, machine fingerprint, configHash per scenario);
  - per scenario: `id`, `title`, `player`, `status` (`pass` / `fail` / `error`), every expectation with its **actual value** and pass/fail, the run's `finalHash`, the segment `measure`, `summary`, and the full run log only when asked (`{logs: "all" | "failed" | "none"}`, default `"failed"`);
  - totals: pass / fail / error, by `player` and by map.
- Results are deterministic: the same scenario on the same machine fingerprint gives the same `finalHash` and the same report (timing fields aside), with 1 worker or many, in any order.
- **`swish.scenario.validate(scenario)`**: returns the list of errors, or an empty list.
- **`swish.scenario.watchLink(scenario | runLog, {at?, compare?})`**: returns a full URL that opens it in Watch mode (§3). Use the same compression as `swishRunEncode` (gzip + base64url). If the link would be longer than ~30,000 characters, return an error saying so (scenarios are small; run logs with samples may not be, so a run log link carries only what Watch mode needs: spawn, inputs, notes, config overlay and expected `finalHash`, and re-simulates).
- **`swish.simulate` and scenario runs take `sampleHz`** (10 by default, up to 120), so the agent can read timing to the tick. Existing default output stays as it is.
- Register every new function in `swish.help()` with its signature, mode (read / run) and what it does, and add glossary entries for every new UI element (label, where, api).

## 3. Watch mode
Opened by `?dev#watch=<encoded>` with optional `&at=<seconds>` (start paused at that moment) and `&compare=<encoded>` (a second ride as a ghost). It re-simulates the scenario or run log with its own config and overlay, **checks that the final hash matches** the expected one (shows a clear warning if not: different build or machine), and plays it with normal rendering.

On screen, on top of the normal game view:
1. **Input overlay**: three keys (←, →, ↓ crouch) that light up while held, in a corner that doesn't cover the course ahead.
2. **Press timeline** along the bottom: one lane per key, with a bar for each press (length = duration), the current time marker, the scenario's notes as small flags, and run events as icons (skid start, gate passed/missed, takeoff, landing, pump/pop with its label). Click or drag on it to jump.
3. **Captions**: each note appears as a caption for ~2 s from its tick.
4. **A large clock** (seconds with 2 decimals) and the current speed.
5. **Expectation panel** (scenarios only): every expectation with expected vs. actual and pass/fail; failed ones highlighted. Clicking one with a window or `at` jumps there.
6. **Playback controls**: play/pause (Space), speed ×0.25 / ×0.5 / ×1 / ×2, step one tick back/forward (`,` / `.`), restart (R), and jump ±1 s (← / → while paused, since steering is off in Watch mode).
7. **Mark a moment**: `M` adds a mark at the current time; the user can type a short word with it (optional). **Copy marks** copies `{scenarioId or runLog finalHash, marks: [{t, text}]}` as JSON. Marks are also kept in the URL fragment (`&marks=`) so a re-opened link keeps them.
8. **Ghost** (`compare`): the second ride is drawn as a translucent skier with its own press lanes under the first, so two rides can be compared (two player levels, or the same presses under two configs).
9. **Try it**: a button that starts the same segment with the same character, environment and config overlay **as a live ride** (session only; it never changes My current tuning). The scenario's presses scroll toward a "now" line in the press timeline as cues, like a rhythm game, ~1.5 s ahead, and the scenario's ride runs as a ghost. After the run: a side-by-side of the user's presses vs. the scenario's (start and length differences per press, in ms), the expectations evaluated on the user's ride, and **Copy last run (L)** as usual. A **Back to watch** button returns to Watch mode.

Watch mode is dev only (`?dev`) and doesn't save anything except the user's own last run, as normal play does.

## 4. Don't
- Don't change the sim, the bots, any default, any map or any existing export format (only additions: `timeline.notes`, optional sample rate).
- Don't re-record any baseline.
- Don't add a second copy of the sim for Watch mode or scenarios: they use the same step function as the game and the bot runner.

## 5. Checks (add to `swish.checks()`)
1. **Scenario = simulate:** a scenario with no expectations gives the same `finalHash` as `swish.simulate` with the same map, segment, config, overlay and inputs.
2. **Expectations:** a scenario on Slalom ladder v20-r20 with the scripted ride's inputs (from `swish.scriptedRun`) and expectations `gatesPassed == 5`, `skidStarts == 0`, `time <= 9` passes; the same with `time <= 8` fails with the actual time reported; an unknown metric is a validation error.
3. **Windows and moments:** `turnedSince` over a 1 s hold from a straight run on v20-r20 equals the heading change read from 120 Hz samples (±0.1°); `event skidStart exists` in a window behaves correctly on a ride known to skid.
4. **Determinism:** a batch of 20 scenarios gives identical reports with 1 worker, N workers, and the batch shuffled.
5. **Watch link round trip:** `watchLink` → decode → the same scenario; opening it re-simulates to the same `finalHash`; a tampered input shows the hash warning.
6. **Sample rate:** `sampleHz: 120` gives 120 samples per second; the default stays 10; `finalHash` is the same for both.
7. **Nothing else moved:** every existing check passes with the same hashes; `simCode` unchanged.

## 6. Report back
- Build label (`phase-1o`), `simCode` (unchanged), the check list with results, and the run time of a batch of 100 scenarios on Slalom ladder (worker count, core count).
- A `watchLink` example for one scenario, and how long the link is.
- Screenshots of Watch mode: one paused on a press with a caption, one with the expectation panel showing a failure, one in Try it.
- Anything you couldn't do or test, said plainly.
