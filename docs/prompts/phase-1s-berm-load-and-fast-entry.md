# Swish Run — Phase 1s: Feel the Berm (Load Feedback, Grip by Load, Fast-Entry Berms)

This prompt is self-contained. Build on the latest published build (phase 1q, or phase 1r if it has landed: 1r only moves three steering defaults and changes no physics). Nothing here may change how any existing ride rides unless a new key is turned on.

## Why
The player rode the Berms map and said: on a banked turn, the speed should press you into the snow and give you more grip, "and I don't think I feel it."

We measured the scripted line on all 12 Berms cells (phase-1q, working overlay `{steerCarveCap 1.05, steerRamp 0.15, overturnAngle 100, overturnFade 15}`, math fingerprint `6d935606`):

| f18 cell | 0° | 15° | 30° | 45° |
|---|---|---|---|---|
| Peak felt force from the path, \|a − g\| (g) | 2.31 | 2.62 | 2.91 | 2.75 |
| Peak horizontal turn acceleration (m/s²) | 20.3 | 23.3 | 26.2 | 24.9 |
| Peak `edgeLoad` | 3.00 | 1.73 | 0.44 | 0.11 |
| `gripNow` (every sample) | 20 | 20 | 20 | 20 |

(f14 and f22 are within ±0.05 g of the f18 row.)

What this means:
1. **The motion is right.** On a steeper berm the skier turns tighter than the flat grip allows (26 vs. 20 m/s²), because the wall carries part of the turn.
2. **Grip ignores the load.** `gripNow` stays 20 whatever the normal force. Real snow grips in proportion to how hard you are pressed into it.
3. **The feedback is backwards.** Every cue (edge hiss, shake, spray, jagged trail, camera cue) follows `edgeLoad`, the share of the grip limit in use. The bank drives `edgeLoad` toward 0, so **the most loaded turn on the map is the quietest moment of the ride.** Nothing tells the player "you are being pressed into the snow."

Physics note for the cues: at a given speed and radius, the total force the legs carry, √(a² + g²), is the same on any bank. What the bank changes is the **direction**: on flat ground the force pushes you **sideways** (friction, edge, the limit cues), and on a berm it pushes you **down into the snow** (the normal force). So the new cue must follow the **normal load**, not the total, and it must be different from the limit cues.

The player also wants **berms entered at real speed**: a segment that starts with a descent and drops straight into a banked turn, on the Berms map.

## 1. Normal load: a new measured value
- Compute each tick, on the snow: **`loadN`** = the normal force from the snow ÷ (mass × g). It reads 1.0 standing on flat ground, cos(pitch) on a straight run down a plane, about 2.2–2.3 at the apex of a 30° berm at 18 m/s, above 1 in a compression and below 1 over a crest. In the air it reads 0.
- Smooth it for the cues only (display layer): `loadSmooth` (s, default 0.08). The physics uses the raw value.
- Add `loadN` to the run-log timeline (`sampleFields`, after `gripNow`), to the scenario metrics (`maxLoadN`, `loadNAt:<t>`), and to the dev readout next to "effective clean-carve grip now".
- Add `peakLoadN` per gate to the run summary.

## 2. Load feedback (display only, never physics)
A "pressed into the snow" layer, separate from the edge cues. It starts above `loadCueFrom` and reaches full strength at `loadCueFull`. The edge cues stay as they are: they still mean "near the limit."

| Key (Tune › Display › Load) | Default | What it does |
|---|---|---|
| `loadCue` | 1 (on) | Master toggle |
| `loadCueFrom` | 1.3 (× g) | Load where the cue starts |
| `loadCueFull` | 2.5 (× g) | Load where it is full |
| `loadPose` | 1 (×) | The skier's knees and hips bend with the load (a visual squat, up to about half the crouch pose). The upper body stays level. It never touches the crouch input or its physics |
| `loadCamDip` | 0.25 (m at full) | The camera sinks toward the skier and the horizon drops a little, damped like the other camera follows (frame-rate independent, as in 1n) |
| `loadSound` | 1 (×) | A low, full "press" layer under the carve sound (a deep snow crunch), with volume and low-pass opening up with the load. Not the hiss, and not the skid sound |
| `loadTrail` | 1 (×) | The carve groove gets deeper and wider with the load, and the carve spray thickens (high quality only for the spray) |

