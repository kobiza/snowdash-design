# Swish Run — Phase 2l: Terrain Generator step 3: walls (`bank`, `canyon`), `drop`, a mandatory kick, and the speed rules in the report

This prompt is self-contained. Build on the latest published build (`phase-2k`). Build label: **`phase-2l`**.

**The goal.** The Terrain generator (Map screen › Custom maps › Terrain) is becoming a **toolbox**: a bank of building blocks with keys that tune each one easier or harder. With it we will compose many different competition maps at many difficulty levels. This phase adds:
1. **`bank`:** a wall on one side of the course with a gate high on it. Several in a row, alternating sides, give a run of linked wall turns.
2. **`canyon`:** a U-shaped channel with gates on alternating walls. The rider swings from wall to wall.
3. **`drop`:** a ledge. The snow ends at an edge, and the rider falls onto a steep landing slope.
4. **A mandatory kick:** `kick` with `by=none`, full width, with no bypass.
5. **The speed rules in the report:** the clean rider never below 19.5 m/s, and no more than 3 s without an event.
6. **A difficulty direction for every key, and Easy / Medium / Hard templates.**
7. **Fixes from phase 2k.**

No physics change. Every fixed map, every Slalom course and every existing Terrain spec keeps its map hash and its ride hashes. The one exception is the broken "Kick and rolls" template (fix 7.1).

## Why
- **What the player found fun.** On Full 3 the player called the berms section, right after the kicker's drop, "very fun":
  - the speed stayed at 19.1–22.3 m/s;
  - a gate came every 2.6 s;
  - the banks tilted the snow up to 23° across the path and loaded the rider to 1.3–2.4 g;
  - five small airs off the wall lips all landed perfect.
- **What the player found boring.** The rolls and the climb before it fell to 9.3 m/s, with 10–20 s between gates.
- **The player's new rules for every competition map:**
  - **never below 70 km/h (19.5 m/s)** for a rider who rides cleanly;
  - **no climbs**;
  - gate spacing set in **seconds**;
  - the wall-riding labs (a canyon and a switchback) were fun too, and the player wants them in real maps: "enter fast and go from the right wall to the left wall while taking gates".
- **What phase 2k showed.** At its default 1.5 s of air, `kick` came out as a step-down **drop**: its lip points 3.7° below horizontal, it falls 12.8 m, and the landing was perfect. So the drop geometry already exists. This phase gives it its own feature and name.

## Physics the build relies on (already in the game; don't change it)
- **Takeoff:** the rider leaves the snow when v²/R > g·cos α (standing), or 3.5 × that (crouched). R is the radius of the convex curve under the rider; α is the slope.
- **Landing grade** uses impact, the speed into the snow: perfect ≤ 3.0 m/s, good ≤ 5.5. A crash is > 8.5 standing, > 12.3 crouched.
- A landing on a downslope of ≥ 8° opens a pump window; the best release is 0.12 s after it opens.
- **The snow pushes the rider** (`surfaceSteer` 1): on tilted snow the skis turn toward the fall line. A rider who rides up a wall is turned back down by it.
- **Free swing in a U.** A rider with no input in a U of radius r swings from one wall to the other in about π·√(r/g): r 6 m → 2.5 s, r 8 m → 2.8 s, r 10 m → 3.2 s, r 15 m → 3.9 s. Air drag damps the swing: in Wall lab `cn20`, 3.2 m of swing fell to 0.4 m over six swings.
- **Terminal speed**, standing with no input, on the defaults: 15.6 m/s at 8°, 18 at 10°, 22.9 at 15°, 26.9 at 20°. `base` `auto` already picks the pitch that holds `v`.

