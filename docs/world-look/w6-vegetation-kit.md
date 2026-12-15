# Swish Run — World look W6: vegetation kit with shaded, snowy pines and small plants

This prompt is self-contained. Build on the latest published build (`w5`). Build label: **`w6`**. Look only: every tree keeps its position and collision, no physics change, every map, ride and sim hash stays the same.

## Why (seen by Claude on `w5`)
- The course trees are one flat, bright green on every face, with no shaded side and no snow. Up close, in Skill Run's `trees` section (scripted ride, t 49.4), a tree cluster next to the camera reads as a big flat green wall, like cardboard. Every tree is the same shape and tone.
- The look we're after: pines in deep green with a clearly darker shaded side, and a mix of green, half-snowy and snow-laden pines. Varied vegetation in clusters: pines, dead trees, logs, bushes and grass tufts sticking out of the snow. Everything is faceted low-poly with flat shading: light does the work.

## 1. Pine shading (all pines)
- **Colour:** deep green, about HSL 150°, 40%, 24%. It's lit by the world's sun like everything else, with a strong **shaded side**: faces turned away from the sun get the world's cool shade, so they come out near HSL 160°, 35%, 13%.
- Faceted cones: each tier has 6–8 flat faces, so the light breaks into clear planes.
- **Per-tree variation** (seeded): height ±25%, tier count 3–5, slight lean up to 4°, tone ±5% lightness and ±6° hue. No two neighbours look the same.
- Trunks: a short dark brown-grey stub under the lowest tier, visible on the bigger trees.

## 2. Pine variants
Every existing tree becomes one of these, by seed:

| Variant | Share | Look |
|---|---|---|
| `pine-green` | ~45% | Green tiers, thin snow only on the top of the upper tiers |
| `pine-half` | ~35% | Snow sitting on the upper face of each tier, green showing at the tier edges and underneath |
| `pine-snowy` | ~20% | Heavy snow on all tiers, only a little green showing in the shade under each tier |

- The snow on the tiers is a separate faceted layer in the world's snow colour, lit like the course snow, on faces that point up within ~45° of vertical.

## 3. Other plants and wood (new kit pieces)
Pure scenery, no collision. They're placed only where §5 says.

| Id | Size | Look |
|---|---|---|
| `tree-dead` | 5–8 m | A bare grey-brown trunk with 3–6 short broken branches; some snow on the upper sides |
| `trunk-broken` | 1.5–3 m | A snapped stump with a jagged top and a snow cap |
| `log-fallen` | 4–7 m long | A fallen trunk lying on the snow, half sunk, a snow strip along its top, a few branch stubs |
| `bush-low` | 0.6–1.2 m | A low faceted dark-green clump. ~25% of them carry a few small red berries (a small accent) |
| `grass-tuft` | 0.2–0.4 m | 3–6 thin pale yellow-brown blades sticking out of the snow, in groups of 3–8 |

All of them use the W5 snow contact: sunk a little, with a soft mound or well.

## 4. Clusters and close trees
- **Dense clusters** (Skill Run's `trees` section and any map's tree groups): keep every tree's position and collision. Add the per-tree variation (§1) and the variant mix (§2), so a cluster reads as many trees with light and dark sides, never as a wall.
- **Trees near the camera:** a tree whose trunk is within ~3 m of the camera fades out (dithered), so it never fills the screen as a flat green block. A tree inside the course with collision still fades only near the camera, and its collision is unchanged.
- **The visible tree stays inside its collider:** the drawn silhouette at the rider's height (0–2 m above the snow) is never wider than the current collision radius ×1.1, so what the player sees matches what they hit.

## 5. Placement of the new pieces (hand-placed on Skill Run only, like W5)
At least **6 m outside the netting** (|x| ≥ 30 m from the course centre on Skill Run), never in the riding area:
- Start area: 2 bush groups and grass tufts near the W5 rock clusters.
- `flow`: a fallen log and a broken trunk near each W5 rock group.
- `trees`: 2 dead trees and 2 fallen logs at the cluster edges outside the netting; grass tufts and bushes between them.
- `control`: a dead tree next to the W5 cliff piece.
- Add all the pieces to the dev map **"Scenery showcase"** (`showcase-scenery`): the 3 pine variants side by side, then the dead tree, broken trunk, fallen log, bushes (one with berries) and tufts.

## 6. Keys (Visual lab, group Visuals; in `swish.visual.keys()` and the glossary)

| Key | Default | Range | What |
|---|---|---|---|
| `treeStyle` | 1 | 0–1 | 0 = the old flat trees, 1 = the kit look |
| `treeSnow` | 1 | 0–2 | Snow amount on pines (scales the variant mix toward snowy) |
| `treeShade` | 1 | 0–1.5 | Strength of the shaded side |
| `treeVariation` | 1 | 0–2 | Per-tree height, tone and lean variation |
| `plantKit` | 1 | 0–1 | The new pieces in §3 on or off |
| `treeNearFade` | 3 | 0–6 | Distance from the camera (m) inside which a tree fades out (0 = off) |

## 7. Budget
- On Skill Run, all trees in the kit look plus the §5 pieces: **≤ 60,000 triangles added**, **≤ 6 draw calls added** (instancing per variant).
- `swish.visual.perf` on high on Skill Run is within 3% of `treeStyle` 0 with `plantKit` 0 (skipped in a hidden tab).

## 8. Check group "Vegetation (w6)"
1. All defaults equal §6.
2. `treeStyle` 0 and `plantKit` 0 give the same image as `w5`. Use Skill Run, scripted ride, t 1.5, midday.
3. Shaded side: in the showcase, on `pine-green`, the mean lightness of the shaded faces is at most 60% of the sunlit faces' (midday). Report both.
4. Variant mix: on Skill Run, report the count of each variant (expect ~45/35/20%, ±8%).
5. Near fade: in the Skill Run shot at t 49.4 (scripted ride, default camera, 1280 × 720, late afternoon), no connected region of tree pixels covers more than 15% of the frame. Report the largest.
6. Silhouette inside the collider: for every tree with collision on Skill Run and the 7 levels, the drawn width at 0–2 m is ≤ 1.1× its collision radius. Report the worst ratio.
7. New pieces outside the riding area: every §5 piece is ≥ 6 m outside the netting. Report the smallest distance.
8. Seeded: two loads of Skill Run give the same vegetation hash.
9. Budget: report the triangles and draw calls added, and the FPS against `treeStyle` 0 / `plantKit` 0.
10. Sim and ride hashes unchanged: the 7 level map hashes, plus scripted rides on `b24-22`, `v2-slalom` and Skill Run, end on the same final hash as before.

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
