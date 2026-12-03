# Swish Run — Phase 1d: Slalom Fix, Working the Terrain, Speed Feel

## Context
We playtested the movement sandbox and analyzed run logs (map export + run log from phase 1b). Three findings drive this phase:

1. **The slalom asks for a tighter turn than the physics allows.** The measured carve limit is a lateral acceleration of about 20 m/s², so the minimum carve radius is about v²/20 (≈13 m at 16 m/s, 16 m at 18 m/s). The current slalom (gates every 24 m, alternating x ±6.5) needs a 9 m radius through the gate centres and 13 m tight on the inside pole, while the slope brings the skier to 16–18 m/s by gate 3. So every gate forces a skid, and gate 5 is missed in most runs.
2. **Rollers launch the skier on every crest at speed**, and there is no skill to stay on the ground. In playtests the player was airborne ~60% of the roller section, stopped steering, and once crashed on a flat landing (impact 8.62 vs. threshold 8.5). Crouch was never used.
3. **"Not fast enough" is a feel problem, not a speed problem.** The logs show 65–83 km/h, but it doesn't feel fast.

The design rules for this phase are in `swish-run-gdd.md` §12 ("Crouch and extend: working the terrain") and `design-principles.md`. Follow the existing architecture: deterministic sim, every number in the config schema, rendering only reads state.

## 1. New config defaults
These were tested in the panel and are better than the current defaults. Make them the new defaults:
```json
{ "skidGrip": 20, "pumpMinArc": 20, "pumpFullArc": 35 }
```

## 2. Slalom section rework
**Goal:** a good line through the slalom is a clean carve at the speed the slope naturally gives. A skid is a choice (to slow down and take a tighter line), not something every gate forces.

- Make the slalom layout **parametric** in the map definition: start z, gate spacing along z, lateral offset, gate width, number of gates. Changing a parameter regenerates the gates (map hash changes accordingly).
- Starting values: **spacing 32 m, offset ±5 m, width 4.5 m**, filling the same section (z 50–270), so about 7 gates instead of 9. With these values the inside line needs a ~21 m radius, which can be carved up to ~20 m/s (≈73 km/h).
- Keep the other sections' gates (side slope, traverse, etc.) as they are, renumbered if needed.
- **Map feasibility check** (add to the built-in checks and to the map export): for each gate, estimate the speed a skier would arrive with (simple point-mass model along the line through the gate centres: gravity, friction and drag from the config, no pump), the radius the line needs, and the carve-limit radius at that speed. Report per gate: `speed`, `requiredRadius`, `carveRadius`, and a flag when `requiredRadius < carveRadius` (the gate forces a skid). The check fails if any slalom gate forces a skid at the default config. Use the sim's actual carve/grip model to compute the carve limit, not a hardcoded number.

## 3. Crouch and extend: working the terrain
**Goal (decided):** crouch is a tool for working the terrain, not only a jump button. Not every crouch ends in a jump. Players who time crouch and extension to the shape of the ground stay lower and faster.

Releasing the crouch is now called **extend**. Its effect depends on the terrain under and just ahead of the skier:

| Where you extend | Effect |
|---|---|
| At a lip or on top of a crest (ground about to drop away) | **Pop**: extra vertical speed, as today |
| On a backside (the ground is already falling away: past a crest, or just after landing on a downslope) | **Terrain pump**: a push along the surface in the direction of travel. The skier gains speed and stays on the ground |
| On flat or a uniform slope | Little or nothing. Repeated crouch/extend gives no gain |

Plus:
- **Absorb over a crest:** while crouched, the takeoff threshold is raised (e.g. ×1.6 on `takeoffG`), so a crouched skier stays on the ground over a roller crest instead of being launched. Standing tall over a crest keeps today's behavior.
- **Land and pump:** landing crouched still absorbs the impact (as today). Extending shortly after touchdown on a downslope gives a terrain pump.
- **Strength:** the terrain pump grows with crouch charge (same charge as the pop) and with timing: how well the extension matches the backside (a timing window around the best moment). Full strength should be meaningful but smaller than a perfect turn pump; start at ~1.0 m/s max.

Implementation is your choice. One suggestion: classify the terrain by comparing the surface pitch along the velocity direction under the skier and a short distance ahead (about speed × 0.1–0.2 s). Ground getting steeper ahead = crest/lip; already on the steeper, falling-away face = backside; no change = flat. The thresholds, look-ahead and window are config parameters.

New config entries (group "Crouch & Air", `kind: physics`), for example: `absorbTakeoffMult`, `terrainPumpImpulse`, `terrainPumpWindow`, `terrainLookAhead`, `crestThreshold`, `backsideThreshold`. Choose the exact set, each with range, unit and description.

New sim events: `extend{result: "pop" | "terrainPump" | "none", boost, timing}`, `absorbCrest`. They go into the run log automatically.

Debug overlay: color the terrain classification under the skier (crest / backside / flat), and show a marker with the result and timing quality of each extension.

Built-in checks to add:
1. Crouch spam (rapid crouch/extend) on a uniform slope is never faster than not crouching.
2. Over the sandbox rollers at the default speed, a scripted well-timed crouch/extend run is faster than a run with no crouch, and stays on the ground longer.
3. Holding crouch over a roller crest at ~18 m/s keeps the skier on the ground; standing tall at the same speed takes off.
4. A pop at the ramp lip still gives at least as much height as before.

## 4. Speed feel (feedback only)
**Goal:** 70–80 km/h should *feel* fast. Physics doesn't change here; this is camera, visuals and audio only (`kind: cosmetic`).

- **Camera:** at speed, the camera currently moves further back and up, which flattens the feeling of speed. Try the opposite: stay closer and lower as speed grows, widen the FOV more, and keep the 2.5–3 s readable view ahead (principle 11). Expose all of it in the Camera group.
- **Near-field motion:** give the eye something that streams past close to the skier: snow surface grain/texture with enough contrast to see it move, small surface details, and light snow particles or streaks that grow with speed. Keep it subtle and toggleable.
- **Subtle camera vibration** at high speed and on skids, scaled by speed (toggle + amount).
- **Audio:** wind that rises clearly with speed, and a carve sound that sharpens with speed.
- **Carve-limit cue:** a clear signal just *before* the carve turns into a skid (ski chatter sound, a body/ski cue, a trail change), so players can feel where the limit is. Today the player only notices once deep in the skid.

## Run log
Make sure the new events, the map's slalom parameters and the feasibility result appear in the run log and map export.

## Out of scope
Levels, timer, medals, new terrain sections, air tricks, graphics beyond the feedback items above.

## Done when
- The new defaults are in place and the slalom is regenerated with the new parameters. The feasibility check passes and shows per-gate numbers.
- I can ski the slalom with clean carves at the natural speed, and choose to skid to take a tighter line.
- Over the rollers, I can crouch over the crests to stay on the ground and extend on the backsides to gain speed. Standing tall still launches me.
- Pop at the ramp lip works as before.
- At 70–80 km/h it feels clearly faster than before, with the view ahead still readable.
- All checks pass, including determinism and replay.