## Wall shape rules (firm, learned on Wall lab and the Berms map; they apply to `bank` and `canyon`)
1. **The riding line stays at hill height.** The floor between the walls is the hill itself. A wall rises **from** the floor; the floor never sinks into a ditch, and there is no step at the wall's foot.
2. **A smooth cross-section:** flat floor, then a circular arc of radius `r` from 0° up to the top angle `top`, then a rounded top edge, then a **level shelf ≥ 6 m**, then the fence. Riding over the top costs time, never a crash.
3. **No drop anywhere a rider can reach:** no snow falls more steeply than **20° counting the course pitch**. That includes the shelf, the rounded top and the wall's fade along the course. The walls themselves, and the drop's landing, are the only exceptions. Measure it on the sim's terrain, not on the drawing.
4. **Count the fade.** When a wall's height fades along the course, the fall of its top adds to the course pitch. Make the ease-in and ease-out long enough that the top, the shelf and every point a rider can reach stay ≤ 20° counting the pitch.
5. **No wall the rider meets head-on.** The wall's height grows smoothly along the course over the ease-in (a half-cosine from 0 to full), never as a step.
6. **The snow you see is the snow you ride:** drawn snow within 3 cm of the sim's surface on the whole playable area. Watch the concave foot of each wall, where a coarse mesh lies above the real curve and the skier sinks out of sight. Use the existing gap check.
7. **Gates on a wall:** a gate on a wall spans **across the wall**, from its low pole, which stands on the wall at height `gh × h`, to its high pole at the wall's top edge, never on the shelf. A rider who rides over the top misses it. The gate is square to the course direction. A rider passes it by being on the wall between those two heights as they cross the gate's line.

## New features
Feature tokens work as in steps 1 and 2: in the URL, the feature name, then its values in the table's order, separated by `,`. **New in this phase: every key may also be given by name, `key=value`, in any order, for every feature, old ones included** (for example `kick:by=none`). Missing values take the defaults, so `bank:R` and `canyon` are valid. JSON: `{kind, ...keys}`.

### `bank`: a wall on one side, with a gate on it
| Key | Meaning | Default | Range | Harder when |
|---|---|---|---|---|
| `side` | which side the wall stands on, facing downhill | `R` | `L`, `R` | — |
| `h` | wall height (m) | 2.5 | 1–6 | higher (more to climb and to fly off) |
| `top` | the wall's top angle (°) | 50 | 25–70 | steeper |
| `t` | length of the full-height part, in seconds at the speed the clean rider arrives with | 1.2 | 0.6–3 | shorter |
| `e` | ease-in and ease-out, each, in seconds (at least what rule 4 needs) | 0.7 | 0.3–2 | shorter |
| `fw` | distance from the course centre line to the wall's foot (m) | 6 | 3–15 | wider (a longer way across) |
| `gh` | the gate's low pole, as a share of the wall height | 0.5 | 0–0.9 | higher |
| `g` | gate on the wall: `1` yes, `0` no | 1 | 0, 1 | — |

- **Shape:** the cross-section of the wall shape rules, on side `side`. Its foot is `fw` from the centre line; its arc radius is `r = h / (1 − cos top)`.
- On the open side the course keeps its normal edge at `w / 2`. On the wall side, the shelf and the fence follow the wall.
- **The gate** stands in the middle of the full-height part, by rule 7.
- **Linked banks:** two `bank` tokens in a row, with no `gap` between them, join so that the first one's ease-out and the next one's ease-in overlap: the wall swaps sides as the rider crosses the floor. That is the alternating "berms" run, for example `bank:R_bank:L_bank:R_bank:L`. With the defaults, one gate comes about every 2.6 s, as on Full 3's berms.
- **Reference point for a following `gate`:** the bank's gate, or the middle of its full part if `g=0`.

