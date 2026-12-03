# Swish Run: Test Maps

The sandbox mixes everything on one mountain, so when something feels wrong we can't tell which variable caused it. Test maps are **lab benches**: each one isolates a single mechanic, changes **one variable at a time**, and comes with a **prediction** written before we play. Playing then answers one question: did we get what we predicted, and did it feel the way we wanted?

These maps are dev tools, not levels. They live next to the sandbox and are selected from the debug panel.

---

## 1. Rules for every test map

1. **One variable per row.** A map is a grid of segments. Along a row only one parameter changes (e.g. gate offset); between rows, one other (e.g. entry speed). Everything else is fixed.
2. **Controlled entry.** Every segment has a spawn point with a set **speed and heading**. Keys `1`–`9` (and a panel list) respawn at a segment instantly. No more skiing 40 s to retest one gate.
3. **Hold the speed.** A segment's base slope is chosen so the intended line holds its target speed (±1 m/s) without pumps. The sim computes this headless from the current config, so the slope stays correct when we tune.
4. **Prediction first.** The map export includes the predicted outcome per segment, computed from the current config (not hardcoded). We write down what we expect before playing.
5. **Segment summary in the run log.** Entry and exit speed, time, and the segment's own metrics (below), plus a **predicted vs. observed** line.
6. **Feel check.** After a segment, score the relevant feel axes from `feel-language.md`. The numbers tell us *what* happened; the scores tell us whether it was *good*.
7. **Every map has a description:** the question it answers, what it tests, its layout, how to use it, what to look for, and which feel axes to score. It's shown on the map card and in an info panel.
8. **Map selection screen.** One screen lists the sandbox and every test map. The original sandbox (Test Mountain) stays as a `legacy` map until we decide to delete it. Picking a test map shows its segment grid, which is also the prediction table: each cell is colored by its predicted outcome, and once played it also shows the last observed result. Tapping a cell starts at that segment.

The predicted numbers below use the measured carve limit (lateral acceleration ≈ 20 m/s²) and the current config. They are starting estimates; the map export replaces them with values from the sim itself.

---

## 2. Map A: Slalom ladder

**Question:** At which radius and speed does a turn stop being carvable, and does that limit feel natural and readable?

**Mechanics tested:** carve limit, skid as a choice, turn timing, the carve-limit cue (phase 1d).

**Layout:** 12 segments of 5 gates each. Gate spacing along the slope fixed at **32 m**, gate width 4.5 m.
- **Columns (variable):** lateral offset ±3, ±5, ±7, ±9 m.
- **Rows (variable):** entry speed 14, 17, 20 m/s (50, 61, 72 km/h).

**What the line needs** (sine line through the gate centres):

| Offset | Required radius | Max angle to fall line |
|---|---|---|
| ±3 m | 34.6 m | 16° |
| ±5 m | 20.8 m | 26° |
| ±7 m | 14.8 m | 35° |
| ±9 m | 11.5 m | 42° |

**What the physics allows:** carve radius ≈ v²/20, so 9.8 m at 14 m/s, 14.4 m at 17 m/s, and 20 m at 20 m/s.

**Prediction** (C = clean carve possible, E = on the edge, S = forced skid):

| Speed \ Offset | ±3 | ±5 | ±7 | ±9 |
|---|---|---|---|---|
| 14 m/s | C | C | C | C |
| 17 m/s | C | C | E | S |
| 20 m/s | C | E | S | S |

We expect a diagonal boundary. If the boundary we observe is in a different place, either the carve limit isn't what we think, or the player isn't using the full turn.

**Measured per segment:** gates passed, time in carve / skid, minimum carve quality, max slip angle, speed lost, heading-vs-velocity lag at each gate, input timing (when the turn starts relative to the gate).

**Feel axes:** Turn authority, Grip, Readability (can I *feel* the edge before I cross it?), Agency.

**What would be a problem:**
- C cells that still skid in play → the player can't find the limit; feedback or input problem.
- S cells that feel unfair rather than "too fast for this line" → the cue comes too late.
- No skill difference between "C" and "E" cells → the carve limit is too forgiving to create depth.

### 2.1 Findings from the first export (2026-12-02, map hash c9fb6ba1)

Computed from the map's own predictions (`segments[].prediction`). "Margin" = required radius / (v²/carveGrip).

