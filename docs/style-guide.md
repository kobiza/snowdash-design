# Swish Run: Visual Style Guide

Status: draft, 2026-12-02; references updated 2026-12-07. Main reference for the world: **Lonely Mountains: Snow Riders** (the same studio's skiing game). It replaced *Lonely Mountains: Downhill* as the main reference, because it is a snow game: its snow, rocks, trees and atmosphere answer our questions directly. Downhill stays as the source of the original "light does the work" approach, and **Grand Mountain Adventure** is second. We take their *approach*, never their assets, characters or exact look. The world-look project (`world-look/README.md`) turns the Snow Riders comparison into packages W0–W10.

Tone: teens, flowing and fun, not childish (GDD §4). The fun comes from motion, light and flow, not from cute faces.

---

## 1. What we take from each reference

| Reference | What we take |
|---|---|
| Lonely Mountains: Snow Riders (main, from 2026-12-07) | The world: white snow in the sun with strong blue-violet shade, and real darks (cool-grey rocks, dark forest) that anchor the frame. Faceted rocks with **snow caps on their upward faces**, everywhere. Varied vegetation in clusters (snowy and green pines, dead trees, logs, bushes, grass tufts). Objects sunk into the snow with mounds or wells at their base. Natural course edges (forest, rock, drops) instead of nets. Irregular rocky ridges in depth layers. Atmosphere: falling snow, a light tilt-shift blur, vignette, valley haze. Its camera is high and looks down at ~45°; ours is a chase camera, and the choice is open (W1, §8). |
| Lonely Mountains: Downhill | Faceted low-poly forms with **no textures**, where **light does all the work**: a warm low sun, cool shadows, soft ambient occlusion and atmospheric depth. A small rider whose charm comes from motion, not detail. A premium look made of very few elements. |
| Grand Mountain Adventure | It's already close to our build: the ski-resort setting and clean, bright snow with soft shading. It shows the world can feel alive (tracks in the snow, small details) without clutter. |

## 2. Pillars

1. **Light does the work.** Flat colours per face, no texture maps. Every feeling of depth, form and time of day comes from lighting: sun, shadow, ambient occlusion and fog.
2. **Few elements, each one deliberate.** A small set of shapes (pines, rocks, nets, gates, skier) repeated with variation. No clutter.
3. **Readable at speed.** Strong silhouettes and clear value contrast between the course, its edges, the gates and the skier. Readability always beats beauty.
4. **Depth in layers.** Near, mid, far and sky read as separate layers through fog and value, not through detail.
5. **Motion is the character.** The skier and the snow effects carry the fun: lean, crouch, spray, trails.

## 3. Shapes

- **Faceted low-poly with flat shading** everywhere: terrain, trees, rocks, mountains and characters. No smooth spheres or ellipsoids.
- **Medium facet size.** The facets are visible on the terrain, but small enough that the slope still reads as a smooth surface. The facet scale stays the same across all objects in the scene.
- Chunky, simple forms with clear angles: pines as 2–4 stacked faceted cones, rocks as faceted boulders, mountains as big planes.

## 4. Light and colour

- **Sun:** warm (slightly yellow or peach), low to medium angle, from the side, so every slope has a lit side and a shaded side.
- **Shadows:** cool blue-violet on snow, never grey. Shadow edges are slightly soft.
- **Ambient occlusion:** soft darkening where objects meet the ground (trees, rocks, poles, the skier's boots). This is a big part of the reference look and replaces any blob shadow.
- **Fog / atmosphere:** distance fog tinted toward the sky near the horizon, plus a light haze in valleys. Far mountains lose contrast and shift toward the sky colour.
- **Palette:** natural but rich, not pastel and not neon.
  - Snow: warm white in the sun, blue-violet in the shade.
  - Trees: deep green with a darker shaded side.
  - Rocks: warm grey.
  - Sky: deeper at the top, light near the horizon.
- **Accents** are the only fully saturated colours: the skier, the gates (red/blue), the safety nets (orange). Nothing else should compete with them.
- **Time of day** is a per-map cosmetic setting (morning, midday, late afternoon). Each one is a full lighting preset: sun angle and colour, shadow tint, fog and sky.

## 5. Snow surface

- The faceted terrain and the light together must make rollers, side slopes and ramps readable in a still frame.
- Fine, low-contrast surface detail is enough to see motion at speed (very subtle grain or small sparkles). No large blotchy noise.
- Trails are part of the world: thin grooves when carving, wider, lighter scraped marks when skidding. They fade with distance and age.

## 6. Characters

- **Small and simple.** A low polygon count and flat colour blocks. No facial features beyond a small nose block: the face is bare skin, a beard, or covered (neck gaiter or bandana) under helmet and goggles. Detail goes into the **silhouette and the animation**, not into the model. The models come from the rider kit (`rider-look/character-studio/kit/`, `rider-look/character-system.md`).
- **Slightly stylized proportions:** slightly bigger hands (gloves), boots and helmet, so the pose reads at a distance. No chibi proportions.
- **Clear colour blocks:** jacket (the character's colour), pants (darker), helmet and goggles (accent). The main solid colour of a jacket or pants is never white, red or blue. High-contrast prints from the kit's print shader (zebra, flames, camo…) are allowed: they count as flat colour, not textures.
- **Personality through motion:** stance, lean, crouch, how the skier recovers from a skid, a short finish gesture. Several characters share one skeleton and pose system and differ by build, outfit pieces and colours (see the character plan in `config-layers.md`).
- They are part of the same lit world: the same flat shading, the same sun and shadow, contact AO at the boots, and no outlines.

## 7. Effects (the swish)

- Low-poly particles are fine in this style, but they must read as **snow**: white with a cool shaded side, lit by the sun. They shrink and fade out quickly. Many small particles, not a few big grey chunks.
- **The carve spray** comes off the outside ski, grows with speed and edge angle, and peaks at the apex of the turn. It's a clean, tight fan on a carve and a bigger, messier cloud on a skid.
- A soft, semi-transparent puff layer under the particles sells the powder.
- Landing puffs scale with the impact.

## 8. Camera and framing

- **Framing: high, about 40° down** (world-look W1, user, 2026-12-13). Values: `camDist` 8, `camHeight` 12, `camMinDist` 6, `camMinHeight` 8, `camLookTime` 0.3, `camFov` 50, `camSpeedDist` 0, `camSpeedHeight` 0. The frame is mostly ground: snow, the course and its surroundings; the horizon is rarely in view. This is what makes rollers, berms and the course shape readable, and it gave at least as much readable view ahead as the old low chase camera in the W1 trial. Not the default yet: it becomes the default in the W1 build. Speed feel and the size of the skier are still to be confirmed by riding.
- Design for this view: ground detail, shade and clusters near the course carry the look; the sky and far mountains are seen mainly at crests and jumps.
- Whatever W1 picks: the framing must leave the 2.5–3 s readable view ahead (design principle 11), and the skier stays inside a safe box in the frame on every map, walls and canyons included (the aim follows the rider's line, not the snow straight ahead).
- The game draws in a fixed 16:9 frame (phase 1n): the vertical FOV (`camFov` 55°, up to +`camFovMaxAdd` 20 at speed) gives the same view on every screen.
- Atmosphere and depth layering should work from the chosen camera, not only from an overhead one.

## 9. Avoid

- Textures, realistic materials and photographic noise.
- Smooth spheres or ellipsoid bodies, and blob shadows.
- Pastel or monochrome "everything pale blue-white".
- Grey particles, thick opaque lines (trails, timing lines), and hard red lines across the course.
- Outlines on some objects but not on others.
- Clutter that competes with the gates and the line.
