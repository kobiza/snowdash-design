# Swish Run — Phase 1k: Frozen Test Maps, New Maps in the Runner, Tool Fixes

## Why
I'm testing a new steering feel with Data pastes: `{"steerCarveCap": 1.2, "steerRamp": 0.5}`. A held key now pulls like a ski on its edge, and the press length sets how far you turn. It felt good and it was fun. But the tools got in the way of measuring it:

1. **A paste changes the terrain.** With `steerRamp` 0.5 pasted, the Slalom ladder came back with a new map hash (`11b3bf20` instead of `54542a7d`). The row pitches jumped from 4.6 / 6.2 / 8.4° to 11.4 / 13.0 / 15.0° (the 20 m/s row capped). I think the calibration rides the scripted carver under the **current** config. With a slow ramp the scripted carver can't hold its line (it passed only 3/5 and 4/5, with skids), so the calibration steepened the hill. My rides are then not comparable: on v14-r28 I went 14 → 19.9 m/s, mostly from the steeper slope. **Every A/B that changes steering also changes the map.**
2. **The scripted carver doesn't handle a slow ramp.** It presses at the moment it would with an instant response, so with `steerRamp` 0.5 it turns late and misses or skids.
3. **The bot test runner doesn't include the Tempo ladder and the Arc track** (phase 1i). The report also still says build `phase-1h`.
4. **The Character tab shows a wrong effective value after a Data paste.** I pasted `{"steerCarveCap": 1.2}` with Base selected: base 1.2, modifier "—", but the effective column showed "0 × c…". The run log's `effective.steerCarveCap` was 1.2, and `steerNow` was ~70°/s at 20 m/s (vs. 126 without the cap). So the sim used 1.2, and only the display is wrong.
5. **The edge hiss sounds on every turn, even with zero skids.** With `steerCarveCap` 1.2, a full press is held at the grip limit, so it never skids. Yet on v14-r28 the hiss was on 3.15 s with max slip 7.85° (below `slipLo` 8), and on v17-r14 6.13 s, with 0 skids in both. It warns about nothing.

This prompt fixes the tools only. It doesn't change any default tuning. This prompt is self-contained.

Keep the architecture rules: deterministic sim, every number in the config schema, rendering only reads state, replay must match.

## 1. Freeze test-map calibration
- Each test map (Slalom ladder, Tempo ladder, Arc track, Rollers, Test Mountain, and any other with calibrated slopes) stores its **pitch per row as fixed map data**. Use the values each map has today under the **built-in default config** with **Base on the map's default environment**. Slalom ladder: 4.601 / 6.182 / 8.421° (hash `54542a7d`).
- Loading a map, restarting a run, choosing a character or environment, a Data paste, a preset, and a runner variant or overlay **never recalibrate** and never change the terrain or the map hash.
- Add a **"Recalibrate"** action on the map screen (dev/test maps only). It always calibrates with the built-in default config and Base on the default environment, whatever is selected. It shows the old and new pitch per row and the new hash, and applies only when I confirm. Recalibrating is never automatic.
- The run log's `map.calibration` keeps its per-row values. Add `"frozen": true` and the date/build of the last recalibration.
- **Tell me what calibration does today**: which config, character and environment it uses, and when it runs. **Does the runner recalibrate per variant?** If it does, list which runner reports from phase 1g.1 on were affected (variants that change steering, grip or drag).

## 2. Scripted carver that knows the steering response
- The scripted carver (Slalom ladder, Tempo ladder, Arc track; predictions and calibration) must start and end its presses early enough to follow its line **under the current steering response**: `steerRamp`, `steerCarry`, `steerCarveCap`, `steerRate`, and anything else that shapes how fast the heading follows a press. Keep it input-only (turn −1/0/1, crouch), as now.
- With the default config its results should stay the same or get better. Report any cell whose scripted result changes.
- Since the pitch is now frozen (§1), changing the scripted carver must not change any map hash.

## 3. Tempo ladder and Arc track in the bot test runner
- Add both maps to the runner's map choice ("all test maps", "one map" and "one segment"), with the same per-cell output as the Slalom ladder: gates, skid time, speed in/out, `turnShare`, `deadTime`, `usedMargin`, `limitedBy`. Arc track cells add `arcError` and `pressDuty`.
- **Seed expectations as report-only** (not required) for now: Tempo ladder L and F cells pass 8/8 without skidding at level 3; Arc track C cells pass every gate without skidding at level 3. I'll decide later which become required.
- Run "Accept map" on both, and show the badges.
- **"All characters" means the built-in characters only.** Custom characters I made in the panel (for example purple-b/c/d) are an opt-in checkbox and never count in the required checks.
- Bump the build label to `phase-1k` in run logs, map exports and bot reports.

## 4. Character tab: effective column after a paste
- After any change (Data paste, Undo, preset, character or environment switch, editing a field), recompute the effective column for every key. It must match `effective` in the run log exactly.
- Show the full value on hover. Don't cut it to "0 × c…".