### `canyon`: a U, gates on alternating walls
| Key | Meaning | Default | Range | Harder when |
|---|---|---|---|---|
| `r` | the U's radius (m). It sets the natural tempo, wall to wall ≈ π·√(r/g) | 8 | 5–20 | smaller (a faster tempo) |
| `top` | the walls' top angle (°) | 60 | 40–75 | steeper |
| `n` | number of gates, on alternating walls | 6 | 0–12 | more |
| `gs` | time between gates (s). `auto` = the measured free swing of the canyon (below) | auto | auto, or 1.2–4 | away from `auto`, either way: the rider must fight the swing |
| `gh` | each gate's low pole, as a share of the wall height | 0.5 | 0–0.9 | higher |
| `first` | the wall of the first gate | `R` | `L`, `R` | — |
| `fw` | flat floor width between the two arcs (m) | 0 | 0–10 | wider |
| `lead` | full-depth canyon before the first gate and after the last one (s) | 1 | 0.5–3 | shorter |

- **Shape:** the cross-section of the wall shape rules, on both sides of the centre line. The floor is the hill (rule 1), and the walls rise from it. Each wall is `h = r · (1 − cos top)` high (r 8, top 60° → 4 m).
- The canyon eases in and out along the course over lengths that keep rule 4. The course's fences follow the shelves.
- **`gs` `auto`:** the generator rides a rider with no input who enters the full-depth part with a small side push, and measures the time from wall to wall at the speed the clean rider arrives with. That time is the gate spacing. Report the measured value next to π·√(r/g).
- **Gates** follow rule 7, alternating from `first`, spaced `gs` apart. The first comes `lead` after the full depth starts.

### `drop`: a ledge onto a steep landing
| Key | Meaning | Default | Range | Harder when |
|---|---|---|---|---|
| `h` | drop height: from the edge down to where the sweet-spot flight meets the landing (m) | 6 | 2–14 | higher |
| `land` | landing slope (° down) | 33 | 28–36 | — |
| `vd` | design arrival speed at the edge (m/s). `auto` = the speed of a rider who rides the course before it crouched and held, with no other input | auto | auto, or 15–32 | faster |
| `dw` | drop width (m). `full` = the whole course width, no way around | full | full, or 8–30 | — |
| `by` | bypass side when `dw` isn't `full` | R | L, R | — |

- **Shape:**
  - the last 2 m before the edge run straight at the course pitch, and the edge is sharp, so the rider leaves the snow within 0.5 m of it;
  - then a steep face that **no rider ever touches** (it lies under every flight from −15% of `vd` upward);
  - then the **landing** at `land`: progressive as in `kick`, steepening up to +4°, capped at 36°;
  - then the run-out (≤ 2.5 g at the fastest exit) back to the course pitch.
- **Calibrate by riding,** as for `kick`. A crouched rider at `vd` with no pop lands perfect, in the middle of the straight part. At −15% and +15% of `vd`, held or standing, the rider lands good or better.
- **A rider far too slow** (12 m/s at the edge) must not crash. Shape the top of the landing so they land on it, not on the face.
- **Looks:** the edge reads as a natural ledge (a snow cornice or rock band), not a built ramp. Use the existing course-edge and rock decorations. Keep decoration out of every landing line, from −15% to +15%.
- **Not full width:** the bypass follows `kick`'s bypass rules (≥ 8 m wide, every slope ≤ 20° counting the pitch, rejoins after the run-out).

### `kick`: a mandatory kick (`by=none`)
- `by` accepts `none`. Then there's no bypass and no side faces. The kicker, its deck and its landing span the whole course width (`kw` is ignored), and the fences stand at their edges.
- The in-run, lip, deck, knuckle, landing and run-out are as in phase 2k, with the same calibration by riding.
- The report gives no payoff line for `by=none`.

## The report: the competition rules (extend `swish.v2.report`)
**The clean rider** is the fastest style by official time that passes every gate without a crash.

1. **Minimum speed.**
   - Per feature and per style: `minSpeed`.
   - Course-level `cleanMinSpeed`: the clean rider's lowest speed, from 1 s after the spawn to the finish, and where it happens (feature id, distance).
   - Warning **`slow`**, with the feature id and span, wherever the clean rider is under `vmin`. `vmin` is a report option, default **19.5**.
