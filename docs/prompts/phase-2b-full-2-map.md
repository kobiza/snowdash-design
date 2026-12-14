# Swish Run — Phase 2b: A "Full runs" Category and a Second Full Map, "Full 2"

This prompt is self-contained. Build on the latest published build (`phase-2a`). Build label: `phase-2b`.

**One job: a second full course, built as a copy of Skill Run with the changes below.** Plus two small things it needs: a **Full runs** category in the map list, and the **missed-gate penalty** on full runs. No physics, HUD layout, bot or other map change.

## Why
The player rode Skill Run (phase 2a) on the Built-in defaults: **64.67 s, 14/15 gates**, against the scripted rider's 61.9 s. Most of the player's rides end around 64 s, so **the course doesn't separate players**. The run log shows three reasons:

1. **Turns can't go wrong.** The steering cap keeps every turn at the grip limit: 0 s of skid, 97–99% of the grip used in every turn. A gate is pass/fail, and **a missed gate costs nothing** (the run still counts with the same time).
2. **A steep drop erases what the rider won.** The player left the rollers at 17.9 m/s (the scripted rider at 21.2) but left the kicker at 29.9 m/s (scripted 30.4). The landing and the steep run-out pulled both riders to the same speed. On any steep stretch speeds converge, so a gain or loss before it mostly disappears.
3. **Too much time with nothing to do.** 39 of 65 s had no gate and no feature. The 285 m canyon took 11.6 s and separated the riders by 0.05 s.

Per section (player vs. scripted, s): rhythm +0.37 (one gate missed by 0.16 m), flow +0.07, pump +0.90 (0 of 6 pump windows used), kick +0.59, canyon +0.05, trees +0.56, control +0.22.

Full 2 keeps everything that worked and fixes those three things. Skill Run stays **exactly as it is**, as the yardstick.

## Part 1: the Full runs category
- The map list gets a category **"Full runs"**, above the test maps.
- It holds two maps, numbered:
  - **Full 1**: today's Skill Run. Its id (`skill-run`), terrain, gates and **map hash `ca29f964` must not change.** Only the label in the list changes ("Full 1 · Skill Run"). If the shown name is part of the map hash, keep the name and change only the list label.
  - **Full 2**: the new map, id **`full-2`**, name **"Full 2"**, `kind` `player`.
- Later full runs join the category as Full 3, Full 4…

## Part 2: the missed-gate penalty (full runs only)
This is already a game rule (GDD): **missing a gate = +3 s**, with a clear message, and the penalty is always bigger than the time a skip saves.
- On maps in the Full runs category, every missed gate adds **3.0 s** to the run's official time.
- A short message at the miss, in the existing on-screen cue style: **"Missed gate +3 s"**. No other display change.
- Run log: in `measure`, keep `time` as the raw clock and add `penalty` (s), `missedGates` (count) and `officialTime` (= time + penalty). The same three fields go on each entry of the `sections` block.
- Test maps don't change: no penalty, no message, same logs.

## Part 3: the course, "Full 2"
Start from a copy of Skill Run and change it as below. **Keep from Skill Run:** spawn (14 m/s, heading 0, 12° start ramp ~30 m), the clean-start rule, the pump section, the trees section, the side walls as the course edge, the `sections` block, `start {section, to?, speed?, heading?}`.

**Firm:** the order of sections, the skill of each, the map rules. **Flexible:** exact lengths, slopes inside the ranges given, gate offsets. Say what you chose. Target: **~50–55 s** for a good rider, with much less dead time than Skill Run.

| # | Section | Change from Skill Run | Good rider |
|---|---|---|---|
| 1 | `rhythm` | tighter and less regular (below) | ~11 s, ~17 m/s |
| 2 | `flow` | same | ~6 s, to ~21 m/s |
| 3 | `pump` | same rollers: 5° base, 6 rollers, 22.5 m, 0.75 m | ~7 s at ~20–21 m/s |
| 4 | `climb` | **new**: a short rise and a rounded crest (below) | ~3 s |
| 5 | `kick` | the same table-top idea, re-calibrated, landing ≤ 35°, short run-out | ~4 s |
| 6 | `berms` | **new, replaces the canyon**: linked banked turns (below) | ~10–12 s |
| 7 | `trees` | same | ~7 s |
| 8 | `control` | same gates, re-checked for the new arrival speed | ~8 s, then the finish |

