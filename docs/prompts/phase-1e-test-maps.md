# Swish Run — Phase 1e: Test Maps, Map Selection Screen, First Two Test Maps

## Why
The sandbox mixes every mechanic on one mountain, so when something feels wrong we can't tell which variable caused it. We're adding **test maps**: lab benches that isolate one mechanic, change one variable at a time, and come with a prediction we compare against. The full design is in `docs/test-maps.md`; read it first.

This phase builds:
1. Maps as data, with a description for each map.
2. A map selection screen.
3. In-game segment controls, run log and checks for test maps.
4. Three maps: the existing **Test Mountain** (kept as is), **Slalom ladder**, and **Rollers**. A third test map (Jumps & landings) appears as "coming soon".

Follow the existing architecture: deterministic sim, every gameplay number in the config schema, rendering only reads state, the world is a heightfield. Adding a map later must mean adding a map definition, nothing else.

## 1. Maps as data
- A map is a **definition** (data): id, name, kind (`sandbox` or `test`), status (`active`, `legacy`, `coming soon`), the **description** (§2), terrain (heightfield generator + features), gates, obstacles, and for test maps a list of **segments**.
- **Test Mountain** (the current sandbox) becomes one map definition, unchanged: same layout, same map hash, all existing checks still pass. Mark it `legacy`: we keep it until we decide to delete it.
- Test maps are **parametric**: segments are generated from a few parameters (e.g. the row and column values), so a row or column changes in one place.
- Each segment has: id, row/column labels (e.g. "17 m/s", "±7 m"), a **spawn** (position, heading, speed), the z range it covers, its own gates/features, and its **prediction** (computed, §6–7).
- Switching maps is instant and fully resets the sim (like restart). Determinism and replay include the map id and hash.

## 2. Map descriptions
Every map carries a short description with these fields. Show it on the map card (short form) and in a full info panel (on the segment grid screen, and in game with `I`).

| Field | Content |
|---|---|
| **Question** | The one question this map answers |
| **Tests** | The mechanics and config groups it exercises |
| **Layout** | What changes along rows and columns, and what stays fixed |
| **How to use** | The protocol: which runs to do per segment |
| **What to look for** | The expected pattern, and what would count as a problem |
| **Feel axes** | Which axes from `feel-language.md` to score after playing |

Use the texts below (you can tighten the wording, keep the meaning).

## 3. Map selection screen
- Opens from a HUD button (works on touch) and with `M`. `Esc` closes it. Opening it pauses the game (shared pause system).
- **Map list:** a card per map: name, status badge (`legacy` / `test` / `coming soon`), the question, and progress for test maps ("12 segments, 7 played"). "Coming soon" cards are disabled.
- **Segment grid** (test maps): rows × columns with their labels, matching the tables below.
  - Each cell shows the **prediction**, colored by grade (green / amber / red, defined per map).
  - Once played, the cell also shows the **last observed result** and whether it matched the prediction.
  - Tapping a cell starts that segment. "Free ride" starts the map from the top. An "Info" button opens the full description.
- Selecting Test Mountain starts it directly (no grid).
- Remember the last map and segment (localStorage, wrapped in try/catch) and return there on load.
- Landscape layout that works on a phone and on desktop. Simple and readable: it's a dev screen, not a polished menu.

## 4. In-game segment controls
- Keys `1`–`9` and on-screen previous/next buttons respawn at a segment of the current map instantly (<0.5 s), with its set speed and heading.
- `R` restarts the current segment (test maps) or the map (Test Mountain).
- A HUD label shows the map and segment ("Slalom ladder · 17 m/s · ±7 m").
- At the end of a segment, show a short result toast (the segment's key metrics, and predicted vs. observed), then offer "next segment".

## 5. Map: Test Mountain (legacy)
The current sandbox, unchanged.
- **Question:** How does skiing feel overall, with every mechanic mixed together?
- **Tests:** everything: steering, carve/skid, pump, crouch & air, landing, trees, camera.
- **Layout:** start, slalom, side slope, traverse gate, rollers, ramp with flat landing, tree corridor, runout.
- **How to use:** free ski for 3–5 minutes; use it for the overall feel snapshot and as a regression after changes.
- **What to look for:** overall fun and flow. It mixes variables, so don't use it to find the cause of a specific problem; use a test map for that.
- **Feel axes:** all of them (the full feel snapshot).

## 6. Map: Slalom ladder (test)
- **Question:** At which radius and speed does a turn stop being carvable, and does that limit feel natural and readable?
- **Tests:** carve limit, skid as a choice, turn timing, the carve-limit cue. Config groups: Steering, Grip/Carve.
- **Layout:** 12 segments of 5 gates. Columns = lateral offset ±3, ±5, ±7, ±9 m. Rows = entry speed 14, 17, 20 m/s. Fixed: gate spacing 32 m along the slope, gate width 4.5 m, gates alternating on a sine line through their centres.
- **How to use:** play each cell 2–3 times. Try to carve every gate; note where you're forced to skid and whether you felt it coming.
- **What to look for:** a diagonal boundary between carvable and forced-skid cells, matching the prediction. Problems: green cells that still skid in play (the limit is hard to find: feedback or input), red cells that feel unfair rather than "too fast for this line" (the cue comes too late), or no difference between green and amber (the limit is too forgiving to create depth).
- **Feel axes:** Turn authority, Grip, Readability, Agency.

**Build details:**
- Each segment's base slope is calibrated headless from the current config, using the same scripted skier as the phase 1d carvability check: it carves the line **including the turn pumps it earns**, and the slope is set so its speed holds the target (±1 m/s) across the segment. (In phase 1d the scripted skier went from 16 to 26 m/s through the sandbox slalom because of pumps, so a no-pump estimate isn't good enough.) Add a ~20 m neutral run-in before the first gate and a run-out after the last. Segments can follow each other down one long mountain or be separate, as long as each one is isolated.
- **Prediction** per segment, from the sim's actual carve/grip model (not hardcoded): required radius of the line, carve-limit radius at the target speed, and a grade: **C** carve possible (green), **E** within ~10% of the limit (amber), **S** forced skid (red). Also show the scripted skier's result (speed in/out, pump total, skid time) next to the prediction. Recompute when the config changes. Reference estimates:

  | Speed \ Offset | ±3 | ±5 | ±7 | ±9 |
  |---|---|---|---|---|
  | 14 m/s | C | C | C | C |
  | 17 m/s | C | C | E | S |
  | 20 m/s | C | E | S | S |

