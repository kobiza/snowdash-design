# Swish Run — World Look W2b: Smooth Snow Shading, a Sun per Light Preset, and Colour Keys

This prompt is self-contained. Build on the latest published build (`phase-2f`, or `w1` if that one is published first; the two don't touch the same code). Build label: `w2b`.

**One job: the light and colour of the world.**
- Turn off the striped relief bands and put the sun in front of the rider.
- Give each light preset its own sun.
- Add tuning keys for the colours that today are baked in: sunlit snow, shade, sky and course nets.

Rendering only: no change to the sim, physics, bots, maps, cameras, effects, the HUD or checks' ride hashes.

## Why
We are working on the "world look": the course should read as a slope inside a landscape. We tried the light keys from a high camera, about 40° down (`camDist` 8, `camHeight` 12, `camMinDist` 6, `camMinHeight` 8, `camLookTime` 0.3, `camFov` 50, `camSpeedDist` 0, `camSpeedHeight` 0). The shots were on Skill Run (rollers, trees, control gates) and Full 2 (berms), in all three light presets. What we found:

- **The relief shader paints stripes, not hills.** `reliefStrength`, `crestRim` and `groomLines` draw blue and white bands across rollers. Players see "stripes", not terrain rising. With all three at 0 and the sun in front of the camera (`sunAzimuthShift` 180), rollers and berms get soft light-to-shade gradients and read as shapes. Late afternoon and morning look clearly better. The player approved this look.
- **Midday goes flat.** Its sun is high, and nothing shapes the snow. No global key fixes it. Lowering the sun for all presets (`sunElevationShift` −10 with the sun in front) puts almost the whole course of the other presets into blue shade, which is too dark. A side sun (azimuth shift 90–120) throws long tree shadows across the course. Each preset needs its own sun.
- **Colours with no key:**
  - The sunlit snow colour is baked into each preset (cream / peach in late afternoon), and it is the main reason "everything is cream".
  - There is no key for the shade tint (how blue-violet), the sky colour or saturation, or the colour of the orange course nets.
  - The nets are still the most saturated thing in most frames, above the gates.
  - Of the existing keys, `skyLight` low turns the shade grey, which looks like gravel, and `sunStrength` high washes the snow out. Neither can stand in for a tint.

## 1. New defaults (firm values)
Set these existing `kind: cosmetic` keys in Tune › Display › Visuals. Keep the shader code; only the defaults change.

| Key | Old default | New default |
|---|---|---|
| `reliefStrength` | (today's) | **0** |
| `crestRim` | (today's) | **0** |
| `groomLines` | (today's) | **0** |

The sun's direction moves into the per-preset keys of §2. With the new defaults, morning and late afternoon must look the same as today's build with `sunAzimuthShift` 180 and the three keys above at 0. Midday starts the same way. We'll tune it with the keys afterwards.

## 2. A sun per light preset, relative to the course
1. **The sun's direction is defined relative to the map's own downhill direction:** the average direction from the start to the finish, one fixed direction per map, never changing during a run. "Azimuth 0" means the sun is behind the rider (behind the camera), and "180" means in front of the rider, ahead and low. Tell us how the sun direction works today: fixed in world space, or already relative to the map?
2. New cosmetic keys, per preset:
   - `sunElevMorning`, `sunElevMidday`, `sunElevLate`: the sun's height above the horizon, in degrees, range 5–80.
   - `sunAzMorning`, `sunAzMidday`, `sunAzLate`: the azimuth relative to the course, in degrees, range 0–360, as defined above.
   - Defaults:
     - Elevation: each preset's elevation today.
     - Azimuth: the direction that reproduces today's look with `sunAzimuthShift` 180 on Skill Run and Full 2.
   - Report the default numbers you set.
3. The existing `sunElevationShift` and `sunAzimuthShift` stay as offsets on top of the preset's own values, with default **0**.
4. Shadows, shading and sky (the sun's glow, if any) all use the same sun.

## 3. Colour keys (defaults = today's look)
New cosmetic keys, each with a range, a unit and a description.
- **Colour format:** if the cosmetic key system supports colour values (hex), use them. If it doesn't, give each colour three numeric keys: `…Hue` 0–360, `…Sat` 0–1 and `…Light` 0–1. Say which you chose.

**Per preset** (suffix `Morning` / `Midday` / `Late`, as the existing `reliefMorning` / `reliefMidday` / `reliefLate` keys do):
1. `snowSunTint…`: the colour of sunlit snow.
2. `snowShadeTint…`: the colour that snow in shade (sun-facing away or in a cast shadow) moves toward.
3. `shadeStrength…`: how far shaded snow moves toward that tint, 0–1.
   - Contrast must come from the tint's hue and saturation, not from turning grey. At the default it matches today.
4. `skyTop…` and `skyHorizon…`: the sky gradient.
5. `skySat…`: a saturation multiplier for the whole sky, 0–1.5, default 1.

**Global:**
6. `netTint`: the colour of the course nets and fences.
7. `netSat`: a saturation multiplier for the nets, 0–1.5, default 1. Gates and poles must keep their own colours.

**Defaults reproduce today's look:** for each of these keys, measure what today's build uses and make that the default. We will choose new values with these keys ourselves, in shot mode and trial links, and send them in a later short prompt.

All new keys must work in `#visual=` trial links and in `swish.visual.shot({values})`. They must appear in `swish.visual.keys()` and in Tune › Display › Visuals, grouped under the preset they belong to (or a "Course nets" group).

## 4. Light measurements in the agent API (`?dev`)
1. Every `swish.visual.shot` result gets `context.sun`: `{ preset, elevDeg, azCourseDeg, azWorldDeg }`. These are the resolved values after offsets: the sun the frame was actually drawn with.
2. New `swish.visual.valueRange({…shot options})`: for one shot, return the luminance (0–1) at the 2nd and 98th percentile and the median, for three pixel groups: snow in sun, snow in shade, and sky. Use your own masks; it's fine if they are approximate. Also return the most saturated 1% of pixels and what they belong to: gates, nets, skier, trees or other.
3. Add both to `swish.help()` and to the UI glossary, under the existing Console › Visual lab entry.

## 5. A check group "Light keys (w2b)"
1. **Defaults:**
   - The three keys from §1 are 0, and `sunElevationShift` and `sunAzimuthShift` are 0.
   - Every new key exists with the range listed.
2. **Each key does something:** for every new key, a shot on Skill Run at 22.0 s (rollers) in its preset, at the default versus at a clearly different value, gives different images.
3. **The sun follows the course:** on Skill Run and on a Maps V2 slalom course with `bend` 25 (the one your check 2f.4 uses), the shot's `context.sun.azCourseDeg` equals the preset's azimuth key at the start and the end of the run. `azWorldDeg` differs between the two maps only if their downhill directions differ.
4. **Same call, same image:** the same `shot` call twice gives the same image.

## Out of scope
- The sim, physics, bots, map geometry, checks' ride hashes, and every config key except the visual keys above.
- Cameras, effects, the HUD, the rider, gate and pole colours.
- New terrain marks such as dye lines on jump lips: that's a later package.

## Done when
- The defaults in §1 and §2 are set, and their values are reported.
- Morning and late afternoon look like today's build with `sunAzimuthShift` 180 and the relief keys at 0. Prove it with a shot pair from the old and new build at Skill Run 22.0 s and Full 2 42.0 s, or say why that isn't possible.
- Every key in §2 and §3 exists, changes the image, and works in shots and trial links.
- `context.sun` and `valueRange` work and are listed in `swish.help()` and the glossary.
- The check group "Light keys (w2b)" passes.
- Every ride hash is the same as on the build before this change (Node and the core suite).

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
