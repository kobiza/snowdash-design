# Swish Run — World Look W1: The High Race Camera, Aimed at the Rider's Line

This prompt is self-contained. Build on the latest published build (`phase-2f` or later). Build label: `w1`.

**One job: the race camera.** Make a new high framing the default, keep the skier inside a safe box on every map (walls included), make shot mode show what a player sees, and expose camera measurements to the agent API. Rendering only: no change to the sim, physics, bots, maps, checks' ride hashes, the Locker or any other camera.

## Why
We are starting a "world look" project: the course should read as a slope inside a landscape (between mountains and trees), not as a white corridor under half a frame of sky. We tried three framings on the published build with the existing camera keys (shots on Skill Run, Full 2, Tempo ladder and Wall lab):

- The current low chase camera spends 45–50% of the frame on sky. From behind, the 0.75 m rollers on Skill Run are invisible and the berms on Full 2 read weakly.
- A **high camera, about 40° down** shows almost no sky. Rollers show as clear stripes, berms read as shapes, the trees fork shows both lines, and the gate the rider reaches 3 s later is *bigger* and clearer than with the chase camera (Skill Run `control` at 19.6 m/s).
- But on a steep wall the camera loses the skier. On Wall lab `sb26` at the apex (26 m/s at about 5.4 s, 30 m/s at about 4.9 s) the skier is below the frame. The camera aims at the snow ahead, which on a wall is far above the rider's own line.
- Shot mode skips ahead without settling the camera, so stills show the skier up to ~65 px lower than live play (you found this in bug 3). Today's agent can't measure framing except by eye.

## 1. New default framing (firm values)
Set these camera defaults. All of them are existing `kind: cosmetic` keys in Tune › Display › Camera:

| Key | Old default | New default |
|---|---|---|
| `camDist` | 7.5 | **8** |
| `camHeight` | 3.6 | **12** |
| `camMinDist` | 4.5 | **6** |
| `camMinHeight` | 2.2 | **8** |
| `camLookTime` | 1.7 | **0.3** |
| `camFov` | 55 | **50** |
| `camSpeedDist` | −0.07 | **0** |
| `camSpeedHeight` | −0.04 | **0** |

All other camera keys (`camSpeedFov`, `camFovMaxAdd`, damping, shake, roll, `camFrame`) keep their values.

**Widen two ranges** so we can still tune upward: `camHeight` max 12 → **20**, `camMinHeight` max 8 → **16**. If your aim fix (below) needs new keys, add them as `kind: cosmetic` in the same group, each with a range, a unit and a description, and list them in your report.

After the fix in §2, the frame at the same moments must look like the high framing we tried: about 40° down at cruising speed, the horizon rarely in view on a normal slope. If §2 changes the look noticeably (for example the pitch), tell us what you changed and why.

## 2. The skier stays in a safe box, on every map (firm rule, method is yours)
**Safe box:** the skier's projected box (top of the head to the ski tails, including the skis) stays inside **20–80% of the frame width** and **35–85% of the frame height** (0% = top), in the 16:9 game frame.

**Rule:** the camera aims along the **rider's own line** (where the rider is actually going over the next `camLookTime`, from the velocity, including its vertical part on walls), not at the snow surface straight ahead. When the aim would push the skier out of the safe box, the camera gives up some aim to keep the skier inside. The view ahead must not get worse on normal slopes: on a plain slope the result should match today's aim with the new values.

Suggestions only: aim at a point along the velocity (3D), blended toward the skier when the projected skier leaves the box; keep the camera's world "up" stable on walls; keep the current damping so the camera stays smooth. Avoid any jump or snap when the rider enters or leaves a wall.

**One camera model.** The renderer and any Node check must use the same camera code, as a function of the ride's states and the frame step, so a Node check measures what a player sees. In bug 3 you saw the live preview put the skier ~90 px lower than your Node camera model, cause unknown. Find that cause as part of this work and say what it was.

