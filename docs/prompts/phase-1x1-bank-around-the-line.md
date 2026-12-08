# Swish Run — Phase 1x.1: Build the Bank Around the Riding Line

This prompt is self-contained. Build on the latest published build (phase 1x). Build label: `phase-1x.1`. The published 1x build still shows the label `bug-4`; fix that too.

**One job: change how every Berms bank is lifted.** The bank turns about the lane's centre line, the line riders ride, instead of about its inside edge. Same rows, columns, speeds, radii, turn angles, bounds and fast-entry calibration point. No physics, display or bot-logic change.

**The user decided (2026-12-07):** rebuild the banks this way, and accept a new Berms hash and new baselines.

## Why
In 1x the inside edge sits on the ground, so **the lane's centre rises 4·tan(bank) m** over the entry transition: 1.07 m at 15°, 2.3 m at 30° and 4 m at 45°. On these tight turns there's no room for a rise that long, so the rider's own line gets a bump and then goes nearly weightless.

Claude measured the 1x build's **scripted line** at 60 Hz (σ 0, `loadN`, start of the entry transition):

| Cell | Before the turn | Peak | Then, 0.1–0.2 s later |
|---|---|---|---|
| f14-15 | 0.985 g | 2.30 g at 0.8 s | 0.48 g at 1.0 s |
| f14-30 | 0.985 g | 2.55 g at 0.9 s | 0.51 g at 1.1 s |
| f18-30 | 0.968 g | 2.66 g at 0.9 s | 0.53 g at 1.1 s |
| f22-15 | 0.942 g | 2.64 g at 0.9 s | **0.30 g** at 1.0 s |

- The no-key ride on f14-15 does the same: 1.0 → 2.71 g in 0.15 s (about 2 m), then 0.68 g.
- With no bank (f14-0), the load stays at 0.985 g.

A 15° bank is a gentle bank. Real courses will use the same rules, and **a gentle bank must ride smoothly.** A smooth rise of h over a length L at speed v adds about 6·h·v²/L² of vertical acceleration. On the S cells (R = v²/28, 120° turns), no transition that fits keeps that under ≈ 0.3 g. So the transition length isn't the fix. The fix is not to lift the line.

The Berms before 1x also turned about the centre. What broke them was the inside: a 3.8 m V-ditch with a 53° wall, and banks that started on the straight. This prompt keeps the centre pivot but makes the inside a soft, wide dip, and keeps the bank off the straight.

## The shape (firm, every banked cell)
1. **The line stays on the hill.** The lane's centre line keeps the height the hill would have there (the surface of the straight continued through the turn) along the whole turn: transitions and arc. The bank turns about that line:
   - the outer half rises, up to 4·tan(angle) m at the outside edge;
   - the inner half sinks by the same amount at the inside edge.
2. **Inside the turn, no ditch.** From the lane's inside edge, the snow eases back up to the hill:
   - with a rounded bottom (radius ≥ 8 m in the cross-section);
   - with no up-slope steeper than **15°**;
   - over an apron of whatever width that needs (about 20–30 m at 45°), with nothing in it.

   A rider who slides inside rides into a soft, wide dip, never against a wall.
3. **Smooth everywhere.** In the cross-section, through the lane and the apron:
   - no fold, no V, and a radius ≥ 8 m;
   - no tilt above the cell angle +2°.
4. **Outside:** the rounded top, shelf and back bank stay as in 1x, measured the same way: the total fall square to the path is ≤ 20°.
5. **The bank grows with the curve, as in 1x:** 0 on the straight, the full cell angle on the arc, with the angle following the curvature.
   - Since the line no longer rises, the transitions only have to shape the path. Go back to 15–25° of turn per transition, keeping the turn's total angle and the arc radius. Say what you chose.
   - Gates at the arc's start, mid-arc and the arc's end, with `dir` along the path.
   - If a cell still needs an all-transition turn, say why.
6. **Unchanged from 1x:**
   - rows, columns, radii, row pitches, lane width (8 m) and bounds (−112.5 / +172.5, side walls ±106.5);
   - the fast-entry spawn, the descent calibrated to the row speed at the turn's start, the concave transition, the run-outs and the 30 m finishes;
   - the 0° cells keep their flat lane.
7. **Limit-marker labels:** check f14-45 and fe22-45 again. Remove the "rise doesn't fit" label where it no longer applies, and say what each cell's peak is now.