2. **Dead gaps.**
   - An **event** is: passing a gate, a takeoff, a landing, riding a wall more than 0.5 m above the floor, and the start of a `kick`, `drop`, `slope` transition, `roll`, `bank` or `canyon`.
   - Warning **`dead`** for every stretch longer than `maxGap` seconds (report option, default **3**) where the clean rider meets no event. Give the stretch's start, end and length.
   - Course-level `deadTime`: the total of those stretches.
3. **Walls:** per `bank` and `canyon`, per style:
   - gates passed and their margins;
   - the highest point reached on each wall (m, and as a share of `h`);
   - rides over the top (count);
   - air time;
   - landings and their grades;
   - peak load (0.1 s average) and the biggest change in 0.2 s;
   - speed in and out.
4. **Drop:** the same lines as `kick`, without the payoff: lip speed, flight time, touchdown from the sweet spot, impact and grade, run-out speed. Add the ±15% fan and the 12 m/s ride.
5. **The styles steer to gates on walls** as they steer to other gates, aiming at the middle of the gate's span on the wall. `none` stays no keys at all.

## `generators()`: the toolbox listing
- Every key of every terrain feature, old ones included, gets **`harder`**: `"up"`, `"down"`, `"away"` (for `gs`: away from `auto`) or `null`. Use the "Harder when" column of this prompt. For the old features:
  - `roll` `h` up, `l` down;
  - `slope` `p` up, `r` down;
  - `gap` `s` null;
  - `gate` `dt` down, `dx` up (bigger offset), `gw` down;
  - `kick` `air` up, `vk` up, `kw` down.
- The Terrain card shows the hint as a small ▲ or ▼ beside each field.

## Templates (add to the Terrain card and `generators()`)
Each new feature gets an **Easy / Medium / Hard** set, plus one sampler. `base` is `auto` unless given.

| Template | Spec |
|---|---|
| **Banks · Easy** | `v` 20: `gap:2` · `bank:R,1.5,gh=0.2` · `bank:L,1.5,gh=0.2` · `bank:R,1.5,gh=0.2` · `bank:L,1.5,gh=0.2` · `gap:3` |
| **Banks · Medium** | `v` 21: `gap:2` · `bank:R` · `bank:L` · `bank:R` · `bank:L` · `bank:R` · `gap:3` |
| **Banks · Hard** | `v` 23: `gap:2` · `bank:R,3.5,top=60,t=0.9,gh=0.7` · `bank:L,3.5,top=60,t=0.9,gh=0.7` · `bank:R,3.5,top=60,t=0.9,gh=0.7` · `bank:L,3.5,top=60,t=0.9,gh=0.7` · `bank:R,3.5,top=60,t=0.9,gh=0.7` · `gap:3` |
| **Canyon · Easy** | `v` 20: `gap:2` · `canyon:10,55,4,gh=0.3` · `gap:3` |
| **Canyon · Medium** | `v` 21: `gap:2` · `canyon` · `gap:3` |
| **Canyon · Hard** | `v` 23: `gap:2` · `canyon:6,65,8,gh=0.6` · `gap:3` |
| **Drop · Easy** | `v` 20: `gap:2` · `drop:3` · `gap:10` |
| **Drop · Medium** | `v` 21: `slope:15,150` · `gap:2` · `drop:6` · `gap:10` |
| **Drop · Hard** | `v` 22: `slope:18,150` · `gap:2` · `drop:10,34` · `gap:10` |
| **Climax kick** | `v` 22: `slope:18,150` · `gap:2.5` · `kick:by=none` · `gap:10` |
| **Toolbox sampler** | `v` 21: `gap:1` · `slope:16,150` · `gap:2` · `drop:5` · `gap:1.5` · `bank:R` · `bank:L` · `bank:R` · `bank:L` · `gap:1` · `canyon:8,60,6` · `gap:3` |

If a template breaks a rule (an error, or a `slow` / `dead` warning for the clean rider), say so in your report and propose the smallest key change that fixes it. Don't silently change the spec.