## 3. Shot mode shows what a player sees
Today `swish.visual.shot` (and `?shot`) skips to `at`, then plays the last 0.5 s with frame steps capped at 1/60 s, so the camera is still catching up when the frame freezes. Fix it: before drawing the frame at `at`, run the camera from the ride's states over at least the last **1.5 s** at a fixed step of **1/60 s** (or an exact steady-state reset that gives the same pose). The same `shot` call must still give the same image every time.

## 4. Camera measurements in the agent API (`?dev`)
1. Every `swish.visual.shot` result gets `context.camera`: `{ position: {x, y, z}, target: {x, y, z}, fovV, pitchDeg }` (pitch = degrees below the horizon) and `context.skierBox`: `{ x0, y0, x1, y1 }` in 0–1 of the frame (0, 0 = top left), or `null` if the skier isn't in frame.
2. New `swish.visual.viewAhead({…shot options})`: for the ride and moment of a shot, look along the ride's own future positions (from the run log or the scripted ride) up to 6 s ahead. Return `{ seconds, distance, gates }`:
   - `seconds`: the largest Δt (0.1 s steps) such that the rider's future position at `at + Δt` is inside the frame, not hidden by terrain, and a 1.8 m upright marker there would be at least **12 px tall in a 1600 × 900 frame**.
   - `distance`: the path length to that point, in metres.
   - `gates`: for each of the next gates (or poles) along the course: `{ index, tAhead, inFrame, heightPx }`, `tAhead` from the ride's own pass time, `heightPx` at 1600 × 900.
3. New `swish.visual.cameraTrace({…shot options, from, to, step})`: the camera and skier box every `step` seconds (default 0.1) over a ride range, `[{ t, skierBox, pitchDeg, inBox }]`, using the same camera code as the renderer. `inBox` is true when the whole `skierBox` is inside the safe box.
4. Add all three to `swish.help()` and the UI glossary (under the existing Console › Visual lab entry), with the same option names as `shot`.

## 5. A check group "Camera safe box (w1)"
Using `cameraTrace` at step 0.1 s, at the new defaults, Built-in defaults for physics, on these rides:
1. Skill Run: the scripted ride, start to finish.
2. Full 2: the scripted ride, start to finish.
3. Wall lab `cn20`, `surfaceSteer` 1, scripted ride, whole segment.
4. Wall lab `sb26`, `surfaceSteer` 1, scripted ride with entry speed 26 m/s, and again with 30 m/s.
5. Wall lab `ch20`, `surfaceSteer` 1, scripted ride.
6. Berms: the fast-entry cell at 45° with the fastest entry (`fe26-45`), scripted ride.
7. Jumps & landings: the scripted ride, whole map.
8. A Maps V2 slalom course with `bend` 25 (the course your check 2f.4 uses), scripted ride.

Pass: `inBox` is true for every sample, or for all but samples that sit inside a single gap of ≤ 0.3 s on a wall (report any such gap: ride, time, how far out). Put the worst sample of each ride (time and box) in the check's detail.

Plus one check: `swish.visual.viewAhead` on Skill Run at 54.0 s (section `control`, ~19.6 m/s) returns `seconds` ≥ **2.5**, and the gate passed about 3 s later has `inFrame` true.

## Out of scope
- The sim, physics, bots, map geometry, checks' ride hashes and every config key except the camera defaults and ranges above.
- The Locker cameras and the Portrait camera (bug 5 handles the Portrait; don't touch it).
- Lighting, colours, the HUD layout, effects.

## Done when
- The camera defaults are the values in §1; the two ranges are widened.
- Check group "Camera safe box (w1)" passes on all 8 rides (gaps reported as above), and the view-ahead check passes.
- `shot` gives the same image twice for the same call, and the skier's box in a shot equals the `cameraTrace` box at the same time within 0.01 (shots and the trace use the same camera).
- The cause of the ~90 px live-vs-Node gap from bug 3 is named in the report (or "not reproduced, because …").
- Every ride hash is the same as on the build before this change (Node, the rides listed in §5 and the core suite).
- `swish.help()` and the glossary list `viewAhead` and `cameraTrace`, and the `shot` result's new `context.camera` / `context.skierBox`.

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
