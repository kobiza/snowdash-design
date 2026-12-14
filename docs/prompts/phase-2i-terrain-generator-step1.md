# Swish Run — Phase 2i: "Custom maps" and the Terrain Generator (step 1: rolls, slopes, gaps, gates and a per-feature report)

This prompt is self-contained. Build on the latest published build (`phase-2g.1` if it is published, else `phase-2g`). Build label: **`phase-2i`**.

**Two jobs.**
1. Rename the Map screen's **Maps V2** area to **Custom maps**.
2. Add a second generator, **Terrain**, next to Slalom. It builds a straight test course from a list of terrain features, and **reports, per feature, what each ride style gets out of it**.

No physics change. Every fixed map and every Slalom course keeps its map hash and its ride hashes.

## Why
- Every question about the shape of a hill has cost a full build. Full 3's roll B is the example. We asked for an asymmetric knoll whose flat landing would make air cost time. The build found that it couldn't work on our physics: the load at its foot jumps, flyers land on the backside anyway, and the flat slows every rider. One build, one answer. A generator gives that answer in seconds, and the user can ride any candidate from a link.
- Rows of identical rollers felt forced, and small rollers can't be seen from the race camera. Real race courses have a few different features, each with its own job: a long low roll to pump, a short tall knoll to absorb, a breakover where the slope steepens, a compression where it flattens, a gate right after a knoll so that flying costs the line. We need to try these freely and measure what each one asks of the rider.
- **The job of a roll is measured, not declared.** The same bump is a pump roll at one speed and an absorb roll at another. So the generator rides every style over every roll and says which one wins.

## Part 1: rename Maps V2 to "Custom maps"
- The Map screen area **"Maps V2"** is now **"Custom maps"**. Inside it, two generators: **"Slalom"** (everything that is there today, unchanged) and **"Terrain"** (new).
- URLs, `swish.v2`, run specs, run logs, the `missPenalty` rule and every Slalom spec stay exactly as they are. Old links (`?gen=slalom&…`) keep working.
- Update the UI glossary, `swish.help()` and every check that names the area.

## Part 2: the Terrain generator
### The course
- One straight course **down the fall line**, from one spawn to one finish. No bends.
- A **run-in** of 2 s at `v` on the base pitch, then the features in order, then a **run-out** of 3 s on the last pitch, and a **finish line** across the fall line, full width.
- **Spawn:** at `v`, heading 0. The clean-start rule applies: the first input only starts the run.
- **Course width** `w`: the playable width between the side fences. The **fences and the snow beside the course follow the terrain**, so a roll shows as a wave in the fences from above. The snow is level across the course everywhere in step 1 (no cross tilt).
- **Missed gates:** each costs `missPenalty` seconds, as on every generated course.

### Top-level keys
| Key | Meaning | Default | Range |
|---|---|---|---|
| `v` | entry speed (m/s) | 20 | 10–30 |
| `base` | starting pitch (° down). `auto` = the pitch where a standing rider with no input holds `v` (terminal speed on the defaults: 15.6 m/s at 8°, 18 at 10°, 22.9 at 15°, 26.9 at 20°) | auto | auto, or 0–20 |
| `w` | course width (m) | 40 | 20–80 |
| `f` | the list of features, in order | none | see below |

### Features (step 1)
Each feature sits on the current pitch, which `slope` can change.

| Feature | Parameters | Shape |
|---|---|---|
| **`roll`** | `h` height (m), 0.3–4; `l` length (m), 15–80; `a` asymmetry, −0.5–0.5 (default 0); `job` optional: `pump` / `absorb` / `pop` | A smooth bump added on the current pitch, trough to trough over `l`, its crest `h` above the pitch line. With `a` = 0 it's symmetric, a (1 − cos) shape. With `a` > 0 the crest moves forward to `l·(0.5 + a/2)` (a long face and a short back); `a` < 0 the other way. Build each side as a half-cosine, so the slope is continuous. `job` is **an expectation only**: it never changes the shape (see the report) |
| **`slope`** | `p` new pitch (° down; negative = uphill), −10–20; `r` transition radius (m), 10–300 | The pitch changes from the current one to `p` along a circular vertical curve of radius `r`. Steeper = a breakover (convex); gentler or uphill = a compression (concave). The new pitch holds until the next `slope` |
| **`gap`** | `s` seconds, 0.3–10 | Plain snow on the current pitch, `s · v` metres long |
| **`gate`** | `dt` seconds after the previous feature's reference point, 0.3–3; `dx` side offset (m, + = right), −12–12; `gw` gate width (m), 3–10, default 6 | A two-pole gate, square to the fall line, `dt · v` metres after the reference point: a roll's crest, the end of a slope's transition, or the previous gate. It takes no length of its own; the next feature starts after the previous non-gate feature |

