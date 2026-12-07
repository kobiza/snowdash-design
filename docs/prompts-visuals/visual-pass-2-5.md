# Swish Run — Visual Pass 2.5: New Swish Defaults (Clumps)

## Context
This follows **Visual Pass 2.3** ("Visual lab, swish variants, FPS"), which you built earlier. It is independent of Visual Pass 2.4 (terrain relief): run it before or after 2.4. The lab works well. I tuned the swish with it on the published build, and then rode the result through a `#visual=` trial link. It runs at 120 FPS on my laptop and feels much better.

What the lab showed, at a carve at the limit on Slalom ladder v17-r14 (load 0.995, streak 4) in all three lighting presets:
- **At the 2.3 defaults, all three styles are faint**: low and white on white. The shadow at 0.42 almost disappears.
- **`sheet` stays a flat smear on the ground**, even at `sheetHeight` 2 and `swishUp` 2. Lowering `swishBright` turns it into grey gravel.
- **`clumps` with larger values reads clearly**: a faceted powder cloud rising to about hip height, with shaded facets that give it volume. It reads in morning, midday and late afternoon. A light turn gives a small puff, and a 4-turn streak gives a big cloud.
- **FPS:** 116–118 in Chrome, at a full-window 3456×1814 canvas, for every style, in carve and in skid. The screen is 120 Hz.

This is a small pass: **set new defaults** and fix two small things.

Rules:
- **Rendering and dev tools only.** No changes to the simulation, physics, gates, hit detection, bots or checks.
- Determinism and replay must stay identical, with identical hashes. Compare in Node against the build before this pass.
- Don't change any other key's default, and don't touch the skier model (visual pass 3).

## 1. New built-in defaults
Change these defaults in Tune › Display › Visuals:

| Key | Old default | New default |
|---|---|---|
| `swishStyle` | sheet | **clumps** |
| `clumpSize` | 0.15 | **0.27** |
| `clumpRate` | 30 | **60** |
| `clumpHeight` | 0.7 | **1.25** |
| `carveSpray` | 1 | **1.7** |
| `swishUnder` | 0.6 | **0.85** |
| `swishShadow` | 0.42 | **0.6** |

- Keep `dots` and `sheet` as selectable styles, unchanged.
- Keep the per-preset multipliers as they are.
- `carveSpray` is shared by all styles. Check that `dots` and `sheet` still look reasonable at 1.7. If one of them becomes too heavy, tell me; don't change it.
- If a key's range doesn't fit its new default comfortably, widen the range. Don't clamp the value.

## 2. Small fixes
- **The `light-carve` scripted ride** (in `swish.visual.shot` and `perf`) loses its carve at about 4.5 s on Slalom ladder v17-r14 (carve 0). After that, load stays 0 and no swish appears. Make it keep carving light turns through the whole segment, so I can compare a light turn with a turn at the limit at any time.
- **`swish.help()`:** the `swish.visual.*` entries have `label`, `where` and `glossary` set to null. Fill them in, as the other functions have, and add the functions to the UI glossary with their `api` field.

## Done when
- A fresh load with built-in defaults shows the clumps swish with the values above. `swish.visual.keys()` lists them as the defaults.
- The `light-carve` ride gives a small swish on every turn of v17-r14.
- `swish.help()` has label, where and glossary filled in for every `swish.visual.*` function.
- All checks pass, and determinism and replay hashes are identical to the build before this pass (Node).
- Report back:
  - the final defaults
  - any range you widened
  - whether `dots` and `sheet` still look reasonable at `carveSpray` 1.7
