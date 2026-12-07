# Swish Run — Visual Pass 2.3: Visual Lab, Swish Variants, FPS

## Context
This follows **Visual Pass 2.2** ("Make the swish readable"), which you built earlier. I recorded a run on it (Slalom ladder v17-r14, Base, late afternoon, high, build phase-1k.4, run log 19:02Z).

What works now, **keep it**:
- The carve swish is visible: a white cloud beside the skier, with a soft violet shadow on the snow under it.
- The skid cloud is low and dull.
- The skid band is soft, with no zigzags.
- The dev HUD has the swish values on their own lines, and TIME is visible again.

What's still wrong:
1. **The fan reads as a scatter of round discs (polka dots).** They lie low beside and behind the skier. There's no connected sheet rising into the air, and the top doesn't reach knee-to-hip height.
2. **The shadow is too strong.** It's a large dark violet patch, almost as dark as the skier's own shadow, wider than the spray, and sometimes it looks like a separate flat object next to it. It draws more attention than the snow above it.
3. **FPS reads 30 on high for the whole run**, at 336–620 fx. The 2.1 build ran at 120 FPS with 700–840 fx on the same laptop.
4. **The streak resets during a run of clean turns.** It was 2 at 4.1 s and 0 at 5.5 s, while carve was 96% and load was 1.00, then it climbed back to 4 by 12.5 s. The run log shows carve dipping to 0.82–0.86 at the end of turns, just under the 0.85 clean-turn rule.
5. **In a skid, HUD load still shows 1.00.**

**The main change in this pass is how we work.** Tuning visuals through recordings and reports takes too long. From now on, an agent tunes the cosmetic values directly in the browser on the published build, through the `window.swish` console API you built in phase 1k.4. You build the tools, the structural options and the fixes below. **Don't fine-tune values yourself beyond what's asked here**; we'll do that with the lab.

Rules:
- **Rendering and dev tools only.** No changes to the simulation, physics, gates, hit detection, bots or checks.
- Don't change the 2.1 trigger logic, except the streak's clean-turn rule in section 3c, which is cosmetic.
- Determinism and replay must stay identical, with identical hashes. Compare in Node against the build before this pass.
- Every new or changed visual parameter is `kind: cosmetic` in Tune › Visuals, with range, unit and description.
- Every new console function follows the 1k.4 rules:
  - It's async, and only exists behind `?dev`.
  - It writes nothing unless called with `{apply: true}`.
  - It's listed in `swish.help()` and in the UI glossary, with an `api` field.
- Don't touch the skier model (visual pass 3).

## 1. Visual lab: `swish.visual.*` (dev only)
The goal is that an agent can change a cosmetic value, render the exact same moment in all three lighting presets, compare the frames and measure FPS, in seconds and without reloading the page. Nothing here may change My current tuning or any saved state, unless `{apply: true}` is passed.

**a. `swish.visual.keys()`**
Returns every cosmetic key with:
- `key`, `label`, `group`
- `default`, `current`, `min`, `max`, `unit`, `description`
- for per-preset multipliers, which preset each one belongs to

**b. `swish.visual.shot(opts)`**
Renders one frame on the game canvas, holds it on screen until the next call, and returns `{image, context, fx, values}`:
- `image` is a PNG data URL.
- `values` holds the full set of cosmetic values that were used.

Options:
- `map`, `segment`, `character`
- `light`: `"morning"`, `"midday"` or `"late-afternoon"`
- `quality`: `"high"` or `"low"`
- `ride`: `"carve"`, `"light-carve"`, `"skid"`, or `{runLog}`, where `{runLog}` replays a pasted run log's inputs.
- `at`: seconds into the ride.
- `overrides`: cosmetic values for this shot only.
- `width`, `height`: default 1280 × 800.
- `hud`: true or false, default false.

Requirements:
- **The effects have to look exactly as they would in live play at that moment.** Simulate the visual effects for the frames before `at` at a fixed 60 Hz frame step. This includes particles, puffs, trails, the streak, the flick and the shadow decal, so the swish, the trail and the streak all exist in the frame.
- **Particle randomness is seeded from the ride and the tick.** The same call must give the same image, aside from tiny GPU differences.
- **Fix `?shot` on the published build.** Today the published build opens in the "Ready: steer to go" state and ignores the `?shot` link. `?shot` and `swish.visual.shot` must both work on the published build.

**c. `swish.visual.sheet(shots, {cols, labels})`**
Renders several shots and returns one contact-sheet image, with a label above each frame. Each shot takes the same options as `shot`.

The typical call is one moment × three presets × two or three values. This saves the agent many screenshots.

**d. `swish.visual.perf(opts)`**
Plays a ride in real time with real rendering, for a given number of seconds (default 6), and returns:
- FPS: mean, minimum, and the 5th percentile
- frame time: mean and p95, in ms
- fx: mean and peak
- draw calls, triangles, renderer pixel ratio
- `document.visibilityState`, and whether the tab was throttled