**Ids:** features are numbered in order `f1`, `f2`, …, gates included. They are the sections of the run: `start {section: "f3", speed?, to?}` works in `simulate`, `scriptedRun` and run specs, as on the other generated courses.

### Errors and warnings
- **Errors** only for a course that can't be built: a parameter out of range, a `slope` transition that doesn't fit before the next feature, or a missing parameter. The message names the feature, the key and the range. As in Slalom, an invalid link opens the screen with the valid part filled in.
- **Everything else is a warning in the report**, never a refusal: this is a lab, and the user may want to try a bad shape on purpose. That includes snow steeper than 20° counting the pitch, a roll with no real top, and a rider who leaves the snow.

### URL and spec
- **URL:** `?gen=terrain&v=20&base=5&w=40&f=…`. Tokens are separated by `_`; each token is the feature name, then its values in the table's order, separated by `,`. Optional named values use `=`. Example (Full 3's rolls):
  `?gen=terrain&v=21.8&base=10&f=slope:5,115_gap:1.5_roll:1.5,45,job=pump_gap:1.2_roll:2.5,35,job=absorb_gate:0.9,-5_gap:1.8_roll:1.8,50,job=pump`
  If you find a clearer syntax that keeps links short and readable, propose it before building.
- **JSON spec:** `{gen: "terrain", v, base, w, f: [{kind: "roll", h, l, a?, job?}, {kind: "slope", p, r}, {kind: "gap", s}, {kind: "gate", dt, dx, gw?}]}`.
- **Canonical spec, map hash, `genVersion`:** as for Slalom. The same spec gives the same course and hash; link → parse → link gives the same canonical spec.
- **`swish.v2`:** `generators()` lists `"terrain"` with its keys, ranges and templates; `describe`, `load` and `link` accept terrain specs.

### Templates (ready-made specs on the screen and in `generators()`)
| Template | Spec |
|---|---|
| **Full 3 rolls** | `v` 21.8, `base` 10: `slope:5,115` · `gap:1.5` · `roll:1.5,45,job=pump` · `gap:1.2` · `roll:2.5,35,job=absorb` · `gate:0.9,-5` · `gap:1.8` · `roll:1.8,50,job=pump` |
| **Rollers row** (control) | `v` 20, `base` 5: six × (`roll:0.75,22.5,job=pump`) back to back. Skill Run's rollers, which can't be seen from the race camera |
| **Breakover pair** | `v` 22, `base` 10: `gap:2` · `slope:16,80` (rolling) · `gap:3` · `slope:10,60` · `gap:2` · `slope:16,30` (sharp) · `gap:3` |

## Part 3: the report
`swish.v2.report(spec, {speeds?})`, and a **Report** button on the Terrain screen that shows the same tables. `speeds` defaults to `[v]`; any list of entry speeds is allowed.

### Static values (per feature, no ride)
- **Steepest fall** counting the pitch, along the course and across the width. A warning above 20°.
- **Roll:**
  - **real top**: whether the bump is steep enough to stop the ground climbing, so the game's pump window opens. For a symmetric roll: tan(pitch) · l / (π · h) ≤ 1. Report the value, and a warning if > 1.
  - **crest radius**;
  - **standing and crouched takeoff speeds**: the lowest speed at the crest at which a rider standing with no input, and a rider crouched and held, leaves the snow. Find them by riding.
- **Slope:** the transition radius, the change in pitch, and the expected peak load at `v` (1 + v²/(g·r) for a compression, below 1 for a breakover).

### Ride styles (every style, from the spawn, at each entry speed)
Every style steers to gates the way the scripted carver does today: it turns toward the next gate when its skis are on the snow, and it can't change direction in the air. Its steering is as weak as the game makes it while crouched.

