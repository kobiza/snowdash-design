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

### Current rules for competition maps (read first; updated 2026-12-14)
The lessons below are history: newer lessons win over older ones, and old lessons that a newer decision replaced carry a **Superseded** note. This block is the short, current list for designing a real (competition) map. Technique and physics maps keep their own rules (`test-maps.md`, `map-recipes.md`).
1. **Never below 70 km/h (19.5 m/s)** for a clean rider, spawn included. After a mistake the slope brings the rider back above 19.5 m/s within ~3 s (lesson 49).
2. **No climbs.** If the terrain rises, the course goes around it (lesson 50).
3. **Slope:** about 12–15° in technical sections. Speeds above 25–30 m/s are untested; check them first (lessons 28, 49).
4. **Spacing in seconds, between events:** 0.8–1.0 s per pole (SL), 1.6–2.6 s per gate (GS), and never more than ~3 s without a gate, a bank, an air or a jump (lessons 8, 49, 50).
5. **The fun core:** gates on banks at speed, with small airs off the lips that land soft (lesson 50, fun #25). In a canyon, the radius sets the wall-to-wall tempo (lesson 50).
6. **Walls and banks** follow the Newton-checked shape rules: no flat lane, no ditch, no drop over 20°, the line stays on the hill, room inside the turn (lessons 15–32).
7. **The jump is the climax:** a steep drop-in (15–20°), then the kicker. A climax kicker is mandatory and full width. An optional kicker only with a genuinely longer bypass. At most 1.5 s of air; landings 30–35°, graded by impact, good within ±15% (lessons 33–37, 47, 48).
8. **Drops (ledges)** are welcome: no ramp, so no speed loss (lesson 48). **The landing angle follows the flight, not a fixed number** (2026-12-14, 2l): an edge at the course pitch makes a flat flight. At 20 m/s on 12°, a 6 m drop meets the snow at ~31°, and a 3 m drop at ~24°. So the landing takes the flight angle at `vd` minus ~2°, and a landing can be steeper than the flight only if the drop is high (a 33° landing needs h ≥ ~7.7 m at 20 m/s). 30–35° landings belong to big drops and kicks.
9. **A mistake costs time, not a crash** (lesson 6).
10. **Every feature that changes the time must be visible**, and every feature needs a goal the player can see and a reward they can feel. A 0.3 s gain nobody notices doesn't count (lessons 41, 46, fun #24).
11. **Variety without patterns:** uneven rhythm and figures, mixed so no block repeats in a way the player can learn (fun #22–23).
12. **Fixed per map, never random per run:** freeze the geometry and its hash (lessons 10, 41).
13. **The rolling-hill surface ("the royal road", lesson 46): first design in prompt 2n (2026-12-14, agreed with the user).**
    - a 2D field of soft hills under the whole course (`ha` 0–2.5 m, crests `hl` 20–80 m apart), with the mean pitch unchanged;
    - the course winds (`bend`);
    - a line is better through backside pumps, over-or-around choices before gates, and turns on a hill's side;
    - hills ≥ ~1 m where they should matter, so the camera shows them;
    - they grow through chapter 1: barely felt in level 1, taught in level 3 "Rolling Hills", the base surface later;
    - the player picks the hill size from three links (`ha` 0.5 / 1.2 / 2.0) before the levels use it.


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
   - **Superseded (2026-12-14):** refined by lessons 49–50. Count the gap between **events** (a gate, a bank, an air, a jump), not only between gates. On Full 3's Berms a gate every 2.6 s was "very fun", because the banks and small airs filled the time between them. Gates alone: 1.6–2.6 s (GS), 0.8–1.0 s per pole (SL). No more than ~3 s without any event.
9. **Controlled entry.** Every segment starts at a set speed and heading, and the first input only starts the run. One variable changes per row. Source: [`test-maps.md`](test-maps.md) §1; phase 1q.
10. **Freeze the geometry.** Fix the slopes in the map, so tuning doesn't move them and baselines and hashes stay valid. A geometry change means a new map hash and new baselines. Source: phase 1k.
11. **Berm exits launch the rider at speed.** On steep walls at 22 m/s the rider leaves the snow over the exit. Design the exit (a back bank, or a run-out that catches), and give the recipe a crouch rule for the exit. Source: pro rides on Berms f22-45; phase 1s fast-entry cells.
    - **Update (2026-12-14, lesson 50):** a small air off a berm lip is fine, and part of the fun, when it lands soft. On Full 3's Berms five hops off the lips all landed perfect (impact 0.2–2.7). Design the exit so the hop lands on falling snow; only a hop that lands hard or flat is a fault.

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
    - **Superseded (2026-12-14):** a step-up is a climb. Keep step-ups on technique maps only, labeled "advanced". Competition maps have no climbs (lesson 50).
37. **Grade landings by impact, not angle.** An angle grade on a straight landing gives "perfect" only within ±0.2% of lip speed. Impact (speed into the snow) gives a human-sized window: perfect within ~±3% on big jumps (`test-maps.md` §4, `physics-model.md` §6).

38. **A recipe must ride the technique, not the sim's marker.** On Skill Run (phase 2a) the scripted rider crouched only at the sim's crest mark (~0.35 of each roller) and released past the top, so it absorbed and hopped, and "hold all" beat it by 0.3 s. Crouching from the trough on the way up and releasing at the pump window's best moment beat hold all by 0.68 s on the same rollers. Before blaming the shape, check the recipe's timing against `technique.md`. Source: phase 2a report, 2026-12-08.
39. **On a real course, a skill section sets the speed into the next one.** A good pump sends the rider into the kicker ~3–6 m/s faster than no input. Calibrate the next feature for the skilled arrival (the timed pump's lip speed lands perfect) and keep it safe for the unskilled one (no input lands on the deck, absorbed). Then skill pays twice. Source: phase 2a, 2026-12-08.
    - **Superseded (2026-12-14):** by lessons 48–49. Calibrate the next feature for the whole ±15% range of clean arrivals (the progressive landing of phase 2k), not for one skilled speed. A steep drop-in before a feature narrows the spread, and that is the preferred way to calibrate.
40. **A big drop after a skill section erases the skill.** On Skill Run the user's first full ride (64.67 s vs the scripted 61.9 s) left the rollers at 17.9 m/s instead of 21.2 (0 of 6 pump windows used), yet left the kick at 29.9 m/s vs 30.4: the kicker landing and the steep run-out pulled both riders toward the same speed. Gravity on a steep stretch converges speeds, so a gain or loss before it mostly disappears. To keep a skill gap, follow a skill section with gentle ground (≤ 10°) or another skill section, not a long steep drop. Same ride: 39 of 65 s were dead time (no gate, no feature), and turns never skidded (usedMargin 0.97–0.99, skidTime 0), so the gates were pass/fail, not fast/slow. Source: user run log, 2026-12-08.
    - **Superseded (2026-12-14):** the "gentle ground (≤ 10°)" advice conflicts with lesson 49. At 10° a standing rider holds only 18 m/s, under 70 km/h. Keep technical sections at 12–15°. Let skill pay in **time and line** (gates, banks, landings), not in a speed gap that must survive the slope. The dead-time finding (39 of 65 s) still holds, and lessons 49–50 answer it.

### Terrain on competition courses (direction, user, 2026-12-13)
41. **Natural terrain features, not a row of identical rollers.** On competition-course maps (Skill Run, Full 2 and the next real maps), replace the symmetric roller row with a few distinct terrain features, each with its own size, spacing and job, like the terrain of real alpine races: a **breakover** (the slope suddenly steepens, maybe blind), a **compression** (steep into gentle, the body is pressed into the snow), a **single knoll or natural roll** to absorb, a **sidehill** inside a turn. Between features, the ground may undulate gently and unevenly.
   - Why: the user finds the identical rollers forced, with no parallel in real races (rows of identical rollers belong to ski cross / boardercross). The fun log rated roller rows low (#9 "boring", #10 "not a great experience… I can barely see the hills"). Different features make each one a new decision (absorb, pump or pop) instead of a repeated motion. And small rollers can't be seen: with the stripe shader off, Skill Run's 0.75 m rollers (22.5 m wavelength) vanish from every camera, while 1.5–2.5 m rollers read clearly, mainly through the course edges rising and falling (World look W2 lab, 2026-12-13).
   - **Fixed per map, never random per run.** A course must be learnable through repeats (GDD §1). "Irregular" means designed or seeded once and frozen (rule 10).
   - **Anything that changes the time must be big enough to see.** Hidden bumps that slow the rider, throw them at speed, or open pump windows they can't read are "confusion about why you failed", which the GDD forbids. The gentle undulation between features stays below what the physics reacts to (no takeoff, no pump window, no felt speed change); check it with the scripted ride and no input.
   - The pump skill stays, on fewer and varied features (e.g. 2–3 rolls of different size and spacing, where the pump pays on some and absorbing is right on others). The symmetric row stays on the Rollers test map as a technique bench, and maybe later as an explicit ski-cross-style section.
   - Visual side: the course edges and what stands on them must rise and fall with the terrain, so height reads from the high camera (World look W1 framing C).
   - Started as a separate map-building task on 2026-12-13; the vocabulary, the undulation rules, the kicker rules and the first map below were **agreed with the user on 2026-12-13**.
   - **Superseded (2026-12-14):** parts of this lesson are replaced by newer decisions. The physics in it stays true.
     - **Expected speed:** 19.5–25 m/s, not 18–24 (lesson 49).
     - **The single roll with a job** (pump roll, absorb roll) is physics data only. Lone rolls aren't fun (lesson 46, fun #24). Real maps use banks, jumps and a soft rolling-hill surface.
     - **The kicker row's "prefer a narrow kicker with a slower bypass":** a climax kicker is mandatory and full width, after a steep drop-in (lesson 48). An optional kicker needs a bypass that is genuinely longer (lesson 47). Air is at most 1.5 s.
     - **The first-map design below (Full 3 v1):** a 5° base, a compression to 5° and a climb before the kicker. Full 3 stays as built, as a reference map. New maps don't copy this pattern: no climbs, no base under 12° in technical sections (lessons 49–50).

   **Why size alone doesn't decide it.** A roller must be ≥ ~1.5 m high to read from camera C (W2 lab), but at 20 m/s a 1.5 m roller on the Rollers wavelength is an absorb cell (rule 3). The takeoff depends on the crest's **radius**, not its height: the rider leaves the snow when v²/R > g·cos α standing (`takeoffG` 1 g), and when v²/R > 3.5·g·cos α crouched (`absorbTakeoffMult`). For a (1 − cos) bump of height H and length L, R ≈ L²/(2π²·H). So course rolls are **tall and long**, not low and tight: 1.5 m over 45 m has R ≈ 68 m (standing takeoff ≈ 25.8 m/s), so it is visible **and** pumpable at 20–22 m/s. All takeoff speeds below are estimates from these two rules. The sim reads tilt over ~1 m, so the AI measures the real ones when it builds.

   **Feature vocabulary (competition courses)**, at the expected 18–24 m/s. Camera: W1 framing C (about 40° down, `camHeight` 12, `camDist` 8, `camLookTime` 0.3).

   | Feature | Size and shape | Skill | What a mistake costs | How the player reads it from camera C |
   |---|---|---|---|---|
   | **Breakover** (the slope steepens) | From 8–12° to 15–20° (never past 20°, rule 18). Two kinds. *Rolling*: convex radius ≥ 80 m, nobody leaves the snow up to ~26 m/s. *Sharp*: radius 25–40 m; standing riders fly from ~16–20 m/s, crouched riders hold up to ~30 m/s | Absorb the edge, then push into the steep. The 4° steepening opens a `backsideStart` pump window, so a release there is a pump | Standing over a sharp breakover: 0.3–0.5 s of air with no steering. Put an offset gate ~1.2 s after the edge, so air means a late turn | The course edges and fences kink down; gates beyond the edge sit lower and appear later. **Blind is rare:** from camera C a drop to ≤ 20° hides almost nothing. At most a gate that shows late, one per map, learned through repeats (design principle 11) |
   | **Compression** (steep into gentle) | From 14–20° to 5–10°, concave radius 25–50 m. Load ≈ 2–2.5 g at 22 m/s. Spread the curvature change over ≥ 10 m (load change ≤ 0.5 g in 0.2 s, as for berms) | Mostly sensation (the load cue from 1.3 g). A gate inside it gets more grip (grip by load). Steep into gentle **keeps speed gaps** (the opposite of rule 40) | Almost none today. A compression that punishes a stiff rider would need physics (`physics-model.md` §10 item 6). **Agreed: sensation only for now** | Edges bend up; the load cue. Weak to read, which is fine, because it doesn't change the time |
   | **Single roll / knoll** | Three jobs, set by shape. *Pump roll*: 1.5–1.8 m over 45–50 m (R ≥ 65 m, standing takeoff ≥ ~25 m/s). *Absorb roll*: ~2.5 m over ~35 m (R ≈ 25 m; standing flies from ~16 m/s, crouched holds to ~29 m/s). *Pop roll* (pre-jump with a designed landing): later, not on the first map. Each roll has a real top: tan(base)·L/(π·H) ≤ 1 (rule 2) | Pump, absorb (later pop). Technique: crouch from the trough, release at the game's window (`technique.md` §2.1). On the absorb roll, hold through the top and release only low on the backside | Missed pump: ≈ −1.4 m/s, made bigger by a climb after it (rule 39). Missed absorb: air, then a late turn into the gate that follows | Edge silhouette rising and falling, plus shade on the backside under a low sun (W2 candidate). ≥ 1.5 m, or it doesn't read |
   | **Sidehill** (cross slope) | Cross tilt 4–8° over 2–4 gates (3–6 s). On a 40 m course that is a 3–5 m height gap between the two edges | Hold the line against the pull toward the fall line (`surfaceSteer` 1); a gate on the uphill side costs more | Drift down the hill: wide line, late gate or +3 s | One fence higher than the other; the rider visibly drifts. A deliberate exception to rule 26, which is for banked roads |
   | **Kicker** (built jump, rules 33–37) | The lip kicks up **+10–15° relative to the in-run** and ends abruptly: the snow falls away right after it, so **the first visible edge is the takeoff**. A table deck lower than the lip is fine (a small step-down) only if a rider 15% too slow lands on it, absorbed, and survives (rule 34). **No gap** on player maps (a short rider would fall into it: rules 18, 34). Recalibrate for one lip speed whenever the lip angle changes (rule 33) | Pop at the lip, absorbed landing, land-and-pump (`technique.md` §2.3–2.4) | Too slow or too fast: worse landing grade, never a crash within ±15% | A **straight in-run of 2.5–3 s with no gate** before it, with the lip visible from camera C ≥ 2.5 s ahead. Prefer a kicker **narrower than the course with a slower bypass** (the bypass is slower than the worst landing that doesn't crash: GDD §18, skipping never pays; rule 36). Fallback: full width with shaped ends at the fences, so the lip shows in silhouette |
   | **Background undulation** | See the undulation rules below | None | None | Nearly invisible, on purpose |

   Source of the kicker row: World look lab, 2026-12-13 ("Jump lips don't read", `world-look/README.md`). On Skill Run the 6° lip after a 14–16° in-run doesn't show, and the visible edge is the end of the deck, past the real takeoff, so a player who times on it is late. It's the same trap as rule 1, on a kicker.

   **Feature list in the map export.** Every terrain feature is listed in `swish.exportMap` with its type and key points along the course:
   - kicker: lip z and knuckle z;
   - roll: the game's top (where the pump window opens) and the visible crest;
   - breakover: start and end;
   - compression: bottom.

   Graphics can then draw a line exactly at the takeoff (World look W2d), and run-log analysis can name features. Check on the scripted ride: the sim's takeoff lies within 0.5 m of the listed lip.

   **Background undulation rules** (agreed 2026-12-13):
   - **Frozen:** 2–3 summed waves with a fixed seed, part of the map and its hash (rule 10).
   - **Below the physics:** amplitude ≤ ±0.2 m, wavelengths 45–100 m. That gives a pitch deviation ≤ 1.5° and vertical acceleration ≤ 0.27 g at 26 m/s. The ground never levels or rises (base ≥ 2.5°), so neither `groundFallsAway` nor `backsideStart` can fire. No undulation on a feature or within 15 m of one.
   - **Check:** build the map with undulation on and off (a dev map option), and ride no input, the scripted ride and hold-all on both. Pass when:
     - there are 0 `takeoff` and 0 `pumpWindow` events in the undulation spans;
     - `loadN` (0.1 s average) stays at 0.8–1.2 g;
     - speed differs ≤ 0.3 m/s at every point;
     - time differs ≤ 0.1 s per section.
   - **It doesn't make height readable.** Height reads from the features themselves (≥ 1.5 m) and from the ground **outside** the course edges, where bigger waves are free. That ground belongs to World look.
   - **Timing:** on-course undulation comes in Full 3 v2, after the first rides of v1.

   **First map: a new Full 3** (agreed 2026-12-13). Full 1 (Skill Run) stays the frozen yardstick. Full 2 stays as it is, for an A/B against the 6 rollers. Full 3 v1 is a copy of Full 2 with **only the `pump` section changed** (design principle 9, one variable). That change names and uses features that are already half there:
   1. `flow` (ends at 10° on Full 2).
   2. A gentle **compression** 10° → 5° (peak ~1.4–1.7 g; decided during the 2g build, 2026-12-13). Full 2 already has this transition; it gets a feature entry and smooth load.
   3. **Pump roll A**: 1.5 m over 45 m.
   4. About 1.2 s of base.
   5. **Absorb roll B**: 2.5 m over 35 m, with an offset gate about 1.2 s after its crest.
   6. About 1.8 s of base.
   7. **Pump roll C**: 1.8 m over 50 m.
   8. `climb` as in Full 2. Its rounded crest (R 65 m) is a **rolling breakover** into the kicker in-run.

   Uneven gaps between the rolls (rule 8, fun log #23). Top check on the 5° base: A 0.84, B 0.39, C 0.77 (all ≤ 1). The pump now lives on two different rolls, the absorb roll punishes a reflex pump, and "skill pays twice" (rule 39) stays through the climb. The kicker stays as in Full 2 in v1, so we know which change moved the time. The kicker rules, the sidehill and the undulation come in v2 or the next map. Prompt: `prompts/phase-2g-full-3-natural-rolls.md` (2026-12-13).

42. **Air over a knoll is free if it lands on its backside; its cost must come from the line.** In our sim a rider who flies over a knoll and lands on its falling backside keeps their speed. A pop there even lands "perfect" and adds a land-and-pump, while an absorbed rider gets no pump on that roll (one window per roll, at the top). In phase 2g the reflex pump on absorb roll B was 0.06–0.1 s *faster* than the absorb on raw time. Trying to make the air cost by itself (phase 2g.1 draft: an asymmetric knoll with a near-flat landing zone) failed:
   - the concave foot can't stay under 0.5 g per 0.2 s in ~15 m (1–2 g; it needs 25–30 m);
   - flyers at 15–19 m/s land on the backside anyway;
   - the flat lifts the course 2–3 m and slows every rider by 1.5–2.5 m/s.

   So make the air cost through the **line**: put a gate close after the knoll (~0.9 s after the crest, offset ~5 m), so any flight of ≥ 0.3 s misses it, as in real races, where air costs the line into the next gate. Steering is weak while crouched, so the turn starts at the release past the crest; check that a 0.1 s late release still passes. **Release well past the crest:** on Full 3's roll B (2.5 m / 35 m, R ≈ 25 m) a release 1–4.5 m past the crest still throws the crouched rider (0.12–0.53 s of air); 5 m past is safe. **On an absorb roll, absorbing is simply holding the crouch:** no pump window is open after the top, so a later release gains nothing over staying crouched (hold beat absorb by 0.01 s on the Terrain generator's "Full 3 rolls", phase 2i). The release past the crest matters only to steer, since steering is weak while crouched. That pushed the gate to **20 m past the crest** (~1.05 s at 19 m/s): at 17–19 m the timed rider can't make a 5 m turn, and at ≥ 21 m flyers start making it (phase 2g.1). Source: phase 2g verification and the 2g.1 questions; user decision (option A), 2026-12-13.


43. **What a single roll asks for, measured (Terrain generator sweep, 2026-12-13).** The sweep took a lone roll on a 5° base and varied it: h 0.75–3 m, l 25–60 m, entry 16 / 20 / 24 m/s. It ran 72 cases on the default tuning, with the five ride styles of `swish.v2.report`.
    - **A pump roll needs two things:**
      1. **A real top:** tan(base) · l / (π · h) at most about 1.1. Above about 1.2 (for example 0.75/35, 1/45, 0.75/45) no pump window opens, and every style rides the same. The roll is decoration.
      2. **A standing takeoff speed above the speed at the crest.** The pump release stands the rider up. If a standing rider leaves the snow at the crest speed, the pump flies (0.3–0.6 s of air) and earns half or less.
    - **The pump gain doesn't grow with size.** A clean pump earns about 0.4–0.55 s over a held crouch at 16 m/s, about 0.4 at 20 and about 0.3 at 24, from 1 m / 25 m up to 3 m / 60 m. A bigger roll only adds risk.
    - **Tall, long rolls are safe pump rolls and can be seen.** 2.5/60 and 3/60 have a real top of 0.67 / 0.56, a standing takeoff of 26.9 / 24.5 m/s and a crouched load peak of 1.5–1.6 g. Pump wins with the same gain at 16–24 m/s, and neither one flies. **Use these instead of small rollers** (0.75/22.5 can't be seen; rule 41).
    - **Short, tall rolls** (l 25 with h ≥ 2.5, or l 35 with h 3 at 24 m/s): pump and pop both fly, and the held crouch ties pump or wins. These are absorb rolls by shape. Their skill is staying down.
    - **Pop never won on a lone roll.** It is always behind pump, and behind hold on the absorb shapes. Air over a roll is a cost, so pop needs a reason, such as a kicker or a gap (step 2).
    - **The absorb style equals hold everywhere** (within ±0.03 s), as decision 5 of phase 2i found.
    - **Only one crash in 72:** no input on 3/25 at 24 m/s. Landings after flights were mostly perfect or good.
    - **Next sweeps:**
      - gates after rolls: distance × offset × speed;
      - two rolls in a row: spacing;
      - breakover radii.

44. **Where to put the gate after an absorb roll, measured (Terrain generator sweep, 2026-12-13).** The sweep used roll 2.5 m / 35 m (Full 3's B) on a 5° base, with a gate after the crest. It varied the distance (`dt` 0.8–1.4 s at 20 m/s, that is 16–28 m) and the offset (centre 4 / 5.5 / 7.5 / 9 m), at entries of 18 / 20 / 22 / 24 m/s. It ran 96 cases × 4 speeds on the default tuning, in about 1.8 s.
    - **Riders who stay down always make it.** Hold and absorb passed every gate in the sweep (margin about 2.5–3 m), even 16 m after the crest with a 9 m offset at 24 m/s.
    - **Flights miss only when the gate is close and well to the side:**
      - At 20–24 m/s, pump and pop miss at 16–20 m (0.8–1.0 s) with an offset ≥ 7.5 m, or at 22 m with 9 m.
      - At 18 m/s pump flies less (0.42 s). It makes a gate 20 m / 7.5 m away and wins (11.56 vs 11.94 s). That is Full 3's gate today.
    - **The gate that works at every speed from 18 to 24 m/s is about 16 m (0.8 s) after the crest, centre 7.5–9 m to the side.** At 9 m, pump misses by 2.0 m at 18 and by 3.7 m at 24, and hold passes by 2.5 m.
    - **Far or near the line, the gate costs nothing.** At 1.2–1.4 s, or with a 4–5.5 m offset, the flyers make it and pump wins.
    - **Caution:** the report's styles steer better than Full 3's scripted rider. GAMEIX found the scripted rider couldn't make a 5 m turn 17–19 m after B's crest (phase 2g.1). Check a candidate with `scriptedRun` and a human before it goes into a map.
    - **For Full 3:** the gate at 20 m / 7.5 m stops flyers only from 20 m/s. To also stop them at 18 m/s, move it to about 16–18 m with a 9 m offset, if the scripted rider and the player can make it.

45. **Rolls in a row, and breakovers, measured (Terrain generator sweeps, 2026-12-13, default tuning).**
    - **Rolls in a row add up, and the spacing doesn't matter.** The sweep put two 2.5 m / 60 m rolls (and two 1.5 m / 45 m) with 0 to 2.5 s of flat between them, at 16 / 20 / 24 m/s.
      - Pump uses both windows every time and never flies.
      - The total gain over a held crouch is 1.0–1.3 s at 16–20 and 0.8–0.95 at 24, about 0.5 s per roll.
      - Back to back is only 0.05–0.1 s worse than 2.5 s apart. At 60 m a roll already takes about 3 s, so the rhythm is slow and easy to read.
    - **A breakover is not a skill test on its own:**
      - Steepening from 10° to 14 / 18 / 20°, or from 5° to 20°, with radii 20–120 m at 18–26 m/s: **only the standing rider (no input) leaves the snow, and only on sharp ones**. That means r 20–30, or r 45 from about 25 m/s.
      - The flight is short (0.1–0.38 s) and costs almost nothing: 0.02–0.09 s over the feature.
      - A crouched rider never flies, and no style crashes. The 0.9 s gap between no input and hold comes from the tuck, not from the breakover.
      - The static liftoff speed is close to the measured one: r 30 → 16.7 m/s, r 45 → 20.4, r 80 → 27.2.
    - **So a breakover is a sensation and a sight line** (the slope drops away ahead), not a time choice. To make it matter, put a gate close after it, as after an absorb roll (lesson 44), so a hop costs the line. Rolling breakovers (r ≥ 60) are calm and safe at any speed.

46. **New terrain direction (user, 2026-12-13, after fun #24): two kinds of terrain, not single rolls.** Lone rolls with a job ("pump here, absorb there") aren't fun: there's no goal the player can see, and no reward they can feel. Gates under rolls didn't appeal either. Instead:
    - **Real kickers, from time to time, with a steep landing that catches the rider and turns the drop into a fun burst of speed.** The jump is the event: a clear in-run, a lip, real air, a landing slope that lands soft, and a run-out where the speed shows. This revives the Kicker lab question (prompt 2h, on hold) with a new focus: **the speed boost after the landing**.
    - **Small hills as a whole surface:** a field covered in small bumps, not a row across the course. A map can then put a **slalom on that surface**, and the rider has to **find the best line** ("the royal road") through it. The skill is reading the terrain and choosing a path, not timing one move on one roll.
    - **Open** (design talk with the user, before any prompt):
      - how often kickers come, how big they are, and whether they're optional;
      - the size of the bumps, and what makes one line better than another;
      - whether small bumps can be seen from the race camera (fun #10).
    - The Terrain generator's single-roll sweeps (lessons 43–45) stay as physics data, not as the design.
    - **User decisions (2026-12-13):**
      - **Kickers are optional, with a bypass, and the kicker must pay.** A rider who takes the jump should come out ahead of one who takes the bypass, in time and in exit speed you can see.
      - **Big jumps:** real air, about 2 s of flight, not small hops.
      - **The bump surface is soft, rolling hills** (pump-able), not moguls.
      - **Superseded (2026-12-14):** "about 2 s of flight" became **at most 1.5 s** (lesson 47). "Optional with a bypass that pays" became: a climax kicker is mandatory, full width (lesson 48); an optional kicker only with a genuinely longer bypass (lesson 47).
    - **Physics note for the kicker's payoff:** air doesn't create speed by itself. Both lines lose the same height, and drag works in the air too. So the gain must come from the design:
      - a **shorter, straighter line** over the jump against a longer or flatter bypass;
      - the **landing pump window** (≥ 8°) on a steep landing that matches the flight, for a soft catch and an extra push;
      - an exit where the speed shows (fun #15).

      A soft landing keeps the speed. A flat or mismatched one loses it.
    - **Feeling the speed** (user, 2026-12-14) belongs to presentation, not physics. World look owns the camera, FOV, scenery near the edge, speed lines and the km/h HUD. The riding-feel session owns only the triggers from the sim and the honesty rule: the HUD shows the true speed × 3.6, never inflated.
      - Part of this already exists: `camFov` widens by `camFovMaxAdd`, and there are `speedLines*`, `speedStreaks`, a camera vibration and wind sound. Step one is a trial link over those keys at 25–30 m/s.
      - Speeds of 25–30 m/s were never tested for turns, landings or readability (`physics-model.md` §7). The riding-feel session offered to check the sim side once a map goes there (ask the user first).
      - **Map-building's part** (agreed with World look, W2f): decide where objects stand near the course edge to give optic flow (trees, flags, markers close to the line in speed sections), and mark **speed sections** in the map export so the speed camera can switch on there. The objects themselves come from World look's kits (W6–W8).

47. **A jump pays in speed, not in time, unless the bypass is longer (phase 2k, 2026-12-14).** On the Terrain generator's kick (1.5 s of air, `vk` 21.5 m/s), the jump line leaves the run-out 2.2 m/s faster than a bypass that loses the same height. Yet 10 s later it is **0.12 s behind**.
    - The ramp costs about 1.5 m/s before the lip, and drag works in the air. The landing turns the drop back into speed, but the time spent climbing and flying is lost.
    - A bypass that loses its height later doesn't help: at ≤ 20° it already needs its whole length.
    - **So a jump can only win on time if the way around is genuinely longer or slower:**
      - a bypass that swings out and back (two turns);
      - a bypass that loses less height;
      - a gate on the bypass line.
    - **2.0 s of air can't land good at ±15%:** fast riders hit 6.8–8 m/s, and the lip would need ~38° over the in-run. **1.5 s is the largest air that lands good** from −15% to +15%, held or standing.

48. **The jump is the high point: arrive fast, leave fast (user, 2026-12-14).** On Full 1, 2 and 3 a climb leads into the kicker, so every rider reaches the lip slowly (Full 3: 11–17.5 m/s at the lip, 6.2 m/s over the climb's crest with no input). The user: that makes no sense, because the jump should be the climax.
    - **Rule:** a big jump gets a **steep drop-in** before it (a descent at 15–20°), then the ramp. No climb before a kicker.
    - **Why the climb was there:** it was meant to cut speed so one calibration fits every rider. But a climb **widens** the spread in percent. A steep drop-in **narrows** it, because gravity adds the same speed to everyone: for example, 15 vs 21 m/s (±17%) becomes 23 vs 29 m/s (±12%) after +8 m/s. So the drop-in is better for calibration too, and the progressive landing of phase 2k covers ±15%.
    - **A climax jump can be mandatory**, as jumps in a real downhill are: full width, no bypass. Then there's no payoff to prove against a bypass (lesson 47). The skill is the landing: land soft, and pump on landing (+0.23 s, +0.7 m/s in phase 2k). A pop at the lip is an expert option.
    - **Drops (ledges), an idea from the user** (Grand Mountain Adventure): the slope ends at an edge, and the rider falls onto a steep slope below. A drop has **no ramp to climb**, so it loses none of the ~1.5 m/s that a kicker's ramp costs (lesson 47). It turns height into speed early, and can pay on time even as an optional line.
      - It lands soft when the slope below follows the fall path (about 30–35°, like a kicker landing), and it works over a wider speed range than a kicker.
      - It looks natural: a rock band or cornice edge, not a built structure.
    - **Next:**
      - a mandatory full-width kick with a drop-in, and a `drop` feature, in the Terrain generator;
      - then the speed map's climax.
      - Full 1–3 keep their climbs as they are (they are reference maps).

49. **Never below 70 km/h (19.5 m/s) (user, 2026-12-14).** Every stage where the user rode at 40–50 km/h was "so boring you want to close the game". It's the same finding as fun #1, where the 20 m/s row was the most fun and the 14 / 17 rows had dead time. **Design every map so a rider who rides it cleanly never drops below 19.5 m/s**, from the spawn to the finish.
    - **Set gate spacing in seconds, not metres:** distance = v × t. At 20 m/s a pole every 0.8 s is 16 m, and a GS gate every 1.6 s is 32 m. At 25 m/s they are 20 m and 40 m. The Slalom generator already works this way (`t`, with `m` for the line).
    - **Slope:**
      - a standing rider with no input holds 18 m/s at 10°, 22.9 at 15° and 26.9 at 20°;
      - turns scrub speed, so technical sections need about 12–15° (the Slalom generator chose 12.1° for v 20, t 0.8, m 1.0);
      - no flats or climbs that pull a clean rider under 19.5 m/s. That rules out the climb before Full 1–3's kicker (lesson 48).
    - **After a mistake,** the slope must bring the rider back above 19.5 m/s within about 3 s. Being stuck slow isn't fun (fun #2).
    - **Spawn at ≥ 19.5 m/s.** The start ramp doesn't count as a stage.
    - **Upper limit:** physics, camera and readability are untested above 25–30 m/s (`physics-model.md` §7). Speed sections and drop-ins that go there need a check first.
    - **This answers the "real slalom is slow and steep" question:** our slalom stays fast (20+ m/s), with real slalom's tempo (0.8–1.0 s per pole).

50. **Gates on banks at speed are the fun core; no climbs (user, 2026-12-14, fun #25).** On Full 3 the user found the Berms section, right after the kicker's drop, "very fun": 19.1–22.3 m/s, a gate every 2.6 s, banks that load the rider to 1.3–2.4 g, and five small perfect airs off the berm lips. The Rolls and Climb before it fell to 9.3 m/s with 10–20 s between gates, and were the dead part of the run.
    - **No climbs in competition maps.** A climb only costs speed and breaks lesson 49. If the terrain must rise, the course goes around it.
    - **Walls in real maps.** The Wall lab walls (`cn20` canyon, `sb26` switchback) were fun (fun #17), but no real map uses them yet. The user's idea is a canyon or gully slalom: enter fast, and swing from the right wall to the left wall, taking a gate on each wall.
      - Put each gate high on its wall, so the bank does the turning and the rider feels the load.
      - Space the gates in seconds (lesson 49), about 1.6–2.6 s, and keep the rider at ≥ 19.5 m/s.
      - Build the walls by rules 15–28 (Newton-checked, no ditch, no drop, a soft back), and try every new shape in Wall lab first.
      - It fits the speed map, and can be a section in the others.
      - **The canyon sets its own tempo.** A rider in a U-shaped canyon swings from wall to wall by itself (lesson 21). Wall-to-wall time is about π·√(r/g): r 6 m → 2.5 s, r 10 m → 3.2 s, r 15 m → 3.9 s. Space the gates from the canyon's radius, so the rider flows with the swing instead of fighting it.
    - **User decisions for the Terrain generator step 3 (2026-12-14, prompt 2l):**
      - both a `canyon` (U, two walls) and single-side `bank` walls that alternate;
      - each gate sits **high on its wall**, so the rider must ride the wall to pass;
      - wall height is a key, default about 2.5 m, so sweeps can find the fun height;
      - `drop` comes in now, not later: phase 2k's 1.5 s kick already came out as a step-down drop (its lip points 3.7° below horizontal), so the geometry exists.

51. **A toolbox, not one-off maps (user, 2026-12-14).** The generators should become a bank of building blocks with keys that tune each one toward easier or harder, so we can compose many different maps at many difficulty levels.
    - Every feature is parametric, and every key says which way is harder (`generators()` lists it).
    - Every feature ships with Easy / Medium / Hard templates.
    - The report checks the competition rules on any composition: the clean rider's minimum speed (≥ 19.5 m/s) and gaps of more than 3 s without an event.
    - A map is then a spec string, frozen by its hash (lesson 10), and difficulty comes from the keys, not from new code.
    - **The recipe that worked:** a steep drop-in, then gates on banked terrain at GS tempo, with small airs the rider doesn't have to plan for. Use it as the reference feeling for map 1 and the discipline maps.
52. **Time features at the speed the rider really has, not at `v` (2026-12-14, phase 2l verification).** `base auto` picks the pitch where a *standing* rider holds `v`. A tucked rider keeps accelerating: to 28–31 m/s on 12–15° walls, and to 34 m/s after a drop. Walls timed at `v` are then ridden ~35% too fast. Banks Hard, Canyon Hard and the sampler had no clean rider (gates missed, rides over the top, 6–13 g), and Banks Medium already peaked at 4.1 g against the Berms' 2.4 g.
    - **Correction (2026-12-14, phase 2l1):** the 28–31 m/s on walls came from the report's `hold` style, which doesn't ride walls the way a player does. On Valley · Narrow, the L2 bot passes 6/6 but *loses* speed on the sides (21.1 → 18.1 m/s), and the user felt no speed gain. Check speed on walls with an L2 bot ride or a run log, not with the report styles. The runaway after a drop and on a steep pitch with `base=auto` still stands.
    - Time every wall from the clean rider's measured arrival speed, and re-time after every feature that adds speed (a drop, a steep slope).
    - Or cap the speed with the pitch: choose the pitch so the *tucked* rider settles near the target (about 22–25 m/s). Above 25–30 m/s is still untested for feel.
    - The canyon's free swing matches π·√(r/g) within 2% (r 8: 2.90 s, r 10: 3.23 s), so the canyon radius really sets the tempo.
    - Drops built as "landing follows the flight" (2l, option a) land perfect at `vd`, and good at ±15% and at 12 m/s, on every template.
53. **In real maps, walls are the mountain's own sides, not built banks (user, 2026-12-14, after riding the 2l canyons).** The user often rode up and over the canyon tops, and pictures that as riding up the side of the mountain, not as a mistake. Canyon and Banks were tests of how turning on a wall soaks up speed, and that works very well.
    - In competition maps, the terrain beside the course is a natural slope that keeps rising (a valley side, a gully), with no sharp top edge, shelf or fence close by. Riding high costs time, never a crash.
    - Most gates sit on the open slope. **Some gates are placed where you must use the side** to make them, as a skill choice.
    - The `bank` / `canyon` tools stay as test blocks.
    - **The decisions for `valley` (user said yes to the recommendations, prompt 2l1):**
      - a valley (both sides rise) first; the open sidehill with a falling side comes later, with trees on the falling side;
      - the sides are uneven at times (`skew`);
      - the valley narrows and widens slowly, each change over 5–10 s (`vary`). A narrower floor gives a faster tempo, so width is a difficulty key;
      - side gates come two ways: a single side gate about every 4–6 gates in open stretches, plus one or two "valley sections" per map, 3–5 gates in a row on alternating sides (the berms feeling);
      - `base=tuck`: the pitch is chosen so the tucked rider settles at `v`.
    - Supersedes lesson 50's "walls in real maps" sub-block only where it says built walls with a top, a shelf and a fence.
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
| Skill Run (`skill-run`) | player (first real map) | A full ~50 s run with 7 sections (rhythm, flow, pump, kick, canyon, trees, control) and per-section splits: how far apart players end up and where the gap comes from; the yardstick for steering variants and boosts. | prompt written 2026-12-08 (`prompts/phase-2a-skill-run-map.md`), not built | Keep fixed once accepted (frozen). First of the showcase maps. |
| Maps V2: Slalom (`v2-slalom`, generated) | technique (T1 carving), generated | One technique per map, set by a spec (speed, seconds between gates, line margin vs. the carve limit, gate width, gates) and named levels Easy / Medium / Hard, built at runtime from the screen, a URL or `swish.v2`. Replaces fixed grids for this technique (user direction 2026-12-09: only deliberate techniques with feedback are tested; accidental behaviour goes to a separate list or illustration maps) | prompt written 2026-12-09 (`prompts/phase-2c-maps-v2-slalom-generator.md`), not built | Calibrate the levels after publish with human-timing riders. Next generators: Pump, then Landing, Berm |
| Full 2 (`full-2`) | player (full run) | Skill Run copy built to separate players: rhythm R 16 with an uneven rhythm, a climb after the rollers (speed gaps grow on a rise), kicker landing ≤ 35° with a short run-out, 5 linked banked turns (12 m lane, R 30–40, 20–25°) instead of the canyon, +3 s per missed gate. | prompt written 2026-12-08 (`prompts/phase-2b-full-2-map.md`), not built | Full runs category: Full 1 = Skill Run, Full 2 = this. Keep as is: the A/B reference for Full 3 (6 rollers vs. 3 different rolls). |
| Full 3 (`full-3`) | player (full run) | Natural terrain instead of a roller row (rule 41): Full 2 with the `pump` section replaced by a compression, pump roll A (1.5 m / 45 m), absorb roll B (2.5 m / 35 m) with a gate after it, pump roll C (1.8 m / 50 m), into Full 2's climb. Do varied rolls read from camera C, separate riders as well as the rollers did, and feel less forced? | planned 2026-12-13 (agreed with the user); prompt written 2026-12-13 (`prompts/phase-2g-full-3-natural-rolls.md`); built (phase-2g, map `08e61f03`) and **verified by Claude** 2026-12-13: checks pass, scripted 69.18 s, no-input rolls +8.16 s, kicker safe for every style. Open: the reflex pump on B costs only the missed gate (air over B is free in time); the no-input crest speed is 5.0 m/s; roll B is faint from camera C in today's light. Fix prompt for the first two: `prompts/phase-2g1-full-3-roll-b-and-climb.md`; after the AI's questions the user chose option A (2026-12-13): B stays as in 2g, the gate after B moved to 20 m (~1.05 s) past the crest, where flights over B miss it and the timed rider passes (lesson 42), and the climb was lowered to a 3.85 m rise, so no input crests at 6.2 m/s. Built (map `0c9235a4`), not verified yet | v1: only the pump section changes. v2 (after the first rides): the kicker readability rules, a sidehill, background undulation. |
| Kicker lab (`kicker-lab`) | technique / readability (test) | Kickers built by rule 41's kicker row against today's shape, one variable per cell (rule 9). **Reference K:** a clear lip **+12° over the in-run** that ends sharply; a deck **0.5–0.8 m below the lip** (a small step-down); **narrow (~10 m) with side faces and a bypass** on both sides; a straight **2.5–3 s in-run with no gate**, its slope near the terminal speed (~10° for 18 m/s) so the start speed sets the lip speed; a straight 30–35° landing; one design speed. **Cells (18 m/s):** **A18** = K; **B-soft** = a soft lip (~+4°, long transition, like Skill Run): the control; **B-full** = full width with rounded ends at the fences; **B-today** = soft lip + level deck + full width (Skill Run's shape). Each cell is built for one speed: at 0.85 / 1.0 / 1.15× with an absorbed landing nobody crashes, and design speed with a pop lands perfect on the straight landing (rules 33–37). The scripted ride takes off at every lip: lip-to-takeoff ≤ 0.3 m. The lip is in frame from camera C ≥ 2.5 s ahead. The scripted flight is long enough to judge from the camera (~1.2–1.5 s). Bypass time reported against the jump (it need not be slower on a test map; it must be on a player map). Every kicker is in the `features` export (`kicker`: lip, knuckle, landingStart, x0/x1, lipDeg, inrunDeg, full; same format as phase 2g and W2d). | agreed with the user 2026-12-13 (reduced version: 4 cells; the size ladder A14/A22 and B-level dropped); prompt written 2026-12-13 (`prompts/phase-2h-kicker-lab.md`, segments `k18-a` / `k18-soft` / `k18-full` / `k18-today`), **on hold** (user, 2026-12-13): first understand the hills with the Terrain generator, then decide between this map and the generator's `kick` feature | Build after phase 2g. It's the bench for World look W2d (lip marks) and W2e (air cues): "before" shots without marks first, to see whether a well-shaped lip reads by itself. Exception to rule 18: the face between the lip and a lower deck may fall up to 35° and ~0.8 m (a slow rider rolling off just drops a little). Separate map, so Jumps & landings keeps its hash. |

**Custom maps and the Terrain generator (designed with the user 2026-12-13).**
- **Names.** The Map screen's "Maps V2" area is renamed **"Custom maps"**. It holds the generators **"Slalom"** (today's, `?gen=slalom`) and **"Terrain"** (new, `?gen=terrain`). URLs and `swish.v2` stay the same, so old links keep working.
- **Why.** Each map-shape question took a full build (Full 3 roll B, phase 2g.1, lesson 42). With a generator, Claude sweeps the ride styles per feature in minutes, and the user rides the candidates as links, as with the slalom generator. What works is frozen into the real maps (Full 3 v2 and on).
- **Spec.** Top-level keys:
  - `v`: entry speed;
  - `base`: slope; `auto` = the pitch whose terminal speed holds `v`, or a number, e.g. 5° for pump tests;
  - `w`: course width;
  - `seed`.

  Then `f`: a list of features in order, in the style of the slalom `stages`. Example (Full 3's rolls): `?gen=terrain&v=20&base=5&f=slope:5,r40_gap:1.5_roll:1.5,45_gap:1.2_roll:2.5,35_gate:0.9,5_gap:1.8_roll:1.8,50`. The exact syntax is the AI's to propose; it must stay readable.
- **Few building blocks; the job is measured, not declared.**

  | Block | Parameters | Covers |
  |---|---|---|
  | `roll` | height, length, asymmetry (face vs back); optional `job` | pump roll, absorb roll, pop roll (an asymmetric roll followed by a steep `slope` as its landing), a Rollers-style row (several equal rolls) |
  | `slope` | the new pitch, transition radius | breakover (steeper; rolling with a large radius, sharp with a small one) and compression (gentler) |
  | `gap` | seconds at the expected speed | spacing |
  | `gate` | seconds after the previous feature, side offset (m) | a gate after a feature (lesson 42) |
  | `side` (step 2) | cross tilt, length | sidehill |
  | `kick` (step 2) | design speed, lip kick over the in-run, deck drop, width, ends | built kickers; the deck and landing are calibrated automatically for the design speed (rules 33–37) |
  | `und` (step 3) | amplitude, seed | background undulation between features (rule 41's undulation rules) |

  - **`job` is an expectation only** (`pump`, `absorb`, `pop`). It never changes the shape; the report flags a mismatch when another ride style wins.
- **Report per feature.** Computed with no ride:
  - steepest fall (counting the base);
  - whether the roll has a real top (tan(base)·L/(π·H) ≤ 1);
  - standing and crouched takeoff speeds;
  - expected load.

  Then the generator **rides every style**:
  - no input;
  - crouch held;
  - timed pump;
  - timed absorb (crouched over the top, release past it);
  - pop at every top;
  - standing.

  Per feature: time, speed in and out, air, landing grade and impact, pump windows opened and used, gate passed. It also says which style wins on each roll (the measured job). Through `swish.v2` and on the Terrain screen.
- **Ready-made templates:** Full 3's rolls; a Rollers row as the control; later Kicker lab's four cells as `kick` templates.
- **Steps.**
  1. The rename, `roll`, `slope`, `gap`, `gate`, `job`, the report, the templates.
  2. `kick`, `side`. **`kick` comes first** (user, 2026-12-14, rule 46). Prompt: `prompts/phase-2k-terrain-generator-kick.md`, not run.
     - **What the user asks for:** an optional big jump, about 2 s of air, with a bypass, and the jump must pay.
     - **Keys:**
       - `air`: flight time at the design speed, 1–2.5 s, default 2.0;
       - `land`: landing angle, 28–36°, default 33;
       - `vk`: design lip speed. `auto` is the speed a crouched rider carries to the lip;
       - `kw`: kicker width (m), default 10;
       - `by`: bypass side, L or R.
     - **Computed by the generator:**
       - the lip angle, so the flight lands parallel to `land`;
       - the step-down knuckle;
       - the landing length, so ±15% of `vk` lands on the straight part (rules 33–34), with the sweet spot in its middle;
       - the run-out transition, kept under the smooth-load limit.
     - **Geometry check:** a 2 s flight that lands at ~33° needs a takeoff about 20° **above horizontal**. On a 10° in-run that is a lip about 30° over the in-run, much steeper than the +10–15° of the small kickers in rule 41. At 20 m/s that gives about 38 m of flight and about 6 m of drop.
     - **The bypass:** a lane beside the kicker, behind 30–35° side faces. It loses the same height **later and more gently**, and rejoins after the run-out.
       - **The jump drops early, so it carries more speed sooner.** That, plus the landing pump, is where its gain comes from.
       - **Target:** the best jump line beats the bypass by at least 0.5 s to the finish, and leaves the run-out at least 2 m/s faster.
     - **Report, per style:**
       - styles: through the kicker with the crouch held, with a pop at the lip, with a pump on landing, and standing; plus the bypass, crouched;
       - at `vk` and at ±15%;
       - flight time, touchdown distance from the sweet spot, impact and grade, exit speed, time to the finish;
       - the payoff against the bypass.
  3. `und`, then an automatic course composer (as planned for slalom).
- **Every generated course we try** (slalom and terrain) goes into `generated-maps.md`, with its link and result.
- **Status:** design agreed with the user 2026-12-13. Step 1 built (`prompts/phase-2i-terrain-generator-step1.md`) and verified by Claude 2026-12-13. `swish.v2.report` has no `overlay` yet, so reset "My tuning" to the defaults before a sweep. Kicker lab (phase 2h) waits until the hills are understood with this generator.

**New maps to come** (separate set, [`map-recipes.md`](map-recipes.md) §5):
- Player skill maps, one skill each: Pump, Absorb, Pop, Land, Tuck, Berm, Carve, Rhythm. Then combos.
- After those: the 2–3 showcase maps.

**For the next build prompt** (bundle; no build of its own):
- Delete Test Mountain. Check which `swish.checks()`, bot baselines and specs use it, and say so in the prompt.
- Map cards: label the limit markers (Tempo t20-1.3, t23-1.0; Arc a20-r16) and the Rollers control cell (v16-h0.75). Write the per-cell skill on Rollers (pump / absorb / mixed / control).
