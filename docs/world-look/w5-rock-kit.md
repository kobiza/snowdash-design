# Swish Run — World look W5: rock kit with snow caps, and snow contact for rocks and trees

This prompt is self-contained. Build on the latest published build (`w4a`). Build label: **`w5`**. Scenery only: no collision, no physics change, every map, ride and sim hash stays the same.

## Why
- The look we're after has real darks that anchor the frame: cool-grey faceted rocks with **snow caps on their upward faces**, everywhere, and every object **sunk into the snow**, with a small mound or well at its base.
- Today the course has a few small white lumps beside it and trees that stand on the snow like pins. Nothing dark and solid sits near the course, so the frame is all white near the rider.
- This package builds the pieces and shows them. Placing them in numbers (scatter rules) is a later package.

## 1. Rock kit (6 shapes)
Faceted low-poly rocks with flat shading and no textures, like the rest of the world. Each one is hand-shaped in code from a few strong planes: chunky, with clear angles, never a smooth sphere or a noisy blob.

| Id | Size (longest side) | Shape |
|---|---|---|
| `rock-pebble` | 0.4–0.7 m | A small, flat-ish stone; often in groups of 3–5 |
| `rock-small` | 1–1.5 m | A low boulder, wider than tall |
| `rock-medium` | 2–3 m | A boulder with one steep face |
| `rock-large` | 4–6 m | A tall block with a sloped top and a split face |
| `rock-slab` | 5–8 m long, 1.5–2.5 m high | A tilted slab, like bedrock breaking out of the slope |
| `rock-cliff` | 10–16 m wide, 6–10 m high | A cliff piece: 3–4 stacked steps with overhangs |

- **Colour:** cool grey rock, about HSL 220°, 10%, 34% (the same family as the background ridges), lit by the world's sun. Sunlit faces reach ~50% lightness, and faces in shade stay dark and blue-ish. Small seeded variation per rock: ±4% lightness, ±6° hue.
- **Snow caps:** every face whose normal points up within ~35° of vertical carries a snow cap. It's a separate, slightly thicker faceted layer (about 10–25 cm) in the world's snow colour, lit like the course snow. Its edge follows the face edges, not a smooth line. Steep faces stay bare rock. The result reads as dark rock with white tops.
- **Seeded:** each placed rock has a seed for its rotation (any yaw, a tilt up to 15°), scale (±20%) and colour variation. The same map always gives the same rocks.

## 2. Snow contact (rocks and trees)
- Rocks are **sunk** into the snow by 15–30% of their height, so they grow out of the ground instead of resting on it.
- Around each rock's base, a **snow mound**: a low faceted ring of snow, about 0.3× the rock's height high, sloping out to about 1.3× the rock's footprint. On the downhill side it's a bit lower. For the pebble and small rocks, use a soft mound only.
- **Trees** get the same treatment. Most get a shallow **well** (a dip of 0.2–0.4 m around the trunk, the snow sloping down to it, as snow does around real trees). Some, about 30% by seed, get a small mound instead.
- Contact ambient occlusion: the existing `aoStrength` darkening also applies at the new rock bases and tree wells.
- The mounds and wells are **display meshes only**. They never change the terrain heightfield or the sim's snow.

## 3. Showcase (a dev view)
- Add a dev map **"Scenery showcase"** (id `showcase-scenery`), listed only with `?dev`.
- A flat-ish snowfield (5° slope) with a short straight course line down the middle, with no gates.
  - Left of the line: the 6 rock shapes in a row, small to big, each at least 6 m from the next, from 10 m out from the line.
  - Right of the line: 3 trees with wells, 2 trees with mounds, and one mixed cluster (a medium rock, two small rocks, two pines and pebbles).
- The scripted ride on it is a straight run at ~12 m/s, so shots can use `ride: 'runLog'` like any map.
- In all three light presets.

## 4. Hand placement on one map: Skill Run
Place the kit by hand at a few spots on Skill Run. These are fixed, seeded positions: no scatter rules yet. All of them sit **at least 6 m outside the course edge** and never in the riding area:

| Spot | Where (along the course) | What |
|---|---|---|
| A | Start area, both sides, 10–30 m from the start | A cluster on each side: a medium rock, 1–2 small rocks, pebbles, next to the existing trees |
| B | `flow` section, outside of the 2nd and 4th turns | A large rock with 2 small ones, and pebbles |
| C | Top of both `canyon` walls, along the rim | 2–3 slabs and one cliff piece per side, as if the canyon cut through bedrock |
| D | `trees` section, between the tree groups | 3–4 medium and small rocks among the trees |
| E | `control` section, the last 100 m, one side | One cliff piece standing back 25–40 m from the edge |

- Replace the existing small white lumps next to the course with the new rocks (pebble or small rock with a snow cap and mound). Keep their positions.
- Pure scenery: no collision. A rider who leaves the course and touches a rock passes through it, exactly as today.

## 5. Keys (Visual lab, group Visuals; in `swish.visual.keys()` and the glossary)

| Key | Default | Range | What |
|---|---|---|---|
| `rockKit` | 1 | 0–1 | 0 = no kit rocks (old lumps), 1 = the kit |
| `rockSnowCap` | 1 | 0–1.5 | Snow cap amount: scales the up-facing angle that gets snow (0 = bare rock) |
| `rockTone` | 1 | 0.6–1.4 | Rock lightness factor |
| `snowContact` | 1 | 0–2 | Mound and well size factor, for rocks and trees (0 = none) |

## 6. Budget
- The kit on Skill Run, with spots A–E and contact for all trees: **≤ 40,000 triangles** added and **≤ 6 draw calls** added (instancing or merged geometry per shape).
- `swish.visual.perf` on high on Skill Run is within 3% of `rockKit` 0 with `snowContact` 0.

## 7. Check group "Rock kit (w5)"
1. All defaults equal §5.
2. `rockKit` 0 and `snowContact` 0 give the same image as `w4a`, for the same ride, tick and keys. Use Skill Run, scripted ride, t 1.5, midday.
3. The showcase loads with `?dev`, and its scripted ride finishes. In a shot (scripted ride, t 1, 1280 × 720, midday) each of the 6 rock shapes is in view. Report its screen box.
4. Snow caps: on `rock-large` in the showcase, the up-facing faces are snow and the steep faces are rock. Report the share of the rock's visible pixels that are rock-coloured (target 40–75%).
5. Darks near the course: in the Skill Run shot at t 1.5 (default camera, 1280 × 720, midday), the rock pixels (from a mask) include at least 15% with relative luminance < 0.30. Report the value.
6. No rock in the riding area: on Skill Run, every placed rock's footprint is at least 6 m outside the course edge. Report the smallest distance.
7. Seeded: two loads of Skill Run give the same rock placement hash.
8. Budget: report the triangles and draw calls added, and the FPS against `rockKit` 0 / `snowContact` 0 (skipped in a hidden tab).
9. Sim and ride hashes unchanged: the 7 level map hashes, plus scripted rides on `b24-22`, `v2-slalom` and Skill Run, end on the same final hash as before.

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