## Scripted line and bots
- Re-plan the scripted line for the new gates, in the same style. It must pass all gates on every banked cell at σ 0, with no takeoff.
- Bots L2 and L3 ride with the existing rules.

## Acceptance (relative checks on your machine)
1. **Nothing else moved.** Every map except Berms keeps its map hash. Turn lab p14 straight, Slalom v20-r20, Rollers v12-h0.75 and Wall lab `ch20` (σ 0 and σ 1) give the same final hash.
2. **The line is smooth.** On every banked cell, on the scripted line at σ 0 and σ 1:
   - `loadN` stays ≥ 0.7 g on the snow;
   - it never changes by more than 0.5 g within 0.2 s, outside the jumps of the fe dip.

   Give the table of the four cells above, before (1x) and after: the load before the turn, the peak in the entry transition, and the lowest value just after it.
3. **The line's height.** On f14-15, f18-30 and fe26-45, the centre line's height minus the hill's height stays within 0.1 m along the whole turn, every 1 m. Report the largest.
4. **Cross-sections.** For f18-45 at its apex, and fe26-45 at its entry gate and apex, give `surfaceAt` every 1 m from 30 m inside to 25 m outside the lane. Show:
   - the centre on the hill;
   - the inside dip's depth and its steepest up-slope (≤ 15°);
   - the smallest radius (≥ 8 m);
   - no tilt above the cell angle +2°;
   - the steepest total fall outside (≤ 20°).
5. **No crash from the shape.** On all 24 cells, at σ 0 and σ 1:
   - three rides: no key, the scripted line, and the line 2 m too high;
   - also a line 2 m too low (inside, into the dip): it recovers with no crash.

   Zero crashes. Peak `loadN` ≤ 4 g outside the fe dip. Give one table with gates, time, peak load (and when), and the lowest load on the snow.
6. **Newton.** fe26-45 and f18-30, no keys, σ 1: within 1 m of the in-game Newton reference (the bug-4 one) until the rider leaves the bank. Report the gap.
7. **Drawn snow = sim snow** still passes on Berms.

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
- everything is in Node, plus two shot-mode stills: f18-45 at the apex and fe26-45 at the entry gate;
- `swish.checks()` items that pin the 1x Berms hashes will change: list them, and update them to the new map only.

## Decisions during the build (2026-12-07, answers to the AI's questions)
1. **The inside dip doesn't fit on 11 of 18 cells** (the inside has only R − 4 m). Chosen: **(b)**. On those cells the pivot moves outward just enough that the inside keeps its 8 m radius and 15° limit; the 7 cells that fit keep the line on the hill.
2. **Transitions:** 20° of turn where the line stays on the hill. On a cell where the line still rises, size the transition from the remaining rise as in 1x (1.3 × the 1 g length) when that's longer than 20°, and use an all-transition turn only where it must. Report per cell: the remaining rise, the transition, and the scripted line's peak and lowest load in the entry transition.
3. Any cell that still can't keep the load ≥ 0.7 g and the change ≤ 0.5 g in 0.2 s becomes a limit marker with its numbers on the map card, as f14-45 and fe22-45 are now.

### Second round (2026-12-07)
4. **Load measure:** the check uses `loadN` averaged over 0.1 s (the raw reading swings ±0.2–0.3 g per step from the 0.75 m grid and full key presses). Report raw and averaged. The two σ 0 exit changes on the line-on-hill cells (f18-15 0.51 g, fe22-15 0.61 g): accepted if they're at the exit transition and the lowest load stays ≥ 0.7 g; report them.
5. **The 11 cells where the line still rises:** don't try anything else. They become limit markers, with their numbers on the map card ("tight turn: no room inside for the bank, so the line rises X m: load A–B g"). Firm: the 7 line-on-hill cells (f18-15, f22-15, fe22-15, fe26-15, fe26-30, fe30-15, fe30-30) ride smoothly. Those are the gentle cases real courses will use. The steep or tight ones are edge tests by design (user, 2026-12-07).
6. **f14-45:** an inside radius of 6.0 m is OK, as a limit marker.
7. **Scripted line on the lane's centre line:** yes.

### After the report (2026-12-07)
- Accepted: "1m berms: peak edge load falls as the bank rises" judges only non-marker cells and reports the markers; f14-45's 0.15 s lift-off at σ 0 stays part of its marker; the stills a little before the gates (shot mode's camera lag, World look W1).
