# Map Registry

Map exports (`"format": "swish-run.map/v1"`) the user has already provided, so they don't need to be pasted again.

## How it works

- Every run log names its map in `map.id` and `map.hash`. The hash changes whenever the map's geometry changes.
- Each export is saved here as **`<id>@<hash>.json`**, exactly as pasted (e.g. `test-mountain@0985dee5.json`).
- When a run log arrives, look up its `map.id` + `map.hash` in the table below:
  - **Found:** use the stored file. Don't ask for the map.
  - **Same id, different hash:** the map changed. Ask the user for a new export, save it as a new file, and keep the old one (older run logs still point to it).
  - **Not found:** export it yourself with `swish.exportMap(id)` on the published build (see `../automated-testing.md`) and add it here. Ask the user only if the build doesn't have that map hash.
- When you add a map, add a row to the table. Fill in the build from the export's `version`.

## Maps

| Map id | Hash | Build | File | Notes |
|---|---|---|---|---|
| slalom-ladder | c9fb6ba1 | phase-1b label, simCode 4d48e1ed (built after 1e) | `slalom-ladder@c9fb6ba1.json` | Map A. Saved compacted: `courseProfile.rows` dropped (derivable from `terrain.generator.profile`), config stored as a diff vs. `configs/baseline-after-1e.json`. Calibration broken in a7/a9 cells, see `test-maps.md` §2.1 |
| slalom-ladder | 63a65cf8 | phase-1f, simCode 64703529 (geometry from 1e.1) | `slalom-ladder@63a65cf8.json` | Map A after 1e.1: columns by pole-line radius 28/20/14/10 m, row pitches 4.6/6.2/8.4°. Saved compacted (no gates list, no profile rows). Exported with **Teal** selected: scripted results are Teal's |
| test-mountain | 0985dee5 | phase-1k.4, simCode c177e954 | `test-mountain@0985dee5.json` | Sandbox (legacy). **Removed from the game in phase 1t** (2026-12-07); kept here for old run logs. Exported by Claude via `swish.exportMap` on 2026-12-03 |
| slalom-ladder | 54542a7d | phase-1k.4, simCode c177e954 | `slalom-ladder@54542a7d.json` | Frozen slopes 4.601 / 6.182 / 8.421° (since 1k). Exported by Claude via `swish.exportMap` on 2026-12-03 |
| rollers | aa0f3e72 | phase-1k.4, simCode c177e954 | `rollers@aa0f3e72.json` | Frozen. Exported by Claude via `swish.exportMap` on 2026-12-03 |
| tempo-ladder | 035b781f | phase-1k.4, simCode c177e954 | `tempo-ladder@035b781f.json` | Frozen 7.167 / 10.447 / 14.732°. Exported by Claude via `swish.exportMap` on 2026-12-03 |
| arc-track | b12c1b69 | phase-1k.4, simCode c177e954 | `arc-track@b12c1b69.json` | Frozen 9.365 / 12.341°. Exported by Claude via `swish.exportMap` on 2026-12-03 |
| berms | 1773b163 | phase-1u, simCode 41b6929b | `berms@1773b163.json` | 24 cells (12 original + 12 fast entry, phase 1s). Fast-entry gates at 0° / 45° / 60°, finish at 70°; bounds x −38…38. Exported by Claude via `swish.exportMap` on 2026-12-07 |
| wall-lab | 2853b8e2 | phase-1v, simCode 34ae36de | `wall-lab@2853b8e2.json` | New in 1v: `ch20` channel, `bw26` bowl (10 m quarter-pipe walls to 75°). Not frozen yet. Exported by Claude on 2026-12-07 |
| skill-run | ca29f964 | phase-2a (label), simCode 848e3226 | `skill-run@ca29f964.json` | Full 1 · Skill Run, the first full run (7 sections, finish z 1226). Fixed yardstick. Exported by Claude via `swish.exportMap` on 2026-12-09 (phase-2b build, still labelled phase-2a) |
| full-2 | aafe3890 | phase-2a (label), simCode 848e3226 | `full-2@aafe3890.json` | Full 2 (phase 2b): 8 sections (rhythm, flow, pump, climb, kick, berms, trees, control), finish z 1231.5, +3 s per missed gate. Exported by Claude on 2026-12-09 |
