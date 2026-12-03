# Map Registry

Map exports (`"format": "swish-run.map/v1"`) the user has already provided, so they don't need to be pasted again.

## How it works

- Every run log names its map in `map.id` and `map.hash`. The hash changes whenever the map's geometry changes.
- Each export is saved here as **`<id>@<hash>.json`**, exactly as pasted (e.g. `test-mountain@0985dee5.json`).
- When a run log arrives, look up its `map.id` + `map.hash` in the table below:
  - **Found:** use the stored file. Don't ask for the map.
  - **Same id, different hash:** the map changed. Ask the user for a new export, save it as a new file, and keep the old one (older run logs still point to it).
  - **Not found:** ask the user for the map (`Copy map`) and add it here.
- When you add a map, add a row to the table. Fill in the build from the export's `version`.

## Maps

| Map id | Hash | Build | File | Notes |
|---|---|---|---|---|
| slalom-ladder | c9fb6ba1 | phase-1b label, simCode 4d48e1ed (built after 1e) | `slalom-ladder@c9fb6ba1.json` | Map A. Saved compacted: `courseProfile.rows` dropped (derivable from `terrain.generator.profile`), config stored as a diff vs. `configs/baseline-after-1e.json`. Calibration broken in a7/a9 cells, see `test-maps.md` §2.1 |
| slalom-ladder | 63a65cf8 | phase-1f, simCode 64703529 (geometry from 1e.1) | `slalom-ladder@63a65cf8.json` | Map A after 1e.1: columns by pole-line radius 28/20/14/10 m, row pitches 4.6/6.2/8.4°. Saved compacted (no gates list, no profile rows). Exported with **Teal** selected: scripted results are Teal's |
