# Swish Run — Visual Pass 2.1: The Swish Rewards the Carve, Tiles and Gates

## Context
Visual pass 2 works: the sky gradient, the warm sun and cool shade, the faceted mountains, the trees, the nets and the flag poles all look right, and performance is great (120 FPS on high on my laptop, even at 885 particles in a skid). This is a short fix pass. I reviewed two gameplay recordings together with their run logs (Tempo ladder t20-1.3, Base, late afternoon, build phase-1k.2), one with clean turns and one ending in a full skid (`skidStart` at 7.23 s, carve 0 from 7.6 s to 8.3 s).

**The main change in this pass: the swish becomes the reward for a good carve.** Right now, the biggest, most impressive snow effect comes from skidding and braking, while a clean, strong carve gets only a light spray. That rewards bad skiing visually, and it's the opposite of what the game teaches. The run logs show that my clean turns are strong (carve 1.0, lateral acceleration up to the ~20 m/s² grip limit, `usedMargin` 0.91–0.98, ~70°/s turn rate), so the sim already provides everything needed. This is a feedback change only, driven by sim values that are already there; no physics changes.

Target style, unchanged (references: *Lonely Mountains: Downhill* and *Grand Mountain Adventure*): faceted low-poly with flat colour and no textures, where light does the work. Snow effects must read as **soft white powder lit by the sun**, never as gravel or ice.

Rules: **rendering only.** No changes to the simulation, physics, gates, hit detection, bots or checks. Determinism and replay must stay identical, with identical hashes (compare in Node against the build before this pass, as you did for pass 2). Every new or changed visual parameter is `kind: cosmetic` in the Visuals group, with range, unit and description. Don't touch the skier model (visual pass 3).

## 1. When the swish fires (new trigger rules, highest priority)
Replace the current spray triggers with these. All values are read from the sim state each frame; nothing is written back.

**a. Carve swish (the hero effect).**
- Amount = **turn load** × speed factor, and only while carving cleanly.
  - Turn load = lateral acceleration ÷ the current clean-carve grip limit (`gripNow`), 0..1. `usedMargin` / edge load is an alternative if it's easier.
  - Speed factor rises from 0 at a low speed (default 6 m/s) to 1 at a reference speed (default 18 m/s), and can go a little above 1 at higher speeds.
  - Carve gate: full amount at carve ≥ 0.85, fading to 0 by carve 0.6.
- Response curve: weak turns get a small fan, and the amount rises steeply toward the limit. **The biggest, most beautiful swish is a clean turn right at the limit without crossing it.** Expose the curve exponent (default about 1.8).
- It builds through the turn and peaks at the apex (where the load peaks), as now.
- Default: at full load and reference speed, the carve swish is **at least as big and visible as today's skid cloud**, and it's brighter.

**b. Edge-change flick.** When the edge changes after a turn with a good peak load (default ≥ 0.6 at carve ≥ 0.85), throw one short extra burst of snow off the old outside ski, sized by that turn's peak load. Together with (a), this gives a "swish… swish…" rhythm.

**c. Flow streak.** Count consecutive clean turns (peak load ≥ 0.6, carve stayed ≥ 0.85, no skid start). Each one adds to a swish multiplier (default +15% per turn, capped at +60%). A skid start or a crash resets it to 0, and so does going straight with no turn for a while (default 2 s). Cosmetic only. Show the current streak in the dev HUD so I can tune it.

**d. Skid: "you lost grip".** A skid still throws snow, but with a different, less impressive look: a **low, flat cloud that hugs the snow and drags sideways** in the slide direction, with no sparkle and no arc. It's duller and shorter-lived than the carve fan. It must never look like the reward. Keep the scraping sound.

**e. Transition from carve to skid.** When a loaded carve breaks into a skid, the fan should visibly "break": the clean arc stops and the low messy cloud takes over within ~0.1 s. Together with the existing edge hiss, this shows the player exactly where the limit is.

**f. Hard stop.** A deliberate braking stop (big slip at low-to-medium speed) can throw a big but short cloud. It's a move, not a reward.

Parameters for all of the above, with ranges and descriptions: load curve exponent, speed range, carve gate, flick threshold and size, streak step, cap and timeout, skid cloud height and size, and the overall carve and skid amounts.

## 2. How the carve swish looks
What I see: during a carve, the particles are **dark blue-grey**, too big, and they trail **in a line behind the skier**, like gravel or pebbles. They don't fan outward, and the powder puffs aren't visible.

