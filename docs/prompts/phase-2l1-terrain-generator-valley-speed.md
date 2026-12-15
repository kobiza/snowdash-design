# Swish Run — Phase 2l1: Terrain Generator: `valley` (the mountain's own sides), speed that matches the timing, and fixes from 2l

This prompt is self-contained. Build on the latest published build (`phase-2l`). Build label: **`phase-2l1`**.

**The goal.** The Terrain generator (Map screen › Custom maps › Terrain) is a toolbox of building blocks for competition maps. Phase 2l added `bank`, `canyon`, `drop` and a mandatory `kick`. This phase does four things:
1. **`valley`:** a new feature. Both sides of the course rise as natural mountain slopes that keep going up, with no top edge. Most gates stand on the floor; some stand on the sides, where the rider must ride up to make them.
2. **Speed that matches the timing:**
   - a new `base=tuck`;
   - walls and valleys timed at the speed the clean rider really arrives with;
   - a `fast` warning.
3. **Fixes:**
   - kick-pop still lands hard;
   - the Kick and rolls bypass crashes;
   - two false warnings in the report.
4. **New templates,** and the 2l templates' tails shortened.

No physics change. Every fixed map, every Slalom course and every step-1 and step-2 Terrain spec keeps its map hash and its ride hashes. **The allowed exceptions:**
- the 2l wall templates (Banks, Canyon, Toolbox sampler), whose timing changes;
- the kick landings (fix C1);
- Kick and rolls (fix C2).

## Why (what we measured on `phase-2l`)
- **Speed runs away.** `base=auto` picks the pitch where a *standing* rider with no input holds `v`. The clean rider rides crouched and keeps accelerating:
  - to 28–31 m/s on the wall templates;
  - to 34 m/s after a drop.

  Walls are timed at `v`, so they were ridden about 35% too fast:
  - Banks · Hard: 0 of 5 gates, 4 rides over the top, 12.7 g;
  - Canyon · Hard: 7 of 8 gates;
  - the Toolbox sampler: 7 of 10 gates, landings off the wall lips at impact 6.7 and 9.5, 6.65 g;
  - Banks · Medium already peaks at 4.1 g, against 2.4 g on the berms the player loved.
- **The player's direction for real maps.** In the canyons the player often rode up and over the top, and pictures it as riding up the side of a mountain, not as a mistake. The banks and canyon were a test of how turning on a wall soaks up speed, and that works very well. In real maps, the walls are the mountain's own sides:
  - a natural slope beside the course that keeps rising, with no sharp edge, shelf or fence close by;
  - most gates on the open floor;
  - some gates placed where you must use the side.
- **kick-pop (fix 4 of 2l) didn't take.** On Big kick kick-pop still lands hard (impact 5.71, 17.7 m past the sweet spot), exactly as in phase 2k. It is hard on Medium kick (5.57) and Climax kick (5.93) too. The course itself warns: "kick-pop at vk lands hard (6.31 m/s, 27.46 m past the sweet spot) by the design".
- **Kick and rolls builds now (w 50), but:**
  - its bypass rider leaves the snow on the bypass (0.83 s of air), crashes once, and finishes in 61.8 s instead of ~38 s;
  - the ±15% riders land hard (5.50–5.64).
- **Two false warnings:**
  - the "reachable snow falls more steeply than 20°" warning flags the wall face of every `bank` (44–46°), and walls are allowed to be steep;
  - every template shows a `dead` stretch at the start (the run-in, ~3.8 s) and in the tail after its last feature.

