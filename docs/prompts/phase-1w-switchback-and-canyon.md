# Swish Run — Phase 1w: A Switchback and a Canyon on the Wall Lab

This prompt is self-contained. Build on the latest published build (`bug-2`, which adds the Newton reference in Node). Build label: `phase-1w`.

**One job: two Wall lab cells.** The bowl `bw26` becomes a switchback `sb26`, and a new canyon cell `cn20` is added. No physics, display or bot change.

## Why
The player wants to ride a tall banked turn with no key and stay on the wall: speed holds you against the side, and the line you ride shows the physics.

Phase 1v's bowl `bw26` didn't do that. Claude compared it with a Newton point mass on the same snow (`swish.surfaceAt`). **The game and Newton agree, and both fly over the top**, so it's the shape, not the sim:
1. **The flat lane.** The lane was 6 m wide and flat across. A rider who doesn't press goes straight, feels no tilt for 3 m and meets the wall foot at 24° and 21.6 m/s. That's far too steep an angle into a 7.4 m wall.
2. **The turn was shorter than the wall's swing.** A rider in a quarter pipe of radius r swings up and back in about 2π√(r/g): ~6 s for r = 10 m. The 90° turn lasted ~2.5 s. A turn that comes on faster than the swing kicks the rider up the wall instead of letting them ease in.
3. **The fixes are what roads and bobsled tracks do:**
   - the bank starts at the inside edge, with no flat lane;
   - the turn tightens gradually (a transition curve);
   - the bank grows **together with** the curvature;
   - the turn is long enough for the swing.

## The cell `sb26`: a mountain switchback
**Layout.** A road across the hill that turns 120° around the downhill side, like a hairpin on a mountain road:
- in at heading **+60°** (across the hill, toward −x, going down);
- through the fall line (0°) at mid-turn;
- out at heading **−60°**, a left turn.

The wall is on the outside: the downhill side.
- Base slope: 8° (your choice 6–10°; say what you chose).

**Approach** (firm):
- 40 m of road at heading +60°, level across (no cross tilt);
- spawn at its start at **26 m/s**, heading +60°;
- `start {speed}` must work, because Claude rides it at 22 and 30 too.

**The turn** (firm: 120° in total; flexible: the split):
- an entry transition: curvature from 0 to 1/R over **40°** of turn;
- an arc of **40°**;
- an exit transition: back to 0 over **40°**.
- R is the radius of the inside edge of the road (the wall's foot): **26 m**.
- At R 26 m, a 40° transition is about 36 m long.

**The cross-section: no flat lane** (firm). The road's inside edge is the foot of the wall. From there the snow rises outward as one circle arc:
- radius **12 m**, from 0° at the foot to **80°** at the top;
- the top is 9.9 m high and 11.8 m out;
- then a rounded top, a level shelf ≥ 8 m wide, and a back bank.

On the 120° turn the shelf and back bank are on the downhill side. Firm: no drop. **No part of the shelf, the back bank or the fading wall may fall more steeply than 20°, counting the base slope.** Measure it on the sim's own terrain and report it (1v's back bank reached 21.5°: fix that here).

**The bank follows the curve** (firm): the wall's height scale runs with the curvature:
- 0 → 1 along the entry transition;
- 1 on the arc;
- 1 → 0 along the exit transition.

So the wall is full exactly where the turn is tightest, and nowhere is it higher than the curve needs.

**Run-out:**
- after the exit, a road at heading −60°, level across, for 3–4 s at the exit speed;
- then the finish line with `dir` −60°, width ≥ 30 m.

**Gates** (with `dir`, square to the road):
- entry at 0° of the turn, apex at 60°, exit at 120°;
- width from the inside edge to the wall top.

