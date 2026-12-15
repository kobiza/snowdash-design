# Swish Run — World look W4: background mountains with rock, depth layers and a forest band

This prompt is self-contained. Build on the latest published build (`w3a`). Build label: **`w4`**. Display only: no physics change, every map, ride and sim hash stays the same.

## Why
Today's background mountains are isolated, smooth, regular **pyramids**, white-grey all over. In the wide view (Skill Run start, camera pulled back) and in the air (Skill Run kick, t 30.5), they read as toy cones. They have no darks to anchor the frame, and no depth: every peak has the same value, whether near or far.

The look we're after: irregular rocky ridges in 2–3 depth layers. Steep faces are dark, faceted, cool-grey rock, and snow lies only on the gentler faces, which catch the sun. Far layers lose contrast and shift toward the sky/horizon colour. A dark forest band sits at the base of the nearest layer. Everything stays faceted low-poly with flat shading and no textures: light does the work.

## Scope
- Replace only the pyramid peaks, the background mountain objects. Keep the off-course snow terrain around the course (the big white valley walls) as it is: that terrain is a later package.
- Background only. It never enters the course, the physics, collisions or any hash. It is never closer to the course than the current pyramids are, and never pokes through nearer terrain into the course view.
- It works on every map (built-in, levels, generated courses, custom), placed from the map's own seed and bounds, so the same map always gets the same mountains.

## 1. Ridgelines
- Each layer is a continuous **ridgeline** around the map's far surroundings, mostly ahead (downhill) and to the sides. Use a mesh strip whose top edge is an irregular profile: peaks of different heights and widths, saddles and notches between them, and a few sharp summits. No two neighbouring peaks are alike, and no regular repeating pattern.
- Faces are faceted: large flat triangles with visible angles between them, like the rest of the world. Peaks have a few strong planes, not a smooth cone.
- **Three layers:**

| Layer | Distance from the course centre | Peak height above the course start | Role |
|---|---|---|---|
| Near | ~350–700 m | 120–260 m | Clear rock and snow, full contrast, forest band at its base |
| Mid | ~900–1,600 m | 250–500 m | Lower contrast, slightly toward the horizon colour |
| Far | ~2,000–3,500 m | 450–900 m | Close to the horizon colour, a soft silhouette |

- Seed per map: the same map and hash always give the same ridges. The layers don't line up: peaks of one layer fall between peaks of the next.

## 2. Rock and snow by slope
Colour each face by how steep it is, from its normal:
- **Steeper than ~42°: rock.** A cool, dark grey-blue, about HSL 220°, 12%, 30%, lit by the same sun as the world. Sunlit rock reaches about 45% lightness, and rock in shade stays dark.
- **Flatter than ~32°: snow**, the world's snow colour, lit like the course snow.
- **Between those:** a hard, faceted switch per face, chosen per face with a little seeded noise. No smooth blend: it should look like snow caught on ledges.
- Peaks keep some snow on gentle summit faces, and steep gullies stay rock. The result: in the near layer about 35–55% of the visible mountain area is rock.

## 3. Depth fade
- Each layer is mixed toward the current light preset's horizon/fog colour: near ~10%, mid ~40%, far ~70%. Contrast drops with distance, and the far layer reads as a soft silhouette.
- Use the existing distance fog if it gives this. Otherwise add a per-layer tint, so it works in all three light presets (morning, midday, late afternoon).

## 4. Forest band
- At the base of the near layer, a band of dark green forest on the lower, gentler slopes: low-poly pines (2–3 stacked faceted cones) in irregular clusters, merged or instanced so it's cheap. It may thin out in places and go up gullies a bit.
- Colour: the dark pine green the course trees use, darkened by the near layer's fade.
- From the course camera it reads as a dark textured band, not single trees.

## 5. Keys (Visual lab, group Visuals; in `swish.visual.keys()` and the glossary)

| Key | Default | Range | What |
|---|---|---|---|
| `mountainStyle` | 1 | 0–1 | 0 = the old pyramids (for comparison), 1 = ridgelines |
| `mountainRock` | 1 | 0–2 | Rock amount: scales the slope thresholds (0 = all snow, 2 = rock down to ~30°) |
| `mountainFade` | 1 | 0–2 | Strength of the depth fade toward the horizon colour |
| `mountainForest` | 1 | 0–2 | Forest band density (0 = none) |
| `mountainHeight` | 1 | 0.5–1.6 | Height factor for all layers |

## 6. Budget
- Total triangles for all three layers plus the forest band: **≤ 80,000**. A few draw calls at most (merged geometry or instancing).
- Built once per map load, inside the existing map-switch time.

## 7. Check group "Background mountains (w4)"
1. All defaults equal the table in §5.
2. `mountainStyle` 0 gives the same image as `w3a`, for the same ride, tick and keys. Use Skill Run, the default scripted ride, t 1.5, midday.
3. Seeded: the same map loaded twice gives identical mountain geometry (report a geometry hash). Two different maps give different ridgelines.
4. Darks anchor the frame. Use the wide shot: Skill Run, scripted ride, t 1.5, values `camDist` 20, `camHeight` 12, `camMinDist` 12, `camMinHeight` 8, `camFov` 70, 1600 × 900, midday. In the top half of the frame, at least 3% of the pixels have relative luminance < 0.30, against `mountainStyle` 0. Report both values.
5. Depth reads. In the same shot, the average contrast (std. dev. of luminance) of the near layer's pixels is at least 2× that of the far layer's. Use a layer ID buffer or a per-layer render to know which pixel is which.
6. Budget: report the triangle count and draw calls added. `swish.visual.perf` on high on Skill Run is within 3% of `mountainStyle` 0. Report both.
7. Sim and ride hashes unchanged: the 7 level map hashes, plus scripted rides on `b24-22` and `v2-slalom`, end on the same final hash as before.
8. Course never covered: on Skill Run, Full 2 and the 7 levels, the near layer's closest point is at least 300 m from any course point, and no mountain face is between the camera and the course in the shot set. Report the smallest distance per map.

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
