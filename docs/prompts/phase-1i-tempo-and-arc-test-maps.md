# Swish Run — Phase 1i: Tempo Ladder and Arc Track (test maps)

## Why
Playtests of the Slalom ladder taught us three things:
- **The fun is at speed, with a little difficulty.** The 20 m/s row was by far the most fun. In the 14 and 17 m/s rows there was a lot of **dead time between the gates**.
- **The ladder doesn't ask for real turns.** Its gates are pass-through gates, so the legal line is a zigzag of straight legs with one quick heading change at each gate (26° on the R 28 column, 66° on R 10). Nobody has to ski the smooth "pole line" the grade is based on.
- **Players don't turn most of the time.** On Slalom ladder v14-r28 a player turned only 22–35% of the segment time. A held press turns at a fixed 75–126°/s, so each turn is a short corner, followed by a straight traverse.

So we want two new test maps. One asks **is it the speed or the rhythm that makes it fun**. The other asks **can a player hold a round, continuous turn**. Both measure **dead time**. This prompt is self-contained.

Keep the architecture rules: deterministic sim, every number in the config schema, rendering only reads state, replay must match. Add both maps the same way as the existing test maps (map screen, grid of cells, start any cell, HUD label, predictions recomputed with the selected character and environment). If phase 1h changed the map screen, follow its layout.

## 1. Map D: Tempo ladder
**Question:** at a given speed, how does the **time between gates** change the fun, the difficulty and the dead time?

**Layout:** a grid of segments, each with **8 pass-through gates** (4.5 m wide, alternating left/right) on its own slope, with a run-in and a run-out between segments, like the Slalom ladder.
- **Rows: entry speed 17, 20, 23 m/s.**
- **Columns: time between gates T = 2.0, 1.6, 1.3, 1.0 s** at the row speed. Gate spacing along the slope = v × T (e.g. 20 m/s × 1.3 s = 26 m).
- **Fixed turn size:** place the gates so the **pole line** (0.5 m inside each inner pole) runs in straight legs at **25° to the fall line**. So every gate asks for the same **50° heading change**, and only the tempo changes. Compute the offsets exactly. Rough check: the gate-centre offset is about ±10.7 / 9.1 / 7.9 / 6.7 m at 17 m/s, ±12.1 / 10.2 / 8.8 / 7.4 m at 20 m/s, and ±13.5 / 11.3 / 9.7 / 8.1 m at 23 m/s.
- **Slope:** one pitch per row, calibrated on the **T 2.0** column so the scripted skier holds the row speed ±1 m/s. **Cap 15°**; if a row would need more, don't steepen, fail the check and report it.
- Segment ids `t17-2.0` … `t23-1.0`. Label: "20 m/s · gate every 1.3 s".

**Prediction: turn share.** With today's model, the tightest clean radius is R_lim = max(v² / carveGrip, v / steerRate). A 50° heading change at that radius takes `turnTime` = R_lim × 0.873 / v seconds. Predicted **turn share** f = turnTime / T. That's the share of the time a skier at the limit is turning; the rest is dead time.

| Grade | f | Meaning |
|---|---|---|
| **L** loose | < 0.5 | Mostly dead time |
| **F** flow | 0.5–0.85 | Turning most of the time, with room |
| **E** edge | 0.85–1.0 | Almost continuous turning, at the limit |
| **S** skid | > 1.0 | Can't make the 50° in time without skidding |

Expected with the base config (Base on packed, carveGrip 20, steerRate 2.2; please confirm):

| Speed \ T | 2.0 s | 1.6 s | 1.3 s | 1.0 s |
|---|---|---|---|---|
| 17 m/s (turn 0.74 s) | L 0.37 | L 0.46 | F 0.57 | F 0.74 |
| 20 m/s (turn 0.87 s) | L 0.44 | F 0.55 | F 0.67 | E 0.87 |
| 23 m/s (turn 1.00 s) | L 0.50 (edge) | F 0.63 | F 0.77 | E/S 1.00 (edge) |

This splits the two hypotheses. If fun follows the **row** (speed), it's the speed. If it follows the **column** (tempo), it's the rhythm.

## 2. Map E: Arc track
**Question:** can a player follow a **round, continuous arc** (not a corner and a traverse), and how hard is it at each radius and speed?

