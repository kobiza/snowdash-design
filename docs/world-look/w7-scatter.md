# Swish Run — World look W7: seeded scatter of rocks, trees and plants around the course

This prompt is self-contained. Build on the latest published build (`w6`). Build label: **`w7`**. Scenery only: no collision on anything this prompt adds, no physics change, every map, ride and sim hash stays the same.

## Why
- W5 and W6 built a kit: 6 rock shapes with snow caps, 3 pine variants with shaded sides, a dead tree, a broken trunk, a fallen log, a low bush and grass tufts, all with snow contact. Today they appear only at a few hand-placed spots on Skill Run and in the dev map "Scenery showcase".
- Away from those spots, the snow beside the course is empty white. The look we're after: groves and rock-and-tree clusters around the course, tufts and small stones near the edges, and open snowfields left on purpose between them. The world should read as a mountain, not a white sheet.
- This package adds **placement rules**, seeded per map, so every map gets dressed the same way every time without hand work.

## 1. Where it applies
- Skill Run, Full 2, and the 7 chapter-1 levels: First Arc, Pole Dance, Rolling Hills, The Valley, Ledge, Wall to Wall and Mountain Run.
- **Course edge:** on maps with netting, the netting line. On maps without netting, the edge of the riding area the map defines (the same line the existing "course edge" code uses). If a map has no clear edge, skip it and say so in the report.
- Keep W5's and W6's hand-placed spots on Skill Run as they are. The scatter fills around them and keeps 4 m clear of each hand-placed piece.
- Existing course trees (with collision) stay exactly where they are. The scatter never adds collision.

## 2. Zones (distance outside the course edge)

| Zone | Distance outside the edge | What goes there | Density |
|---|---|---|---|
| Keep-out | 0–6 m | Nothing, ever | – |
| Edge | 6–14 m | Grass tufts, pebbles, small rocks, low bushes; now and then a single pine | Sparse: about 1 group per 15 m of course per side |
| Near | 14–40 m | **Groves** (6–15 pines, mixed variants, a few with a dead tree or a log) and **rock-and-tree clusters** (a medium or large rock, 2–4 small rocks, 2–5 pines, tufts) | About 1 grove or cluster per 40–60 m of course per side |
| Far | 40 m to the end of the drawn snow | Bigger groves (15–40 pines), slabs and cliff pieces where the snow is steep (> 25°), single big rocks | About 1 feature per 80–120 m per side |

- **Open snowfields:** about 30% of the course length, per side, gets nothing at all in the Near and Far zones. These are stretches of 40–120 m, seeded and placed in runs, so open and dressed stretches alternate. Never more than 200 m dressed in a row on one side.
- **Groves look natural:** trees in a grove are spaced 2–5 m apart with jitter, taller in the middle and smaller at the edges. Variants follow W6's mix. One grove in four has a fallen log or a dead tree at its edge.
- **Rocks follow the ground:** slabs and cliff pieces go on steep snow (> 25°), small rocks and pebbles anywhere, and larger rocks prefer the steeper side of a slope change.
- **Seeded:** from the map id and hash, so the same map always gets the same scatter.

## 3. Readability rules (must hold)
- **Sight line ahead:** from the chase camera along the scripted ride, nothing taller than 1 m stands between the camera and the course points 1–3 s ahead. Where a turn's inside would put a grove in that line, the grove moves out or shrinks to tufts and pebbles.
- **Gates and edges stay clear:** no scatter object is closer than 6 m to the course edge (the keep-out zone), and none stands in front of a gate in the camera view at 1–3 s before the gate.
- **The darks frame the course; they don't fill it.** In a normal chase shot, scatter covers at most ~25% of the frame.

## 4. Distance and cost
- Instanced per piece type. Objects beyond ~350 m from the camera are culled. Pines beyond ~150 m use a cheaper 2-tier version.
- Budget per map: **≤ 200,000 triangles** drawn at any moment from the chase camera, **≤ 12 draw calls** added.
- `swish.visual.perf` on high on Skill Run is within 5% of `scatter` 0 (skipped in a hidden tab).

## 5. Keys (Visual lab, group Visuals; in `swish.visual.keys()` and the glossary)

| Key | Default | Range | What |
|---|---|---|---|
| `scatter` | 1 | 0–2 | Overall scatter density (0 = none, the `w6` look) |
| `scatterGroves` | 1 | 0–2 | Grove count and size factor |
| `scatterRocks` | 1 | 0–2 | Rock count factor |
| `scatterSmall` | 1 | 0–2 | Tufts, pebbles and bushes in the Edge zone |
| `scatterOpen` | 0.3 | 0–0.7 | Share of the course length left as open snowfield |

## 6. Check group "Scatter (w7)"
1. All defaults equal §5.
2. `scatter` 0 gives the same image as `w6`. Use Skill Run, scripted ride, t 1.5, midday.
3. Seeded: two loads of each map give the same scatter hash. Report the hash per map.
4. Keep-out: every scatter object is ≥ 6 m outside the course edge, and ≥ 4 m from W5/W6 hand-placed pieces. Report the smallest distances per map.
5. Sight line: along the scripted rides of Skill Run, Full 2 and the 7 levels, sampled every 0.25 s, no scatter object taller than 1 m blocks the line from the camera to the course points 1, 2 and 3 s ahead. Report the count of blocked samples (target 0) and the worst map.
6. Open snowfield share per map and side (target 25–35% at `scatterOpen` 0.3).
7. Budget: report the triangles drawn and the draw calls added per map, at the start and at the midpoint of the scripted ride.
8. Coverage: in the Skill Run shots at t 1.5, 23.65 and 49.4 (scripted ride, default camera, 1280 × 720, midday), report the share of the frame covered by scatter objects (target ≤ 25%).
9. Sim and ride hashes unchanged: the 7 level map hashes, plus scripted rides on `b24-22`, `v2-slalom`, Skill Run and Full 2, end on the same final hash as before.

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
- Picture checks (items 2 and 8) and the frame rate: build them, but Claude runs them on the published build; don't spend time running them in the preview.
- Report: one line per acceptance item, and anything not confirmed.
