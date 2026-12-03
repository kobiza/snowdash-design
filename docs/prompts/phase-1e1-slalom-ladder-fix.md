# Swish Run — Phase 1e.1: Slalom Ladder Fix (calibration, line, grades)

## Why
The Slalom ladder (phase 1e) is meant to show where a turn stops being carvable. The first export (map hash `c9fb6ba1`) shows that it doesn't, for three reasons:

1. **Calibration runs away in the harder cells.** In 6 of 12 cells the scripted carver skids, loses speed, and the calibration steepens the slope to compensate, up to the 40° cap:

   | Cell | Pitch | Scripted carver | Speed range in the segment |
   |---|---|---|---|
   | v14-a7 | 37.7° | 3/5 gates, skid 5.7 s | 2.2–26.7 m/s |
   | v17-a7 | 39.4° | 3/5 gates, skid 6.5 s | 4.9–28.2 m/s |
   | v20-a7, v20-a9 | 40° | 3–4/5 gates, skid 5.5–6.7 s | 1.4–29.3 m/s |
   | v14-a9, v17-a9 | 19–34° | skid 3–5 s | 8–25.5 m/s |

   These aren't ski slopes, and the row speed isn't held. They are exactly the cells that should show the limit.
2. **The grade uses the centre line, but a player takes the pole line.** With 4.5 m wide gates, the line through the inner poles is much straighter (e.g. ±5 m: 20.8 m centre line vs. 37.7 m pole line). In cells with realistic slopes the pole line never gets near the carve limit, so a real player never meets it. A player ran v14-a3 twice: max slip 13° and 9°, no skid at all.
3. **The grades don't match their own definition.** C means "≥10% margin", but v20-a5 (centre line 20.75 m vs. limit 20 m, 4%) and v17-a7 (3%) are graded C. `cleanCarveSpeed` implies a lateral limit of 28–34 m/s² while `gripLimitRadius` uses `carveGrip` = 20 m/s². Two carve models are mixed in one prediction.

## Goal
A ladder where a good player, taking the best legal line, meets the carve limit along a clear diagonal: easy top-left, impossible bottom-right, and the boundary cells "just barely". Every slope is a realistic ski slope, and every prediction comes from one model that the scripted skier confirms.

## What to change

### 1. Columns by pole-line radius, not centre offset
- Keep: 5 gates per segment, **32 m** between gates along the slope, gate width **4.5 m**, gates alternating left/right, run-in and run-out.
- Columns are now defined by the **pole-line radius**: the radius of a sine line through the inner poles. Target **28, 20, 14, 10 m**. Compute each column's gate-centre offset from that (with the sine estimate R ≈ (L/π)² / (A − w/2), that is about ±6.0, ±7.4, ±9.7, ±12.6 m; use the exact geometry).
- Rows stay: entry speed **14, 17, 20 m/s**.
- Labels: "R 28 m" etc. (offset as a secondary label). Segment ids `v14-r28` … `v20-r10`.
- Check that the wider offsets stay inside the play area with room to spare.

### 2. One realistic slope per row
- **One base slope per row**, shared by all four columns, calibrated on the **easiest column (R 28)** with the same scripted carver as before (pumps included), so it holds the row speed ±1 m/s there.
- **Pitch cap: 15°** (a map parameter). If a row would need more, don't steepen; fail the check (§6) and report.
- In the harder columns the speed may drift (longer arcs, more turning). That's intended: a skid there must cost speed, not be paid back by a steeper hill. Report the scripted carver's arrival speed at every gate.

### 3. One carve model for every prediction
- Use the sim's own rule (as you described it): tightest clean radius at speed v = **R_lim = max(v² / carveGrip, v / steerRate)**, from the current config.
- **Margin** = pole-line radius / R_lim at the row speed.
- **Grade:** **C** margin ≥ 1.10 (green) · **E** 1.00–1.10 (amber, at the limit) · **S** < 1.00 (red, forced skid). Mark "edge" when the margin is within ±5% of a boundary.
- `cleanCarveSpeed` = the speed at which the margin is 1.0 (√(R × carveGrip), or the steer limit). Drop any value that comes from a different model, or tell me what it measures.
- Show the centre-line radius and margin too, as secondary info.
- Expected with the current config (please confirm with the sim):

  | Speed \ Pole-line radius | R 28 | R 20 | R 14 | R 10 |
  |---|---|---|---|---|
  | 14 m/s (R_lim 9.8) | C 2.86 | C 2.04 | C 1.43 | E 1.02 |
  | 17 m/s (R_lim 14.45) | C 1.94 | C 1.38 | S 0.97 (edge) | S 0.69 |
  | 20 m/s (R_lim 20) | C 1.40 | E 1.00 (edge) | S 0.70 | S 0.50 |

### 4. Scripted carver on the pole line
- The scripted skier skis the **pole line** (inside both poles with a small safety margin), with the same pumps as before. Its result (gates, skid time, min carve, speed in/out, arrival speed per gate) is shown next to the prediction.
- If the scripted result disagrees with the grade (a C cell that skids, an S cell that carves clean), **show the disagreement in the grid cell** (e.g. a small "≠" mark) instead of hiding it, and list it in the check report.

### 5. Build label
The exports still say `"build": "phase-1b"`. Make the build label reflect the current phase (e.g. `phase-1e.1`), so logs from different builds can be told apart.

## Run log additions (Slalom ladder segments)
In each played segment's `measure`:
- `lineRadius`: the tightest radius of the player's actual path in each turn (between gate crossings), and the minimum over the segment.
- `limitRadius`: R_lim at the player's speed at that moment, and `usedMargin` = lineRadius / limitRadius (the closest the player came to the limit).
- `arrivalSpeeds` per gate.
- The prediction block includes `poleLineRadius`, `centreLineRadius`, `margin`, `grade`, `edge`, and the scripted result.

The map export includes the new column definitions, the per-row pitch, and per-cell margins.

## Checks
- **Slope:** every segment pitch ≤ 15°. Report the pitch per row.
- **Speed:** the scripted carver on the R 28 column holds the row speed ±1 m/s.
- **Grades:** each cell's grade follows the margin thresholds above (computed check, no exceptions).
- **Scripted vs. grade:** in C cells the scripted carver passes 5/5 with no skid; in S cells it skids or misses. **Report** E cells (no pass/fail, we need the data).
- **Play area:** every gate pole is at least 5 m inside the play bounds.
- Existing checks still pass: determinism, replay, Test Mountain hash unchanged, Rollers unchanged.

Report after building: the grid with grade, margin, pitch, and the scripted result per cell.

## Out of scope
Rollers, Test Mountain, new mechanics, config default changes, characters.

## Done when
The Slalom ladder grid shows 12 cells labelled by speed and pole-line radius, with realistic slopes (≤ 15°) and a diagonal C → E → S boundary. Every grade matches its margin, and the scripted carver agrees with the grades or the disagreement is visible. I can play v20-r20 and feel the edge right at the limit, and the run log tells me how close my line came to it.
