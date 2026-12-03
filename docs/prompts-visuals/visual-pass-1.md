# Swish Run — Visual Pass 1

## Context
The movement now feels good, but the visuals hurt the experience. This is **not** the final art. The goal is a decent first look that stops the graphics from undermining the feel of the game. Keep the low-poly stylized direction (the mountains and trees already work). What is missing is the sense of **snow, depth and speed**.

What we see in the current build:
1. **The snow is flat pure white.** There is no shading or texture, so the eye can't read the slope, the ground or the motion. At 54 km/h it looks like standing still.
2. **The ski trails are two thick, opaque light-blue bars** running to the bottom of the screen. They look like stilts and pull the eye away from the skier.
3. **The skier stands upright and stiff** at every speed and in every turn.
4. **The gates are inconsistent.** They are flat rectangles on a single pole, the near gate is huge and has an outline the others don't have.
5. **The course has no edges.** It isn't clear where the piste ends.
6. **Everything is the same pale blue-white.** Sky, mountains and snow blend together, so there is no depth hierarchy.

Rules: **rendering only.** Nothing in this phase changes the simulation, physics, gate positions, gate widths or hit detection. Determinism and replay must stay identical. Every new visual parameter goes into the config schema as `kind: cosmetic` in a new group **"Visuals"** (or the existing Camera group where it fits), with range, unit and description, so I can tune it in the panel.

## 1. Lighting and atmosphere (highest priority)
- **Directional sun light**, warm white/slightly yellow, at a low-ish angle from the side, so slopes facing the sun and slopes facing away read differently.
- **Cool shadows.** Shaded snow goes blue/lavender, not grey. This is the classic stylized-snow look and does most of the work.
- **Real shadows** from the sun for the skier, trees, gate poles and rocks (shadow maps with a tight frustum that follows the skier, to keep performance). Replace the big round blob under the skier with the real shadow, or keep only a small, soft contact shadow.
- **Hemisphere/ambient light**: sky blue from above, a little bounce from the snow below.
- **Distance fog** toward the horizon, tinted to the sky color near the horizon, so the far course and mountains fade into depth.
- **Sky:** a vertical gradient, deeper and more saturated blue at the top, light near the horizon. The far mountains should be clearly separated from the sky and from the near snow.

## 2. Snow surface
- Snow shading must follow the terrain normals, so rollers, side slopes and the ramp are readable from the shading alone.
- Add **subtle surface detail** that moves visibly past the camera: low-contrast noise/grain, and a light **sparkle** (small specular glints that flicker as the view moves). Subtle, but enough to see motion at speed. If a near-field grain/streak effect was added in phase 1d, merge it into this and keep one control set.
- No large-scale tiling patterns visible at a distance.

## 3. Ski trails and snow spray
- Trails become **two thin grooves**: narrow, semi-transparent, slightly darker/bluer than the snow (an indent, not paint). They fade out with distance/age.
- A **carve** leaves a clean thin line. A **skid** leaves a wider, scraped, more diffuse mark. This doubles as feedback on carve quality.
- **Snow spray** from the skis: a small spray on carves that grows with speed and edge angle, and a much bigger fan of snow on skids and hard stops. Particles are low-poly/simple, white with a cool shadow side, short-lived.
- A small puff of snow on landing, scaled by impact.

## 4. Skier pose
Using the existing low-poly character (no new model needed), drive the pose from the sim state. Pose only; it must not affect physics.
- **Base stance:** knees and hips bent, not upright, hands forward.
- **Tuck** when going straight at speed: lower, poles under the arms.
- **Lean and angulation in turns:** the body leans into the turn according to edge angle / lateral acceleration, skis on edge.
- **Crouch** visibly matches the crouch input and charge; **extend** pops the body up.
- **Skid:** skis turn across, the body is more upright and braced.
- **Air:** a compact pose, absorbing on landing.
- Blend smoothly between poses (no snapping). Expose the blend speeds and lean amount.

## 5. Gates
- Make all gates follow **one consistent style**: a **GS-style gate** with two poles and a fabric panel stretched between them (red or blue), placed at the map's existing gate positions. Gate positions and widths stay exactly as they are.
- **Consistent scale** with the skier. Use a real-world gate size (poles ~1.8 m, panel ~0.75 m tall) and make sure the near gates are not oversized.
- **Outline:** either all scene objects get the same outline treatment or none do. My preference is none for now, with the lighting doing the separation.
- Panels can sway slightly in the wind (cosmetic). A passed gate gives a short, subtle feedback (e.g. the panel flaps or flashes).

## 6. Course edges and near-field objects
- Mark the piste edges with **orange safety netting / fences** along both sides of the course, following the terrain.
- Bring some **trees closer to the course** in places, so objects pass near the skier and add a sense of speed.
- Scatter a few small details on and next to the piste (small snow mounds, rocks, marker poles). Visual only, no collision.

## 7. Camera
Keep what phase 1d set up for speed feel (closer and lower at speed, FOV growing with speed, light vibration). In this phase:
- Check the result against the new lighting and scale. The horizon and the readable view ahead (2.5–3 s, principle 11) must stay intact.
- Slight **camera roll into turns** (a few degrees, scaled by lean), toggleable.

## 8. Color and post-processing (light)
- A coherent palette: cool snow and shadows, warm sun, a saturated skier (keep the yellow/orange suit, it's a good focal point), saturated gate colors.
- Light **vignette** and a gentle color grade if cheap. Optional **speed lines / radial blur** at the screen edges only at high speed, off by default.
- Keep the HUD as is (it's a debug tool).

## Performance
Must hold 60 FPS on a mid-range laptop. Add a **graphics quality toggle** (low / high) that turns off shadows, sparkle, particles and post-processing on low. Show the FPS impact in the existing FPS readout.

## Out of scope
Final art, new character model, new terrain or map sections, menus/UI art, physics or gameplay changes of any kind.

## Done when
- In a still screenshot, I can read the slope shape (rollers, side slope, ramp) from the snow shading alone.
- Sky, far mountains, mid trees and near snow read as separate depth layers.
- The trails are thin grooves, and I can tell carve and skid trails apart.
- The skier visibly tucks, leans into turns, crouches and braces on skids.
- Snow sprays on turns and skids, more at higher speed.
- All gates look the same, at a believable scale, at their existing positions.
- The course edges are clear.
- At 70–80 km/h it feels clearly faster than before.
- 60 FPS on high quality on a mid-range laptop. All checks pass, including determinism and replay, with identical results to before this phase.
