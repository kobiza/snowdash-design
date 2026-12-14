# Handoff: Full runs (Full 1 · Skill Run, Full 2)

Status: 2026-12-10. Two full courses are built and published, in the **Full runs** category of the map list. Full 2 is verified by Claude. **Waiting for the user's rides on Full 2.**

## Paste this to start

```
Topic: Swish Run full runs, Full 1 (Skill Run) and Full 2: real start-to-finish
courses that use every skill, built to measure and widen the gap between players.
Read AGENTS.md, then docs/handoff/6-full-runs.md, then
docs/prompts/phase-2a-skill-run-map.md and docs/prompts/phase-2b-full-2-map.md
(their decision and report sections at the end), docs/map-building.md lessons 33-40,
docs/tuning-workflow.md tuning log rows #90 and up, and docs/agent-playbook.md.
First: ask me for my Full 2 run logs (press L after each ride), analyse the
per-section gaps against the scripted ride, and tell me what to change next.
```

## Read first
1. `AGENTS.md`: repo rules (Hebrew in chat, English in docs, prompts self-contained, ask before every test run).
2. `docs/prompts/phase-2a-skill-run-map.md` and `docs/prompts/phase-2b-full-2-map.md`: the specs, plus every "Decisions" and "AI report" section appended at the end.
3. `docs/map-building.md`: lessons 31-33 (banks, landings), 38 (recipe timing), 39 (a skill section sets the next one's speed), **40 (a big drop erases the skill)**; catalog rows Skill Run and Full 2.
4. `docs/tuning-workflow.md` §9 tuning log rows **#90** (Full 2 verified) and the user's Skill Run analysis.
5. `docs/maps/skill-run@ca29f964.json`, `docs/maps/full-2@aafe3890.json`: the exports.
6. `docs/handoff/4-vision.md` "The skill gap": why these maps exist.

## Where we are
- **Full 1 · Skill Run** (`skill-run`, hash `ca29f964`, phase 2a): 7 sections (rhythm, flow, pump, kick, canyon, trees, control), finish z 1226. Scripted ride 61.9 s. Fixed as the yardstick. The user's ride: 64.67 s, 14/15 gates, and most rides end ~64 s.
  - Per section vs. scripted: rhythm +0.37 (one gate missed by 0.16 m), flow +0.07, pump +0.90 (0 of 6 pump windows), kick +0.59, canyon +0.05, trees +0.56, control +0.22.
  - Why it doesn't separate: turns can't go wrong (0 skid, 97-99% of grip everywhere); the kicker landing and steep run-out pull speeds together (rollers out 17.9 vs. 21.2 m/s, but kick out 29.9 vs. 30.4); 39 of 65 s dead time.
  - Not reported by the AI for 2a and never checked by Claude: shot-mode stills, steepest fall per section, drawn-snow gap, gate margins at 17/18/20, L2 full ride. Skill Run's kicker landing goes to **44°** (above lesson 33's 30-35°); feel not checked.
- **Full 2** (`full-2`, hash `aafe3890`, phase 2b): rhythm (pole-line radius 16 m, uneven 1.6/1.6/1.3/1.9/1.6/1.4 s), flow, pump (same rollers), **climb** (7° up, 3.97 m, crest radius 65 m), kick (landing ≤ 35°, short run-out), **berms** (5 banked turns, 12 m lane, R 34 m, 56° each, bank 22°, bank ramps over 16° of turn), trees, control; finish z 1231.5, ~1 s after the last gate.
  - Scripted 64.67 s, 20/20. No input on the rollers 71.63 s (+6.96 s, vs. +3.68 s on Skill Run). Crest speed: no input 6.45, crouch held 11.3, timed pump 13.8 m/s.
  - Kicker: timed pump lip 15.4 m/s lands perfect on the curve before the straight; crouch held 14.0 perfect; no input 11.6 good; no crash to 18 m/s.
  - Berms on the scripted line: load 0.81-0.86 g minimum, ≤ 0.39 g change in 0.2 s at 18/22/26 m/s.
