# Generated maps: what we tried, what we learned, links to ride

A memory of every course we built from URL parameters (**Custom maps › Slalom** and **Custom maps › Terrain**), with what we learned and a link to ride it again. The fixed maps have their own catalog in `map-building.md` and their exports in `maps/`.

**Add a row whenever a generated course is ridden by the user or used for a conclusion.** Every row needs:
- the link;
- the map hash and the build it was measured on;
- who rode it: the user, a bot or a sweep;
- the result, with its source (tuning log row, fun log entry, lesson).

## How to use the links
- Base: `https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/`. Add `&dev` after the query to get the dev tools (Tune, `swish`).
- **A link rides with My tuning.** To ride the Built-in defaults without resetting, add this trial fragment to the end of the link (tuning log #95):
  `#tuning=%7B%22steerCarveCap%22%3A1.05%2C%22skidGrip%22%3A20%7D`
  Or press Defaults / Reset all first.
- **Links stay valid when a build changes the generator; hashes may not.** A new `genVersion` can move a hash. The hashes below were read on build `phase-2i` (2026-12-13) with `swish.v2.describe`.
- Make a link from a spec with `swish.v2.link(spec)`. Read one with `swish.v2.describe('?gen=…')`.
- Get the numbers for any terrain course with `swish.v2.report(spec, {speeds})`. Reset My tuning first: `report` has no overlay.

---

## Slalom (Custom maps › Slalom)

### The two numbers
- **`t`** is the time between gates, the tempo.
- **`m`** is the line margin: the line radius the gates ask for ÷ the tightest clean carve radius at `v`. Below 1, a clean carve can't make the line in theory.
- The side offset depends only on m·t². So a short `t` pulls the line close to the fall line.

Source: `handoff/7-difficulty-limits.md`.

### Levels and ladders
| Course | Link | Hash | Ridden by | Result |
|---|---|---|---|---|
| **Easy** (v 17, t 2.0, m 1.6) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=17&t=2&m=1.6&w=4.5&n=10&slope=auto) | `2ce51b94` | user (2026-12-11) | Ridden before Very hard; no notes |
| **Medium** (v 17, t 1.6, m 1.25) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=17&t=1.6&m=1.25&w=4.5&n=10&slope=auto) | `b1ca0efe` | user | Ridden; no notes |
| **Hard** (v 17, t 1.3, m 1.05) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=17&t=1.3&m=1.05&w=4.5&n=10&slope=auto) | `f8c507a5` | user | Ridden; no notes |
| **Load ladder** (m 2.0 → 0.91 at t 1.6, v 17) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&ladder=load) | `d2d1ed9b` | bots (#91, #92) | The scripted carver passes every stage. The ladder stops at m 0.91, above every limit |
| **Tempo ladder** (t 2.0 → 1.0 at m 1.43, v 17) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&ladder=tempo) | `74e7b583` | bots | The human-like bot (L3) starts failing at t ≈ 1.0 |
| **Speed ladder** (v 14 → 23 at t 1.6, m 1.43) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&ladder=speed) | `4587cc97` | bots (#93) | Reaches its speeds since phase 2d |

### Where it starts to feel hard (the tempo track)
| Course | Link | Hash | Ridden by | Result |
|---|---|---|---|---|
| **Very hard** (v 17, t 0.9, m 1.25) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=17&t=0.9&m=1.25&w=4.5&n=10&slope=auto) | `600f4e6e` | user (#98) | **10/10, 12.45 s.** "Started to feel a little hard." The user starts every turn 0.21–0.37 s before the gate; L3 at 0.15 s passes only 3/8 |
| **Tempo 1** (v 17, t 0.8, m 1.25) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=17&t=0.8&m=1.25&w=4.5&n=10&slope=auto) | `278d4693` | user (fun #21) | Fun |
| **Tempo 2** (v 20, t 0.8, m 1.0) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=20&t=0.8&m=1&w=4.5&n=10&slope=auto) | `fee61448` | user (fun #21) | Fun |
| **Tempo 3** (v 20, t 0.7, m 0.9) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=20&t=0.7&m=0.9&w=4.5&n=10&slope=auto) | `4e8bd533` | user (fun #21) | Fun. "Like the slalom poles racers hit as they pass" |
| **Tempo 2 on poles** (v 20, t 0.8, m 1.0, single poles) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=20&t=0.8&m=1&w=4.5&n=10&style=poles&slope=auto) | `f82d57ec` (was `fee61448` on phase 2e) | user (#99, fun #22) | **10/10, 11.19 s**, faster than the scripted carver. 2 pole hits. "Really not easy", and **fun**. The user's limit on an even rhythm: a "hard" candidate |

### Rhythm and figures
| Course | Link | Hash | Ridden by | Result |
|---|---|---|---|---|
| **Jitter that keeps m** (v 20, t 0.8, m 1.0, jt 0.3, seed 1, poles) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=20&t=0.8&m=1&w=4.5&n=10&jt=0.3&ja=0&seed=1&style=poles&slope=auto) | `db714fc2` | user (fun #23) | "Pretty fun." Before phase 2e, jitter of 0.15–0.25 couldn't be felt |
| **Figure course from stages** (v 17: 4 × t 1.0 / 3 × t 0.6 flush / 2 × t 1.5 m 0.9 delay / 4 × t 0.8 / 3 × t 0.6 / 2 × t 1.4 m 0.9) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&w=4.5&slope=auto&stages=4-1-1.25-17_3-0.6-1.25-17_2-1.5-0.9-17_4-0.8-1.25-17_3-0.6-1.25-17_2-1.4-0.9-17) | `62440f78` | user (fun #23) | "Pretty fun." **Rebuilt:** the original hash was `8597d142`, and `m` 1.25 on the plain stages is an assumption |
| **Figures as tokens** (v 20, t 0.8, m 1: flush 4, delay, hairpin) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&w=4.5&slope=auto&stages=5-0.8-1-20_F4_4-0.8-1-20_D_4-0.8-1-20_H_3-0.8-1-20) | `870df69d` | the phase-2f checks | Not ridden by the user yet |
| **Bend 15°** (v 20, t 0.8, m 1, 20 poles) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=20&t=0.8&m=1&w=4.5&n=20&style=poles&bend=15&bendLen=10&bendPhase=0&slope=auto) | `160ba01c` | none | Not ridden yet |

