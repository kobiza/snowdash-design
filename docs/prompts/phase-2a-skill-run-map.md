# Swish Run — Phase 2a: The First Real Map, "Skill Run"

This prompt is self-contained. Build on the latest published build (`phase-1y`). Build label: `phase-2a`.

**One job: one new map.** A full course from one start to one finish, about 50 s, that uses every skill the game has. No physics, display, HUD or bot change.

## Why
Every map so far is a test bench: short cells, each with its own spawn, each testing one mechanic. They show limits, but not how far apart a beginner and an expert end up on a real run, because on a real run the speed you win (or lose) in one part rides with you into the next.

The player compared steering variants on Slalom ladder `v17-r14`: one variant cost 0.75 s (6%) and it "felt very similar". We need one fixed, real course to measure:
- the time gap between players, per section and in total;
- whether good riding pays in speed you can feel;
- whether "work for speed, then enjoy it" sections are fun.

This is the first map of the real game (Phase 2), and it will stay **fixed** as our yardstick, like the frozen test maps.

## The course: 7 sections in one run
- Map id **`skill-run`**, name **"Skill Run"**, `kind` **`player`** (a new kind next to `test`; if the map list has no kinds, put it first in the list).
- One spawn, one finish. **Spawn at 14 m/s, heading 0 (straight down), on a 12° start ramp about 30 m long.** The clean-start rule applies: the first input only starts the run.
- Times below are for a good rider on the Built-in defaults. Lengths are yours: set each section from its time and speed. **Firm:** the order, the skill of each section, the rules under "Map rules". **Flexible:** exact lengths, slopes within the ranges given, gate offsets. Say what you chose.

| # | Section | Skill | Shape | Good rider |
|---|---|---|---|---|
| 1 | `rhythm` | linked carved turns | 7 alternating gates, base 10–12°, pole-line radius **18 m**, one gate every **1.6 s** at 17 m/s | ~11 s, keeps ~17 m/s |
| 2 | `flow` | long smooth arcs (reward) | 3 wide gates, base 13–15°, pole-line radius **40 m**, one gate every 2.0 s | ~6 s, speeds up toward ~21 m/s |
| 3 | `pump` | pump on rollers | a soft change to a **5°** base over ~20 m, then **6 rollers**, wavelength **22.5 m**, height **0.75 m** (peak to trough), straight, no gates | ~7 s at ~20 m/s |
| 4 | `kick` | pop at the lip, absorbed landing, land-and-pump | an in-run at 14–16°, then one table-top kicker, built for a lip speed of **19 m/s** | ~4 s |
| 5 | `canyon` | ride the walls (reward) | a straight canyon down the fall line: U shape, radius **14 m**, up to **70°** each side, full part **~150 m**, base 9–11° | ~7 s |
| 6 | `trees` | line through obstacles | base 11–13°, 3 tree clusters that force a weave, and one **fork**: a tight inside gap vs. a wider outside line | ~6 s |
| 7 | `control` | carry the speed through tight gates | 5 alternating gates, base 11–12°, pole-line radius **22 m**, one every **1.5 s** at ~20 m/s, then a 3–4 s run-out and the finish | ~8 s |

"Pole-line radius" means the same thing as on the Slalom ladder: the radius of the arc through the inner poles. At 17 m/s a clean carve holds about 14.5 m on the defaults (v²/20), so 18 m leaves room. At 20 m/s it's 20 m, so 22 m in section 7 sits close to the limit on purpose: a rider who comes in too fast has to carve perfectly or lose time.

### Section details
**1 `rhythm`.** Gates square to the path. Pole-line radius 18 m gives a margin of about ×1.25 at 17 m/s: hard enough that a long, heavy press loses speed, easy enough that every gate can be carved.

**2 `flow`.** Long arcs where good carving builds speed. It's the first reward: a rider who left section 1 fast should feel it here.

**3 `pump`.** At 20 m/s on 0.75 m rollers a standing rider leaves the snow (takeoff standing ≈ 18.2 m/s, crouched ≈ 23 m/s), so the skill is: crouch on the way up, hold over the top, release just after the top. That turns each roller into a forward push (≈ +1.4 m/s). The 5° base is gentle on purpose: air drag at 20 m/s takes about 1.2 m/s² there, so **a rider who doesn't pump loses several m/s, and a rider who pumps keeps their speed.** Each roller must have a real top for the pump window: tan(base) · wavelength / (π · height) ≤ 1. At 5°, 22.5 m and 0.75 m that's 0.84. If you change the base slope, keep this ≤ 1.

