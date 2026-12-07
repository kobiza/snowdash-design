# Swish Run — Phase 1q: A Clean Start and a Turn Lab

This prompt is self-contained. Build on phase 1p.1 (the overturn rule measured against the mountain's fall line: the map's downhill axis, sample field `mountainAngle`).

## Why
Two things make rides hard to ride, and hard to compare and test:

1. **The first press is also a turn.** Since phase 1h, a run starts on the first gameplay input, and that input is applied on tick 0. To start, the player presses ← or →, so every run starts with a turn the player didn't want. The run log always begins with a turn, which makes the player's ride hard to compare with a test ride that starts straight. In Watch mode, **Try it** ("Ready: steer to go") has the same problem: you can't copy a scenario that starts straight.
2. **The test maps mix the turn with the map.** Testing the steering on the Slalom ladder, we kept measuring the map instead of the skis:
   - The ladder's spawns face 30° across the fall line (`fallAngle` 30.4–30.6° on v14/v17/v20-r28), so a right hold and a left hold from the same spawn aren't mirror images.
   - Off the gate line the snow tilts back toward the course, and the fence stops the skier.
   - Gates decide where the skier "should" go.

   We need a clean place where the only thing that happens is the skier, the slope and the keys.

## 1. Run start: the first input only starts the run
This replaces phase 1h §3 for **run start**: spawn, `R` Restart, choosing a map or segment, `1`–`9` / previous / next, "Restart after apply", and Restart / **Try it** in Watch mode.

- **Desktop:** in the waiting state the HUD shows "Ready: press any key to go". Any gameplay key (←/→, A/D, ↓/S, ↑/W, `Space`, `Enter`) or a click on the game view starts the run.
- **Mobile / touch:** in the waiting state the on-screen controls (← ↓ →) are **hidden**, and a large **GO** button sits in the middle of the screen. A tap anywhere on the game view counts as GO, outside the top bar. The on-screen controls appear on the tick the run starts.
- **The starting input is not applied.** The run starts at tick 0 going straight (turn 0, crouch 0). The key, click or touch that started the run is ignored until it is released. A held → doesn't turn, and a finger left on the screen doesn't steer. Any other key or touch that arrives after the start counts at once, on its own tick, as today.
- **Resume mid-run after a menu stays as in phase 1h:** the first input resumes the run with that input applied, so a player can hold the turn they need. On touch the controls stay visible while waiting to resume.
- **Run log:** tick 0 has no input. Add an event `start {source: "key" | "click" | "touch", key}` at tick 0. Old run logs keep replaying exactly: replay uses the logged rows, not this rule.
- Headless runs (simulate, scenarios, scripted runs, bots, checks) are unchanged: they start at tick 0 with their own rows.

## 2. Turn lab maps
A new test map, **Turn lab** (`turn-lab`), with one segment per slope:

| Segment | Pitch |
|---|---|
| `p0` | 0° (flat) |
| `p8` | 8° |
| `p14` | 14° |
| `p20` | 20° |
| `p26` | 26° |

- **Each segment is a perfect plane:** one constant pitch, no bumps, rollers, berms, side tilt, gates, fences, trees or other objects. Make each plane large enough that a ride of 15 s at up to 25 m/s never reaches an edge, in any direction: at least **800 m wide and 1,200 m long**, with the spawn in the middle of the width, 200 m below the top edge. If the engine can't hold five planes of that size in one map, use five maps (`turn-lab-p0` … `turn-lab-p26`); say which you chose.
- **Spawn:** at the spawn point, facing **straight down the fall line** (heading 0, `fallAngle` 0), at 17 m/s by default.
- **Mountain fall line:** the plane's downhill direction. On a lab plane `fallAngle`, `mountainAngle` and `heading` are the same number. On `p0` there is no downhill; use the map's downhill axis (heading 0).
- **No finish line, no "hold the speed".** The skier speeds up or slows down as the slope says. A lab segment has no finish: `ended` is "in progress" or "stopped", and `time` is null. A scenario on a lab segment must give `until` (a validation error otherwise).
- **Look:** plain snow with a faint ground grid every 10 m (cosmetic, no effect on the sim), so speed, turn radius and drift can be read by eye in Watch mode. Keep the sky and lighting of the other maps. The map card shows the question it answers: "How do the skis answer the keys, with nothing else in the way?"
- Frozen and hashed like the other test maps. Listed in `swish.listMaps()`, exported by `swish.exportMap`, selectable in Maps with `1`–`5`.

