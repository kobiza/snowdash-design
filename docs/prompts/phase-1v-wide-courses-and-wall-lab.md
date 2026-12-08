# Swish Run — Phase 1v: Gates Across the Path, Room to Finish, and a Wall Lab

This prompt is self-contained. Build on the latest published build (phase 1u). Build label: `phase-1v`.

**One job: course layout.** That means a gate rule that works in any direction, a new layout for the 12 fast-entry Berms cells, and a new two-cell map. No physics, display or bot-logic change.

## Why
1. **The fast-entry Berms cells cut the turn short.** The player rode them and said the bounds and the finish "enter into the curve", and that this is "limiting and a bummer".
   - The cause is in the map export (Berms `1773b163`). A gate is passed only when the skier crosses a line of constant z while moving +z (downhill).
   - A 90° turn ends moving across the hill, so the exit gate had to sit at 60° and the finish at 70°.
   - The map is only 76 m wide (x −38…38). The fe26 turn ends at x ≈ +16, so the run-out has about 22 m: under a second at 26 m/s.
2. **The player wants to see the wall's own line.** Phase 1u added `surfaceSteer`: the snow's sideways push turns the path.
   - The player wants tall walls that build up and fade out gradually, like a mountainside.
   - A rider who doesn't press should climb, turn and come back down, not fly off a cliff.
   - Claude will compare that line with a Newton calculation (a point mass on the same surface), and the player will then ride it for fun.
   - Today's walls end at 45° and 2–3 m high, so the physics never gets room to act.

## 1. Gates and finish lines in any direction
- A gate gets an optional **direction** `dir`: the heading of travel it expects, using the map's heading convention (0 = +z, positive toward −x).
- The gate line is perpendicular to `dir` through the gate centre. A pass means:
  - the skier's centre crosses that line;
  - it moves with a positive component along `dir`;
  - it is within width/2 of the centre.
- **A gate without `dir` behaves exactly as today.** Firm: every existing gate on every map gives the same pass, time and hash.
- The finish line is a gate too: it may get a `dir` and a width.
- Map export: each gate lists `dir` (default 0) and its two poles, placed perpendicular to `dir`.
- The minimap and the on-screen gate poles follow `dir`. That's display only.

## 2. Fast-entry Berms cells: a new layout
Change only the 12 `fe…` segments. **The 12 original segments (f14 / f18 / f22 × 0 / 15 / 30 / 45) must not change in any way.**
- **Keep:** the spawn, the descent, the transition, the turn (90° to the left at radius v²/28), the banks and the wall top with its shelf and back bank.
- **Gates:** entry at 0° (as now), apex at 45°, and **exit at 90°** (the end of the arc), each with `dir` along the path at that point. Firm: 90° exit. Flexible: the apex at 45° ±5°; say what you chose.
- **Run-out:** after the exit, the course continues across the hill, out of the bank, for **3–4 s at the exit speed**. That's about 70 m at fe22, 85 m at fe26 and 100 m at fe30 (flexible ±15%). The floor stays at the cell's base pitch, with no cross bank.
- **Finish:** a line across the run-out with `dir` along it (heading −90°, across the hill toward +x), **width ≥ 30 m**. A rider who ran wide still finishes, and the wide rider is slower.
- **Bounds:** wide enough that no line through the cell, including one over the wall top and back from the back bank, gets within 20 m of a bound before the finish. That probably means about x −60…+160.
  - The heightfield grid may grow, but only by whole cells (0.75 m) on each side, so no existing grid point moves. Firm: the 12 original rides keep their hashes.
  - If one map-wide bound can't do that, give each segment its own bounds; say which.
- **Scripted line and bots:** re-plan the scripted line for the new gates, with the same style and rules.

## 3. New map: Wall lab (`wall-lab`), two cells only
A physics bench like the Turn lab, with walls tall enough to show the surface push.
- **Firm for every cell:**
  - each wall builds up and fades out gradually (no step, no edge);
  - no cliff and no drop anywhere: over every wall top, a rounded top, a level shelf ≥ 8 m wide, then a soft back bank (≤ 20°) that returns the rider;
  - riding over the top costs time only;
  - every gate and finish has `dir`;
  - wide bounds (20 m clear of any line, as in §2);
  - frozen geometry.
- Map card text (question / tests / layout / how to use / look for), as on other maps: **"Does the snow's push bend your line the way physics says, and does that feel good?"**

**The wall profile (both cells).** Make it a quarter-pipe section: a circle arc of radius **10 m**, from 0° at its foot up to **75°** at its top.
- At 60°: 5.0 m high, 8.7 m out from the foot.
- At the 75° top: 7.4 m high, 9.7 m out.
- Then the rounded top, the shelf and the back bank.
- Firm: 75° ±3° at the top, and a smooth tilt all the way (refine the grid locally if needed).
- Flexible: the 10 m radius (8–12); say what you chose.

### Cell `ch20`: the channel (straight)
- A straight run down the fall line. Base pitch 10°, flat across, floor 12 m wide (x −6…+6).
- On the +x side, the wall profile starts at x = +6. On the −x side, a low soft bank: 15°, 2 m high.
- **Along z:** no wall for the first 30 m. Then the wall grows to full height over 40 m (scale the height smoothly, 0 → 1), stays full for 150 m and fades out over 40 m. Then a 60 m run-out and the finish (across the fall line, width ≥ 30 m).
- **Spawn:** x −2, on the floor, 15 m (along z) before the wall reaches full height (it reaches the wall foot about 0.8 s later, at full height), **20 m/s, heading −30°** (toward the wall).
  - Spawn speed and heading come from the segment. The existing `start {speed, heading}` override still works on this cell; Claude varies it after publish.