**4 `kick`.** The in-run gives speed back after the rollers. Then a kicker: lip 15–20°, a table-top deck, and a straight landing of 25–30°.
- Built for a **19 m/s** lip speed. The sweet spot sits **inside the straight part** of the landing, not at the knuckle.
- Survivable at **16–22 m/s** with an absorbed landing (crouched before touchdown). Too slow lands on the deck (a hard landing, not a crash). Too fast lands lower on the landing slope.
- The landing slope falls by ≥ 8°, so an extend just after touchdown is a land-and-pump.
- Distance grows with v², so 1% of lip speed moves the touchdown a lot. Check where 16, 19 and 22 m/s land.

**5 `canyon`.** The landing's run-out leads into the canyon. Cross-section: one smooth curve, a circle arc of radius 14 m on both sides of the centre line, from 0° at the bottom to 70° at each top (each top ≈ 9.2 m high, 13.2 m out). Then a rounded top, a level shelf ≥ 8 m and a back bank. The canyon deepens over ~50 m, stays full ~150 m, and shallows over ~50 m. No gates inside. It's a reward: riding straight down the middle is fine, and swinging from wall to wall should feel great. (You built the same shape in Wall lab `cn20`. Reuse it.)

**6 `trees`.** Trees (and rocks, if the map format has them) as obstacles:
- 3 clusters that force a left-right weave, and lanes **≥ 6 m wide**.
- Every obstacle is visible ≥ 3 s ahead at the expected speed. No blind obstacle behind a crest.
- **The fork:** one cluster has a **5 m inside gap** that saves about 0.3–0.5 s against a wide outside line that's always safe. The risky line must never be the only line.
- A graze costs speed, and a direct hit above the crash speed is a crash (existing rules).

**7 `control`.** The finale. The rider arrives at different speeds depending on how they rode, so the same gates are easy at 18 m/s and hard at 22 m/s. Gates square to the path. Then a 3–4 s run-out at the exit speed, and a finish line square to the run-out, ≥ 40 m wide.

## Map rules (firm)
1. **No drop anywhere a rider can reach:** no snow falls more steeply than **20°, counting the base slope**, except the kicker's landing (25–30°, built to be landed on) and the canyon walls themselves. This includes canyon shelves and back banks, the edges of the table-top deck, and every transition. Measure it on the sim's own terrain, not on the drawing.
2. **Smooth joints:** no kinks between sections. Change slope over ≥ 15 m, and no hidden bump that launches a rider at 22 m/s outside sections 3 and 4.
3. **The snow you see is the snow you ride:** the drawn snow lies within 3 cm of the sim's surface on the whole playable area (watch concave parts: the canyon bottom, the foot of the landing, the troughs between rollers). Use the existing gap check.
4. **Wide course:** the playable width is ≥ 40 m everywhere outside the canyon and the tree lanes, with the existing course edges. Leaving the course sends the rider back to the point before the obstacle (existing rule).
5. **Air drag sets the speed.** Terminal speed on the defaults (`airDrag` 0.0042, `snowFriction` 0.035): 15.6 m/s at 8°, 18 at 10°, 22.9 at 15°, 26.9 at 20°. So a section that needs 20 m/s needs ~13–15° before it, or it slows down.
6. **Freeze the geometry:** the slopes are fixed in the map, like the frozen test maps, so a config change never moves the terrain.

## Run log additions
- A new block `sections`: one entry per section with `id`, `label`, `tStart`, `tEnd`, `time` (the split), `speedIn`, `speedOut`, `minSpeed`, `maxSpeed`, and the same measure fields the test maps already log per segment, where they apply (gates passed/total, carve and skid time, pumps and pump boost, pump windows and how many were used, landings with impact and grade, grazes, crashes).
- The whole run is one segment, `skill-run`, with its total time in `measure`.
- `start {section, speed, heading}` (dev): start the run at the beginning of a section with a given speed and heading, so Claude can test one section at a time. With no section given, the run starts at the spawn.
- The map export (`swish.exportMap('skill-run')`) includes the section list with each section's start and end along the course.