| Cell | Pitch | Grade | Margin | Scripted carver |
|---|---|---|---|---|
| v14-a3 / v17-a3 / v20-a3 | 4–8° | C | 3.5 / 2.4 / 1.7 | 5/5, no skid |
| v14-a5 / v17-a5 | 4.6–6.4° | C | 2.1 / 1.4 | 5/5, no skid |
| **v20-a5** | 8.7° | C | **1.04** | 5/5, no skid |
| v14-a7 | **37.7°** | C | 1.51 | **3/5, skid 5.7 s** |
| v14-a9 | 19.1° | C | 1.18 | 5/5, skid 3.3 s |
| v17-a7 | **39.4°** | C | 1.03 | **3/5, skid 6.5 s** |
| v17-a9 | 34.4° | E | 0.80 | 3/5, skid 4.9 s |
| v20-a7 / v20-a9 | **40° (cap)** | E / S | 0.74 / 0.58 | 3/5 and 4/5, skid 5.5–6.7 s |

1. **Calibration fails in the a7 and a9 cells.** The scripted carver skids there, loses speed, and the calibration steepens the slope to compensate, up to the 40° cap. Those slopes are not ski slopes: speed swings 2–29 m/s inside one segment, and gravity across the slope eats grip. These are exactly the cells that should show the carve limit, so the map doesn't answer its question yet.
2. **Grades don't follow their own definition.** C means "≥10% margin", but v20-a5 (4%) and v17-a7 (3%) are graded C. The grade seems to follow `cleanCarveSpeed`, which implies a lateral limit of 28–34 m/s² instead of `carveGrip` = 20. Two different carve models are mixed in one prediction. Ask the platform AI which one the grade uses.
3. **Usable cells are all comfortable.** Only v20-a5 is near the limit among the cells with sane slopes. With today's grip the "diagonal boundary" isn't testable.

Also: the grade used the **centre line**, but a player takes the **pole line** through the inner poles, which is much straighter (±5 m: 20.8 m centre vs. 37.7 m pole line). On the pole line every realistic-slope cell was far from the limit.

**Fix: phase 1e.1** (`prompts/phase-1e1-slalom-ladder-fix.md`): columns by pole-line radius 28 / 20 / 14 / 10 m (offsets ≈ ±6.0 / ±7.4 / ±9.7 / ±12.6 m at 32 m spacing), one slope per row calibrated on the easiest column and capped at 15°, one carve model (R_lim = max(v²/carveGrip, v/steerRate)), grade by pole-line margin (C ≥ 1.10, E 1.00–1.10, S < 1.00). Expected grid with the current config:

| Speed \ Pole-line R | 28 | 20 | 14 | 10 |
|---|---|---|---|---|
| 14 m/s | C | C | C | E |
| 17 m/s | C | C | S (edge) | S |
| 20 m/s | C | E (edge) | S | S |

Until 1e.1 is built, the §2 tables above describe the old layout.

### 2.2 What the 1e.1 ladder really asks of a player (2026-12-02)

The gates are pass-through gates (4.5 m wide). So the shortest legal path is a **zigzag of straight legs** from inner pole to inner pole, with one quick heading change at each gate. A smooth arc isn't needed:

| Column | Inner pole | Lateral move per gate | Leg angle to the fall line | Heading change at a gate |
|---|---|---|---|---|
| R 28 | ±3.7 m | 7.4 m over 32 m | 13° | 26° |
| R 20 | ±5.2 m | 10.4 m | 18° | 36° |
| R 14 | ±7.4 m | 14.8 m | 25° | 50° |
| R 10 | ±10.4 m | 20.8 m | 33° | 66° |

