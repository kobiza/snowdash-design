# Swish Run — Phase 1x: Rebuild Every Berms Bank from the Ground Up

This prompt is self-contained. Build on the latest published build (bug 4). Build label: `phase-1x`.

**One job: rebuild the bank geometry of all 24 Berms cells** (12 original and 12 fast entry). Same rows, columns, speeds, radii and turn angles. No physics, display or bot-logic change.

**The user decided (2026-12-07):** rebuild all 24 and accept new baselines. The Berms map stops being frozen for this build, gets a new hash, and is frozen again after it.

## Why
The player rode fast-entry 26 m/s / 45° at `surfaceSteer` 1:
- with no key, the rider "dives down";
- a small right press to set up the entry throws them out.

Claude measured the cross-sections with `swish.surfaceAt`. **Every Berms bank is an 8 m plank tilted about its own centre line:**
- On the old f18-45, at the apex: from the ground (−7.8 m) the snow rises with a 53° back to a ridge 3.8 m above the ground. Then the 45° bank runs down to a V-ditch 3.8 m *below* the ground, and a 53° wall climbs back up to the ground.
- fe26-45 at z 4700: the same shape (bank x 8…16, ditch at x ≈ 17, 53° wall to x 20).
- **The bank starts on the straight:** fe26-45 is already 18° about 28 m before the entry gate, and 39° about 13 m before it, while the course is still straight.

**At σ 0 nobody saw this**, because the edge held a straight line. At σ 1 the snow's push works as physics says, and it exposes both faults. The user's run log (bug-2 build):
1. From 5.4 s, on the straight, the tilt grows to −35°. The push turns the free rider inside, and it misses the entry gate 5.1 m inside.
2. At 7.1 s it slides into the ditch and hits the 53° wall: `loadN` 13.6, the tilt flips to +43°. It takes off at 7.41 s and crashes on landing (impact 11.2).
3. With three short right taps against the turn it gets through 3/3, but only by counter-steering before the turn.

These are steep banks on purpose: physics edge tests, like a high mountain wall used in a turn. But the same rules will build the gentle banks of real courses, so the shape has to be right.

## The shape (firm, every cell)
1. **Built up from the ground.** The bank's inside edge is flush with the ground: same height, no step, no ditch, no fold. From there the snow rises outward at the cell's bank angle across the 8 m lane (0 / 15 / 30 / 45°), so the outside edge stands lane width × tan(angle) above the ground (up to 8 m at 45°).
2. **Inside the turn:** the ground just continues at the base slope (an apron ≥ 10 m wide with nothing in it). A rider who slides inside rides onto plain snow.
3. **Over the top:** a rounded top, a level shelf ≥ 6 m, and a back bank down to the ground. No fall anywhere steeper than 20°, counting the base slope. Riding over the top costs time only.
4. **No bank on a straight. The bank grows with the curve.** Each turn gets an entry and an exit transition curve, with curvature ramping from 0 to 1/R.
   - The bank angle follows the curvature: 0 on the straight, the full cell angle on the arc.
   - On the original S cells the straight between the two turns has no bank, and the bank swaps sides through zero, not by twisting a plank.
   - Flexible: each transition 15–25° of the turn, keeping the turn's total angle (120° on the S cells, 90° on fast entry) and the arc radius. Say what you chose.
5. **Gates:**
   - entry at the start of the arc (the end of the entry transition), apex at mid-arc, exit at the end of the arc;
   - each with `dir` along the path, width 4 m on the lane's centre line, as now.
   - The fast-entry exit, run-out and 30 m finish stay as in 1v.
6. **Unchanged:** rows (14 / 18 / 22 and fe 22 / 26 / 30 m/s), columns, arc radii, row pitches, the fe spawn, descent and concave transition, the lane width (8 m), bounds and run-outs. The 0° cells keep a flat lane, and their transitions only shape the path.

## Scripted line and bots
- Re-plan the scripted line for the new gates, in the same style. It must pass all gates on every banked cell at σ 0.
- Bots L2 and L3 ride with the existing rules.