## Map card
- **Question:** "How far apart are a beginner and an expert on a real run, and where does the gap come from?"
- **How to use:** "Ride it from top to bottom. Then ride it again and beat your time."
- **Look for:** "Speed you win in one section carries into the next. Rollers and the jump pay you back if you ride them right. The canyon and the long arcs are where you enjoy the speed."

## Acceptance (relative checks on your machine)
1. **Nothing else moved:** every other map keeps its map hash, and these keep the same final hash: Slalom ladder `v20-r20` scripted, Turn lab `p14` straight, Wall lab `ch20` (no keys, σ 1).
2. **Rule 1:** the steepest fall outside the landing and the canyon walls, per section, measured on the sim's terrain.
3. **Rule 3:** the largest drawn-snow gap on the playable area, and where it is.
4. **Gate sections** (1, 2, 7): the scripted pole-line carver, started with `start {section}` at 17 / 18 / 20 m/s. Report gates passed, minimum margin, and speed in and out.
5. **`pump`:** at 20 m/s, three rides of this section only: no input, crouch held all the way, and the timed technique (crouch on the way up, release just after each top). Give time and speed out for each, and the number of pump windows that opened (one per roller expected).
6. **`kick`:** scripted rides at lip speeds 16 / 19 / 22 m/s with an absorbed landing. Give the touchdown point (deck / knuckle / landing), the impact, the landing grade and the exit speed. None crashes.
7. **`canyon`:** the Newton reference, no keys, from the section start at 20 m/s heading 0 and at 20 m/s heading −25°. It stays on the snow, stays ≥ 1 m below each top, and finishes the section.
8. **One full ride** by the L2 expert bot on the Built-in defaults, from the spawn: finished yes/no, total time, and the time and speed out of every section.
9. **Three shot-mode stills:** the rhythm gates from the start, the kicker from the in-run, and the canyon entry.

**Stop there and report.** Claude then runs the bots, the steering variants and the section sweeps, and the player rides it.

## Out of scope
- Medals, medal times, results screen, HUD splits, any display or sound change.
- Physics, characters, bots and every other map.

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

For this prompt: everything is in Node, plus the three shot-mode stills. Use `verify_game_runtime` only to check that "Skill Run" shows in the map list and starts.

