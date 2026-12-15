# World Look: pre-release graphics project

Status: plan draft, 2026-12-07 (updated 2026-12-10: package types, scenery-only decision). Nothing sent yet. Visual pass 2 is closed (user, 2026-12-08); all world graphics work continues here. Handoff: `docs/handoff/2-world-look.md`.

Goal: make the world (snow surface, terrain, rocks, trees, backgrounds, atmosphere) look as rich as the reference, without hurting readability at speed or FPS. Characters and animation are a separate project (`docs/rider-look/`, visual pass 3.x).

Reference: *Lonely Mountains: Snow Riders* (gameplay video https://www.youtube.com/watch?v=SWDmBK3uGx0, frames in `docs/screens/terrain-compare-2026-12-07/lm-*.png|jpg`). Our build at the same date: `ours-*.jpg` in the same folder (Slalom ladder and Rollers in Free ride). We take the approach only, never their assets or exact look (see `style-guide.md`).

**`docs/screens/` is gitignored**, so these frames exist only on the user's Mac. If they are missing: the `lm-*` frames are YouTube screenshots (with the streamer's webcam in a corner) of a high camera looking down on a snowy slope: white snow, deep blue-violet shade, big grey faceted rocks with snow on top, dark and snowy pines in groups, a frozen stream, falling snow. The `ours-*` frames show a low chase camera with half the frame in a saturated blue sky, cream snow almost everywhere, perfect cream pyramid mountains, single green cones spread evenly, and orange nets along the whole course. The gap list below is the written record of the comparison.

## How we work

- **One package = one visible change** that can be closed on its own: send the prompt, Claude verifies on the published build, the user looks, and we accept, retune or roll back. Only then do we send the next one.
- **Rendering only** in every package unless it says otherwise. Sim, physics, bots and checks stay the same, with identical hashes (`swish.checks()`, T1).
- Every new look value is a `kind: cosmetic` key in `Tune › Visuals`, so Claude can try variants with `#visual=` trial links and the visual lab before asking for a new build.
- **Fixed shot set** (package W0): the same frames are taken before and after every package, in all three light presets, plus an FPS sample. A package is accepted from the side-by-side, not from the AI's report.
- Prompts for this project live in this folder as `w<n>-<slug>.md` and are listed in `docs/queue.md` under their own section.
- Before any prompt, try the look with the existing keys first (`swish.visual.keys()` lists them). Write a prompt only for what no key can do, and ask the AI for 2–3 structural variants behind one choice key when the shape itself is in question (this is how `swishStyle` dots / sheet / clumps was settled in visual pass 2.3).

## Tools (visual lab, built in visual pass 2.3)

All behind `?dev` on the published build. Check `swish.help()` for the exact options, they may have grown since.
- `swish.visual.keys()`: every cosmetic key (Visuals and Camera) with default, current, range, unit, description.
- `swish.visual.shot({map, segment, character, light, quality, ride, at, values, width, height, hud})`: one rendered frame. `light` is morning / midday / late-afternoon; `ride` is `carve`, `light-carve`, `skid`, `{runLog}` (and other scripted rides added later, such as Rollers). Cosmetic values apply to that shot only; physics keys are rejected. `hud` defaults to false. Same call, same image.
- `swish.visual.sheet(...)`: a labelled contact sheet, e.g. `vary: {key: [a, b, c], light: [...]}`. Cells are small: crop around the skier or the area you judge.
- `swish.visual.perf({seconds, ...})`: real-time FPS (mean, min, p5), frame times, fx, draw calls, triangles, pixel ratio. `throttled: true` means a hidden tab, numbers worthless.
- `swish.visual.apply(values, {apply: true})`: writes to My current tuning. Avoid; use trial links.
- `swish.visual.surfaceGap({map, x, z})` (bug 3): drawn snow vs. sim snow.
- Links: `?shot&map=…&seg=…&light=1|2|3&ride=…&at=…&q=1` for a still; `?dev#visual=<url-encoded JSON>` is a trial link the user rides without saving anything.
- **Measure FPS in the user's Chrome (Claude in Chrome), not in the app's built-in browser pane.** At its default responsive size the pane locks at exactly 33.3 ms/frame, which is not the game (`automated-testing.md` troubleshooting). Reference: 118–120 FPS on high at a full 3456×1814 canvas on the user's M2 Pro, 120 Hz.
- The game draws in a fixed 16:9 frame (phase 1n): vertical FOV `camFov` 55°, +`camFovMaxAdd` up to 20 at speed, render budget 8.3 MP. Shots and perf are comparable across screens.

## Lessons from visual pass 2 (keep)

- **Light alone can't make 1.5 m rollers readable without making the snow dull** (visual pass 2.4 trials, 2026-12-03): a lower sun with less fill showed the crests but turned the course grey and showed a checker pattern. Terrain shape needs its own cues (curvature shading, crest rim, groomer lines; built in 2.4). Keep this in mind for W2: palette changes must not undo relief readability.
- **Dark makes snow look like gravel.** Darkening spray or snow pushes it toward grey stones. Contrast should come from a cool blue-violet shaded side, not from grey.
- **Shadows under effects must stay subtle** (user, 2026-12-03: the swish shadow stood out too much). A shadow helps white read against white; it is never an object of its own.
- The AI's report is not verification: twice the published build was still the previous one. Check `swish.info()` and the defaults before judging.

## Gaps found (2026-12-07 comparison)

1. Camera: theirs is high and looks down at ~45°, so the ground fills the frame. Ours is a low chase camera with half the frame in sky.
2. Value contrast: theirs has white snow, strong blue-violet shade and real darks (rocks, forest). Ours is cream almost everywhere.
3. Terrain: drifts, cornices, gullies and a natural route. Ours is a flat plane and a straight corridor.
4. Rocks: everywhere in theirs, faceted, with snow caps on the flat faces. Almost none in ours.
5. Vegetation: theirs has varied snowy and green pines, dead trees, logs, bushes and grass tufts, in clusters. Ours has one green cone, spread evenly.
6. Ground contact: their objects sink into the snow with mounds or wells around them. Ours sit on the plane.
7. Course edges: theirs are natural (forest, rock, cliffs). Ours are continuous orange nets.
8. Background: ours are perfect cream pyramids. Theirs (where visible) are rocky ridges in depth layers.
9. Atmosphere: they have falling snow, tilt-shift blur, vignette and valley haze. Everything in ours is sharp, and the sky is very saturated.
10. Set pieces: frozen lakes, streams, bridges and cabins give each segment a sense of place.

## Packages

Type: **graphics** = rendering only, identical hashes. **camera** = presentation that changes what the rider sees ahead, no sim change. **world-building** = per-map layout or terrain decisions; goes through `map-building.md` and a design talk before a prompt.

