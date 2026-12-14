# Swish Run — Phase 2g: "Full 3", Three Different Rolls Instead of a Roller Row

This prompt is self-contained. Build on the latest published build. Build label: **`phase-2g`**.

**One job: a third full course, Full 3, built as a copy of Full 2 with only its `pump` section replaced.** It also adds two small things the new section needs: a **feature list** in the map export, and a `feature` tag on run-log events. No physics, HUD, camera, bot or other map change. Full 1 (Skill Run) and Full 2 stay exactly as they are.

## Why
- **Rows of identical rollers feel forced.** The player rode the 6 identical rollers (0.75 m high, 22.5 m apart) and said they have no parallel in real races. Earlier roller rows were rated "boring" and "not a great experience… I can barely see the hills". Real race courses have a few different terrain features, each with its own size and job.
- **Small rollers can't be seen.** From the race camera, 0.75 m rollers over 22.5 m vanish completely. Rollers of 1.5–2.5 m read clearly, mostly because the course edges rise and fall with them.
- **Size alone doesn't decide the skill.** A rider leaves the snow over a crest when following it needs more than 1 g down: v²/R > g·cos α standing, and v²/R > 3.5·g·cos α crouched (the absorb). For a (1 − cos) bump of height H and length L, the crest radius is R ≈ L²/(2π²·H). So a **tall, long** roll can be both visible and safe to pump: 1.5 m over 45 m has R ≈ 68 m, and a standing rider stays on the snow up to ≈ 25 m/s. A **tall, short** roll throws a standing rider and asks for an absorb. These speeds are estimates; measure the real ones (acceptance 4).
- Full 3 lets the player compare the two directly: Full 2's 6 identical rollers against Full 3's 3 different rolls, with everything else the same.

## Part 1: the course, "Full 3"
- Map id **`full-3`**, name **"Full 3"**, `kind` `player`. In the **Full runs** category, after Full 2, as "Full 3". Missed-gate penalty as on the other full runs (+3 s, "Missed gate +3 s").
- **Copy Full 2 exactly**: spawn, `rhythm`, `flow`, `climb`, `kick`, `berms`, `trees`, `control`, the finish, the side walls and their geometry, the `sections` block, `start {section, to?, speed?, heading?}`. Only the section between the end of `flow` and the start of `climb` changes.
- That section gets the id **`rolls`** (label "Rolls"). It spans the same stretch as Full 2's `pump` (from where `flow` ends to where `climb` begins), so the two splits compare. It may be longer than Full 2's `pump` if the rolls need it. Say by how much.

### The `rolls` section, in order
| # | Feature | Shape | Job | Expected at ~20–22 m/s |
|---|---|---|---|---|
| 1 | **Compression** | `flow`'s 13–15° bends into the **5°** base. Concave radius **30–40 m**, with the curvature growing over ≥ 10 m at each end (no sudden change in load) | Sensation: the rider is pressed into the snow | Load up to ~2.4 g, never above 2.5 g at 23 m/s. Load changes ≤ 0.5 g in any 0.2 s. No takeoff |
| 2 | Lead-in | 5° base, **~1.5 s** (~30 m) | The rider sees roll A coming | — |
| 3 | **Pump roll A** | Height **1.5 m**, length **45 m** | Pump: crouch from the trough, release just after the top | Standing takeoff ≥ ~24 m/s, so nobody flies; one pump window |
| 4 | Gap | 5° base, **~1.2 s** (~24 m) | — | — |
| 5 | **Absorb roll B** | Height **2.5 m**, length **35 m** | Absorb: crouch before the top, hold through it, release only low on the backside | A standing rider flies from ~16 m/s; a crouched rider stays down up to ~26–29 m/s. A release at the pump window here launches the rider: the reflex pump is the mistake |
| 6 | **Gate after B** | One gate **~1.2 s after B's crest** (~24 m at 20 m/s), offset **~5 m** to one side, pole-line radius **≥ 30 m**, square to the path | Air costs a late turn | A rider on the snow carves it easily. A rider who flew over B lands late and has to turn harder or wider |
| 7 | Gap | 5° base, **~1.8 s** (~36 m) | Uneven spacing on purpose | — |
| 8 | **Pump roll C** | Height **1.8 m**, length **50 m** | Pump, as on A, but bigger and longer, so the timing differs | Standing takeoff ≥ ~24 m/s; one pump window |
| 9 | Run-out | 5° base, then Full 2's ease to level and its `climb` | — | — |

**Roll shape:** a smooth (1 − cos) bump added on the 5° base along the course. "Height" means peak to trough above the base plane, and "length" is trough to trough. The rolls span the **whole course width** between the side walls, and the side walls follow them. The edges must rise and fall with the rolls, because that is how height reads from the high camera.

