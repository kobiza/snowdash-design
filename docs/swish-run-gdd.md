# Swish Run: Game Design Document

**Status:** draft. A new game that replaces Snow Dash, the previous game (an endless roguelike, documented in `snow_dash_game_design_document_gdd.md`).
**Related documents:**
- `design-principles.md`: the principles we make decisions by.
- `fun-questionnaire.md`: the kinds-of-fun questionnaire. Its answers feed Part A.
- `old-game-extraction.md`: knowledge and code from the previous game.

**Legend:** ✅ decided · 💡 proposed (waiting for approval or a playtest) · ❓ open question.
All numbers are **starting values for tuning**, and all of them are parameters in the panel.

---

## Part A: Goals (what the player feels)

### 1. Vision
✅ **Swish Run** is a skill-based skiing game: short, hard levels with times and medals. Players try again and again until they find the perfect line. Movement is based on real ski physics: gravity provides the speed, and the player manages it through turns, timing and line choice.

**Inspirations:** Grand Mountain Adventure 2 (ski feel), SpiderHeck parkour challenges and Trackmania (hard levels, medals, restart), Spelunky (guaranteed path).

### 2. Experience goals
💡 (waiting for the questionnaire answers)
- **Core feeling:** "In the zone". Flow, rhythm and control at high speed.
- **Best moment:** gold after 15 attempts, by hundredths of a second.
- **Emotional loop:** "one more try" → a small improvement → "I knew I could" → sharing.
- **Accepted negative feelings:** frustration from your own mistakes.
- **Forbidden negative feelings:** unfairness, confusion about why you failed, boredom from repetition.

### 3. Kinds of fun
✅
- **Primary: Challenge.** Meaningful decisions and skill that grows over time.
- **Secondary: Sensation.** The feel of movement, the sound and the trail.
- **Secondary: asynchronous Fellowship.** Ghosts, leaderboards and friend challenges.
- **Light: Expression** (line choice) and **Discovery** (hidden shortcuts).
- **Out of scope:** Narrative and Fantasy. Maybe Submission later, as a separate Free Ride mode.

### 4. Audience
💡 Primary: players who love mastering something hard and getting better at it (Trackmania, SpiderHeck, Celeste), including mobile players looking for "one more try". Secondary: casual players who want to ski nicely. They need a bronze that's easy to get.

✅ **Tone (2026-12-02): teens, flowing and fun, not childish.** The fun comes from motion, flow and style (the swish, the trail, the camera, character attitude), not from cute faces. Stylized low-poly with confident colour; characters with snow-culture style. Readability always beats style: gates, edges, the line and carve feedback stay perfectly clear. Visual style: `style-guide.md` (references: Lonely Mountains: Downhill, Grand Mountain Adventure).

---

## Part B: Game structure

### 5. Core loop
✅ Pick a level → ski it (20–60 seconds) → get a time and a medal → restart or next level.

### 6. Levels and medals
- ✅ Hand-designed levels, not procedural.
- ✅ Level length: 20–60 seconds.
- ✅ Bronze, silver and gold medals by time. ✅ A fourth medal, **Platinum** (decided 2026-12-07, `rider-look/rewards.md`): the secret "dev" time, near the best possible run, hidden until the player has gold. Never called "Legend" (clashes with the legendary rarity).
- ✅ Each level teaches one new element, followed by levels that combine elements.
- 💡 Bronze is easy in the first levels. The first intended wall is gold.
- 💡 Levels with splits in the route: a safe, slow path vs. a risky shortcut.

### 7. Failure and restart
- ✅ **No HP.** Time is the only currency.
- ✅ **Restart** is always available (button, `R`, `Y` on gamepad). Under 0.5 seconds back to the start line.
- ✅ **Crash:** a fall (1–1.5 seconds), getting up in place with low speed facing downhill, and 0.5 seconds of protection.
- ✅ **Leaving the course** (cliff, gap, boundaries): back to the point before the obstacle.