Rules:
- Display only: no ride hash, `configHash` of the rules layer, or bot result may change from this section.
- At full edge cue and full load cue together (a skid on a berm), the edge cue still wins: shake and hiss stay audible.
- Watch mode plays the load cue like a live ride (it's derived from the same sim state).

## 3. Grip by load (physics, off by default)
New rules-layer keys, equal for every character:

| Key | Default | Meaning |
|---|---|---|
| `gripLoadGain` | 0 (off) | How much grip follows the normal load |
| `gripLoadMin` | 1 (×) | Grip factor floor |
| `gripLoadMax` | 2 (×) | Grip factor cap |

`gripFactor = clamp(1 + gripLoadGain × (loadN − 1), gripLoadMin, gripLoadMax)`. Apply it to `carveGrip` and `skidGrip` (after the snow, high-speed and edge-switch multipliers). `gripNow` and the clean-carve rate (and so `steerCarveCap`) follow it.

- With `gripLoadGain` 0, every ride is identical tick for tick (same hashes).
- With the default floor of 1, grip can only grow. On a plane `loadN` ≤ 1, so the Turn lab and open-slope slalom rides must stay identical **at any gain**. Only berms, compressions and landings change. That's on purpose: it lets us tune the berm without moving the rest of the game.
- Lowering the floor below 1 (grip drops over crests, the real "unweight" effect) is for later tests. Allow it, but don't tune it.
- Put the keys in Tune › Physics next to Carve grip, with help text.

## 4. Fast-entry berms (new segments on the Berms map)
New segments on the **Berms** map, in the same selection list after the 12 existing ones. **The 12 existing segments must not change in any way**: same geometry, same spawns, same gates, same scripted lines, and the same ride hashes (§6).

Each new segment:
1. **Spawn** at 12 m/s, straight down.
2. **Descent:** a steep run-in (about 22–28° pitch, your choice), long enough that the scripted skier reaches the row's **entry speed ±1 m/s** at the berm's entry gate with no tuck. Calibrate it per row on the 30° column.
3. **Transition:** a concave curve into the berm floor (radius ≥ 25 m). No takeoff, no air, and no jump at any speed up to +15% `entrySpeed`. The compression here is a load moment on purpose.
4. **One banked turn of 120°** to the left, built like the existing berms (bank over a lane 8 m wide, outside higher, blended in and out). Gates at the entry, apex and exit (4 m wide).
5. **The top of the wall:** a rounded top, then a short shelf and a soft back bank that returns a skier who rides too high to the course. **Never a drop, a crash or a fall off the map.** Riding over the top costs speed and time only (a recoverable mistake).
6. **Run-out** with a finish after the exit gate.

**Rows: entry speed 22, 26, 30 m/s. Columns: bank 0°, 15°, 30°, 45°.** The 0° cell is the control. **Turn radius per row = v² / 28** (1.4 × the flat-limit acceleration of 20 m/s²): 17.3 m at 22, 24.1 m at 26, 32.1 m at 30. Statics (friction needed = a·cosθ − g·sinθ, grip 20, a = 28 m/s²):

| Bank | 0° | 15° | 30° | 45° |
|---|---|---|---|---|
| Friction needed (m/s²) | 28.0 | 24.5 | 19.3 | 12.9 |
| Margin at gain 0 | 0.71 (skid) | 0.82 (skid) | 1.03 (at the limit) | 1.55 (easy) |
| Normal load (g) | 1.00 | 1.70 | 2.29 | 2.73 |
| Margin at `gripLoadGain` 0.5 | 0.71 | 1.10 | 1.70 | 2.92 |

The intent: 30° is "just right at the limit," so a clean line with good height matters, and 45° is the comfortable wall. Compute your own numbers from the sim and show both.

- Ids `fe22-0` … `fe30-45`. Labels like "Fast entry · 26 m/s · bank 30°".
- If the heightfield cell is too coarse for a smooth 45° wall at these radii, refine it locally, without changing the other maps or the 12 existing segments.

## 5. Scripted run and bots
- **Scripted line** for the new segments: turn inputs only, aiming at the middle of the bank. Same style as the existing Berms scripted line.
- **Bots L2 and L3** ride the new segments with the existing Berms rules.

## 6. Acceptance (Claude checks these in the browser on fingerprint `6d935606`)
1. **No change by default.** With all new keys at default and the overlay `{steerCarveCap 1.05, steerRamp 0.15, overturnAngle 100, overturnFade 15}` (or no overlay on 1r), these frozen Berms rides (`swish.scenario.run`, frozen inputs, 120 Hz) end with the same final hashes:
   - f14: 0 `3bc490c7`, 15 `9a76bf96`, 30 `adafdd7b`, 45 `0af76cc5`
   - f18: 0 `fd4d2d03`, 15 `7ab28963`, 30 `e1401c92`, 45 `80c0ff5d`
   - f22: 0 `850d100d`, 15 `3a1f4b15`, 30 `a4217125`, 45 `213ff606`

   Also: `swish.checks()` all pass, and the bot baseline is all `same`. If the Berms map hash changes because segments were added, say so and give the new hash. The 12 old segments' rides must still match.
2. **Load is measured.** `loadN` is in the timeline. On the existing scripted lines, report the peak `loadN` per cell for all 12 cells. Expected for f18: about 1.0 / 1.6 / 2.2 / 2.6 (0 / 15 / 30 / 45°), ±0.2. A straight run on the Turn lab p14 reads cos 14° = 0.970 ±0.005.
3. **The load cue shows.** A Watch link per cell type: f18-0 and f18-30 (existing), and fe26-30 (new). On f18-30 the load cue must be clearly on through the berm while the edge cue is quiet. On f18-0 the edge cue leads (skid) and the load cue stays near off.
4. **Grip by load, gain 0 / 0.25 / 0.5 / 1** (`gripLoadMin` 1), scripted line on all 24 Berms cells. Per cell: min carve, skid time, speed in/out, peak `edgeLoad`, peak `loadN`, peak `gripNow`, gates.
   - With the floor at 1 and gain 0.5, the Turn lab straight and hold rides on p0 / p14 / p26 and the Slalom ladder v20-r20 ride must have the **same hash as at gain 0**. If any differ, show where `loadN` went above 1.
5. **New segments, at gain 0:**
   - The scripted skier reaches the row speed ±1 m/s at the entry gate.
   - 0° and 15° skid; 30° carves at or near the limit; 45° carves clean.
   - No air in the transition at −15…+15% `entrySpeed`.
   - Riding 2 m too high (aim the line at the top of the wall) goes over the top and comes back with no crash.

   Report time, speed out and gates per cell.
6. Bots L2 and L3 on the 12 new cells: pass counts, crashes, and where they fail.

## 7. How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude.
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: one planned pass, only for what needs a browser (UI, display, input) or what this prompt asks for. Split it up front into scripts under 8 s each (the preview cuts scripts at ~10 s). No preview for sim-only hash checks: Node is enough.
- Report: one line per acceptance item, and anything not confirmed.

For this prompt: §6.1 means, on your machine, the 12 frozen Berms rides give the same final hash before and after your change (Claude checks the listed `6d935606` hashes, `swish.checks()` and the bot baseline after publish). The tables in §6.2, 6.4, 6.5 and 6.6 are data we need: produce them headless in Node. §6.3 (the cues) is the one part that needs `verify_game_runtime`.

## 8. Report
- The tables from §6 (2, 4, 5, 6), the Watch links, every changed hash with its reason, and the new keys with their defaults and where they live in Tune.
- What you couldn't check in the browser. Say it plainly.
