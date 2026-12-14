# Handoff: Difficulty limits and the Maps V2 slalom generator

Status: 2026-12-10. The Slalom generator with three ladders (phase 2c) is published and verified. Bot sweeps found where the bots break. **Phase 2d (wider range, uneven rhythm, Speed ladder fix) is published and verified (tuning log #93).**

## Paste this to start

```
Topic: Swish Run difficulty limits: where riding gets hard, for a perfect script, for
human-like bots and for me, using the Maps V2 slalom generator and its ladders.
Read AGENTS.md, then docs/handoff/7-difficulty-limits.md, then
docs/prompts/phase-2c-maps-v2-slalom-generator.md and
docs/prompts/phase-2d-slalom-generator-range-rhythm.md, docs/tuning-workflow.md
tuning log rows #91-92, docs/automated-testing.md and docs/bot-test-runner.md §3.
First: tell me whether phase 2d is ready to send, then wait for my GAMEIX report or
my ladder run logs.
```

## Read first
1. `AGENTS.md`: repo rules (Hebrew in chat, English in docs, self-contained prompts, **ask before every test run**).
2. `docs/prompts/phase-2c-maps-v2-slalom-generator.md`: the generator spec (`v`, `t`, `m`, `w`, `n`, `slope`, `stages`), levels, ladders, URL and `swish.v2`.
3. `docs/prompts/phase-2d-slalom-generator-range-rhythm.md`: the next prompt (not run).
4. `docs/tuning-workflow.md` §9 rows **#91** (2c verified) and **#92** (the bot limit sweeps).
5. `docs/automated-testing.md` (run specs, `swishRun`) and `docs/bot-test-runner.md` §3 (bot levels: L1 rules, L2 search, L3 human-like with ~150 ms reaction).
6. `docs/handoff/4-vision.md` "The skill gap": the question this topic feeds.

## Where we are
- **The idea (user, 2026-12-09):** a long slalom where every few gates the difficulty rises, along the three ways to make a slalom harder (bigger side offset, gates closer, more speed). Same later for jumps. Then run Claude's simulations and the user's rides to find the difficulty axis.
- **Two numbers carry the three ways:** `m` (line margin) = the line radius the gates ask for ÷ the tightest clean carve radius at `v` (≈ v²/20 on the defaults); below 1 a clean carve can't make the line in theory. `t` = time between gates (the human tempo). The side offset depends on `m`·`t`² only.
- **Phase 2c** (published, verified 2026-12-10, tuning log #91): Maps V2 screen, Slalom generator, Easy (t 2.0, m 1.6) / Medium (1.6, 1.25) / Hard (1.3, 1.05), and three ladders of 5-gate stages: **Load** (m 2.0 → 0.91 at t 1.6, v 17), **Tempo** (t 2.0 → 1.0 at m 1.43, v 17), **Speed** (v 14 → 23 at t 1.6, m 1.43). `swish.checks()` 168/4/2: one real fail (glossary note for Maps V2 › Slalom › Custom), 3 cascade. Sim unchanged (simCode `993e0655` only because code moved). Build label still reads `phase-2a`.
- **What the bots showed** (tuning log #92):
  - **Scripted carver** (perfect timing): every ladder stage 5/5, 0 skid, at 95-101% of grip everywhere. Over 100 specs (v 14-26 × t 0.9-1.6 × m 0.7-1.0): m ≥ 0.9 always passes; m 0.7 breaks from v 17 at t 1.2-1.4. At v 14 nothing breaks inside the range (m ≥ 0.7, t ≥ 0.9). Variant B (`steerCarveCap` 1.3, `skidGrip` 14) ≈ A until the break, and passes some specs A misses.
  - **L3 human-like** (150 ms): **t 0.9 is a wall** (passes only at m 1.6); t 1.2 fine at m ≥ 1.0 up to v 17, needs m 1.25 at v 20; t 1.6 passes nearly all, but at v 14 big swings trip it.
  - **Reaction tiers** (`botReaction` overlay 0.10 / 0.15 / 0.25): 0.10 passes all but t 0.9 at m 1.0; 0.25 fails nearly everything faster than t 1.6. **Reaction time against tempo is the real difficulty axis on today's physics.**
  - L2 (search) is not monotonic (budget artefacts): don't use it for limits. L1 doesn't run on generated maps.
  - The Speed ladder never reaches its targets (stage 3 16.2 vs. 20, stage 4 19.6 vs. 23 m/s).
- **Phase 2d** (published and verified 2026-12-10, tuning log #93; scripted carver now breaks at m ≤ 0.6 by running wide, no skid; `ja` 0.4 on m 1.25 makes a pair at m 0.56): `m` 0.4-3, `t` 0.6-3; uneven rhythm `jt` / `ja` / `seed` (0 = today's courses, same hashes; tightest pair in the derived values); acceleration zones so the Speed ladder reaches its speeds; glossary fix; build label `phase-2d`.

## Decisions (user-confirmed)
- 2026-12-09: build the difficulty ladders (first as a separate map, then merged into the 2c generator prompt at the user's request).
- 2026-12-10: first find the bots' limit with more levels, then the user's own limit.
- 2026-12-10: write phase 2d (wider range, uneven rhythm, Speed ladder fix).

- **User's first placement (2026-12-11, A physics via trial link):** rode Easy / Medium / Hard / Very hard (v 17, t 0.9, m 1.25) and passed **every gate on Very hard**, where L3 at 0.15 s passes 3/8 and only 0.10 s passes. It "started to feel a little hard" there. Reading: a human anticipates the gates (sees them ahead) and isn't a pure reaction-delay bot, so L3 overstates tempo difficulty. Also: at short `t` the offset shrinks (a ∝ t²/m: t 0.9, m 1.25 → ±3.06 m, the line barely leaves the fall line), so fast tempo alone gets easier, not harder. Next steps offered: a tempo track (t 0.8 → 0.6) and a line track (t 1.2, m 0.85 → 0.7, near the physics limit).

- **Jitter didn't feel uneven (user, 2026-12-11)** on Very hard with `jt` 0.15–0.25: ±15–25 % per interval is too small to notice when the gates are in view. Bigger `jt` doesn't fix it: `jt` 0.4 (t 1.0, m 1.4) drops the tightest pair to m 0.51–0.59, below the scripted limit, because the offset stays while the spacing shrinks. Design idea for the next generator prompt: (1) tempo jitter should keep the local `m` (scale the offset with the local interval), and (2) real slalom rhythm comes from **figures**, not noise: flush (3–4 poles very close), hairpin, delay (one long interval with a big offset). A figure course can be built today with `stages` (tried: 4 × t 1.0 / 3 × t 0.6 / 2 × t 1.5 m 0.9 / 4 × t 0.8 / 3 × t 0.6 / 2 × t 1.4 m 0.9, hash `8597d142`), with a plain interval at each join.
- **Single poles instead of gates (user idea, 2026-12-11):** for fast tempo (SL-like), a pole passed on the correct side, a pole hit as a sign of a tight line (flex + sound, little or no speed loss); gates stay for wide turns (GS-like). Waiting for the user's decisions on hit cost and where poles apply.

- **Decision (user, 2026-12-11): single poles, hit costs no speed, poles only on fast courses.** A pole hit flexes the pole with a sound and costs nothing; two-pole gates stay for the slower, wider courses. Prompt: `prompts/phase-2e-slalom-poles.md` (with the jitter fix: tempo jitter keeps the local `m`). Figures (flush / hairpin / delay) wait for the user's ride of the stages-built figure course.

- **User direction (2026-12-11): mix everything, no felt patterns.** After riding the tempo track on poles (fun, at the user's limit: tuning log #99, fun log #22), jitter that keeps m and the figure course (both fun, fun log #23): real courses must combine even tempo, jitter, figures (flush, hairpin, delay) and, next, bends (2f), chosen by seed so the player can't learn a pattern. Plan: 2f = building blocks (bends + figures as generator pieces), then a composer that draws a seeded sequence of blocks inside a difficulty budget (level = limits on t, m, v, bend, block mix).

## Open questions
1. Where does the scripted carver break below m 0.7 and t 0.9 (after 2d)? Is the break a cliff or a slope, A vs. B?
2. Does an uneven rhythm (`jt`, `ja`) separate the reaction tiers more than tempo alone?
3. **Where is the user?** Ride the Tempo ladder and a jittered course; match the user to a reaction tier.
4. Easy / Medium / Hard numbers from those results (the level table is in config, group Maps V2).
5. Jump ladders in the same pattern (speed window and pop-timing window as the two numbers): when?

## How we work on this topic
- **Ask before every test run** (user decision 2026-12-05), but the user's "yes, published, check it" is the go-ahead for the post-publish checks.
- Tests run in the user's Chrome (Claude in Chrome), `?dev`. Tool results are blocked if they contain `?&=#`: replace them. Long runs: start without await, poll.
- Calls: `swish.v2.describe/load/link(spec)`; `swish.scriptedRun({map: {gen: 'slalom', v, t, m, w, n, stages?, ladder?}, overlay})` → run log with `segments[0].measure` and, for staged runs, `stages`; `swishRun(spec)` with `maps: [{gen: 'slalom', …}, …]` and `levels: [2, 3]`, `variants: [{name, overlay: {botReaction: 0.1}}]`. Cells come back in map order, two per spec for levels [2, 3].
- Record sweeps in the tuning log (§9) with the build, simCode, fingerprint and the user's OK.

## Next steps
1. **Send phase 2d** when the user says so; answer GAMEIX's questions; after publish, run `swish.checks()` and the 2d checks. Done when 2d is verified in `queue.md` and the tuning log.
2. **Scripted limit surface** down to m 0.4 / t 0.6, A vs. B. Done when the break per v is in the tuning log.
3. **Reaction tiers on jittered courses.** Done when we know whether rhythm changes widen the tier gap.
4. **The user's rides** (Tempo ladder + one jittered course): place the user among the tiers. Done when the user's tier and the Easy / Medium / Hard proposal are written and the user has answered.
5. **Jump ladders** prompt, when the user asks.

## History in brief
- **2026-12-09:** the user proposed a stepped slalom (offset, spacing, speed) and the same for jumps. Claude reduced it to `m` and `t`, proposed three one-axis ladders, found another session's 2c generator prompt and merged the ladders into it.
- **2026-12-09 to 2026-12-10:** GAMEIX built 2c (several progress reports, no questions). Published; verified (tuning log #91).
- **2026-12-10:** bot sweeps (tuning log #92); phase 2d written.

## Source sessions
- The vision / skill-gap session of 2026-12-08 to 2026-12-10 (this topic was split out of it). Phase 2c's first draft came from another session (Maps V2 generator).
