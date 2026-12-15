# Swish Run — Phase 2n: Levels (chapter 1), rolling hills, gate runs and a winding course in the Terrain generator

This prompt is self-contained. Build on the latest published build (`phase-2l1`, or later if phase 2m is published first). Build label: **`phase-2n`**.

**The goal.** We start building the game's real levels. A level is a short course (20–60 s) with a time and medals. Each level teaches one new element, and later levels combine them. Levels are composed from the Terrain generator's building blocks (Map screen › Custom maps › Terrain), then frozen. This phase adds:
1. **`gates`:** a whole run of gates or poles as one Terrain feature.
2. **`hills`:** a surface of soft rolling hills under the whole course. The player looks for the best line through it: "the royal road".
3. **`bend`:** a winding course in Terrain, as the Slalom generator already has.
4. **Levels:** a level list, a finish screen with medals, and the first chapter of seven levels.
5. **A bot-measured report option:** the expert bot (L2) gives the speed rules.
6. **Fixes left from phase 2l1.**

No physics change. Every fixed map, every Slalom course and every existing Terrain spec keeps its map hash and its ride hashes, except the fixes in §F, which are allowed to change the templates they name.

## Why
- **What the player finds fun** (measured on Full 3 and the valley templates):
  - speed of at least 19.5 m/s (70 km/h);
  - a gate every 1.6–2.6 s;
  - gates on banked snow;
  - small soft airs.
- **What the player finds boring:**
  - slow sections;
  - climbs;
  - more than 3 s with nothing to do.
- **The player wants real courses that aren't a flat straight slope:** gentle hills to ride over, like an open mountain in a ski game, where the skilled rider finds the best line. A course that winds instead of running straight down. Gates on the open slope, and some on the sides of a valley.
- **The game design asks for:**
  - hand-made levels of 20–60 s;
  - bronze, silver and gold medals by time, plus a hidden **platinum** that shows only after gold;
  - one new element per level, then combinations;
  - instant restart;
  - "next level".
- **The report's riding styles don't ride like a player on turning sections.** They switch edges in rhythm while crouched, and a known physics issue (the turn pump, parked as a separate bug) makes that faster than a real line. On a narrow valley the report's `hold` style reached 27 m/s, while the test runner's expert bot (L2) passed all 6 gates at 21.1 → 18.1 m/s, close to what the player felt. Speed rules and timing must come from the L2 bot.

## Physics the build relies on (already in the game; don't change it)
- **Takeoff:** the rider leaves the snow when v²/R > g·cos α (standing), or 3.5 × that (crouched). R is the radius of the convex curve under the rider. At 22 m/s, a standing rider lifts off a crest with R below ~50 m, and a crouched rider only below ~14 m.
- **Landing grade** uses impact, the speed into the snow: perfect ≤ 3.0 m/s, good ≤ 5.5. A crash is > 8.5 standing, > 12.3 crouched.
- **Terrain pump:** extending on a backside (the ground falls away ahead) adds speed. It's real and wanted.
- **Terminal speed**, standing with no input: 15.6 m/s at 8°, 18 at 10°, 22.9 at 15°. `base=tuck` (phase 2l1) picks the pitch where a crouched rider holding straight settles at `v` (9.15° for 22 m/s).

## A. `gates`: a run of gates or poles as one feature
| Key | Meaning | Default | Range | Harder when |
|---|---|---|---|---|
| `n` | number of gates (or poles) | 8 | 2–40 | up |
| `t` | time between gates (s), at the timing speed (§E) | 1.8 | 0.6–3 | down |
| `dx` | side offset of each gate's centre from the course centreline (m), alternating | 4 | 0–9 | up |
| `style` | `gates` (two poles, width `gw`), `poles` (one pole, ride around it on the alternating side), or `auto` (poles when `t` ≤ 1.0 s, else gates) | auto | auto, gates, poles | — |
| `gw` | gate width (m), for `gates` | 6 | 3–10 | down |
| `jt` | tempo jitter: each interval is `t · (1 + jt · u)`, u in [−1, 1] | 0 | 0–0.4 | up |
| `ja` | offset jitter: each offset is `dx · (1 + ja · u′)`, u′ in [−1, 1] | 0 | 0–0.5 | up |
| `first` | side of the first gate (`L`/`R`) | `R` | L, R | — |
| `seed` | picks the jitter | 1 | 1–9999 | — |

- **The gates stand on the course as it is there**, including `hills` (§B) and `bend` (§C). Offsets are measured across the course centreline. The first gate comes `t` after the feature starts, and the feature ends `t` after its last gate.
- **Poles** follow the Slalom generator's pole rules: one pole, passed on the side its alternation gives; the miss penalty applies.
- **Race type** (if phase 2m is in the build): a Terrain course whose markers are all poles is a slalom course, as 2m defines. Any gate makes it a giant-slalom course.
- **Report:** per gate, passed or missed, margin, arrival speed, and the interval to the previous gate.

