# Swish Run — World look W3a: make the falling snow visible

This prompt is self-contained. Build on the latest published build (`w3`). Build label: **`w3a`**. Display only: no physics change, every map, ride and sim hash stays the same.

## Why (measured by Claude on `w3` in Chrome)
Ride: `v2-slalom` (segment `run`), default scripted ride, t 7, midday, high quality, 640 × 400 shots, `tiltShift` 0. We count the pixels that change by more than 12 (on any of R, G, B) against the same shot with `snowfall` 0.

| Values | Pixels changed |
|---|---|
| `snowfall` 1 (heaviest), size 1 | 0.00% |
| `snowfall` 1, `snowfallSize` 3 | 0.05% |
| `snowfall` 0.5, `snowfallSize` 3 | 0.02% |

So the snowfall can't be seen, even at its heaviest setting. Likely causes, and we want all of them fixed:
- A 3 cm flake 5–30 m from the camera is smaller than one pixel, so it blends away.
- White flakes over white sunlit snow have almost no contrast.
- There are too few flakes in the camera's view.

## Change
- **Flake size on screen:** each flake draws at least ~2 px across at 640 × 400 (scale with the render height), whatever its distance. Near flakes (2–6 m from the camera) draw bigger, about 4–8 px. Base world size becomes ≈ 6 cm (`snowfallSize` 1).
- **Contrast:** flakes are pure white (slightly brighter than the sunlit snow, if the pipeline allows) with a soft, very faint cool-grey edge (alpha ~0.25), so they read over the white snow as well as over shade, trees and sky. No dark outlines.
- **Count:** `snowfall` 0.35 must give a visible light snowfall: about 150–250 flakes in view at a time on a normal frame. `snowfall` 1 is heavy snow, about 4× that. The rider zone stays clear, as in `w3`.
- **Motion in a real ride:** at speed, the near flakes may stretch into short streaks along their motion on screen (at most 3× their width). This gives the sense of speed. In shots, use the same per-tick motion so a shot matches what the player sees in that frame.
- Keep keys, ranges, seeding (deterministic shots) and the quality rule (on in high, off in low) as in `w3`.

## Check group "Atmosphere (w3)", item 3
Extend it. On the ride and tick above, with `tiltShift` 0:
- `snowfall` 0.35 changes **0.3%–3%** of the frame against `snowfall` 0;
- `snowfall` 1 changes at least twice as many pixels as 0.35.

Report both values. The rest of item 3 stays: deterministic, and the rider box stays clear.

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