It takes the same options as `shot`, plus `seconds`. It doesn't change live tuning.

**e. `swish.visual.apply(values, {apply: true})`**
Writes the given cosmetic values into My current tuning, which is the same as pasting them in Tune › Data › Paste › Apply. Without `{apply: true}` it only validates the values and returns them.

**f. Trial link**
`?dev#visual=<url-encoded JSON of cosmetic values>` applies those values for that page session only, without saving them. This lets me ride a candidate look in my own browser.

## 2. Swish structure: three variants behind one key
Add a cosmetic choice key `swishStyle`, labelled "Swish style", in Tune › Visuals. All three styles use the same trigger values (turn load, speed factor, carve gate, flick, streak), the same shadow and sparkle keys, and the same per-preset multipliers. Only the shape and the way the spray is built differ. Expose each style's own size, density and height keys.

- **`dots`**: the current 2.2 look, unchanged, kept as the reference.
- **`sheet`**: a connected spray sheet, the "rooster tail".
  - A thin, curved, semi-transparent sheet (a ribbon or strip mesh, or dense instanced soft quads that overlap into one shape) leaves the outside ski edge.
  - It rises in an arc outward and back, to about 0.5–0.9 m at full load.
  - It breaks up at its outer and top edges into small particles and a few puffs.
  - Its top is lit, brighter than the sunlit snow, and its underside is cool blue-violet.
  - It must read as one shape at a glance, not as dots.
- **`clumps`**: fewer, larger soft clumps of powder in faceted low-poly form, close to *Lonely Mountains: Downhill*.
  - Each clump has a lit top and a cool underside.
  - Each clump trails tiny particles at its edges.
  - The clumps are thrown up and outward in a clear arc, and they expand and fade over about 0.4–0.6 s.

For `sheet` and `clumps`, the light-turn spray must be clearly smaller and lower than the spray at the limit, and a 5-turn streak must be visibly bigger than the first turn. Set the default `swishStyle` to the variant you think reads best. I'll compare all three with the lab.

## 3. Fixes
**a. FPS regression (high priority).**
- Find out why 2.2 runs at 30 FPS on high when 2.1 ran at 120. Check the shadow decal, the overdraw from the sheet and the puffs, extra draw calls, shader cost, and anything that halves the frame rate under vsync.
- Fix it: 60+ FPS on high at the peak (a 5-turn streak at the limit, and a full skid), and the new `sheet` and `clumps` styles must meet that too.
- In the report, say what the cause was, and give `swish.visual.perf` numbers for the 2.2 build and this build on the same ride.

**b. Shadow.**
- Lower the default swish shadow strength to about half the current value.
- Keep it only under the dense part of the spray, with very soft edges, and make it fade together with the particles.
- It must never be darker than about 60% of the skier's own shadow, and never wider than the spray.
- Don't raise it to compensate for anything else. The cool underside of the spray carries most of the contrast.

**c. Streak clean-turn rule.**
- Today a turn counts as clean only if carve stays ≥ 0.85 while load > 0.3. The normal carve dip at the end of a good turn (0.82–0.86) resets the streak.
- Change the rule: a turn is clean if carve stays ≥ `swishStreakCarveMin` (default 0.75) while load ≥ `swishStreakLoadMin` (default 0.5), with no skid start.
- Both are new cosmetic keys.
- When the streak resets, the dev HUD shows the reason for 1.5 s, for example `reset: carve 0.72`, `reset: skid`, `reset: timeout`.

**d. HUD load in a skid.**
- Show the effective swish load, which is load × carve gate, next to the raw load.
- For example: `load 1.00 → 0.00 · peak 1.00`.

**e. Morning tint.**
2.2 asked for the morning sunlit snow to move from rosy toward warm white, and your report didn't mention it. Confirm that it's done, or do it.

## Done when
- `swish.visual.keys`, `shot`, `sheet`, `perf` and `apply`, and the `#visual=` trial link, all work on the published build behind `?dev`. They're listed in `swish.help()` and the glossary, and none of them changes live tuning or storage without `{apply: true}`.
- The same `shot` call gives the same image twice, and the swish in a shot matches what live play shows at that moment.
- `?shot` works on the published build.
- `swishStyle` switches between `dots`, `sheet` and `clumps` live, and in shots through `overrides`.
- 60+ FPS on high at the peak in every style.
- The shadow is soft, lighter and never wider than the spray.
- The streak survives a run of clean turns with normal end-of-turn carve dips, and resets on a skid.
- All checks pass, and determinism and replay hashes are identical to the build before this pass (Node).
- Report back:
  - the full `swish.help()` section for `swish.visual`, and one example call of each function with the top of its result
  - the FPS cause, and the before and after `perf` numbers
  - the new keys and defaults
  - your default `swishStyle` and why
  - one `swish.visual.sheet` image: the three styles × the three presets, at a carve at the limit with a 5-turn streak on the Slalom ladder