Fix:
- **Colour:** particles are lit by the sun like the snow: the majority look white or warm white in sunlit areas. Only their shaded side (or particles that are really in shadow) gets the cool tint, and that tint is light, never darker than the shaded snow around them. Remove whatever makes the whole burst dark (probably the "shade particles pale blue-violet" choice applied to all of them).
- **Size:** smaller on average, with more size variety (many tiny, a few medium). Default about half the current size.
- **Shape:** keep low-poly, but use rounder, softer shapes (low-detail spheres or rounded blobs), not sharp shards.
- **Direction:** thrown **outward from the outside ski** of the turn (perpendicular to the ski, toward the outside of the arc), **up**, and a little back, so each turn makes a visible fan or arc off to the side. They should not form a line behind the skier. Add a little drag so they slow down, then settle.
- **Powder layer:** the soft puffs must actually be visible in a carve: a few semi-transparent white puffs along the fan that expand and fade over ~0.4–0.6 s. They are what makes it read as powder.
- **Sparkle** belongs to the carve swish: a few particles catch the sun and glint, more at high load and during a streak.

## 3. How the skid cloud looks
What I see: the skid cloud has good volume and is whiter, but up close it reads as **crushed ice or coarse sugar**: many sharp, fairly large shards, and the powder puffs are barely visible.

Fix:
- Use the same rounder, smaller particles as in section 2, but fewer.
- Mostly soft, low powder puffs that stay close to the snow and drag sideways (see 1d). No sparkle, no arc.
- It's wider and messier than the carve fan, but lower, duller and shorter. Not bigger in impact.

## 4. Checker / tile patterns
What I see: the **skid scrape band** (the wide trail a skid leaves) shows a regular checker pattern of light and dark squares or triangles. The **groomed course in shaded areas** (visible ahead on the next section of the Tempo ladder) looks like grey square tiles, like a parking lot.

Fix:
- No regular grid or tile pattern may be visible anywhere: not in trails, not in the groomed course, not in the snow.
- **Skid band:** a continuous, light, scraped-looking band with soft edges and fine streaks along the slide direction. No squares.
- **Groomed course:** if the "corduroy" or groomed look comes from a repeating pattern or a fine regular facet grid, replace it with something irregular, or make it so subtle that it doesn't show as tiles in shade at a distance. In shade, the groomed course must look like the same snow as around it, just slightly smoother.
- Check this in shade and at a distance, where it is most visible.

## 5. Gate panels
What I see: a gate panel is a bright, saturated red or blue from its sunlit side, but **dark maroon / navy** from the other side. The chase camera often sees the shaded side, so the gates look dull most of the time.

Fix:
- Gates must read as saturated red and blue from **both sides** and under all three lighting presets. For example: a double-sided material that is lit on both faces, a little ambient lift or emissive on the panel, or both. The panel can still be slightly darker in shade, but it must stay clearly red or blue. Gates are the most important saturated colours on screen.
- Keep the poles and contact shadows as they are.

## 6. Late-afternoon snow tint
What I see: the sunlit snow is still a bit peach/pink, and the far peaks are quite peach too.

Fix: move sunlit snow toward a warm white (a hint of gold, not peach or pink). Keep the far peaks warm but lighter. Midday and morning are fine.

## Done when
- **A clean, loaded carve makes the biggest, brightest snow effect in the game:** a white fan off the outside ski with visible soft puffs and sparkle, peaking at the apex. It's bigger for turns nearer the limit, and it grows over a streak of clean turns. It is not dark, and there is no trail of pebbles behind the skier.
- Each edge change after a good turn throws a short flick, so a run of turns reads as "swish… swish…".
- A skid makes a low, dull cloud dragged sideways, and it is clearly less impressive than a good carve. When a carve breaks into a skid, the fan visibly breaks.
- No sharp shards in any snow effect.
- No checker or tile pattern is visible anywhere: skid band, groomed course in shade, or snow.
- Red and blue gates look saturated from both sides in all three presets.
- Late-afternoon sunlit snow reads as warm white, not peach.
- Still 60+ FPS on high at the peak (a long streak of loaded carves, and a full skid).
- All checks pass, and determinism and replay hashes are identical to the build before this pass (Node).
- Report back: what you changed in each section, the new default values of all new and changed keys, which sim values drive turn load (and how you normalised them), and screenshots of a light carve, a carve at the limit, a carve during a 4-turn streak, a full skid, and a gate seen from each side.