## Physics the build relies on (already in the game; don't change it)
- **Takeoff:** the rider leaves the snow when v²/R > g·cos α (standing), or 3.5 × that (crouched). R is the radius of the convex curve under the rider; α is the slope.
- **Landing grade** uses impact, the speed into the snow: perfect ≤ 3.0 m/s, good ≤ 5.5. A crash is > 8.5 standing, > 12.3 crouched.
- **The snow pushes the rider** (`surfaceSteer` 1): on tilted snow the skis turn toward the fall line. A rider who rides up a side is turned back down by it.
- **Free swing in a U:** wall to wall in about π·√(r/g): r 6 m → 2.5 s, r 8 m → 2.8 s, r 10 m → 3.2 s. On `phase-2l` the canyon's measured `gs` auto matched this within 2% (r 8: 2.90 s, r 10: 3.23 s).
- **Terminal speed**, standing with no input, on the defaults: 15.6 m/s at 8°, 18 at 10°, 22.9 at 15°, 26.9 at 20°. Crouched it is higher. On `phase-2l`, a crouched rider passed 28 m/s on 12–13°.

## A. `valley`: the mountain's own sides
| Key | Meaning | Default | Range | Harder when |
|---|---|---|---|---|
| `len` | length of the valley at full shape (s, at the clean rider's speed) | 10 | 3–30 | — |
| `fw` | floor width between the two sides (m) | 10 | 2–30 | down (a narrower valley gives a faster tempo) |
| `r` | radius of the curve where each side leaves the floor (m) | 10 | 5–30 | down |
| `top` | the sides' steepest angle (°) | 35 | 20–55 | up |
| `hs` | height of the steep part of each side (m) | 5 | 2–12 | — |
| `skew` | asymmetry: + moves the floor toward the right side (closer and steeper on the right, farther and gentler on the left), − the other way | 0 | −1–1 | away from 0 |
| `vary` | how much `fw` and `skew` change along the valley | 0.4 | 0–1 | up |
| `seed` | picks the changes | 1 | 1–9999 | — |
| `n` | number of gates in the valley | 4 | 0–12 | up |
| `sg` | share of the gates that stand on a side | 0.25 | 0–1 | up |
| `gt` | time between gates (s, at the clean rider's speed) | 2.2 | 1.6–3 | down |
| `dx` | side offset of a floor gate from the floor's centre (m), alternating | 3 | 0–8 | up |
| `gh` | a side gate's low pole: height above the floor (m) | 1.2 | 0.3–4 | up |
| `first` | side of the first gate (`L`/`R`) | `R` | `L`, `R` | — |

**Cross-section, each side, from the floor outward:**
1. The floor is the hill itself, at hill height, `fw` wide, centred on the course line and shifted by `skew`. It never sinks into a ditch, and there's no step at a side's foot.
2. Then an arc of radius `r` from 0° up to `top`.
3. Then a straight at `top`, until the side is `hs` high.
4. Then a smooth bend (radius ≥ 8 m) to an **upper slope of 15°** that keeps rising, for at least 8 m across.
5. Then the course fence, standing on the upper slope, with trees beyond it.

**There is no top edge.** A rider who rides high ends on the 15° upper slope, slows down and is turned back down. That costs time and never ends in a crash or a fall. The upper slope's height is measured from the floor, so the side never falls away anywhere a rider can reach.

**`skew`:** at `skew = s`, the right side's foot moves in by `s · fw / 2 · 0.5` and its `top` rises by `s · 10°`. The left side moves out and gets gentler by the same amounts (`top` never below 20°). Mirror it for negative `s`.

**Along the course:**
- the valley eases in and out over at least 1.5 s each (the sides grow from flat with a half-cosine);
- every reachable point, the ease included, falls at no more than 20° counting the course pitch, except the side faces themselves, which rise toward the fence;
- with `vary` > 0, `fw` and `skew` change smoothly inside the valley:
  - `fw` moves within `fw · (1 ± 0.5 · vary)`, and `skew` within `skew ± vary`, clamped to the ranges;
  - each change takes 5–10 s (from `seed`), never one per gate;
  - every change keeps the 20° rule.

**Gates:**
- `n` gates, `gt` apart, alternating sides of the course from `first`. The first comes 1 s after the full shape starts.
- `sg` sets how many stand on a side: `round(n · sg)` gates, spread evenly among the `n` (from `seed`), always on the side their alternation puts them on.
- **A floor gate:** a normal open gate (default width) with its centre `dx` from the floor's centre.
- **A side gate:** it spans across the side, from its low pole at height `gh` above the floor to its high pole 1.5 m higher, square to the course. The rider passes it by being on the side between those two heights as they cross its line.
- `sg = 1` with a narrow `fw` gives the berms feeling: gates on alternating sides, wall to wall. A small `sg` gives the occasional side gate in an open valley.

**Report** per valley, per style:
- gates passed and their margins;
- the highest point on each side (m above the floor, and as a share of `hs`);
- the time spent on the upper slope;
- air and landings with grades;
- peak load (0.1 s average) and the biggest change in 0.2 s;
- speed in and out, and the measured gate intervals.

Static section:
- the shape along the valley (`fw`, `skew`, `top` per metre or per change);
- the side gates' spans;
- the steepest reachable snow, measured on the sim terrain.

**The styles** steer to side gates as they do to gates on `bank` (aiming at the middle of the gate's span). `none` stays no keys at all.

## B. Speed that matches the timing
1. **`base=tuck` (new value of the course key `base`):** the generator picks the pitch where a rider **crouched and holding, with no other input** settles at `v`. Find it by riding, the same way `auto` finds the standing pitch. Report the pitch it found.
   - `base=auto` keeps its meaning, so old specs keep their hashes.
   - **All new templates in this phase use `base=tuck`.**
2. **Timed at the speed the clean rider really arrives with:** `bank` `t` and `e`, `canyon` `lead` and `gs`, and `valley` `len` and `gt` are in seconds. Turn them into metres from the clean rider's measured speed at that point, not from `v`:
   - build;
   - ride the clean rider;
   - re-time each wall or valley from its measured arrival speed;
   - repeat until the gate times change by less than 0.05 s (at most 4 rounds).

   Report the rounds, and for each wall or valley the arrival speed it was timed for. This changes the 2l wall templates; that's allowed.
3. **`fast` warning:** wherever the clean rider is above `vmax`, a new report option with default **26 m/s**. Give the feature id and the span. Add `cleanMaxSpeed` (speed, feature id, distance along the slope) next to `cleanMinSpeed`.
4. **`cleanMinSpeed` and `cleanMaxSpeed` give the place as distance along the slope**, not as `z`.

## C. Fixes
1. **kick-pop must land good.**
   - On Big kick, Medium kick and Climax kick, a rider who does kick-pop at `vk` must land good or better (impact ≤ 5.5).
   - Size the landing **by riding the real kick-pop style**, not by a model: the 2l model (a 2.5 m/s pop at the lip) put the touchdown far shorter than the ridden one (the ridden kick-pop lands 17–27 m past the sweet spot). Extend the progressive landing so the ridden kick-pop touchdown is at least 5 m inside the landing straight, steepening as needed within the 36° cap.
   - No ±15% held or standing ride may get worse than good.
   - If 36° can't get there, report the best impact you reached, and the landing length and angle that would be needed.
2. **The Kick and rolls bypass:**
   - no rider on the bypass leaves the snow at any speed up to +15% of the bypass entry speed. Every convex curve on the bypass must have R ≥ 1.3 · v² / (g · cos α) at that speed;
   - the bypass rider finishes without a crash;
   - the ±15% kick riders land good or better. If the kick's fan can't reach good because of the rolls before it, report what blocks it.
3. **The reachable-snow warning** excludes the faces of `bank` and `canyon` walls and `valley` sides (from their foot up to their top or upper slope). It still checks everything else, including:
   - the shelves and rounded tops;
   - the eases along the course;
   - the floor.

   On `phase-2l` the canyons showed 22–23° at their ease ends. Lengthen those eases so they meet 20°.
4. **`dead` stretches:**
   - the stretch from the spawn to the first feature that isn't a `gap` doesn't count;
   - crossing the finish line is an event.
5. **The 2l templates' tails:** Drop · Easy / Medium / Hard and Climax kick end with `gap:10`, which only existed for the kick payoff. Change it to `gap:3`.

## D. Templates (add to the Terrain card and `generators()`)
All of them use `base=tuck` and `w` 40, unless given.

| Template | Spec |
|---|---|
| **Valley · Open** | `v` 22: `gap:2` · `valley:len=12,fw=18,n=5,sg=0.2` · `gap:2` |
| **Valley · Medium** | `v` 22: `gap:2` · `valley` · `gap:2` |
| **Valley · Narrow** (the berms feeling) | `v` 22: `gap:2` · `valley:len=12,fw=3,r=8,top=45,n=6,sg=1,gt=2` · `gap:2` |
| **Valley · Hard** | `v` 24: `gap:2` · `valley:len=14,fw=6,r=7,top=50,skew=0.5,vary=0.8,n=7,sg=0.5,gt=1.8,gh=2` · `gap:2` |
| **Mountain run** (a first full-map sketch) | `v` 22: `gap:1` · `slope:16,150` · `gap:1.5` · `drop:5` · `gap:1` · `valley:len=10,fw=14,n=4,sg=0.25` · `valley:len=8,fw=4,n=4,sg=1` · `gap:1` · `kick:by=none` · `gap:1` · `valley:len=8,fw=10,skew=-0.5,n=4,sg=0.25` · `gap:2` |

- Two `valley` tokens in a row join smoothly: the shape blends from one to the other over 1.5 s, with no ease out to flat between them.
- `w` sets the course width outside valleys. Inside a valley the course widens to its fences.

If a template breaks a rule, say so in your report and propose the smallest key change that fixes it. Don't silently change the spec. A rule is broken by:
- an error;
- a `slow`, `fast` or `dead` warning for the clean rider;
- a gate the clean rider can't pass.

## `generators()`
- `valley` and its keys, with `harder` hints from the table above: ▲ for "up", ▼ for "down", ◆ for "away from 0".
- `base` lists `tuck`.
- The report options list `vmax`.

## Out of scope
- **The open sidehill, where one side falls away from the course:** a later step.
- **Course bends:** the course stays straight down the fall line, and valleys give the turns.
- **A skill difference on walls and sides:** on `phase-2l`, hold, pump, absorb and pop ride identically there. That is a separate design question.
- **Physics, camera, FOV and display changes, and any change to fixed maps.**

## How to verify
- This section replaces every verification step from earlier prompts. Build the change, then run `npm run check` once at the end, as your standing instructions say. Run nothing else: no core check suite, no bot baseline re-record, no `verify_game_runtime`, no stills, no old-vs-new comparisons, no tables.
- Don't edit existing checks or references, and don't add new check groups. Checks that compare against values this change moves are expected to fail; Claude triages them after publish.
- Make every new value readable through `swish`, the run log or the export, so it can be checked after publish.
- The "After publish" list at the end of this prompt is Claude's, not yours.
- If a spec can't be built as written, stop and ask in one short message.
- Report: what you changed, new keys and API, and anything you didn't build.

## After publish (Claude, not the AI)
Claude checks these on the published build through `swish.v2.report`, `swish.v2.describe`, `swish.surfaceAt`, shot mode and the screen.

1. **Nothing else moved:**
   - fixed maps, Slalom ladders, and the step-1 and step-2 Terrain templates keep their hashes;
   - the reference rides keep their hashes (v20-r20 `bacd222f` / `0269ee73`);
   - Full 3 rolls `73428a39`, Rollers row `7c9d653d`, Breakover pair `909d853e`;
   - drops still land perfect at `vd`.
2. **`base=tuck`:** on every new template, the clean rider stays within 19.5–26 m/s, with no `slow` or `fast` warning.
3. **Retiming:** with the walls timed at the measured speed, Banks · Hard, Canyon · Hard and the Toolbox sampler get a clean rider. Peak load on Banks · Medium falls toward the Berms' ~2.4 g.
4. **`valley` shape:**
   - no ditch or step at the foot;
   - no edge anywhere a rider can reach;
   - reachable snow outside the sides ≤ 20° counting the pitch;
   - the upper slope catches every high ride;
   - `vary` changes are smooth and 5–10 s long.
5. **`valley` ridden:**
   - the clean rider passes every gate on Open, Medium and Narrow;
   - the side gates are reached only by riding up the side;
   - riding high costs time, never a crash;
   - the load stays near the Berms' range;
   - Narrow's gate intervals are near the measured free swing.
6. **kick-pop:** good or better on Big kick, Medium kick and Climax kick. The ±15% fans are no worse.
7. **Kick and rolls:** the bypass has no air and no crash; the fan lands good or better.
8. **Warnings:**
   - no reachable-snow warning on wall faces;
   - no `dead` warning at the start;
   - no `dead` warning on the shortened drop tails.
9. **Mountain run** as a whole:
   - speed;
   - dead gaps;
   - gates;
   - landings;
   - stills of each valley, and a ride link for the player.

## Verified by Claude on the published build (2026-12-14)
Build `phase-2l1`, simCode `1c1798d3`, machine `6d935606`, Claude in Chrome, Built-in defaults. This includes the AI's two follow-up changes: the dead count stops at the last non-gap feature, and the whole valley side is left out of the reachable-snow check.

**`swish.checks()`: 242 total, 235 pass, 5 fail, 2 skipped.**
- **New failure: *Terrain generator: 2i.1 determinism*.** It lists 8 templates that don't build (below).
- *Bot baseline*: known.
- *Scenario (1o)*, *Display (1n) 9*, *Display (1n.1) 8*: they count the failures above.

**Regressions: 8 templates don't build.**
- **All six Banks and Canyon templates and the Toolbox sampler:** "f2 bank: on 10° no ease keeps the wall's shelf ≤ 20° counting the pitch: put it on a gentler pitch". The sampler gives the same on 16°. This is the C3 change: bank and canyon eases are now sized on the whole reachable cross-section, and on 10° that can't be wrong, since a long enough ease always meets it. Probably the sizing searches a capped range, or measures the shelf's own fall.
- **Kick and rolls:** "need w ≥ 52 m (w is 50)". The C1 landing change made the kick's step 20.65 m, and its side face grew with it.

**Nothing else moved ✓:**
- Full 3 rolls `73428a39`, Rollers row `7c9d653d` and Breakover pair `909d853e` keep their hashes;
- Big kick stays `6de25f54`, Medium kick `1a8547bd`;
- the drops ride exactly as in 2l. Their hashes changed only because of the `gap:3` tail: Easy `eb171454`, Medium `8b27895f`, Hard `3d448640`. No `dead` on them now.

**`base=tuck` ✓ on a plain slope.** At `v` 22 it picks 9.15° (10.51° at `v` 24). On three `gap:10` in a row, hold stays at exactly 22.0 m/s, and `none` slows to 17.1.

**Valleys ✓** (hold is the clean rider on every one):

| Template | Hash | Gates | Gate intervals (s) | Speed (m/s) | Load (g) | Other |
|---|---|---|---|---|---|---|
| Valley · Open | `19abcdb1` | 5/5 | 2.06 2.13 2.13 1.93 | 22.0–27.6 | 2.61 (1.59) | `fast` ×3; dead 3.08 s after the last gate; reachable 35.6° at x −34 (beyond the side) |
| Valley · Medium | `c244489c` | 4/4 | 2.18 2.21 2.02 | 22.0–26.0 | 2.06 (0.97) | dead 3.39 s; reachable 21.1° at x −28 |
| Valley · Narrow | `93f5754a` | 6/6 | 2.12 2.04 1.98 1.92 1.88 | 21.2–27.1 | 2.73 (1.66) | `fast` ×3 |
| Valley · Hard | `09d1b97a` | 7/7 | 1.92 1.80 1.82 1.72 1.84 1.75 | 22.9–29.4 | **4.50 (3.51)** | `fast` ×3; dead 3.15 s |

`none` misses most gates and never climbs the sides.

**Riding the sides speeds the rider up.** On a plain `tuck` slope hold stays at 22 m/s, but in a valley it climbs to 26–29 m/s within about 15 s, and the gate intervals shrink with it (Narrow 2.12 → 1.88 s). Turning on the sides adds speed. Is that physics or a style artifact? It's an open question, worth asking before tuning the sides.

**Mountain run** (`f827cd2b`):
- all 12 gates passed;
- landings p 0.9 and g 4.3.
- **But the speed reaches 38.5 m/s:**
  - the 16° slope and the drop bring the rider into the first valley at 30 m/s;
  - the valleys on 9° don't slow it;
  - after the kick it is at 38;
  - `fast` covers the course from 143 m to the end.
- One 4.67 s and one 11.17 s gate interval, around the kick.
- The kick: kick-pop lands hard at 8.75, on the run-out.
- dead 3.3 s at the drop.

**Kicks (C1), almost:**
- Medium kick kick-pop **g 5.15 ✓**.
- Big kick kick-pop h 5.56 (was 5.71). The course says that even at 36° the ridden pop lands at 5.66.
- Climax kick kick-pop h 5.80 (was 5.93).
- The ±15% fans are still good or better.

**Correction (2026-12-14, after the user said "for me the speed doesn't rise").** The test runner's bots on Valley · Narrow (`93f5754a`, Base, Packed, Built-in defaults):
- **L2 (expert): 6/6 gates, margin 0.78, ride `b70912f7`.** Its gate speeds **fall**: 21.1, 20.3, 19.3, 18.8, 18.4, 18.1. Top 23.6, average 20.8, 26.08 s.
- **L3: crashes on a landing**, 0/6.

So the report's `hold` style, which climbs to 27 m/s on the sides, doesn't ride the way a player does. The real line loses speed on the sides, as the user felt, and ends **under 19.5 m/s**.
- **Don't read the report styles' speeds on walls and valleys as the player's speed.** Use an L2 bot ride, or the user's run log.
- The "speed runs away on the sides" finding above is withdrawn. Mountain run's 38 m/s comes from the hold style too, and needs the same L2 check.

The Watch link for the L2 ride was made with `swish.cellRunLog` + `swish.scenario.watchLink`. It replays to `b70912f7`.

**Diagnosis (2026-12-14): the speed gain is the turn pump, not the walls.** Rides with `swish.simulate` on Valley · Narrow and on a plain `tuck` slope (9.15°):

| Ride | Speed at 6 / 12 / 20 s (m/s) | Gates |
|---|---|---|
| Plain slope, crouched, straight | 22.0 / 22.0 / 22.0 | — |
| Plain slope, crouched, a turn every 1 s | 25.0 / 27.2 / 29.6 | — |
| … the same with `pumpImpulse` 0 | 21.9 / 21.9 / 21.9 | — |
| Narrow, the L2 inputs | 21.3 / 19.9 / 19.9 | 6/6 |
| Narrow, the L2 turns but always crouched | 23.8 / 25.1 / 27.7 | 0/6 (crouched steering is weaker) |
| … the same with `pumpImpulse` 0 | 21.9 / 22.0 / 21.9 | 0/6 |
| Narrow, free swing, crouched, no key | 22.0 flat | — |

- **Energy budget:** drag + friction match the measured energy loss exactly when no edge switches happen (straight rides and the free swing).
- **The walls and valleys are physically fine.**
- **The extra speed is the turn pump** (`pumpImpulse` 1.6 per edge switch near the fall line).

**L2 bot on the other templates:**

| Template | Gates | Speed at the gates (m/s) | Note |
|---|---|---|---|
| Valley · Open | 5/5 | 21.4–23.1 | ✓ |
| Valley · Medium | 4/4 | 22.0–23.0 | ✓ |
| Mountain run | 12/12 | 26.4–34.3 | really too fast: the 16° slope and the drop before the first valley |