| Style | Crouch input |
|---|---|
| **none** | no crouch ever |
| **hold** | crouched from the first tick to the finish |
| **pump** | crouched everywhere except a release on every roll at the best moment of the game's pump window (0.12 s after it opens), then crouched again 0.15 s later |
| **absorb** | crouched everywhere; on every roll, hold through the top and release where the backside turns from convex to concave, then crouch again 0.15 s later |
| **pop** | crouched everywhere; on every roll, release at the top (when the pump window opens), crouch again at the top of the arc, at least 0.15 s before touchdown |

**Per feature, per style:**
- time across the feature (from its start to the next non-gate feature's start), speed in and out;
- air time and the takeoff speed of every takeoff;
- landing grade and impact;
- pump windows opened and used;
- gates: passed or missed, and the margin;
- the load (0.1 s average): its peak, and its biggest change in any 0.2 s.

**Per style:** total time, official time (with gate penalties), crashes.

### The measured job of each roll
For each roll, ride the course **five more times**: the **pump** style everywhere, except on this roll, where each of the five styles is used in turn. The **winner** is the style with the lowest **official time from this roll's start to the finish**, which counts the speed it carries and the gates it makes or misses.
- Report the five times and the winner.
- If the roll has a `job` and the winner is a different style, **flag it** ("job mismatch: expected absorb, pop wins by 0.12 s").

### Output
- `report` returns JSON: static values, a styles × features table, and the per-roll winners and flags.
- The screen shows two compact tables: per feature, the static values and the winner; per style, total and official time.
- A report on a template with three rolls at one speed should take well under 3 s. Report the time it takes.

## Part 4: run log and export
- `context.map.gen` carries the canonical terrain spec and `genVersion`.
- `exportMap` of a terrain course has the `features` list in the format Full 3 already uses: `id`, `type`, `section`, key points as distance and z. Rolls: start, the game's top, the visible crest, end, height, length. Slopes: start, end, radius. Gates as today.
- Run-log events inside a feature carry `feature: "<id>"`, as on Full 3.
- The segment summary gets a `terrain` block, one entry per feature: time, speed in and out, air, landings, pump windows used, gates.

## Acceptance (relative checks on your machine; report every item)
1. **Nothing else moved:**
   - every fixed map keeps its hash;
   - every Slalom ladder and a jitter spec (v 17, t 1.6, m 1.25, jt 0.3, ja 0.4, seed 7, n 12) keep the same hash as on the build you started from;
   - these keep the same final hash: Slalom ladder `v20-r20` scripted, Turn lab `p14` straight, Wall lab `ch20` (no keys, σ 1), and the scripted rides of Full 1, Full 2 and Full 3.
2. **Rename:** the area shows "Custom maps" with "Slalom" and "Terrain". A `?gen=slalom` link from before still loads the same course.
3. **Determinism:** each template built twice gives the same hash; link → parse → link gives the same canonical spec.
4. **Roll statics** on `base` 5 (report the values):
   - `roll:1.5,45`: real-top value ≈ 0.84; standing takeoff at the crest ≥ 24 m/s.
   - `roll:2.5,35`: ≈ 0.39; standing takeoff ≈ 16–17 m/s; crouched none up to ≥ 26 m/s.
   - `roll:0.75,22.5`: ≈ 0.84.
   - `roll:0.5,40`: > 1, so a warning.

   These match what Full 3 measured (roll A: standing takeoff 24.4–27.3 m/s; roll B: from ~16 m/s standing, none crouched to 27.7).
5. **Slope:**
   - Breakover pair at 22 m/s: the standing rider (style **none**) leaves the snow on the sharp breakover (r 30) and not on the rolling one (r 80). Report the air times.
   - A compression `slope:5,40` from 15° at 22 m/s: the peak load is within 10% of 1 + v²/(g·r).
6. **Report on "Full 3 rolls"** at 20 and 22 m/s: the full tables and the winner on each roll. Expected, from Full 3:
   - on rolls A and C, pump wins;
   - on roll B, a flight costs the gate at 0.9 s.

   Report whether pop or absorb wins on B, and any job mismatch.
7. **Report on "Rollers row"** at 20 m/s: each roll has a real top, and pump wins on each roll.
8. **Errors:** `roll:5,45` (h out of range) and a `slope` with no room for its transition each give a message that names the feature, the key and the range.
9. **Screen:** with `verify_game_runtime`:
   - the Terrain fields: top-level keys, the feature list with add / remove / move up / move down, the templates;
   - Ride, Copy link and Report;
   - one report table showing.
10. **Report speed:** the time `report` takes on "Full 3 rolls" at one speed.
11. **Stills (shot mode):** "Full 3 rolls" from the spawn, and "Rollers row" from the spawn, each with `camHeight` 12, `camDist` 8, `camLookTime` 0.3 as a shot-only overlay.

**Stop there and report.** Claude then sweeps shapes through `swish.v2.report`, and the player rides candidates from links.

## Out of scope (later steps)
- `kick` (built kickers with automatic landing calibration) and `side` (sidehill): step 2.
- `und` (background undulation) and an automatic course composer: step 3.
- Bends, berms, trees, any physics, camera or display change, and every fixed map.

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

For this prompt: the rides, hashes and reports in Node; the screen in one `verify_game_runtime` pass (item 9); the two shot-mode stills. Add a check group **"Terrain generator"** with items 2–8 as checks.

## After publish (Claude, not the AI)
- `swish.checks()` and the Terrain generator group.
- Sweeps through `swish.v2.report`: roll height × length × speed, gates after rolls, breakover radii. The results go into `map-building.md` as lessons, and into the hills for Full 3 v2.
- Links for the player to ride and rate.

## Decisions during the build (2026-12-13, answers to the AI's question)
1. **`dx` is the gate's centre** (m, + = the rider's right). That's the simplest to read on a link.
2. **The "Full 3 rolls" template is corrected** to match Full 3 after phase 2g.1: the gate's centre is 7.5 m to the right, 20 m past roll B's crest. With `dt` measured at `v` (21.8 m/s): `gate:0.92,7.5` (it was `gate:0.9,-5`, a mistake in this prompt).
3. **The measured job: the other rolls are ridden with their expected job, not pump everywhere.** When measuring one roll, ride every other roll with its `job` style if it has one, else pump; on this roll, try each of the five styles. That way a mistake on another roll (pump flying B and missing its gate) can't decide this roll's winner. The report says which baseline it used. After that, if a roll's measured winner differs from its `job`, flag it as before.
4. The absorb style keeps its rule (release where the backside turns from convex to concave). On Full 3's roll B that is ~8.75 m past the crest, beyond the 5 m that phase 2g.1 found safe.
5. **`job=absorb` is satisfied by absorb or hold** (user, 2026-12-13, on Claude's advice). An absorb roll never throws a crouched rider, and after the top no pump window is open, so the release at the inflection gains nothing over staying crouched (Full 3 rolls at 21.8 m/s: hold 10.25 s, absorb 10.26 s, from B to the finish). Both keep the rider on the snow, which is the skill. No flag when the winner is hold on a `job=absorb` roll; the report still shows both times. B stays as it is (making the release pay would need a physics change, out of scope).

## AI report (2026-12-13, build `phase-2i`), reviewed by Claude, not yet verified on the published build
- **Done:** the Terrain generator (`roll`, `slope`, `gap`, `gate`, run-in, run-out, finish, links, canonical spec, hashes, `base` auto = 8° / 10° / 15° / 20° for the four terminal speeds).
  - Errors name the feature, the key and the range.
  - The five ride styles; `swish.v2.report` takes ~0.2 s on "Full 3 rolls" at two speeds.
  - A `terrain` block and feature tags in the run log.
  - The "Custom maps" rename, with Slalom and Terrain tabs; the Terrain card (fields, feature list, templates, Ride, Copy link, Report).
  - Help and glossary; the check group "Terrain generator" (2i.1–2i.5).
- **Statics:** the four rolls match the expected values. The sharp breakover throws the standing rider and the rolling one doesn't. Compression load 2.24 g vs 2.23 expected.
- **"Full 3 rolls" at 21.8 m/s** (raw / official s):
  - pump 17.42 / 20.42 (0.58 s of air on B, gate missed by 1 m);
  - pop 18.05 / 21.05 (0.79 s, missed by 3.48 m);
  - absorb 18.67 / 18.67 (gate passed, 2.99 m inside);
  - hold 18.58 / 18.58 (passed, 3.0 m inside);
  - none 22.78 / 22.78.
- **Measured winners:**
  - A: pump, by 0.27 s;
  - C: pump, by 0.14 s;
  - B: hold, 10.25 vs absorb 10.26 s; pump on B costs 13.00 s and pop 13.28 s. Counts as absorb (decision 5).
- **Rollers row:** pump wins all six, by 0.05–0.13 s.
- **Before / after:** all 21 values are unchanged on the AI's machine: 11 fixed maps (Full 3 `0c9235a4`), the 3 Slalom ladders and the jitter spec, and 6 reference rides (Full 3 scripted `4118df91`, 69.45 s).
- **Stills** were taken as preview screenshots only: `?shot&map=full-3&ride=scripted&at=22.33` and `at=25.51`. From roll A's top, B's rise is hard to read about 84 m out, mostly through the fences; from B's crest the gate reads as "turn now".
- **Not done:**
  - `swish.checks()`, so check 2i.4 hasn't run;
  - the Rollers row still;
  - the AI also lists "a bot performance baseline" and "the ski-gap measurement after landings", which this prompt doesn't ask for.

## Verified by Claude on the published build (2026-12-13, machine `6d935606`, user's Chrome)
- **`swish.checks()`:** 236 checks, 234 pass, 0 fail, 2 skipped (the two Wall steer checks with no reference on this machine). Custom maps 35/35, Full 3 8/8, Terrain generator 5/5.
- **Map hashes:** Full 3 `0c9235a4`, Full 2 `aafe3890`, Skill Run `ca29f964`, Slalom Ladder `54542a7d`.
- **`swish.v2.report`**, each template at its own `v`. The report has no `overlay`, so it ran on the user's saved tuning ("My tuning – 2 changes": `steerCarveCap` 1.2, `skidGrip` 16).
  - **Full 3 rolls** (357 ms):

    | Roll | Real top | Crest R | Standing takeoff | Crouched takeoff |
    |---|---|---|---|---|
    | A 1.5/45 | 0.84 | 68 m | 26.0 m/s | none to 36.9 |
    | B 2.5/35 | 0.39 | 25 m | 15.7 m/s | 29.4 m/s |
    | C 1.8/50 | 0.77 | 70 m | 26.4 m/s | none to 36.6 |

    The compression into 5° (r 115) peaks at 1.42 g.
    - **Per style** (raw / official s): pump 17.41 / 20.41, pop 17.82 / 20.82, hold 18.57, absorb 18.68, none 22.78. Only one warning: pump leaves the snow on B (0.58 s).
    - **Measured winners:** A pump by 0.25 s; B hold by 0.02 s over absorb, no flag; C pump by 0.14 s.
    - The baseline line is shown. Matches the AI's numbers within 0.03 s, except pop (17.82 vs 18.05), probably the tuning.
  - **Rollers row** (347 ms):
    - each roller: real top 0.84, crest R 34 m, standing takeoff 18.5 m/s, crouched 34.7;
    - per style: pump 11.38, pop 12.03, hold 13.37, absorb 13.52, none 15.60 s;
    - pump wins all six rollers, by 0.05–0.13 s.
  - **Breakover pair:**
    - rolling (r 80): liftoff 27.5 m/s, so no air at 22;
    - sharp (r 30): liftoff 16.8 m/s, so the standing rider flies;
    - the compression r 60 peaks at 1.82 g.
- **Stills** (shot mode, `camHeight` 12, `camDist` 8, `camLookTime` 0.3), local in `docs/screens/terrain/`:
  1. **Rollers row from the spawn:** the six rollers can't be read on the snow; only faint waves in the fences show them. This confirms why the rollers row was dropped.
  2. **Full 3 from roll A's top:** B's gate is two small red flags far ahead, right of centre. B's rise is hard to read.
  3. **Full 3 from B's crest:** the gate is large, about 20 m ahead and clearly right. It reads as "turn now".
- **Open:**
  - `report` has no `overlay` key and runs on the live tuning. Sweeps need the defaults, or an explicit tuning. Ask for `report(spec, {speeds, overlay})` in step 2, or reset "My tuning" before sweeps.
  - B's standing takeoff is 15.7 m/s, a little under the 16–17 the prompt expected. That's harmless.
