# Swish Run — World look W4a: tilt-shift off by default, smaller near flakes, check fixes

This prompt is self-contained. Build on the latest published build (`w4`). Build label: **`w4a`**. Display and checks only: no physics change, every map, ride and sim hash stays the same.

## Why (measured by Claude on `w3a` and `w4` in Chrome, M2 Pro, a visible tab)
- **Tilt-shift costs frame rate and barely shows.** `swish.visual.perf` on Skill Run, high quality, 5 s, mean / p5 fps:

  | Setting | Mean | p5 |
  |---|---|---|
  | Both effects off | 81.5 | 59.5 |
  | Snowfall only | 81.7 | 59.5 |
  | Tilt-shift only | 69.6 | 59.2 |
  | Both on | 67 | 41 |

  Snowfall is free. Tilt-shift costs ~15% and, from our chase camera, only touches the mountains and sky.
- **Near flakes:** in wide shots, a flake right in front of the camera draws as a big white capsule, about 10 × 30 px at 800 × 450. It reads as a smudge on the lens, not as snow.
- **"Light keys (w2b)" item 1** still expects the sky defaults from before W3 (`skyTopMorningLight` 0.435, `skyTopMiddayLight` 0.471, `skyTopLateLight` 0.359), so it fails on purpose-made new defaults.
- **"Background mountains (w4)" item 4** counts every pixel in the top half with relative luminance < 0.30. The blue sky itself falls under 0.30, so the item measures sky share, not mountain darks. On `w4` the old pyramids score 34.9% and the ridgelines 26.6%, because the ridges cover more sky.

## Changes
1. **`tiltShift` default 0** (was 0.35). Range and the other tilt-shift keys stay. A saved tuning that still holds 0.35 moves to 0. A value the player set stays.
2. **Near flake cap:** a flake's drawn size on screen is at most ~0.8% of the frame height across (≈ 4 px at 450 px high), and its streak is at most 3× that. Fade flakes out between 1.5 m and 3 m from the camera, so none passes right in front of the lens.
3. **"Light keys (w2b)" item 1:** expect the current sky defaults (`skyTopMorningLight` 0.58, `skyTopMiddayLight` 0.6, `skyTopLateLight` 0.5, and the saturation keys as W3 set them).
4. **"Background mountains (w4)" item 4**, re-defined: measure only the pixels that belong to the mountains (the same per-layer mask item 5 uses). Among the near layer's visible pixels, at least 25% have relative luminance < 0.30 (rock in shade and the forest band). Report the value, and the same value for `mountainStyle` 0's pyramids.
5. **"Atmosphere (w3)" item 5 (FPS):** measure the default state against snowfall 0 and tilt-shift 0. With tilt-shift off by default, it should now be within 3%. If the tab is hidden, report "skipped (hidden tab)", not "fail".

## Check items (added to "Atmosphere (w3)")
- 7: `tiltShift` default is 0; a w4 save holding 0.35 moves to 0; a player's 0.5 stays.
- 8: near flakes: in the Skill Run wide shot (scripted ride, t 1.5, `camDist` 20, `camHeight` 12, `camMinDist` 12, `camMinHeight` 8, `camFov` 70, 800 × 450, midday), no connected group of flake pixels is taller than 4% of the frame height. Report the largest.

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
