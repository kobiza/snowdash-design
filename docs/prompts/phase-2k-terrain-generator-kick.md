# Swish Run — Phase 2k: Terrain Generator step 2: `kick`, a big optional jump with a bypass

This prompt is self-contained. Build on the latest published build. Build label: **`phase-2k`**.

**One job.** Add a new feature to the Terrain generator (Map screen › Custom maps › Terrain): **`kick`**. It is a big built kicker, with about 2 s of air, a steep landing that catches the rider, and a **bypass lane** beside it. `swish.v2.report` must measure **how much the jump pays against the bypass**.

No physics change. Every fixed map, every Slalom course and every existing Terrain spec keeps its map hash and its ride hashes.

## Why
- The player didn't enjoy lone rolls. They had no visible goal, and their reward (0.3–0.5 s) couldn't be felt.
- What the player wants from terrain is **real jumps from time to time**:
  - optional, with a bypass;
  - big, with about 2 s of air;
  - landing on a steep slope that catches the rider and gives **a fun burst of speed**;
  - **taking the jump must pay** against the bypass.
- Speed built on a descent and then used felt "cool" before (a fast drop into a berm). The landing should give that feeling.
- **Air doesn't create speed by itself.** Both lines lose the same height, and drag works in the air too. The jump pays because it **drops early**: the rider turns height into speed sooner and carries it for longer. On top of that comes the game's landing pump window on a steep landing. The bypass loses the same height **later and more gently**.

## Physics the build relies on (already in the game; don't change it)
- **Takeoff:** the rider leaves the snow when v²/R > g·cos α (standing), or 3.5 × that (crouched). R is the radius of the convex curve under the rider; α is the slope.
- **Pop:** releasing the crouch at a lip adds up to 2.5 m/s upward, within ±0.12 s of the lip (lip grace).
- **Landing grade** uses impact, the speed into the snow: perfect ≤ 3.0 m/s, good ≤ 5.5. A crash is > 8.5 standing, > 12.3 crouched (absorbed).
- **Landing pump window:** landing on a downslope of ≥ 8° opens a pump window. The best release is 0.12 s after it opens.
- The tuck cuts drag by 40%, and steering is weak while crouched.

## The feature `kick`
### Keys
| Key | Meaning | Default | Range |
|---|---|---|---|
| `air` | flight time at the design speed (s) | 2.0 | 1.0–2.5 |
| `land` | landing slope (° down) | 33 | 28–36 |
| `vk` | design lip speed (m/s). `auto` = the lip speed of a rider who rides the course before the kicker crouched and held, with no other input | auto | auto, or 12–30 |
| `kw` | kicker width (m), lip to lip across | 10 | 6–16 |
| `by` | bypass side: `L` or `R` | R | L, R |

URL token: `kick:air,land,vk,kw,by`. Example: `kick:2,33,auto,10,R`. Missing values take the defaults: `kick` alone is a valid default kicker. JSON: `{kind: "kick", air, land, vk, kw, by}`.

### The shape (computed by the generator, along the fall line)
1. **In-run:** the snow before the kicker on the current pitch.
   - It needs at least **2.5 s** of plain snow at `vk` before the lip, with no gate and no other feature. Otherwise the report gives a warning, not an error.
   - The in-run is the full course width.
2. **Kicker ramp:** a concave transition from the in-run up to the **lip**.
   - Its radius keeps the load ≤ 2.5 g at `vk` and the load change smooth (≤ 0.5 g per 0.2 s, 0.1 s average).
   - **The lip angle is computed** so that a rider leaving the lip at `vk` (crouched, no pop) flies `air` seconds and lands **parallel to the landing slope** (flight angle at touchdown = `land` ± 1°).
   - For `air` 2.0, `land` 33° on a 10° in-run, expect a takeoff about 20° above horizontal. That's a lip about 30° steeper than the in-run, about 38 m of flight and about 6 m of drop at 20 m/s. Report the computed lip angle, lip height, flight length and drop.
   - The lip ends sharply, so the takeoff happens within 0.5 m of the lip.