## Decisions during the build (2026-12-08, answers to the AI's questions)
1. Course edges: the existing side walls (from 28 m out) are the course edge and are exempt from rule 1, like the landing. Rule 1 is measured inside them.
2. No reset when leaving the course (it would be a physics change). The side walls keep riders on the course. Reported, not built.
3. Canyon: **dug into the slope**, not built up. Same U (radius 14 m, 0° to 70°), with each top's rounded edge at the level of the surrounding slope (floor ~9 m below the hill), so there is no shelf and no back bank, and the map keeps its normal width. The floor eases down into the canyon and back out, never falling more than 20° counting the base. Fallback if it can't be built cleanly: keep `cn20` as is with a ±100 m map and an optional side-wall setting (the AI's 3a).
4. The canyon's ease in and out: lengths recomputed for the dug canyon so the floor stays under 20° (the AI measured ~70 m needed for the built-up shallowing on a 10° base).
5. The `canyon` split runs from where the canyon starts to where it's level again (not just the full-depth part), so the `kick` and `trees` splits stay clean. Full-depth part shortened to ~120 m. A total run of up to ~60 s is fine.
6. The kicker spans the whole course between the walls: no way around it, no side edges.
7. `start: {section, speed, heading}` in `swish.simulate`, `swish.scriptedRun` and scenarios: starts on the centre line at the section's start; the ride ends at that section's end unless `to: "<section>"` or `to: "finish"` is given.

## Decisions mid-build (2026-12-08, after the AI's progress reports)
- Canyon check: heading 0 from the section start, and −25° from the start of the full-depth part (as `cn20`). A rider who rides over a still-shallow wall of the dug canyon lands on the slope beside it (no drop): not a failure. Result reported: heading 0 at 26.2 m/s within 0.03 m of Newton; −25° at 20 m/s within 0.06 m, climbs to 11.9 m from the centre line.
- Kicker accepted: lip 16 m/s on the deck (good), 19 perfect, 22 good, 22.4 hard (5.8), no crash.
- **Rollers fix:** the AI changed them to 6° / 0.85 m, and "crouch held all the way" beat the timed pump by 0.3 s (the rider left the snow at each crest: ~21 m/s vs a crouched takeoff of ~21.7 m/s, so it tested absorb, not pump). Asked: back to 0.75 m or a longer wavelength, keep tan(base)·λ/(πH) ≤ 1, timed pump must beat hold-all by ≥ 0.3 s.
- **Speeds after the canyon:** the canyon floor steepens to 15° at full depth, exit ~26 m/s. Asked: speed in/out per section; trees start at ~20–22 m/s, control at ~20 m/s; ease the slope after the canyon if needed.
- Scripted rider total ~62 s: accepted.
- **Rollers, after the AI's measurement (2026-12-08):** Claude's takeoff-speed diagnosis was wrong. "Hold all" never leaves the snow; the Skill Run scripted rider crouched only at the sim's crest mark (~0.35 of each roller, near the top) and released past the top, so it absorbed and hopped. A trough-to-crest timing (crouch on the way up, release at the window's best moment) beats hold-all by +0.45 s (6°/22.5/0.85) and +0.68 s (5°/22.5/0.75). Chosen: **5°, 22.5 m, 0.75 m** (top check 0.84), and the Skill Run scripted rider's roller timing changed to that technique (no gameplay or physics change). Still true: hold-all beats no input by ~1 s (the free tuck) → the rollers topic.
- **Kicker linked to the pump:** re-calibrate so the lip speed after a timed pump gives the perfect landing, and the lip speed after "no input" still lands safely (deck or knuckle, absorbed, no crash). Report lip speed, touchdown and impact for no input / hold all / timed pump; re-check the canyon entry speed.
- **Trees slope** eased (~9°) so the control gates start at ~20 m/s. Scripted speeds before this change (in/out): rhythm 14.0/19.0, flow 19.0/21.2, pump 21.2/17.9, kick 17.9/27.4, canyon 27.4/20.2, trees 20.2/21.5, control 21.5/20.4.

## AI report (2026-12-08, build `phase-2a`), not yet verified by Claude
- Rollers 5° / 22.5 m / 0.75 m. From 21.2 m/s: no input 9.10 s / 14.7 m/s, hold all 8.09 / 17.9, timed pump 7.41 / 21.3 (6 pumps, a short hop after each, perfect landings). +0.68 s over hold (+0.96 s from 17 m/s).
- Kicker: lip 6°, knuckle to 26° over 11 m, landing to **44°** (over 29 m, held 20 m), 30 m concave foot. Lip 15.85 (no input) → deck, good 3.50; 18.24 (hold) → knuckle, perfect 2.50; 20.81 (timed pump) → landing, perfect 2.36. Perfect 18.2–21.0, good to 22.1, no crash; lowest impact at ~19.7. Note: 44° is steeper than lesson 33 (30–35°).
- Canyon entry 30.4 m/s: deepens over 90 m (eased ends 25 m), floor steepest 18.7°; canyon split 285 m. Newton: heading 0 at 30.42 m/s gap 0.03 m, exit 20.37 vs 20.38; −25° gap 0.06 m.
- Trees 8° (not 9°): control starts at 20.2 m/s.
- Scripted ride 61.9 s, 15/15 gates, no crash. Splits (time, in → out): rhythm 13.77 (14.0 → 19.0), flow 6.35 (19.0 → 21.2), pump 7.41 (21.2 → 21.2), kick 6.60 (21.2 → 30.4), canyon 11.62 (30.4 → 20.4), trees 7.24 (20.4 → 20.2), control 8.92 (20.2 → 20.2). Course 1226 m.
- `start: {section, to?, speed?, heading?}` in `swish.simulate`, `swish.scriptedRun`, scenarios; in `swish.help()`.
- Acceptance: 8 other maps same hash; Slalom v20-r20, Turn lab p14, Wall lab ch20 same final hash; `npm run check` passes; core Node 111/111; bot baseline not re-recorded (unchanged map).
- **Not reported:** the three shot-mode stills (item 9), steepest fall per section (item 2), drawn-snow gap (item 3), gate-section carver at 17/18/20 m/s with margins (item 4), the L2 full ride (item 8). Claude checks these after publish.