| # | Package | Type | Prompt? | Depends on | Closes gaps |
|---|---|---|---|---|---|
| W0 | Shot set and "before" baseline | graphics (tool) | no (Claude, existing visual lab) | – | – |
| W1 | Camera trial | camera | no (existing `cam*` keys, trial links) | W0 | 1 |
| W2 | Palette and light | graphics | maybe (tuning first, a prompt only if keys are missing) | W0 | 2 |
| W3 | Atmosphere | graphics | yes | W2 | 9 |
| W4 | Background mountains | graphics | yes | W2 | 8 |
| W5 | Rock kit + snow contact | graphics (scenery only, decided 2026-12-10) | yes | W2 | 4, 6 |
| W6 | Vegetation kit | graphics (scenery only, decided 2026-12-10) | yes | W5 | 5, 6 |
| W7 | Scatter and clustering | world-building (placement rules; no collision) | yes | W5, W6 | 4, 5 |
| W8 | Natural course edges | world-building (touches maps; may change the ride and hashes) | yes | W7 | 7 |
| W9 | Off-course terrain shaping | world-building (terrain outside the corridor; must pass "Drawn snow = sim snow", see bug 3) | yes | W7 | 3 |
| W10 | Set pieces | world-building + graphics | later / after release | W9 | 10 |

### W0: Shot set and baseline
Re-planned 2026-12-13 for the competition-course focus (decisions above). The shot set is taken on the two full runs, not on the test ladders, because the full runs are what we dress. Status: **captured 2026-12-13 on `phase-2f`** (24 images, 8 perf samples). Exact calls, `at` times, hashes and perf: [`w0-shots.md`](w0-shots.md). Contact sheet: `docs/screens/world-look/before/w0-before-sheet.jpg` (local). Waiting for the user to see the sheet.

Frames (all with the scripted rider, `ride=scripted`, `hud false`, quality high, 1600 × 900):

| id | Map · moment | What it judges |
|---|---|---|
| S1 | Skill Run · just after the start, first `rhythm` gates ahead | first impression; sky vs. ground share; gate saturation |
| S2 | Skill Run · mid `rhythm`, between two gates | carve trail and swish on the snow; sun/shade on a groomed slope |
| S3 | Skill Run · `pump`, on a roller crest | relief readability (the visual pass 2.4 lesson) |
| S4 | Skill Run · `kick`, at the top of the jump | sky, horizon and background mountains in view |
| S5 | Skill Run · `canyon`, rider high on a wall | walls, shade, the W1 camera problem |
| S6 | Skill Run · `trees`, at the fork | vegetation, look-ahead through obstacles |
| S7 | Full 2 · `berms`, mid-berm | banked turns, edges, course framing |
| S8 | Skill Run · start area, camera pulled far back (cosmetic `cam*` values for this shot only) | the wide view: how the course sits in the landscape |

- × 3 presets (morning, midday, late afternoon) = 24 images, plus one `swish.visual.perf({seconds: 5})` per frame on late afternoon (8 samples), in the user's Chrome.
- Exact `at` times are pinned at capture from the scripted ride's section entry times (the good-rider times in the phase-2a table are not the scripted rider's), then written here as `?shot` links.
- Images: `docs/screens/world-look/before/<id>-<preset>.png` (local only, gitignored). Links, `at` times, build (`swish.info()`), map hashes and perf numbers: `docs/world-look/w0-shots.md` (in git), so the set can be re-taken after every package.
- Known caveat: shot mode doesn't settle the camera after its skip (bug 3; skier up to 65 px low). The "before" set carries it. If W1 fixes it, S1–S8 are re-taken as a new "before" for W2 onward.
- Done when: `w0-shots.md` has the exact links and numbers, the 24 images are saved, and the user has seen one contact sheet of them.

### W1: Camera trial
- Try 3 framings with the existing keys (`camHeight`, `camDist`, `camFov`, `camMinHeight`, `camLookTime`): current, a little higher and tilted down, and a clearly higher top-down view.
- For each: the W0 shots, plus how many seconds of view ahead remain (design principle 11), checked at speed on Tempo ladder.
- The user rides each one as a trial link. Decision: which framing we design the world for. It sets the order of W4 versus W5–W7.
- **Must fix in this package: the camera loses the skier on walls** (found in bug 3, 2026-12-07). In the Wall lab canyon `cn20` at σ 1, the default camera aims at the snow `camLookTime` (1.7 s) ahead, which sits up on the far wall as the rider swings across the pipe. At 11.7 s the skis are cut off at the bottom of the frame, and at 16.7 s and 18.9 s the skier is off-screen. The terrain doesn't hide the skier: the line from the camera to the skier stays ≥ 0.3 m clear of the snow.
  - Rule for every framing we try: the skier stays inside the frame (a safe box, not just "on screen") on every map, including walls, bowls and the canyon. The aim follows the rider's own line, not the snow straight ahead.
  - Test rides: `cn20` σ 1 no keys (11.7 / 16.7 / 18.9 s), `sb26` at 26 and 30 m/s, Berms fe26-45, plus the W0 shots.
  - Open from bug 3: the platform AI saw the live preview put the skier ~90 px lower than its Node camera model, cause unknown. Find it before tuning the aim. What the AI found (bug 3 close-out):
    - Shot mode skips ahead without resetting the camera, then plays the last 0.5 s with frames capped at 1/60 s, so the camera is still catching up when the frame freezes. That puts the skier up to 65 px lower. It happens in shots only and explains part of the gap at most.
    - The Node model (framing offset and speed widening included, 1280 × 720 assumed) keeps the head at 510–571 px at 16.7–19.2 s, but the live shots show no skier. Compare next: the preview's ~1 fps rendering, and the real canvas size and shape.
    - Fix shot mode as part of W0/W1: reset (or settle) the camera after the skip, so shots show what a player sees.
  - Picture that worked for the bug-3 still: `?shot&map=wall-lab&seg=cn20&ride=scripted&at=19.23&q=1&cfg={"surfaceSteer":1}&visual={"camFrame":0,"camLookTime":0.5}`.
- Done when: a framing is chosen, written into `style-guide.md` §8, and set as the default (or kept as it is).

#### W1 plan (2026-12-13, proposed, waiting for the user's yes to run)

Context from the decisions above: competition gameplay, the course inside a landscape. So the camera has to keep the 2.5–3 s view ahead at race speed **and** show more ground and surroundings than today (W0: half of every frame is sky). W0's S8 showed the existing keys, even at their maximums, give only a slightly higher chase view when `camLookTime` stays at 1.7 s, because the aim point is far ahead.

**Step 1: lab trial (Claude, no build).** Three framings, starting values to be tuned in the lab before anything is shown:

| | Framing | Starting values (cosmetic keys) |
|---|---|---|
| A | Current chase | defaults: `camDist` 7.5, `camHeight` 3.6, `camMinDist` 4.5, `camMinHeight` 2.2, `camLookTime` 1.7, `camFov` 55 |
| B | Higher chase, tilted down | `camDist` 9, `camHeight` 5.5, `camMinHeight` 3.5, `camLookTime` 1.2, `camFov` 55 |
| C | High, ~40° down (Snow Riders-like) | `camDist` 10, `camHeight` 9, `camMinDist` 8, `camMinHeight` 7, `camLookTime` 0.6, `camFov` 50, `camSpeedDist` 0, `camSpeedHeight` 0 |

For each framing, measured on the published build:
1. **W0 shots** S1–S8, late afternoon (one contact sheet, A/B/C side by side; crops around the skier).
2. **View ahead (principle 11):** on Tempo ladder's steepest row and on Skill Run `control` (~20 m/s), at a moment t, is the gate the rider passes at t + 2.5 s and t + 3 s inside the frame and readable (its flags clearly visible when zoomed to the in-game size)? Report the largest k (in 0.5 s steps) that passes. Measured by eye on shots at t, using the run's `gatePassed` times.
3. **Safe box:** the skier stays inside the middle 60% of the width and between 35% and 85% of the height. Rides: Wall lab `cn20` σ 1 no keys at 11.7 / 16.7 / 18.9 s, `sb26` at 26 and 30 m/s (apex and exit), Full 2 `berms` deepest points, Skill Run `kick` in the air. Expected: all three framings fail on `cn20` (the aim bug), which is step 2's job.
4. **Speed feel:** one `perf`-free short ride clip is not possible in shots, so the user judges this in step 1's trial links.

Output to the user: one contact sheet, a table (view ahead in s, safe-box pass/fail per ride), Claude's recommendation, and three `?dev#visual=` trial links on Skill Run to ride. **The user picks** A, B, C or "between B and C".

#### W1 step 1 results (2026-12-13, Claude in the user's Chrome, `phase-2f`)

Rides: scripted, Built-in defaults via `ride: 'runLog'` (as W0). Contact sheet (late afternoon, safe box drawn in green): `docs/screens/world-look/w1/w1-camera-trial-sheet.jpg` (local).

Framings after lab tuning (the starting B and C were too close to A and still showed the horizon, because `camLookTime` sets the pitch):

| | Values (cosmetic) | Trial link |
|---|---|---|
| A | defaults | `?dev` (no trial) |
| B | `camDist` 10, `camHeight` 7.5, `camMinDist` 6, `camMinHeight` 5, `camLookTime` 0.8, `camSpeedHeight` 0 | `?dev#visual=%7B%22camDist%22%3A10%2C%22camHeight%22%3A7.5%2C%22camMinDist%22%3A6%2C%22camMinHeight%22%3A5%2C%22camLookTime%22%3A0.8%2C%22camSpeedHeight%22%3A0%7D` |
| C | `camDist` 8, `camHeight` 12, `camMinDist` 6, `camMinHeight` 8, `camLookTime` 0.3, `camFov` 50, `camSpeedDist` 0, `camSpeedHeight` 0 | `?dev#visual=%7B%22camDist%22%3A8%2C%22camHeight%22%3A12%2C%22camMinDist%22%3A6%2C%22camMinHeight%22%3A8%2C%22camLookTime%22%3A0.3%2C%22camFov%22%3A50%2C%22camSpeedDist%22%3A0%2C%22camSpeedHeight%22%3A0%7D` |

The trial link ignores `&map=`; pick Skill Run under Maps (M). The button shows "Trial · N changes"; nothing is saved.

What each framing shows:

| Check | A current | B higher chase | C high ~40° |
|---|---|---|---|
| Sky share (W0 frames) | ~45–50% | ~25–35% | ~0–10% (no horizon on most frames) |
| Rollers readable (S3) | no | faint stripes | **yes, clear stripes** |
| Berms read as shapes (S7) | weak | medium | **clear** |
| Trees fork (S6) | one side only | partial | **whole fork and the gates beyond** |
| View ahead, Skill Run `control` at 19.6 m/s (t 54.0) | +1.4 s gate large, **+3.0 s gate small but readable**, +4.6 s tiny | like A | +1.4 s, **+3.0 s clearly readable (bigger than A)**, +4.6 s readable |
| View ahead, Tempo `t23-1.3` at 22.6 m/s | gates ahead visible, small | – | gates ahead visible, a bit clearer | 
| Safe box: Skill Run `kick` in the air | pass | pass | pass |
| Safe box: Full 2 berms (42 s, 47 s) | pass | **fail** (skier at / below the bottom edge) | pass |
| Safe box: Wall lab `cn20` σ 1 (11.7 / 16.7 / 18.9 s) | pass, at the bottom edge | pass | pass |
| Safe box: `sb26` 26 m/s apex (5.4 s), 30 m/s apex (4.9 s) | edge / cut at the bottom | **skier off-screen** | **skier off-screen** |
| Skier size | large | medium | small |

Notes:
- **`cn20` no longer loses the skier** in shots on `phase-2f` (bug 3 saw it off-screen at 16.7 and 18.9 s). The wall problem now shows on `sb26` at the apex instead, worst in B and C.
- On `t23-1.3` the scripted rider misses gates from 2.3 s on at defaults (rides off its line at ~25 m/s), so the camera looks sideways there; Tempo is a weak view-ahead test until a better ride is used.
- Shot mode's camera settle bug (up to 65 px low) may push all "bottom edge" results down a little. Step 2 fixes it; re-check then.
- Not judged: speed feel (higher cameras usually feel slower) and how the small skier in C reads the swish and the rider look. The user judges both by riding.

**Picked: C (user, 2026-12-13).** Claude's recommendation was **C**, or a step toward B from C (e.g. `camHeight` 10). It turns the frame from sky into landscape, makes rollers and berms readable for the first time (the problem visual pass 2.4 couldn't solve with light), and gives at least as much readable view ahead as A. B is the worst of the three: it loses A's large skier and still fails the berms. C needs step 2's aim fix for walls.

