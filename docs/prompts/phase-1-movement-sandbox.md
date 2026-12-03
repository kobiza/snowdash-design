# Swish Run — Phase 1: Movement Sandbox

## What we're building
Swish Run is a skill-based skiing game for mobile and desktop web. The final game has short, hard, hand-designed levels (20–60 s) with times, bronze/silver/gold medals, instant restart and ghosts. Players retry until they find the perfect line. Inspirations: Grand Mountain Adventure 2 (ski feel), Trackmania and SpiderHeck parkour challenges (hard levels, medals, restart).

**This first build is only the movement sandbox.** No menus, levels, timer, medals or progression. One screen: a skier on a mountain slope, where we tune how skiing feels. Everything later is built on top of this, so the architecture must be right from day one.

**How to read this prompt:** it describes what the game must do and feel like. The architecture rules are required. For everything else (audio, rendering techniques, tooling), choose the implementation you think works best; any technique mentioned is only a suggestion. All numbers are starting values and must be tunable config parameters.

## Design principles (follow these in every decision)
1. Feel first. If skiing with no goal isn't fun for a minute, nothing else matters.
2. Depth comes from physics, not buttons. Simple controls, high skill ceiling.
3. Sharp input, physics that makes you think ahead. Input reacts on the same frame; the challenge comes from inertia, drift and turn radius.
4. Skill is visible: in the trail, the sound and the numbers.
5. No randomness that affects the outcome. Same inputs → same result.
6. Every number is a parameter. No magic constants in gameplay code.
7. Same experience on mobile and desktop.

## Architecture (non-negotiable)
- **Simulation is pure data.** Physics state (position, velocity, heading, airborne, carve quality, etc.) contains no three.js objects. The simulation never imports rendering code.
- **Fixed timestep:** physics at 120 Hz with an accumulator. Rendering runs on requestAnimationFrame and interpolates between the last two physics states. Clamp large frame gaps.
- **Rendering only reads** simulation state; it never writes to it.
- **Headless:** the simulation must be able to run without rendering (for tests and future bots).
- **Deterministic:** same initial state + same input sequence → identical final state. Input is sampled per physics tick. Avoid wall-clock time and Math.random in the simulation (use a seeded RNG if needed).
- **The world is fixed and the skier moves through it.** The camera follows. (Not a scrolling world.)
- **Events:** the simulation emits events (edgeChange, pump, carveStart, skidStart, takeoff, landed{impact}, crash{cause}, gatePassed). Visual effects, audio and camera subscribe to them.
- **Terrain as one source of truth:** a heightfield h(x, z). Physics samples height and normal from it; rendering builds a mesh from the same data.
- Suggested modules: `sim/` (state, step, terrain sampling, config), `input/`, `render/` (views, theme, camera rig, effects), `audio/`, `debug/` (panel, overlays, tests).

## Controls
Two sides only, landscape-first.
- **Mobile:** touching the left half of the screen rotates left, right half rotates right. Both thumbs at once = crouch.
- **Keyboard:** A/D or ←/→ to rotate. Both together, or S/↓, = crouch. R = restart.
- Input layer outputs abstract intent per tick: `turn` (−1, 0, 1) and `crouch` (bool). Physics knows nothing about devices.
- While a side is held, the **ski heading rotates** at a steady rate (full spins are possible). On release, the skis keep their heading; there is no automatic return downhill.
- Turn rate ramps up over ~100 ms (not hard on/off). Reversing direction ramps faster (×2).
- **Press duration matters.** A short tap gives a small heading correction because the turn rate is still ramping; holding gives a full turn.
- **Chords:** never delay input to detect "both pressed". The ramp already makes a slightly early thumb negligible.
- **Crouch charges:** pop strength grows with crouch hold time, full at ~0.4 s. Crouch ends the moment either side is released: the pop fires immediately, and the side still held keeps turning.
- **Landing absorb** needs crouch held at least ~0.15 s before touchdown.
- Browser hygiene: `touch-action: none`, no text selection, block the context menu, track touches by pointerId, ignore key auto-repeat, clear all input on blur / visibilitychange.

## Movement model
Real ski physics, simplified:
- **Heading is separate from velocity.** The player controls heading; velocity follows heading through a grip model.
- **Gravity along the fall line:** acceleration ≈ g·sin(slope)·cos(angle between heading and fall line), minus snow friction, minus air drag (∝ v²). Pointing downhill accelerates, across slows, uphill stops. **No forward button, no brake.**
- **Carve vs. skid:** each speed has a minimum turn radius that grows with speed. Turning within the limit = clean carve, almost no speed loss. Turning sharper = the skis slide sideways (skid) and lose speed proportional to the slip. Compute `carveQuality` 0–1.
- **Pump:** switching from one side to the other gives a small forward push. Anti-spam: only on a side switch (not repeated presses to the same side), only after a minimum arc (~20°) on the previous turn, and the push is larger the closer the heading is to the fall line at the switch.
- **Crouch (tuck):** lowers drag significantly and strongly limits turn rate.
- **Air:** when the terrain drops away faster than the skier's trajectory, the skier leaves the ground (no scripted jumps). Ballistic flight. Releasing crouch gives a pop (extra vertical speed); timing at a ramp lip matters.
- **Landing:** keep the velocity component along the surface; the perpendicular component is the impact. Crouching before landing raises the crash threshold.
- **Crashes (simple for now):** direct hit on a tree or hard landing → short fall, then get up facing downhill with low speed. A graze only costs speed. Skidding never causes a crash. Collision = 2D circles on the ground plane + height check.

