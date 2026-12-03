# Swish Run — Visual Pass 2: Light, Snow and the Swish

## Context
Visual pass 1 was a big step: the cool shadows, the orange safety nets and the GS gates work, and the skier leans into turns. Now we have a clear target style, and this pass moves the world and the effects toward it. The characters get their own pass next (visual pass 3), so **don't touch the skier model in this pass**, except for removing the blob shadow (section 3).

**Target style** (references: *Lonely Mountains: Downhill* and *Grand Mountain Adventure*. Take the approach only, never their assets or exact look):
- **Light does all the work.** Faceted low-poly forms with flat colour per face and **no textures**. Depth, form and time of day come only from lighting: a warm low sun, cool blue-violet shadows, soft ambient occlusion where objects meet the ground, and atmospheric fog.
- **Few elements, each one deliberate.** Readable at speed: clear contrast between the course, its edges, the gates and the skier.
- **Depth in layers:** near, mid, far and sky separate through fog and value, not detail.
- **Palette:** natural but rich, not pastel and not "everything pale blue-white". Snow is warm white in the sun and blue-violet in the shade, trees are deep green, rocks are warm grey, and the sky is deeper at the top and light at the horizon. Only the skier, the gates (red/blue) and the nets (orange) are fully saturated.
- **Tone:** for teens, flowing and fun, not childish. The fun comes from motion, light and flow.

What we see in the current build (from a gameplay recording):
1. **The snow spray looks like gravel:** a few big grey faceted chunks that fall like stones.
2. **The skid trail and the skier's shadow have the same dark violet,** so in a skid they merge into one big confusing blob. There is also a **dark ellipse under the skier** (the old blob shadow), competing with the real shadow.
3. **The snow has large blotchy noise** ("camouflage" patches) plus grey dots. From a distance it reads as a tiling texture, and flat areas and rollers are still hard to tell apart.
4. **A thick, hard red line crosses the whole course** (and a thin red line runs from the gates), like a laser.
5. **The whole image is one pale lavender-white.** The sky is barely visible and has little colour, and there is no warm/cool contrast.
6. About the bottom 25–30% of the screen is empty snow under the skier.

Rules: **rendering only.** Nothing in this phase changes the simulation, physics, gate positions, gate widths, hit detection, bots or checks. Determinism and replay must stay identical, with identical hashes. Every new visual parameter goes into the config schema as `kind: cosmetic` in the **Visuals** group (or Camera where it fits), with range, unit and description, so I can tune it in the panel.

## 1. Lighting presets and time of day
- Build lighting as a **preset**: sun direction, sun colour and intensity, hemisphere/ambient colours, shadow tint, fog colour/start/end, sky gradient (top, horizon) and the colour of the far mountains.
- Ship three presets: **morning** (cool, clear, long shadows), **midday** (bright, shorter shadows) and **late afternoon** (warm peach sun, long violet shadows, warm horizon). Default: late afternoon.
- A map can name its preset (default for all current maps: late afternoon); the panel can override it. Store it as a display setting, not in the sim.
- **Warm sun, cool shadow:** the lit side of every slope, tree and rock is warm; the shaded side is blue-violet. Shadows are slightly soft-edged.
- **Sky:** a vertical gradient, clearly more saturated at the top. The far mountains have a lit facet (warm) and a shaded facet (cool), and lose contrast toward the sky colour with distance.
- **Fog:** distance fog tinted toward the horizon colour, plus an optional low valley haze. It should clearly separate near, mid and far.

## 2. Ambient occlusion and contact
- Add **soft ambient occlusion** where objects meet the snow: tree bases, rocks, gate poles, net posts and the skier's boots. Screen-space AO on high quality is fine. A cheaper per-object contact-darkening decal is fine on low, and also fine on high if SSAO is too expensive.
- The result should look like the objects stand *in* the snow, not on top of it.

## 3. The skier's shadow
- **Remove the dark ellipse / blob shadow** under the skier completely.
- Keep the real sun shadow, slightly softer. Its colour comes from the shadow tint of the lighting preset.
- Add contact AO at the boots and skis (section 2).