3. **Deck:** a **step-down** from the lip to the knuckle, so a short jump drops onto something rideable instead of a wall.
   - Its face may be steeper than 20°, but no steeper than 35°, only where a rider at −15% of `vk` can land.
   - No gap and no hole.
4. **Knuckle:** a rolling convex edge from the deck into the landing.
5. **Landing:** a straight slope at `land`.
   - **The sweet spot** (touchdown at `vk`) sits in the **middle** of the straight part.
   - It is long enough that touchdowns from −15% to +15% of `vk` (crouched, no pop) all fall on the straight part.
6. **Run-out:** a concave transition from `land` back to the course pitch.
   - Its radius keeps the load ≤ 2.5 g at the fastest expected exit speed, with a smooth change.
   - Then plain snow continues on the course pitch.
7. **Sides:**
   - the kicker, its deck and its landing are `kw` wide;
   - outside them, **30–35° side faces** lead down to the bypass lane on side `by`;
   - on the other side, the same faces lead to snow that is fenced off.
8. **The bypass lane:** at least 8 m wide, beside the kicker on side `by`. It starts at the end of the in-run and rejoins the main snow after the run-out.
   - **It loses the same height as the jump line, but later and more gently.** Its fall line steepens smoothly, keeps every slope ≤ 20° counting the pitch, and has no takeoff for a standing rider at `vk` + 15%.
   - Its entry is a clear fork: the in-run widens, and the kicker's lip stands in the middle of the lane split. **Both lines can be seen from the in-run.**
9. **Course width and fences** follow the kicker and the bypass, so both can be read from the race camera. Gates are allowed after the kick (`gate` measures from the end of the run-out).

### Errors and warnings
- **Errors:** a key out of range, or a kicker that doesn't fit the course width (`kw` + bypass + side faces > `w`). Name the feature, the key and the range.
- **Warnings** in the report:
  - in-run shorter than 2.5 s;
  - a computed lip steeper than 35° over the in-run;
  - a landing that can't hold ±15%;
  - a bypass that can't stay ≤ 20°.

### `exportMap` and run log
- `features` entry for each kick:
  - `id`, `type: "kick"`;
  - points by distance and z: `lip`, `knuckle`, `landingStart`, `sweetSpot`, `landingEnd`, `runoutEnd`;
  - `lipDeg`, `inrunDeg`, `landDeg`;
  - lateral extents of the kicker (`x0`, `x1`) and of the bypass lane;
  - `vk`, `air`, the computed flight length and drop.
- Run-log events inside the kick carry `feature: "<id>"`.
  - `takeoff` gets `fromLip: true/false`.
  - A ride that goes through the bypass gets `line: "bypass"` on the feature summary; one that jumps gets `line: "kick"`.

## The report (extend `swish.v2.report`)
For each kick, at each entry speed, ride these lines from the spawn. All other features ride as in step 1.

| Style | What it does at the kick |
|---|---|
| **kick-hold** | crouched from the in-run, through the air, until the run-out ends |
| **kick-pop** | crouched, a release (pop) at the lip, crouch again at the top of the arc |
| **kick-land-pump** | as kick-hold, plus a release at the best moment of the landing pump window, crouch again 0.15 s later |
| **kick-stand** | no input at all |
| **bypass** | crouched; steers into the bypass lane at the fork and back to the middle after, like the scripted carver steers to gates |

**Per kick, per style:**
- the line taken;
- lip speed;
- flight time;
- touchdown distance from the sweet spot (+ = long);
- impact and grade;
- the speed at the end of the run-out;
- time from the in-run's start to the end of the run-out;
- time to the finish.

