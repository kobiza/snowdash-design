# Swish Run — Phase 2e: Slalom Poles for Fast Courses, and Tempo Jitter That Keeps the Line Margin

This prompt is self-contained. Build on the published `bug-8` build (Maps V2 Slalom generator with phase 2d: `m` 0.4–3, `t` 0.6–3 s, `jt` / `ja` / `seed`, acceleration zones, the Load / Tempo / Speed ladders). Build label: **`phase-2e`**.

**Two jobs in the Slalom generator:** (1) fast courses use **single slalom poles** instead of two-pole gates, and hitting a pole costs no speed; (2) tempo jitter (`jt`) keeps each turn's line margin. No physics change. Every fixed map and every course this prompt doesn't touch keeps its hash.

## Why
- The player rode fast generated slaloms (t 0.7–0.9 s, the line close to the fall line) and loved them: "like the slalom poles in ski races that racers hit as they pass". On those courses the outer pole never matters: the generator puts the line 0.5 m beyond the inner pole, and nobody gets near the outer one. Real slalom (SL) uses one turning pole per turn; giant slalom (GS) keeps two-pole gates for wide turns. So: poles for fast courses, gates for the rest.
- In real SL, hitting the pole is the sign of a tight line, not a mistake. Today a pole contact is a graze that costs speed. **Decision (player):** a pole hit costs **no speed** and shows as a flex of the pole with a sound.
- Tempo jitter today shortens an interval but keeps the offset, so the short pairs get far tighter than the course's `m` (e.g. `t` 1.0, `m` 1.4, `jt` 0.4: tightest pair `m` 0.51–0.59, which nothing can ride). The player also said `jt` 0.15–0.25 "didn't feel uneven". Fix the first problem here; rhythm figures come in a later prompt.

## Part 1: the `style` key
| Key | Meaning | Default | Values |
|---|---|---|---|
| `style` | how each turn is marked | `auto` | `auto`, `gates`, `poles` |

- `auto`: each stage (or a single-stage course) uses **poles when its `t` ≤ 1.0 s**, gates otherwise. `gates` and `poles` force one style for the whole run.
- In the spec, the URL (`style=poles`), `swish.v2.describe/load/link`, run specs and the **Custom** fields (a Style selector: Auto / Gates / Poles).
- Canonical spec: leave `style` out when it is `auto`. A course where `auto` gives gates everywhere is today's course: **same canonical spec, same map hash, same ride hashes as on bug-8** (Easy / Medium / Hard levels, Load and Speed ladders, every 2d check spec with `t` > 1.0).
- A course with `style: gates` gives exactly the bug-8 course (same gate positions, same scripted ride hash).
- The **Tempo** ladder's last stage has `t` 1.0, so under `auto` it gets poles and its hash changes. Say the old and the new hash.
- `genVersion`: keep per-spec versions as in 2d (a spec whose output is unchanged keeps its version and hash).