- On the R 28 and R 20 columns a turn is a small correction (the user's report: "the turns don't even need an arc"). The pole-line radius is the radius of a *smooth* line through the poles, but nobody has to ski that line.
- The ladder still answers its original question, **where the grip limit forces a skid** (the bottom-right S cells skid for the scripted carver). It doesn't answer the question tuning log #10 raised, **can a player ski a round, continuous turn**. Using v14-r28 for that test was a wrong choice.
- In real slalom and GS the skier goes **around** a turning pole, so each turn crosses the fall line. A map for turn shape needs gates that force that, e.g. turning poles (pass on the outside), or a minimum heading to reach before the next gate.

### 2.3 Follow-up maps D and E (phase 1i)
From 2.2 and the fun log (the 20 m/s row was the most fun; 14/17 had dead time between gates), phase 1i (`prompts/phase-1i-tempo-and-arc-test-maps.md`) adds two maps:
- **Map D, Tempo ladder:** rows 17/20/23 m/s × gate interval 2.0/1.6/1.3/1.0 s, fixed 25° legs (a 50° heading change per gate), 8 gates. Prediction: turn share f = (R_lim · 0.873 / v) / T, graded L < 0.5 · F 0.5–0.85 · E 0.85–1.0 · S > 1.0. It separates "speed is the fun" (fun follows the row) from "rhythm is the fun" (fun follows the column).
- **Map E, Arc track:** an S of four 100° arcs crossing the fall line, R 40/25/16 m × 17/20 m/s, with 3 m gates every 0.5 s on the arc line. Graded by R / R_lim (C/E/S), plus the press duty v/R ÷ `steerNow`. It tests whether a round, continuous turn is possible with −1/0/1 input.
- New measures for all test maps: `turnShare`, `deadTime`, `longestDead`, `gateIntervals`, `limitedBy`; arc error and radius spread on Map E; an in-game "Fun? 1–5" rating per segment.

---

## 3. Map B: Rollers

**Question:** When does a roller launch the skier, and can crouch/extend keep them low and turn the backside into speed?

**Mechanics tested:** takeoff threshold, absorb over a crest, terrain pump on the backside (phase 1d).

**Layout:** 9 segments of 5 rollers each, wavelength fixed at **22.5 m**, straight line, no gates.
- **Columns (variable):** roller height (peak to trough) 0.75, 1.5, 2.5 m.
- **Rows (variable):** entry speed 12, 16, 20 m/s.

**Takeoff speed at the crest** (crest radius = λ² / (2π²·H), takeoff when v² / R > g·cos(slope)):

| Height | Crest radius | Takeoff standing | Takeoff with absorb (×1.6) |
|---|---|---|---|
| 0.75 m | 34 m | 18.2 m/s | 23.0 m/s |
| 1.5 m | 17 m | 12.9 m/s | 16.3 m/s |
| 2.5 m | 10 m | 10.0 m/s | 12.6 m/s |

**Prediction** (G = stays on the ground, A = airborne, G* = stays on the ground only with absorb, E = on the edge):

| Speed \ Height | 0.75 m | 1.5 m | 2.5 m |
|---|---|---|---|
| 12 m/s | G | G (E) | A, G* (E) |
| 16 m/s | G | A, G* (E) | A |
| 20 m/s | A, G* | A | A |

Note: the sandbox rollers are 1.5 m, and we ride them at 16–18 m/s. That cell is right on the edge, even with absorb. So absorb ×1.6 may not be enough there. This map will show it.

**Measured per segment:** number of takeoffs, airtime fraction, max landing impact, speed gained or lost across the segment, every `extend` with its result (pop / terrain pump / none) and timing quality, `absorbCrest` events.

**Comparison runs per segment:** (1) no crouch, (2) crouch held the whole time, (3) well-timed crouch/extend. We expect speed (3) > (1) > (2), and airtime (2) and (3) < (1).

**Feel axes:** Agency (am I working the terrain or being thrown?), Skill payoff, Weight, Air.

---

## 4. Map C: Jumps and landings

**Question:** Is a landing's outcome predictable from where you land and how you prepared, and does pop timing feel like a skill?

**Mechanics tested:** pop timing at the lip, landing impact, absorb, crash threshold, land-and-pump.

**Layout:** the same kicker (2.6 m high, as in the sandbox) repeated with different landings, each at entry speeds 12, 16, 20 m/s:
- **C1 Sweet spot:** a knuckle, then a long 25° landing slope. Expected: low impact over a wide range of speeds. Landing on the knuckle (too short) or past the slope (too long) should be clearly worse.
- **C2 Flat:** a flat landing at the same height as the kicker's base. Expected: impact ≈ vertical speed at touchdown. For a straight drop of 2.6 m: 7.1 without pop, 8.3 with a full pop, against a crash threshold of 8.5 (12.3 with absorb). So **a full pop onto flat is at the edge of a crash without absorb**, and safe with it.
- **C3 Pop timing:** the same as C1, with distance markers. Every attempt logs the pop timing relative to the lip (ms early/late) and the resulting height and distance. Expected: a clear peak at the lip, falling off over the window.
- **C4 Land and pump:** C1 followed by a backside. Expected: landing crouched and extending as the slope drops away gives more exit speed than landing standing.

**Measured per attempt:** takeoff speed, pop timing, max height, distance, landing slope, impact, absorb active or not, crash or not, exit speed.

**Feel axes:** Air, Landing, Readability (did I know why that landing was hard?), Skill payoff.

---

## 5. Order and use

1. **Maps A (Slalom ladder) and B (Rollers) first**, together with the shared infrastructure and the selection screen (prompt: `prompts/phase-1e-test-maps.md`). A measures the carve limit that every other design rule depends on. B measures takeoffs now and tests phase 1d's crouch/extend once it's in.
2. **Map C (Jumps)** after that.

Each map also becomes an automated regression: scripted inputs per segment, run headless, compared to the prediction. If a physics change moves the slalom boundary or the takeoff speed, the check shows it.

### Expected vs. observed template

```
Map / segment: A / 17 m/s, ±7
Predicted: E (required 14.8 m, carve 14.4 m)
Observed: gates 5/5, skid 0.6 s, min carve 0.7, speed lost 1.2 m/s
Feel: Turn authority 0, Grip −1, Readability −2 ("didn't feel the limit coming")
Gap type: feedback
```
