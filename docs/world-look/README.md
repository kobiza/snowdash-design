# World Look: pre-release graphics project

Status: plan draft, 2026-12-07. Nothing sent yet.

Goal: make the world (snow surface, terrain, rocks, trees, backgrounds, atmosphere) look as rich as the reference, without hurting readability at speed or FPS. Characters and animation are a separate project (`docs/rider-look/`, visual pass 3.x).

Reference: *Lonely Mountains: Snow Riders* (gameplay video, frames in `docs/screens/terrain-compare-2026-12-07/lm-*.png|jpg`). Our build at the same date: `ours-*.jpg` in the same folder. We take the approach only, never their assets or exact look (see `style-guide.md`).

## How we work

- **One package = one visible change** that can be closed on its own: send the prompt, Claude verifies on the published build, the user looks, and we accept, retune or roll back. Only then do we send the next one.
- **Rendering only** in every package unless it says otherwise. Sim, physics, bots and checks stay the same, with identical hashes (`swish.checks()`, T1).
- Every new look value is a `kind: cosmetic` key in `Tune › Visuals`, so Claude can try variants with `#visual=` trial links and the visual lab before asking for a new build.
- **Fixed shot set** (package W0): the same frames are taken before and after every package, in all three light presets, plus an FPS sample. A package is accepted from the side-by-side, not from the AI's report.
- Prompts for this project live in this folder as `w<n>-<slug>.md` and are listed in `docs/queue.md` under their own section.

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

| # | Package | Prompt? | Depends on | Closes gaps |
|---|---|---|---|---|
| W0 | Shot set and "before" baseline | no (Claude, existing visual lab) | – | – |
| W1 | Camera trial | no (existing `cam*` keys, trial links) | W0 | 1 |
| W2 | Palette and light | maybe (tuning first, a prompt only if keys are missing) | W0 | 2 |
| W3 | Atmosphere | yes | W2 | 9 |
| W4 | Background mountains | yes | W2 | 8 |
| W5 | Rock kit + snow contact | yes | W2 | 4, 6 |
| W6 | Vegetation kit | yes | W5 | 5, 6 |
| W7 | Scatter and clustering | yes | W5, W6 | 4, 5 |
| W8 | Natural course edges | yes (touches maps) | W7 | 7 |
| W9 | Off-course terrain shaping | yes | W7 | 3 |
| W10 | Set pieces | later / after release | W9 | 10 |

### W0: Shot set and baseline
- Pick 6 fixed frames: Slalom ladder start and mid-run, Rollers on a crest, Jumps & landings in the air, Berms mid-berm, one wide off-course view. Three presets each, `hud false`, with `swish.visual.shot` / `?shot` links.
- Save them as `before/` images, plus one `swish.visual.perf` sample per frame.
- Done when: the shot list (exact links) is in this README and the images are saved.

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

### W2: Palette and light
- Whiter sunlit snow (less peach), stronger blue-violet shade, less saturated sky at the top, and a target value range (darkest dark, brightest white) per preset.
- Claude first tries it with the existing preset and visual keys. A prompt only for what has no key.
- Done when: the W0 side-by-side shows clear sun/shade contrast in all three presets, with gates and skier still the most saturated things in the frame.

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
- Open question for the user: are rocks obstacles (like trees, `treeCrashSpeed`) or pure scenery outside the playable area?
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
- Done when: one real map rides with natural edges, and the user accepts both the ride and the look.

### W9: Off-course terrain shaping
- Drifts, cornices, gullies and banks outside the playable surface, so the course sits inside a landscape. The playable surface does not change.
- Done when: the user accepts the W0 shots and sim hashes stay identical.

### W10: Set pieces (later)
- Frozen lake, stream with a snow bridge, wooden bridge, cabin and lift towers. Each one is its own small package.

## Open decisions

- Camera framing (W1). It changes which packages matter most.
- Rocks and new vegetation: obstacles or scenery only (W5–W7).
- Whether test maps (ladders, labs) stay plain and only real maps get dressed.
