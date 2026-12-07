# Scenario Catalog

Scenario tests in the phase 1o format (`swish-run.scenario/v1`, see `prompts/phase-1o-scenario-tests-watch-mode.md` §1): one ride with fixed inputs, notes and expectations. The agent computes the inputs for each player level, runs every scenario in the simulation, and brings the user **only the failures**, as Watch links once 1o is live.

- **Run them with `swish.scenario.run(catalog)`** (1o is live since 2026-12-05); failures → `swish.scenario.watchLink(...)`. Probes that must ride past their last input set `until` (seconds). Player code: `players/one-press.js` (perfect), `players/level-ride.js` (skilled / average / weak).
- `players/expect.js` is retired: it was the stand-in before 1o, and it got three things wrong (see "Run 2" below).
- Expectations are **provisional** (agent's proposal) until the user confirms them. A failure is either a physics finding or a player-model limit; the report says which.
- Inputs depend on the build: when `simCode` changes, recompute the level inputs (the scenario keeps the build it was made on in its file's `context`).

## Catalog 01: turning (`catalog-01-turns.json`, 2026-12-05)
Build phase-1l label, simCode `b74da84c` (final 1m), fingerprint `6d935606`, Base, map default environment, Built-in defaults + overlay. The fast-turn scenarios use the current candidate overlay `{"steerCarveCap": 1.05, "steerRamp": 0.15}` (the config the user rode in #49).

### Families
| Family | Scenarios | Inputs | Expectations (provisional) | Goal |
|---|---|---|---|---|
| `g1b-overhold-<v>-<dir>` | Slalom ladder v14 / v17 / v20 spawns (r28 cells), hold one key 3 s from 0.25 s, both directions (6) | fixed | a `skidStart` inside the hold, **at 90–120° of turn** | G1b |
| `g1-arc-<v>-<T>` | Same spawns, hold right T = 0.4 / 0.8 / 1.2 s (1.0 s at 14 m/s) (9) | fixed | no skid and min carve ≥ 0.85 during the hold; turn < 90° (if not, the case is out of scope, not a fail) | G1 |
| `g5-tap-<v>` | Same spawns, tap right 0.1 s (3) | fixed | 1–12° of turn, no skid | G5 |
| `fast-<cell>-<level>-s<seed>` | Ladder v17-r14, v17-r10, v20-r20, v20-r14; perfect ×1 + skilled / average / weak × 5 seeds (64) | computed per level | see below | G2, G3, skill shows |

### Player levels (fast turns)
| Level | How the inputs are made | Expectations |
|---|---|---|
| Perfect | `onePress` beam search (beam 4): one held press per gate, max speed | all gates, no skid, speed out ≥ entry − 3 m/s |
| Skilled | `levelRide`: spread ±0.04 s, no delay, holds by eye, aims ≥ 1 m from the pole | all gates, no skid, time ≤ perfect + 0.3 s |
| Average | spread ±0.08 s, 0.08 s late, holds 0.1 s too long, aims 1.35 m from the pole | finishes, misses ≤ 1 gate, skid ≤ 0.3 s, time ≤ perfect + 1 s |
| Weak | spread ±0.15 s, 0.18 s late, holds 0.25 s too long, aims near the centre | finishes (no stop or crash), ≥ 3 gates, never below 8 m/s, no skid longer than 1 s |

Files: `build-catalog-01.js` builds the 82 scenarios (`CAT01.build({regenerate: true})` remakes every level ride, ~20 min; without it you get the probes, the perfect plans and the stored anomaly rides).

### Results, run 1 (2026-12-05, `b74da84c`, `6d935606`)

**Probes (18 fixed rides) under three configs:**
| Config | G1 hold = arc (turn < 90°) | G1b over-long hold breaks | G5 taps |
|---|---|---|---|
| Built-in defaults (cap 0, ramp 0.1) | 1/9 | 0/6: skids far too early, at 38–63° | 3/3 (8.2°) |
| **Candidate cap 1.05 + ramp 0.15** | **9/9** | **0/6: never skids in a 3 s hold** | 3/3 (5.0–5.5°) |
| cap 1.1 + ramp 0.15 | 9/9 | 0/6: skids at 138–183° | 3/3 |
| cap 1.15 + ramp 0.15 | 6/7 | 0/6: skids at 112–141° | 3/3 |
| **cap 1.2 + ramp 0.15** | **6/7** | **6/6: skids at 96–117°** | 3/3 |
| cap 1.25 + ramp 0.15 | 4/7 | 3/6: skids at 84–100° (some too early) | 3/3 |

With a carve cap, the cap sets both where the over-long hold breaks and how clean a long hold stays: they move together. **cap 1.2 is the only value that passes G1b**, and its one G1 failure is a 1.2 s hold at 20 m/s (84° of turn) whose carve sags to 0.63 without a skid: the edge starts to let go just before 90°. The break comes ~10° later turning left than right from the same spawn (the spawn heading isn't straight down the hill).

**Fast turns by player level, candidate config (64 rides):**
| Cell | Perfect | Skilled | Average | Weak |
|---|---|---|---|---|
| v17-r14 | 5/5 gates, 12.61 s | 4/5 pass (gates 5,5,5,5,5) | 2/5 (gates 2,2,4,4,1) | 0/5 (gates 1,2,2,1,0) |
| v17-r10 | **4/5 gates** (no one-press plan reaches gate 5) | 1/5 (1,5,3,1,1) | 0/5 (3,1,1,2,1) | 0/5 (all 0) |
| v20-r20 | 5/5, 9.49 s | 4/5 (all 5 gates) | 1/5 (5,1,4,3,4) | 1/5 (2,4,1,1,1) |
| v20-r14 | 5/5, 10.47 s | 1/5 (4,3,4,5,4) | 0/5 (1,1,1,1,2) | 1/5 (3,2,2,1,0) |
| **Total** | 3/4 | **10/20** | **3/20** | **2/20** |

What it shows:
1. **Mistakes cost gates, not speed.** In 59 human-level rides there is **one** skid. The average and weak players stay on the edge at full speed and miss gates by 0.6–1.6 m (e.g. `fast-v20-r20-average-s2`: gates missed by 0.6 / 1.05 / 1.61 / 1.05 m at 19 m/s, carve 1.0 throughout). With the cap, a turn can't be tightened past the carve limit, so a press 0.08 s late plus 0.1 s too long can't be rescued with one tap and one hold. The "recoverable mistake" goal (a mistake costs speed, the player works it back) fails in the other direction: no speed lost, gate lost.
2. **Once the line is lost, it stays lost** for the lower levels: many average and weak rides pass 1 gate and then miss the rest.
3. **Tight cells are expert cells.** v17-r10 has no one-press-per-gate solution; v20-r14 is passed cleanly by 1 of 5 skilled rides.
4. The only stop: `fast-v20-r14-weak-s2` (misses gate 4 by 2.1 m, loses the line, crosses the hill at 61°, hits the side fence at x = −41 and stops 1.7 m before the end; only a 0.16 s skid. Run 1 said "skids 7.7 s": an `expect.js` error, corrected in run 2).
5. The "perfect" planner isn't perfect: skilled `v17-r14-s5` (12.09 s) beat it (12.61 s), because the planner's hold grid tops out at 1.3 s. The time expectations of skilled and average are relative to it.

**Player-model limit (say it with every result):** the levels make at most one correction tap and one hold per gate, with taps only at fixed moments. A human corrects any time and more than once. So "can't be rescued" means "can't be rescued by this player". Whether a human can is exactly what the Watch links should ask the user, and what the stepper (1p) will answer.

**cap 1.2 + ramp 0.15, same players (v17-r14, v20-r20, inputs recomputed for this config, time not scored):**
| Cell | Perfect | Skilled | Average | Weak |
|---|---|---|---|---|
| v17-r14 | 5/5 gates (1.0 s holds) | 0/5 (gates 4,3,1,1,3) | 0/5 (1,1,2,2,1) | 0/5, **4 of 5 stop** |
| v20-r20 | not run | 5/5 (all gates, but 9.75–11.84 s vs. ~9.6 s) | 0/5 (3,3,3,2,3) | 0/5, **4 of 5 stop** |
| Candidate cap 1.05, same cells | 2/2 | 8/10 | 3/10 | 1/10, 0 stops |

**Conclusion of run 1:** cap 1.2 fixes G1b but costs forgiveness: the window between "enough turn" and "skid" gets narrow, so imperfect presses skid or stall, and weak players stop dead. So G1b shouldn't be solved with the cap. It needs its own mechanism (the over-turn within one hold breaks the edge past ~100°), keeping the cap near 1.05. Separately, the candidate's way of punishing mistakes (a missed gate at full speed, no skid) needs the user's judgment: open the anomaly rides in Watch mode once 1o is live.

### Anomalies to show the user (Watch links after 1o)
| Scenario | Why |
|---|---|
| `g1b-overhold-20-right` (candidate) | 3 s hold, turns ~200° and never skids. The user already called this "weird" (#49) |
| `fast-v20-r20-average-s2` | Clean and fast, but misses 4 gates by 0.6–1.6 m: could a human rescue it? |
| `fast-v20-r14-weak-s2` | The only stop in the candidate runs: crosses the hill into the side fence |
| `fast-v17-r14-skilled-s3` | All gates, but 1.1 s slower than the other skilled rides: where the time went |

Links: `watch-links-01.md`.

### Run 2: the same catalog through 1o (2026-12-05, phase-1o build, `b74da84c`, `6d935606`)
25 scenarios (18 probes with `until: 4` on the G1b ones, 4 perfect rides, 3 anomaly rides) in **0.7 s**. Same verdicts as run 1 for every probe (G1 9/9, G5 3/3, G1b 0/6 with the candidate). Where the two evaluators differ, 1o is right:
| Scenario | `expect.js` | 1o | Why |
|---|---|---|---|
| `fast-v20-r14-weak-s2` | in progress, skid 11.6 s | stopped, skid 0.16 s | `expect.js` counted skidStart → next carveStart, and none came after the stop; the stop is the side fence |
| `fast-v17-r10-perfect` | finished, speed out 9.1 | stopped at 16.9 s | the rider crosses the section end off the line; 1o doesn't count that as a finish |
| `fast-v17-r14-skilled-s3` | no time | 13.73 s | `expect.js` stopped at 1500 ticks |

`fast-v20-r14-perfect` fails "speed out ≥ 17" in both (16.6 m/s): the expectation is too strict for a tight cell, not a finding.

### After phase 1p (2026-12-05, `bb3632b3`)
`CANDIDATE` now includes `overturnAngle` 100 + `overturnFade` 15. G1b is measured by the angle from the fall line (`fallAngleAt` at the first `skidStart`, 100–120°), and the G1 "in scope" rule by `maxFallAngle` ≤ 95 (the spawns face ~30° across the fall line). G1b 6/6 at 109–111°. The 60 level rides give identical hashes with and without the rule (tuning log #61). Cues (hiss lead) don't show in `simulate` logs; check them with `swish.replay`.
