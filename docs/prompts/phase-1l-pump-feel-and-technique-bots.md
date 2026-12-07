# Swish Run — Phase 1l: Extend Cue, Pop Only up to the Top, New Defaults, Technique Bots

This prompt is self-contained. Build on phase 1k.4 (`window.swish` API, run spec, bot runner, Rules layer).

## Why
We tested crouch and extend on the Rollers map (map `aa0f3e72`, Base) with human rides, `simulate` and `scriptedRun` on the published build. We found four problems:

1. **A release past the top still pops.** We crouched at t 2.23 s on Rollers v12-h2.5 (rollers 2.5 m high, every 22.5 m; top of roller 1 at z 620.1) and swept the release every 4 ticks:
   - every release from z 617 to **z 625** is a full pop, from 3 m before the top to **5 m after it**;
   - then a pump window of only **0.27 s** (z 625–627), best +0.97 m/s;
   - only 1 tick separates the last pop from the first pump.

   The pop zone follows the convex part of the roller, not "the ground is still rising". Physically, an extension on ground that falls away is a push along the snow, not a jump. Raising `crestThreshold` to 8 moves the end of the pop zone only 2 m earlier.
2. **The risk/reward was lopsided.** At the old defaults:
   - a slightly early release cost up to −5.5 m/s (1.3 s of air, impact 9.5, a crash when standing);
   - a perfect one gained ~+1 m/s;
   - holding the crouch all the way (12.3 s) was almost as fast as perfect timing (11.7 s).

   Our candidate fixes this, and the user rode it and preferred it: `popMax` 2.5, `terrainPumpImpulse` 1.5, `terrainPumpWindow` 0.25.
   - the window grows from 0.27 to 0.37 s;
   - the pump grows from +0.97 to +1.47 m/s;
   - the worst early release now costs −2.4 m/s (impact 6.4, no crash);
   - the timed script now beats holding by 1.2 s (11.1 vs 12.3 s).
3. **A good pump can't be felt.** With the candidate, the user pumped 5 of 5 rollers and said: "a bit more fun, but I don't feel the momentum from a good release". The pump is a single +1.47 m/s step (~14%) within 0.1 s, with no sound, text or other cue. The user's releases also drifted late (0, +33, +67, +133, +150 ms after the best moment), and nothing told them.
4. **The bots don't use the technique.**
   - Level 2's search pops on rollers, so it is slower than level 3 on every h1.5 and h2.5 cell (v12-h2.5: 17.4 s vs 12.0).
   - Level 3 doesn't manage speed. On v16-h2.5 with the candidate, its pumps bring it to 18.4 m/s by roller 4, close to the crouched takeoff limit (18.9 m/s). It takes off while crouched, lands on the next up face (impact 10.8, 18.0 → 14.0 m/s), then pops.

## Goal
A skilled player who crouches on the up face and releases on the backside stays on the snow, gains speed on every roller, and **hears and sees** each pump and its timing. A release at the top or on a lip pops, and a release after the top never does. The level 2 and level 3 bots ride by the same technique, so their runs show what a skilled human gets.

## 1. Pop only up to the top
- An extend counts as a **pop** only while the skier is on rising ground or at the top: the surface along the direction of travel, at the skier, still rises or is level within a small tolerance (new Rules key `popTopTolerance`, in degrees, default about 1°). A lip (an abrupt end of a ramp) still counts.
- Once the ground along the skier's path falls away past that tolerance, an extend is a **terrain pump** if it falls inside the pump window, and nothing otherwise. The pump window starts at the top, not 5 m after it.
- Keep the existing terrain classes (0 flat, 1 crest/lip, 2 backside) for logging and look-ahead, but the pop/pump decision uses the rule above.
- Absorb over a crest (crouched, takeoff threshold ×3.5 via `absorbTakeoffMult`) is unchanged. Land and pump is unchanged.
- Report the new boundary from the same sweep as above: v12-h2.5 roller 1, crouch at t 2.23 s, release every 4 ticks. Expected: pops end at about z 620, the pump window starts right after it, and no tick gives neither.

## 2. New defaults
Change these built-in defaults (Rules layer):
| Key | Old | New |
|---|---|---|
| `popMax` | 4.2 | **2.5** |
| `terrainPumpImpulse` | 1 | **1.5** |
| `terrainPumpWindow` | 0.16 | **0.25** |

- `terrainPumpImpulse` 2.5 is also a candidate, but no human has ridden it yet (in a script it gives +2.45 m/s per pump, plus extra overspeed takeoffs on v12-h2.5, v16-h1.5 and v20-h1.5). Keep 1.5.
- Old run logs must still replay: they carry their own config.
- Expected hash changes (defaults changed): re-record only what this change explains, and list each one in the report.
- **Don't** re-record the bot baseline. Report the diff instead; the user approves the re-record separately.

## 3. Extend-result cue
Every extend gets an immediate cue that says what happened and how well it was timed. It is cosmetic only, with no effect on the simulation.

| Result | Sound | Text near the skier (short, fades in ~0.6 s) |
|---|---|---|
| Pump, best (timing ≥ 0.8) | A clear "whoosh" push, pitch rising with the gain | **PUMP!** |
| Pump, early or late (timing < 0.8) | A softer whoosh | **pump · early** / **pump · late** |
| Pop | A short "pop" with a light snow kick | **POP** |
| Extend that does nothing (flat, or after the window) | None, or a very faint click | **late** if it came after a pump window it missed, otherwise nothing |
| Absorb over a crest (a crest passed crouched, no takeoff) | A soft compression thud | none |

