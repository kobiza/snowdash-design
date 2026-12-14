# Swish Run — Phase 2c: Maps V2, the Slalom Generator and Slalom Ladders

This prompt is self-contained. Build on the latest published build (after phase 2b). Build label: `phase-2c`.

**One job: a new Maps V2 screen with one map generator, Slalom, including runs made of stages (ladders).** The game builds a slalom course at runtime from a few numbers (a *spec*). The same spec opens from the screen, from a URL, or from `swish`. No physics, bot, HUD or other map change. The existing maps stay exactly as they are.

## Why
Our test maps were built as fixed grids. Some cells test nothing, some are past what anyone can ride, and changing one number means a new build and a new map. From now on, every map tests **one technique we chose on purpose**. It varies that technique along the axes we care about (speed, spacing, offset…), at **difficulty levels** we can name and tune.

A generator gives us that without a build per case:
- the player picks a level (Easy / Medium / Hard) or sets the numbers;
- Claude sweeps hundreds of specs through `swish` after publish and calibrates the levels;
- a short URL shares any case ("ride this one").

A spec is about ten numbers, so there is no map data to store. The map is rebuilt from the spec, deterministically.

Slalom comes first because it is the simplest: gates on a plane, no special terrain. Pump, landings and berms follow later as their own generators, in their own prompts.

## Goal
A player opens **Maps V2**, picks **Slalom**, chooses **Easy**, **Medium** or **Hard** (or **Custom**), and presses **Ride**. They get a clean slalom whose difficulty matches the label at any speed. "Medium at 14 m/s" and "Medium at 20 m/s" should feel equally hard, because difficulty is set relative to the physics, not in metres.

## Part 1: the slalom spec
Every number below is **firm** in meaning. Defaults and ranges are **flexible**: say what you chose.

| Key | Meaning | Default | Range |
|---|---|---|---|
| `v` | Target speed at the first gate and along the course (m/s) | 17 | 10–26 |
| `t` | Time between gates at `v` (s). Spacing along the slope = `v`·`t` | 1.6 | 0.9–3.0 |
| `m` | Line margin: radius of the line the rider must ride ÷ the tightest clean carve radius at `v` (see below) | 1.25 | 0.7–3.0 |
| `w` | Gate width (m), pole to pole | 4.5 | 2.5–8 |
| `n` | Number of gates | 10 | 4–30 |
| `slope` | `auto` (calibrated, below) or a fixed pitch in degrees | auto | 4–15° |

