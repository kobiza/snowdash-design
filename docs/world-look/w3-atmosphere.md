# Swish Run — World look W3: falling snow, tilt-shift and a softer sky

This prompt is self-contained. Build on the latest published build (`w2e1`). Build label: **`w3`**. Display only: no physics change, every map, ride and sim hash stays the same.

## Why
- The look we're after (style guide): white snow in the sun, blue-violet shade, and atmosphere from falling snow, a light tilt-shift blur and valley haze. Valley haze (`horizonHaze`) and a vignette (`vignette`) already exist. Falling snow and tilt-shift don't.
- With the closer camera from W2e, the sky shows more often (at crests and in the air). At midday its top is a strong saturated blue (`skyTopMiddaySat` 0.767) that stands out as a flat blue band above the pale mountains. Claude's lab on `w2e1` (Jumps & landings `b24-22`, t 2.8, all three light presets) found that saturation ~0.6 and a lighter top read calmer and closer to the snow world.
- Falling snow also helps the feeling of speed: flakes that live in the world stream past the camera faster when the rider is fast. Racing games use exactly this kind of "optic flow".

## 1. Falling snow (new)
Light snowflakes in a volume around the camera (about 30 m around it), living in **world space**: they fall and drift in the world, and the camera moves through them. At speed they stream past, and when standing they just fall.
- Small soft white flakes. Each flake is a small billboard, round or slightly irregular, with no texture needed. Size varies ±40%. They fade with distance and near the camera, so no flake fills the screen.
- Flakes fade out inside a small radius around the rider, so the rider is never hidden.
- The volume recycles flakes (wrapping around the camera). There is no growing particle count.
- Deterministic in shots: for the same ride, tick and keys, `swish.visual.shot` gives the same image (seeded per shot, as other effects already are).
- High and medium quality only. Off on low.

Keys (Visual lab, group Visuals; in `swish.visual.keys()` and the glossary):

| Key | Default | Range | What |
|---|---|---|---|
| `snowfall` | 0.35 | 0–1 | Density (0 = off). 1 = a heavy snowfall |
| `snowfallSize` | 1 | 0.3–3 | Flake size factor (base ≈ 3 cm) |
| `snowfallSpeed` | 1.2 | 0.2–4 | Fall speed, m/s |
| `snowfallDrift` | 0.3 | 0–1 | Sideways wind drift, steady across the map |

## 2. Tilt-shift (new)
A light depth-of-field look: soft blur in a band at the top and the bottom of the frame, with the middle sharp.
- The sharp middle band is centred between the rider and the course ahead. **Gates, poles and the next 3 course features must stay sharp.** The top blur may only touch what lies above the farthest visible part of the course: mountains and sky. The bottom blur covers only the near snow below the rider.
- Smooth ramps between sharp and blurred, with no visible edge.
- High quality only. Off on medium and low.

| Key | Default | Range | What |
|---|---|---|---|
| `tiltShift` | 0.35 | 0–1 | Blur strength (0 = off) |
| `tiltShiftTop` | 0.18 | 0–0.4 | Share of the frame height blurred at the top, above the course |
| `tiltShiftBottom` | 0.12 | 0–0.4 | Share of the frame height blurred at the bottom |

## 3. New defaults for existing keys
| Key | Old | New |
|---|---|---|
| `vignette` | 0.3 | 0.4 |
| `skySatMorning` | 1 | 0.6 |
| `skyTopMorningLight` | 0.435 | 0.58 |
| `skySatMidday` | 1 | 0.6 |
| `skyTopMiddayLight` | 0.471 | 0.6 |
| `skySatLate` | 1 | 0.7 |
| `skyTopLateLight` | 0.359 | 0.5 |

A saved tuning that still holds the old defaults moves to the new ones, as in W2e. A value the player set stays.

## 4. Check group "Atmosphere (w3)"
1. All defaults equal the tables above.
2. With `snowfall` 0, `tiltShift` 0 and the 7 old values from §3, a shot equals the `w2e1` image for the same ride and tick. Use Jumps & landings `b24-22`, default scripted ride, t 2.8, midday.
3. Snowfall is deterministic: two shots of the same ride, tick and keys give identical images. Snowfall 0.35 changes the image against snowfall 0. Snowfall never covers the rider: the pixels of the rider's screen box are identical with snowfall 0.35 and 0.
4. Tilt-shift keeps the course sharp: on Slalom ladder or `v2-slalom` at a tick where at least 3 gates are in view, the sharpness of each gate's screen box with `tiltShift` 0.35 is at least 90% of its sharpness with `tiltShift` 0. Use the variance of a Laplacian, or any fair sharpness measure; say which.
5. FPS: `swish.visual.perf` on high on Skill Run is within 3% of the same measure with `snowfall` 0 and `tiltShift` 0. Report both.
6. Sim and ride hashes unchanged: the 7 level map hashes, plus scripted rides on `b24-22` and `v2-slalom`, end on the same final hash as before.

Also, in the existing group "Air cues (w2e)", item 3: lower the puff bar from 1.5% to 1.2% of the frame. Claude measured 1.38% on `w2e1`, which reads well as a puff, and bigger turns into fog. Run that item with snowfall 0 and tilt-shift 0 so the new effects don't count as puff pixels.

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
