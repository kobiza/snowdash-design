# Swish Run — Phase 2f: Slalom Building Blocks: Bends, Figures, and the Miss Penalty on Generated Courses

This prompt is self-contained. Build on the published `phase-2e` build (Maps V2 Slalom generator: `v`, `t`, `m`, `w`, `n`, `slope`, `jt` / `ja` / `seed`, `stages`, `style` auto / gates / poles, acceleration zones, the Load / Tempo / Speed ladders, single poles with pole hits, the pass readout). Build label: **`phase-2f`**.

**Three jobs in the Slalom generator:** (1) **bends**: the course winds like a valley; (2) **figures**: flush, hairpin and delay as stage kinds that join their neighbours without a gap; (3) **the miss penalty** on generated courses. No physics change. Every fixed map, and every generated course that uses none of the new keys, keeps its map hash and its ride hashes.

## Why
- The player rode fast slaloms on poles at the limit of their ability (v 20, t 0.8, m 1.0: 10/10, faster than the scripted carver) and called it fun. They also liked uneven rhythm and a course built from figures, and asked for "combinations of everything, so the racer doesn't feel patterns". A later prompt will add a **composer** that builds a course from a seeded mix of blocks inside a difficulty budget. This prompt builds the blocks it will need, and each block can be ridden and tested on its own first.
- Real courses don't run down a straight fall line: the mountain bends. A turn toward the inside of a bend is tighter than the same turn on a straight slope; a turn toward the outside is looser. Reading the bend ahead is a skill.
- Today a missed gate on a generated course costs nothing, so a hard course isn't hard: a rider who skips a mark loses no time. The game rule (already built for the Full runs maps): **a missed gate = +3 s**, and the penalty is always bigger than the time a skip saves.

## Part 1: bends
| Key | Meaning | Default | Range |
|---|---|---|---|
| `bend` | how far the course turns, either way from straight down (°) | 0 | 0–30 |
| `bendLen` | length of one full left-right bend, in marks (gates or poles) | 10 | 6–24 |
| `bendPhase` | where in the bend the first mark sits (0–1 of a bend; 0.25 = the course turned fully right) | 0 | 0–1 |

- **The course centreline** starts straight down at the spawn, through the run-in. From the first mark, its direction swings as `bend · sin(2π · s / (bendLen · spacing) + 2π · bendPhase)`, where `s` is the distance along the centreline from the first mark. After the last mark it eases back to straight down over at least 2 spacings before the finish.
- **The terrain follows the centreline (a winding valley):** the height drops with the distance along the centreline at the stage's pitch, and the snow is level across it (no side tilt). Build the height from the nearest point on the centreline. The course corridor (at least `a + 15 m` each side, as today) must never fold: refuse specs where the centreline's tightest radius is under 3× the corridor half-width, with an error that names `bend` and `bendLen` and gives the smallest `bendLen` that works.
- **Marks** sit across the centreline (along its normal), at today's distance along it and today's offset from it. The pass line of a mark is along the centreline's normal at that point. Poles, gates, `w`, colours and `style` work as today.
- **The line margin is kept per turn.** The rider's line is the planned line in world coordinates: the slalom swing around the curved centreline. Compute each turn's `R_line` from that world line, not from the straight-course formula. Then scale each turn's offset so its local `m` equals the spec's `m` (inside turns get a smaller offset, outside turns a larger one), with the same 0.75 m amplitude floor as today, and with floored turns named as today. Derived values add `bend`, the centreline's tightest radius, and for each turn whether it turns toward the inside or the outside of the bend.
- **Slope `auto`** calibrates along the centreline with the scripted carver, as today.
- **Bots:** the scripted carver follows the planned world line. L2 / L3 run on bend courses unchanged (they aim at marks).
- **Canonical spec:** leave `bend`, `bendLen` and `bendPhase` out when `bend` is 0. With `bend` 0 the course is exactly today's: **same canonical spec, map hash and ride hashes as on phase-2e.**
- In the URL, `swish.v2.describe/load/link`, run specs, and the **Custom** fields: Bend (°), Bend length (marks), Bend phase.

## Part 2: figures
A stage can be a **figure**. A figure takes its tempo from the stage before it (`T` = that stage's `t`, its `v`, `m`, `style`), and joins both neighbours **without the empty interval** that today's stage joins add: the interval into the figure's first mark is the figure's own interval; the interval out of its last mark is the next stage's interval. The pitch still changes smoothly over ≥ 15 m (as today), and the left / right alternation carries on.

| Figure | Marks | Interval between its marks | Offset | Notes |
|---|---|---|---|---|
| `flush` | 3 or 4 (`F3`, `F4`; default 4) | max(0.6, 0.65 · T) s | from `m`, floor as today | A fast run of short turns close to the fall line |
| `hairpin` | 2 (`H`) | max(0.6, 0.6 · T) s | from `m`, floor as today | Two quick turns |
| `delay` | 1 (`D`) | 1.8 · T s, at most 3 s | from `m` at that interval (a large, wide turn) | A long, wide turn that breaks the rhythm |

- **Style:** a figure uses the style of the stage before it (a delay inside a pole course stays a pole, even though its interval is above 1.0 s).
- **Compact `stages` syntax:** a figure is its own token between `_`: `F3`, `F4`, `H`, `D`. Example: `stages=5-0.8-1-20_F4_4-0.8-1-20_D_4-0.8-1-20_H_3-0.8-1-20`. In the JSON spec: `{kind: "flush", n: 4}`, `{kind: "hairpin"}`, `{kind: "delay"}`. A figure can't be the first stage (error naming `stages`).
- **Stage joins between two plain stages don't change** (they keep today's empty interval), so every existing staged course keeps its hash.
- Derived values: one line per figure ("F4 at marks 6–9: t 0.6 s, m …"). The tightest and shortest pair lines include figure marks. Ladder tables show figures as rows.

