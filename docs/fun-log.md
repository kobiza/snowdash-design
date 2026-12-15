# Swish Run: Fun Log

What felt fun and what didn't, run by run. `feel-language.md` describes **gaps** (what's wrong). This log tracks **what to keep**: the moments that create excitement, so tuning and map design move toward them. One player's taste isn't a rule. Patterns that repeat across sessions (and later across players) are.

## How to add an entry
After a run (or a session), one line is enough:
- **Where:** map / segment, character, environment, config overlay if any.
- **Fun:** 1–5.
- **Why, in your words:** speed, rhythm, being near the limit, a jump, flow...
- A run log (`L`) is a bonus: it lets us find what the numbers looked like when it was fun.

## Entries

| # | Date | Where | Fun | Why (user's words, translated) | What the numbers say / hypotheses |
|---|---|---|---|---|---|
| 1 | 2026-12-02 | Slalom ladder, 20 m/s row (build phase-1e.1/1f), Base | Highest of the ladder | "I enjoyed the 20 m/s slalom slopes much more." Follow-up: "Mostly the **speed**, and that a good slalom is **a bit harder** to get. In the 14 and 17 rows there was a lot of **dead time between the flags**" | Three things together: (a) **speed** itself; (b) **challenge near the limit** (the 20 row is C/E/S, v20-r20 right at the limit); (c) **no dead time**: a gate every 1.6 s at 20 m/s vs. 1.9 s at 17 and 2.3 s at 14, and the player only turns 22–35% of the time (tuning log #10), so at low speed most of the run is a straight traverse with nothing to do |
| 2 | 2026-12-02 | Slalom ladder v17-r20 (build phase-1h), Purple | Low ("feels broken") | "At first it gained a bit of speed, then it braked too hard and was slow from there to the end. I tried some moves to build speed but it didn't help" | One overshoot → 1.6 s skid → 15.9 → 5.6 m/s, then 17 s of slow recovery on a 6° slope (tuning log #13). A mistake that costs everything, with no way to work back, isn't fun. Losing speed is fine; being stuck isn't |
| 3 | 2026-12-02 | Slalom ladder v17-r20, purple-b (Purple with `skidGrip` ×1) | Low-mid ("a bit better, but still not much fun") | "Feels a bit better but still not very fun" | Recovers faster, but any press over ~0.2–0.3 s still skids, and short taps don't pump (tuning log #14). The character has no moment where it feels *better* than Base |
| 4 | 2026-12-02 | Slalom ladder v17-r20, purple-d (purple-c + `steerCarveCap` =1.5) | Mid ("feels a bit better") | "Feels a bit better" | The numbers jumped (10.9 s instead of 17–22, speed held ~15, 1 short skid; tuning log #16), but the feel only moved a little. So removing the punishment isn't enough to make it fun; something positive is still missing (to ask: what) |
| 5 | 2026-12-02 | Slalom ladder v20-r20, purple-d | Mid ("not very easy") | "It wasn't very easy to get through, but maybe I need to get used to it" | Passed 5/5 at 16 m/s with 2 short warned skids (tuning log #17). Hard at speed is Purple's intended trade-off. Re-rate after a few more runs: if "getting used to it" turns into fun, that's a learning curve; if not, the edge fade is too strong |
| 6 | 2026-12-03 | Slalom ladder v20-r20, v17-r14, v14-r28, Base with base `steerCarveCap` 1.2 (A/B vs. 0 on v20-r20) | Positive ("a positive change") | "I think it's a positive change" | Holding the key became a clean carve: 0 skids in three cells, v20-r20 2.3 s faster than without the cap (tuning log #23, #24). Holding speed through wide courses still needs work (corner-plus-traverse). The user wants a held key to feel like a **natural ski radius** that pulls toward the press direction, and a hold that's too long turns the skier fully around (design wish below) |
| 7 | 2026-12-03 | Slalom ladder v17-r14, v14-r28 (re-calibrated map 11b3bf20), Base with `steerCarveCap` 1.2 + `steerRamp` 0.5 | Fun ("it was fun") | "I managed it, and it was fun"; "doesn't feel slow" | First run of the "natural ski radius" idea: press length sets how far you turn. Turn share doubled and dead time halved (tuning log #25). The slopes were also steeper (calibration moved), so part of the fun may be the speed. Keep: a held key that pulls like a ski on its edge |
| 8 | 2026-12-03 | Rollers v12-h2.5 (build phase-1k.4), Base, candidate 2 (`popMax` 2.5, `terrainPumpImpulse` 1.5, `terrainPumpWindow` 0.25) | 3/5 (in-game Fun?) | "A bit more fun [than jumping], but I don't feel the momentum from a good release" | First ride with the technique from `technique.md`: 5 of 5 pumps, no takeoffs, 11.43 s, 12 → 15.7 m/s (scripted 11.18 s / 16.96). The earlier ride on default values (#30) took 18.9 s. Releases drifted late (0 → +150 ms from the best moment) but all stayed in the window. Mid score: works, but not exciting yet. Possibly no feedback on a good pump, and a straight line with no decisions. Ask why |
| 9 | 2026-12-03 | Rollers v12-h2.5, Base, candidate 2, ride 2: a pop on every top | 2/5 (in-game Fun?), "boring" | "Boring" | 4 small hops (~1 m, 7–11 m), safe landings, 15.0 s vs 11.4 s for the pump ride. Lower than the pump ride: on rollers the jump is the wrong move, so this may be the right ranking. Ask why |
| 10 | 2026-12-03 | Rollers v16-h1.5, Base, candidate 2, pump technique | Low ("not a great experience") | "The hills are lower and I can barely see them" | 4 of 5 pumps, then a missed crouch and a standing takeoff. Releases drift later with speed (up to +0.24 s). When the player can't see the terrain, the timing skill can't work, so it isn't fun. Readability comes before tuning here |
| 11 | 2026-12-03 | Rollers v16-h1.5, Base, candidate 2 + light A (low sun, less fill light, stronger AO and course lines) | Better (no rating) | "With these settings I can see the hills much better" | 5 of 5 crests absorbed, no takeoff, 19.5 m/s out (was 17.5). Keep: the terrain must be readable before timing can be a skill |
| 12 | 2026-12-03 | Slalom ladder (build after visual pass 2.3), Base, trial link: `swishStyle` clumps, clumpSize 0.27, clumpRate 60, clumpHeight 1.25, carveSpray 1.7, swishUnder 0.85, swishShadow 0.6 | Better (no rating) | "It felt much better now" (at 120 FPS) | Visual feedback, not physics: a carve at the limit now throws a visible faceted cloud to hip height that grows with the streak. In 2.2 the game ran at 30 FPS for the user, so part of the gain may be the frame rate. Keep: a carve reward you can see at a glance |
| 13 | 2026-12-04 | Slalom ladder v20-r20 (build phase-1l), Base, `steerCarveCap` 1.05 + `steerRamp` 0.15 | OK ("felt fine", no rating) | "Felt fine"; "the turn starts the moment I press"; can't tell if it feels like a ski or a rail. On a deliberate over-long hold: "it felt a bit weird that it didn't break into a skid" | One held press per gate, 5/5 clean, 9.07 s, 20 → 18.98 (tuning log #49). Keep: hold = arc with an instant start. Missing: an over-long hold must break (G1b) |
| 14 | 2026-12-06 | Berms (build phase-1s on 1r: load cue on, `gripLoadGain` 0; segments not named) | Better (no rating) | "The Berms maps feel much better now" | First ride after 1s added the load cue (squat, camera dip, press sound, deeper groove) and the fast-entry cells. At gain 0 the physics of the 12 old cells is unchanged (same hashes), so the gain is the feedback, plus the new fast-entry cells. Keep: a berm must show and sound like being pressed into the snow (tuning log #66–#67) |
| 15 | 2026-12-06 | Berms fast entry (fe26-30 seen in run logs), `gripLoadGain` 0.25 and 0 | Fun (no rating) | "The fast-entry maps are cool" | Descent from 12 m/s into one 90° berm at 26 m/s. Keep: speed built on a descent, then spent on a wall |
| 16 | 2026-12-07 | Berms fast entry (fe cells), build 1s | Boring part ("limiting and a bummer") | The course bounds and the finish line cut into the curve; wants a much wider course, a finish much farther on, and a finish line that need not be parallel to the start | 1s had to put the exit gate at 60° and the finish at 70° of a 90° turn, because gates and finish lines only run straight across the slope. Keep: a turn must be allowed to finish (room after the exit, gates and finish across the path's direction) |
| 17 | 2026-12-07 | Wall lab `cn20` canyon and `sb26` switchback (1w preview) | Fun ("feels fun") | "I checked the new Wall lab maps and it feels fun" | Riding the walls of a canyon and a tall switchback with `surfaceSteer` is fun. It gives an idea: huge mountain walls as the course edge instead of orange nets (map-building rule 30, World look W8). Problem seen: in `cn20` the skier sank into the snow at the pipe's bottom (bug 3, map-building rule 29) |
| 18 | 2026-12-13 | Slalom ladder, phase-2f, trial links C (`steerRamp` 0.5, `steerCarveCap` 1.2, `skidGrip` 20) and D (0.5 / 1.25 / 17), tuning log #101 | Fun ("C and D feel great") | Rode A–D after the GS-video comparison (#100) | A soft turn entry that builds force, then a short scrape at the edge's limit near the end of the turn (slip ~10–14°), feels better than today's instant, flat, always-clean turn. Keep the build-up and the ridable scrape zone; still open: C vs D, and the spray to match |

## Patterns so far
- (none confirmed yet; need repeats)

## Candidate principles (to confirm with more entries)
- **Time between decisions:** dead time between gates kills the fun. Measure gate spacing in **seconds** at the expected speed, not in metres; ~1.6 s felt good, 2.3 s felt empty.
- **Speed is the reward:** the fun zone is fast; the default tuning and maps should live there, not at 14 m/s.
- **A little hard:** a good run should need effort; cells far from the limit felt flat.
- **Every character needs a felt upside:** a character that's only harder isn't fun (entries 2–3).
- **Recoverable mistakes:** a mistake may cost speed, but the player must have a way to work it back (entry 2).

## Design wish (user, 2026-12-02)
Maps should **mix** sections that demand big round arcs with sections of quick, light turns. Which mix creates the most excitement is an open question, to be answered by adding test cases and logging the fun here. First step: phase 1i (Tempo ladder: speed vs. rhythm; Arc track: round turns), with an in-game "Fun? 1–5" rating per segment that lands in the run log.


## Design wish (user, 2026-12-03): steering feel
A held key should **pull toward the press direction** like a ski on its edge: the longer the hold, the more the skier turns, and a hold that's too long turns them fully around. The user prefers the "natural ski radius" model over "a full press always turns at the grip limit". Open: whether an over-long hold at speed should end in a skid or stay a clean (capped) carve.


## Design wish (user, 2026-12-06): glued to the wall
A berm where the player stays on the wall **without pressing**: speed holds them against the side, and it feels like riding a straight road that is just tilted (the felt force points into the snow, not sideways). Physically this is the balanced bank of a bobsled or velodrome: bank angle = atan(v² / (g·R)). Today it can't happen: the skis only rotate with a key (a no-key rider goes straight up and over the wall), and the fast-entry walls (≤ 45°) are far below the balanced angle (~71° at 26 m/s, R 24 m). Needs both a passive bank steer in the physics and a wall that gets steeper with height (tuning log #69).

## Design wish (user, 2026-12-07): a canyon
A map like a canyon, where you swing from the right wall to the left wall and back, to tie the wall physics to something real. The steep Berms are edge tests (a high mountain wall used in a turn). Real courses will mostly have gentle banks, so nothing should spoil the ride on ordinary snow for the sake of these turns. Planned as Wall lab `cn20` in phase 1w (tuning log #79).

## 18. Canyon `cn20` at σ 1 "feels good, as I expect" (user, 2026-12-08, phase-1x.1 preview)
- No keys, `surfaceSteer` 1, `gripLoadGain` 0.25: the rider swings from wall to wall (tilt ±39°, ±32°, ±27°), the load breathes between 0.77 and 1.36 g, no air, no skid, for 10 s. The user: it feels good, the way they expect.
- The same ride with the defaults (σ 0, grip 0) on the published page: straight up the wall, airborne for 0.72 s over the top, then straight on. It's the same build; only the saved tuning differed (preview and published keep separate "My current tuning").
- Keep: σ 1 on walls. This is a strong vote for σ 1 in the σ decision.

## 19. The new defaults feel right everywhere (user, 2026-12-08, phase-1y published)
- After 1y made `surfaceSteer` 1 and `gripLoadGain` 0.25 the Built-in defaults, the user rode the published build and said everything feels fine. Suggested rides were Slalom, Tempo, Arc a17-r25, and Berms f22-15 / fe26-30. No complaint about the pull toward the fall line on gentle slopes, nor about Arc's tight 17 m/s arcs, where bot L3 lost 4 of 36 cells.
- Keep: σ 1 and grip 0.25 as the shipped feel. The σ decision is closed.

## 20. Clean carve (A) is more fun than an edge that lets go (B) (user, 2026-12-11, bug-8 build, trial links)
- Course: Maps V2 Slalom v 17, t 1.6, m 0.6, n 8 (past the carve limit). A = Built-in defaults (`steerCarveCap` 1.05, `skidGrip` 20); B = `steerCarveCap` 1.3, `skidGrip` 14.
- The user: A "feels more fun because the riding is smoother and you feel fewer brakes", while understanding B is closer to real skiing.
- Numbers (tuning log #94): with B the scripted carver keeps more gates past the limit (7/8 vs 1/8) but pays in speed (min 10.5 vs 17 m/s); B over-steers into long skids, so every error brakes hard. Real skiing loses the edge only briefly and re-catches it with a small speed cost.
- Keep: smooth, flowing carving with few brakes. A realism change at the limit must not make ordinary mistakes feel like braking.

## 21. The fast-tempo slaloms are fun (user, 2026-12-11, bug-8 build, A physics via trial link)
- Courses: "Track 1: tempo" from the difficulty steps: v 17, t 0.8, m 1.25 (offset ±2.8 m); v 20, t 0.8, m 1.0 (±3.1 m); v 20, t 0.7, m 0.9 (±2.9 m). Before that, the user rode Very hard (v 17, t 0.9, m 1.25) 10/10 by starting every turn 0.2–0.37 s before the gate (tuning log #98).
- The user: liked the whole tempo track "very much"; it feels like the slalom poles in ski races that racers hit as they pass.
- Numbers: short `t` with m ≥ 0.9 keeps the line close to the fall line (small offsets), so it is a fast rhythm of quick, full-grip turns at full speed, with no braking.
- Keep: a fast, rhythmic slalom close to the fall line. Idea from the user: single poles instead of two-pole gates for this kind of course (design talk, 2026-12-11).

## 22. The hard tempo track on poles is fun, not just hard (user, 2026-12-11, phase-2e, A physics via trial link)
- Course: v 20, t 0.8, m 1.0, n 10, single poles (map `fee61448`). Tuning log #99.
- The user: made it "but it's really not easy"; asked whether it was fun or only hard: **fun**.
- Numbers: 10/10, 11.19 s (faster than the scripted carver's 11.31 via 3 edge-change pumps), 2 pole hits, clearance 0.11–1.57 m, every turn at the grip limit (no slack, timing is the whole skill).
- Keep: a fast even rhythm at the grip limit with single poles is a fun "hard". Pole hits as a sign of a tight line felt fine (no speed loss).

## 23. Uneven rhythm and figures are fun too; the player must not feel patterns (user, 2026-12-11, phase-2e)
- Courses: v 20, t 0.8, m 1.0, jt 0.3, seed 1 (tempo jitter that keeps m, poles); the stages-built figure course (4 × t 1.0 / 3 × t 0.6 flush / 2 × t 1.5 m 0.9 delay / 4 × t 0.8 / 3 × t 0.6 / 2 × t 1.4 m 0.9, v 17).
- The user: both "pretty fun"; "we'll need combinations of everything so the racer doesn't feel patterns".
- Keep: variety inside one run (even tempo, jitter, figures, later bends) mixed so no block repeats in a way the player can learn.

## 24. Lone terrain features on a straight course are not fun (user, 2026-12-13, phase-2i, Custom maps › Terrain, defaults)
- **Courses:** the eight links of the Terrain generator sweeps (`generated-maps.md`):
  - a big pump roll 2.5 m / 60 m, and roll A's size 1.5 m / 45 m;
  - two big rolls back to back;
  - an absorb roll with a gate at 16 m / 9 m, and at 20 m / 7.5 m;
  - a sharp breakover (r 30) and a rolling one (r 80);
  - a low, dead roll.
- **The user:** "I didn't enjoy any map. I don't understand the point of any of the hills, what I'm supposed to do, or what I gain from it. Not exciting at all."
- **What the numbers say:** every course was one or two features on a straight, empty slope.
  - The best move earns 0.3–0.5 s per roll, and nothing on screen says it happened.
  - The wrong move costs almost nothing (a breakover hop costs 0.02–0.09 s), except the gate after the absorb roll.
  - There's no decision to make between the features, so there's dead time (fun #1).
  - This repeats fun #8–#10: pump on rollers was a 3/5, with "I don't feel the momentum from a good release", a straight line with no decisions, and hills that can't be seen.
- **Keep, as a rule:**
  - A terrain feature isn't a game by itself. It needs a clear goal the player can see, and feedback the player can feel when it's done right.
  - The bots' measured "winner" is not fun. A 0.3 s gain nobody notices doesn't count as a reward.

## 25. Fast gates on banked turns right after a drop are very fun; climbs and slow rolls are not (user, 2026-12-14, phase-2j, Full 3, defaults)
- **Run:** Full 3 `0c9235a4`, Base, Packed, My current tuning equal to the defaults. 79.18 s, 21/21 gates, no crash, 6 perfect landings.
- **The user:** the part right after the descent, with gates on the banked turns, is "very fun". Also: "I don't see any need for climbs", and the Wall lab walls (fun #17) were never used in a real map: "enter them fast and go from the right wall to the left wall while taking gates, that could be a lot of fun".
- **What the numbers say about the fun part** (Berms, 47.5–62.7 s):
  - it starts at 22.3 m/s, straight out of the kicker's steep landing, and never drops under 19.1 m/s (69–80 km/h);
  - a gate every 2.6 s (GS tempo), five gates;
  - the banks push hard: the snow tilts up to 23° across the path, and the load reaches 1.3–2.4 g;
  - five small air hops off the berm lips, all perfect (impact 0.2–2.7);
  - a clean carve with room to spare (used margin 0.78, no skid).
- **What the numbers say about the boring part** (Rolls and Climb, 19.5–38.6 s):
  - speed falls from 19.4 to 9.3 m/s;
  - the gates are 10.6 s and 20.5 s apart;
  - one pump window of three used.
  The run's dead time was 48 s of 79 s.
- **Keep:** speed ≥ 70 km/h, a GS-tempo gate rhythm, and terrain the rider feels in the body (banks, load, small airs) together. That is the target feeling for real maps (`map-building.md` lessons 49–50).

## 26. Uneven pole offsets and the quick old turn feel better (user, 2026-12-14, phase-2k build, slalom-style generated course)
- **Run:** the slalom-style course (poles, v 20, t 0.8, seed 5) with `ja` 0 / 0.25 / 0.5, and `steerRamp` 0.15 / 0.3 / 0.5 (`generated-maps.md`, play-with sets). No run logs.
- **The user:** prefers ja 0.25 or 0.5 (each pole at its own distance from the line, as in real races) over ja 0. Prefers the old turn (`steerRamp` 0.15, pre-2j) over the 2j build-up (0.5).
- **Asked next:** should each race type (slalom, giant slalom) ride differently, the way real racers use shorter or longer skis?
- **Keep:** offset variation (ja ≥ 0.25) on technical courses. The quick turn build-up suits fast slalom tempo; whether 2j's slow build-up still belongs on long GS arcs is open.
- **Decided (user, 2026-12-14, after the GS A/B in `generated-maps.md`):** the hypothesis holds. Each race type gets its own ski.
  - **Slalom (poles) ski:** quick turn, `steerRamp` 0.15, `steerCarveCap` 1.25, `skidGrip` 17. Only the ramp differs from 2j; this is the setup ridden on the slalom-style course.
  - **Giant slalom (gates) ski:** the longer arc of the 2j defaults, `steerRamp` 0.5, `steerCarveCap` 1.25, `skidGrip` 17.
  - **Rule:** the ski follows the course's race type, never the player's choice, and a shop ski stays cosmetic.
  - **Course rule, not ski (same date):** offset variation `ja` is a property of the course (where each pole sits), so it stays out of the ski presets. Slalom courses use ja 0.25–0.5. Giant slalom courses use up to ja 0.35 at m 1.2, because ja 0.5 drops pairs below m 0.7 unless m is raised.
  - **Course look (user, same date):** `ja` is a difficulty knob per feature, set by the level's difficulty. Poles must not sit on one straight line: the course should follow a winding slope (`bend`, phase 2f). Winding trial links are in `generated-maps.md`.

## 27. A full GS course on the long ski is very fun, but too easy (user, 2026-12-14, phase-2l1, map 2 v1 `58ba7f6f`, Built-in defaults)

- **What:** 36 gates at 22 m/s on a winding open slope (bend 20°), one gate every 1.3–1.6 s, the long ski (2j defaults: steerRamp 0.5).
- **Said:** "the feel is very fun, but I'd rate it easy".
- **Data:** 36/36 with no skid; every turn used 94–100% of the grip limit but never broke into a skid; min speed 18.4 m/s in the bend's tightest stretch.
- **Keep:** the long ski's arcs on a GS tempo work as a race type. **Change:** GS difficulty has to come from the course (tighter offsets, faster tempo), since the ski is fixed per race type.