## Fixes from phase 2k
1. **"Kick and rolls" doesn't build:** it needs `w` ≥ 50. Set its `w` to the smallest width that builds (its hash changes; it never built before).
2. **The check "Terrain generator: 2i.1 determinism" throws** `Cannot read properties of null (reading 'v')`, probably on the template that doesn't build. Make the check build every template, the new ones included, and report a template that fails to build as a check failure with its name, not as a throw.
3. **The "Medium kick" template is missing:** `v` 18, `base` 10: `gap:3` · `kick:1.4,32,auto,10,R` · `gap:10`. Add it.
4. **kick-pop lands hard** on Big kick (impact 5.71, 17.7 m past the sweet spot). Extend the progressive landing so kick-pop at `vk` lands **good** (≤ 5.5), within the 36° cap and without making any ±15% ride worse. If it can't, report the best impact you reached.

## Out of scope
- Course bends (a winding course): the Terrain course stays straight down the fall line. Walls give the turns.
- The soft rolling-hill surface, sidehill, undulation: later steps.
- The optional kick's time payoff (it pays in speed only; that's a design question for later).
- Any physics change, the speed camera, FOV or display changes, and any change to fixed maps.

## How to verify
- This section replaces every verification step from earlier prompts. Build the change, then run `npm run check` once at the end, as your standing instructions say. Run nothing else: no core check suite, no bot baseline re-record, no `verify_game_runtime`, no stills, no old-vs-new comparisons, no tables.
- Don't edit existing checks or references, except fix 2. Don't add new check groups. Checks that compare against values this change moves are expected to fail; Claude triages them after publish.
- Make every new value readable through `swish`, the run log or the export, so it can be checked after publish.
- The "After publish" list at the end of this prompt is Claude's, not yours.
- If a spec can't be built as written, stop and ask in one short message.
- Report: what you changed, new keys and API, and anything you didn't build.

## After publish (Claude, not the AI)
Claude checks these on the published build through `swish.v2.report`, `swish.v2.describe`, `swish.surfaceAt`, shot mode and the screen.

1. **Nothing else moved:** fixed maps, Slalom ladders, the step-1 and step-2 Terrain templates (except Kick and rolls) keep their hashes. The reference rides keep their final hashes: Slalom ladder `v20-r20` scripted, the Full 1 / Full 2 / Full 3 scripted rides, the "Full 3 rolls" report and Big kick `6de25f54`.
2. **Wall shape rules 1–7** on every Banks and Canyon template:
   - the steepest reachable snow counting the pitch;
   - no ditch or step at the wall foot;
   - the drawn-snow gap;
   - the gates span from `gh × h` to the top.
3. **Walls ridden:**
   - the clean rider passes every gate on Banks Easy / Medium and Canyon Easy / Medium;
   - over-the-top rides cost time, never a crash;
   - peak load and the biggest 0.2 s change;
   - airs off the lips land good or better.
4. **Canyon tempo:** the measured `gs` `auto` against π·√(r/g) for r 6 / 8 / 10; a no-key rider stays on the snow and below the tops at the template speeds.
5. **Drop:** for the three Drop templates:
   - the takeoff within 0.5 m of the edge;
   - the flight and touchdown at `vd`, perfect;
   - ±15% good or better;
   - the 12 m/s ride doesn't crash;
   - no decoration in a landing line.
6. **Climax kick:** full width, no bypass; ±15% lands good or better.
7. **Speed rules:**
   - `cleanMinSpeed` ≥ 19.5 m/s and no `dead` warning on every template;
   - a spec built to break them (`v` 15, `base` 6, `gap:5`) shows both warnings.