## Camera
- Chase camera behind and above the skier, perspective.
- **Fixed vertical FOV** (~55°), so wider screens see more to the sides, not less ahead.
- Follows the **smoothed direction of travel**, not the ski heading, so the skier can rotate within the frame without the camera spinning.
- Height and distance grow with speed; aim point is ahead by speed × ~1.5–2 s. Follows terrain height smoothly. FOV widens slightly with speed.
- Goal: 2.5–3 s of readable view ahead at any speed.
- If a phone is in portrait, show a "rotate your device" overlay.

## Sandbox scene
One test mountain, ~800 m long, built from the heightfield, with sections in this order:
1. A steady, medium slope with a few slalom gates (two flags each).
2. A side-sloping section (fall line not straight down the course).
3. A series of rollers.
4. A ramp with a landing slope, and a flat landing next to it for comparison.
5. A sparse tree corridor.
Wide open snow on the sides so players can free-ski. Pressing R restarts at the top instantly (<0.5 s).

## Graphics: cel-shaded, simple, replaceable
The visual direction is **cel-shaded** (toon), but **gameplay is the focus now**. Build a clean base that can be pushed further later:
- **One central theme file**: palette, lighting, shading steps, outline style, fog, sky. Changing the look should mean editing this file.
- **Look:** flat color bands instead of smooth shading (2–3 steps), with outlines on the skier, trees, rocks and gates. Snow is white with a cool blue shadow tone. Pick the toon and outline techniques you think work best; outlines should be toggleable.
- **Terrain:** shaded with enough contrast that rollers and crests are readable at speed.
- **View per entity:** SkierView, TreeView, RockView, GateView, TerrainView, each with a fixed interface (create / update from state / dispose). Simple primitives now, real models later without touching physics.
- **Skier:** simple but must clearly show heading: two long skis, a body that leans into turns and lowers when crouching.
- **Trees and rocks:** simple procedural shapes (e.g. stacked cones, warped spheres), drawn efficiently (e.g. instancing) since there will be many.
- **Trail:** a ski track that is thin when carving and wide/blurry when skidding. Light snow spray on skids.
- **Not now:** post-processing, complex particles, ragdoll, imported models.
- Performance: cap pixel ratio (1.5 touch / 2 desktop), no allocations in the frame loop, update HUD numbers directly in the DOM, not via React state.

## Audio (minimal)
Sound is skill feedback, so it must react continuously and with no noticeable latency:
- Skiing straight: quiet, a clean glide.
- Carving: a crisp slicing sound that grows with speed and turn.
- Skidding: a clear scraping sound, louder the more you slide.
- Wind that rises with speed; a thud on landing scaled by impact.
Choose how to produce it (synthesized, samples, or a mix). Lesson from our previous game: pooled HTML audio elements were too laggy and couldn't change smoothly, so use something that can. Keep a simple mixer with per-channel volume. Unlock audio on the first input.

## Config and tuning panel
- **Every gameplay and camera number lives in one config schema.** Each entry: `default`, `min`, `max`, `step`, `unit`, `group`, `description`, and `kind: "physics" | "cosmetic"`.
- Generate a **debug panel** from the schema (leva worked well in our previous game), grouped: Steering, Gravity & Drag, Grip/Carve, Pump, Crouch & Air, Landing & Crash, Camera, Visuals, Audio.
- Panel features: change values live, reset a value or group, **presets** (save/load to localStorage, export/import JSON), and show which values differ from defaults.
- The simulation reads config only through this schema, so tests use exactly the same values as the game.

## Debug overlays
Toggleable from the panel and with a key (e.g. `` ` ``):
- Arrows: ski heading vs. velocity, and the fall line at the skier.
- Arc of the current minimum turn radius.
- Carve quality / slip meter; a marker that flashes when a pump is earned.
- Predicted flight path and landing point while airborne.
- Terrain normal under the skier.
- Numeric HUD: speed (m/s and km/h), acceleration, angle to fall line, carve quality, airborne time, last landing impact, FPS.

## Built-in checks
A dev-only "Run checks" button in the panel that runs headless and shows pass/fail:
1. Determinism: the same recorded input sequence run twice gives the same final state hash.
2. Straight downhill accelerates and levels off at a terminal speed.
3. Turning uphill slows to a stop.
4. Minimum turn radius grows with speed.
5. Landing on a downslope keeps more speed than landing on flat ground.
6. Rapid tapping on one side never beats a well-timed alternating slalom.

## Platform notes
- Use one shared pause system for the editor, tab hiding and the player; keep drawing while paused.
- Gate dev tools (panel, overlays, checks) to dev builds, with an opt-in flag in production.
- Run the project's lint/typecheck/build check at the end.

## Out of scope for this phase
Menus, levels, timer, medals, splits, gate penalties, leaderboards, ghosts, accounts, music, ragdoll, snowboard.

## Done when
I can ski the sandbox on desktop and on a phone in landscape, feel the difference between carving and skidding, gain speed with a well-timed pump, jump off the ramp, tune everything from the panel, save presets, and all checks pass.