## B. `hills`: a surface of soft rolling hills
A field of soft, smooth hills over the whole course, not rows across it. The rider meets them at different places depending on the line, so the line matters.

**Course keys:**

| Key | Meaning | Default | Range |
|---|---|---|---|
| `ha` | hill amplitude: crest-to-trough height ÷ 2 (m) | 0 (no hills) | 0–2.5 |
| `hl` | typical distance between crests (m) | 40 | 20–80 |
| `hseed` | picks the hill field | 1 | 1–9999 |

**Feature `hills:a,l`** changes `ha` and `hl` from that point on, blending over 2 s at the timing speed. That's how a level grows the hills inside one course.

**The field:**
- Build it from 2D smooth noise: the sum of at least 6 smooth waves with directions spread over all angles and wavelengths of 0.7–1.4 × `hl`, from `hseed`. Normalise the peak-to-trough so the amplitude is `ha`. Add it to the course height.
- **The mean pitch doesn't change.** Over any 100 m of course the average pitch stays the base pitch.
- **Smoothness:** the field has no kink. The tightest crest radius anywhere is at least `hl² / (4π² · ha)` × 0.8.
- **No climbs bigger than the hills themselves:** along the fall line, no stretch of snow rises for more than `hl / 2`.
- **Fade:** the hills fade to zero, over 1.5 s at the timing speed, before and after every `kick`, `drop`, `bank` and `canyon`, and in a `valley`'s full part, where the floor stays the hill as before. A `gates` feature and plain `gap`s keep them.
- **The fences and nets follow the snow.** The drawn snow is within 3 cm of the sim's surface everywhere on the playable area: use a fine enough mesh.
- **Static report:**
  - the hill field's amplitude and crest distance;
  - the tightest crest radius, and the speed above which a standing rider lifts off it;
  - the steepest local fall counting the pitch;
  - the longest local rise.

**Visibility:** the hills must read from the race camera. Use the existing terrain shading; better shading is a later world-look package. Report the amplitude, so we can judge whether it can be seen.

## C. `bend`: a winding course in Terrain
Add the Slalom generator's `bend`, `bendLen` and `bendPhase` to Terrain as course keys, with the same meaning, except that `bendLen` is in seconds at the timing speed.

| Key | Meaning | Default | Range |
|---|---|---|---|
| `bend` | how far the course turns, either way from straight down (°) | 0 | 0–25 |
| `bendLen` | one full left-right bend (s) | 12 | 6–30 |
| `bendPhase` | where in the bend the course starts (0–1) | 0 | 0–1 |

- **The centreline:** the course runs straight down through the run-in. From the first feature that isn't a `gap`, its direction swings as `bend · sin(2π · s / (bendLen · v) + 2π · bendPhase)`, where `s` is the distance along the centreline. It eases back to straight down over at least 2 s before the finish.
- **The terrain follows the centreline, as in the Slalom generator:** the height drops along the centreline at the pitch, and the snow is level across it. Every feature is built along the centreline, and its cross-section is perpendicular to it.
- **The corridor never folds:** refuse specs whose tightest centreline radius is under 3× the corridor half-width, with an error that names the smallest `bendLen` that works.

## D. Levels: the list, medals and the finish screen
**A level** is:
- `id`;
- `name`;
- `chapter` and `order`;
- `teaches`: one short line, such as "Turn on the valley's sides";
- `spec`: a frozen Terrain spec in canonical form;
- `mapHash`;
- `medals`: bronze, silver, gold and platinum times (s), or `null` while not set;
- `par`: a short line on what a good run looks like.

Levels live in one data file in the build, so later prompts can change a level's spec or medal times without code changes.

**UI:**
- **Map screen › Levels** (a new tab, first in the Map screen): chapters, then their levels in order. Each row shows:
  - the number and name, and the `teaches` line;
  - the player's best time and medal earned;
  - the next medal's time. Platinum stays hidden until that level's gold.

  For now every level is open: no locking.
- **The finish screen of a level:**
  - the time and the medal earned;
  - the gap to the next medal;
  - the personal best, and "new best" when it is one;
  - **Restart (R)** and **Next level (N)**.

  Medal times that are `null` show as "—".
- **The personal best** is saved per level `id` and `mapHash` on the device. A level whose `mapHash` changes starts a fresh best.
- **API:**
  - `swish.levels.list()`;
  - `swish.levels.get(id)`;
  - `swish.levels.load(id)`, which loads the level like Ride;
  - `swish.levels.best(id)`;
  - dev only: `swish.levels.setDraft(id, {spec, medals})` and `swish.levels.clearDraft(id)`. They override a level on this device for testing, and the Levels tab marks the level "draft".
