# W0: fixed shot set and "before" baseline

Taken 2026-12-13 by Claude in the user's Chrome. Re-take the same set after every World look package and compare side by side.

## Build and setup

- Build `phase-2f`, simCode `b5491195`, math fingerprint `6d935606`, 12 cores (user's M2 Pro).
- Maps: Skill Run `skill-run@ca29f964`, Full 2 `full-2@aafe3890`.
- Ride: the map's scripted run **on Built-in defaults**, made with `swish.scriptedRun({map, segment: map, config: {steerCarveCap: 1.05, skidGrip: 20}})` and passed to the shot as `ride: 'runLog'`. The user's live tuning differed from defaults in those two keys; without the `config`, shots would follow the live tuning and drift when it changes.
  - Final hashes of these rides: Skill Run `ff3d0b0b` (61.90 s), Full 2 `630aba8d` (64.67 s). If they differ on a later build, the rider is in a different place and the frames are not comparable: re-pin the `at` times first.
  - Section entry times (Skill Run): rhythm 0, flow 13.77, pump 20.12, kick 27.53, canyon 34.13, trees 45.74, control 52.98. (Full 2): rhythm 0, flow 12.84, pump 18.87, climb 26.14, kick 29.06, berms 35.92, trees 49.64, control 56.59.
- Every shot: `quality: 'high'`, `width: 1600, height: 900`, `hud: false`, in all three lights (`morning`, `midday`, `late-afternoon`).

## Frames

| id | Map | `at` (s) | Moment | Extra values | What it judges |
|---|---|---|---|---|---|
| S1 | skill-run | 1.5 | just after the start, first `rhythm` gates ahead | – | first impression; sky vs. ground; gate saturation |
| S2 | skill-run | 7.35 | mid `rhythm`, halfway between gates 3 and 4 | – | carve trail and swish; sun/shade on groomed snow |
| S3 | skill-run | 23.65 | `pump`, on the third roller crest (takeoff at 23.71) | – | relief readability |
| S4 | skill-run | 30.5 | `kick`, in the air (takeoff 29.36, landing 31.69) | – | sky, horizon, background mountains, landing read |
| S5 | skill-run | 40 | mid `canyon` | – | walls and shade. The scripted rider stays on the floor (x ≈ 0), so this is not the W1 wall-riding case; that one is in README W1 |
| S6 | skill-run | 49.4 | mid `trees` | – | vegetation, look-ahead through obstacles |
| S7 | full-2 | 42 | `berms`, deep in the second left berm (cross tilt 23.6°) | – | banked turns, course framing |
| S8 | skill-run | 1.5 | start area, wide | `camDist 20, camHeight 12, camMinDist 12, camMinHeight 8, camFov 70` | how the course sits in the landscape |

Call (console, behind `?dev`):

```js
const log = await swish.scriptedRun({map: 'skill-run', segment: 'skill-run', config: {steerCarveCap: 1.05, skidGrip: 20}});
const s = await swish.visual.shot({map: 'skill-run', segment: 'skill-run', ride: 'runLog', runLog: log, at: 1.5,
  light: 'late-afternoon', quality: 'high', width: 1600, height: 900, hud: false, values: {}});
```

A `?shot` link can't carry a run log. The nearest link form (not checked to match the runLog frames exactly): `?shot&map=skill-run&seg=skill-run&ride=scripted&at=1.5&light=3&q=1&cfg={"steerCarveCap":1.05,"skidGrip":20}`.

## Images

`docs/screens/world-look/before/<id>-<light>.png` (24 files, local only, gitignored). The raw bundle with images and metadata: `docs/screens/world-look/before/w0-before-2026-12-13.json`.

## Perf (late afternoon, high, 5 s from `at − 2`)

Canvas 3232 × 1818 at pixel ratio 2 (Chrome window, 120 Hz), visible tab, not throttled.

| id | fps mean | fps p5 | frame ms p95 | first frame (ms) | draw calls | triangles (k) | fx peak |
|---|---|---|---|---|---|---|---|
| S1 | 111.5 | 107.5 | 9.3 | 382 | 87 | 1,064 | 186 |
| S2 | 111.1 | 109.9 | 9.1 | 401 | 90 | 1,073 | 400 |
| S3 | 105.7 | 108.7 | 9.2 | 658 | 89 | 1,064 | 63 |
| S4 | 104.4 | 109.9 | 9.1 | 733 | 85 | 1,064 | 102 |
| S5 | 100.5 | 107.5 | 9.3 | 892 | 86 | 1,065 | 11 |
| S6 | 99.2 | 109.9 | 9.1 | 1,026 | 90 | 1,075 | 400 |
| S7 | 97.5 | 107.5 | 9.3 | 1,083 | 90 | 1,074 | 75 |
| S8 | 103.8 | 106.4 | 9.4 | 326 | 87 | 1,063 | 178 |

- **Steady state is ~108–110 FPS** (p5 106–110, p95 frame ≤ 9.4 ms) on every frame. The mean is pulled down by one long first frame, the skip ahead to `at`, which grows with `at`. Compare p5 and p95 between packages, not the mean.
- The older reference (118–120 FPS) was at 3456 × 1814 on a test ladder. The full runs draw ~1.06 M triangles; that alone may explain the gap. Not investigated.
- fx 400 is the effects cap (S2 carve, S6 skid spray in the trees).

## What the "before" set shows (first look, Claude)

- Half or more of every chase frame is sky and cream pyramids (S1, S2, S3, S7). The ground is cream everywhere; shade only shows on the canyon walls (S5) and side slopes.
- Gates are small and far; the orange nets are the most saturated thing in most frames.
- S3: the rollers are almost invisible from behind (the 2.4 lesson holds).
- S6 is the richest frame: a dark tree wall next to the course already gives the value contrast we want elsewhere.
- Known caveat: shot mode doesn't settle the camera after its skip (bug 3); the skier may sit up to 65 px low. If W1 fixes it, re-take this set as the new "before".
