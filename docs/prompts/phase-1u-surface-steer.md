# Swish Run — Phase 1u: The Snow's Push Turns the Path (Surface Steer)

This prompt is self-contained. Build on the latest published build (phase 1s or 1t). Build label: `phase-1u`.

**One job: a physics rule behind a new key that is off by default.** With the key at its default, every ride is identical tick for tick. No map, display or bot change.

## Why
The player rode the Berms fast-entry cells (26–30 m/s into a 90° banked turn) and asked for two things:
1. **The wall should keep you in the turn when you don't press.** Speed should press you against the side, so it feels like riding a straight road that is just tilted. Today a rider with no key goes straight up the wall and over the top (your 1s report: "no keys after the entry: the skier goes up and over the wall top").
2. **With a key too, the turn should depend on the entry speed and the wall angle,** like in real skiing. Today it barely does.

**What the sim does today:**
- The skis rotate only with a key. That rotation is capped at `steerCarveCap` × grip ÷ speed, about 47 °/s at 26 m/s on every bank angle.
- The path follows the skis. On a tilted surface, the sideways part of gravity is held by the edge: it shows up in `slip` and `edgeLoad` but never bends the path.
- So the bank only lowers the grip in use (`edgeLoad` 0.05 on fe26-30). It never turns you, and with no key you ride in a straight line.

Measured on the user's machine (phase 1s, 2026-12-06): a press 0.25 s late on fe26-30 misses the apex and exit gates by 2.3 m and 4.2 m. The same presses with `gripLoadGain` 0.25 miss by 1.2 m and 1.8 m.

**Real physics:** on snow tilted across the direction of travel by an angle φ, gravity has a part g·sin φ in the snow's plane, sideways to the motion, toward the low side. A skier standing upright (not fighting it) gets turned by it. On a banked wall the low side is the inside of the turn, so the wall turns you into the turn.

Projected to the horizontal, on a wall the extra turn rate is g·tan φ / v:

| Wall | 15 m/s | 26 m/s |
|---|---|---|
| 30° | +22 °/s | +12.5 °/s |
| 45° | +37.5 °/s | +21.6 °/s |

A rider holds a wall line with no key when tan φ = v² / (g·R). That's ~71° at 26 m/s on a 24 m radius, so on today's 30–45° walls a free rider still leaves, but later and more gently. A later prompt adds a wall that gets steeper with height.

On an ordinary slope the same rule pulls the path toward the fall line. Turns down the hill come a little faster and turns back up a little slower, as on real snow. **That's why the key covers all terrain** (user decision 2026-12-07), and why it ships off by default: we tune it on the Berms first, then measure what it does to every other turn.

## Goal
The path is the sum of two parts:
- **the ski's part:** what the key asks for, capped by grip as today;
- **the surface's part:** the snow's sideways push. It is always on, with or without a key.

With no key, only the surface's part acts. A slow rider on a steep wall gets turned (pulled in and down). A fast rider gets turned less and climbs.

## 1. The rule
New rules-layer key, equal for everyone:

| Key | Range | Default | Meaning |
|---|---|---|---|
| `surfaceSteer` | 0–1 (×) | **0** (off) | Share of the snow's sideways push (in the snow's plane, perpendicular to the velocity, from gravity on the cross tilt under the skis) that turns the path instead of loading the edge |

- **At 0:** exactly today.
- **At 1:** the full sideways push turns the path. The velocity and the ski heading turn together (the skis track the motion), so this part creates no slip and no edge load.
- **In between:** the share `surfaceSteer` turns the path, and the rest is held by the edge as today.
- **The ski's part is unchanged.** The key's rotation, the ramp, `steerCarveCap` (still applied to the ski's own rotation only, from `gripNow`), skids, grip by load and the edge cues all work as now. The surface's part comes on top of the ski's part and is not capped by `steerCarveCap`.
- **Cross tilt φ:** the tilt of the snow under the skis across the direction of travel, signed (+ = the snow falls away to the skier's right). On a plane of pitch α at heading ψ from the fall line, sin φ = sin α · sin ψ, so going straight down the fall line it is 0.
- **In the air:** no surface part (no snow).
- **Overturn rule:** unchanged (it still needs a held key, and it's measured from the mountain's fall line). Report any ride in §5 where the surface part brings a held key past `overturnAngle`.
- Put the key in Tune › Physics next to Grip by load, with help text: "How much the tilt of the snow turns you by itself (0 = off, 1 = full physics)."

## 2. Run log and API
- New sample fields after `loadN`:
  - `crossTilt` (°, signed)
  - `surfaceTurn` (°/s of heading from the surface's part)
  - `skiTurn` (°/s from the key's part)
  
  `turnRate` stays the total.
- New metrics: `maxSurfaceTurn`, `crossTiltAt:<t>`.
- `swish.simulate`, `scriptedRun`, `scenario.run` and run specs accept the key through `overlay`, like every other key.

## 3. Acceptance (relative checks on your machine)
1. **Off is off.** With `surfaceSteer` 0, these rides give the same final hash as before your change:
   - the 12 original Berms scripted lines (f14 / f18 / f22 × 0 / 15 / 30 / 45);
   - fe26-30 scripted;
   - Turn lab p14 straight (10 s) and a 1 s hold at 17 m/s;
   - Slalom ladder v20-r20 scripted.
2. **Straight down the fall line stays straight.** At `surfaceSteer` 1, Turn lab p14, no keys for 10 s from heading 0, gives the same hash as at 0. Cross tilt is 0.
3. **A traverse drifts toward the fall line.** At 1, Turn lab p14, `start {speed 17, heading 30}`, no keys for 3 s.
   - In the first 0.5 s, the heading moves toward 0 at g·sin14°·sin30°/17 ≈ **4.0 °/s** (±0.5).
   - The right and left starts (heading ±30) are exact mirrors.
   - Report heading at 1, 2 and 3 s.
4. **The wall turns you.** At 1, fe26-45 with no keys after spawn:
   - At the moment the skier first reaches 20° cross tilt, `surfaceTurn` ≈ g·tan(crossTilt)/v (±15%). Report both numbers.
   - Report where and when it leaves the wall top, against the same ride at 0.
5. **Report only (no pass/fail):** one table, fe26-30 and fe26-45, no keys and scripted line, `surfaceSteer` 0 / 0.5 / 1: gates, time when leaving the wall top (or "stays"), max `surfaceTurn`, max `mountainAngle`, overturn events. Claude makes every other table after publish.

## Out of scope
- Map changes: wider bounds, gates across the path, a longer run-out, a wall that gets steeper with height. Those are the next prompts.
- Display and bots. Changing the default of `surfaceSteer`.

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

For this prompt: §3.1–3.4 are relative checks in Node. §3.5 is the one table to produce. No `verify_game_runtime` is needed, except one look at the new Tune › Physics row.
