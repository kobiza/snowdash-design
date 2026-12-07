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

---

## 2. Map catalog (revisit, decided with the user 2026-12-06)

| Map | Kind | What it helps us check | State | Decision |
|---|---|---|---|---|
| Test Mountain (`test-mountain`) | old sandbox | Nothing specific: a random mix built before the test maps. No player tier finishes it (crash in the tree corridor at ~35 s). | legacy | **Delete**, in the next build prompt. Later, replace it with 2–3 **showcase maps**: full runs that combine skills from the technique set, to show what a real map should feel like. |
| Slalom ladder (`slalom-ladder`) | physics / technique | The carve limit: radius (r28 … r10) × entry speed (14/17/20 m/s). Every design rule leans on this number. | good, frozen | Keep. Mark which cells are past the limit on purpose. |
| Tempo ladder (`tempo-ladder`) | physics / technique | How fast turns can come: fixed time between gates (2.0 … 1.0 s) at 17/20/23 m/s. | t20-1.3 and t23-1.0 beyond every tier | Keep. Label t20-1.3 and t23-1.0 as **limit markers** in the map card. |
| Arc track (`arc-track`) | physics / technique | Holding a carve at a fixed radius (R40 / R25 / R16). | a20-r16 beyond every tier | Keep. Label a20-r16 as a **limit marker**. |
| Rollers (`rollers`) | technique | Crouch, absorb and pump on rollers: 3 heights × 3 speeds. | Cells now known per skill (§1 lesson 3) | Keep as a technique bench, and write the per-cell skill in the map card. Keep v16-h0.75 as a labeled **control** ("nothing to pump"): if a physics change makes it pumpable, that shows up. The Pump and Absorb player maps take their geometry from the matching cells. |
| Berms (`berms`) | technique / feel | Banked turns: wall 0/15/30/45° × speed, plus 12 fast-entry cells (1s). | 1s: turns feel much better (user, 2026-12-06) | Keep. Add a crouch rule for berm exits (lesson 11). |
| Jumps and landings (`jumps-landings`) | technique | Lip pop and landing quality: hop & catch, big air. | Only 4 cells sampled in the pro rides | Keep. Review all its cells the way Rollers was reviewed, **later**: before the Land/Pop player map (Pump comes first). |
| Turn lab (`turn-lab`) | lab | Steering on perfect planes (0–26°), from the fall line. | new in 1q | Keep. A tool, not a test of skill. |

**New maps to come** (separate set, [`map-recipes.md`](map-recipes.md) §5):
- Player skill maps, one skill each: Pump, Absorb, Pop, Land, Tuck, Berm, Carve, Rhythm. Then combos.
- After those: the 2–3 showcase maps.

**For the next build prompt** (bundle; no build of its own):
- Delete Test Mountain. Check which `swish.checks()`, bot baselines and specs use it, and say so in the prompt.
- Map cards: label the limit markers (Tempo t20-1.3, t23-1.0; Arc a20-r16) and the Rollers control cell (v16-h0.75). Write the per-cell skill on Rollers (pump / absorb / mixed / control).
