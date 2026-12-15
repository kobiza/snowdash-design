# Real maps plan: the first GS map and the first slalom map

Status: plan, 2026-12-14. Owner: the project manager session. This page holds the user's decisions on the first real maps and the order of work to reach them. Map details go to `map-building.md` and `generated-maps.md` once building starts. Race-map lessons so far: [`race-maps-findings.md`](race-maps-findings.md).

## Decisions (user, 2026-12-14)

1. **Not an easy map.** The first real maps are hard: the player has finished the Academy and knows every skill (carve, short taps, pump, pop, kick, walls, drops). They are not the gentle maps right after the Academy; those come later.
2. **One GS map first, then one slalom map.** Each is a complete package: an end-to-end design for the difficulty we want, chosen features, a hilly course (not a flat plane), a nice landscape and everything else.
3. **Medal times are the last step** when we close a map (after its geometry and hash are frozen).
4. **Single player first: 3 stars.** The goal is to earn 3 stars against the map's times. No ghost or PvP for now. Later, players race each other on the same maps (PvP), and that is its own project.
5. **Graphics are closed before the first map is built.** World look finishes its graphics packages first; then the GS map is designed and built.

## Order of work

### Stage 1: close graphics (World look, `docs/world-look/`)

Graphics only, with identical hashes unless noted:

| Step | Package | Note |
|---|---|---|
| 1 | Middle camera as the default (`camHeight` 9, `camDist` 7.5, `camMinHeight` 6.5, `camMinDist` 5.5) | Picked by the user 2026-12-14; visual shot-check passed; the safe-box check needs new expected values |
| 2 | W2d lip marks + W2e air cues | The bench is now the Terrain generator's `kick` (phase 2k), so W2d is unblocked |
| 3 | W3 atmosphere, W4 background mountains | Independent of any map |
| 4 | W5 rock kit, W6 vegetation kit | Scenery only, no collision |
| 5 | W7 scatter and clustering | Nothing inside the playable corridor or its look-ahead |
| (opt.) | W2f speed feel (camera part) | Proposed, not decided |

Not in this stage, because they belong to a map: **W8 natural edges** and **W9 off-course terrain**. They are built with the GS map in stage 2 (they change geometry, so they must come before its hash is frozen). W10 set pieces stay after release.

### Stage 2: the GS map

1. Design talk: difficulty target, sections, features (hills, kick as the climax, valley/banks/drop), length, landscape. Rules: `map-building.md` (13 competition rules); GS rules from `race-maps-findings.md` §4 (normal pairs m ≥ 0.7–0.75; expert pairs m 0.6 at t 1.4, single only; never m ≤ 0.5; ramp in before tight stages; keep stages under the 15° `slope=auto` cap).
2. Build it with the Terrain generator (`hills`, `gates`, `bend`, `kick`, … from phases 2k–2n), ride, iterate.
3. W8 edges and W9 terrain on this map.
4. Freeze the hash.
5. Calibrate the 3-star times (last).

### Stage 3: the slalom map

The same steps, with slalom rules (`race-maps-findings.md` §4: hardest level intervals down to 0.6 s in figures, `ja` 0.25, bend 15; short ski from phase 2m).

## Open before stage 2

- **Bug 9 (turn pump overspeed),** parked by the user. It changes speed, so it must land before any map's times are set. Speed runaway on walls and valleys (Mountain Run to 38 m/s) also affects the GS map's design speed.
- **Stars:** the 2n finish screen has medals. Check whether "3 stars" is the same thing renamed, or a new rule.
- **Splits / Retry** on the finish screen: not yet checked in 2n.
- **The bots are weak since 2j:** times come from `time=bot` (2n) plus the user's rides.