### 1 `rhythm`: make timing matter
- 7 alternating gates, base 10–12°, **pole-line radius 16 m** (Skill Run: 18 m). At 17 m/s a clean carve holds about 14.5 m on the defaults (v²/20), so 16 m leaves a margin of ~×1.1. A rider who starts a turn late can't carve tighter than the limit, so a late turn now means a wide line or a missed gate (+3 s).
- **Not one even rhythm:** gate intervals at 17 m/s of 1.6, 1.6, 1.3, 1.9, 1.6, 1.4 s (one short "quick" pair and one long "delayed" gate, with a bigger side offset). "Pole-line radius" = the radius of the arc through the inner poles, as on the Slalom ladder.

### 4 `climb`: carry speed up a rise (new)
Why: on a rise, speed differences grow instead of shrinking. With v² = v₀² − 2gh, over a 5 m rise a rider at 21 m/s keeps 18.5 m/s, but a rider at 15 m/s drops to 11.2 m/s. This rewards the pump with no boost and no new physics.
- After the rollers: the base eases from 5° to **level**, then a straight up-slope of **5–7°** that climbs **4–5 m** in total, then a **rounded crest** and the kicker's in-run beyond it.
- **The crest must not launch anyone:** crest radius ≥ **60 m** (at 22 m/s, v²/R ≤ 8.1 m/s² < g). Slope changes over ≥ 15 m.
- **Safe for the slowest rider:** a no-input rider (out of the rollers at ~14.7 m/s on Skill Run) crests with ≥ **6 m/s**. If not, lower the rise.
- No gates.

### 5 `kick`: re-calibrate, and keep the gain
- In-run 14–16°, then a table-top: lip, deck, knuckle, straight landing.
- **Landing ≤ 35°** (Skill Run went to 44°; real jumps land on 30–35°).
- **Calibrate for the climb's exits.** Timed pump → perfect landing on the straight landing. Crouch held all the way → perfect or good. No input → deck or knuckle, a good landing, absorbed, **no crash**. Nothing crashes from 15 to 23 m/s at the lip.
- The landing falls ≥ 8° more than the run-out, so an extend just after touchdown is a land-and-pump.
- **Short run-out:** within ~40 m after the landing's foot, the base is back to **10–12°** and leads straight into the berms. No long steep stretch: that's what made Skill Run's riders equal again.

### 6 `berms`: linked banked turns (new, replaces the canyon)
The fun section where a good rider links fast turns on banked snow and a rough rider loses the line. The course itself winds left and right.
- **5 banked turns, alternating**, base 10–12°. In each turn the course turns **50–70°** (e.g. from heading +30° to −30°), so the course still runs down the hill overall.
- **Lane 12 m wide** on the banked part, **lane-centre radius 30–40 m**, **bank 20–25°**.
- **One gate per turn, at the apex,** 6 m wide, centred on the lane, `dir` along the path. Missed = +3 s.
- Target speed in the berms: ~20–24 m/s.

**How a bank is built (firm, from the Berms map lessons):**
1. **The riding line stays at hill height.** The bank turns about the lane's centre line: the outer half rises, the inner half sinks into a soft dip back to the hill (dip radius ≥ 8 m, up-slope ≤ 15°). Never lift the riding line: a rise h over a length L at speed v adds about 6·h·v²/L² of vertical acceleration.
2. **A bank needs room inside the turn.** The dip has to fit inside the radius: for an 8 m lane that needed R ≥ 13 m at 15° and R ≥ 23 m at 30°. Scale it for the 12 m lane, and say the room you got per turn.
3. **No bank on a straight; the bank grows with the curve.** Each turn has an entry and an exit transition (curvature from 0 to 1/R over 15–25% of the turn), and the bank angle follows the curvature (0 on the straight, full on the arc). Between two turns the bank swaps sides through zero, not by twisting a plank.
4. **Outside the lane:** a rounded top, a level shelf ≥ 6 m and a soft back bank. Riding over the top costs time, never a crash. Inside the turn: a plain apron ≥ 10 m.
5. **Smooth load:** the scripted line rides with load ≥ 0.7 g everywhere and changes ≤ 0.5 g in any 0.2 s.
6. **Exits don't launch:** at 24 m/s nobody leaves the snow at a turn's exit.

### 8 `control`
- Same 5 gates as Skill Run (pole-line radius 22 m, one every 1.5 s at ~20 m/s). If the berms and trees send riders in faster than ~21 m/s, ease the trees' slope so `control` starts at ~20 m/s, as in Skill Run.
- Then a 3–4 s run-out, and a finish square to it, ≥ 40 m wide.