**Layout:** each segment is a continuous **S of 4 arcs** with no straights between them. Each arc turns **100°**, from 50° on one side of the fall line to 50° on the other, so every turn crosses the fall line, like a real giant slalom turn. All arcs in a segment have the same radius.
- **Rows: entry speed 17, 20 m/s. Columns: arc radius 40, 25, 16 m** (radius of the line the skier should follow).
- **Gates:** narrow pass-through gates, **3 m wide**, centred on the arc line, one every **0.5 s of travel** at the row speed (10 m apart at 20 m/s). So the skier has to stay on the arc. A straight traverse misses gates.
- **Slope:** one pitch per row, calibrated on the R 40 column so the scripted skier holds the row speed ±1 m/s over the segment (speed will swing within each arc; that's fine). Cap 15°.
- Segment ids `a17-r40` … `a20-r16`. Label: "20 m/s · arc R 25 m".

**Prediction:**
- **Margin** = arc radius / R_lim at the row speed, with the same C / E / S grades as the Slalom ladder: C ≥ 1.10, E 1.00–1.10, S < 1.00. "Edge" means within ±5% of a boundary.
- **Needed turn rate** = v / R (°/s), and **press duty** = needed rate / the full-press rotation rate available now (`steerNow`). With −1/0/1 input, holding an arc means pressing about this share of the time, in pulses.

Expected (Base on packed; please confirm):

| Row | Arc radius | Margin | Grade | Needed rate | Press duty |
|---|---|---|---|---|---|
| 17 m/s | R 40 | 2.77 | C | 24°/s | 0.19 |
| 17 m/s | R 25 | 1.73 | C | 39°/s | 0.31 |
| 17 m/s | R 16 | 1.11 | C (edge) | 61°/s | 0.48 |
| 20 m/s | R 40 | 2.00 | C | 29°/s | 0.23 |
| 20 m/s | R 25 | 1.25 | C | 46°/s | 0.36 |
| 20 m/s | R 16 | 0.80 | S | 72°/s | 0.57 |

## 3. Scripted skier (both maps)
- Each cell has a scripted run shown next to the prediction, like the Slalom ladder: gates passed, skid time, min carve, speed in/out, arrival speed per gate, turn share, dead time.
- **The scripted skier uses only player input** (turn −1/0/1, crouch), the way a player does. It never sets the heading or the rotation rate directly. Its run is an ordinary run log; add **"Copy scripted run"** so I can paste it.
- **Tell me how the Slalom ladder's scripted carver produces its inputs today** (only player input? continuous steering? direct heading?). Make it input-only too if it isn't, and report whether its results changed.
- Show a disagreement between the scripted result and the grade in the cell (the "≠" mark), as on the Slalom ladder.

## 4. New measurements (every test map, Slalom ladder included)
In each played segment's `measure`, and in the scripted results:
- **`turnShare`**: the share of segment time spent turning (|turnRate| ≥ 10°/s, on the snow).
- **`deadTime`**: the total time not turning, and **`longestDead`**: the longest stretch without turning.
- **`gateIntervals`**: the seconds between consecutive gate crossings.
- **`limitedBy`** per turn (`grip` or `steer`: which term of max(v² / grip, v / steerRate) is larger) next to the existing `usedMargin`. The same `usedMargin` 1.00 means very different things: a character with a low steering rate can't skid at all at low speed. Skip it if phase 1g already added it.
- **Arc track only:** per arc, `arcError` (RMS and max distance from the arc line), `radiusSpread` (min and max path radius inside the arc), `presses` (turn presses in the arc), and measured `pressDuty` (share of the arc time a turn key was held).

## 5. Fun rating
After a segment ends (finished or failed), the HUD shows **"Fun? 1–5"** for 4 seconds. Pressing a digit stores `"fun": n` in that segment's entry in the run log (`null` if skipped). Use number keys only if they're free; otherwise pick free keys and tell me which. It never pauses or blocks the game, and doesn't change the sim or the hash.

## 6. Checks
- **Geometry:** the Tempo ladder leg angle is 25° ±0.5° on every gate's pole line; the gate spacing equals v × T ±2%; Arc track gates lie on their arc ±0.05 m.
- **Slope:** every pitch ≤ 15°. Report the pitch per row on both maps.
- **Speed:** each row's calibration column holds its speed ±1 m/s for the scripted skier.
- **Grades:** each cell's grade follows its thresholds (computed check).
- **Scripted vs. grade:** Tempo ladder: in L and F cells the scripted skier passes 8/8 without skidding; in S cells it skids or misses. Arc track: in C cells it passes every gate without skidding; in S cells it skids or misses. Report E and edge cells only (no pass/fail).
- **Input only:** the scripted runs contain only input rows and replay to their final hash.
- **Play area:** every gate pole is at least 5 m inside the play bounds.
- **No regression:** Slalom ladder, Rollers and Test Mountain hashes unchanged (the new measurements and the fun rating don't touch the sim). Determinism and replay checks pass.

Report after building: both grids (grade, f or margin, pitch, and the scripted result with turn share and dead time per cell), and your answer about the Slalom ladder's scripted carver.

## Out of scope
Changing the steering model or any default config, new characters, the bot test runner, and mixed "fun" maps (they come after we learn from these two).

## Done when
I open the Tempo ladder, ski `t20-2.0` and then `t20-1.0`, and feel the dead time disappear. I open the Arc track and try to follow `a20-r25` without missing a gate. After each segment I rate it 1–5, and the run log tells you my turn share, dead time, how far I was from the arc, and the rating.
