# Map Building: Lessons and the Map Catalog

Two things live here:
- **§1 lessons:** rules learned along the way for building maps. Read them before you design a map or write a map prompt. Add a lesson whenever a run, a bot or the user teaches us one, with its source.
- **§2 catalog:** every map in the game, what it helps us check, and whether to keep it.

Related docs:
- [`test-maps.md`](test-maps.md): the original lab-bench rules and the per-map designs.
- [`map-recipes.md`](map-recipes.md): every map comes with its recipe rule, plus the validity test (§3).
- [`fun-log.md`](fun-log.md): what felt fun.

Two kinds of maps:
- **Technique / physics maps** (all maps today). These test a mechanic or push the physics to its limit. They don't have to be easy, and some cells may be past what anyone can ride, as long as the map says so.
- **Player maps** (the new skill set, [`map-recipes.md`](map-recipes.md) §5). These test a player's skill. Every cell must pass the validity test.

---

## 1. Lessons

### Timing and the game's own moments
1. **Anchor timing on the game's event, not on what the eye sees.** The game arms the pump window at its own "top". That top is whichever comes first of two moments:
   - the snow under the skis stops climbing;
   - the crouched rider would leave the snow (`absorbCrest`).

   **Correction (phase 1t, the game's own rule):** `absorbCrest` never opens a window. A window opens for one of three reasons, crouched or standing:
   - `groundFallsAway`: the ground was level or rising within 1°, and now falls away, with no lip ahead.
   - `backsideStart`: on rollers that never level out, the ground gets 4° steeper than behind it. One window per roller.
   - `downslopeLanding`: a landing on ground that falls away by ≥ 8°.

   The best moment is 14 ticks (0.12 s) after the window opens. Since 1t, every window is in the run log as a `pumpWindow` event, and `pumpWin` is a timeline field: read these instead of computing them.

   On a downhill base the window opens **2–4 m before the visible crest**. A player times by the crest, so a map must account for the gap. Either keep the gap small and steady (use the same base slope and roller shape throughout a section), or say in the map card that the release comes before the crest. In-game cues may come later. Source: [`map-recipes.md`](map-recipes.md) §9, 2026-12-06; user decision, the same day: solve it in map building, not in the physics.
2. **Check that every cell has the event at all.** A roller only has a pitch top when it is steeper than the base slope: tan(base)·λ/(πH) ≤ 1, with λ the wavelength and H the peak-to-trough height. Otherwise it only has one when the rider is fast enough to reach the takeoff point. With neither, the roller can't be pumped and the cell tests nothing. Example: Rollers v16-h0.75 (0.75 m rollers on the 8.3° base). Source: §9 there.
3. **Height and speed decide which skill a cell tests.**
   - Low rollers at moderate speed test pump: v12-h0.75, v12-h1.5, v16-h1.5 and v20-h0.75 are pump cells.
   - High rollers, or high speed, test absorb, because releasing launches the rider: v16-h2.5, v20-h2.5 and v20-h1.5 are absorb cells.
   - v12-h2.5 is mixed: it can be pumped only with a late release, and crashes on a release 0.2 s after the top.

   Name the skill per cell, and don't put both on one skill map. Source: §9.

### What a cell must prove
4. **Beat the passive line, not just "no input".** Holding crouch the whole way gets the tuck for free, about 0.8–1 s on every Rollers cell. A skill cell is valid only if its recipe beats the following, by a clear margin:
   - no input;
   - **hold all the way**;
   - the wrong timing.

   Source: [`map-recipes.md`](map-recipes.md) §3, §8–9.

   This only bites on maps without turns. The tuck costs steering (×0.45), so on gate maps holding it costs gates. User decision, 2026-12-06: not critical, because real maps will have turns and gates. Skill maps without turns (Pump, Absorb) still have to show that the recipe beats "hold all".
5. **The window must be human-sized.** The recipe must still win with ±0.1 s of timing error. Measure the window with the recipe player (release offsets +0.05 … +0.4 s). Aim for ≥ 0.15 s. Example: Rollers v12-h0.75 has about 0.2 s (+0.1 to +0.3). Source: §9.
6. **On player maps a mistake costs time, not a crash.** For example, a soft back bank over a berm wall (Berms fast-entry cells), or rollers low enough that a late release doesn't throw the rider. Crashes are fine on physics maps that look for limits. Source: `map-recipes.md` §3.4; v12-h2.5 crash, §9.
7. **"Beyond the limit" cells are allowed on technique maps, but labeled.** If no player tier finishes a cell (e.g. Tempo t20-1.3, t23-1.0, Arc a20-r16), the map card must say whether that cell is meant as the limit marker. Unlabeled, it reads as a broken cell. Source: [`pro-rides.md`](pro-rides.md) findings.

### Pace and layout
8. **Spacing is measured in seconds at the expected speed, not in metres.** About 1.6 s between decisions felt good; 2.3 s felt empty. Source: [`fun-log.md`](fun-log.md).
9. **Controlled entry.** Every segment starts at a set speed and heading, and the first input only starts the run. One variable changes per row. Source: [`test-maps.md`](test-maps.md) §1; phase 1q.
10. **Freeze the geometry.** Fix the slopes in the map, so tuning doesn't move them and baselines and hashes stay valid. A geometry change means a new map hash and new baselines. Source: phase 1k.
11. **Berm exits launch the rider at speed.** On steep walls at 22 m/s the rider leaves the snow over the exit. Design the exit (a back bank, or a run-out that catches), and give the recipe a crouch rule for the exit. Source: pro rides on Berms f22-45; phase 1s fast-entry cells.

### Testing a map
12. **Every map has a card:** the question it answers, what it tests (per cell, for skill maps), its recipe, and the expected outcome in the run log. Source: [`test-maps.md`](test-maps.md) §1 rule 7.
13. **The bots are an upper bound, not a human.** The L2 pulse steering is faster than one hold per turn. A cell that only a bot finishes is not proof that a human can. Check skill windows with timing noise, not just with the best bot. Source: pro-ride findings.
14. **When the recipe loses, look at the map or the physics first.** Don't search for a different recipe until it wins. In run 1, the recipe "lost" because it used the wrong trigger. Source: [`map-recipes.md`](map-recipes.md) §3, §8–9.

### Walls and banked turns (phase 1v, checked against Newton, 2026-12-07)
Rules 15–19 are confirmed: the game and a Newton point mass on the same snow agreed. Rules 20–21 were the design for 1w; its rides (2026-12-07) confirmed 20 and corrected 21 (see the note under 21).

15. **Check a wall against Newton before trusting the map or the sim.** Run [`players/newton-line.js`](players/newton-line.js): a point mass on `swish.surfaceAt`, no skis, no keys. Compare it with the no-key ride at `surfaceSteer` 1. Check the reference before blaming the game: it must stay on the snow except at a real takeoff (a 2 cm contact snap), and use the sim's friction. Without the snap, on `sb26` it hopped in ~27% of steps, skipped friction, and ran 0.41 s ahead (phase 1w, tuning log #82).
    - If both fly off, it's the shape.
    - If only the game does something odd, it's the sim.

    Source: tuning log #75. The bowl takeoff was real (Newton left the snow at the same place); the channel's over-turn on the way down was a sim bug (bug 2).
16. **No flat lane in a banked turn.** The tilt starts at the road's inside edge.
    - With a flat lane, a rider who doesn't press goes straight and meets the wall at a steep angle, with no push from the snow before it.
    - The angle depends on the half-width and the radius, not on a transition curve: 3 m of flat lane at R 24 m gave 24° at 21.6 m/s, over a 7.4 m wall, at every σ.

    Source: 1v `bw26`.
17. **Size the wall from the balanced angle.** tan θ = v² / (g·R_h), with R_h the radius at the rider's height.
    - The top must sit above the balance height of the fastest row, with margin: the Newton line ≥ 1 m below the top.
    - If a passive rider reaches the top, it flies off the lip. Newton does too, so that's physics, not a bug.

    Source: 1v.
18. **No drop anywhere a rider can reach.** The wall top, the shelf, the back bank and the fading wall never fall more steeply than **20°, counting the base slope**. Measure it on the sim's terrain, not on the design drawing.
    - The 1v bowl fade (15° of arc) made the shelf fall 9.6 m over 10 m, and both rides crashed.
    - Its back bank reached 21.5° on the downhill side (18° plus the 4° floor).

    Source: 1v.
19. **The sim reads tilt over 1 m.** On a 10 m quarter pipe, the 75° top reads 62.6° (channel) to 67.8° (bowl).
    - Design with the geometric angle.
    - Expect the sim's reading in the run log and the cues.

    Source: 1v report.
20. **The bank grows with the curve.** A transition curve (curvature from 0 to 1/R) with the wall's height following the curvature: full where the turn is tightest, zero on the straights. Real roads and bobsled tracks do this. Source: the 1w design; confirm with its rides.
21. **A hands-off rider needs a turn longer than the wall's swing.** In a quarter pipe of radius r, a rider swings up and back in about 2π√(r/g): ~6 s at r = 10 m.
    - A turn that comes on faster than that kicks the rider up the wall instead of letting them settle.
    - The 1v 90° turn lasted ~2.5 s at 26 m/s. Hence the 120° switchback in 1w.

    Source: the 1w design.

    **1w result (2026-12-07):** the hands-off rider **swings and comes back, it doesn't settle**: on `sb26` it climbs 5.0 / 7.1 / 9.45 m at 22 / 26 / 30 m/s, and in the canyon `cn20` the swing damps from 3.2 m to 0.4 m over six swings (air drag). So a long turn gives room for the swing; it doesn't make the rider sit still on the wall.
22. **Gates on a curve:** give them `dir` along the path, square to the road. Their width spans from the inside edge to the wall top, never the shelf, so a ride over the top doesn't count. Source: 1v.
23. **Old maps can only grow by whole grid cells, and maybe not on every side.** On Berms, the left edge couldn't move without changing the 12 original rides in their last bits, so the new cells moved 20 m right instead. Plan new cells where the grid can grow. Source: 1v.

24. **Build a bank up from the ground, never as a tilted plank.** Every Berms bank today (f and fe, 1m/1s) is an 8 m plank tilted about its own centre line:
    - its outside edge stands ~3.8 m above the ground, as a ridge with a 53° back;
    - its inside edge sits ~3.8 m below the ground, in a V-ditch with a 53° wall (measured with `surfaceAt`: f18-45 at its apex, fe26-45 at z 4700).

    At `surfaceSteer` 0 nobody saw it, because the edge held the line. At σ 1 the bank pulls a free rider down into the ditch, where it slams the 53° wall (`loadN` 13.6), takes off and crashes (the user's run log, bug-2 preview, 2026-12-07).

    The right shape: the inside edge flush with the ground (no ditch, no step), the bank rising outward from there, and a soft back (≤ 20°, rule 18). Source: tuning log #78.
25. **No bank on a straight.** The fe banks are already 18° about 28 m before the entry gate and 45° at the gate, while the course is still straight. At σ 1 that turns a no-key rider into the inside before the turn starts. The player has to steer outward to hold the line, and a small over-correction puts them up the wall. The bank must grow with the curvature (rule 20). Source: tuning log #78.

26. **A road across a hill is level across its own direction.** The hill's own cross tilt on a traverse (sin φ = sin α · sin ψ: 6.9° at 60° on an 8° hill) would push a free rider before any turn. So:
    - cut the road level across, with its height following the hill along its line;
    - give it a cut bank on the uphill side and a fill on the downhill side, each blending back into the hill at ≤ 20°.

    Source: phase 1w question 2, 2026-12-07.
27. **Count the road's own fall when you fade a wall along it.** A bank whose height follows the curvature falls along the road as it fades. That fall adds to the road's own slope: in 1w, 0.32 m/m (18°) plus 4°, over the 20° limit. Lengthen the transition, or fade the shelf and back bank over a longer stretch than the wall. Source: phase 1w question 3.

28. **Speed lives on steep snow; air drag takes it on gentle snow.** With `airDrag` 0.0042 (realistic upright) and `snowFriction` 0.035, the terminal speed is √(g·(sin α − μ·cos α)/k):

    | Slope | 4° | 8° | 10° | 15° | 20° | 28° |
    |---|---|---|---|---|---|---|
    | Terminal speed (m/s) | 9 | 15.6 | 18 | 22.9 | 26.9 | 32 |

    - A cell that wants 26–30 m/s in a turn needs a steep run-in right before it. A road across the hill falls only sin α · cos ψ: half the hill at ±60°.
    - A 40 m approach at 4° cost 5 m/s at 26 m/s.
    - Drag also damps swings on walls quickly: in the 1w canyon, 3.2 m fell to 0.4 m within six swings.

    Source: phase 1w calibration, 2026-12-07.

29. **The snow you see is the snow you ride.** The drawn snow must lie within 3 cm of the sim's surface on the playable area, on every map and at every quality.
    - Watch concave shapes (valleys, U-pipes, dips, the foot of a wall). There a coarse drawn mesh lies *above* the real curve, because a chord sits above a concave curve, and the skier sinks out of sight.
    - Visual relief and smoothing go outside the playable area, or only downward.
    - Check new terrain with the gap check (bug 3) before the player rides it.

    Source: the user on Wall lab `cn20`, 2026-12-07 (the skier sank into the pipe's bottom).
30. **Big walls can be the course's edge.** The user (2026-12-07) found the Wall lab walls fun, and suggests huge mountain walls at the map's edges instead of orange nets: the wall turns the rider back by itself. Nets stay where a map marks danger. Build them with rules 15–28 (Newton-checked, no ditch, no drop, a soft back). Ties in with World look W8 (natural course edges).
31. **Don't lift the riding line to bank it.** If a bank turns about its inside edge, the line riders ride rises 4·tan(bank) m (for an 8 m lane) over the entry transition. A rise h over a length L at speed v adds about 6·h·v²/L² of vertical acceleration. On tight turns no transition fits: phase 1x gave the scripted line 2.3–2.7 g, then 0.3–0.5 g, even on a 15° bank. Turn the bank about the riding line instead: the line stays at hill height, the outer half rises, the inner half sinks into a soft dip (radius ≥ 8 m, up-slope ≤ 15°). This refines rule 24. The old Berms also turned about the centre; the fault there was the inside: a 3.8 m V-ditch and a 53° wall. "Built up from the ground" means the line stays on the ground, and the inside eases back to the hill softly. Source: tuning log #85, 2026-12-07.
32. **A bank needs room inside the turn.** With the line on the hill, the inside edge sinks 4·tan(bank) m, and the inside needs a soft dip back to the hill (radius ≥ 8 m, up-slope ≤ 15°): about 9 m wide at 15°, 19 m at 30° and 31 m at 45°. The room is R − 4 m (lane centre radius minus half the lane). So a banked turn needs R ≥ 13 m at 15°, ≥ 23 m at 30°, ≥ 35 m at 45°. Tighter than that, the line has to rise, and the rider gets a bump (load swings of 1–4 g on Berms in 1x.1). Use the tight, steep Berms cells as edge tests only. Source: phase 1x.1, 2026-12-07.

### Jumps and landings (phase 1m, 2026-12-04/05; tuning log #43–#56)
33. **A big jump is built for one speed.** Distance grows with v² (20° lip: 17 m at 16 m/s, 26 m at 20, 41 m at 25), so a lip speed error moves the touchdown a lot: near the sweet spot the path is almost parallel to the slope, and 1% of speed moves it ~5 m. Put the sweet spot **inside the straight part of the landing**, not at the knuckle end, and make landings 30–35° (the first calibration's 39–53° was too steep).
34. **Too slow and too fast must both be survivable.** At −15% the rider may land hard on the deck or knuckle, but an absorbed landing must survive; at +15% an absorbed landing must survive too. Too slow is never a teleport forward: use table-tops / step-downs and a slower bypass line.
35. **Calibrate hop runs so speed errors correct themselves.** Hops in a row with a gentle hill top: a rider ±5% off arrives back near the design speed at the next hop, instead of the error growing. A perfect-ride calibration with no margin makes errors compound.
36. **Raised step-up decks are an advanced family.** On 22° step-ups a slow rider fails; keep them labeled "advanced", with the forgiving 15° family and a bypass lane next to them, and never let a rider be stuck for more than ~2 s.
37. **Grade landings by impact, not angle.** An angle grade on a straight landing gives "perfect" only within ±0.2% of lip speed. Impact (speed into the snow) gives a human-sized window: perfect within ~±3% on big jumps (`test-maps.md` §4, `physics-model.md` §6).

---

## 2. Map catalog (revisit, decided with the user 2026-12-06)

| Map | Kind | What it helps us check | State | Decision |
|---|---|---|---|---|
| Test Mountain (`test-mountain`) | old sandbox | Nothing specific: a random mix built before the test maps. No player tier finishes it (crash in the tree corridor at ~35 s). | legacy | **Delete**, in the next build prompt. Later, replace it with 2–3 **showcase maps**: full runs that combine skills from the technique set, to show what a real map should feel like. |
| Slalom ladder (`slalom-ladder`) | physics / technique | The carve limit: radius (r28 … r10) × entry speed (14/17/20 m/s). Every design rule leans on this number. | good, frozen | Keep. Mark which cells are past the limit on purpose. |
| Tempo ladder (`tempo-ladder`) | physics / technique | How fast turns can come: fixed time between gates (2.0 … 1.0 s) at 17/20/23 m/s. | t20-1.3 and t23-1.0 beyond every tier | Keep. Label t20-1.3 and t23-1.0 as **limit markers** in the map card. |
| Arc track (`arc-track`) | physics / technique | Holding a carve at a fixed radius (R40 / R25 / R16). | a20-r16 beyond every tier | Keep. Label a20-r16 as a **limit marker**. |
| Rollers (`rollers`) | technique | Crouch, absorb and pump on rollers: 3 heights × 3 speeds. | Cells now known per skill (§1 lesson 3) | Keep as a technique bench, and write the per-cell skill in the map card. Keep v16-h0.75 as a labeled **control** ("nothing to pump"): if a physics change makes it pumpable, that shows up. The Pump and Absorb player maps take their geometry from the matching cells. |
| Berms (`berms`) | technique / feel | Banked turns: wall 0/15/30/45° × speed, plus 12 fast-entry cells (1s). | 1s: turns feel much better (user, 2026-12-06). 1v/bug 2: every bank is a tilted plank with a ditch, and banks start on the straights (rules 24–25) | Keep, as **edge tests** (steep walls, like a high mountain wall in a turn). Rebuilt in 1x / 1x.1 (2026-12-07): Berms `81df0e06`, the bank turns about the riding line. **7 line-on-hill cells must ride smoothly** (f18-15, f22-15, fe22-15, fe26-15, fe26-30, fe30-15, fe30-30: load ≥ 0.7 g, change ≤ 0.5 g in 0.2 s); the **11 other banked cells are limit markers** with their numbers on the map card (rules 31–32; f14-45 and fe22-45 "peak load ≈ 4.5 g"). Test-set baseline on 1y (run 12). Still to do: a crouch rule for berm exits (lesson 11). |
| Jumps and landings (`jumps-landings`) | technique | Lip pop and landing quality: hop & catch, big air. | Only 4 cells sampled in the pro rides | Keep. Review all its cells the way Rollers was reviewed, **later**: before the Land/Pop player map (Pump comes first). |
| Turn lab (`turn-lab`) | lab | Steering on perfect planes (0–26°), from the fall line. | new in 1q | Keep. A tool, not a test of skill. |
| Wall lab (`wall-lab`) | physics / lab | The snow's push (`surfaceSteer`) against a Newton line: a straight channel with a 10 m quarter-pipe wall (`ch20`), and a tall banked turn (`bw26`, being replaced by the switchback `sb26` in 1w). | new in 1v; `ch20` good; `bw26` flies off (a shape lesson, rules 16–18) | Keep. Every new wall shape is tried here first, against Newton (rule 15). 1w: `cn20` canyon and `sb26` switchback (replaced `bw26`); **the user: "feels fun"** (2026-12-07). Known flaw: the `ch20` shelf falls 28.3° where its wall fades (breaks rule 18; hashes hold): fix it when `ch20` is next rebuilt. `sb26` at 30 m/s gets 2/3 gates: a limit marker. |

**New maps to come** (separate set, [`map-recipes.md`](map-recipes.md) §5):
- Player skill maps, one skill each: Pump, Absorb, Pop, Land, Tuck, Berm, Carve, Rhythm. Then combos.
- After those: the 2–3 showcase maps.

**For the next build prompt** (bundle; no build of its own):
- Delete Test Mountain. Check which `swish.checks()`, bot baselines and specs use it, and say so in the prompt.
- Map cards: label the limit markers (Tempo t20-1.3, t23-1.0; Arc a20-r16) and the Rollers control cell (v16-h0.75). Write the per-cell skill on Rollers (pump / absorb / mixed / control).