## Map rules (firm, as Skill Run)
1. **No drop anywhere a rider can reach:** no snow falls more steeply than **20° counting the base slope**, except the kicker's landing and the berms' banked lanes. Measure on the sim's terrain. The side walls are the course edge and are exempt.
2. **Smooth joints:** slope changes over ≥ 15 m. No hidden bump that launches a rider at 22 m/s, except the rollers and the kicker.
3. **The snow you see is the snow you ride:** drawn snow within **3 cm** of the sim's surface on the whole playable area. Watch the concave parts: roller troughs, the foot of the landing, the berm dips.
4. **Wide course:** ≥ 40 m between the side walls, except the tree lanes and the berms (12 m lane plus apron and shelf).
5. **Air drag sets the speed.** Terminal speed on the defaults: 15.6 m/s at 8°, 18 at 10°, 22.9 at 15°, 26.9 at 20°.
6. **Freeze the geometry:** slopes are fixed in the map, so a config change never moves the terrain.

## Map card (Full 2)
- **Question:** "Do timing, pumping and carrying speed now separate riders?"
- **How to use:** "Ride it top to bottom, then beat your time. Missing a gate costs 3 seconds."
- **Look for:** "Pump the rollers to make it over the climb with speed. Link the banked turns."

## Acceptance (relative checks on your machine; report every item)
1. **Nothing else moved:** every other map keeps its hash (Skill Run `ca29f964` included). These keep the same final hash: Slalom ladder `v20-r20` scripted, Turn lab `p14` straight, Wall lab `ch20` (no keys, σ 1), and the Skill Run scripted ride. Test maps log no `penalty`.
2. **Penalty:** a Full 2 scripted ride that skips one rhythm gate on purpose: `missedGates` 1, `penalty` 3, `officialTime` = time + 3, and the official time is worse than the clean ride's. The same check on Full 1.
3. **Rule 1:** the steepest fall per section outside the landing and the banked lanes, measured on the sim's terrain.
4. **Rule 3:** the largest drawn-snow gap on the playable area, and where it is.
5. **Gate sections** (rhythm, flow, berms, control): the scripted carver, started with `start {section}`: rhythm at 15 / 17 / 19 m/s, berms at 18 / 22 / 26 m/s, flow and control at 18 / 20 / 22 m/s. Per ride: gates passed, minimum margin, speed in and out. For the berms, also the minimum load and the biggest load change in 0.2 s.
6. **`pump` + `climb`:** from 20 m/s, three rides from the pump's start to the end of the climb: no input, crouch held all the way, timed pump. Per ride: the time, the speed out of the rollers, and the speed at the crest.
7. **`kick`:** scripted rides at the lip speeds that the three ride styles of item 6 give, plus 15 and 23 m/s. Per ride: touchdown (deck / knuckle / landing), impact, grade and exit speed. None crashes.
8. **Full rides:** the scripted rider from the spawn: total time, gates, and the time and speed in and out of every section. Then **the same ride with "no input" on the rollers**: the total time gap to the scripted ride, which should be clearly bigger than on Skill Run.
9. **Three shot-mode stills:** the rhythm gates from the start, the climb's crest from below, and the first two berms from their entry.

**Stop there and report.** Claude then runs the bots and the player rides it.

## Out of scope
- Medals, results screen, HUD splits, any other display or sound change.
- Physics, characters, bots, test maps, and Skill Run's course.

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

For this prompt: everything is in Node, plus the three shot-mode stills. Use `verify_game_runtime` only to check that the Full runs category shows Full 1 and Full 2 and that both start, and that "Missed gate +3 s" appears on a miss.

## Decisions mid-build (2026-12-08, answers to the AI's three questions)
AI's progress: Full runs category, the penalty and a first Full 2 built; scripted ride 20/20 gates, no crash, 64.4 s. Climb: 7° up-slope, crest radius 65 m, rise 3.97 m (lowered: air drag costs more than v² = v₀² − 2gh). From 20 m/s into the pump: no input 14.3 out of the rollers → 6.45 at the crest; crouch held 17.0 → 11.3; timed pump 20.8 → 13.8. Berms: 5 turns, 12 m lane, R 34 m, 56° each, bank 22°.
1. **Kicker: option (a).** Calibrate for the lip speeds this course delivers (no input 11.6, crouch held 14.0, timed pump 15.4 m/s): timed pump perfect on the straight landing, crouch held perfect or good, no input lands safely (knuckle), nothing crashes up to ~18 m/s, landing ≤ 35°. The prompt's 15–23 m/s range was carried over from Skill Run by mistake; report 19–23 as out of reach.
2. **Run-out after the finish.** The finish line comes ~1 s after the last control gate; the stopping run-out is past it. Keep the trees as built (a skill section, +0.56 s gap on Skill Run). ~60 s is fine.
3. **The end-of-run message shows the official time** when there's a penalty, with the raw time and the penalty next to it (e.g. "67.4 s (64.4 + 3 s penalty)"). Only that message changes.
- Rhythm exit 20.5 m/s on the 10° base: leave it (the gates get harder toward the end, on purpose).

