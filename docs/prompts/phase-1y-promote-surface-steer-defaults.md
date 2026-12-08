# Swish Run — Phase 1y: Make the Snow's Push and Load Grip the Built-in Defaults

This prompt is self-contained. Build on the latest published build (phase 1x.1). Build label: `phase-1y`.

**One job: a defaults change.** Two keys get new Built-in defaults. With no overlay, the new build must ride exactly as the old build did with the overlay below: the same hashes, tick for tick.

## Why
Since phase 1u we have tested the snow's push (`surfaceSteer`) and load grip (`gripLoadGain`) only as an overlay:

```json
{"surfaceSteer": 1, "gripLoadGain": 0.25}
```

- `surfaceSteer` 1: the snow's sideways push turns the path the way physics says. After bugs 2 and 4, a free rider on the Wall lab walls stays within 0.04–0.26 m of a Newton point mass. At 0 (today's default) the edge holds a straight line: the rider climbs straight up a wall and flies off the top.
- `gripLoadGain` 0.25: the edge grips more when the snow presses harder (berms, walls). The user asked for this in phase 1s. Bots show a clear bank ladder with it.
- The user rode the canyon `cn20` with no keys on this overlay and said it "feels good, the way I expect". On the published page the same ride with today's defaults went straight up the wall and flew off. New players must get the first one.

## 1. The change
| Key | Today | New default |
|---|---|---|
| `surfaceSteer` | 0 | **1** |
| `gripLoadGain` | 0 | **0.25** |

- **Where:** the Built-in defaults layer only (under character, environment and map). Update range, label and help text that names the old default ("default 0", "off by default").
- **Characters and environments:** one that sets one of these keys itself keeps its own value; one that doesn't now gets the new default. In the report, list each character and environment and, per key, whether it inherits the new default or keeps its own value.
- **Saved tuning:** handle it as in phase 1r.
  - A saved tuning (local storage, a tuning export, a `#tune` link) that holds a key at exactly the old default and was saved as "same as default" follows the new default.
  - A value the player set on purpose stays.
  - The user's published page now shows "My current tuning (equal to the defaults)". After this build it must ride with the new defaults.
- **Old run logs and replays:** a run log replays with the values it recorded, so every old run log still gives its old final hash. If a run log doesn't record these keys, replay it with the old defaults (0 / 0), and say which run logs that applies to.
- **Tune panel:** the two keys show their new defaults, and "Reset to default" goes to the new values. `differsFromDefaults` is false for a config equal to the new defaults.

## 2. Don't change
- Physics code, the surface-steer and grip mechanisms.
- Every other key and its default, characters' and environments' own values.
- Maps and their hashes, spawns, scripted-line planning rules, bot logic.
- Formats, visuals and audio.

## 3. Checks that rode the old defaults
Some checks and the bot baseline ride on Built-in defaults, so they move with this change. Keep each check's meaning, not its hash:
- **A check that is about the old behaviour** (for example "Wall steer (bug 2): 1 off at 0", or anything that says σ 0) must now pass an explicit overlay `{"surfaceSteer": 0, "gripLoadGain": 0}`. It then keeps its old hash.
- **A check that is about the game as shipped** re-records its reference on the new defaults.
- A check that already used an explicit overlay keeps its hash.
- List every check you changed: name, which of the two ways, old hash, new hash.
- Re-record the bot baseline once at the very end. Say how many entries changed and how many stayed the same.

## 4. Acceptance (for Claude's machine; on yours, prove each as a relative check)
On machine fingerprint `6d935606`, Base, map default environment, **Built-in defaults with no overlay**, every ride below must give exactly this final hash. These are the hashes the old build (phase 1x.1, simCode `4e22d693`) gave **with the overlay above**. On your machine, prove the same thing: each ride with no overlay on the new build equals the same ride with the overlay on the old build.

Turn lab (`turn-lab`), segment `p14`, entry speed 17, entry heading 0, inputs `[tick, turn, crouch]`:

| Ride | `inputs` | Ticks | Final hash |
|---|---|---|---|
| No keys | `[[0,0,0]]` | 1200 | `4c79b608` (unchanged: no cross tilt on the fall line) |
| Hold right 1 s | `[[0,0,0],[30,1,0],[150,0,0]]` | 360 | `0c9a3dc0` |
| Tap right 0.1 s | `[[0,0,0],[30,1,0],[42,0,0]]` | 240 | `d7838266` |
| Hold right 3 s (overturn breaks the edge, 1 overturn event) | `[[0,0,0],[30,1,0],[390,0,0]]` | 480 | `1364159e` |

Other maps, no keys or the scripted line, to the end:

| Ride | Final hash |
|---|---|
| Slalom ladder `v20-r20`, inputs `[[1,0,0],[19,-1,0],[175,0,0],[211,1,0],[367,0,0],[475,-1,0],[631,0,0],[685,1,0],[805,0,0],[1021,-1,0],[1033,0,0]]` | `ef897a93` |
| Wall lab `ch20`, no keys | `c951b439` |
| Wall lab `sb26`, no keys | `a1e54fb2` |
| Wall lab `cn20`, no keys | `01ee81e5` |
| Berms `f18-30`, `swish.scriptedRun` with no overlay | `a0c4c80c` |
| Rollers `v12-h0.75`, `swish.scriptedRun` with no overlay | `0c70f3e5` |

Also:
1. The same rides **with** the overlay `{"surfaceSteer":1,"gripLoadGain":0.25}` give the same hashes as without it (the overlay is now a no-op).
2. The same rides with `{"surfaceSteer":0,"gripLoadGain":0}` give the old build's no-overlay hashes. Turn lab hold 1 s `a2772988`, tap `e3fb533c`, hold 3 s `b4999b7b`; Slalom `e6ed6ba5`; `ch20` `4f728524`, `sb26` `0cc14dd8`, `cn20` `a8aa5f09`; Berms f18-30 scripted `758c9642`; Rollers scripted `7bf8f07a`.
3. `swish.checks()` all pass with the changes from §3, apart from the 6 known 1r leftovers.
4. Give the config hash of Built-in defaults with no overlay, and say whether it equals the old build's hash for the overlay above.
5. An old run log recorded on phase 1x.1 with Built-in defaults still replays to its old final hash.

## Out of scope
- Any other default, the physics, maps, bots and display.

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

For this prompt:
- everything is in Node, plus one `verify_game_runtime` look at the Tune panel: the two keys show their new defaults, and "Reset to default" goes to them;
- simCode will change, because the defaults are part of the sim; report before and after.

## Decisions during the build (2026-12-08, answers to the AI's questions)
- Relative checks passed on the AI's machine: 10/10 rides equal the old build with the overlay; `{0, 0}` equals the old build with no overlay; config hash 8bd4bd17 = the overlay's; old logs replay. Bot L3 56/72 cells, up from 53.
1. **Berms line (1x.1):** (b). The σ 1 ride uses the shipped defaults. On f18-15 and f22-15 the change at the end of the last turn is accepted, exit transition only, up to lowest load ≥ 0.65 g and change ≤ 0.65 g in 0.2 s. The σ 0 ride gets an explicit `{0, 0}`.
2. **"No regression: Slalom ladder and Rollers unchanged":** ride it at `{0, 0}` and keep `dcf76ed6` / `fc2a3dd0`. The shipped behaviour is covered by Claude's test set after publish.
3. **simCode now covers the Built-in defaults:** OK. When the replay hash matches, the replay note says it matches and that the defaults differ, not only "sim code differs".
4. **Overturn (1p) checks:** ride at `{0, 0}`, the setup they were designed on. Report 1p 5's value on the shipped defaults as a report-only line.
5. **f18-15 σ 1 at 0.651 g:** its allowance is 0.66 g (exit of the last turn only; lowest load ≥ 0.65 g unchanged). Values are still compared unrounded.