### Map 1 prototype: hard slalom (Job B, 2026-12-14, phase-2k)
Rules: lessons 49–50 (never below 19.5 m/s, gates in seconds), fun #22–23 (real slalom tempo, uneven rhythm and figures so no pattern can be learned).

| Course | Link | Hash | Ridden by | Result |
|---|---|---|---|---|
| **Map 1 v1** (v 22 everywhere, 55 poles: 8 × t 1.0 m 1.1 / F4 / 7 × t 0.85 / H / 3 × t 1.5 / F3 / 7 × t 0.9 m 0.95 / F4 / 8 × t 0.8 / H / 3 × t 1.4 m 0.9 / F4; jt 0.1–0.25, ja 0; slope auto 10.3–13.2°) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&w=4.5&style=poles&slope=auto&stages=8-1-1.1-22-0.15-0-3_F4_7-0.85-1-22-0.2-0-7_H_3-1.5-1-22-0.1-0-2_F3_7-0.9-0.95-22-0.25-0-11_F4_8-0.8-1-22-0.2-0-5_H_3-1.4-0.9-22-0.1-0-4_F4) · [ride on 2j defaults](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&w=4.5&style=poles&slope=auto&stages=8-1-1.1-22-0.15-0-3_F4_7-0.85-1-22-0.2-0-7_H_3-1.5-1-22-0.1-0-2_F3_7-0.9-0.95-22-0.25-0-11_F4_8-0.8-1-22-0.2-0-5_H_3-1.4-0.9-22-0.1-0-4_F4#tuning=%7B%22steerRamp%22%3A0.5%2C%22steerCarveCap%22%3A1.25%2C%22skidGrip%22%3A17%7D) | `1d518e04` | scripted carver, L3 (2026-12-14) | **Scripted carver 55/55, 54.64 s, min speed 19.98 m/s (spawn 22), 0 skid**, used margin 0.95, longest stretch without a turn 2.03 s. Tightest pair m 0.84 (gates 27–28), shortest interval 0.6 s. **L3** (base, 2j defaults): 23/55 at reaction 0.15, 20/55 at 0.10. Control: L3 passes only 5/10 on Tempo 2 on poles, which the user rode 10/10, so since 2j L3 is no yardstick for tempo (on the pre-2j physics, L3 at 0.10 passes 51/55). User's ride: pending |

**Learned while building map 1:**
- **The `D` (delay) figure always makes a pair at m ≈ 0.5 at its exit**: a 6 m offset, then about 0.5 m in about 1.2 s. In the v 20→21→22 version a speed zone hid it. At a constant `v` it is the tightest pair whatever the seed or the next stage's `t`. To break the rhythm, use a short slow plain stage (`3-1.4-0.9`) after a figure instead.
- **Every change of `v` adds a gate-free speed zone** of about 70 m (3.4 s at 21 m/s), which is dead time (lesson 50). Keep one `v` for a slalom section.
- **`slope=auto` hardly follows `v`** on poles at m ≈ 1: v 21 gives 9.4–12.3°, v 22 10.3–13.2°, v 24 11.9–14.6°. A fixed `slope=13` would make the rider speed up past the design `v`.

### Physics at the limit and late entries
| Course | Link | Hash | Ridden by | Result |
|---|---|---|---|---|
| **Past the carve limit, A** (v 17, t 1.6, m 0.6; defaults) | [ride A](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=17&t=1.6&m=0.6&w=4.5&n=8&slope=auto#tuning=%7B%22steerCarveCap%22%3A1.05%2C%22skidGrip%22%3A20%7D) | `83b3ca97` | user (fun #20), bots (#94) | **A is more fun:** smoother, fewer brakes. The scripted carver keeps 1/8 gates |
| **Same course, B** (`steerCarveCap` 1.3, `skidGrip` 14) | [ride B](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=17&t=1.6&m=0.6&w=4.5&n=8&slope=auto#tuning=%7B%22steerCarveCap%22%3A1.3%2C%22skidGrip%22%3A14%7D) | `83b3ca97` | user, bots | B keeps 7/8, but every mistake brakes hard (min speed 10.5 m/s) |
| **Late-entry probe** (v 17, t 1.2, m 1.25) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=slalom&v=17&t=1.2&m=1.25&w=4.5&n=8&slope=auto) | `c5baad07` | bots (#96, #97) | A 0.2 s late turn costs about 3–5 s in every physics, about the size of a miss. That led to the miss penalty (phase 2f) |

### What we concluded on slalom
1. **On today's physics, tempo against reaction time sets the difficulty, not the carve limit.** Above m ≈ 1, the margin hardly matters for any bot (#92).
2. **A human anticipates.** On an even rhythm the user starts turning before the gate, so the reactive bot (L3) overstates tempo difficulty. **The user's "hard" on an even rhythm is about v 20, t 0.8, m 1.0** (#98, #99).
3. **A short `t` alone gets easier, not harder:** the offset shrinks with t². Fast tempo near the fall line is fun (fun #21, #22).
4. **The physics limit for a perfect rider is near m 0.7.** It is a cliff at m 0.6 in A. B turns the cliff into a slope but brakes hard, and the user prefers A (fun #20, #94).
5. **Small tempo jitter can't be felt.** Offset jitter (`ja`) is strong and can drop a pair below the limit. Real rhythm comes from figures. **Mix everything so no pattern can be learned** (fun #23).

---

## Terrain (Custom maps › Terrain)

### Templates
| Course | Link | Hash | Ridden by | Result |
|---|---|---|---|---|
| **Full 3 rolls** (compression → A pump → B absorb + gate 20 m / 7.5 m → C pump) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=21.8&base=10&w=40&f=slope:5,115_gap:1.5_roll:1.5,45,job=pump_gap:1.2_roll:2.5,35,job=absorb_gate:0.92,7.5_gap:1.8_roll:1.8,50,job=pump) | `73428a39` | report (phase 2i) | Winners match the jobs: A pump by 0.25 s, B hold ≈ absorb, C pump by 0.14 s. Flying B misses the gate (+3 s) |
| **Rollers row** (6 × 0.75 m / 22.5 m, Skill Run's rollers) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=20&base=5&w=40&f=roll:0.75,22.5,job=pump_roll:0.75,22.5,job=pump_roll:0.75,22.5,job=pump_roll:0.75,22.5,job=pump_roll:0.75,22.5,job=pump_roll:0.75,22.5,job=pump) | `7c9d653d` | report, still | Pump wins every roller, but **they can't be seen from the race camera** |
| **Breakover pair** (rolling r 80 → sharp r 30, at 22 m/s) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=22&base=10&w=40&f=gap:2_slope:16,80_gap:3_slope:10,60_gap:2_slope:16,30_gap:3) | `909d853e` | report | **The sharp one throws** a standing rider from 16.8 m/s; **the rolling one only from 27.5**. The compression r 60 peaks at 1.82 g |

### Single rolls (sweep, lesson 43)
| Course | Link | Hash | Ridden by | Result |
|---|---|---|---|---|
| **Big pump roll** 2.5 m / 60 m | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=20&base=5&w=40&f=gap:1_roll:2.5,60,job=pump_gap:2) | `08d8d9a9` | sweep | **A safe pump roll at 16–24 m/s that can be seen:** gains about 0.3–0.5 s, never flies, peak load ≤ 1.6 g. **A candidate to replace small rollers** |
| **Full 3's roll A** 1.5 m / 45 m | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=20&base=5&w=40&f=gap:1_roll:1.5,45,job=pump_gap:2) | `5cd0c4bf` | sweep | Same gain as the big roll, but hard to see |
| **Short, tall roll** 2.5 m / 25 m | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=20&base=5&w=40&f=gap:1_roll:2.5,25,job=absorb_gap:2) | `fc4a0915` | sweep | An absorb roll by shape: pump and pop fly, and a held crouch ties or wins |
| **Low, long roll** 0.75 m / 35 m | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=20&base=5&w=40&f=gap:1_roll:0.75,35_gap:2) | `83a82271` | sweep | **No real top** (1.3 > 1.1), so no pump window: every style rides the same. Decoration only |

### Rolls in a row and breakovers (sweep, lesson 45)
| Course | Link | Hash | Ridden by | Result |
|---|---|---|---|---|
| **Two big pump rolls back to back** 2 × 2.5 m / 60 m | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=20&base=5&w=40&f=gap:1_roll:2.5,60,job=pump_roll:2.5,60,job=pump_gap:2) | `d709caea` | sweep | Pump uses both windows and never flies. About 0.5 s gain per roll. Spacing hardly matters |
| **Sharp breakover** 5° → 20°, r 30 | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=20&base=5&w=40&f=gap:1.5_slope:20,30_gap:3) | `55336b52` | sweep | Only a standing rider hops (0.35–0.38 s at 22–26 m/s), and it costs almost nothing. Crouched never flies |
| **Rolling breakover** 5° → 20°, r 80 | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=20&base=5&w=40&f=gap:1.5_slope:20,80_gap:3) | `117f226b` | sweep | Calm at every speed: nobody leaves the snow |