**The payoff:** for the best kick style against bypass, report:
- time to the finish;
- the speed difference at the end of the run-out;
- the same at −15% and +15% of `vk` (the report's entry speeds can set those).

**Target:** at `vk`, the best kick style is at least **0.5 s** faster to the finish than the bypass, and leaves the run-out at least **2 m/s** faster. Build the defaults aiming at that; Claude measures it after publish, and if a default kick misses it, the next prompt changes the bypass or the defaults.

**`report(spec, {speeds, overlay})`: add `overlay`** (a tuning overlay like `scriptedRun`'s). Without it, the report rides the Built-in defaults, **not** My current tuning. Today it rides My current tuning, and that makes sweeps depend on what the user last saved.

## Templates (add to the Terrain card and `generators()`)
| Template | Spec |
|---|---|
| **Big kick** | `v` 20, `base` 10: `gap:3` · `kick:2,33,auto,10,R` · `gap:3` |
| **Medium kick** | `v` 18, `base` 10: `gap:3` · `kick:1.4,32,auto,10,R` · `gap:3` |
| **Kick after rolls** | `v` 20, `base` 8: `gap:2` · `roll:2.5,60,job=pump` · `gap:3` · `kick:2,33,auto,10,L` · `gap:3` |

## Out of scope
- `side` (sidehill), `und` (undulation), soft-hill surfaces: later steps.
- Any physics change, a speed-boost effect or sound, camera or display change, and any change to fixed maps (Full 3's kicker stays as it is).

## How to verify
- This section replaces every verification step from earlier prompts. Build the change, then run `npm run check` once at the end, as your standing instructions say. Run nothing else: no core check suite, no bot baseline re-record, no `verify_game_runtime`, no stills, no old-vs-new comparisons, no tables.
- Don't edit existing checks or references, and don't add new check groups unless this prompt asks for one by name. Checks that compare against values this change moves are expected to fail; Claude triages them after publish.
- Make every new value readable through `swish`, the run log or the export, so it can be checked after publish.
- The "After publish" list at the end of this prompt is Claude's, not yours.
- If a spec can't be built as written, stop and ask in one short message.
- Report: what you changed, new keys and API, and anything you didn't build.

## After publish (Claude, not the AI)
Claude checks these on the published build through `swish.v2.report`, `swish.v2.describe`, shot mode and the screen.

1. **Nothing else moved:** every fixed map, the Slalom ladders and the step-1 Terrain templates keep their hashes. The reference rides keep their final hashes: Slalom ladder `v20-r20` scripted, the Full 1 / Full 2 / Full 3 scripted rides, and the "Full 3 rolls" report numbers.
2. **Geometry of "Big kick":**
   - the computed lip angle, lip height, flight length and drop (expected near: takeoff ~20° above horizontal, ~38 m, ~6 m);
   - the deck face ≤ 35°;
   - the landing length, and where touchdowns at −15% / `vk` / +15% fall on it (all on the straight part).
3. **Flight:**
   - kick-hold at `vk` flies `air` ± 0.15 s;
   - it takes off within 0.5 m of the lip;
   - it touches down within 2 m of the sweet spot, grade **perfect**.
4. **Survival:**
   - at −15% and +15% of `vk`, kick-hold and kick-stand don't crash;
   - kick-hold lands perfect or good;
   - kick-pop doesn't crash at `vk`.
5. **The payoff** on "Big kick" and "Medium kick":
   - the table of item "The payoff";
   - whether the 0.5 s / 2 m/s target is met at `vk`;
   - the kick-land-pump gain over kick-hold.
6. **The bypass:**
   - a standing rider at `vk` + 15% stays on the snow through it;
   - its steepest slope counting the pitch is ≤ 20°;
   - the bypass style passes without a crash and rejoins the main snow.
7. **Load:** the peak load (0.1 s average) and its biggest 0.2 s change, on the kicker ramp and in the run-out, for kick-hold at +15%.
8. **Determinism and links:** each template built twice gives the same hash; link → parse → link gives the same canonical spec.
9. **`overlay` in `report`:**
   - `report` with no overlay rides the Built-in defaults, even when My current tuning has changes;
   - an overlay `{steerCarveCap: 1.3}` changes the result.
10. **Screen** (one `verify_game_runtime` pass):
    - the kick fields in the Terrain card's feature list;
    - the three templates;
    - one report showing the payoff line.
11. **Stills (shot mode, `camHeight` 12, `camDist` 8, `camLookTime` 0.3 as a shot-only overlay), on "Big kick":**
    1. from the in-run, 2 s before the lip: the fork, with both lines visible;
    2. at the top of the flight;
    3. just after touchdown.

Then:
- `swish.checks()` (no new check group in this phase).
- Sweeps of `air` × `land` × speed: the payoff and the safety margins.
- Links for the player: Big kick, Medium kick, Kick after rolls.
- Then decide which kicker goes into the next competition map.

## Decisions during the build (2026-12-14, answers to the AI's questions)
1. **Landing: option a, with a tolerance.** A straight landing parallel to the `vk` flight touches that flight at one point only, so a slower rider can never reach it.
   - The straight is parallel at `vk`, and it holds `vk` up to +15%.
   - A rider at −15% lands on the shaped deck or knuckle with **good or better** impact, and never crashes.
   - **Tolerance:** the straight may be up to **5° steeper** than the `vk` flight angle at touchdown, if that puts the sweet spot inside the straight rather than at its very start. The impact at `vk` must stay ≤ 3.0 m/s (perfect).
   - Acceptance item 2 changes accordingly. "Touchdowns at −15% / `vk` / +15% all on the straight part" becomes: `vk` and +15% on the straight, −15% on the deck or knuckle with good or better.
2. **Width: option b.** On the fenced side, the fence stands at the kicker's edge instead of a side face, so the default `w` 40 fits. The kicker sits on the course's centre line, so a rider with no input rides straight into it.
3. **Mid-build report (2026-12-14), and the answer.**
   - **Built:** the kick feature (in-run, ramp, lip, step-down deck, knuckle, straight landing, run-out, bypass), the course widening, two templates, run-log fields, report styles and payoff, and `overlay` in `report`.
   - **Problems found:**
     - riders take off ~0.7 m **before** the lip, get ~1.3 s of air instead of 2, and land on the knuckle;
     - the payoff is 0.17 s and 1.74 m/s;
     - the design predicts hard landings: −15% at 5.7 m/s, +15% at ~8.2 m/s (near the 8.5 standing crash);
     - the bypass needs ~20°.
   - **Answer:**
     - Don't change physics. Find which rule lifts the rider early (the takeoff-rule curvature, or a look-ahead seeing the step-down past the lip). Fix it in the **geometry**: keep the last metres before the lip at a constant angle with no convex rounding, so the takeoff happens within 0.5 m of the lip.
     - **Calibrate by riding**, not by the hand estimate: adjust the lip and landing until kick-hold at `vk` flies `air` ± 0.15 s and lands within 2 m of the sweet spot.
     - **Landing:** make it **progressive**. It is straight around the sweet spot, then steepens gradually (at most +4°, capped at 36°) down the landing to follow the faster flights, so +15% lands **good** (≤ 5.5). Shape the knuckle so −15% lands good.
     - If `air` 2.0 can't meet good at ±15% for both kick-hold and kick-stand, report the largest `air` that can and continue with that as the template default.
     - The payoff target stays. Re-measure after the fixes.
4. **Second report (2026-12-14), and the answer (Claude's recommendation, pending the user's word).**
   - **Fixed:**
     - The early takeoff came from the 0.5 m snow grid, which averaged the lip with the drop after it. Now the last 2 m of the ramp are straight and the lip sits on a grid point; the takeoff is 0.18–0.26 m before the lip.
     - Calibration by riding works: at 1.5 s the flight lasts 1.50 s and lands 0.01 m from the sweet spot, perfect.
     - The landing is progressive.
   - **Found:**
     - 2.0 s of air can't land good at ±15% (fast riders hit 7–8 m/s). **1.5 s is the largest that works:** all four ±15% rides land good or better (2.7 m/s on the knuckle, 4.8–5.0 on the landing). The templates use 1.5 s and `w` 45.
     - At 1.5 s the kick leaves +2.2 m/s faster (meets the aim), but gains only 0.06 s at the finish of the short template. 2.0 s paid ~1.6 s, but with hard landings.
     - The default kick (2.0 s, `vk` auto) loops in calibration and crashes, after the ramp's end was eased to keep the load change ≤ 0.5 g.
   - **Answer:**
     - **Good landings win.** Default `air` 1.5 s. Keep the range to 2.5, but give a warning when ±15% can't land good.
     - **The time payoff is measured over what follows.** A +2.2 m/s exit pays over the next seconds of course, not in a 3 s tail. Give the kick templates a tail of ≥ 10 s after the run-out (`gap:10`). The aim becomes: exit ≥ 2 m/s faster, and ≥ 0.5 s faster to a finish 10 s after the run-out. If it still fails, make the bypass lose its height later (flatter first, steeper near the rejoin, ≤ 20°).
     - **Fix the calibration loop:** the shorter ease-out, a cap on iterations, and a warning (not a crash) if it doesn't settle.
5. **Third report (2026-12-14): the kick pays in speed, not in time.**
   - **The default `air` 1.5 s at `vk` auto 21.46 m/s works:**
     - kick-hold flies 1.50 s, lands 0.01 m from the sweet spot, impact 2.18 (perfect);
     - calibration settles in 4 rides;
     - ramp load 1.77 g peak with a 0.48 g change, run-out 2.08 g peak with a 0.36 g change;
     - all four ±15% rides land good or better (2.66–2.72 on the knuckle, 4.77–5.02 on the landing);
     - kick-land-pump beats kick-hold by 0.23 s and 0.70 m/s.
   - **The payoff:** +2.16 m/s at the run-out's end (✓), but **−0.12 s** 10 s after it (✗). A later bypass changes nothing: to stay ≤ 20° it already needs its whole length (it rejoins 90 m after the run-out).
     - Where the time goes: the ramp costs ~1.5 m/s (21.5 at the lip vs the bypass's 23.0), and drag works in the air. The landing gives the speed back, but not the time.
   - **At 2.0 s:** no crash; calibration stops at 8 rides with a warning. The landing is hard (8.2), the ±15% rides land at 6.8–7.7, and the lip is 37.9° over the in-run (warned).
   - New key `bl` (bypass profile E / L). The report shows both payoffs.
   - **Not done:** `swish.checks()` and the Node suite (the AI's runner is cut at 20 s), so there are no report-only lines from 2j yet. One still.

## Verified by Claude on the published build (2026-12-14)
Build label `phase-2k` on `swish.info()`, simCode `092530f9`, fingerprint `6d935606`, Claude in Chrome. Report on the Built-in defaults (`config: "Built-in defaults"`).

**`swish.checks()`: 242 total, 235 pass, 5 fail, 2 skipped** (the 2 skipped are the Wall steer bug-2 references, recorded on `eb8640f0` only).
- **New failure:** *Terrain generator: 2i.1 determinism* throws `Cannot read properties of null (reading 'v')`. Probably the check walks the templates and one of them doesn't build (see "Kick and rolls" below). Building Big kick twice gives the same hash (`6de25f54`), and its link parses back.
- *Bot baseline*: known since 2j (78/78 cells changed, L3 16/72; the built-in `6d935606` baseline isn't re-recorded).
- *Scenario (1o)*, *Display (1n) 9*, *Display (1n.1) 8*: these fail only because they count the two failures above. Their own hashes hold: v20-r20 `bacd222f` / `0269ee73`.

**Templates:** only **Big kick** (`?gen=terrain&v=20&base=auto&w=45&f=gap:1_kick:_gap:10`, hash `6de25f54`) and **Kick and rolls** exist. Medium kick wasn't built.
- **Bug: Kick and rolls doesn't build.** `report` throws: "f10 kick: the kicker (10 m), its side face (31.25 m for a 19.53 m step) and an 8 m bypass lane need w ≥ 50 m (w is 45)". The template must use `w` 50 or more.

**Big kick geometry** (default `air` 1.5, `land` 33, `vk` auto 21.46 m/s, base auto 11.87°):
- **The lip points 3.7° *below* horizontal** (8.2° over an 11.9° in-run), lip height 1.45 m. The spec expected about 20° above. At 1.5 s of air this is a **step-down drop, not a kicker**: flight 30.8 m long, 12.8 m drop, touchdown at 38° on a 33° landing (5° mismatch, inside decision 1's tolerance).
- Deck face 35°, knuckle radius 50 m, landing steepens to 36°. Total drop of the kick 28.3 m. Bypass 19.99° steepest, lane 10.7 m, rejoins 90 m after the run-out.

**Styles at `vk`** (entry 20 m/s):

| Style | Line | Lip v | Air (s) | From sweet spot (m) | Impact / grade | Run-out v | Finish (s) |
|---|---|---|---|---|---|---|---|
| kick-hold | kick | 21.46 | 1.50 | −0.01 | 2.18 perfect | 30.78 | 20.70 |
| kick-pop | kick | 21.50 | 2.31 | +17.7 | **5.71 hard** | 30.16 | 20.97 |
| kick-land-pump | kick | 21.46 | 1.50 | −0.01 | 2.18 perfect | 31.48 | 20.47 |
| kick-stand | kick | 19.45 | 0.83 | −18.4 (knuckle) | 2.25 perfect | 26.67 | 22.36 |
| bypass | bypass | 22.98 | — | — | — | 29.32 | **19.94** |

- **Survival fan (±15%):** −15% hold / stand land on the knuckle at 2.66 / 2.72 (perfect); +15% hold / stand land at 5.02 / 4.77 (good). No crash anywhere. ✓
- Takeoff 0.18 m before the lip (✓ ≤ 0.5 m), flight 1.50 s (✓), touchdown 0.01 m from the sweet spot, perfect (✓). Calibration: 4 rounds.
- **kick-pop lands hard (5.71)**, 17.7 m long. The pop is the natural "big jump" move, and it lands worse than doing nothing.
- **Load:** ramp 1.77 g peak / 0.48 g change; run-out 2.08 g / 0.36 g (kick-hold at `vk`).
- **Payoff (best = kick-land-pump): −0.12 s and +2.16 m/s. The time target is missed** (aim ≥ 0.5 s). The bypass is 0.53 s faster than kick-land-pump to the finish. kick-land-pump beats kick-hold by 0.23 s / 0.70 m/s.
- **`bl`:** `bl=L` (hash `b8c8e980`) gives the same payoff (−0.12 s, +2.15 m/s): the late bypass changes nothing, as the AI reported.
- **`overlay`:** with no overlay `config` is "Built-in defaults". `{steerCarveCap: 1.3}` doesn't change a straight course (expected). A gravity overlay changes kick-hold's finish (20.70 → 17.39 s), so the overlay is applied. ✓

**Stills** (shot mode, scripted ride, `camHeight` 12, `camDist` 8, `camLookTime` 0.3; local only in `docs/screens/kick-*.png`):
- From the in-run, the fork reads only as a fenced lane on the right. **The kicker can't be seen as a jump**, because the lip points down.
- A snow boulder (decoration) sits in the landing line (`kick-5.4.png`).

**2j report-only lines (from this suite):**
- Slalom vs taps: base 196 vs 190 m; **teal 179 vs 187 ✗**.
- Ladder C cells, scripted carver on the 2j defaults: v14-r28 4/5, v14-r14 2/5, v17-r28 2/5 (skid 0.53 s), v17-r20 5/5, v20-r28 5/5 (skid 0.83 s).
- 1m berms: every cell 6/6, no skid.
- Berm line: 0.55–2.18 g, change ≤ 0.74 g, all gates.
- L3 base v14-r28: 0/5.

**Verdict:** the feature works and is safe. Every ±15% rider lands, and nothing else moved. But as built **it is not the jump we asked for**: a downward lip gives a drop, not a kick, and the jump line still loses to the bypass by 0.12–0.5 s. Open for the next prompt:
1. Fix the Kick and rolls width.
2. Fix the 2i.1 check.
3. Decide whether the payoff needs physics (lesson 47), or whether the bypass must cost more (for example a gate or a longer line).
4. Fix the hard landing for kick-pop.