8. **Toolbox listing:** `harder` on every key; the ▲ / ▼ in the card; named keys work for old features (`kick:by=none`, `roll:h=2,l=50`) and parse back to the same canonical spec.
9. **Fixes 1–4.**
10. **Determinism and links:** each template built twice gives the same hash; link → parse → link gives the same canonical spec.
11. **Stills** (shot mode, `camHeight` 12, `camDist` 8, `camLookTime` 0.3 as a shot-only overlay):
    1. Banks Medium from its entry;
    2. Canyon Medium from its entry;
    3. Drop Medium from 2 s before the edge;
    4. the sampler's drop landing.

Then:
- `swish.checks()`;
- sweeps of wall height × gate height × speed, and canyon radius × `gs`, to find the fun range;
- ride links for the player (Banks Medium, Canyon Medium, Drop Medium, Climax kick, the sampler);
- use the winners in the first real competition maps.

## Answers to the AI's questions before the build (2026-12-14)

The AI stopped before building and asked about the drop and four assumptions. Our reply, as sent:

1. **Drop: option a.** `land` becomes a cap. At the sweet spot, the landing straight takes the flight angle at `vd` minus ~2°, never steeper than `land`. Then it steepens progressively, as in `kick`. `h` stays the drop height, and every drop lands perfect at `vd`. The report shows the landing angle it gets. A slow rider (12 m/s) must still not crash: report the impact at 12 m/s too.
2. **Fix 4:** an allowed exception. Big kick and Kick and rolls rides may change. Kick and rolls gets w 50.
3. **Linked banks:** build the overlap, but change the default `t` from 1.2 to **1.9 s**, so linked default banks give a gate every ~2.6 s (t + e), like the Berms that felt fun. Banks Hard keeps `t=0.9` (~1.6 s). Update `generators()` and the Banks templates to match.
4. **Timing at the course's `v`:** yes. The report shows the measured gate intervals.
5. **Long wall ease-out on steep pitches:** fine, as long as the report shows it. If an ease-out makes a `dead` gap over 3 s in a template, say so, and propose the smallest key change.

## Verified by Claude on the published build (2026-12-14)
Build `phase-2l`, simCode `5d0ac5f0` (was `092530f9`), machine `6d935606`, Claude in Chrome, Built-in defaults. One `swish.v2.report(spec)` per template at its `v`.

**`swish.checks()`: 242 total, 235 pass, 5 fail, 2 skipped.** The 2i.1 determinism check now passes (fix 2 ✓). The failures:
- *Bot baseline*: known since 2j.
- *Last run replays exactly*: the logged run is from an older build. Expected.
- *Scenario (1o)*, *Display (1n) 9*, *Display (1n.1) 8*: they only count the two failures above. v20-r20 `bacd222f` / `0269ee73` hold.

**Nothing else moved ✓:** Full 3 rolls `73428a39`, Rollers row `7c9d653d`, Breakover pair `909d853e`. Big kick's spec hash stays `6de25f54`, and its rides are identical to 2k (see fix 4).

**Templates** (clean = the fastest style that passes every gate without a crash). Notation used below:
- *hold min–max*: the hold rider's lowest and highest speed;
- *load*: the peak load, with the biggest 0.2 s change in brackets;
- *dead*: stretches over 3 s with no event.

