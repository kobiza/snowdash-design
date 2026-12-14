# Swish Run — World Look W2c: Set the Tuned Light Defaults, Fix Two Checks

This prompt is self-contained. Build on the latest published build (`w2b` or later). Build label: `w2c`.

**One job: make the light values we tuned the defaults, and fix two checks.** Rendering and checks only: no change to the sim, physics, bots, maps, cameras or checks' ride hashes.

## Why
The previous build (`w2b`) added keys for each light preset's sun, the snow and shade colours, and the course nets. We tuned them in shot mode and trial links on Skill Run and Full 2, in all three presets, and the player approved the result:
- The nets were the most saturated thing in every frame, above the gates.
- Midday was flat.
- The sunlit snow was cream / peach.

## 1. New defaults (firm values)
All of these are existing `kind: cosmetic` keys in Tune › Display › Visuals. Every key not listed keeps its value.

| Key | Old default | New default |
|---|---|---|
| `netSat` | 1 | **0.4** |
| `sunElevMidday` | 50 | **35** |
| `snowSunTintMorningSat` | 1 | **0.35** |
| `snowSunTintMiddaySat` | 1 | **0.2** |
| `snowSunTintLateSat` | 1 | **0.4** |
| `snowShadeTintMorningHue` | 223.8 | **240** |
| `snowShadeTintMorningLight` | 0.729 | **0.8** |
| `snowShadeTintMiddayHue` | 223.3 | **240** |
| `snowShadeTintMiddayLight` | 0.757 | **0.8** |
| `snowShadeTintLateHue` | 229.9 | **240** |
| `snowShadeTintLateLight` | 0.704 | **0.8** |

Saved tunings still at the old defaults switch to the new ones, the same way you handled the relief keys in `w2b`.

## 2. Fix check "Light keys (w2b)"
On the published build the group doesn't run. It stops at once with "height must be a number from 120 to 2048", which points at a bad `shot` call inside the check. Fix the call. Then:
- **Check 2 (each key changes the image):** the sky keys (`skyTop…`, `skyHorizon…`, `skySat…`) can't change the Skill Run 22.0 s shot, because with the high default camera no sky is in frame. Test those keys on a shot with sky in view instead, for example one with the camera values `camHeight` 3.6, `camMinHeight` 2.2 and `camLookTime` 1.7 passed in `values`.
- **Check 1 (defaults):** update it to the new defaults in §1.

## 3. Check "Display (1n) 8: frame-rate independence"
Since the high camera became the default (`camHeight` 12), this check fails on the published build: "largest difference from 1/120 s: position 1.3e-3 m" against a limit of 1e-3 m. Find out which of these it is:
- **A real step dependence:** some camera smoothing isn't frame-rate independent. Fix the smoothing.
- **Only the limit:** the absolute 1e-3 m doesn't scale with camera distance. Make the limit relative to the camera's distance from the skier (1e-3 m at the old 7.5 m distance).

Say in the report which one it was.

## Out of scope
- The sim, physics, bots, map geometry, checks' ride hashes, and every key except those in §1.
- Cameras, effects, the HUD, gate, pole and tree colours, the sky values.

## Done when
- The defaults are the values in §1, and saved tunings at the old defaults are migrated.
- "Light keys (w2b)" runs and passes on all its checks, sky keys included.
- "Display (1n) 8" passes, and the report says whether it was a real step dependence or the limit.
- Every ride hash is the same as on the build before this change (Node and the core suite).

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
