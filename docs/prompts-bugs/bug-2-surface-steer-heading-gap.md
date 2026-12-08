# Swish Run — Bug 2: Surface Steer Turns the Skis Ahead of the Path on Steep Walls

This prompt is self-contained. Build on the latest published build (phase 1v). Build label: `bug-2`.

**One job:** fix how the surface part of `surfaceSteer` (phase 1u) turns the rider on steep snow. Nothing else changes: no map, display or bot change, and no other key.

## The bug (measured by Claude on the published 1v build, 2026-12-07)
Phase 1u said: "the velocity and the ski heading turn together (the skis track the motion), so this part creates no slip and no edge load." On steep walls, they don't.

The ride: Wall lab `ch20`, `surfaceSteer` 1, no keys after spawn (spawn x −2, 20 m/s, heading −30°). In the timeline (`skiTurn` is 0 throughout):

| t (s) | `heading` (skis) | `velDir` (path) | Gap | `crossTilt` | `surfaceTurn` (°/s) |
|---|---|---|---|---|---|
| 2.7 | 22.3° | 4.0° | 18.3° | 49.6° | 34.7 |
| 3.0 | 30.9° | 11.8° | 19.1° | 39.9° | 23.1 |
| 3.3 | 36.2° | 24.1° | 12.1° | 25.1° | 12.7 |
| 3.7 | 38.9° | 38.2° | 0.7° | 2.7° | 1.3 |

- The skis run up to 19° ahead of the path while the rider is high on the wall.
- Then, as the rider comes down, the path catches up with the skis. From 3.0 to 3.7 s the path turns 26° while `surfaceTurn` adds only ~8°.

**Compared with Newton** (a point mass on the same snow, from `swish.surfaceAt`, with the same gravity, `airDrag` and `snowFriction`, and no skis), the game is right on the way up but over-turns on the way down:

| t (s) | Game x / z | Newton x / z | Game path | Newton path |
|---|---|---|---|---|
| 2.0 | 13.51 / 89.4 | 13.14 / 89.6 | −6.9° | −7.5° |
| 3.0 | 13.20 / 106.4 | 12.97 / 106.6 | 12.5° | 9.6° |
| 4.0 | 4.28 / 121.5 | 7.50 / 123.3 | 39.2° | 24.1° |
| 5.0 | −7.14 / 136.4 | 0.10 / 140.4 | | |
| 6.0 | −16.48 / 151.6 | −6.64 / 157.5 | | |

The path angle is from the fall line (+z), with + toward −x.

Likely cause, as a suggestion only: the surface part turns the skis' horizontal heading at the projected rate g·tan φ / v, while the 3D velocity on a steep wall turns by a different horizontal amount, because part of it runs up or down the wall. The path then follows the skis.

## What's correct
- The surface part acts **in the snow's plane**. It bends the velocity by the in-plane sideways push, σ · g · sin φ, perpendicular to the velocity, toward the low side. That's an in-plane curvature of σ · g · sin φ / v. Here φ is the cross tilt, σ is `surfaceSteer` and v is the speed.
- After that turn, **the skis point along the velocity** (their projection in the snow's plane). The surface part leaves no gap between `heading` and `velDir`, so no slip and no edge load from it.
- At σ < 1, the share σ turns the path and the rest is held by the edge, as in 1u.
- The ski part, `steerCarveCap`, skids, grip by load, the air rule and the overturn rule are all unchanged.

## Acceptance (relative checks on your machine)
1. **Off is off.** With `surfaceSteer` 0, these give the same final hash as before your change:
   - the 12 original Berms scripted lines;
   - fe26-30 scripted;
   - Turn lab p14 straight (10 s);
   - Slalom v20-r20 scripted;
   - Wall lab `ch20` and `bw26`, no keys.
2. **A Newton reference in Node.** Build a small reference: a point mass on the sim's own surface. It has gravity, `airDrag`·v², and `snowFriction` × the normal push; when it's below the snow, put it on the snow and remove the velocity into the snow. It leaves the snow by itself. Step 1/240 s.
   - At σ 1, no keys, on `ch20`: the game's position stays **within 1 m of the reference for 6 s**.
   - On `bw26`: within 1 m up to the takeoff, and the takeoff within 0.1 s of the reference's.
   - Report the largest gap and when it happens.
3. **No gap.** At σ 1 with no keys, |`heading` − `velDir`| stays **under 1°** on the snow, on `ch20` and on `bw26` up to the takeoff. Report the largest.
4. **Planes still match 1u.** At σ 1, Turn lab p14, `start {speed 17, heading 30}`, no keys:
   - the drift over the first 0.5 s is still ≈ 4.0 °/s (±0.5);
   - left and right are exact mirrors;
   - report heading at 1, 2 and 3 s next to 1u's 26.3 / 23.1 / 20.3°.
5. **Report only:** `ch20` at σ 0.5, no keys: the highest point (height above the floor, wall angle) and how long the rider stays above 40° of tilt.

## Out of scope
- Maps (including the bowl's geometry), display, bots, defaults. `surfaceSteer` stays 0 by default.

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

For this prompt: everything is in Node. No `verify_game_runtime` is needed. Keep the Newton reference in the repo as a Node check (σ 1, `ch20`, within 1 m for 6 s), so future physics changes can't break it silently.

## Decisions during the build (2026-12-07, answers to the AI's questions)
- Result before the answers: `ch20` σ 1 gap to Newton 11.2 m → 1.04 m at 6 s (0.5 m at 4 s); `bw26` within 0.25 m to takeoff; in-plane ski/path gap ≤ 0.13° (`ch20`), ≤ 0.44° (`bw26`); planes 3.88 °/s, mirrors exact; σ 0.5 on `ch20` climbs 7.22 m (74.4°, the sim reads 63.2°) and stays above 40° tilt for 3.17 s.
- Friction: the sim uses `snowFriction` × g·n_y and leaves out the wall's extra load. The Node check uses the sim's friction (gap 0.75 m), tolerance stays 1 m. Friction by load is a separate design question for the user (it would change every σ 0 hash).
- Ski/path gap: measured in the snow's plane. The run log's `heading` must be documented. If it isn't the horizontal direction of the ski axis (which equals `velDir` when the skis point along the path), add a field `skiDir` that is.
- `bw26` takeoff: 0.105 s early because of the lip rule (the 3 m rounded top counts as a lip). Accepted in the game; the Node check compares with the lip rule off (0.03 s).