| Template | Hash | Clean | Gates (hold) | Gate intervals (s) | hold min–max (m/s) | Load (g) | Dead |
|---|---|---|---|---|---|---|---|
| Banks · Easy | `c81a1c64` | hold | 4/4 | 2.33 2.21 2.13 | 21.2–29.1 | 3.27 (2.29) | run-in 3.8, end 5.9 |
| Banks · Medium | `f2281f89` | hold | 5/5 | 2.46 2.34 2.27 2.21 | 22.3–30.0 | **4.09 (3.11)** | run-in 3.8, end 6.2 |
| Banks · Hard | `03297359` | **none** | 0/5, 4 over the top | — | **9.2**–26 | **12.7** | — |
| Canyon · Easy | `afd0534c` | hold | 4/4 | 2.93 2.79 2.70 | 21.2–27.9 | 2.09 (0.66) | run-in 3.8, end 6.8 |
| Canyon · Medium | `c6ea0909` | hold | 6/6 | 2.60 2.48 2.39 2.32 2.29 | 22.3–28.9 | 2.98 (0.86) | run-in 3.8, end 6.9 |
| Canyon · Hard | `7fb6f264` | **none** | 7/8 | — | 24.5–**31.0** | 3.97 (2.25) | — |
| Drop · Easy | `a994a126` | hold | — | — | 21.2–26.5 | 1.85 | run-in 3.8, end 12.3 |
| Drop · Medium | `bbaaf7f7` | hold | — | — | 22.3–30.5 | 1.98 | end 11.8 |
| Drop · Hard | `e4a883ca` | hold | — | — | 23.4–**34.0** | 1.97 | end 11.6 |
| Climax kick | `a5f0e9fa` | hold | — | — | 23.4–**34.5** | 1.92 | end 11.5 |
| Toolbox sampler | `d9e75b60` | **none** | 7/10, 2 over the top, landings h6.7 h9.5 h5.8 | — | **11.9**–31.8 | **6.65** | — |

- **The hold, pump, absorb and pop styles ride identically on every wall template.** There is no skill difference on walls yet.
- **`none`** (no keys) stays at `v` with 0.97 g and misses every wall gate. Expected.

**Canyon tempo ✓:**

| r (m) | `gs` auto measured (s) | π·√(r/g) (s) |
|---|---|---|
| 10 | 3.23 | 3.17 |
| 8 | 2.90 | 2.84 |

**Drops ✓** (hold at `vd`; the ±15% fan; kick-pop; 12 m/s standing):

| Template | `vd` (m/s) | Landing angle | Touchdown angle | Hold | ±15% | kick-pop | 12 m/s |
|---|---|---|---|---|---|---|---|
| Easy (h 3) | 22.1 | 20.8° | 22.8° | p 0.80 | g 3.4–p 1.3 | g 4.15 | g 4.1 (deck) |
| Medium (h 6) | 24.1 | 26.7° | 28.7° | p 0.89 | g 3.8–p 1.9 | g 4.63 | g 3.6 (deck) |
| Hard (h 10, cap 34°) | 25.9 | — | — | p 1.05 | g 3.5–p 2.5 | g 4.36 | — |

Takeoff 0.25–0.33 m before the edge ✓.

**Climax kick ✓ on the fan** (p 2.07 … g 5.05), with full width and no bypass. **kick-pop lands hard at 5.93.**

**Fixes from 2k:**
1. Kick and rolls builds (w 50) ✓. **But:**
   - its bypass rider takes off, crashes once and finishes in 61.8 s (kick line: 37.6 s);
   - hold lands good at 5.14;
   - the ±15% fan lands **hard** (5.50–5.64).
2. ✓
3. Medium kick `1a8547bd` ✓. kick-pop lands hard there too (5.57).
4. **✗ Not effective.** Big kick kick-pop is still hard, at 5.71, exactly as in 2k. Medium kick 5.57, Climax kick 5.93. The course itself warns: "kick-pop at vk lands hard (6.31 …) by the design".

**Findings:**
1. **Speed runs away on every template.** `base auto` picks the pitch where a *standing* rider holds `v`. The tucked clean rider then speeds up to 28–31 m/s on walls and to 34 m/s after drops. Walls are timed at `v`, so they're ridden ~35% too fast:
   - the Hard walls fail;
   - the sampler fails: after the drop it enters the banks at ~30 m/s;
   - Banks Medium already peaks at 4.1 g.

   Above 25–30 m/s is also untested for feel.
2. **The reachable-snow warning flags the wall face itself** (banks 44–46° at the top of the fade). Walls are an exception in rule 3. Canyons show 22–23° at the ease ends, which may be a real (small) fade issue.
3. **Dead stretches are only at the start (run-in 3.8 s) and in the tail after the last event.** No template has a dead gap in the middle.