## 4. Snow surface
- **Remove the large blotchy noise** and the grey dots.
- The terrain is **faceted low-poly with flat shading**, with a consistent medium facet size: facets are visible, but the slope still reads as one surface. Rollers, side slopes and ramps must be readable in a still frame from the light alone.
- Keep only **fine, low-contrast detail** that shows motion at speed: very subtle grain, and small warm-white sparkles in the sun that flicker as the view moves. No pattern visible at a distance.
- Groomed course vs. off-piste: the course surface can be slightly smoother and brighter than the snow outside the nets. Subtle.

## 5. The swish (snow spray), highest priority
This is the signature moment of the game and the reason for its name. Rebuild the spray:
- **Particles read as snow:** white, with a cool shaded side, lit by the sun. Many small particles (low-poly is fine), not a few big chunks. Each particle shrinks and fades out over its life (default life ~0.5 s). No grey.
- **A soft powder layer:** under the particles, a few large, soft, semi-transparent puffs (billboards) that expand and fade. They sell the "powder".
- **Where:** the spray comes from the **outside ski** of the turn and is thrown **outward and back**, in a fan, rising a little and settling.
- **When:** the amount follows the turn. It is small on turn entry, **peaks at the apex** (highest edge angle × speed), and stops at the edge change. Each turn is one visible "swish".
- **Carve vs. skid:**
  - Carve: a clean, tight, directional fan.
  - Skid: a bigger, wider, messier cloud thrown sideways, with more powder puffs.
  - Hard stop: the biggest cloud.
- **Landing:** a puff around both skis, scaled by impact.
- **Sparkle:** a few particles in each burst catch the sun and glint.
- Parameters: particle count per second (at a reference speed and edge angle), size, life, spread angle, throw speed, puff count and size, carve/skid multipliers, sparkle share.

## 6. Trails
- **Carve:** two thin grooves, slightly darker and cooler than the snow, plus a thin, slightly **brighter ridge** on the outside of each groove (the snow the edge pushed up).
- **Skid:** a wider, **lighter** scraped band with fine streaks across it. It must **not** use the shadow colour; it should read as scraped snow, not as a shadow.
- Both fade with distance and age.

## 7. Lines on the course
- Replace the thick red line across the course (finish/segment line) with an **in-world marker**: two small banner posts or flag poles at the course edges, with a **soft, low-opacity dashed dye line** on the snow between them (like the spray-painted lines on real race courses). Use a colour that does not compete with the gates.
- The thin red lines from the gates: if they are debug or test-map lines (for example the slalom ladder pole line), keep them **only behind a debug toggle**, off by default, and draw them thin and semi-transparent.
- No hard opaque lines anywhere in the normal view.

## 8. Colour and post
- Bring the palette in line with the target: less lavender everywhere, more warm/cool contrast, and a richer sky.
- Trees: deep green, with a clearly darker shaded side. Rocks: warm grey. Nets: saturated orange.
- Keep the light vignette. Add a gentle colour grade per lighting preset (part of the preset).
- **No outlines** on any scene object.

## 9. Camera framing
- Add a cosmetic **framing offset** that places the skier lower on the screen, so less empty snow sits under them and more of the course ahead is visible. Default: about 10% lower than now. The readable view ahead (2.5–3 s) must stay intact or improve.

## Performance
Hold 60 FPS on a mid-range laptop on high. The **low** quality setting turns off SSAO (keeps contact decals), soft shadows, sparkle and powder puffs, and reduces the particle count. Show the impact in the FPS readout.

## Out of scope
The skier model and its proportions (visual pass 3), menus/UI art, sound, new maps, physics or gameplay changes of any kind.

## Done when
- In a still screenshot, I can read rollers, side slopes and ramps from the light alone, and there are no blotchy patches or grey dots.
- The image has clear warm sun / cool shadow contrast, a rich sky gradient, and separate near / mid / far layers.
- Objects look grounded (AO), and there is no ellipse under the skier.
- Every turn produces one visible white swish that peaks at the apex; a skid makes a bigger, messier cloud. There are no grey chunks.
- Carve and skid trails are easy to tell apart, and neither looks like a shadow.
- No hard red lines cross the course in the normal view.
- The three lighting presets switch from the panel.
- 60 FPS on high on a mid-range laptop. All checks pass, including determinism and replay, with identical results to before this phase.
- Report back: a screenshot of each lighting preset, a screenshot mid-carve and mid-skid, and the FPS on high and low.
