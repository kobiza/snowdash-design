# Swish Run — Phase 2g.1: Full 3 Fixes: Air Over Roll B Must Cost Time, and the Climb Must Let Everyone Over

This prompt is self-contained. Build on the published `phase-2g` build (Full 3, `full-3`, map `08e61f03`). Build label: **`phase-2g.1`**.

**One job: two fixes in Full 3's data.** Roll B gets a new shape, and the climb gets a little lower. No physics, HUD, camera, bot or other map change. Full 1 and Full 2 stay exactly as they are. Full 3 gets a new map hash; that is expected.

## Why
Claude verified phase 2g on the published build. The checks pass, and the kicker is safe for every ride style. Two things don't work as designed:

1. **Flying over roll B costs no time.** At 20 m/s from the start of `rolls`:
   - timed: 16.32 s;
   - the reflex pump on B too: 16.20 s, faster on raw time, with 0.57 s of air;
   - standing on B: 16.42 s, 0.76 s of air.

   At 22 m/s the reflex pump is also 0.06 s faster on raw time. Both mistakes lose only through the +3 s missed-gate penalty after B. The rider lands on B's long downhill backside, which keeps the speed, so the air itself is free. The skill on B is "absorb, don't fly", so **the air must cost time by itself**, graded by how long you fly, not only pass/fail through the gate.
2. **A rider with no input crosses the climb's crest at only 5.0 m/s.** The rule from Full 2 is ≥ 6 m/s, and Full 2 gives 7.4. Measured from 21.8 m/s into `rolls`: no input leaves the rolls at 13.3 m/s and crests at 5.0; crouch held, 17.1 → 11.4; timed, 20.7 → 15.3.

## Fix 1: roll B, an asymmetric knoll that lands a flyer on flat snow
Real knolls on race courses throw a rider who stands up, and the landing on the flat beyond costs speed. Build B that way:

| Part | Shape |
|---|---|
| **Up face** | Long and gentle: **~25 m**, rising from the 5° base to the crest |
| **Crest** | Rounded. Crest radius **20–28 m** (a standing rider leaves the snow from ~16 m/s at the crest; a crouched rider never does below ~26 m/s) |
| **Backside** | Short and steeper: **~8–12 m**. Never steeper than **20° counting the base**, measured on the sim's terrain |
| **Flat** | The backside ends on **near-flat snow (0–2°)** for **~15–20 m**, then eases back to the 5° base over ≥ 15 m. A rider who flies over the crest lands here |
| **Height** | **2.0–2.5 m** crest above the flat. Lower it within this range if the standing landing is too hard (targets below) |

- **The concave foot** between the backside and the flat is a compression. For a crouched rider it must ride smoothly: load ≤ 2.5 g, changing ≤ 0.5 g in any 0.2 s, no takeoff.
- **The gate after B** keeps its job: **~1.2 s after the crest** at the expected ~19 m/s, the same offset (~5 m to one side), pole-line radius ≥ 30 m, square to the path. Move it with the new shape.
- **The total length of `rolls` may change** by up to ±15 m. Keep roll A, roll C and the gaps between features (in seconds) as they are.
- The game's top must still open a pump window on B for a rider on the centre line (the run log `pumpWindow` with `feature: "rollB"`).

**Targets for B** (from the start of `rolls`, at 20 and 22 m/s):
- **Mistakes cost time on their own.** On **raw time** (the clock, before any penalty), the timed technique beats "pump on B too" and "stand on B" by **≥ 0.2 s** each, at both speeds.
- **Mistakes cost time, never a crash.** No crash in any ride. The standing landing on the flat has an impact of **≤ 7.5 m/s**: hard is allowed, against a crash threshold of 8.5 standing and 12.3 crouched.
- **The skill still works.** Timed beats crouch held by ≥ 0.3 s, and a crouched rider never leaves the snow on B.

## Fix 2: lower the climb
- After the rolls, the base eases to level, then climbs at 5–7° to a rounded crest (radius ≥ 60 m) and on into the kicker's in-run. Today it rises **~3.97 m**. **Lower the rise** until a rider with **no input** through `rolls` and `climb` (from 21.8 m/s into `rolls`) crosses the crest at **≥ 6.0 m/s**.
  - As a guide, each 0.55 m of rise is worth about 1 m/s at the crest for the slowest rider, from v² = v₀² − 2gh plus drag.
  - Fix 1 changes the no-input rider's speed too, so tune the rise **after** Fix 1, and check the result.
