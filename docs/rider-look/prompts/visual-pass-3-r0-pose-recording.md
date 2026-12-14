# Swish Run — Visual Pass 3 R0: Pose Recordings for the Rider Rig

## Why
The Locker now runs on our rider kit (3.2a, 3.2b, 3.2c, kit drop 1.0.1). Build on the latest published build, and don't undo anything other prompts changed. The next big step is the kit rider **in the race**. For that we build a posable rig in our Character Studio, outside the game: the rider is built once, then posed every frame from the race's pose channels. To design that rig against real motion instead of guesses, we need **recordings of the pose channels from real runs**: what the race's pose driver outputs, frame by frame, plus the sim values it reads.

This prompt only **adds a recording tool behind `?dev`**. Nothing you see changes: the race skier, the Locker, the sim and every hash stay exactly as they are.

## Rules
- **Dev tool only.** No changes to the simulation, physics, gates, bots, checks, config defaults, the race skier's look or its pose logic. Determinism and replay must stay identical, with identical hashes.
- **Read-only.** The recorder reads the pose driver and the sim. It never feeds anything back.
- **No new physics values.** If a field below doesn't exist (for example there is no explicit edge angle), write `null` and say so in the channel notes. Don't add a computation to the sim to fill it.
- Keep it out of the race's hot path: when no recording is running, the race does no extra work.
- Headless checks, bots and Node must not need a browser for the recorder.

## 1. Recording from a run log (headless)
`swish.pose.fromRunLog(runLog, { hz = 60 })` replays the run log exactly like `swish.replay(runLog)`. It runs the **same pose driver code the race skier uses**, at a **fixed step of 1/hz seconds of sim time**, and returns a recording. It doesn't render.
- If the pose driver's smoothing depends on the frame time, step it with the fixed 1/hz, so the recording is what the race shows at that frame rate. Say in the report whether the driver depends on the frame rate.
- The replay must give the run log's own final hash. If it doesn't, return an error and record nothing.
- It must work in Node, so it can run on bot cell run logs (`swish.cellRunLog(report, cell)`).

## 2. Recording a live run (in the browser)
- `swish.pose.start({ hz = 60 })` starts recording at the next run start; `swish.pose.stop()` stops and returns the recording.
- `swish.pose.last()` returns the recording of the current or last run. While the game runs with `?dev`, it always records the last run at 60 Hz, so a good moment can be grabbed afterwards.
- A dev button **Copy pose recording** sits next to **Copy last run (L)** and copies `swish.pose.last()` as JSON. Add it to the UI glossary.

## 3. Format: `swish-run.pose-recording/v1`
```json
{
  "format": "swish-run.pose-recording/v1",
  "context": { "...": "the same context block every export starts with: map + hash, segment, character, environment, tuning.source, differsFromDefaults, configHash, machine, build" },
  "runLogFinalHash": "…",
  "hz": 60,
  "channels": {
    "crouch": { "range": [0, 1], "meaning": "…", "sign": "…", "smoothing": "…" }
  },
  "fields": ["t", "tick", "mode", "…"],
  "samples": [[0.0, 0, "ride", "…"]],
  "events": [{ "t": 1.25, "type": "takeoff" }]
}
```
- **`samples`** is one array per step, in the order of `fields` (compact on purpose: a 60 s run is 3,600 rows).
- **`channels`** documents every pose channel the driver outputs, so we can build the rig without reading your code: its range, what 0 and 1 (or −1 and +1) mean on the body, the sign (for example "lean > 0 = leaning left, into a left turn"), and its smoothing (time constant or rate).

### Fields per sample
- `t` (sim time, s) and `tick`.
- **Every pose-driver channel**, as the race skier uses it: `crouch, tuck, lean, angulation, brace, twist, air, extend, absorb, surge, crashed, chatter, load`, plus any others the driver has. List them all in `channels`.
- **Sim values the driver reads:** `mode, speed, vx, vz, heading, latAcc, carve, slip, edgeLoad, gripNow, loadN, crossTilt, terrainClass`, the ground normal `nx, ny, nz`, the turn input (−1 / 0 / +1, or the analogue value) and the crouch input (held or not).
- **Where the race view places the skier:** the skier's root position `px, py, pz` and its rotation as the view sets it (`yaw, pitch, roll`, radians, with the axis order in `channels`).
- **Where the skis are:** for each ski, if the view places them separately, their direction (yaw) and tilt (edge angle) as the view draws them. Otherwise `null`.

### Events
Every sim event, with its time: `edgeChange, pump, carveStart, skidStart, takeoff, landed` (with impact), `crash` (with cause), `gatePassed, gateMissed, finish`.

## 4. Agent API and help
- Add `swish.pose.fromRunLog`, `start`, `stop` and `last` to `swish.help()`, with one line each.

## Out of scope
- Any change to the race skier, its look, its pose logic or its camera.
- The kit, the Locker, the rig itself (we build it in our studio), the shop and earning.

## Done when
- `swish.pose.fromRunLog(runLog)` returns a `swish-run.pose-recording/v1` recording for a run log, in Node and in the browser, and its replay hash equals the run log's final hash.
- The same run log gives the same recording twice (byte-identical JSON, timing fields aside).
- In the browser, `swish.pose.last()` holds the last run, **Copy pose recording** copies it, and it matches `fromRunLog` on that run's own run log at the same hz (the same samples).
- `channels` documents every channel (range, meaning, sign, smoothing). Missing fields are `null` and named in the report.
- The race is unchanged: the same final hashes as the build before this prompt on two reference rides, in Node.
- Report: the list of channels with one line each, whether the driver depends on the frame rate, and the size of a 40 s recording at 60 Hz.

## How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude.
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- If a spec can't be built as written, stop and ask in one short message before working around it.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: only for menus, layout and input, in one planned pass of scripts under 8 s each (the preview cuts scripts at ~10 s). Never for rides or sim hashes: Node covers those, and Claude checks on-screen ride results after publish. For a picture of a ride, use shot mode at a given tick.
- Tables, sweeps and bot runs: only the ones this prompt asks you to produce. Claude produces the rest after publish.
- Report: one line per acceptance item, and anything not confirmed.