**What physics says** (statics: tan θ = v² / (g·R_h), where R_h is the radius at the rider's height on the arc):

| Speed at the apex | Balanced wall angle | Height | Radius |
|---|---|---|---|
| 22 m/s | ≈ 54° | 5.0 m | 36 m |
| 26 m/s | ≈ 62° | 6.4 m | 37 m |
| 30 m/s | ≈ 68° | 7.5 m | 37 m |

The 80° top at 9.9 m leaves ≥ 2.4 m of margin above every row. The rider also gains speed through the fall line at mid-turn, so the apex speed is higher than the spawn speed. Report it.

## The cell `cn20`: a canyon (new)
The player wants to swing from the right wall to the left wall and back, like riding a real gully or half-pipe on a mountain.

- **Course:** a straight valley down the fall line.
  - Base pitch 8° along z.
  - The canyon deepens over 60 m, stays full for **400 m**, and shallows out over 60 m.
  - Then a 60 m run-out and the finish (across the fall line, `dir` 0, width ≥ 40 m).
- **Cross-section** (firm: one smooth curve, no flat floor, no step):
  - a circle arc of radius **14 m** on both sides of the centre line, from 0° at the bottom up to **70°** at each top;
  - each top is 9.2 m high and 13.2 m out from the centre;
  - then, on each side, a rounded top, a level shelf ≥ 8 m, and a back bank (≤ 20° counting the base).
  - The canyon depth scales smoothly during the deepen and shallow parts. Rule: no fall steeper than 20° anywhere outside the canyon.
  - Flexible: radius 12–16 m and top 65–75°; say what you chose.
- **Spawn:** on the centre line, at the first metre of the full canyon, **20 m/s, heading −25°** (toward the +x wall).
  - `start {speed, heading}` must work, because Claude varies both.
- **What physics says:** a passive rider swings from wall to wall like a pendulum, with period ≈ 2π√(14/g) ≈ 7.5 s, which is about 150 m along the canyon at 20 m/s. So the full part shows about 2.5 swings.
  - The climb is about (v·sin heading)² / 2g: 3.6 m at 20 m/s and −25°, and 7.3 m at 24 m/s and 30°. Both are below the 9.2 m top.
  - Friction and drag shrink the swing slowly.
- **Calibration** (yours, with the Newton reference from bug 2):
  - at 20 m/s / −25° and at 24 m/s / −30°, no input, the Newton line stays on the snow and ≥ 1 m below each top for the whole canyon, and finishes;
  - if not, change the radius or the top angle within the flexible ranges.
- No gates inside the canyon. The finish only.

## Calibration of `sb26` (yours, with the Newton reference from bug 2)
Before you call the shape done, run the Newton reference (a point mass, no skis) from the spawn at 22, 26 and 30 m/s, heading +60°, with no input. The shape is right when, at all three speeds:
1. it stays on the snow through the turn: no takeoff from the wall;
2. its highest point is at least **1 m below the top**;
3. it passes all three gates and finishes.

If it doesn't, you may change, in this order:
1. the transition length (each between 30° and 50° of turn, keeping 120° in total);
2. the wall radius (10–14 m);
3. the top angle (78–85°);
4. R (22–32 m).

Report what you changed and why. Don't tune anything else.

## Map card
- **Question:** "Does a banked switchback hold a rider who doesn't press, at the height the speed picks?"
- **How to use:** "Ride it hands-off at three speeds, then ride it your way."
- **Look for:** "Faster rides higher on the wall. Nobody flies off. The line is smooth in and out."

## Acceptance (relative checks on your machine)
1. **Nothing else moved:** these keep the same final hash:
   - Wall lab `ch20` (no keys, σ 0 and 1), whose geometry must not change;
   - the 12 original Berms scripted lines;
   - fe26-30 scripted;
   - Turn lab p14 straight;
   - Slalom v20-r20.

   Every map except Wall lab keeps its map hash.
2. **The Newton reference table:** at 22 / 26 / 30 m/s, give:
   - apex speed;
   - highest point (height above the foot, the geometric wall angle there, the sim's reading);
   - takeoff (yes/no);
   - gates;
   - time to finish.
3. **The game at 26 m/s, no keys,** at `surfaceSteer` 0 and 1: the same columns, plus the largest position gap from the Newton line at σ 1.
4. **The steepest fall** of the shelf, the back bank and the fading wall, measured on the sim's terrain, for both cells.
5. **Canyon `cn20`:** the Newton line and the game (no keys, σ 0 and 1) at 20 m/s / −25°. For each, give:
   - the time and height of every wall top it reaches (left and right);
   - the largest position gap from Newton at σ 1;
   - the time to finish.

**Stop there and report.** Claude then runs the speed grid, σ 0 / 0.5 / 1, the bots and the comparison cards, and the player rides it.

## Out of scope
- Physics, display, bots, the `ch20` cell and every other map.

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

For this prompt: everything is in Node, plus two shot-mode stills: `sb26` at 26 m/s at its highest point, and `cn20` at σ 1 at its first wall top. No `verify_game_runtime` is needed.

## Decisions during the build (2026-12-07, answers to the AI's questions)
1. Wall side: build as specified (left turn +60° → 0° → −60°, wall on the outside of the turn). The outside faces mostly uphill at the entry, sideways (−x) at the apex and mostly downhill at the exit; the shelf and back bank follow. ("Downhill side" in the spec was wrong: this bend bulges sideways, it is not a hairpin.)
2. Roads: the whole switchback (approach, turn, run-out) sits on a road surface that is level across its own direction, with its height following the hill along the wall's foot line. It falls 4° along its length at ±60° and 8° at the apex. The wall profile stands on the road. A cut bank inside the turn and above the approach blends back into the hill at ≤ 20°.
3. Fading wall: (a) 50° transitions (about 45 m each), with a 20° arc, so the shelf falls about 18°. That's the first calibration knob, and it gives the swing more time.
4. `cn20`: a near-linear depth ramp with eased ends (shelf about 19°, not 22°): accepted.

## Decisions after the calibration (2026-12-07)
- **Air drag** (`airDrag` 0.0042, realistic for an upright skier) caps the speed on gentle roads: terminal speed ≈ √(g·(sin α − μ·cos α)/k) = 9 / 15.6 / 18 / 22.9 / 26.9 / 32 m/s on 4 / 8 / 10 / 15 / 20 / 28°. The Newton apex speeds 13.9 / 15.2 / 16.7 m/s (spawn 22 / 26 / 30) are accepted and reported. No steeper base. The rider still climbs higher with speed (5.0 / 7.1 / 9.45 m), swinging rather than settling.
- **Shape:** R 32 m, wall radius 14 m, top 85° (12.8 m), 50° transitions. At 30 m/s: 2/3 gates (it swings back past the foot and misses the exit by 1.1 m inside). That's accepted as a reported result and labeled as the cell's limit marker (rule 7). Gates not widened, R not raised.
- **`cn20`:** passes. Drag damps the swing fast (3.15 m, then 2.2 / 1.6 / 1.1 / 0.8 / 0.6 / 0.4 m at 20 m/s; the speed settles near 16 m/s). Accepted as physics.
- **The bug-2 check group** moves from `bw26` (removed) to `sb26` at 26 m/s: within 1 m of Newton to the finish, skis along the path < 1°. `ch20` must keep its σ 0 / σ 1 hashes (its new 8° profile starts past its finish).

## Decision on the Newton check (2026-12-07, after the final report)
- Result: everything passes except "`sb26` within 1 m of Newton to the finish" (2.54 m at the finish: 0.36 m at the apex gate, 1.27 m at the exit gate). The gap is almost all along the path (the game runs 0.8% behind over ~300 m); across the path < 0.5 m, height < 0.2 m, same gates and finish. The reference itself moves 2.7 m between 240 and 1920 steps/s, so a fixed 1 m is tighter than its own error. At 30 m/s the exit miss is 0.1 m (not 1.1 m).
- **Chosen: (b).** On `sb26` the check becomes: along the path, the gap ≤ 1% of the distance ridden; across the path ≤ 0.5 m; height ≤ 0.2 m; the same gates and finish as the reference. Run the reference at 1920 steps/s for this check. `ch20` keeps its 1 m / 6 s check.
- Not (c): the scratch fix closed only 0.15 m. The extra speed loss on curved walls is tracked with the open friction-by-load question, not as its own bug now.
- Noted, left alone: the `ch20` shelf falls 28.3° where its wall fades along the slope (1v shape, breaks rule 18; the hashes hold). Fix it when `ch20` is next rebuilt.

## Decision on the converged reference (2026-12-07)
- At 1920 steps/s the gap grows: along 1.92% (5.44 m after 283.8 m), across 0.94 m, height 0.36 m; finish 16.71 s vs Newton 16.30 s. Gates 3/3 both, no takeoff. So the gap is in the game on curved walls (extra speed loss, or the 120 Hz step), not in the reference.
- **Chosen: (a) as a guard, labelled as a known gap.** Limits along ≤ 2%, across ≤ 1 m, height ≤ 0.4 m at 1920 steps/s, check name says "known gap vs Newton on curved walls". Also report the time gap at the finish (0.41 s) and the speed gap at apex and exit gates, so the next change is measured.
- Not (b): a check that fails on purpose hides new failures.
- Follow-up: Claude measures where the game loses the extra speed on the published build, then writes a bug prompt if it's a real fault (0.41 s in 16 s is 2.5%, too much for a time-trial).

## Verified on the published build (Claude, 2026-12-07, tuning log #82)
- The "known gap on curved walls" is in the Newton reference, not the game. The point mass hops off the snow by a few mm in ~27% of steps on curved snow and skips friction there. With a 2 cm contact snap, `sb26` at 26 m/s stays within 0.27 m of the game over 16.7 s, with the same finish. The game's speed follows its own budget exactly. Follow-up: fix the in-game reference and tighten the guard.