- **Measured per segment:** gates passed, time in carve / skid, minimum carve quality, max slip angle, speed in / out, pump count and total boost, heading-vs-velocity lag at each gate, when each turn starts relative to its gate, and the **edge-cue lead time**: how long before each skid the edge-limit warning started (or that it didn't fire).

## 7. Map: Rollers (test)
- **Question:** When does a roller launch the skier, and can crouch/extend keep them low and turn the backside into speed?
- **Tests:** takeoff threshold, absorb over a crest, terrain pump on the backside. Config group: Crouch & Air.
- **Layout:** 9 segments of 5 rollers, straight line, no gates. Columns = roller height (peak to trough) 0.75, 1.5, 2.5 m. Rows = entry speed 12, 16, 20 m/s. Fixed: wavelength 22.5 m.
- **How to use:** play each cell three ways: (1) no crouch, (2) crouch held the whole time, (3) timed crouch/extend: crouch before each crest, extend on the backside.
- **What to look for:** run (3) is fastest and (2)/(3) spend less time in the air than (1). Takeoffs happen where predicted. Problems: crouch makes no difference, crouch spam beats good timing, or takeoffs feel random rather than readable from the roller's shape and your speed.
- **Feel axes:** Agency, Skill payoff, Weight, Air.

**Build details:**
- Each segment's base slope is computed headless so a straight run holds the target speed (±1 m/s). Run-in and run-out as above.
- **Prediction** per segment, from the sim's actual takeoff rule: takeoff speed standing and, if crouch absorb exists in the current build (phase 1d), with absorb. Grade: **G** stays on the ground (green), **G\*** stays on the ground only with absorb (amber), **A** airborne either way (red); mark cells within ~10% of a threshold as "edge". Reference estimates (crest radius = λ² / (2π²·H)):

  | Height | Takeoff standing | Takeoff with absorb (×1.6) |
  |---|---|---|
  | 0.75 m | 18.2 m/s | 23.0 m/s |
  | 1.5 m | 12.9 m/s | 16.3 m/s |
  | 2.5 m | 10.0 m/s | 12.6 m/s |

  | Speed \ Height | 0.75 m | 1.5 m | 2.5 m |
  |---|---|---|---|
  | 12 m/s | G | G (edge) | G\* (edge) |
  | 16 m/s | G | G\* (edge) | A |
  | 20 m/s | G\* | A | A |

  Use the absorb rule as actually implemented in phase 1d (its config values), not the ×1.6 estimate. Also show a scripted timed crouch/extend run per segment next to the prediction (exit speed, time on snow, terrain pump total), like the phase 1d roller test.
- **Measured per segment:** number of takeoffs, airtime fraction, max landing impact, speed in / out, every `extend` with its result (pop / terrain pump / none) and timing quality, `absorbCrest` events. Tag each attempt with which of the three ways it was played if you can infer it (no crouch / held / timed), otherwise let me pick it in the result toast.

## 8. Coming soon: Jumps & landings
A disabled card with its description, so the plan is visible:
- **Question:** Is a landing's outcome predictable from where you land and how you prepared, and does pop timing feel like a skill?
- **Layout (planned):** the same 2.6 m kicker with four landings (sweet-spot 25° slope, flat, pop-timing markers, land-and-pump), at 12, 16, 20 m/s.

## 9. Run log and export
- The run log includes the map id/hash. For test maps: a `segments` list with each played segment's measurements, its prediction, and whether they matched.
- The map export includes the description, segment definitions and current predictions.

## 10. Checks
- Existing checks pass on Test Mountain, including determinism and replay. Switching maps and back gives the same Test Mountain hash.
- Slalom ladder: a scripted carve along each segment's line holds the target speed within ±1 m/s, and its outcome matches the predicted grade in C and S cells.
- Rollers: a straight run with no input at each segment's speed takes off in A cells and stays down in G cells.

## Out of scope
Building Jumps & landings, level progression, timer, medals, graphics polish.

## Done when
I can open the map screen with `M` or the HUD button and see three cards (Test Mountain, Slalom ladder, Rollers) plus Jumps & landings as "coming soon", each with its question. I can open a test map's info panel and read what it's for and how to use it. I can tap "Slalom ladder · 17 m/s · ±7 m", start there at 17 m/s, ski the 5 gates, see the result toast, and see the cell update in the grid. The same works for Rollers. Test Mountain still plays exactly as before, and all checks pass.
