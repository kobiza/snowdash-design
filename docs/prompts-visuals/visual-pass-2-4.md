# Swish Run — Visual Pass 2.4: Make the Terrain Relief Readable

## Context
Rollers, crests and backsides can't be seen from the chase camera. This is now the main thing blocking the crouch and extend skill. The player has to crouch before a crest and extend on the backside, so they need to see where each crest is 1–2 s ahead.

What we measured on the published build (phase-1k.4, Rollers map, Base):
- **Default light (late afternoon):** one second into Rollers v16-h1.5 (rollers 1.5 m high, every 22.5 m, on an 8° slope), the course in front of the skier is one even white field. The next three rollers are invisible. Only the far runout shows any shape.
- On that cell, the player missed the crouch for roller 5. They were launched standing at 18.8 m/s and lost speed on the landing. Their releases drifted later and later (up to +0.24 s), and they said: "the hills are lower and I can barely see them".
- **We tried four Display settings with the same physics:**
  - The best was a lower sun with less fill light: `sunElevationShift` −15, `snowBounce` 0.15, `skyLight` 0.4, `aoStrength` 1.5, `courseLines` 1. The crest and trough bands of the next 2–3 rollers became visible.
  - The player then caught **5 of 5 crests**, with no takeoff, and exited at 19.5 m/s instead of 17.5. They said: "with these settings I can see the hills much better".
  - **But this look is wrong for the game.** The whole course turns grey, and the facet pattern shows as a checker/tile pattern.
  - A sun lowered by 25° put the whole course in blue shade, with only faint bands.
  - Light from behind gave one bright band on the next up face, and grey snow near the skier.

Conclusion: **light alone can't make 1.5 m rollers readable without making the snow dull.** The terrain needs its own shape cues, and they must work in all three lighting presets (morning, midday, late afternoon).

This pass follows Visual Pass 2.3 (visual lab, `swish.visual.*`, `#visual=` trial links, `?shot` on the published build). If 2.3 isn't built yet, build this on top of 2.2 and add the lab hooks below when 2.3 lands.

Rules:
- **Rendering only.** No change to the simulation, physics, terrain geometry, gates, hit detection, bots or checks. Determinism and replay stay identical, with the same hashes. Compare in Node against the build before this pass.
- Every new visual parameter is `kind: cosmetic` in **Tune › Display › Visuals**, with range, unit and description. List them in the UI glossary with their `api` key.
- Keep the style (summarized here, because you can't read our docs): faceted low-poly with flat shading, no texture maps. Light does the work: a warm sun, cool blue-violet shadows (never grey), and soft AO. Readable at speed: **readability beats beauty**. The faceted terrain and the light together must make rollers, side slopes and ramps readable **in a still frame**. Snow is warm white in the sun and blue-violet in the shade. Avoid grey, monochrome or "everything pale blue-white" snow, large blotchy noise, and hard lines across the course.

## Goal
From the default chase camera at 12–20 m/s, a player can see in a single frame where the next **two to three crests** are, and which faces rise and which fall away. This must hold in all three lighting presets, while the snow still looks bright and clean (no grey course, no tile pattern).

## What to change
Choose the technique; these are suggestions. Combine two or three cues rather than relying on one.

1. **Relief shading from the terrain shape, independent of the sun.** Darken or cool the snow slightly where the ground curves upward (troughs and the bottom of up faces), and brighten it slightly where it curves over a crest. Base it on the surface curvature, or on the slope change along the fall line, from the heightfield. Keep it subtle: a value shift of a few percent that reads as form, not as paint.
2. **A soft crest rim.** A thin, soft, brighter band along each crest line, fading out over 1–2 m. It should read like snow catching the light on a ridge, not like a painted line.
3. **Groomer lines that follow the surface.** The course lines (the corduroy of the groomed piste) should follow the terrain, so they visibly bend and compress over a crest and spread out into a trough. Today they stay readable as lines, but they don't show the shape.
4. **Fix the checker/tile pattern** in the faceted snow. It appears whenever the light is low or the fill light is reduced. Shading must vary smoothly across neighbouring facets on a smooth surface.
5. **Per-preset strength.** Each lighting preset can have its own multiplier for the relief cues (late afternoon probably needs the least, midday the most).

Suggested new parameters (choose names and the exact set): relief strength, crest rim strength and width, trough shade strength, course lines following the relief (0–1), and per-preset multipliers.

## Lab and screenshots
- Add every new key to `swish.visual.keys()` and to the `#visual=` trial link (from 2.3), so an agent can tune them in the browser without a build.
- `?shot` must support Rollers: `?shot&map=rollers&seg=<n>&light=<0|1|2|3>&at=<seconds>&q=<quality>`, with the ride following the scripted roller technique (crouch before each crest, extend on the backside). If `ride=` needs a new value for this, add `ride=scripted`.
- Report screenshots (or the exact links) for:
  - Rollers v16-h1.5 (segment 5) at 1.0 s
  - v12-h2.5 (segment 3) at 1.0 s
  - v20-h0.75 (segment 7) at 1.0 s
  - each in all three presets, with the relief cues on and off
  - Slalom ladder v17-r14 at the same time, to confirm that a flat slope doesn't get fake bumps

## Checks
- Sim checks and all hashes identical to the build before this pass, in Node (determinism, replay, fingerprints, bot baseline).
- FPS on high at least as before this pass on the same machine (report fx count and FPS for Rollers v16-h1.5 and Slalom ladder v17-r14).
- A flat, uniform slope shows no relief cue (curvature 0, so the cue is 0).
- The relief cues don't change the colours of the gates, nets or the skier.

## Report
- What you built, and every new parameter with its default.
- The screenshot links above.
- FPS and fx before and after.
- Which preset needed which multiplier, and why.

## Out of scope
Physics, terrain shape, map layout, the camera position, the swish effects (2.1–2.3), the skier model (visual pass 3), and any cue that depends on game state (for example a "pump now" marker). The extend-result cue is in build phase 1l.

## Done when
On Rollers v16-h1.5 in the default late-afternoon light, a still frame 1 s into the ride shows where the next 2–3 crests are. The snow is still warm white and violet, with no tile pattern. The same holds in morning and midday. All sim hashes are unchanged.