- **Glossary:** add the Levels tab, the finish screen and its buttons to the UI glossary export.

**Chapter 1** (draft specs; Claude tunes them after publish). All use `base=tuck`, `w` 40 and `time=bot` (§E), and start with `gap:2`.

| # | id | Name | Teaches | Draft spec (after `gen=terrain`) |
|---|---|---|---|---|
| 1 | `c1-first-arc` | First Arc | Long turns on an open slope | `v=21&ha=0.5&hl=45&f=gap:2_gates:n=10,t=2.0,dx=4_gap:2` |
| 2 | `c1-pole-dance` | Pole Dance | Quick slalom turns around poles | `v=21&f=gap:2_gates:n=18,t=0.9,dx=2.5,style=poles,ja=0.25,seed=5_gap:2` |
| 3 | `c1-rolling-hills` | Rolling Hills | Find the best line over soft hills | `v=21&ha=1.2&hl=40&hseed=3&f=gap:2_gates:n=12,t=2.0,dx=5,ja=0.3,seed=3_gap:2` |
| 4 | `c1-the-valley` | The Valley | Ride up the side to make a gate | `v=22&ha=0.6&f=gap:2_gates:n=4,t=2.0,dx=4_valley:len=12,fw=16,n=5,sg=0.4_gates:n=3,t=2.0,dx=4_gap:2` |
| 5 | `c1-ledge` | Ledge | Drop off a ledge and carry the speed | `v=21&ha=0.5&f=gap:2_gates:n=4,t=2.0,dx=4_drop:4_gap:1_gates:n=8,t=1.9,dx=4_gap:2` |
| 6 | `c1-wall-to-wall` | Wall to Wall | Link turns from one side of a narrow valley to the other | `v=22&f=gap:2_gates:n=3,t=2.0,dx=4_valley:len=14,fw=4,r=8,top=45,n=7,sg=1,gt=2.0_gates:n=3,t=2.0,dx=4_gap:2` |
| 7 | `c1-mountain-run` | Mountain Run | Everything together, with a jump to finish | `v=22&ha=0.8&hl=45&bend=12&bendLen=14&f=gap:2_gates:n=4,t=2.0,dx=4_drop:4_gap:1_valley:len=8,fw=14,n=3,sg=0.34_valley:len=8,fw=4,n=4,sg=1_gates:n=3,t=2.0,dx=5_kick:by=none_gap:1_gates:n=4,t=1.9,dx=4_gap:2` |

- Medal times start as `null`. Claude sets them after publish from bot and player rides.
- If a draft spec can't be built, say so in your report and propose the smallest key change. Don't silently change it.

## E. Timing and the speed rules from the expert bot
1. **Course key `time`:**
   - **`v`** (the default; today's behaviour): timed features are timed at `v`. These are `gates` `t`, `bank` `t`/`e`, `canyon` `lead`/`gs`, `valley` `len`/`gt`, `hills` blends and `bendLen`.
   - **`ride`:** phase 2l1's re-timing from the report's clean rider.
   - **`bot`:** re-time from the **test runner's L2 bot** (Level 2, expert; Base; Built-in defaults; the map's snow).
     - Build, ride the L2 bot, and re-time each timed feature from its measured arrival speed at that feature. Repeat until the gate times move by less than 0.05 s, at most 3 rounds.
     - Store the result with the spec's hash, so a spec is timed once per build and machine fingerprint, not on every card refresh.
     - Report the rounds and each feature's timing speed.
2. **Report option `bot: 2`:** `swish.v2.report(spec, {bot: 2})` also rides the L2 bot and computes the speed rules from that ride:
   - `rules.bot`: gates, the `slow`, `fast` and `dead` stretches, `cleanMinSpeed` and `cleanMaxSpeed`, `deadTime`, gate intervals;
   - its finish time and ride hash;
   - a Watch link for the ride (`swish.scenario.watchLink` of its run log).

   Keep the style rules as they are, under `rules`.