## Part 3: the miss penalty on generated courses
- On every Maps V2 generated course (levels, ladders, custom), each missed mark (gate or pole) adds **`missPenalty`** seconds to the run's official time. `missPenalty` is a new **rule** key (Rules layer), default **3.0 s**, range 0–10. Fixed test maps don't change (no penalty, no message, same logs). The Full runs maps keep their own 3.0 s penalty (leave that code as is, or have it read `missPenalty`; either way they keep 3.0 s and their behaviour).
- At the miss, a short message in the existing cue style: **"Missed pole +3 s"** or **"Missed gate +3 s"** (use the key's value).
- Run log: in `measure` and in each `stages[]` entry, keep `time` as the raw clock and add `penalty` (s), `missedGates` (count) and `officialTime` (= time + penalty), exactly as on the Full runs maps. The result card shows the official time, with "(+N s, K missed)" when K > 0.
- The penalty doesn't change the simulation: ride hashes don't move.

## Part 4: glossary and help
Glossary entries for the Bend fields, the figure tokens and their derived-value lines, the miss message, and the `penalty` / `missedGates` / `officialTime` fields on generated courses. `swish.help()` covers `bend`, `bendLen`, `bendPhase`, figure stages and `missPenalty`.

## Checks (add to the Maps V2 group, numbered 2f.1–2f.9)
1. Unchanged: every spec checked by 2e.2 and 2d.1 (levels, ladders, the t 1.2 jitter-free course, the t 0.9 course with Auto and with Gates) keeps its map hash and scripted ride hash from phase-2e; every fixed map keeps its hash (`listMaps()` before vs after).
2. Bend geometry: v 17, t 0.9, m 1.25, n 20, `bend` 15, `bendLen` 10: the terrain's fall line at each mark is within 0.5° of the centreline's direction; the snow's cross tilt along the centreline is under 0.5°.
3. Bend margin: on the course of check 2, every non-floored turn's local `m` (from the world line) equals 1.25 within 2%; the derived values name inside and outside turns.
4. Bend ride: the scripted carver passes 20/20 on the course of check 2 with `style` poles and with `style` gates, speed within ±1 m/s of `v` at every mark, 0 s skid, no pole hit. Report the same for `bend` 25.
5. Bend limit: `bend` 30 with `bendLen` 6 at v 20 either builds (and passes check 4's ride) or fails with the error naming `bend` / `bendLen` and the smallest working `bendLen`. A spec with `bend` 0 written out gives the same canonical spec and hash as leaving it out.
6. Figures: `stages=5-0.8-1-20_F4_4-0.8-1-20_D_4-0.8-1-20_H_3-0.8-1-20`: the mark intervals match the table (within 0.02 s), there is no empty interval at any figure join, the alternation never breaks, styles follow the rule, and the scripted carver passes every mark. The same spec built twice and through a link gives the same hash.
7. Miss penalty: on v 17, t 0.9, m 1.25, n 10, a scripted ride that skips one mark on purpose logs `missedGates` 1, `penalty` 3, `officialTime` = time + 3, and its official time is worse than the clean ride's. With `missPenalty` 5 the penalty is 5. A ride with no input: `missedGates` 10, `penalty` 30. Its ride hash is the same as before this change.
8. Full runs unchanged: the Full 1 and Full 2 penalty checks still pass, with the same numbers.
9. Report only: L3 (Built-in defaults) on the course of check 2 (`bend` 15 and 25) and on the figure course of check 6: marks passed, missed, official time.
Plus the UI glossary check.

## Out of scope
- The composer (seeded mix of blocks inside a difficulty budget): the next prompt.
- Side-hill slopes (snow tilted across the course), jumps or rollers in generated courses, other generators, physics, bots' logic (beyond following the world line), HUD layout.

## Done when
- Bend courses build, ride and keep their line margin per turn; figures join without gaps; generated courses carry the miss penalty.
- Checks 2f.1–2f.8 pass, 2f.9 is reported, every fixed map keeps its hash, and `swish.checks()` has no failures in your environment.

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

For this prompt: use `verify_game_runtime` once for the new Custom fields, and one shot-mode picture from behind the rider on the course of check 2, at a tick where the course is turned fully one way (the valley's bend visible ahead).

## After publish (Claude, not the AI)
- `swish.checks()`, the Maps V2 group, the on-screen look of a bend, and the miss message.
- Trial links for the player: bends at 10 / 15 / 25°, the figure course, and a mixed course built by hand from bends, jitter, figures and poles; then the composer prompt.