## Part 2: the pole
- **Where:** a pole stands exactly where the gate's **inner pole** stands today (the pole nearer the fall line). The colours alternate red / blue as the gates do.
- **The line and `m` don't change:** the rider's line still passes 0.5 m beyond the pole, on the side away from the fall line, and `R_line`, `R_lim`, `m`, `a`, slope `auto` and the derived values are computed exactly as for gates. `w` has no meaning for a pole (keep it in the spec for gate stages; ignore it for pole stages; the card greys it out when every stage uses poles).
- **Pass rule:** the rider passes a pole when crossing the pole's line across the slope (its z) on the **turn side** (away from the fall line, where the gate opening was). Crossing on the other side is a **miss** (same handling and messages as a missed gate). There is no outer limit.
- **Hit:** when the rider's body comes within `skierRadius` of the pole (the same distance a gate pole uses today to start a graze), it is a **pole hit**:
  - **no speed loss and no graze** (`grazeLoss` does not apply to poles; gates keep today's graze);
  - the pole flexes away from the rider (hinged at the base, up to about 60°), springs back within about 0.6 s, with a short "clack" sound (a cosmetic key for its volume, group Display › Sound);
  - a hit on a pole passed on the wrong side is still a miss.
- **Look:** a thin slalom pole about 1.8 m tall, in the gate colour, matching today's gate poles. No panel.
- **Run log:** each entry in `summary.gates.list` gets `kind` (`gate` / `pole`), and for poles `hit` (true / false) and `clearance` (distance from the pole's centre to the rider at the crossing, m; negative = wrong side). Events: `poleHit` with the pole index and side. The stage block counts `poleHits`.
- **Bots and the scripted carver** treat a pole as a gate with no outer pole: same line, same aim point. L2 / L3 must run on pole courses.

## Part 3: tempo jitter keeps the line margin
- With `jt` > 0, each turn's offset is scaled with its **local** interval so the **local `m` stays the spec's `m`** (the offset grows and shrinks with the square of the local interval, exactly as `a` depends on `t` for an even course). Only `ja` changes the local `m`.
- So `jt` alone gives an uneven rhythm with an even line margin; `ja` alone gives an uneven line margin at an even rhythm.
- This changes every course with `jt` > 0 (new hashes; `genVersion` up for those specs only). Courses with `jt` = 0 don't change.
- The tightest-pair derived values stay: the pair with the lowest local `m`, and the pair with the shortest local `t` (they can differ now; show both).

## Part 4: glossary and help
Glossary entries for the Style selector and its three options, the pole, the pole-hit event, and the `kind` / `hit` / `clearance` export fields. `swish.help()` mentions `style` in `swish.v2`.

## Checks (add to the Maps V2 group)
1. Unchanged courses: Easy / Medium / Hard at `v` 14 / 17 / 20, the Load and Speed ladders and a 2d jitter-free spec with `t` 1.2: same canonical spec, map hash and scripted ride hash as on bug-8 (relative check, before vs after).
2. `style: gates` on `v` 17, `t` 0.9, `m` 1.25, `n` 10 gives the bug-8 course and scripted ride hash.
3. The same spec with `auto`: poles; the scripted carver passes 10/10 with the same final position as the gates version within 1 cm.
4. Pole hit: inputs that bring the rider within `skierRadius` of a pole on the correct side log `poleHit`, count as passed, and give the **same speed at every tick** as the same inputs with `grazeLoss` 0 on the gates version.
5. Wrong side: inputs that pass a pole on the fall-line side log a miss.
6. Jitter: `v` 17, `t` 1.0, `m` 1.4, `jt` 0.4, `seed` 1–4, `ja` 0: every turn's local `m` is 1.4 within 0.02. With `ja` 0.3 the tightest-pair `m` is below 1.4 and named.
7. Tempo ladder: stages 1–4 keep gates, stage 5 has poles; old and new hash reported.
8. L3 (Built-in defaults) runs on the `auto` course of check 3 and reports gates passed (report only).
9. The UI glossary check passes.

## Out of scope
- Rhythm figures (flush, hairpin, delay) and any other generator; penalties for misses; physics, HUD layout, fixed maps; graze on gates.

## Done when
- Fast courses show single poles, hits cost no speed and flex the pole with a sound; `style` works from the card, the URL and `swish.v2`.
- Tempo jitter keeps the local `m`.
- Checks 1–7 and 9 pass; 8 is reported. Every fixed map keeps its hash (`listMaps()` before vs after), and `swish.checks()` has no failures in your environment.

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

For this prompt: use `verify_game_runtime` once for the Style selector, and one shot-mode picture of a pole course at a tick where the rider hits a pole (the pole flexed).

## After publish (Claude, not the AI)
- `swish.checks()`, the Maps V2 group, and on-screen checks of the pole look and the hit flex.
- Trial links for the player: the tempo track on poles; jitter that keeps `m` (`jt` 0.3–0.4) to see whether an uneven rhythm now reads as uneven.
- Then rhythm figures (flush, hairpin, delay) as their own prompt, if the player's ride of the figure course says they matter.

## Addendum 1 (2026-12-11, sent with the 2e.1 fix): pass readout for debugging
User request: make a good pass and the distance from the pole clear, for debugging and understanding the mechanism; real player-facing indications come later.
- **Pass readout** (Display key `passReadout`, 0/1, default 1 with `?dev`, 0 without): at each pole or gate crossing, a short text above the mark for about 1.2 s, and the same line in the dev HUD's list of the last 5 marks.
  - Pole: `✓ 0.48 m` clean pass (green), `HIT 0.21 m` (orange, clearance ≤ `skierRadius`), `wide 2.3 m` (grey, clearance > 1.5 m), `MISS −0.8 m` (red, wrong side). The number is the run log's `clearance`.
  - Gate: `✓ +0.6 m` with the signed offset from the gate centre, and the distance to the inner pole in brackets; `MISS` when outside.
  - End of run: average and smallest clearance in the dev HUD and the run summary.
- **Debug rings** (with the existing `debugLines` key on): a thin ring of radius `skierRadius` on the snow around every pole, and a dot where the rider crossed each pole's line.
- Glossary entries; a check that every readout number equals the run log's `clearance` / `offset` for the same mark on the t 0.9 course (clean ride and poles-on-the-line ride).