## 5. Edge hiss: warn of skids, not of every turn
The hiss (cue layer 1) should mean **"a skid is coming"**. It shouldn't mean "you're turning hard". Today it starts at `edgeLoad` 0.6 (`edgeHissStart`), plus a demand term (`edgeHissDemand` 0.75, `edgeHissLead`, `edgeHissRateSmooth`). Under the steering cap a full press sits at the limit and never skids, so the hiss fires on every press.
- Change the trigger so the hiss reflects how close the skier is to a **skid** (carve breaking toward `skidStart`), taking `steerCarveCap` into account: a press the cap holds on a clean carve shouldn't hiss. You choose the mechanism; describe it, and expose every number in the config (cosmetic, Visuals/Audio).
- Leave layer 2 (shake) and the camera shake as they are, unless the same fix applies there. Tell me if it does.
- Check it by **replaying my run logs**. The cue is cosmetic, so the final hashes must not change; only the cue values do:

  | Run log (final hash) | Config | Skids | Target |
  |---|---|---|---|
  | v20-r20 `32a6f3ed` | cap 1.2 | 0 | hiss on < 10% of turning time (today 5.93 s) |
  | v17-r14 `827aeed5` | cap 1.2 | 0 | hiss on < 10% of turning time (today 6.13 s) |
  | v14-r28 `07ef5843` | cap 1.2 | 0 | hiss on ~0 s (today 3.15 s; slip never passed `slipLo`) |
  | v20-r20 `9e3ecf49` | default (cap 0) | 4 | every skid warned ≥ 0.3 s ahead (today 0.33–0.44 s) |

  All four runs: Slalom ladder `54542a7d`, Base, Packed, 120 Hz. Rebuild each run from its segment spawn and these input rows (`[tick, turn, crouch]`, held until the next row). Check the final hash first, then report hiss time and leads per run:
  - v20-r20, cap 1.2, spawn x 0, z 2640, speed 20, end tick 1169: `[1,-1,0],[14,0,0],[62,-1,0],[150,0,0],[254,-1,0],[266,0,0],[298,1,0],[410,0,0],[502,-1,0],[614,0,0],[730,1,0],[846,0,0],[950,-1,0],[1034,0,0]`
  - v17-r14, cap 1.2, spawn x 0, z 1770, speed 17, end tick 1501: `[1,-1,0],[14,0,0],[49,-1,0],[57,0,0],[90,-1,0],[158,0,0],[198,-1,0],[226,0,0],[381,1,0],[482,0,0],[554,1,0],[562,0,0],[670,-1,0],[790,0,0],[838,1,0],[845,0,0],[890,1,0],[902,0,0],[957,1,0],[1058,0,0],[1098,-1,0],[1106,0,0],[1162,-1,0],[1174,0,0],[1294,-1,0],[1374,0,0]`
  - v14-r28, cap 1.2, spawn x 0, z 30, speed 14, end tick 1552: `[1,-1,0],[14,0,0],[110,-1,0],[154,0,0],[233,-1,0],[242,0,0],[422,1,0],[478,0,0],[697,-1,0],[757,0,0],[837,1,0],[845,0,0],[1009,1,0],[1061,0,0],[1153,-1,0],[1165,0,0],[1329,-1,0],[1345,0,0]`
  - v20-r20, default, spawn x 0, z 2640, speed 20, end tick 1429: `[1,-1,0],[13,0,0],[57,-1,0],[122,0,0],[189,1,0],[201,0,0],[249,1,0],[261,0,0],[345,1,0],[398,0,0],[461,-1,0],[470,0,0],[574,-1,0],[645,0,0],[717,1,0],[725,0,0],[761,1,0],[777,0,0],[821,1,0],[833,0,0],[901,1,0],[962,0,0],[1022,-1,0],[1034,0,0],[1097,-1,0],[1109,0,0],[1154,-1,0],[1178,0,0],[1265,-1,0],[1278,0,0]`

  If a final hash doesn't match, say so and still report the cue numbers.

## 6. Checks
- **Frozen terrain:** with the Slalom ladder loaded, pasting `{"steerRamp": 0.5}`, `{"steerCarveCap": 1.2}`, `{"carveGrip": 15}`, switching to every built-in character, and switching environment all leave the map hash at `54542a7d` and the pitches unchanged. The same for every other test map, with its own hash.
- **Recalibrate:** under the default config it reproduces today's pitches (no hash change); it asks before applying.
- **Scripted carver:** with `{"steerCarveCap": 1.2, "steerRamp": 0.5}`, it passes 5/5 without skidding in every Slalom ladder C cell, or report each cell it fails and why.
- **Runner:** a run over all test maps × built-in characters × levels 1 and 3 includes Tempo ladder and Arc track cells; the report says build `phase-1k`; custom characters appear only when ticked.
- **Panel:** after pasting `{"steerCarveCap": 1.2}` with Base, the effective column shows 1.2, equal to the run log.
- **Hiss:** the table in §5.
- **No regression:** with the default config, all existing sim hashes and replays are unchanged (§§1, 3, 4, 5 don't touch the sim; §2 changes only scripted runs). All existing checks pass.

## Report after building
- Your answers to §1 (how calibration worked, and whether the runner recalibrated per variant).
- The frozen pitch per row and the hash for every test map.
- The Slalom ladder scripted grid under the default config, and under `{"steerCarveCap": 1.2, "steerRamp": 0.5}`.
- The new hiss mechanism, its config keys and defaults, and the replay table from §5.

## Out of scope
Changing any default config (cap and ramp stay 0 and 0.1 until I decide), bot technique (carry-aware release, aiming below the limit, a level 2 search that brakes), characters, and new maps.

## Done when
I paste `{"steerCarveCap": 1.2, "steerRamp": 0.5}`, ride v14-r28, and the hill is the same hill as without the paste. The runner covers all five test maps with only built-in characters by default. The Character tab shows what the sim uses. The hiss stays quiet on clean carves and still warns me before a real skid.