## Acceptance (relative checks on your machine)
1. **Nothing else moved.** Every map except Berms keeps its map hash. Turn lab p14 straight, Slalom v20-r20, Rollers v12-h0.75 and Wall lab `ch20` give the same final hash.
2. **Cross-sections.** For f18-45 at its apex and fe26-45 at its entry gate and apex, give `surfaceAt` every 1 m from 15 m inside to 25 m outside the lane:
   - the inside edge within 0.1 m of the ground;
   - no point inside the lane or on the apron tilted more than the cell angle +2°;
   - no fall steeper than 20° outside the bank.
3. **The straight is straight.** On every banked cell, the cross tilt under the scripted line stays ≤ 1° until the entry transition starts. Report the largest value.
4. **No crash from the shape.** On all 24 cells, at σ 0 and σ 1, with no key and with the scripted line:
   - zero crashes;
   - peak `loadN` ≤ 4 outside the fe dip;
   - a line aimed 2 m too high (over the top) recovers with no crash.

   Report gates and time per ride, in one table.
5. **Newton.** fe26-45, no keys, σ 1: within 1 m of the in-game Newton reference (as fixed in bug 4: 2 cm contact snap, the sim's friction) until it leaves the bank. Report the gap.

**Stop there and report.** Claude then re-records the test-set baseline for the new Berms, runs the bots and the σ grid, and the player rides it.

## Out of scope
- Physics, display, bots, other maps, the row speeds and the turn radii.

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
- everything is in Node, plus two shot-mode stills (f18-45 and fe26-45 at the apex);
- `swish.checks()` items that pin old Berms hashes will change: list them, and update them to the new map only;
- the 12 original Berms rides are expected to change.

## Decisions during the build (2026-12-07, answers to the AI's questions)
1. **How to measure the 20°:** the total fall (base slope included) ≤ 20° in the cross-section square to the path, which is what a rider who goes over the top rides. Elsewhere, the back bank's own fall relative to the hill ≤ 20°. Acceptance 4 (a line 2 m too high recovers, no crash) is the real test; report the steepest total fall per cell.
2. **Room for turn 1's back bank:** move Berms' −x bound out to about −85 m, with the side walls moved out with it. The grid grows by whole cells only, and the cells stay where they are.
3. **Fast-entry transition:** it starts where the old arc began (after the 4 m floor). Recalibrate the descent lengths so the speed at the new entry gate (the arc's start) equals the row speed (22 / 26 / 30 m/s, ±0.3). Report the new descent lengths and entry speeds. The spawn and the concave transition shape stay the same.

### Second round (2026-12-07)
4. **The bank's rise (a vertical bump at the transitions):** size each transition from the rise, at least the AI's table × 1.3 (so the rise never takes the load below ≈ 0.5 g), keeping R and the total turn. Where two transitions don't fit, the turn is all transition: the full bank and radius R only at mid-turn. In those cells the gates sit at ¼, ½ and ¾ of the turn angle. The inside edge stays on the ground (no cut). Report the transition length per cell. Not the bank on the straight (rule 25), and not the cut (the inside sinks below the hill).
5. **fe speeds:** calibrate every fe row at the turn's start, before the entry transition. The rise then costs speed as physics says. If fe30 still can't reach 30 m/s there, hold the descent at 400 m, accept its top speed and label the row with it (no steeper descent). Report the speed at the turn's start and at the arc's start (or mid-turn) per row.
6. **Bounds:** yes, −x edge at −112.5 (whole cells), side walls at ±106.5.

### After the report (2026-12-07)
- Berms `d60938c0`. Accepted: transitions at 1.3 × the 1 g rise length, all-transition turns where they don't fit (and where the arc would be < 10°), the rise shape (20% bend-up), the back-bank length fix, and the +x edge moved to 172.5.
- fe26-45 inside edge, 0.15 m on the grid (the 0.75 m grid smoothing the 45° corner where the turn crosses it diagonally): accepted, no rounding. Read the 0.1 m against the designed surface, and report the grid value (limit 0.2 m on the grid).
- f14-45 and fe22-45 (peak load 4.1–4.8 g, no room for a long enough rise): keep them as they are, as limit-marker cells, labelled on the map card ("the rise doesn't fit at this speed and angle: peak load ≈ 4.5 g"). No rebalance.
