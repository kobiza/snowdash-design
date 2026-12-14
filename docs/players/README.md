# Agent players (pilot code)

Small JavaScript players the agent injects into the published game page (`?dev`) to run feel probes and feel goals. They call only the game's own API (`swish.simulate`, `swish.exportMap`), so every ride is an ordinary run log.

| File | What it does | Used by |
|---|---|---|
| `one-press.js` | `onePress({map, segment, overlay, B, starts, holds, MAXOFF})`: beam search for **one held press per gate** (start delay after the last release, hold length, direction). A candidate must pass every gate so far with no skid; ranked by speed at the gate minus 0.15 × the angle to the next gate. `MAXOFF` keeps the line that far from the gate centre (safety margin) | G2 in `feel-goals.md` |
| `level-ride.js` | `levelRide({segment, overlay, level, seed})`: a human-like player by level (`LEVELS`: skilled / average / weak = timing spread, late start, hold bias, how close to the pole it aims). Replans each gate from the real state; a correction tap first when no single press reaches the gate; the press starts late and jittered, the **release is chosen by eye** (the length that best reaches the gate from that real start), then gets the hold bias. A new press must keep every gate passed so far. A gate it can't reach is skipped (aims for the next); after the last gate it turns back down the fall line. Returns the presses it really made, with notes | scenario catalog (`../scenarios/`) |
| `expect.js` | `swishExpect.run(scenario)`: evaluates a `swish-run.scenario/v1` (the phase 1o format) with `simulate`, until `swish.scenario.run` exists. Same metrics and ops as 1o for what the run log gives; 10 Hz samples, interpolated | scenario catalog |
| `closed-ride.js` | `closedRide({segment, overlay, err, seed})`: replans each press from where the rider really is (greedy, prefers ≥ 1 m from the pole), then executes it with a seeded timing error of ±`err` s on the start and the length. A stand-in for a reacting human until the stepper exists | G3 in `feel-goals.md` |
| `late-ride.js` | `lateRide({map, overlay, late})`: plans one press per gate on time (clean first, skid only if needed), presses `late` s late, releases by eye and **may skid** to save the gate. Works on generated maps. Returns gates, time to the last gate, min speed, skid time, lost gates and skid saves | late-entry probe (tuning log #96) |

Limits (pilot, phase-1l): each candidate is a full `simulate` from the spawn (~6 ms), so a cell costs 5–60 s. The planned stepper with `snapshot` / `restore` (`feel-probes.md` §4) removes that. Run long loops without `await` and poll in calls under ~40 s, or the browser tool times out.

**Fix, 2026-12-05:** the next-gate angle in `one-press.js` and `closed-ride.js` read the gate's height (`center[2]`) as its z. Gate centres are `[x, z, y]`, so it is `center[1]`. Results before this date (G2 table, #48) ranked candidates with a wrong angle term; the pass/fail rules were unaffected.

Why the release is by eye: a player that releases by the clock misses gates with only ±0.04 s of spread (#48, G3). A human watches the next gate and lets go when the line looks right, so start errors are corrected by the release. With release by eye, the skilled player rides v17-r14 5/5.
- [`newton-line.js`](newton-line.js): the Newton reference line (a point mass on `swish.surfaceAt`, no skis) to compare with a no-key ride at `surfaceSteer` 1. Phase 1v, tuning log #75. Use `dt: 1/1920` for long curved rides (the default 1/240 moved 2.7 m on a 16 s `sb26` ride); on steep walls expect up to ~0.7 m of model difference and trust the in-game "Wall steer" reference first (`physics-model.md` §8).
- `expect.js` is retired: since phase 1o use `swish.scenario.run` (it was a stand-in until then).
- `recipe-ride-v3.js`: Pump rule v3 (crouch from the trough, release at the `pumpWindow` best, flick back down), `map-recipes.md` §11. Current.
- `recipe-ride.js`: the recipe player (relative technique rules, e.g. release at the game's pump window), `map-recipes.md` §4, §8–10.