- **Keep the kicker safe.** Lowering the climb sends every rider into the kicker faster. The kicker's geometry doesn't change. Today no ride crashes up to an 18 m/s lip, and the timed full ride reaches 17.6 m/s at the lip. **If the timed full ride's lip speed goes above 18.0 m/s, or any ride style crashes at the kicker, stop and ask** before changing anything else.
- Keep the crest smooth: slope changes over ≥ 15 m. The terrain must not launch a rider on the snow at the crest below 22 m/s. A deliberate pop by the scripted rider is fine.

## Map rules (firm, as Full 2 and Full 3)
1. **No drop anywhere a rider can reach** steeper than **20° counting the base slope**, except the kicker's landing and the berms' banked lanes. Measure on the sim's terrain. The side walls are the course edge and are exempt.
2. **Smooth joints:** slope changes over ≥ 15 m outside roll B's backside. No bump launches a rider at 22 m/s except roll B (standing only) and the kicker.
3. **The snow you see is the snow you ride:** drawn snow within **3 cm** of the sim's surface on the whole playable area. Watch roll B's foot.
4. **Freeze the geometry:** slopes are fixed in the map.
5. The side walls follow the terrain over B and the flat, so its shape reads from the high camera.

## Feature list and checks
- Update the `features` export: roll B's start, game's top, visible crest, foot (start of the flat) and end; the new `gateB`; the climb's `breakover`.
- Update the "Full 3" check group (2g.1–2g.6) to the new geometry. Add to 2g.4: **"standing on B and pumping on B each lose ≥ 0.2 s raw time to the timed technique, at 20 and 22 m/s"**. Add to 2g.5: **"no input through the rolls crosses the climb's crest at ≥ 6.0 m/s"**.

## Acceptance (relative checks on your machine; report every item)
1. **Nothing else moved:** every other map keeps its hash (Full 1 `skill-run`, Full 2 `full-2` included). These keep the same final hash: Slalom ladder `v20-r20` scripted, Turn lab `p14` straight, Wall lab `ch20` (no keys, σ 1), the Full 1 and Full 2 scripted rides.
2. **Roll B's shape:** up face, crest radius, backside length and steepest angle (counting the base), the flat's length and slope, the height, the gate's position. Report the steepest fall per Full 3 section and the largest drawn-snow gap.
3. **Section rides** (`start {section: "rolls", to: "climb"}`, at 20 and 22 m/s): timed, crouch held, no input, pump on B too, stand on B. Per ride:
   - raw time and official time;
   - air time over B, the landing impact and grade;
   - the gate after B (passed, margin);
   - speed out of each roll, and at the climb's crest.
4. **B's foot, crouched:** peak load and the biggest change in 0.2 s, at 20 and 22 m/s.
5. **Climb:** the new rise, and the crest speed for no input, crouch held and timed, from 21.8 m/s into `rolls`.
6. **Kicker per style:** for the same three ride styles, the lip speed and the landing (place, impact, grade), with the scripted kicker technique. Also the timed full ride's lip speed. None crashes; the timed full ride stays ≤ 18.0 m/s at the lip.
7. **Full rides:** the scripted rider from the spawn (total, gates, crashes, time and speed per section). Then the same ride with no input on the rolls, and the gap.
8. **Stills** (shot mode, `camHeight` 12, `camDist` 8, `camLookTime` 0.3 as a shot-only overlay):
   - roll B from roll A's top;
   - roll B's backside and flat from its crest.

**Stop there and report.**

## Out of scope
- Physics, the kicker's geometry, rolls A and C, every other section, every other map.
- A sidehill, background undulation, kicker readability: later versions of Full 3.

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

For this prompt: everything is in Node, plus the two shot-mode stills. Use `verify_game_runtime` only to check that Full 3 still starts.

## After publish (Claude, not the AI)
- `swish.checks()` and the Full 3 group on the published build.
- The B mistakes on raw time, the crest speeds, and the kicker per style.
- Readability of roll B from camera C, in today's light and in the World look W2 light candidate.

## Decisions during the build (2026-12-13, answers to the AI's four questions)
The AI built two drafts of the asymmetric knoll and stopped before tuning. It found:
- the foot can't stay under 0.5 g per 0.2 s in ~15 m (soft foot 1.05–1.12 g, hard foot 2.1–2.3 g; it would need 25–30 m);
- flyers at 15–19 m/s land on the backside or the foot, not on the flat;
- "pump on B too" still beats timed (17.32 vs 17.60 s at 20 m/s): the pop lands perfect on the falling backside, which acts as a land-and-pump, while an absorbed rider gets no pump on B;
- the flat lifts the course 2.3–3 m above the old line, so every rider leaves B 1.5–2.5 m/s slower. At the climb crest: timed ~12.3 (was 15.3), no input ~3 (was 5.0).

