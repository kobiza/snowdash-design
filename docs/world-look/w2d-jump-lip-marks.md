# Swish Run — World Look W2d: Show Where Each Jump Takes Off

This prompt is self-contained. Build on the latest published build (`w2c`, or later if phase 2g "Full 3" is published first). Build label: `w2d`.

**One job: the player must see where each jump's takeoff is.** List every jump in the map export, and draw a mark at each lip: a dye line across the snow, a faint line at the knuckle, a bright lip edge and small markers at the ends. Rendering and export only: no change to the sim, physics, bots, terrain shape, cameras or ride hashes.

## Why
The race camera is now high, about 40° down. From there the player can't tell where a jump takes off:
- **The edge you see isn't the takeoff.** Skill Run's kicker is a table-top whose lip is only a small kink after the in-run (lip 6°, then a deck, then the knuckle into the landing). Lip and in-run are the same white, so the lip doesn't show. The edge the eye picks up is the end of the deck, the knuckle. At 0.06 s before the scripted ride takes off, that edge is still well ahead. A player who times the pop on it releases late.
- **Full-width hops read as terrain.** Skill Run's kicker and the Jumps & landings hops (`h…`) span the whole course. With no side faces, they're only white on white.
- **Big ramps are easier, but not enough.** The Jumps & landings big-air ramps (`b…`) have shaded side faces and read better. But from above, the long landing past the lip looks like the ramp going on.

Real race and ski-cross courses solve this with blue dye lines sprayed across lips and terrain breaks, and spruce branches at the edges, so racers can read them in flat light. We want the same, as part of the competition look. The marks are paint and props on the snow. They aren't obstacles, and they don't change the terrain.

## 1. Every jump in the map export (firm)
1. `swish.exportMap(id)` gets a `features` list.
   - **If it already exists** (phase 2g added it for Full 3), extend it.
   - **If it doesn't,** create it in this format.
   - Each entry has `id`, `type`, `section`, and key points as distance and z along the course.
2. For every jump on every map, add an entry with `type: "kicker"`:
   - `lip`: where the sim's own takeoff logic places the lip (the point the lip-takeoff code uses, not a point on the drawing);
   - `knuckle`: where the deck or ramp top ends and the landing begins;
   - `landingStart`;
   - `x0` / `x1`: the lip's lateral extent;
   - `lipDeg` and `inrunDeg`: the slope just before and just after the lip;
   - `full`: true if the kicker spans the course from fence to fence.
3. Maps to cover:
   - Skill Run (`skill-run`, section `kick`);
   - Full 2 (`full-2`, section `kick`);
   - Full 3, if it exists;
   - Jumps & landings, all 12 cells (`h10-s`, `h10-m`, `h13-s`, `h13-m`, `h16-s`, `h16-m`, `b16-15`, `b16-22`, `b20-15`, `b20-22`, `b24-15`, `b24-22`);
   - any other built-in map with a kicker or hop. List them in your report.
4. Positions are found on the sim's terrain, not on the drawn mesh.
5. Export only: no map hash or ride hash may change.

## 2. Marks at each lip (rendering; defaults below; all tunable)
Draw these for every `kicker` in the list. Every look value is a new `kind: cosmetic` key in Tune › Display › Visuals, in a new group "Jump marks". Every key has a range, a unit and a description, works in `#visual=` trial links and in `swish.visual.shot({values})`, and is listed by `swish.visual.keys()`. Tuning stores numbers only: colours are hue / saturation / lightness triples, and choices are numbers.

1. **Lip line.** A dye line painted on the snow along the lip, from `x0` to `x1`, following the terrain exactly. It must not float or sink, and it must stay drawn from a high camera.
   - The line sits on the lip and runs no further than 0.1 m past it, onto the in-run side, so its downhill edge is the takeoff.
   - It looks sprayed: soft, slightly uneven edges, not a hard stripe.
   - Keys and defaults:

     | Key | Default |
     |---|---|
     | `lipLineHue` | 235 |
     | `lipLineSat` | 0.45 |
     | `lipLineLight` | 0.55 |
     | `lipLineWidth` | 0.4 m (range 0.1–1.5) |
     | `lipLineOpacity` | 0.85 |
     | `lipLineSpray` | 0.5 (edge softness, 0–1) |
   - Keep it less saturated than the gates. It is never red.
2. **Knuckle line.** The same kind of line at the knuckle, in the same colour, much fainter.
   - It marks the end of the deck, where a too-short jump lands.
   - `knuckleLineOpacity` default 0.3 (0 = off), `knuckleLineWidth` default 0.3 m.