### Gates after an absorb roll (sweep, lesson 44)
| Course | Link | Hash | Ridden by | Result |
|---|---|---|---|---|
| **Gate 16 m / 9 m** after 2.5 m / 35 m | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=20&base=5&w=40&f=gap:1_roll:2.5,35,job=absorb_gate:0.8,9_gap:2) | `124bd2fa` | sweep | **Flights miss at 18–24 m/s** (by 2.0–3.7 m), and a held crouch passes by about 2.5 m. Not checked with the scripted rider or the user yet |
| **Gate 20 m / 7.5 m** (Full 3 today) | [ride](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?gen=terrain&v=20&base=5&w=40&f=gap:1_roll:2.5,35,job=absorb_gate:1,7.5_gap:2) | `f6542862` | sweep | Flights miss only from 20 m/s. **At 18 m/s pump makes it and wins** |

### What we concluded on terrain (lessons 41–44 in `map-building.md`)
1. **Size alone doesn't decide what a roll asks for.** The crest radius and the speed do.
2. **A pump roll needs two things:**
   - a real top: tan(base) · l / (π · h) ≤ about 1.1;
   - a standing takeoff above the crest speed.
3. **The pump gain doesn't grow with size**, so use big, long rolls that can be seen.
4. **Air over a roll is a cost.** Pop never won on a lone roll.
5. **Rolls in a row add up**, whatever the spacing. **A breakover is a sensation, not a time choice** (lesson 45).
6. **A flight's cost must come from the line:**
   - a gate close after the crest and well to the side, about 16 m / 9 m;
   - a flat landing doesn't work in our physics (lesson 42).