**Every roll has a real top:** tan(base)·L/(π·H) ≤ 1, so the game's pump window opens. On the 5° base: A 0.84, B 0.39, C 0.77.

**Firm:** the order, each feature's job, the uneven gaps, the "Expected" column, and the map rules. **Flexible:** heights within ±0.3 m and lengths within ±5 m, to hit the expected takeoff speeds; the exact gaps within ±0.3 s. Say what you chose and why.

### Map rules (firm, as Full 2)
1. **No drop anywhere a rider can reach:** no snow falls more steeply than **20° counting the base slope**, except the kicker's landing and the berms' banked lanes. Measure on the sim's terrain. The side walls are the course edge and are exempt.
2. **Smooth joints:** slope changes over ≥ 15 m. No bump that launches a rider at 22 m/s, except roll B (standing only) and the kicker.
3. **The snow you see is the snow you ride:** drawn snow within **3 cm** of the sim's surface on the whole playable area. Watch the concave parts: the compression and the troughs of the rolls.
4. **Freeze the geometry:** slopes are fixed in the map, so a config change never moves the terrain.

## Part 2: feature list in the map export
- `swish.exportMap('full-3')` gets a `features` list. Each entry has `id`, `type`, `section`, and key points as distance and z along the course:
  - `compression`: start, bottom, end;
  - `roll` (with `job`: `pump` or `absorb`): start trough, the game's top (where the pump window opens for a rider on the centre line), the visible crest (highest point), end trough, height, length;
  - `gate`: as today.
  - Also list Full 3's kicker (`kicker`: `lip` (the point the sim's lip-takeoff code uses), `knuckle`, `landingStart`, `x0` / `x1` (the lip's lateral extent), `lipDeg` and `inrunDeg` (the slope just after and just before the lip), `full` (true if it spans fence to fence)) and the climb's crest (`breakover`, rolling: start, crest, end). They are Full 2's geometry, unchanged; only listed.
- Export only: the list must not change any map hash.
- **Run log:** every `pumpWindow`, `takeoff`, `landing` and `absorbCrest` event that happens inside a listed feature gets `feature: "<id>"`. Events outside a feature get none. Log only: ride hashes must not change.

## Map card (Full 3)
- **Question:** "Do three different rolls read better, feel more natural, and separate riders as well as a row of identical rollers?"
- **How to use:** "Ride it top to bottom, then beat your time. Missing a gate costs 3 seconds."
- **Look for:** "Pump the two long rolls. Absorb the short, tall one; standing up on it throws you, and the gate after it comes fast."

## Acceptance (relative checks on your machine; report every item)
1. **Nothing else moved:** every other map keeps its hash, Full 1 (`skill-run`) and Full 2 (`full-2`) included. These keep the same final hash: Slalom ladder `v20-r20` scripted, Turn lab `p14` straight, Wall lab `ch20` (no keys, σ 1), the Full 1 and Full 2 scripted rides.
2. **Rule 1 and rule 3:** the steepest fall per Full 3 section (measured on the sim's terrain), and the largest drawn-snow gap and where it is.
3. **Feature list:** the `features` export for Full 3. For each roll, the distance between the game's top and the visible crest.
4. **Takeoff speeds per roll:** for A, B and C, the lowest entry speed at which a rider leaves the snow (a) standing with no input and (b) crouched and held. Targets: A and C standing ≥ 24 m/s; B standing ≤ 18 m/s and crouched ≥ 26 m/s. If a target is missed, adjust within the flexible ranges. If that isn't enough, ask.
5. **The `rolls` section ridden five ways**, started with `start {section: "rolls", to: "climb"}`, at **20 and 22 m/s**, heading 0:
   - no input (standing);
   - crouch held all the way;
   - **timed technique:** on A and C crouch from the trough and release at the best moment of the game's pump window; on B crouch before the top, hold through it, and release where the backside turns from convex to concave;
   - **pump everything:** the A/C timing used on B too (the reflex mistake);
   - **standing on B:** the timed technique on A and C, no crouch on B.

   Per ride: the time, the speed out of each roll, every takeoff (feature, air time), the pump windows that opened and the ones used per roll, the gate after B (passed, margin, speed), the speed at the climb's crest.

   Expected: the timed technique beats crouch-held by ≥ 0.3 s to the crest. Pump-everything and standing-on-B both fly over B and lose time against the timed technique. No crash in any ride. No takeoff on A or C in any ride. One pump window on A and one on C.
6. **Compression:** the timed technique entering `flow` at Full 2's scripted speed and at +2 m/s. Peak load, the biggest change in 0.2 s, no takeoff.
7. **Kicker check (geometry unchanged):** the lip speed that each ride style of item 5 brings to the kicker (from 20 m/s), its touchdown, impact and grade. None crashes. Don't recalibrate the kicker. If a style crashes, or the timed technique no longer lands perfect or good, stop and ask.
8. **Full rides:** the scripted rider from the spawn, with the timed technique on the rolls: total time, gates, and the time and speed in and out of every section. Then the same ride with **no input on the rolls**, and the total time gap, next to Full 2's +6.96 s. Report the gap, whatever it is. If it is below 2 s, say so in the report.
9. **Stills (shot mode), with `camHeight` 12, `camDist` 8, `camLookTime` 0.3 as a shot-only overlay:**
   - the rolls from the end of `flow`;
   - roll B and its gate from roll A's top;
   - roll C from the gate.

**Stop there and report.** Claude then runs the bots and the checks, and the player rides Full 2 and Full 3 back to back.

## Out of scope
- Physics, the camera defaults, the HUD, sound, bots, test maps, Full 1 and Full 2's courses.
- Any kicker change, a sidehill, background undulation. Those come in a later version of Full 3, after the player has ridden this one.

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

For this prompt: everything is in Node, plus the three shot-mode stills. Use `verify_game_runtime` only to check that the Full runs category shows Full 1, Full 2 and Full 3, and that Full 3 starts.

## After publish (Claude, not the AI)
- `swish.checks()`, the drawn-snow gap on Full 3, the takeoff speeds per roll, and the pump-window timing with human-sized errors (±0.1 s) on A and C (map-building rule 5).
- Feel probe on the rolls by player profile; the readability shots from the race camera with the stripe shader off.
- The player rides Full 2 and Full 3 back to back: which feels more natural, and can they see the rolls in time?

## Decisions during the build (2026-12-13, answers to the AI's questions)
1. **Compression at the start of `rolls`:** Full 2's `flow` ends at 10°, not 13–15°. Build a **gentle 10° → 5° compression** (peak ~1.4–1.7 g), with the load changing ≤ 0.5 g in any 0.2 s; aim for a peak ≥ 1.3 g so the load cue shows. Rejected:
   - a roll-over to 20° first: it adds a breakover, and the steep stretch raises the speed into roll A toward its standing takeoff (~24 m/s);
   - R 30–40 m with shorter ramps: it breaks the smooth-load rule.
   The compression is sensation only, so its size doesn't matter much.

## AI report (2026-12-13, build `phase-2g`), reviewed by Claude, not yet verified on the published build
- Compression 10° → 5° over 20 m (z 330.5–350.5), radius 114.6 m at its peak, peak ~1.4 g; curvature builds over 10 m and eases over 10 m.
- `rolls` z 330.5–575.5, 90 m longer than Full 2's `pump`:
  - roll A z 380.5–425.5 (1.5 m / 45 m, R 68 m, 30 m lead-in);
  - roll B z 449.5–484.5 (2.5 m / 35 m, R 25 m, 24 m gap before it);
  - gate at z 491: 6 m wide, centre x −7.5, pole-line radius 36 m, 24 m after B's crest;
  - roll C z 520.5–570.5 (1.8 m / 50 m, R 70 m, 36 m gap before it).
- Game's top vs the visible crest: **1.7 m past the crest on A and C, 0.25 m past on B** (Skill Run's rollers: 2–4 m before it).
- `features` export: compression, rollA, rollB, rollC, gateB, kicker, breakover. A `feature` tag on pumpWindow / takeoff / landing / absorb events. Drawn snow within 1.3 mm.
- **Technique change:** the first scripted "timed" rider stood between rolls and lost ~1 s to crouch-held (the tuck's drag cut outweighs the 5° slope at 20 m/s). Now it stays crouched and stands only 0.15 s for each release, as in the technique guide §2.1 ("flick back down"). Not a course change.
- Section rides (rolls start to climb crest), times in s:

  | Entry | Timed | Crouch held | No input | Pump on B too | Stand on B |
  |---|---|---|---|---|---|
  | 20 m/s | 16.32 | 17.34 | 21.73 | 16.20, 0.57 s air, misses the gate | 16.42, 0.76 s air, makes the gate |
  | 22 m/s | 15.37 | 16.28 | 20.48 | 15.31, misses the gate | 15.86, misses the gate |

- Roll B: standing takeoff from ~16–17 m/s at the crest (none at 15.8, takeoff at 16.8); crouched none up to 27.7 m/s.
- Full ride, scripted: 69.18 s, 21/21 gates, no crash (hash `6d1a247a`). No input on the rolls: 77.34 s (+8.16 s; Full 2 +6.96 s).
- Other maps' hashes match the phase-2e snapshot. Full 2 scripted `1fd05bd6` 64.67 s unchanged.
- New check group "Full 3" (2g.1–2g.6). 2g.6 (feature list) was changed after its last run and not re-run. Nothing was run in `swish.checks()` on a live page.
- **Not reported:**
  - item 1: the other reference rides (Slalom v20-r20, Turn lab p14, Wall lab ch20, the Full 1 scripted ride);
  - item 2: steepest fall per section;
  - item 4: standing and crouched takeoff speeds on A and C;
  - item 5: speed out of each roll, pump windows opened and used per roll, the gate margin, speed at the climb crest;
  - item 6: the load change and the +2 m/s ride;
  - **item 7: the lip speed and landing at the kicker for each ride style;**
  - item 9: the stills.
- **Claude's review: the reflex pump on B is 0.1 s *faster* than timed on raw time** (0.06 s at 22 m/s). It loses only through the +3 s for the missed gate. Air over B's downhill backside costs nothing by itself, so roll B's cost is pass/fail, not graded. Open for the user.

## Verified by Claude on the published build (2026-12-13, machine `6d935606`, user's Chrome)
- Map hashes: Full 3 `08e61f03`, Full 2 `aafe3890`, Skill Run `ca29f964`.
- `swish.checks()`: **225 pass / 2 fail / 2 skipped** (229).
  - Full 3 group 2g.1–2g.6: **all pass**, with the AI's numbers. 2g.6 (feature tags) passes on the live page.
  - Fails: "Display (1n.1) 6" and "8", the known pair that fails when the tab isn't in front (bug 6 history). A first `checks()` call timed out in the tool and may have overlapped the second run. Not a 2g issue.
  - Skipped: the two Wall steer checks with no references on this machine (known).
- Full scripted ride on the Built-in defaults: 69.18 s, the same as the AI. Splits (s, in → out m/s):
  - rhythm 12.84 (14 → 20.45)
  - flow 6.03 (→ 21.86)
  - rolls 12.05 (→ 20.68)
  - climb 2.88 (→ 15.26)
  - kick 6.53 (→ 25.21)
  - berms 13.81 (→ 21.92)
  - trees 6.96 (→ 20.67)
  - control 8.07 (→ 20.72)
- Ride hash on this machine: `1d130ab0` (AI machine `6d1a247a`; machine-bound).
- **Climb crest speed by ride style** (rolls from 21.8 m/s):
  - timed 15.26;
  - crouch held 11.39 (out of the rolls 17.12);
  - no input **5.03** (out of the rolls 13.34). Full 2's brief asked for ≥ 6 m/s for the slowest rider; Full 2 gave 7.4.
- **Kicker per style** (scripted kicker technique from the kick start at the crest speed):

  | Style | Crest speed (m/s) | Lip (m/s) | Landing |
  |---|---|---|---|
  | No input | 5.03 | 11.14 | good, impact 3.11 |
  | Crouch held | 11.39 | 14.02 | perfect, 2.03 |
  | Timed (section start) | 15.26 | 16.39 | perfect, 0.99 |
  | Timed (full ride, after its crest pop and land-pump) | — | 17.56 | good, 3.98 |
  | +15% | 17.55 | 17.93 | good, 4.65 |

  **No crash.**
- The full-ride scripted rider pops on purpose at the climb's crest: release at tick 4064, 0.67 s of air, perfect landing, then land-and-pump. It does the same on Full 2 (1.0 s of air at 15.8 m/s). The terrain doesn't launch anyone there: crest radius measured ≈ 67 m (7° → −15° over ~26 m).
- **Standing takeoff, roll A:** none with 24.4 m/s at the crest, takeoff at 27.3 m/s (target ≥ 24 ✓).
- **Roll C:** no rider reaches it above ~21 m/s (standing ≤ 15.3, crouched ≤ 21), so it can't be tested; R 70 m ≥ A's.
- **Roll B, standing:** takeoff from 16.25 m/s at the crest. A standing landing at 22 m/s is "hard 7.19", no crash. Crouched: no takeoff in any ride.
- **Compression** (crouch held, 0.1 s average): peak 1.38 g at 21.8 m/s and 1.45 g at 23.8 m/s (z 340.9), biggest change 0.29 / 0.34 g in 0.2 s, no air ✓.
- **Rule 1 in `rolls`** (x −18…18, every 1 m): steepest fall 17.3° on roll B's backside (z 476) ✓.
- **Stills** (camera C overlay, late-afternoon preset): `docs/screens/full-3/` (local).
  - The fences show a faint wave over the rolls.
  - **Roll B is hard to see from roll A's top.** With today's light (stripe shader on) the rolls still read weakly. → World look W2 light candidate (relief off, low backlit sun) before judging readability.
- Open for the user:
  - the reflex pump on B costs only the missed gate (above);
  - the no-input crest speed is 5.03 m/s (< 6).