### 8. Gates
- ✅ Every gate in a level is passable (checked automatically by bots).
- ✅ **Missing a gate = time penalty** (💡 +3 seconds), with a clear message.
- ✅ Design rule: the penalty is always larger than the time saved by skipping. The bots check this.
- ✅ A split at every gate (green/red against the personal best).

---

## Part C: Movement and physics

### 9. Controls
✅ **Two sides**, landscape only.

| Action | Mobile | Keyboard | Gamepad |
|---|---|---|---|
| Rotate left/right | Thumb on the left/right half of the screen | `A`/`D` or `←`/`→` | `LB`/`RB` |
| Crouch (tuck) | Both thumbs together | Both keys together, or `S`/`↓` | Both buttons |
| Extend (pop or terrain pump, see §12) | Release from the crouch | Release | Release |
| Restart | On-screen button | `R` | `Y` |
| Pause | On-screen button | `Esc`/`P` | `Start` |

- ✅ While held, the **ski direction (heading) rotates** at a steady rate, including full spins.
- ✅ On release, the skis keep their direction. There's no automatic return downhill.
- ✅ The turn rate ramps up gradually (💡 80–120 ms to full). Lesson from the previous game: hard on/off felt bad.
- ✅ Reversing direction is faster than starting a turn (💡 ×2, like the previous game's counter-steer).
- ✅ **Press duration matters:** a short tap is a small correction (the turn rate is still ramping), and holding is a full turn.
- ✅ **Chords:** input is never delayed to detect "both pressed". The ramp makes a slightly early thumb negligible.
- ✅ **Crouch charges:** extension strength grows with crouch hold time (💡 full at 0.4 s). Crouch ends the moment either side is released: the extension fires at once, and the side still held keeps turning. What the extension does depends on the terrain under the skier (§12): not every crouch ends in a jump.
- ✅ **Landing absorb** needs crouch held for a minimum time before touchdown (💡 0.15 s).
- ✅ Binary input on every platform. On gamepad we use the bumpers, not the analog triggers, so there's no input advantage.

### 10. Movement model
✅ **Heading is separate from velocity.** The player controls the ski direction. Velocity "chases" the heading through a grip model.

**Gravity**
- ✅ Acceleration from the slope and the angle between the skis and the fall line:
  `a = g·sin(slope)·cos(heading − fallLine) − friction − drag·v²`
- ✅ Point downhill = accelerate. Across = slow down. Uphill = stop. **No forward button and no brake.**

**Carve and skid**
- ✅ Each speed has a **minimum turn radius** that grows with speed.
- ✅ A turn within the limit = **carve**: the skis slice, with almost no speed loss.
- ✅ A turn sharper than the limit = **skid**: sideways slide, with speed loss based on how hard you slide.
- ✅ The simulation computes **carve quality** (0 = full skid, 1 = clean carve). It drives feedback, sound and tests.

**Pump**
- ✅ Switching sides at the right moment gives a small push forward.
- ✅ Spam protection:
  - The push is given only on a **side switch**, not on a repeated press to the same side.
  - A **minimum arc** is required before the switch (💡 20°).
  - The push grows the closer the skis are to the fall line at the moment of the switch.
- ✅ Automated test: button spam is never faster than a well-timed slalom.

**Tuck**
- ✅ Significantly reduces drag, and strongly limits the turn rate.

**Surfaces**
- 💡 Packed snow (normal), ice (low grip), powder (high drag).

### 11. Terrain
- ✅ A **heightfield** `h(x, z)` from day one. A flat slope is just a special case.
- ✅ The normal is computed from the gradient. The fall line and the acceleration at each point come from the normal.
- ✅ Ramps, rollers, crests and gaps are shapes in the terrain, not special objects.

### 12. Air and landing
- ✅ **Takeoff:** when the terrain drops faster than the skier's trajectory. It happens naturally off ramps and rollers.
- ✅ **In the air:** ballistic motion (velocity + gravity). 💡 Limited control over ski direction.
- ✅ **Pop:** releasing the crouch adds vertical velocity. Timing at the ramp's lip sets the height.
- 💡 **Pre-jump:** jumping before a roller to stay low and fast.
- ✅ **Landing:** the velocity component along the terrain is kept. The perpendicular component is "the impact".
  - Landing on a downslope keeps speed. Landing on flat ground loses it.
  - **Crouching before landing** raises the crash threshold.

**Crouch and extend: working the terrain**
- ✅ **Goal:** crouch is a tool for working the terrain, not only a jump button. Players who time crouch and extension to the shape of the ground stay lower and faster. Playtests showed that at speed every roller launched the skier, and there was no skill that could keep them on the ground.
- ✅ **Not every crouch ends in a jump.** The effect of releasing the crouch (extending) depends on where the skier is:
  | Where you extend | Effect |
  |---|---|
  | At a lip, or on rising ground up to the top of a crest | **Pop**: extra vertical speed. Never after the top (phase 1l) |
  | On a backside: the ground falls away (from the top of a crest onward, or just after landing on a downslope) | **Terrain pump**: a push along the surface, so the skier gains speed and stays on the ground |
  | On flat or uniform slope | Little or nothing. Spam gives no gain |
- 💡 **Absorb over a crest:** holding crouch while passing over a crest raises the takeoff threshold, so the skier stays on the ground instead of being launched.
- 💡 **Land and pump:** land crouched (absorb), then extend at the exact moment the slope drops away to turn the landing into speed.
- 💡 Pump strength grows with crouch charge and with how well the extension matches the backside (timing window), similar to the turn pump.
- 📝 **Every extend gets a cue (phase 1l):** a sound and a short text near the skier (PUMP! / pump · early / pump · late / POP), plus a short speed surge after a pump. Playtest #35: a +1.5 m/s pump with no cue can't be felt.
- ✅ Automated test: crouch spam is never faster than rolling the same terrain with good timing, and extending on a backside is faster than not crouching at all.

### 13. Crash rules
✅ The principle: players always understand why they crashed. The cause is shown briefly on screen.

| Cause | Result |
|---|---|
| Direct hit on a tree or rock | Crash (based on the velocity component toward the obstacle) |
| Graze (side hit) | Stumble: speed loss and feedback, no fall |
| Hard landing | Crash above a threshold. Crouching raises the threshold |
| Angled landing | Crash if the skis point far from the direction of travel (💡 over 45°) |
| Extreme skid | **No** crash. The skid already costs speed |
| Leaving the course | Back to the point before the obstacle |

- ✅ Collision: 2D circles on the x/z plane (as in the previous game), plus a height check.
- ✅ The ragdoll is **cosmetic only**. The simulation decides on the crash and the recovery time deterministically.

---

## Part D: Camera and presentation

### 14. Camera
✅ A **chase cam** behind and above the skier, **landscape only**.

| Parameter | Starting value |
|---|---|
| FOV | ✅ **Fixed vertical**, 💡 about 55°, inside a fixed 16:9 game frame (see "Screens and display" below). Hor+ only in the dev `Fill screen` mode |
| Base height / distance | 💡 Similar to the previous game (15 / 17 m), tuned from there |
| Pull-back with speed | ✅ Height and distance grow with speed |
| Aim point | ✅ Speed × 💡 1.5–2 seconds ahead, along the direction of travel |
| Follow | ✅ The **smoothed direction of travel**, not the ski direction. The skier rotates within the frame |
| On terrain | ✅ Follows the terrain smoothly, and rises before a crest to see over it |
| In the air | ✅ Steadies and shows the landing area |
| Effects | ✅ FOV widening with speed, punch, shake (as in the previous game) |

- ✅ **2.5–3 seconds of readable view** at any speed.
- ✅ Distant fog (💡 150 m and beyond), aesthetic only. The whole level exists up front, so there's no pop-in.
- ✅ On mobile in portrait: a "rotate your device" screen (iOS Safari doesn't support orientation lock).

#### Screens and display (built in phases 1n and 1n.1, 2026-12)
Goal: the same game on every screen. The sim never reads the viewport; these rules make the picture match too.
- ✅ **Fixed 16:9 game frame.** All gameplay renders in the largest 16:9 rectangle that fits, centred, with calm dark bars (left/right on wide screens and phones, top/bottom on 16:10 laptops). So the view of the course is identical everywhere: a wider screen never sees side gates earlier. Bars carry no gameplay info. Safe areas on phones. Dev option `Tune › Display › Screen fit` = `Fill screen (dev)` restores Hor+ for comparison only.
- ✅ **Landscape gate on every device.** A non-landscape window pauses the run and shows the rotate / widen message. Returning from it adds no sim tick.
- ✅ **Render budget 8.3 MP** (`renderBudget`): the pixel ratio drops on very large frames, so frame rate doesn't fall with screen size.
- ✅ **Only the in-game HUD scales** (`hudScale`, lesson from 1n, fixed in 1n.1). HUD text over the gameplay scales with the frame: desktop `clamp(frameHeight/1080, 1, 2.5)` (never smaller than before), touch `clamp(frameHeight/1080, 0.55, 1)`. Buttons, menus, panels, Tune, dev stats and Watch controls stay at fixed CSS size: their size is for the hand and eye, and the browser's own density scaling already keeps it right. Scaling everything (1n) made laptop UI too small.
- ✅ Every export carries `context.display`; `swish.display.info/layout` report the frame.
- **Frame rate on phones (finding, 2026-12-04).** A phone showing 60 FPS while the desktop shows 120 is the screen, not the game: a plain iPhone has a 60 Hz screen, Safari caps pages near 60 FPS by default even on ProMotion models, and Low Power Mode drops it to 30. The sim runs at a fixed 120 Hz step, so rides are the same. Check with the `?dev` FPS line.

### 15. Readability
- ✅ Tall gates, in colors that appear nowhere else.
- 💡 Important objects grow slightly with distance.
- ✅ Terrain shading (baked vertex shading). Without it, rollers are invisible.
- 💡 Markings on the snow before a crest or ice.
- ✅ HUD at the top of the screen. The skier sits in the bottom third, above the thumbs.

### 16. Feedback
| State | Trail | Sound | Spray |
|---|---|---|---|
| Straight run | Clean and thin | Quiet, wind | None |
| Carve | Thin and crisp | Clean slicing | **The swish:** a bright white fan off the outside ski, sized by turn load (lateral accel vs. the grip limit × speed), peaking at the apex; a small flick at the edge change; grows over a streak of clean turns |
| Skid | Wide and blurry | Scraping | Low, dull cloud dragged sideways, no sparkle or arc: "you lost grip", never the hero effect |
| Hard stop | Wide | Scraping | Big but short cloud (a deliberate move) |
| Landing | | Thud by impact | Snow burst |
| Crash | | | Ragdoll + snow |

- ✅ **The swish rewards the carve (2026-12-03).** The biggest, most beautiful snow effect comes from a clean, loaded carve near the limit, never from skidding or braking. The earlier rule (carve = light spray, skid = cloud) rewarded bad skiing visually. Built in visual pass 2.1.
- ✅ **Web Audio from day one.** The carve sound changes continuously with turn angle and speed. There's a mixer (carve, wind, landing, music).
- ✅ Wind that grows with speed. A widening FOV.

---

## Part E: Level design

### 17. Element catalog
| Category | Elements | Skill tested |
|---|---|---|
| Line and speed | Wide-offset gates, hairpin, blind gate, changing rhythm | Line choice, deliberate slowing |
| Surface | Ice, powder, moguls | Grip management |
| Terrain | Side slope, rollers, crests, bowls | Reading terrain, pumping |
| Air | Pop on a ramp, pre-jump, gap, gate in the air, landing | Timing |
| Obstacles | Tree corridor, rocks, 💡 timed moving obstacles | Precision |
| Route | Splits: safe vs. shortcut | Risk vs. reward |

### 18. Design rules
- ✅ One new element per level, and only then combinations.
- ✅ Pacing: tension and release. No three hard sections in a row.
- ✅ Every level passes a bot check: passability, difficulty, and that skipping gates doesn't pay off.
- ✅ Blind obstacles are allowed only on purpose, and are learned through repeated attempts.

---

## Part F: Competition

### 19. Ghosts and leaderboards
- ✅ Stage 1: a personal-best ghost. Stage 2: challenge links for friends. Stage 3: a global leaderboard per level.
- ✅ **A ghost is stored as state samples** (position and heading, 💡 20–30 times per second), not as a list of inputs. That way it works on any device.
- ✅ No real-time multiplayer at this stage.

### 19a. Game direction beyond the core time trial
💡 **Proposal (2026-12-03, not answered by the user yet).** The user asked which way to grow: (1) many 3-star challenges you retry until you succeed, (2) multiplayer competitions with friends, maybe real-time tournaments by rank at a set hour with valuable prizes, or (3) something else. The proposal:
- 💡 **Option 1 is the core:** short hard maps with medals. Everything built so far (instant restart, determinism, ghosts, splits, medals) serves it, and the fun found so far (`fun-log.md`: "a bit hard", near the limit) is this kind.
- 💡 **Take the competitive side of option 2, asynchronously:**
  1. Friend ghosts through a challenge link ("beat my time"): the cheapest and strongest social link.
  2. A **daily or weekly map**: the same map for everyone, with a leaderboard and a 24-hour or one-week window. Tournament excitement without everyone online at once. (`rider-look/rewards.md` §8 sketches a daily map built from bot-checked map pieces, and 6-player async challenges.)
  3. **Ranks by percentile** on those maps, not by absolute place.
  4. **Cosmetic prizes only** (skins, trails, the swish effect). Prizes of real value bring legal risk (gambling / lottery rules) and invite cheaters.
- 💡 **No real-time for now.** A live tournament needs many players online at the same hour (with 20 players it looks empty), network sync, servers and anti-cheat, and in a time trial riders never touch, so racing live ghosts gives almost the same feeling. Reconsider a fixed-hour "live window" only with a large community; even then it can stay async inside.
- 💡 **"Something else": no change of direction.** Keep Free Ride (§3) as a possible relaxed mode later.
- 💡 **Timing gate:** build meta systems (leaderboards, daily map, ranks) only after one course is fun every time (design principle 3). Until then the direction only steers map design: short 20–60 s maps made for repeating and ranking.
- ❓ What the platform supports server-side (leaderboards, stored ghosts, validation, streaming positions) sets when any of this can start. See §20 and §31.

### 20. Data
💡 A `LevelRecord` table on the platform:
`userId`, `levelId`, `timeMs`, `splits`, `physicsVersion`, `configHash`, a compressed ghost for records.

- ✅ Every time is stored with its `physicsVersion` and a hash of the physics config.
- ✅ In competitive mode the config is locked.
- ⚠️ The previous game had no backend functions, which means the client writes times without validation. ❓ Does the platform support backend functions for validation in the future?

---

## Part G: Architecture

### 21. Simulation and rendering
- ✅ Physics state is pure data, with no three.js objects.
- ✅ **Fixed timestep** (💡 120 Hz) with an accumulator. Rendering runs on `requestAnimationFrame` and interpolates between ticks.
- ✅ Rendering only reads from the simulation, never writes to it.
- ✅ The simulation can run **headless** (for bots, tests and validation).
- ✅ **The world is fixed and the skier moves through it.** (In the previous game the skier stood still and the world scrolled. That doesn't fit the new direction.)
- ✅ Determinism: the same inputs give the same result in the same environment. ⚠️ `Math.sin/cos/exp/pow` aren't guaranteed identical across browsers. 💡 Our own functions inside the simulation, if we want cross-device determinism.

### 22. Events
✅ The simulation emits events: `edgeChange`, `pump`, `carveStart`, `skidStart`, `takeoff`, `landed` (with impact), `crash` (with cause), `gatePassed`, `gateMissed`, `finish`.
The trail, spray, sound, camera and ragdoll listen to them.

### 23. Graphics skeleton
- ✅ **A View per entity type** (`SkierView`, `TreeView`, `GateView`, `TerrainView`) with a fixed interface. Start with simple shapes and swap them later.
- ✅ A central **theme** (palette, lighting, fog, materials).
- ✅ One **asset registry**.
- ✅ **InstancedMesh** for all obstacles, with instance color for variants.
- ✅ In the first version: a skier whose heading is clearly visible (skis + a leaning body), basic terrain shading, a trail, prominent gates, trees and rocks as simple shapes.
- ✅ Not now: postfx, advanced shadows, complex particles, models, ragdoll.
- 💡 Low-poly with flat shading could also be the final style.

### 24. Config and tuning panel
- ✅ Each parameter is defined once: `default`, `min`, `max`, `step`, `unit`, `group`, `desc`.
- ✅ From that, these are generated automatically: a grouped debug panel, presets (save, load, export to JSON), a diff against defaults, reset.
- ✅ Split: **physics** (affects results, locked in competition) vs. **cosmetic** (free to change).

**Config layers (proposal):** every key belongs to one layer: Rules (locked), Environment (map default, panel override), Map (geometry), Character (multipliers), or Display. See `config-layers.md`.

### 25. Debug visuals
✅ A layer you can toggle on and off:
heading arrow vs. velocity arrow, fall-line arrow, the minimum turn radius arc, a slip / carve quality meter, the predicted trajectory in the air with the landing point, the terrain normal, and the pump timing window.
Along with a numeric HUD: speed, acceleration, angle to the fall line.

### 26. Testing
1. ✅ **Determinism:** the same inputs twice → the same state hash.
2. ✅ **Physics rules:** straight downhill accelerates up to a maximum. Uphill stops. Turn radius grows with speed. Landing on a downslope keeps more speed than on flat ground. Spam doesn't beat the pump.
3. ✅ **"Golden" replays:** recorded runs that are re-run after every change. A report of differences in time and gates.
4. ✅ **Level bots:** follow a racing line, with reaction time and input noise by skill level (beginner, intermediate, expert). They check passability, difficulty, gate skipping, and suggest medal times.

---

## Part H: Platform and technology

### 27. Stack
✅ (From the previous game) three.js in imperative code, React 18 for the HUD and menus only (as an overlay), TypeScript, Vite, leva for the panel.

### 28. Applicable lessons from the previous game
See `old-game-extraction.md` for the full code.
- ✅ A shared pause module (`pauseGame` / `registerPause`). Keep drawing while paused, because of the editor.
- ✅ Input: ignore key repeat, `endUpdate`, clear on blur and visibilitychange, pointer capture, `touch-action: none`, block contextmenu, multi-touch by `pointerId`.
- ✅ Performance: pixel ratio up to 1.5 on mobile and 2 on desktop, shadow map 1024/2048, antialiasing off with bloom, no allocations in the loop, direct DOM writes for the HUD.
- ✅ Audio unlocks only after a player gesture.
- ✅ Quirks: dev code gated by `import.meta.env.DEV`, data tables shared across branches, assets only from the platform's CDN, `npm run check` at the end of each batch of changes.
- 💡 Procedural geometry to reuse: skis with an upturned tip, trees from cones, warped rocks.

---

## Part I: Scope and roadmap

### 29. What's out
✅ The skill system, Pro-Evolutions, Prize Wheel, Lucky Socks, Secret Portal, XP and levels, HP, endless procedural course generation.
(They serve randomness and builds, and clash with Challenge in a time trial. A roguelike could be considered as a separate mode in the future.)
- ✅ **Exceptions (2026-12-07, `rider-look/rewards.md`):** a **cosmetic rider level** (from trophies; it never touches the race) and the **daily map** are allowed. Neither adds randomness or builds to the ride itself.

### 30. Development phases
1. **Phase 1: Movement Sandbox.** A new project. A skier, a heightfield with a slope and some terrain, a few gates and trees, controls, camera, trail, basic sound, tuning panel, debug visuals, determinism and physics-rule tests.
   **Exit criterion:** skiing with no goal is fun for at least a minute, including for someone who doesn't know the game (questionnaire, section 8.1).
2. **Phase 2: First level.** Timer, splits, medals, restart, crash rules, personal ghost, a level design tool.
3. **Phase 3: Campaign.** 10–15 levels from the element catalog, bots for level checks. (💡 pulled forward: a bot test runner for tuning and test maps, see `bot-test-runner.md`.)
4. **Phase 4: Competition.** Leaderboards, challenge links, other players' ghosts. 💡 (2026-12-03) Plus a daily or weekly map with percentile ranks and cosmetic prizes, all async (§19a). Needs cross-machine determinism first (`queue.md`, "Later").
5. **Phase 5: Graphics and polish.** Models, ragdoll, postfx, music.

---

## 31. Open questions
- ❓ The questionnaire (`fun-questionnaire.md`): approve or correct the proposed answers.
- ❓ Air control: how much? Only ski direction, or spins and tricks too?
- ❓ Steering rate vs. speed: above ~9 m/s a full press rotates the skis (2.2 rad/s) faster than a clean carve can follow (≈ 20/v rad/s), so most ordinary turns at 12–15 m/s briefly pass the carve limit (29–40% of turning time in phase 1d.1). Keep it (modulating press length is the skill), or cap the steering rate to a multiple of the carve rate at the current speed (e.g. ×1.3, so a long hold still skids on purpose)? Test both as a parameter on the Slalom ladder. 💡 Evidence (2026-12-02, phase 1e.1, v14-r28): a player's every turn ran at the limit (usedMargin 0.98–1.00) on a cell with ×2.86 margin, skiing corners and straight traverses instead of arcs. See tuning log #8.
- ❓ Pump strength at speed: in phase 1d a scripted perfect slalom went from 16 to 26 m/s (above the slope's terminal speed), and timed rollers exited at 23.7 vs. 17.0 m/s standing. Should turn and terrain pumps fade as speed approaches terminal speed, so good technique is rewarded without running away?
- ❓ Crouch and extend (§12): how is "lip / crest" vs. "backside" detected from the terrain (curvature ahead, slope change along the velocity)? How wide is the timing window, and how strong is the terrain pump compared to the turn pump?
- ❓ Skis only, or a snowboard later as well? 💡 Characters (`config-layers.md`) may cover this: a snowboard-like character via side asymmetry, edge switch time and cheaper skids.
- ❓ Level design tool: an in-game editor, a data file, or an external tool?
- ❓ Backend functions on the platform, for validating times.
- ❓ **Game direction (§19a):** confirm or change the 2026-12-03 proposal: challenges as the core, async competition on top, no real-time for now. Then: daily or weekly map (or both)? Ranks by percentile? Prizes cosmetic only? Hand-made map of the week vs. a daily map built from bot-checked pieces vs. player maps?
- ❓ **Platform capabilities for competition:** leaderboards per map, storing ghosts on the server, server-side validation (replaying inputs), streaming positions at 10–20 Hz. Known from the previous game: platform sign-in and data tables with access rules worked (a leaderboard and a challenge invite were built); no backend functions were used (`old-game-extraction.md`). Ask the platform AI.
- ❓ **External playtest:** when to run the first one, and with what build. The 2026-12-03 plan (three small surveys in order: core feel, then maps, then gear; pass tests in `fun-questionnaire.md` §8) needs a playtest build first (controls screen, guided A/B runs, rating after each run, "copy results", dev tools hidden) and one game-like 30–45 s map. The user said on 2026-12-08 it is not critical now.
- ❓ Physics starting values: tune in Phase 1.
