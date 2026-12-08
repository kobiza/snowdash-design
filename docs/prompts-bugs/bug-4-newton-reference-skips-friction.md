# Swish Run — Bug 4: The Newton Reference Hops Off the Snow and Skips Friction

This prompt is self-contained. Build on the latest published build (bug 3). Build label: `bug-4`.

**One job:** fix the Newton reference used by the "Wall steer (bug 2)" check group, then tighten the `sb26` guard. Plus one glossary line left over from bug 3. It's a change to the check code only. Nothing in the sim, physics, maps, display or bots changes, so every sim and ride hash stays the same.

## The bug (measured by Claude on the published 1w build, 2026-12-07)
The check "sb26 vs Newton: known gap on curved walls (guard)" shows the game 0.41 s behind Newton at the finish. Measured on the same ride (`sb26`, 26 m/s, `surfaceSteer` 1, no keys), the speed loss is in the reference, not in the game:
- **The game is consistent with its own physics.** Take the game's own path. Add up gravity along it (from the change in height), `airDrag`·v², and `snowFriction`·g·n_y. The result matches the game's speed within 0.13 m/s for the whole ride, and that gap closes again by the end.
- **The reference leaves the snow when it shouldn't.** Our reference works by projection: after each step, if the point is below the snow, it's put on the snow. On curved snow the point lands a few millimetres *above* the snow after many steps, so it counts as airborne and gets no friction for that step. At 1920 steps/s it was "in the air" in about 27% of the 30 Hz samples, with no real takeoff anywhere. So it loses too little speed and pulls ahead.
- **The fix, tried in the page with `swish.surfaceAt`:** count the point as on the snow when it is below the snow or less than 2 cm above it. In that case:
  - put it on the snow;
  - remove the velocity into the snow;
  - apply friction for that step.

  With that change, at 1920 steps/s:

  | Measure | Before | After |
  |---|---|---|
  | Largest gap (3D) | 5.4 m | 0.27 m |
  | Finish | Newton 16.30 s, game 16.71 s | Newton 16.70 s, game 16.71 s |
  | Steps in the air | about 27% | 0 |

Same reference, fixed, at 960 steps/s and σ 1 with no keys (Claude's measurements, for orientation only):

| Ride | Largest 3D gap |
|---|---|
| `ch20`, first 6 s | 0.72 m |
| `sb26` at 22 m/s | 0.25 m |
| `sb26` at 30 m/s | 1.89 m at 7.3 s (see the last item) |
| `cn20`, whole ride | 0.95 m |

## What to do
1. In the reference, count the point as on the snow when it is below the snow or within **2 cm** above it (a constant, `snap = 0.02 m`). It leaves the snow only when the snow falls away more than that below its path: a real takeoff.
2. On every step on the snow, apply friction by the sim's own law: `snowFriction` · g · n_y · dt, capped so the speed never goes below 0. That's the same rule the sim uses. If the reference has an option for friction by load (the wall's extra push), keep it, but don't make it the default.
3. Keep step rates at any whole multiple of 120 steps/s, as now.
4. Rename the `sb26` check and tighten it. Call it "sb26 within Newton (bug 4)". At 960 steps/s it passes when:
   - the 3D gap is ≤ **0.5 m** to the finish;
   - both pass 3/3 gates and both finish;
   - the finish times differ by ≤ **0.05 s**;
   - neither takes off.

   Keep reporting the speed gap at the apex and exit gates as numbers.
5. Keep the `ch20` check (1 m for 6 s). Run it on the fixed reference too, and report its new largest gap.
6. Add a check on the reference itself: on `sb26` at 26 m/s, the reference is airborne in 0 steps.

## Also: one glossary line (left over from bug 3)
The check "UI glossary: every control has an api, and swish.help() agrees with the glossary" fails on the published bug-3 build. `swish.help()` lists `swish.visual.surfaceGap` under the glossary entry "Console › Visual lab › Visual keys", but that entry says `swish.visual.keys()`. Add `surfaceGap` to the glossary as its own entry (or fix the `help()` mapping), so the check passes. Nothing else.

## Acceptance (relative checks on your machine)
1. **No sim change.** These keep their final hashes:
   - the 16 off-at-0 rides;
   - `ch20` at σ 0 and σ 1;
   - `sb26` at 22, 26 and 30 m/s, σ 1, no keys;
   - `cn20` at σ 1, no keys.
2. **The new `sb26` check passes.** Report the largest gap and when it happens, the two finish times, and the speed gaps at the apex and exit gates.
3. **The reference converges.** On `sb26` at 26 m/s, the reference's final position moves ≤ 0.3 m between 240, 960 and 1920 steps/s. Report the three positions.
4. **Report only, no check:** `sb26` at 30 m/s, σ 1, no keys. Between about 5.5 and 6.1 s, on the way down the wall, the game is airborne for a few samples, and the fixed reference isn't. Report:
   - each airborne span: start, length, height above the snow, and the wall angle;
   - what sets the air flag there (lip rule, the sim's 1 m normal reading, or something else).

   Don't change it.

## Out of scope
- The sim, physics, maps, display, bots and defaults. Friction by load is still an open design question.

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

For this prompt: everything is in Node. No `verify_game_runtime` and no shot-mode stills are needed.