## AI progress report 2 (2026-12-09), not yet verified by Claude
- Kicker ≤ 35°: timed pump (15.4 m/s) perfect but on the curve before the straight (no ≤ 35° landing catches it on the straight with a perfect grade), crouch held (14.0) perfect, no input (11.6) good, no crash up to 18 m/s. Accepted by Claude.
- Finish ~1 s after the last control gate; scripted ride 62.1 s. Result message with a penalty: "66.28 s (63.28 + 3 s penalty)", on Full 1 and Full 2.
- Other maps and reference rides unchanged; penalty math right on both; all gate sections pass at every test speed; climb as agreed; drawn snow within 1 cm.
- No pump on the rollers costs 6.95 s on Full 2 vs 3.68 s on Skill Run.
- Berms still blocked: shot mode freezes while skipping ahead through the kicker. Claude's answer: take it with `start {section: "berms"}` instead of skipping from the spawn; report the freeze's cause as a finding, don't fix it in this prompt unless it's in Full 2's own data. Asked to include rule 1 (steepest fall per section) and the berm load numbers (min load, biggest change in 0.2 s) in the final report.

## AI final report (2026-12-09), reviewed by Claude, not yet verified on the published build
- Scripted 62.1 s, 20/20, no crash. In → out: rhythm 14 → 20.5, flow → 21.9, pump → 21.4, climb → 14.4, kick → 25.6, berms → 22.3, trees → 20.8, control → 20.8. No input on the rollers: 69.05 s (+6.95 s; pump out 14.9, crest 7.4).
- Rule 1: steepest per section 7–15°, all at the side walls' inner edge. Drawn snow ≤ 1.00 cm (berms). Other maps unchanged; `npm run check`, 112/112 core; bot baseline unmoved.
- Shot mode: section start added (pictures only). Finding: the shot-mode scripted ride has no course, so the kicker technique's lip check (~4 m before the lip) crashes and frames stop; affects any scripted picture reaching a lip (Skill Run too). One-line fix, not made.
- **Berms fail rule 5 (Claude's review):** scripted line 5/5, no air, but lowest load 0.45 / 0.33 / 0.07 g at 18 / 22 / 26 m/s, always at z 711–713, and biggest change 1.23 / 1.39 / 1.74 g in 0.2 s (rule: ≥ 0.7 g, ≤ 0.5 g). The AI reported "all checks pass". Sent back for a fix round, plus the shot-mode one-line fix and the kicker landing still.
- Note for later: the berms pull speeds together (in 18–26 → out 21.3–22.4 m/s).

## AI fix round (2026-12-09), not yet verified by Claude
- Berms cause: the bank ramped in over only 7.5° of turn (~9 m), tilting about the lane centre; the scripted line rides ~0.2 m off centre, so it met a dip then a bump (~0.6 g each within 2 m at 26 m/s). Fix (Full 2 data only, Berms map untouched): bank ramps over 16° of turn (~19 m each end); 12° still failed at 22/26 m/s. Now 18/22/26 m/s: 5/5, no air, lowest load 0.86/0.84/0.81 g, biggest change 0.29/0.33/0.39 g. Berms 22 m longer, finish z 1231.5.
- Scripted run 64.67 s (was 62.1), 20/20, no crash; no input on the rollers 71.63 s (+6.96 s).
- Shot mode gets the course (one-line fix); kicker stills: air 0.68 s after a 15.8 m/s lip, touchdown perfect, impact 1.1, 16.4 m/s.
- Rule 1 and drawn snow unchanged; other maps unchanged; `npm run check`, 112/112 core; bot baseline unmoved.
- **Open (AI):** only the scripted line checked; a rider metres off the lane centre will still feel strong loads at the bank swaps. Claude to check off-centre lines after publish.