3. **The Levels' medal check:** `swish.levels.check(id)` runs `report(spec, {bot: 2})` on a level and returns:
   - the bot's time and gates;
   - the speed rules;
   - the level's length in seconds, which must be 20–60 s;
   - whether skipping a gate ever pays (the bot's time with one gate skipped, plus the miss penalty, against its time with every gate passed, for each gate).

## F. Fixes left from phase 2l1
1. **Banks · Easy / Medium / Hard, Canyon · Easy / Medium / Hard and the Toolbox sampler don't build:** "on 10° no ease keeps the wall's shelf ≤ 20° counting the pitch". The sampler gives the same on 16°.
   - On 10° a long enough ease always meets 20°, so the ease search is broken. Probably it searches a capped range, or measures the shelf's own cross-fall as reachable.
   - Fix it so all seven build again. Their ride hashes may change.
2. **Kick and rolls doesn't build:** it now needs `w` ≥ 52 m. Set its `w` to the smallest width that builds.
3. **kick-pop still lands hard:**

   | Template | Impact | Kick-pop lands past the sweet spot |
   |---|---|---|
   | Big kick | 5.56 | 18.5 m |
   | Climax kick | 5.80 | — |
   | Mountain run's mandatory kick | 8.75, on the run-out | 49 m |

   Make the ridden kick-pop at `vk` land good (≤ 5.5) on every `kick`:
   - lengthen the landing straight;
   - steepen it within the 36° cap;
   - delay the run-out transition so no pop flight reaches it.

   No ±15% held or standing ride may get worse than good. If a kick can't reach good, the course warns with the best impact and what it would need.

## Out of scope
- the turn-pump physics issue (a separate bug, parked);
- any physics change;
- better hill shading or lighting;
- ghosts, leaderboards and level locking;
- changes to fixed maps.

## How to verify
- This section replaces every verification step from earlier prompts. Build the change, then run `npm run check` once at the end, as your standing instructions say. Run nothing else: no core check suite, no bot baseline re-record, no `verify_game_runtime`, no stills, no old-vs-new comparisons, no tables.
- Don't edit existing checks or references, except as §F needs. Don't add new check groups. Checks that compare against values this change moves are expected to fail; Claude triages them after publish.
- Make every new value readable through `swish`, the run log or the export, so it can be checked after publish.
- The "After publish" list at the end of this prompt is Claude's, not yours.
- If a spec can't be built as written, stop and ask in one short message.
- Report: what you changed, new keys and API, and anything you didn't build.

## After publish (Claude, not the AI)
1. **Nothing else moved:**
   - fixed maps, Slalom ladders, Terrain templates (except §F) and the reference rides keep their hashes;
   - `swish.checks()` triaged.
2. **§F:** the seven wall templates and Kick and rolls build. kick-pop lands good on Big kick, Climax kick and every level kick.
3. **`gates`:**
   - intervals and offsets as specified, on straight, `hills` and `bend` courses;
   - poles follow the pole rules;
   - the L2 bot passes Levels 1–2.
4. **`hills`:**
   - smooth with no kink, mean pitch unchanged, no long climb;
   - drawn snow within 3 cm;
   - fades around the named features;
   - the L2 bot's min speed ≥ 19.5 m/s and landings good or better at `ha` 0.5 / 1.2 / 2.0;
   - stills from the race camera to judge whether the hills can be seen.
5. **`bend`:** the terrain follows the centreline, the features follow it, and the corridor doesn't fold.
6. **`time=bot` and `bot: 2`:** the rounds converge; the Watch links replay to their hashes.
7. **Hill sizes for the player:** three ride links (`ha` 0.5 / 1.2 / 2.0 on Level 3's course). The player picks the feel before the levels use it.
8. **Levels:**
   - the Levels tab and the finish screen;
   - the best time saved per `mapHash`;
   - Next level;
   - `swish.levels.check` on all seven: 20–60 s, the speed rules, skipping a gate never pays.

   Then Claude tunes the draft specs, proposes medal times, and sends the player a ride link per level.

## Follow-ups for the next level prompt (collected 2026-12-15)

The `phase-2n` build froze the browser: cold `time=bot` level loads blocked the main thread for about 18 s. Bug 10 (`bug-10`, simCode `28d61d40`) fixed this. Verification on `bug-10` is waiting for the user's yes.

- **Pole Dance:** the L2 bot passes 4–7 of 18 poles (t 0.9, dx 2.5). Find the fastest pace it passes, or wait for 2m (short ski).
- **Mountain Run:** the L2 bot passes 5 of 18 gates. Split it into parts (bend / valleys / kick) to find where it fails.
- **`swish.checks()` on bug-10:** 245 pass / 11 fail.
  - 2i.1 determinism fails on the Mountain template: the spec isn't stored in canonical form (`len: 10`).
  - Glossary entries missing: "Turn build-up, short ski" and Map screen › Levels.
  - The bot baseline changed on 78/78 against phase-1y. Record a new baseline when we decide to.
- **Still to check:** The Valley, Ledge, Wall to Wall and Mountain Run through `levels.check`; old course hashes; gates, hills and bend; hill-size links for the user.
- **Load blocks on `w7a`** (from the world-look session, 2026-12-15):
  - Loading a level blocks drawing for 0.3–1.3 s, which is over the 500 ms bar. This happens with or without W7's scatter.
  - A custom `time=bot` spec still blocks for 1–8 s.
  - Numbers are in the W7a row of `queue.md`.
