# Swish Run — Phase 1m: Skill Maps for Jumps and Berms, Lip Pop, Landing Quality

This prompt is self-contained. Build on phase 1l: the pop happens only up to the top, the extend cue, the bot technique, and the `window.swish` API.

## Why
We're building the player's skill set before we build levels. The Rollers map covers pumping. Two skills have no test map yet:
- **Jumps.** Small hops that land on a hill, and big jumps for speed and distance. The only kicker today is the one on Test Mountain, and it has a bug: **a release at the lip does nothing.** On Test Mountain, with a crouch held 80 ticks before takeoff and a release every 4 ticks, the result is the same on two lines (x 5.46 and x −2.45):
  - 36 to 24 ticks before takeoff, the extend pops (terrain class 1). The skier lifts off from the ramp face 0.1–0.2 s before the lip.
  - For the last 20 ticks before takeoff (about 2.7 m), the terrain reads as **class 0** with pitch 0. A release there, at the lip itself, gives `none`.
- **Berms (banked turns),** like in skier-cross, where the outside of the turn is higher so you can turn at speed. The sim already responds to camber in the right direction. On Test Mountain's side slope (11°), the same turn into the bank peaks at edge load 0.98, against 1.13 for the off-camber turn (−13%), and keeps more speed (21.9 → 22.1 m/s vs. → 21.1). On flat ground both directions are identical. No map uses this.

**The skill we want in jumps is the landing.** The closer the skier's trajectory matches the landing slope, the smaller the impact and the more speed they keep. Good players should win on these details, and nobody should be perfect every time.

Keep the architecture rules: deterministic sim, every number in the config schema, rendering only reads state, and replay must match. Add both maps the same way as the existing test maps: the map screen, a grid of cells, start any cell, the HUD label, frozen map hashes, `swish.exportMap`, and in the bot test runner as report-only (no baseline), like Tempo ladder and Arc track.

## 1. The lip pops
- A release in the last ~0.15 s before takeoff from a ramp, including the exact takeoff tick, is a **pop**. Today these ticks read as flat terrain. Fix the classifier or the pop rule, whichever is the cause, and tell me which.
- The lip counts as "up to the top" for the pop rule. The pump window after a roller's top is unchanged.
- Expected: on the Test Mountain kicker, pops form one continuous window ending at the takeoff tick. A release exactly at the lip gives at least the height of the best early release.
- Keep the Rollers result from 1l. On v12-h2.5 roller 1, the last pop is still at the top (z ~620), and the pump window is still ~0.37 s.

## 2. Landing quality (new event fields and a cue)
For every landing, log:
- `mismatch`: the angle between the velocity and the landing surface at touchdown, in °.
- `impact`, as today.
- `kept`: the speed after the landing ÷ the speed just before it, in %.
- `absorbed`: whether the skier was crouched.
- `grade`:

| Grade | Rule (new Rules keys, defaults to start) |
|---|---|
| **perfect** | `mismatch` ≤ 4° and no crash |
| **good** | `mismatch` ≤ 10° |
| **hard** | above that, no crash |
| **crash** | as today |

Show a short cue on landing, in the same style as the extend cue: text near the skier (**PERFECT** / good / hard), plus a sound whose weight follows the impact. It's cosmetic only, with on/off toggles and strength in **Tune › Display**, and listed in the glossary with an `api` key. Every landing also goes into the run summary: count per grade, average `mismatch`, average `kept`.

## 3. Map C: Jumps and landings
Two families on one map, each as a grid of segments with a run-in and a run-out, like the other ladders. All angles are relative to **horizontal**.

**Rule for both families: arriving too slow is never a skip forward.** Every jump is a **table-top**: a flat deck between the lip and the knuckle where the landing starts. Arriving short lands on the deck, which costs speed and maybe a crash (fall, get up in place, as today). There are no gaps and no teleports.

### C-H: Hop and catch (small jumps onto a hill)
- A small kicker, with a hill right after it whose **backside catches the landing**. Every segment has **3 identical hops** in a row, so the rhythm repeats.
- **Rows: design speed 10, 13, 16 m/s. Columns: hop S (lip 0.6 m, 12°) and M (lip 1.0 m, 15°).** Place the catch hill so that at the design speed, with a pop at the lip, the skier lands on the middle of its backside with `mismatch` ≤ 4°.
- Rough check (lip 15°, 0.5 m, landing 18°): 10 m/s lands ~10 m out, after 1.1 s, impact 4.6; 14 m/s lands ~21 m out, impact 7.0.
- **Expected:**
  - At the design speed with a pop: a perfect or good landing, plus a land-and-pump on the backside.
  - Too slow: landing on the hill's up face or the deck, a hard landing.
  - Too fast: landing past the backside, in the trough.
- Ids `h10-s` … `h16-m`. Label: "13 m/s · hop M".

### C-B: Big air (speed and distance)
- A long in-run, a kicker, a deck, then a long landing slope.
- **Rows: design speed 16, 20, 24 m/s. Columns: lip 15° and 22°.**
- Each cell is built for its design speed:
  - at **design −15%**, landing on the deck or the knuckle is allowed (hard), as long as an absorbed landing survives (changed 2026-12-05: landings 30–35°);
  - the landing slope matches the trajectory angle at the design-speed sweet spot;
  - the landing is long enough for **design +15%**.
- Rough check, landing 2 m below the lip:

| Design speed | Lip 15° | Lip 22° |
|---|---|---|
| 16 m/s | 18 m out, 1.2 s air, trajectory 26° down | 22 m, 1.5 s, 30° |
| 20 m/s | 26 m, 1.4 s, 23° | 33 m, 1.8 s, 28° |
| 24 m/s | 36 m, 1.5 s, 21° | 45 m, 2.0 s, 26° |

- **In-run:** calibrate its pitch so the scripted skier, in a tuck, reaches the design speed ±0.5 m/s at the lip. For reference, the terminal speed in a tuck is about 23 m/s at 10°, 30 at 15° and 35 at 20°. Report the pitches.
- **Bypass lane:** a lane at least 6 m wide beside each kicker that goes around it on the snow, with no jump.
- Ids `b16-15` … `b24-22`. Label: "20 m/s · lip 22°".

## 4. Map F: Berms
**Question:** does a banked turn let a player carve at a speed and radius that would skid on a flat slope?
- Each segment is an S of **two banked turns** (left, then right), each turning 120°. The bank is built into the heightfield: a cross-section tilted by the bank angle over a lane 8 m wide, with the outside higher, blending into the slope before and after. Put pass-through gates at the entry, apex and exit of each turn (4 m wide), so the skier has to use the berm.
- **Rows: entry speed 14, 18, 22 m/s. Columns: bank angle 0°, 15°, 30°, 45°.** The 0° cell is the control.
- **Turn radius per row:** 0.85 × the flat limit R_lim = v² / carveGrip: 8.3 m at 14 m/s, 13.8 m at 18, 20.6 m at 22. Simple statics (friction needed = a·cosθ − g·sinθ, with grip 20) give these margins:

| Bank | 0° | 15° | 30° | 45° |
|---|---|---|---|---|
| Margin (every row) | 0.85 S | 0.99 E | 1.30 C | 2.05 C |

  Compute your own from the sim and show both.
- **Entry speed:** calibrate as on the other ladders (the scripted skier holds the row speed ±1 m/s on the 0° column).
- **Expected:**
  - On 0°, the scripted skier skids.
  - On 30° and 45°, it carves cleanly at the same speed.
  - Measure and report whether grip grows with the normal force in a steep berm. Don't change the physics in this phase.
- Ids `f14-0` … `f22-45`. Label: "18 m/s · bank 30°".
- If the heightfield cell (1.5 × 1.25 m) is too coarse for a smooth 45° wall, refine it locally, without changing the other maps' hashes.

## 5. Test hooks
- `swish.simulate`, `swish.scriptedRun` and run specs accept **`entrySpeed`**: the spawn speed, overriding the segment's. It's for tests only and isn't in the player's UI.
- **Scripted runs:**
  - C-H: crouch 0.5 s before the lip, release at the lip, crouch in the air, land-and-pump.
  - C-B: tuck in the in-run, then the same as C-H.
  - F: turn inputs only, aiming at the middle of the bank.
  - Every scripted run uses only player input (turn, crouch).
- **Bots:** L2 and L3 ride both maps with the 1l technique rules, plus:
  - a kicker rule: crouch ~0.5 s before the lip, release at the lip;
  - an air rule: crouch before touchdown, land-and-pump on a downslope;
  - a berm line rule: enter high, follow the bank, exit low.

  The bot reads geometry only, never a hidden label. Bot reports list landings per grade, `mismatch`, `kept`, and per berm turn the peak edge load and minimum carve.

## 6. Checks
1. **Lip:** on the Test Mountain kicker and on every C-B cell, a release at the takeoff tick pops. The pops form one window that ends at takeoff.
2. **Rollers unchanged:** the 1l pop/pump boundary on v12-h2.5 holds, and the 1l checks still pass.
3. **Landing physics:**
   - In every C-B cell at the design speed, the scripted ride lands perfect or good.
   - At −15% (`entrySpeed`) it may land on the deck or the knuckle, and an absorbed landing survives.
   - At +15% it still lands on the slope.
4. **Hop and catch:** at the design speed, the scripted ride lands 3 of 3 on the backside, and its exit speed beats the same cell ridden with no pop.
5. **Berms:**
   - The scripted skier's peak edge load falls as the bank angle rises, in every row.
   - The 0° cell skids, and the 30° and 45° cells carve with minimum carve ≥ 0.85.
6. **Grades:** the landing grade follows its thresholds (computed check).
7. **Determinism and replay:** new run logs replay to the same final hash; old ones still replay.
8. **No regression:** Slalom ladder, Rollers, Test Mountain, Tempo ladder and Arc track hashes are unchanged, except what the lip fix explains. List every changed hash. **Don't re-record the bot baseline;** report the diff, and I approve the re-record separately.
9. **Cosmetic:** the landing cue doesn't change any ride hash.

## Report
- The lip fix: what the cause was, and the new kicker sweep (release tick → result and height).
- Both grids: per cell, the design numbers (pitch, distance, landing angle, berm radius and margin) and the scripted result (landing grade, `mismatch`, `kept`, impact; for berms the peak edge load, minimum carve, speed in/out).
- The `entrySpeed` sweeps from check 3.
- Bot results on both maps (L2 and L3), and every changed hash.

## Out of scope
What a jump is worth in a course (shortcuts, air gates, scores), signs or flags for the design speed, camera changes, new surfaces (ice, powder), moguls, rollers with gates, and any change to the physics beyond the lip fix.

## Done when
I open Jumps and landings, ride `h13-m` and get a PERFECT landing on the catch hill, then ride `b20-22` and fly about 30 m onto a landing I can read. I open Berms and feel `f18-30` hold a turn that skids on `f18-0`.