- **Missed gate +3 s** on full runs (`penalty`, `missedGates`, `officialTime` in the run log; the result message shows the official time).
- **Claude's checks on the published build** (tuning log #90, 2026-12-09): `swish.checks()` 163/0/2 skipped; both maps exported.
  - **Berms off the lane centre:** the bank tilts about the lane centre, so 2 m off it the snow rises/falls ~0.8-0.9 m and flips sign between turns. Estimated extra load ±0.35 g at 2 m, ±0.7 g at 4 m (×1.4 at 26 m/s). Fails rule 5 at 4 m. A real player rides 2-4 m off.
  - **The berms pull speeds together:** in 18-26 m/s → out 21.3-22.4.
  - **Bots can't ride full runs:** L1 "no geometry model", L2/L3 crash on landings and trees on both maps (defaults and variant B).

## Decisions (user-confirmed)
- 2026-12-08: build a real map that tests every skill (Skill Run), and keep it fixed.
- 2026-12-08: keep Skill Run, add more full maps under **Full runs**, numbered. Full 2 = a copy of Skill Run with changes Claude chose.
- 2026-12-08: the canyon in Full 2 became banked turns ("pipes in a turn that give fast, fun turns and a nice slalom for a good rider"). The user's real wish: a mountain you enjoy carving on; parked for now.
- 2026-12-08: Full 2 kicker option (a): calibrated for this course's lip speeds, landing ≤ 35°.
- 2026-12-08: finish ~1 s after the last gate, run-out past it; the result message shows the official time with the penalty.

## Open questions
1. **Do the berms feel good or jolting** for a rider off the lane centre? If jolting: bank about the inside edge, or a short straight between turns.
2. **Does Full 2 separate the user's rides** more than Skill Run (times spread around ~64 s)?
3. Skill Run's 44° landing and 30 m/s canyon entry: feel check.
4. Bots on full runs: worth a prompt (L1 geometry model, L2/L3 not crashing on landings and trees)?
5. The rollers' "hold crouch beats no input by ~1 s" (the free tuck) is the separate rollers session's topic; don't redo it here.

## How we work on this topic
- Hebrew in chat, English in docs. Prompts are self-contained and end with the standard "How to verify" section (`tuning-workflow.md` §6.3).
- **Ask before every test run**, even right after a publish. Tests run in the user's Chrome (`?dev`, `window.swish`). Chrome tool results are blocked if they contain `?&=#`: replace them in the output.
- Useful calls: `swish.exportMap(id)`, `swish.scriptedRun({map, start: {section, to?, speed?, heading?}, overlay})`, `swish.surfaceAt({map, x, z})` (async), `swish.checks()` (start without await, poll). Big data goes through a small local save server (POST to 127.0.0.1:8765, files to the scratchpad), then copy into `docs/maps/`.
- Every run log the user pastes: read `context` first, then `sections` (per-section splits), compare with the scripted ride's splits.
- Record results in the prompt file, `queue.md` and the tuning log; add map lessons to `map-building.md`.

## Next steps
1. **Analyse the user's Full 2 rides** (3-5 runs, `L` after each). Done when the per-section gaps vs. the scripted ride are in the tuning log and the user has a short read-out.
2. **Decide the berms** from the user's feel (open question 1). Done when kept as is, or a fix prompt is written.
3. **Full 3**, if the user wants it: apply what Full 2 taught (uneven rhythm from the Maps V2 generator, topic 7; no equalising drops; less dead time). Done when a prompt exists and the user approved the plan.

## History in brief
- **2026-12-08:** phase 2a Skill Run built by GAMEIX through several Q&A rounds (canyon dug into the slope; rollers fixed to 5° / 22.5 m / 0.75 m after Claude's wrong takeoff diagnosis, lesson 38; kicker linked to pump quality, lesson 39). Published.
- **2026-12-08:** the user rode it: 64.67 s, "most of my runs end around 64 s, I don't think there will be much gap". Claude's analysis → lesson 40.
- **2026-12-08 to 2026-12-09:** phase 2b: Full runs category, +3 s penalty, Full 2. Fix round for berm loads (z 711: bank ramp 7.5° → 16° of turn). Published; verified (tuning log #90).

## Source sessions
- The vision / skill-gap session of 2026-12-08 to 2026-12-10 (this topic was split out of it).