3. **Lip edge.** A thin bright rim along the top of the lip, so the edge reads as a line, not a fade.
   - Its strength follows the sun, like snow lit at a grazing angle.
   - `lipRim` default 0.5 (0 = off).
4. **Lip markers.** A small object at each end of each lip, just outside `x0` / `x1`.
   - Visual only, with no collision and no effect on the ride.
   - If the kicker is full width (`full: true`), place them against the fence on the course side.
   - Two kinds, chosen by `lipMarkerKind`:
     - **0: short marker poles.** About 1.2 m, in the dye colour with a white band.
     - **1: spruce branches lying on the snow.** A small cluster, about 1.5 m across, dark green with a little snow on top.
   - Default 1.
5. **Style switch.** `lipMarkStyle` sets which marks are drawn:

   | Value | Draws |
   |---|---|
   | 0 | nothing |
   | 1 | lines only (lip, knuckle, rim) |
   | 2 | lines + markers (the default) |
   | 3 | markers + rim, no lines |

   We'll compare these on the same build.
6. **Every light preset.** The marks must read in morning, midday and late afternoon. The line is paint on snow: it is lit and shaded like snow, it receives cast shadows, and it doesn't glow.

## 3. Agent API (`?dev`)
1. New `swish.visual.featureView({…shot options})`. For the ride and moment of a shot, return one entry per listed feature ahead of the rider, up to 6 s along the ride's own path:
   - `id` and `type`;
   - `tAhead`: from the ride's own pass time;
   - `inFrame`;
   - `hidden`: whether terrain hides it;
   - `lineLengthPx` and `lineThicknessPx`: the drawn lip line's projected length and median thickness, in a 1600 × 900 frame;
   - `markersInFrame`.
2. Every `swish.visual.shot` result's `context` gets `features`: the ids of the features in frame.
3. Add `featureView` and the new keys to `swish.help()` and to the UI glossary. `featureView` goes under the existing Console › Visual lab entry, and the keys under Tune › Display › Visuals › Jump marks.

## 4. Check group "Jump marks (w2d)"
At the new defaults, with physics at Built-in defaults:
1. **The line is where the rider takes off.** On the scripted rides of Skill Run, Full 2, Full 3 (if it exists) and all 12 Jumps & landings cells, the distance along the course between the listed `lip` and the ride's `takeoff` event is ≤ **0.3 m**. Report every value.
2. **Visible early.** On Skill Run and Full 2 (scripted rides), `featureView` at the takeoff time minus 2.5 s gives the kicker `inFrame: true`, `hidden: false` and `lineThicknessPx` ≥ 2. At minus 1.0 s it gives `lineThicknessPx` ≥ 4. On Jumps & landings `h13-m` and `b20-22`, check the same at minus 1.0 s. Report the measured px values.
3. **Every style draws what it says.** For `lipMarkStyle` 0, 1, 2 and 3, a shot of Skill Run at takeoff minus 1.0 s differs from the others, and style 0 gives the same image as the build before this change with the same shot call.
4. **Nothing else moved:**
   - every map hash and every ride hash stays the same, including Skill Run's and Full 2's scripted rides and the core suite;
   - the `features` list doesn't change any hash;
   - there are no new collisions: the ride hashes cover this.

## Out of scope
- Kicker shapes: lip angles, deck heights, widths. The map-building work changes those later.
- Roll crests, breakovers and compressions: the same mechanism comes in a later step.
- Physics, bots, cameras, the HUD and the existing light and colour keys.
- A "built snow" look for kicker surfaces.

## Done when
- Every jump on the maps in §1 is in the `features` export with the listed points.
- The marks in §2 are drawn at the defaults in all three light presets, and every key works in shots and trial links.
- `featureView` and `context.features` work and are in `swish.help()` and the glossary.
- Check group "Jump marks (w2d)" passes. The lip-to-takeoff distances and the px values are in its detail.
- Every map hash and ride hash is the same as on the build before this change.

## How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude.
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- If a spec can't be built as written, stop and ask in one short message before working around it.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: only for menus, layout and input, in one planned pass of scripts under 8 s each (the preview cuts scripts at ~10 s). Never for rides or sim hashes: Node covers those, and Claude checks on-screen ride results after publish. For a picture of a ride, use shot mode at a given tick.
- Tables, sweeps and bot runs: only the ones this prompt asks you to produce. Claude produces the rest after publish.
- Report: one line per acceptance item, and anything not confirmed.
