# Swish Run — Visual Pass 2.2: Make the Swish Readable

## Context
This follows **Visual Pass 2.1** ("The swish rewards the carve, tiles and gates"), which you built earlier. The 2.1 trigger logic works exactly as designed. In my recording (Slalom ladder v20-r20, Base, late afternoon, high, build phase-1k.4) the dev HUD showed `streak 5 ×1.60 · load 0.96 · peak 1.00` and about 700–840 fx at 120 FPS during clean turns at the limit. Load drops to ~0.03 between turns, and the skid cloud is low and dull, as intended. The gates are saturated from both sides now, and the sunlit snow is warm white. **Keep all of that.**

The problem now is the opposite of before. At the best turn in the run (load 0.96, streak 5), the carve swish is **almost invisible**: a faint lavender haze and sparse pale-blue dots lying **flat on the snow** beside the skier. It's white on white, it has no height, and there's no fan in the air. The effect exists in the numbers but not on screen.

The fix is **contrast and volume, not brightness alone.** Snow effects over snow only read when they have height, shape and shadow.

Rules: **rendering only.** No changes to the simulation, physics, gates, hit detection, bots or checks. Don't change the 2.1 trigger logic (turn load, speed factor, carve gate, flick, streak); change only how the swish looks. Determinism and replay must stay identical, with identical hashes (compare in Node against the build before this pass). Every new or changed visual parameter is `kind: cosmetic` in Tune › Visuals, with range, unit and description. Don't touch the skier model (visual pass 3).

## 1. Give the carve fan height and shape
- **Throw it up into the air.** At full load, the fan rises to about the skier's knee-to-hip height (0.5–0.9 m) before it falls and settles, in an arc thrown outward and back from the outside ski. Right now it stays on the ground. Raise the default upward throw (`swishUp`) and the outward speed as needed, and keep the drag so it slows and hangs for a moment.
- **A dense sheet near the ski, spreading out.** Most particles leave the outside ski edge in a narrow band, then spread and thin out as they fly. It reads as one connected spray, a "rooster tail", not as an even scatter of dots.
- **Scaled by load, as in 2.1.** A light turn gives a low, short spray; a turn at the limit gives the tall, wide fan. The difference must be easy to see.

## 2. Make it stand out from the snow
- **Shadow on the snow:** the fan casts a soft, light shadow (or a contact darkening) on the snow under and beside it, in the shadow tint of the current preset. This is the main thing that makes white spray visible over white snow. A cheap soft decal under the cloud is fine; real shadows from particles are not required.
- **Two-tone particles:** the sun-facing side is slightly **brighter than the sunlit snow** (with a small glow if cheap), and the underside is a clearly cool blue-violet. The contrast between the two sides gives the fan volume. Revisit the 2.1 "Swish brightness" setting: it may need to go above snow brightness for the lit side, while the shaded side carries the contrast.
- **Puffs with an edge:** the soft powder puffs have a slightly cooler, denser core and soft edges, so they read as a cloud with form, not as a flat haze.
- **Sparkle:** keep the sun glints, a few more at high load and during a streak.
- **Check against both backgrounds:** sunlit snow and shaded snow, and when the fan passes in front of the skier's shadow.
- **Per-preset values:** you noted that midday snow is the brightest and the powder almost disappears there. Add a per-preset multiplier for the swish look (brightness, underside tint strength, shadow strength) to the lighting presets. But get the contrast mainly from the shadow and the cool underside, not by making the whole swish greyer: it must still read as white powder in every preset.

## 3. The skid scrape band
The checker pattern from pass 2 is gone, but the skid band now shows **white zigzag folds**, which still look artificial. Make it a continuous, slightly lighter, scraped band with soft edges and fine streaks running in the slide direction. No zigzags, no repeating pattern.

## 4. Morning snow tint
You noted that in the morning preset, the snow near the camera has a slight rosy tint. Move the morning sun or grade colour a touch toward yellow, so sunlit snow is warm white, as in late afternoon. Leave the grazing-sun triangle pattern (Sun direction shift 180) as it is; it doesn't appear at default settings.

## 5. Dev HUD overlap
The longer FPS line (`120 · high · 841 fx · streak 3 ×1.45 · load 0.03 · peak 1.00`) made the HUD panel wider. It now overlaps the top bar with the map title and hides the TIME value. Put the swish values (streak, load, peak) on their own line, or otherwise keep the panel at its old width, so nothing overlaps.

## Done when
- At a clean turn at the limit, the swish is **clearly visible at a glance** from the chase camera: a white fan rising into the air off the outside ski, with volume (lit top, cool underside), a soft shadow on the snow, and a few glints.
- A light turn gives a visibly smaller spray than a turn at the limit, and a 5-turn streak is visibly bigger than the first turn.
- The fan reads over sunlit snow, over shaded snow, and in front of the skier's shadow, in all three lighting presets (midday included).
- Morning sunlit snow is warm white, not rosy.
- The skid band has no zigzag or repeating pattern.
- The dev HUD doesn't overlap the top bar, and TIME is visible.
- Still 60+ FPS on high at the peak.
- All checks pass, and determinism and replay hashes are identical to the build before this pass (Node).
- Report back: the new defaults of every changed key, and screenshots (with your `?shot` links) of a light carve, a carve at the limit with a 5-turn streak, and a full skid, in late afternoon and in midday.