- No gates between the spawn and the finish.

### Cell `bw26`: the bowl turn
- **Spawn** on a 4° floor, 30 m before the turn, at **26 m/s**, straight down (heading 0). There's no descent: speed comes from the spawn, so `start {speed}` sets the entry speed.
- **The turn:** 90° to the left, lane centre radius **24 m**, lane 6 m wide and flat across (0° bank).
  - The wall profile starts at the outside edge of the lane (radius 27 m).
  - It builds up over the first 15° of the arc, stays full to 75°, and fades out over the last 15°.
- Gates (with `dir`): entry at 0°, apex at 45°, exit at 90°. Width 10 m each, measured across the lane and up the wall, so any height on the wall counts.
- After the exit: a run-out across the hill of 3–4 s at the exit speed, then the finish (width ≥ 30 m).
- The point of this cell: at the balanced angle tan θ = v² / (g·R), with R measured at that height, a rider holds the wall with no key.

  | Speed | Balanced angle | Height | Radius |
  |---|---|---|---|
  | 22 m/s | ≈ 54° | 4.2 m | 35 m |
  | 26 m/s | ≈ 62° | 5.4 m | 36 m |
  | 30 m/s | ≈ 68° | 6.3 m | 36 m |

  So speed picks the height, and all three are below the 75° top.

## 4. API
- `swish.surfaceAt({map, x, z})` returns `{y, normal: [nx, ny, nz]}`. These are exactly the values the sim uses, including features, refined cells and the wall profiles.
  - Claude uses it to compute the Newton line independently of the sim.
- Map export: each new feature (wall profile, channel, bowl) lists its parameters.
- `swish.listMaps()` shows `wall-lab`, and the scripted line exists for every cell. On `wall-lab` the scripted line is **no keys**: that cell is about the free line.

## 5. Acceptance (relative checks on your machine)
1. **Nothing else moved.** These give the same final hash before and after your change:
   - the 12 original Berms scripted lines;
   - Turn lab p14 straight (10 s);
   - Slalom ladder v20-r20 scripted;
   - Rollers v12-h0.75 scripted;
   - one Tempo ladder and one Arc track scripted cell (your choice).

   Every map except Berms keeps its map hash. Report Berms' new hash.
2. **Gates in any direction.** On fe26-30, the scripted line passes entry, apex, exit (at 90°) and the finish.
   - A ride that never turns (no keys after spawn, `surfaceSteer` 0) passes no exit gate and no finish, and doesn't hit a bound.
   - A test with a gate of `dir` 90: crossing it moving −x counts, and crossing it moving +x doesn't.
3. **Room to finish.** Per fe row, on the 30° cell, report:
   - the time from the exit gate to the finish (3–4 s);
   - the smallest distance to any bound on the scripted line and on the no-key ride.
4. **Wall lab, two key rides per cell, no keys, `surfaceSteer` 0 and 1** (four rides on `ch20`, four on `bw26`). Per ride, report:
   - the highest point on the wall (height, the wall angle under the skis there, time);
   - whether the skier goes over the top;
   - where the skier leaves the wall (or "stays");
   - the time to the finish (or "no finish").

   Give a shot-mode still at the highest point of `ch20` at σ 1 and of `bw26` at σ 1.

   What we expect (flexible, just report):
   - At σ 0, both cells go straight up the wall and over the top, and come back from the back bank.
   - At σ 1, `ch20` climbs to about 4–5 m and comes back to the floor.
   - At σ 1, `bw26` settles near 5 m up the wall through the turn.

**Stop after §5.4 and report.** Claude then runs the speed and heading grid, the Newton comparison and the bots, and the player rides it. The full grid of cells comes in a later prompt.

## Out of scope
- Physics changes. The default of `surfaceSteer` stays 0.
- New cells beyond `ch20` and `bw26`, and changes to the 12 original Berms cells.
- Display beyond the gate poles and the minimap.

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

For this prompt:
- §5.1–5.3 are relative checks and short reports in Node.
- §5.4 is eight rides in Node plus two shot-mode stills.
- `verify_game_runtime`: one look at the map list (Wall lab shows) and at one gate with `dir` on screen.

## Decisions during the build (2026-12-07, answers to the AI's questions)
- Accepted: fe cells moved 20 m to +x (the left grid edge can't move without changing the 12 original rides); run-outs 64 / 75 / 87 m (exit → finish 3.8 / 4.1 / 4.4 s); Berms `891a35e7`, 3.1 s to build in Node; grid 0.5 m on Wall lab; bowl gates 15.7 m from the lane's inner edge to the wall top (not the shelf); channel finish 255 m wide.
- The sim's 1 m normal stays. It reads the 75° top as 62.6° (channel) and 67.8° (bowl); `surfaceAt` returns exactly what the sim uses.
- Bowl: both no-key rides went over the top and crashed on the shelf (the 15° build-up and fade made the shelf fall 9.6 m over ~10 m). They met the wall at ~24° because the lane is a plain arc. Fix:
  - build the wall up along the approach and fade it along the run-out, so no part of the top or shelf falls more steeply than 20°;
  - an entry and an exit transition curve, with curvature ramping from 0 to 1/24 m (about 25° of the turn each), and the 24 m arc in the middle, still 90° in total.
  - Expectation changed to "report, don't tune": the free rider may swing up and back down rather than settle.