**The line and the margin (firm):**
- Gates alternate left and right of the fall line by a lateral offset `a`. The generator solves `a` from `m`; `m` is the input, not `a`.
- The rider's line goes through every gate **on the inner side**, 0.5 m inside the inner pole. The "line radius" `R_line` is the radius of the round arc (a sine-like line) that passes those points at spacing `v`·`t`.
- The tightest clean carve radius at `v` is `R_lim = max(v² / carveGrip, v / steerRate)`, read from the **live config** (on today's defaults ≈ v²/20: 14.45 m at 17 m/s).
- Then `m = R_line / R_lim`. Below 1.0 the line can't be carved cleanly at `v`, so the rider must skid, slow down or miss.
- If `m` can't be reached at the given `t` and `w` (the offset would be too small or too big to make sense), clamp it, and show the reached `m` with a note. Never fail silently.

**Slope (`auto`):** one pitch for the whole course, chosen so the game's existing scripted carver, riding the line above, **holds `v` within ±1 m/s** from gate 1 to the last gate. Cap 4–15°. If it can't, use the nearest cap and show the speed drift. Calibrate the slope when the spec is built (a short headless sim). Cache the result by spec.

**Difficulty levels (firm idea, flexible numbers):** a level is a named set of `t` and `m`. Speed and the rest stay the player's choice. Put the table in the config schema (group **Maps V2**, `kind` design), so we can retune it without a build:

| Level | `t` (s) | `m` |
|---|---|---|
| Easy | 2.0 | 1.6 |
| Medium | 1.6 | 1.25 |
| Hard | 1.3 | 1.05 |

These are first guesses. Claude will calibrate them after publish against riders with human timing.

**Stages (ladders):** one run can be made of stages, where each stage changes the difficulty. We use them to find where the limit really is, for a human and for a script, and whether difficulty rises as a slope or falls off a cliff. On today's physics a turn can't go wrong (the steering cap keeps it at the grip limit, with no skid), so the break may be sudden.
- A new optional key, **`stages`**: a list of stages. Each stage has `n` (gates in the stage) and may override `t`, `m` and `v`. Anything a stage doesn't set comes from the top-level spec. `w` stays the top-level value for the whole run.
- No `stages` = a single-stage course, built exactly as described in this prompt.
- **Inside a stage:** gates, offsets and spacing built from that stage's `v`, `t`, `m` and `w`, as for a single-stage course.
- **Slope per stage (`auto`):** each stage gets its own pitch, calibrated as above but over that stage's gates (hold the stage's `v` within ±1 m/s). Caps 4–15°.
- **Between stages:** the pitch changes smoothly over **≥ 15 m** (no kink, no bump that lifts a rider at 23 m/s). Leave one gate interval of plain snow at the new stage's spacing, so the scripted rider can settle. The left/right alternation carries on across stages.
- One spawn (run-in at the first stage's `v`), one finish. The course width is set by the largest offset `a` of any stage. Missed gates: the run goes on.

**Three ready ladders.** Each moves one number and holds the others, so we can tell what broke the rider. `w` 4.5 m, **5 gates per stage**:

| Ladder | Changes | Held | Stages |
|---|---|---|---|
| **Load** | `m`: 2.0, 1.67, 1.43, 1.25, 1.11, 1.0, 0.91 | `t` 1.6 s, `v` 17 m/s | 7 |
| **Tempo** | `t`: 2.0, 1.7, 1.4, 1.2, 1.0 s | `m` 1.43, `v` 17 m/s | 5 |
| **Speed** | `v`: 14, 17, 20, 23 m/s | `t` 1.6 s, `m` 1.43 | 4 |

On **Speed**, with `t` and `m` held, the side offset barely changes with speed (it scales with `m`·`t`², not with `v`). Only the spacing grows. So this ladder asks one clean question: does speed alone make it harder?

## Part 2: the course
- **Start:** the clean start used on every map. Spawn at `v`, heading toward gate 1, on a straight run-in of ≥ 1.5 s at `v`. The first input only starts the run.
- **Gates:** `n` alternating gates (red/blue as today), width `w`, spacing `v`·`t` along the slope, offsets `±a`. Every gate is crossed along the fall line.
- **Finish (firm):** a line **across the fall line, parallel to the start line**. It sits 1.5 s at `v` after the last gate and spans the **full course width**, so every rider who comes down crosses it, wherever they are.
- **Course width:** the snow and bounds extend at least `a` + 15 m on each side of the fall line. No orange net closer than that.
- **Terrain:** a perfect plane at the slope. No rollers, trees or rocks. Use the existing slalom look (snow, poles, sky).
- **Map id and hash:** id `v2-slalom`. The map hash comes from the **canonical spec** (the keys in a fixed order, numbers rounded to 0.01) plus a generator version `genVersion` (start at 1; raise it whenever the generator's output changes). The same spec gives the same hash on every load; a different spec gives a different hash.

## Part 3: the Maps V2 screen
- A new screen, **Maps V2**. Open it from a **Maps V2** button on the **Maps** screen, at the top of the list. Esc returns to Maps.
- It lists the generators. Today only **Slalom** (more cards come later; no placeholders).
- **Slalom card:**
  - level buttons **Easy / Medium / Hard / Custom**. Custom opens the six spec fields with their ranges; changing any field switches to Custom.
  - a **speed** field, `v`, always visible, since a level doesn't set it.
  - a derived-values line, updated live: spacing (m), offset `a` (m), `R_line`, `R_lim`, reached `m`, slope (° or "auto: calibrating…"), expected course time.
  - buttons **Ride** (load the course in the waiting state) and **Copy link** (copy the URL below).
  - a fourth row, **Ladders: Load / Tempo / Speed**. Each loads its fixed spec and shows the stage table (`n`, `t`, `m`, `v`, and the reached slope and offset `a` per stage), with the question **"Where do you start missing?"**
- **Map card** (the info panel every map has), generated from the spec:
  - **question:** "Can you carve this rhythm at this speed?";
  - **technique:** carving, one turn per gate;
  - **recipe:** "Start each turn early enough that your arc passes just inside the next inner pole; one press per gate; no skid";
  - the spec and the derived values;
  - the level's name.

## Part 4: URL and `swish`
- **URL (firm):** `?gen=slalom&v=17&t=1.6&m=1.25&w=4.5&n=10&slope=auto`. Works with `?dev` as well. Missing keys take the defaults. `level=easy|medium|hard` may replace `t` and `m`. `ladder=load|tempo|speed` loads a ready ladder. Any staged spec has a compact `stages` value: stages separated by `_`, each `n-t-m-v`, an empty field taking the top-level value (e.g. `stages=5-1.6-2.0-_5-1.6-1.67-`). Opening the URL loads the course straight into the waiting state. An invalid value shows a short message that names the key and its range, then opens Maps V2 with the valid part filled in.
- **`swish.v2`:**
  - `swish.v2.generators()` returns `["slalom"]` with each generator's keys, defaults, ranges and levels.
  - `swish.v2.describe(spec)` returns the canonical spec, the derived values (above), the map hash and `genVersion`. No load.
  - `swish.v2.load(spec)` loads it like Ride and returns `describe`.
  - `swish.v2.link(spec)` returns the URL.
- **The generated map works everywhere a map works:** `swish.exportMap('v2-slalom')` exports the current spec's map. `listMaps()` includes it with its hash. `simulate`, `scriptedRun`, replay, Watch links and run specs (`swishRun`) take a map given as `{gen: "slalom", …spec}`. A run spec with a list of specs runs them all, with no screen.
- **Run log:** `context.map` carries `gen` (the canonical spec), `genVersion` and the level name (or "custom"). The segment summary adds a `v2` block: `t`, spacing, `a`, `R_line`, `R_lim`, `m`, slope, gates passed, finished.
- **Staged runs:** `context.map.gen` carries the full spec with its stages and the ladder's name. The run log gets a **`stages`** block, one entry per stage (`id` = `s1`, `s2`…): `tStart`, `tEnd`, `time`, `speedIn`, `speedOut`, `minSpeed`, `maxSpeed`, gates passed/total, carve and skid time, `usedMargin`, crashes, plus the stage's `t`, `m`, `v`, the reached `m`, offset `a` and slope. `simulate` and `scriptedRun` take `start: {section: "s4", speed?, to?}` to start on the line at stage 4. `swish.v2.describe/load/link` accept `stages` and `ladder`, and `swish.v2.generators()` lists the three ladders with their specs.

## Checks (headless)
Add one group, **Maps V2**, to `swish.checks()`:
1. Same spec, twice → same map hash and the same scripted ride hash.
2. Spec → `link` → parse → same canonical spec and hash.
3. Easy, Medium and Hard at `v` 14, 17, 20 (9 specs): the reached `m` and `t` match the level within 0.02. Course width ≥ `a` + 15 m on each side.
4. Easy at `v` 14, 17 and 20: the scripted carver passes every gate and **crosses the finish line**, with speed at every gate within ±1 m/s of `v` (slope `auto`).
5. An invalid spec (`v` 40) → a clear error naming `v`, and no crash.
6. **Report only:** Medium and Hard at 14 / 17 / 20: gates passed, finished, skid time, speed drift.
7. Each ladder built twice → same hash. Ladder → `link` → parse → same canonical spec and hash.
8. Each ladder: the reached `m` and `t` per stage match the table within 0.02. Stage joins: the pitch never changes by more than 1° per 3 m, and the scripted carver never leaves the snow at a join.
9. **Report only:** the scripted carver on each ladder from the spawn. Per stage: gates passed, skid time, `usedMargin`, speed in and out, slope.

## Out of scope
- Other generators (pump, landing, berm, tempo patterns), uneven rhythms, jump ladders (a later prompt in the same pattern), penalties on ladders, seeds.
- Any change to existing maps, their hashes, baselines or checks, physics, bots or HUD.
- Calibrating the levels against human riders. Claude does that after publish.

## Done when
- Maps V2 opens from Maps, Slalom builds from a level or a custom spec, and Ride and Copy link work.
- The URL and `swish.v2` give the same map and hash as the screen.
- The three ladders open from the Slalom card and from the URL, and ride from the spawn to the finish, with the `stages` block in the run log.
- The Maps V2 check group passes (items 1–5, 7, 8), and items 6 and 9 are reported.
- Every existing map keeps its hash (relative check: `listMaps()` before vs. after).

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

## After publish (Claude, not the AI)
- Scripted carver on the ladders, defaults vs. variant B (`steerCarveCap` 1.3, `skidGrip` 14), per stage: is the break a cliff at `m` ≈ 1 or a slope?
- Agent players with human reaction delays on Tempo: the stage where each tier starts missing.
- The player rides each ladder and presses `L`. Compare where the player, the players and the script break, and turn it into the Easy / Medium / Hard numbers.