- After a pump, add a short **speed surge**: wind louder for ~0.4 s, and a slight FOV widening that follows the gain. All cosmetic, in **Tune › Display**.
- Every cue has its own on/off toggle and strength, `kind: cosmetic`, with range, unit and description. Add them to the UI glossary with an `api` key.
- **"Early" and "late" come from the timing:** compare the release with the best moment of the window (`terrainPumpBest`), signed in milliseconds. Put the signed offset in the run log, so a log answers "how far off was I?".
- Must stay readable at 12–20 m/s from the chase camera, and must not cover the next gates.

## 4. Run log
- Every extend event gets: `result` (`pop` / `terrainPump` / `none`), `timing` (0–1), `offsetMs` (signed, relative to the best moment; null for a pop), `gain` (m/s along the snow), the ground pitch at the skier, and the terrain class.
- An `absorbCrest` event for every crest passed crouched without takeoff (if it isn't logged already).
- A summary per run: pumps (count, average gain, average |offsetMs|), pops, absorbs, takeoffs while crouched.

## 5. Bots follow the technique
Levels 2 and 3 use these rules. Each timing value is a key in the Rules layer (bot technique config), so the runner can vary it. The bot **reads only geometry**: the heightfield ahead, within the distance a player can see. It never reads a hidden "kicker" or "roller" label.

| Situation (by geometry ahead) | Bot rule |
|---|---|
| Roller: a crest with no landing slope after it | Crouch when the crest is ≤ charge (0.4 s) + reaction + margin away; hold over the top; release in the pump window, aiming at `terrainPumpBest` |
| **Too fast to absorb**: predicted speed at the crest ≥ the crouched takeoff limit minus a margin | Don't pump on the roller before it (or tuck less); if it will take off anyway, crouch in the air and absorb the landing. New key `botOverspeedMargin` (m/s) |
| Crest, no landing slope, can't pump safely | Crouch and hold through, never release on the top |
| Kicker: a sharp lip followed by a landing slope | Crouch ~0.5 s before the lip, release at the lip |
| In the air | Crouch ≥ `absorbHold` (0.15 s) + reaction before the predicted touchdown; land and pump if the landing slope is ≥ `landPumpMinPitch` |
| Straight, with no turn needed for ≥ ~1 s | Tuck, if the speed is above the level where the drag saving pays |

- **Level 3** keeps its human limits (reaction ~0.15 s, minimum press, input grid). **Level 2** uses exact timing. Its search may tune the timing values, but it must not replace the rules with free crouch presses: that is how it found pops before.
- **Report per extend** in the bot report: situation (roller / crest / kicker / landing), intended result, actual result, `offsetMs`. A mismatch points at the game, not the bot.

## 6. Checks (in Node and in the browser via `swish.checks()`)
On Rollers, Base, new defaults:
1. **Timing pays on every h1.5 and h2.5 cell:** timed technique (scripted or L3) is faster than both no input and holding the crouch all the way, by at least 0.5 s on h2.5 cells. Report the three times per cell. (Holding can beat no input, because it absorbs takeoffs; that's fine.)
   - Before this phase, v12-h2.5 to the end of the segment: timed 11.7 s / 15.5 m/s, hold-all 12.3 / 14.0, no input 13.3 / 12.5.
2. **Pump window:** on v12-h2.5 roller 1, the window is ≥ 0.35 s wide and starts within 1 m after the top. No release after the top pops.
3. **Bots:**
   - L3 passes every Rollers cell, with no crash. Before this phase: 8/9, and v20-h2.5 crashed on landing.
   - L2 is not slower than L3 on any cell.
   - On G\* cells, time on the snow is ≥ 95%.
   - Every bot landing is absorbed.
   - On v16-h2.5, L3 doesn't take off crouched, or, if it does, it lands absorbed with no crash.
4. **Determinism and replay:** a replay of a new log gives the same final hash. Old logs replay with their own config.
5. **The cue is cosmetic:** all sim hashes are identical with every cue on or off.
6. **h0.75 rollers:** report whether the scripted ride gets any pump there. Before this phase it got none: the backside is too gentle for class 2. Report only, don't change it.

## 7. Also fix
Exports show a stale `simCode` (`64703529`), while `swish.info()` reports `c177e954` on the same build. Make every export report the running build's simCode.

## Report
- The new pop/pump boundary from the sweep in §1 (z of the last pop, window start and width, best gain).
- Check results from §6, with the three times per Rollers cell, and the L2/L3 table before vs. after.
- The cue keys and their defaults, plus a recording or screenshot link of one pump cue.
- Every hash or fingerprint that changed, and why. The bot baseline diff, not re-recorded.
- Any rule in §5 you couldn't build, and why.

## Out of scope
New maps (Map C: kickers and landings is a separate prompt), terrain visuals and relief shading (Visual Pass 2.4), the tuck test map, a timing curve for the pop height, camera position, and steering.

## Done when
On Rollers v12-h2.5 with the new defaults:
- A release at the top pops, and a release 1 m after the top pumps.
- Every pump plays a cue that says best, early or late.
- Timed is faster than both no input and holding the crouch all the way.
- L2 and L3 ride the technique, L3 passes all 9 Rollers cells, and the per-extend report shows no mismatches.
- All hashes are unchanged with the cues on or off.