**Step 2: prompt [`w1-camera-aim.md`](w1-camera-aim.md)** (written 2026-12-13, not run). One build that:
- makes the chosen values the defaults;
- **aims along the rider's own line** (velocity over the next `camLookTime`, clamped so the skier stays in the safe box), not at the snow straight ahead, so walls, bowls and the canyon keep the skier framed;
- **settles the camera in shot mode** after the skip (reset to the steady-state pose, or simulate the camera for ≥ 1.5 s before the frame);
- adds to every `swish.visual.shot` result `context.camera` (position, aim point, FOV) and `context.skierBox` (the skier's screen box in 0–1), plus `swish.visual.viewAhead({…shot options})` (seconds until the farthest course point that is in frame and at least N px tall), so later packages measure step 1's numbers without eyeballing;
- keeps every sim hash identical (rendering only).
- Done when: Claude re-runs step 1's table on the new build (all safe-box rides pass, view ahead ≥ 2.5 s on both test courses), the W0 set is re-taken as the new "before", and the user accepts a ride.

### W2: Palette and light
- Whiter sunlit snow (less peach), stronger blue-violet shade, less saturated sky at the top, and a target value range (darkest dark, brightest white) per preset.
- Claude first tries it with the existing preset and visual keys. A prompt only for what has no key.
- Done when: the W0 side-by-side shows clear sun/shade contrast in all three presets, with gates and skier still the most saturated things in the frame.

#### W2 lab results (2026-12-13, Claude in the user's Chrome, `phase-2f`, all shots with camera C)

Tried every existing light key on Full 2 berms (S7), Skill Run rollers (S3), the groomed slope (S2) and the trees (S6), in all three presets:

| Key | Effect from the C view |
|---|---|
| `colorGrade` 0 (from 1) | almost nothing; a touch less warm |
| `skyLight` 0.3 (from 1) | the shade turns **grey**, sunlit snow stays cream: the "gravel" trap, reject |
| `skyLight` 1.6 | everything paler, less shape |
| `sunStrength` 1.8 | sunlit snow washes out to cream-yellow, reject |
| `snowBounce` 0, `aoStrength` 2 | barely visible |
| `horizonHaze` 0 | barely visible (little horizon in view now) |
| **`sunElevationShift` −8 … −10** | **the one that works**: blue-violet shade on the berm faces, stronger roller stripes, longer tree shadows, less peach in late afternoon. −14 makes late afternoon dim; −10 dulls the open slope in morning a little |

- **Candidate W2a: `sunElevationShift` −8** (with camera C). Sheet: `docs/screens/world-look/w2/w2-sun-8-sheet.jpg` (local; each preset now vs. −8 for S2, S3, S6, S7). Trial link (camera C + sun −8): `?dev#visual=%7B%22camDist%22%3A8%2C%22camHeight%22%3A12%2C%22camMinDist%22%3A6%2C%22camMinHeight%22%3A8%2C%22camLookTime%22%3A0.3%2C%22camFov%22%3A50%2C%22camSpeedDist%22%3A0%2C%22camSpeedHeight%22%3A0%2C%22sunElevationShift%22%3A-8%7D`.
- **What no key can do** (needs a small prompt later, W2b): the sunlit snow colour is baked into each preset (cream / peach in late afternoon, the main "everything cream" complaint); there is no key for the shade tint (how blue-violet), the sky colour or saturation, or the net colour. The orange nets are still the most saturated thing in most frames, above the gates. A W2b prompt would add per-preset keys: sunlit snow tint, shade tint and strength, sky top/horizon colour and saturation, and a net colour/saturation key (until W8 replaces most nets). Not written yet.
- **Rollers don't read as hills (user, 2026-12-13):** "it looks like blue and white stripes, you can't see the terrain rising at all". Lab check (sheet `docs/screens/world-look/w2/w2-rollers-read.jpg`, local; camera C, late afternoon):
  - The stripes are the visual pass 2.4 relief shader (`reliefStrength`, `crestRim`, `groomLines`): painted bands, not shape. With them off, Skill Run's rollers **disappear completely**: 0.75 m over a 22.5 m wavelength is a slope change of only ~6°, too small for any light to show from 12 m up (or from the low chase camera, which shows nothing at all).
  - Shader off + low sun from behind the rider (we first wrote "backlit"; wrong, see W2c) (`sunElevationShift` −10, `sunAzimuthShift` 180) gives soft light-to-shade gradients, closer to hills, but on 0.75 m rollers still faint.
  - On the Rollers test map (1.5 and 2.5 m) the same camera shows hills clearly, **mainly because the side fence and the ground beside the course rise and fall with them**: the wavy silhouette at the edge is the strongest height cue, plus soft gradients with the shader off.
  - **User (2026-12-13): the shading with the stripe shader off and a low sun from behind the rider (we first wrote "backlit"; wrong, see W2c) "looks much better".** Next lab step: try `reliefStrength` 0, `crestRim` 0, `groomLines` 0 with a low sun from in front of the camera on all W0 frames and presets (the azimuth is per map direction; check S2, S6 and the berms don't get too dark), then make it W2's candidate instead of sun −8 alone.
  - **Done (2026-12-13), candidate W2c replaces sun −8:** `reliefStrength` 0, `crestRim` 0, `groomLines` 0, `sunAzimuthShift` 180 (on `phase-2f` the sun is fixed in world space; this shift puts it **behind the rider**, about 30° to the side, at the preset's own height, so it lights what the camera sees; we first called it "in front", which was wrong: the w2b AI found it, 2026-12-13). Sheet: `docs/screens/world-look/w2/w2-candidate-sheet.jpg` (local; S2, S3, S6, S7, `control` × 3 presets, now vs. candidate). Trial link (camera C + W2c): `?dev#visual=%7B%22camDist%22%3A8%2C%22camHeight%22%3A12%2C%22camMinDist%22%3A6%2C%22camMinHeight%22%3A8%2C%22camLookTime%22%3A0.3%2C%22camFov%22%3A50%2C%22camSpeedDist%22%3A0%2C%22camSpeedHeight%22%3A0%2C%22reliefStrength%22%3A0%2C%22crestRim%22%3A0%2C%22groomLines%22%3A0%2C%22sunAzimuthShift%22%3A180%7D`.
    - Late afternoon (the default): clearly better. Less peach, cooler snow, soft light-to-shade gradients on rollers, shade on the berm faces, long tree shadows. Morning: good, with a big shade area on the berms. **Midday: flat** (high sun, nothing shapes the snow); no global key fixes it (tried sun −10 and a midday-only relief of 0.5).
    - With the sun lowered as well (−10 at azimuth 180) almost the whole course falls into blue shade: too dark. Azimuth 90–120 throws long tree shadows across the course.
    - Needs per-preset sun direction and height (W2b), so midday can get a lower or side sun of its own. Also note the azimuth is relative to the map; it worked on Skill Run and Full 2 (both run along the same axis); recheck on courses that bend (Maps V2 `bend`).
  - User question (2026-12-13): rows of identical rollers feel forced and have no parallel in real races; maybe an irregular, asymmetric wavy surface instead? Map-design question, discussed in chat; see `map-building.md` if it becomes a rule.
  - So two levers: (1) graphics: replace the stripe bands with smooth shading and trough shade, and make the course edges show the profile (the edge snow and whatever stands on it follow the rollers, in a way you can see from above); (2) map shape: bigger rollers on the real maps, which is a riding-feel and map decision (pump/pop timing), not a graphics one. Open for the user.
- Not done: FPS (light keys don't change draw cost), the W0 S1/S4/S5/S8 frames (mostly sky or walls; re-take after the W1 build).

#### W2b prompt (2026-12-13, user asked)

`w2b-palette-light-keys.md`, label `w2b`, in progress (2026-12-13). Makes W2c the default (relief stripes off; per-preset sun relative to the course: 0 = behind the rider, 180 = ahead; defaults from the AI: elevation morning 27° / midday 50° / late 24°, azimuth 325° / 30° / 32°, i.e. behind the rider, as in the approved look). **After w2b, every saved tuning or trial link with `sunAzimuthShift` 180 (including the W2a/W2c links above) points the sun the other way: drop that key.** Colours: three numeric keys each (hue, sat, light), 52 new keys in four groups, and adds keys for everything W2 found missing: sun height and azimuth per preset (so midday can be fixed), sunlit snow tint, shade tint and strength, sky gradient and saturation per preset, net tint and saturation. Colour defaults keep today's look; after publish Claude tunes the colours and midday with trial links, then a short follow-up prompt sets the chosen defaults. Also adds `context.sun` and `swish.visual.valueRange` (luminance per sun / shade / sky, and what the most saturated pixels are), to measure the W2 "done when" (gates and skier the most saturated things in the frame).

#### W2b verified (2026-12-13, Claude in the user's Chrome; the build also carries W1)

- Defaults look like the W2c candidate in all three presets (sheet `docs/screens/world-look/w2b/w2b-defaults-sheet.jpg`, local; data `w2b-verify-2026-12-13.json`). Midday is still flat, as expected.
- `valueRange` on S2, S3, S6, S7 and `control` × 3 presets (camera C, defaults):

| Measure | Morning | Midday | Late afternoon |
|---|---|---|---|
| Sunlit snow, median luminance | 0.83–0.89 | 0.93 | 0.83–0.89 |
| Shaded snow, median | 0.40–0.45 | 0.44–0.77 | 0.37 |
| Shaded share of the snow | 2–17% | 0.1–0.7% | 1–10% |
| Most saturated 1% | nets / trees | nets (93–100%) | nets / trees |

- No sky in any frame with camera C, so the sky keys matter only in the Locker, at the start and in wide views.
- **Gates are never in the most saturated 1% of pixels**: the W2 "done when" (gates and skier the most saturated things) is not met. The nets win in every frame. First tuning targets: `netSat` down (and/or `netTint`), midday sun (`sunElevMidday` / `sunAzMidday`), then snow tint (less cream at midday, 0.93 luminance), and shade tint.
- FPS unchanged (p5 110–111).

#### W2 tuning 1 on `w2b` (2026-12-13, Claude in the user's Chrome; **approved by the user: "looks good"**, sent as defaults in `w2c-light-defaults.md`; **published and verified on `w2c`, 2026-12-13: 220/220 checks, look matches, W2 closed**)

| Step | Tried | Picked | Why |
|---|---|---|---|
| Nets | `netSat` 1 / .6 / .4 / .25, a wood tint | **`netSat` 0.4** | nets turn brown wood; they leave the most-saturated 1% in every frame; .25 looks the same |
| Midday sun | elev 50 / 35 / 28, az 30 / 60 / 330 | **`sunElevMidday` 35** (az 30) | rollers and berms get shape; shaded share 0.1–0.7% → 0.3–2%; 28 greys the slope, az 330 darkens the berms |
| Sunlit snow | `snowSunTint…Sat` 1 / .6 / .35 / .15 | **Morning .35, Midday .2, Late .4** | peach / cream → white with a little warmth |
| Shade | hue 224–230 → 240 / 252, light, sat | **`snowShadeTint…Hue` 240, `…Light` .8** (all presets) | blue-violet; 252 tints the whole snow pink; light .8 keeps morning's big berm shade from going dark |

- Sheet: `docs/screens/world-look/w2b/w2b-tune-1-sheet.jpg` (local; 5 frames × 3 presets, w2b default vs tuned); data `w2b-tune-1.json`.
- After tuning: sunlit snow median 0.82–0.88 in every preset (midday was 0.93), shade median 0.43–0.53. The most saturated 1% is now **trees** (71–100%), then "other"; nets gone. The gates are still not in it: they're too small to fill 1% of the frame. Trees get their own colours in W6.
- Trial link (build `w2b` or later; camera C is already the default): `?dev#visual=%7B%22netSat%22%3A0.4%2C%22sunElevMidday%22%3A35%2C%22snowSunTintMorningSat%22%3A0.35%2C%22snowSunTintMiddaySat%22%3A0.2%2C%22snowSunTintLateSat%22%3A0.4%2C%22snowShadeTintMorningHue%22%3A240%2C%22snowShadeTintMorningLight%22%3A0.8%2C%22snowShadeTintMiddayHue%22%3A240%2C%22snowShadeTintMiddayLight%22%3A0.8%2C%22snowShadeTintLateHue%22%3A240%2C%22snowShadeTintLateLight%22%3A0.8%7D`
- Not tuned: sky (not in the frame with camera C), `shadeStrength…`. Possible concern: midday snow reads a little lavender overall.

#### Jump lips don't read (user, 2026-12-13, after W2c: "much better"; but on jump hills it isn't clear when the jump moment is)

Lab check from camera C with W2c (Skill Run `kick` at 27.9 / 28.5 / 29.0 / 29.3 s, takeoff 29.36; Jumps & landings `h13-m` and `b20-22` at −1.0 / −0.5 / −0.15 s and in the air):
- **The edge the player sees is not the takeoff.** Skill Run's kicker is a table-top with a 6° lip after a 14–16° in-run (phase 2a report: lip 6°, knuckle to 26° over 11 m, landing to 44°). The lip is only a small kink and doesn't show. The visible "edge" is the end of the deck (the knuckle). At 29.3 s, 0.06 s before takeoff, that edge is still well ahead. A player who times the release on the edge is late. This is rule 1 of `map-building.md` again ("the game's top, not the visible crest"), for kickers.
- **A full-width kicker reads as terrain, not as a jump.** Skill Run's kicker spans the whole course (2a decision 6: no way around), and so do the small hops (`h…`). With no side faces there's no built shape to recognise, only white on white.
- **The big-air ramps (`b…`) read better**: narrow ramps with side faces in shade. But from behind and above, the long landing beyond looks like the ramp going on, so the lip is still hard to place.

Proposed graphics package **W2d: feature markers** (to discuss; after W1, before W5):
1. **Dye lines on lips** (and, in a softer tone, on knuckles): a painted line across the snow at the exact sim lip. Real race and ski-cross courses spray blue dye lines on lips and terrain breaks so racers can read them in flat light, so this fits a competition look. Less saturated than gates, never red (style guide: no hard red line across the course). Key: colour, width, opacity, on/off per feature type.
2. **A crisp lip edge**: a thin sunlit rim on the lip top and the ramp's front face shaded differently from the in-run, so the edge is a silhouette line, not a fade.
3. **Built-snow look for kickers**: smoother, slightly bluer packed snow on the ramp and side faces, so a kicker reads as a built object.
4. **Lip markers at the course edges**: a pair of small marker poles or spruce branches at both ends of each lip (real courses lay spruce branches for depth in flat light). Scenery only, no collision (decision 2026-12-10).
5. The source of truth for where to draw: the map's own feature list (lip z, knuckle z), plus a check that each drawn lip is within 0.3 m of where the sim's takeoff happens on the scripted ride.

Map and physics rules (for `map-building.md`, owned by the map-building task; proposed, not recorded there yet): the lip must kick up clearly relative to the in-run (about +10–15°), end abruptly, and the snow must fall away right after it, so **the first visible edge is the takeoff**. A table deck sits lower than the lip, or starts after a gap. A straight in-run of 2.5–3 s with no gate before a kicker (design principle 11). Kickers narrower than the course with a slower way around, or full width with shaped ends at the fences so the lip shows in silhouette. A check: the sim's takeoff on the scripted ride is within 0.5 m of the lip.

#### W2d plan (2026-12-13; user: "yes, write it" → prompt `w2d-jump-lip-marks.md`, not run; blue-violet dye, knuckle faint, after 2g)

Goal: from camera C, the player sees **where the takeoff is** on every jump, early enough to time the pop (in-run 2.5–3 s, `technique.md`: crouch ~0.5 s before the lip, release at the lip). Graphics only; the kicker shapes themselves change in the map-building task (rule 41, Full 3 v2).

**Source of truth.** Today's map exports don't list kickers (Skill Run's `terrain.generator.features` has only rollers, canyon and walls). Phase 2g adds a `features` list to the export, for Full 3 only. W2d uses the same format (`kicker`: lip, knuckle, landing start) and fills it for **every map with a jump**: Skill Run, Full 2, Full 3, Jumps & landings (hops `h…`, big air `b…`), and any other map with a kicker. Positions come from the sim's own terrain, not the drawing. Order: send 2g first; W2d extends its list. If W2d goes first, it defines the list in the same format.

**What gets drawn** (each behind keys, so we tune after the build without a new prompt):
1. **Lip line:** a dye line across the snow at the lip, following the terrain. Real race and ski-cross courses spray blue dye lines on lips and terrain breaks so racers can read them in flat light. Muted blue-violet, less saturated than the gates, never red. Keys: on/off, H/S/L, width (default ~0.4 m), opacity, a soft sprayed edge.
2. **Knuckle line:** the same, much fainter, or off. It shows the end of the deck and where a too-short jump lands. Default: faint.
3. **Lip edge:** a thin bright rim on the lip top, so the edge reads as a line, not a fade. Strength key.
4. **Lip markers:** a pair of small marker poles or spruce branches at both ends of each lip, just outside the skiing line. Scenery only, no collision (decision 2026-12-10).
5. **Choice key `lipMarkStyle`:** `line` / `line + markers` / `markers` / `off`, so we can compare styles from the same build.

**Checks (for the prompt):**
- Every drawn lip is within 0.3 m (along the course) of where the scripted ride takes off.
- Ride hashes and map hashes are unchanged.
- From camera C on the scripted ride, the lip line is in frame and at least N px wide (at 1600×900) from 2.5 s before takeoff. This extends `viewAhead` to features.

**Shot set for W2d (before / after):**

| Shot | Map | When |
|---|---|---|
| J1 | Skill Run `kick` | takeoff −2.5, −1.0 and −0.3 s |
| J2 | Full 2 `kick` | takeoff −2.5, −1.0 and −0.3 s |
| J3 | Jumps & landings `h13-m` (small, full width) | takeoff −1.0 and −0.3 s |
| J4 | Jumps & landings `b20-22` (big ramp) | takeoff −1.0 and −0.3 s |

All in late afternoon, plus midday (flattest light). The "before" can be taken now on `w2c`.

**Not in W2d:**
- The built-snow look for kickers (smoother, bluer ramp faces): later, if the lines aren't enough.
- Roll crests and breakovers: same mechanism, a later step once Full 3 exists.
- Changing any kicker's shape.

**Open for the user:**
- The dye colour: blue-violet (the real-course look) or another colour?
- Whether to mark the knuckle at all.
- W2d after 2g (recommended), or before.

#### W2e: Air cues (user, 2026-12-13, via the map-building session; planned next to W2d)

User: on big jumps, from the high camera "you can't really see that the character is in the air; it looks pretty similar when it jumps and when it doesn't."

Why:
- A well-calibrated big jump flies almost parallel to its landing (map-building rule 33), so the rider is mostly only 1–3 m above the snow, even on a 30 m jump.
- The ~40° camera turns that height into a small shift forward on screen, not "up".
- In the air and on the snow, the shadow, trail and pose may look the same.

Levers to test (graphics first, cheapest first):
1. **Contact shadow straight down** under the rider (vertical, not from the sun), sharp, fading with height. From above, the gap between rider and shadow is the strongest height cue.
2. **The trail breaks at takeoff:** the carve groove and spray stop in the air, and a snow puff marks touchdown.
3. **An air pose:** skis lifted, a deeper tuck, maybe a grab (rider-look project; it touches pose recording 3.2).
4. **A slight camera pull-back or lift during long air** (camera; must keep the W1 safe box).
5. **Sound:** the hiss stops and wind starts.

Map side (map-building session): a flat table deck under the start of the flight shows more gap than a landing that falls with the rider. Kicker lab notes which cell reads "in the air" best.

Plan:
- **Lab first:** find which existing keys touch the shadow, trail and camera (`swish.visual.keys()`), and take ground vs air shots at matching points on Jumps & landings `b20-22` and `b24-22` and on Skill Run `kick`.
- **Then a prompt** for what's missing, judged together with W2d on Kicker lab.
- Not started; needs the user's yes to run the lab.

**Kicker lab** (`kicker-lab`, recorded in the `map-building.md` catalog 2026-12-13, user approved the 4-cell version; build prompt not written yet; planned after phase 2g):
- Cells, all at 18 m/s: A18 (the rule-41 kicker), B-soft, B-full, B-today.
- The scripted flight in each cell is ~1.2–1.5 s.
- The export carries `features` in the W2d kicker format.

**Update 2026-12-13 (user decision): Kicker lab (phase 2h, `docs/prompts/phase-2h-kicker-lab.md`) is on hold.** The map-building session is first designing a Terrain generator under "Custom maps" (`?gen=terrain`). Later the user picks either the fixed Kicker lab or the generator's planned `kick` feature (any kicker from a spec). Until then W2d and W2e have no bench map. The "before" shots on Jumps & landings `b20-22` / `b24-22` and Skill Run `kick` still work. The order below holds, with "Kicker lab" read as whichever kicker bench comes.

Order for World look:
1. Kicker lab built and verified.
2. "Before" shots J1–J4 plus the Kicker lab cells, with no marks.
3. Send W2d.
4. The W2e prompt (from the lab results).
5. Judge both together.

### W2f: Speed feel (proposed 2026-12-14, not started)
Proposal from the map-building session, at the user's request: make speed *feel* faster with presentation only. No physics change and no map change. Context: real downhill runs at 36+ m/s, above our ~30 m/s, so racing games build the feel with cues, not by raising speeds. The same proposal went to the riding physics and feedback session.

Ownership split (proposed by World look; the other sessions may disagree):
- **World look (this package):** the speed camera, FOV with speed, speed lines / light blur, and a small shake at top speed.
- **Riding feel / feedback session:** speed shown on the HUD in km/h (honest number, never inflated; 30 m/s = 108 km/h), and wind sound that grows with speed.
- **Map-building plus W6–W8:** optic flow, meaning trees, flags, fences and markers close to the course edge. The objects are World look kits (W6 vegetation, W7 scatter, W8 course edges); where they stand is a map rule.

Rules for the speed camera:
- The race camera C stays the default; it is what reads gates and terrain.
- The low chase view blends in only in the tuck above a speed threshold, or on sections the map marks as speed sections. It blends out before gates or terrain need reading. Every part has a key, and all are off by default until the user picks values.
- The low chase view and the W2e lever "camera pull-back during long air" are both temporary camera states. Design them together in one camera-state rule (race / speed / air), with smooth blends, inside the W1 safe box.
- FOV widening: a few degrees between a start speed and top speed, with its own key.

**Settled 2026-12-14 with the riding feel session ("פיזיקת הגלישה והחיווי במשחק"):**
- **Final (matches `docs/handoff/3-riding-feel.md`):** World look owns the camera states (race / speed / air), FOV, speed lines / blur and shake. The riding feel session owns the km/h HUD and the wind sound. They go in a joint prompt written by World look with the riding feel session's section as text, or in a small display prompt of its own after our lab pass, using our thresholds. After the lab pass, send it the thresholds.
- The riding feel session owns the sim triggers: speed, tuck (crouch held), air, and landing impact. These are display only and never change the hash.
- It also owns the honesty rule: HUD = true speed × 3.6, never inflated.
- If the 25–30 m/s range gets ridden, it will check how turns and readability hold up on the sim side. That range was never tested (physics-model.md §7, open question 5).

**Already in the game (phase 1n, GDD §16):**
- `camFov` 55 + `camFovMaxAdd` 20.
- `speedLines*`, `speedStreaks` / `streakSpeed`.
- Camera speed vibration.
- Wind through `vol*`.

Note: W1 set `camFov` 50, so check how `camFovMaxAdd` stacks on it. The first step is therefore a trial link over the existing keys at 25–30 m/s, before any prompt. Only what is missing (the speed or air camera state, km/h on the HUD) goes into a W2f prompt.

Plan: one lab pass together with W2e, because both are about camera and air.

**Lab pass 1 (2026-12-14, build `phase-2k`, simCode `092530f9`, Chrome).**
- Bench: Jumps & landings `b24-22`, scripted default ride. It leaves the ground at t 2.12 and lands at 4.53 (2.4 s in the air, 20–23 m/s). Top speed is 27.9 m/s at t 6.7.
- Local files (gitignored): `docs/screens/world-look/w2ef/` holds the sheets `w2e-air-sheet.jpg` and `w2f-speed-sheet.jpg`, plus `w2ef-lab-1.json`.

Camera and speed keys found in the build:
- `camSpeedFov` 0.8 with `camFovMaxAdd` 20, so FOV already widens with speed.
- `camSpeedDist` / `camSpeedHeight` are 0, and `camMinDist` / `camMinHeight` are 6 / 8.
- `camShake` is on: `camShakeAmount` 0.6, starting at `camShakeSpeed` 14.
- `speedLines` 0 (off), `speedLinesFrom` 20; `speedStreaks` 1, `streakSpeed` 9; `surgeFov*`, `camRoll*`, `edgeCamShake*`.
- `shadowRange` 40, `shadowSoftness` 2.5, `landPuff` 1, `trail*`.
- There is no key for a contact shadow straight down, and no air camera state.
- No API reads back the camera's actual FOV or height.

W2e (air) findings:
- The **sun shadow is today's only height cue.** It leaves the rider at takeoff and drifts sideways, to the left at midday and to the right in the morning. Late in the day it is small and far off.
- The gap shows height, but its direction and size change with the light preset. There is no cue straight down.
- The trail stops in the air, which is good.
- The camera follows the rider up, so the frame looks almost the same in the air as on the snow. The landing slope reads as a dark trough ahead.
- Candidates for a prompt:
  - a contact shadow straight down that fades with height;
  - a touchdown puff that's easy to see (check `landPuff`);
  - optionally a small camera lift in long air.

W2f (speed) findings, at 27.9 m/s:
- FOV widening already works: the default frame is clearly wider than with `camSpeedFov` 0.
- `speedLines` 1 adds light streaks in the corners; they are visible but quiet.
- The low chase view (`camSpeedHeight` −0.15, `camSpeedDist` −0.15, min 3/3) makes the rider larger and the snow rush by, but it **hides the course ahead**. That backs the rule: use it only in the tuck on marked speed sections, never near gates.
- Stills can't judge feel, so two trial links went to the user for a ride:
  - L1: lines only, `{"speedLines":1,"speedLinesFrom":20}`;
  - L2: lines plus the low chase, `{"speedLines":1,"speedLinesFrom":20,"camSpeedHeight":-0.15,"camSpeedDist":-0.15,"camMinHeight":3,"camMinDist":3}`. Try camera key values in the visual lab on the big Jumps & landings jumps and on a fast straight. Measure the image flow (how fast the edges of the frame move), plus FPS. Then a prompt. Main user check: ride it and say whether it *feels* faster and whether the gates still read.

### W3: Atmosphere
- Falling snow (light, screen-space or around the camera, density key, off on low quality), tilt-shift blur at the top and bottom of the frame (strength key), soft vignette, and haze in low areas.
- Each one can be toggled on its own, so we can accept some and reject others.
- Done when: the user accepts each effect separately, and FPS on high stays where it was within a small margin.

### W4: Background mountains
- Replace the pyramids with irregular ridgelines: dark faceted rock faces, snow only on gentler slopes, 2–3 depth layers fading toward the sky colour, and a dark forest band at their base.
- Background only: it never enters the course or the physics.
- Done when: the user accepts the W0 wide shots in all three presets.

### W5: Rock kit + snow contact
- 5–6 faceted rock shapes (small to cliff-sized) in cool grey, with **snow caps on upward faces** and a snow mound or well where they meet the ground. The same contact treatment is added to existing trees.
- Shown first in a showcase spot (or a dev view), then placed by hand at a few spots on one map. No scatter rules yet.
- Rocks are pure scenery outside the playable area, with no collision (user, 2026-12-10).
- Done when: the user accepts the showcase and the hand-placed shots.

### W6: Vegetation kit
- Pine variants (green, snow-laden, half-snowy), dead tree, broken trunk, fallen log, low bush (with optional red berries as a small accent), grass tufts sticking out of the snow. Same contact treatment as W5.
- Same showcase-first approach.
- Done when: the user accepts the showcase.

### W7: Scatter and clustering
- Deterministic placement rules (seeded per map) for groves, rock + tree clusters, tufts near edges and empty open areas, with density per zone and a clear distance from the riding line.
- Keeps the playable corridor and the look-ahead readable (style guide pillar 3).
- Done when: two maps look dressed in the W0 shots, readability at speed holds (Claude: look-ahead shots; user: a ride), and FPS holds.

### W8: Natural course edges
- The course edge is the terrain and scenery (forest walls, rock bands, drops). Nets only where the map marks danger.
- Needs a per-map setting and a check against the rules for what counts as off-course. Design talk with the user first (map-building.md).
- User input (2026-12-07, after riding Wall lab): huge mountain walls at the edges that turn the rider back by themselves, instead of orange nets; nets only in some places. Build rules: `map-building.md` rules 15–30.
- **Rule decided 2026-12-14:** the orange fence goes. Terrain rises at the edge and turns the rider back by itself, with no time penalty; rock bands higher up are the hard limit; nets appear only where the map marks danger (see Open decisions).
- Done when: one real map rides with natural edges, and the user accepts both the ride and the look.

### W9: Off-course terrain shaping
- Drifts, cornices, gullies and banks outside the playable surface, so the course sits inside a landscape. The playable surface does not change.
- Done when: the user accepts the W0 shots and sim hashes stay identical.

### W10: Set pieces (later)
- Frozen lake, stream with a snow bridge, wooden bridge, cabin and lift towers. Each one is its own small package. Natural pieces only, no stadium props (user, 2026-12-10).

## Decisions

- **2026-12-10 (user): focus on competition-course maps; scenery only.** For now the world look targets maps that are like race courses (Skill Run, Full 2, the Slalom generator's courses). The course stays clean: rocks, new vegetation and every other shape added by this project are **graphics, not obstacles**. They have no collision, never touch the sim, and sit outside the playable corridor. Consequences:
  - W5 and W6 are pure graphics packages (kits only). Hashes must stay identical.
  - W7 is the only place that decides where scenery goes, and its first rule is "nothing inside the playable corridor or its look-ahead".
  - Existing trees keep their current role (`treeCrashSpeed`); this decision is about new shapes.
- **2026-12-10 (user): a race course that is part of the landscape.** The user compared two games they played: *Grand Mountain Adventure 2* (an open mountain with flagged courses here and there) and *Ski Challenge* (race courses only). Gameplay stays competition-style (gates, times, medals, as in the GDD). The look follows Grand Mountain Adventure 2: the course runs down **a slope between mountains and trees**, not through a stadium. In the user's words: they like it more when the course is part of a landscape, on a slope among the mountains and the trees. Consequences:
  - W10 set pieces are natural (frozen lake, stream, cabin, lift towers), not race props (start house, finish arch, crowd, banners). Race props are not planned.
  - W8 leans back toward natural edges: tree lines, rock bands and terrain frame the course; nets only where the map marks danger. Still open: what physically stops a rider at the edge if the new shapes have no collision (see Open decisions).
  - W4 (background mountains) and W7 (groves along the course) matter more: they are what makes a course read as "a slope in the mountains".

- **2026-12-13 (user): camera framing C, high ~40° down** (W1 step 1, Claude's recommendation; the user took it without riding the trial links first). Values: `camDist` 8, `camHeight` 12, `camMinDist` 6, `camMinHeight` 8, `camLookTime` 0.3, `camFov` 50, `camSpeedDist` 0, `camSpeedHeight` 0. Consequences:
  - Ground dressing (W5–W7) now matters more than the background (W4): with C the frame is mostly snow and course, the horizon is rarely visible. W4 stays, but its weight drops; W3's haze and tilt-shift should be judged from this view.
  - Speed feel and the small skier are not judged yet: the user rides C after the W1 build, and we retune (e.g. `camHeight` 10) if it feels slow or far.
  - **2026-12-14, the user says C sees too far ahead.** The map-1 slalom session sent three trial links on the winding slalom (`docs/generated-maps.md`, "Camera trial" row): today's C (h 12 / d 8), middle (h 9 / d 7.5, min 6.5 / 5.5) and low (h 7 / d 7, min 5 / 5). The user hasn't picked one yet. When they do: shot-check the pick against the W1 safe box (and air at b24-22), then make it the default in a small prompt, or fold it into W2f.
  - **The user picked the middle framing ("felt the most right", 2026-12-14):** `camHeight` 9, `camDist` 7.5, `camMinHeight` 6.5, `camMinDist` 5.5; the other camera keys stay at their defaults.
  - Shot-check the same day (build `phase-2k`; local sheets in `docs/screens/world-look/w1-middle/`), C vs middle side by side.
    - Benches: `v2-slalom` scripted, 10/10 gates, t 4 / 8 / 12 / 16; and `b24-22` at t 1.8 / 3.3 (top of the flight) / 4.45 / 6.7 (27.9 m/s).
    - The rider is about 20% larger and stays in the lower middle of the frame.
    - The next 2–3 gate pairs stay in view, and the landing slope and shadow stay in view in the air. Nothing is cut off.
    - Visually it passes. The formal "Camera safe box" check (`swish.checks()`) has not run on these values.
  - **Next:** make it the default. Either a small prompt, or part of the next World look prompt, which would also update the safe-box check's expected values.

- **2026-12-14 (user): close graphics before the first real map.** World look finishes its graphics packages first: the middle camera as default, W2d + W2e (the bench is now the Terrain generator's `kick`), W3, W4, W5, W6, W7. W8 and W9 are built together with the first real map (a hard GS map, then a slalom map) before its hash is frozen. Plan and order: [`../real-maps-plan.md`](../real-maps-plan.md).

## Open decisions
- Whether test maps (ladders, labs) stay plain and only real maps get dressed. (Likely yes, given the competition-course focus; not confirmed.)
- W8 edges: **decided 2026-12-14 (user, via the map-1 slalom session):** the orange fence goes and rock or mountain borders replace it, so the course feels cut into a mountain. The rule: terrain rises at the edge and turns the rider back by itself, with no time penalty. Rock bands higher up are the hard limit. Nets appear only where the map marks danger. Details are left to World look and map-building. (Earlier text:) the look is natural (decided 2026-12-10), but the rule is still open. What stops or turns a rider who leaves the course: the existing map bounds, the terrain rising (the "huge mountain walls" idea from 2026-12-07), edge trees that are real obstacles, or a time penalty? Decide in a design talk before W8.