## 3. Start state for headless rides
So any start can be set without a new map:
- `swish.simulate`: add `entryHeading` (degrees from the fall line, signed like `fallAngle`; default = the segment's spawn heading), next to the existing `entrySpeed`.
- Scenarios: `start` (today always `null`) may be `{"speed": <m/s>, "heading": <degrees from the fall line>}`. Either field may be left out, which keeps the segment's own value.
- Watch mode and Try it use the scenario's start.
- Unknown or out-of-range values are validation errors.

## 4. Acceptance (verify headless and report the numbers; don't add these to `swish.checks()`)
1. **Nothing else moved.** On fingerprint `6d935606`: `swish.simulate({map:'slalom-ladder', segment:'v20-r20', inputs:[[1,0,0],[60,1,0],[180,0,0]], ticks:400})` → `95fb3765`; with overlay `{steerCarveCap:1.05, steerRamp:0.15}` → `016b9856`. The existing `swish.checks()` pass with the same hashes. The bot baseline compares 78/78 the same.
2. **The planes are planes.** For each lab segment, sample the surface on a 9 × 9 grid over the 800 × 1,200 m area: the pitch and the downhill direction are the target everywhere (±0.05°). Report the min and max.
3. **Straight is straight.** On each pitch, `simulate` with no input after tick 0 and `entrySpeed` 17, for 10 s: |x| < 0.01 m and |heading| < 0.01° the whole ride. Report the speed at 0, 2, 5 and 10 s (on `p0` it should only fall, from snow friction and air drag).
4. **Left mirrors right.** On each pitch × `entrySpeed` 10 / 17 / 25 × a 1 s hold (`[[0,0,0],[30,1,0],[150,0,0]]` and the same with −1), with overlay `{steerCarveCap:1.05, steerRamp:0.15}`: the right and the left ride are exact mirrors (heading equal and opposite within 0.01°, x opposite within 0.01 m, speed equal within 0.001 m/s). Report per case: heading change at 1 s, the turn radius over the hold, and the speed at release.
5. **Start state works.** `entryHeading` 30 and 60 on `p20`: the ride starts at that heading and speed, and a scenario with `start: {"speed": 20, "heading": 30}` gives the same final hash as `simulate` with the same values.
6. **The start rule:**
   - With → held to start: tick 0 is logged with turn 0; with → still held 1 s later, the heading hasn't changed. Release and press → again: the turn starts on that press's tick.
   - On touch: a tap on GO with the finger left on the screen starts the run with no turn; the on-screen controls appear on the start tick.
   - Mid-run resume after a menu with → held still resumes with the turn applied (phase 1h behaviour).
   - A run started with any key, then ridden with a few presses, replays exactly, and gives the same final hash as a scenario with the same input rows.
7. **Watch mode:** Try it on a scenario shows "Ready: press any key to go" (GO on touch) and starts straight.

## 5. Small fix
In Watch mode the bottom controls hint ("A / D turn …") overlaps the timeline. Move it so the two don't overlap, at the default window size and at 1280×720.

## 6. Don't change
Physics, defaults, characters, bots, the other maps and their spawns, the scenario and Watch formats (except `start` and the lab rules above), the pause system. Build label: `phase-1q`.

## 7. Report
- What you did for each part, and whether the lab is one map or five.
- Acceptance 1–7 with every number asked for (tables for 2, 3 and 4).
- Map hash(es) of the turn lab, and simCode before and after (it should not change: no physics change).
- Anything you couldn't run in the browser, marked as not confirmed.