**User decision (2026-12-13): option A. Drop Fix 1 as written; the gate does the job.**
1. **Roll B goes back to its phase-2g shape:** 2.5 m over 35 m, crest R ≈ 25 m, a symmetric (1 − cos) bump on the 5° base, and the same lengths of `rolls` as in 2g. No flat, no asymmetric foot. Questions 1, 3 and 4 fall away.
2. **The gate after B moves closer:** about **0.9 s after B's crest** at ~19 m/s (~17 m), with the same ~5 m side offset, square to the path. Aims:
   - every flight over B of **≥ 0.3 s misses the gate** (+3 s), at 20 and 22 m/s, for "pump on B too" and for "stand on B";
   - the timed technique (absorb B crouched, release just past the crest, then turn) **passes with a margin**, also with its release **0.1 s late**. While the rider is crouched the steering is weak, so the turn starts at the release.

   If no gate position meets both aims, report the closest and ask.
3. **Raw time:** no ≥ 0.2 s raw-time target for the B mistakes any more. Report raw and official times.
4. **Fix 2 is unchanged:** lower the climb (from 2g's 3.97 m rise) until no input through `rolls` crests at **≥ 6.0 m/s** (from 21.8 m/s into `rolls`). Stop and ask if the timed full ride's lip goes above 18.0 m/s or any style crashes at the kicker.
5. **Checks:**
   - 2g.4: "a flight over B of ≥ 0.3 s misses the gate; the timed technique passes it (also with a 0.1 s late release)";
   - 2g.5: "no input crests the climb at ≥ 6.0 m/s".
6. **Acceptance:** as written, minus the asymmetric-B items. Item 2 reports the gate's position. Item 4 (B's foot load) is dropped. Item 8 is the two stills: B with its gate from roll A's top, and the gate from B's crest.

## AI report (2026-12-13, build `phase-2g.1`), reviewed by Claude, not yet verified on the published build
- Roll B is back to its 2g shape.
- **The gate after B is 20 m past the crest** (~1.05 s at 19 m/s), not ~17 m. It keeps 2g's offset: inner pole 4.5 m out, gate centre 7.5 m to the rider's right, facing straight down.
  - **The timed release moved to 5 m past the crest:** a release 1–4.5 m past it throws even the crouched timed rider off B (0.12–0.53 s of air).
  - At 17–19 m the timed rider can't make the 5 m turn. At ≥ 21 m flyers start making the gate.
  - The scripted line aims 1.5 m inside the inner pole (was 0.5 m).
- Gate results, rolls → climb (raw / official s, margin in m):

  | Entry | Timed | Timed 0.1 s late | Pump on B | Stand on B |
  |---|---|---|---|---|
  | 20 m/s | pass, 1.74 · 16.86 / 16.86 | pass, 1.22 · 16.72 / 16.72 | 0.57 s air, miss by 2.84 · 15.99 / 18.99 | 0.76 s air, miss by 0.74 · 16.70 / 19.70 |
  | 22 m/s | pass, 1.58 · 15.72 / 15.72 | pass, 0.92 · 15.88 / 15.88 | 0.59 s air, miss by 3.46 · 15.24 / 18.24 | 0.97 s air, miss by 3.11 · 15.65 / 18.65 |

  Pump on B is ~0.9 s faster on raw time: it skips the turn. The +3 s penalty is bigger than what the skip saves, as the GDD rule requires.
- **Climb:** the rise is 3.85 m (was 3.97; the up-slope is 21 m, was 22). No input crests at **6.20 m/s** from 21.8 m/s into the rolls.
- **Lip speeds on full runs:** timed 17.15, crouch held 16.45, no input 12.15, stand on B 17.36, pump on B 18.02 m/s (just over 18, but the limit was for the timed ride). No crash at the kicker.
- **Full runs:**
  - timed 69.45 s, 21/21 gates, no crash (also with the B release 0.1 s late);
  - pump on B 68.93 raw / 71.93 official;
  - stand on B 69.67 / 72.67;
  - no input on the rolls 77.35 s.
- **Checks renumbered:** 2g.4 the gate, 2g.5 the climb, 2g.6 the full run, 2g.7 the run-log tags, 2g.8 "standing on B throws the rider". All pass headless.
- Full 3 map `0c9235a4`. Full 1 and Full 2 unchanged.
- **Not done:** the two stills, and `swish.checks()` in a browser (Claude, after publish).
- **Claude's review:** accept 20 m (both aims met, with margins of 0.9–1.7 m for timed). Watch "stand on B" at 20 m/s, which misses by only 0.74 m: a human who flies a little less may make it.
