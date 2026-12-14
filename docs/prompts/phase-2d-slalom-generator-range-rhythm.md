# Swish Run — Phase 2d: Slalom Generator: Wider Range, Uneven Rhythm, Speed Ladder Fix

This prompt is self-contained. Build on the published `phase-2c` build (Maps V2, the Slalom generator and its Load / Tempo / Speed ladders). Build label: **`phase-2d`** (the label still reads `phase-2a` on the published build; set it).

**One job: three small changes to the Slalom generator, plus one glossary fix.** No physics, bot, HUD, full-run or test-map change.

## Why
Claude rode about 200 bot rides on generated slaloms (Built-in defaults):
- **The scripted carver** (perfect timing) passes everything with `m` ≥ 0.9. It first breaks at `m` 0.7, from 17 m/s. At 14 m/s it never breaks inside today's ranges (`m` ≥ 0.7, `t` ≥ 0.9 s). So we can't find the physics limit yet.
- **The human-like bot** (150 ms reaction) hits a wall at `t` 0.9 s and passes almost everything at 1.6 s. Its reaction time separates riders sharply. So difficulty today is mostly tempo against reaction.
- Every course has **one even rhythm**, which a rider (or a bot) locks onto. Real courses get hard when the rhythm changes.
- On the **Speed** ladder, stages 3 and 4 never reach their target speeds (16.2 vs. 20, 19.6 vs. 23 m/s): one stage's slope can't speed the rider up.

## Part 1: wider ranges
- `m`: **0.4–3.0** (was 0.7–3.0).
- `t`: **0.6–3.0 s** (was 0.9–3.0).
- The same ranges hold for each stage's `m` and `t`.
- If a spec in the new part of the range can't be built sensibly (e.g. an offset `a` below the gate's own half width), clamp it as today, with the note. Never fail silently.
- Range checks, error messages, the Custom fields and the glossary ranges follow the new ranges.

## Part 2: uneven rhythm
Three new optional keys, in the spec, per stage, in the URL and in the Custom fields:

| Key | Meaning | Default | Range |
|---|---|---|---|
| `jt` | tempo jitter: each gate interval is `t`·(1 + `jt`·u), u in [−1, 1] | 0 | 0–0.4 |
| `ja` | offset jitter: each gate's offset is `a`·(1 + `ja`·u′), u′ in [−1, 1] | 0 | 0–0.5 |
| `seed` | integer that picks the u values | 1 | 1–9999 |

- **Deterministic:** the same spec and seed give the same gates on every load and machine. Use a small integer generator (no `Math.random`, no float-library functions). Draw u and u′ for gate *i* from the seed and *i* only, so adding gates never moves earlier ones.
- **`jt` = `ja` = 0 is today's course, exactly:** the same canonical spec, map hash and ride hashes as on phase 2c. Leave `jt`, `ja` and `seed` out of the canonical spec when both jitters are 0.
- The alternation stays left/right. Every gate keeps its width `w` and a run-in as today.
- **Derived values** (card, `describe`, run log `v2` block) add, for jittered courses, the **tightest** gate pair: its local `t`, its reached `m`, and which gate it is. A jittered course is as hard as its hardest pair.
- **The slope** (`auto`) is calibrated on the jittered course, as today.

## Part 3: the Speed ladder reaches its speeds
- When a stage's `v` is higher than the previous stage's, put an **acceleration zone with no gates** before the stage. Its pitch (≤ 15°) and length (≤ 250 m) are set so the scripted carver reaches the new stage's first gate within **±1 m/s** of its `v`. When `v` is lower, use a gentler zone so the rider slows to it.
- Joins keep the existing rules: the pitch changes by no more than 1° per 3 m, and no bump lifts a rider at 26 m/s.
- This applies to any staged spec, not only the ladder. Specs whose stages share one `v` (Load, Tempo) keep their phase 2c hashes.
- The Speed ladder's hash changes. Say its old and new hash.

## Part 4: glossary fix
`swish.checks()` fails "UI glossary: one entry per label and place, export names noted" with **"no note for export value: Map screen › Maps V2 › Slalom › Custom"**. Add the export note for that entry, and for the new Custom fields (`jt`, `ja`, `seed`).

## Checks (add to the Maps V2 group)
1. Every phase 2c spec with no jitter, every 2c check spec and the Load and Tempo ladders keep their phase 2c map hash and scripted ride hash (relative check, before vs. after).
2. `m` 0.4 and `t` 0.6 build at `v` 14, 17 and 20, and an out-of-range value (`m` 0.3, `t` 0.5) gives a clear error naming the key.
3. A jittered spec (`jt` 0.3, `ja` 0.4, `seed` 7, `n` 12) built twice gives the same hash. With `seed` 8 the hash differs. Link → parse → same canonical spec. Its derived values name the tightest pair.
4. Speed ladder: the scripted carver arrives at each stage's first gate within ±1 m/s of that stage's `v`.
5. The UI glossary check passes.
6. **Report only:** the scripted carver at `v` 14 / 17 / 20 × `t` 0.6 / 0.9 × `m` 0.4 / 0.5 / 0.6 (18 specs, `n` 8): gates passed, skid time, speed in and out.

## Out of scope
- Other generators, L1 bots on generated maps, the bot search budget, penalties, physics, HUD, full runs and every fixed map.

## Done when
- The new ranges, `jt`, `ja` and `seed` work from the card, the URL and `swish.v2`, and the Speed ladder reaches its speeds.
- Checks 1–5 pass, and item 6 is reported.
- Every fixed map keeps its hash (`listMaps()` before vs. after), and `swish.checks()` has no failures in your environment.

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

For this prompt: everything is in Node. Use `verify_game_runtime` only to check that the Custom fields show `jt`, `ja` and `seed` with their ranges.

## After publish (Claude, not the AI)
- Scripted carver down to `m` 0.4 and `t` 0.6: the physics limit surface, defaults vs. variant B (`steerCarveCap` 1.3, `skidGrip` 14).
- L3 reaction tiers (`botReaction` 0.10 / 0.15 / 0.25) on even vs. jittered courses: does an uneven rhythm separate the tiers more than tempo alone?
- The player rides the Tempo ladder and a jittered course, and we place the player among the reaction tiers.
