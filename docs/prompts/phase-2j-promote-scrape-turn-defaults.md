# Swish Run — Phase 2j: The Scrape Turn: New Steering Defaults

This prompt is self-contained. Build on the latest published build (phase 2g.1, simCode `b5491195`, or later if one is published). Build label: `phase-2j`.

**One job: a defaults change.** Three keys get new Built-in defaults. With no overlay, the new build must ride exactly as the old build did with the overlay below: the same hashes, tick for tick.

## Why
We compared a World Cup giant slalom with our turn. In the real turn the force builds up through the arc, and the big snow spray comes at the end of each turn, when the edge is loaded to its limit and scrapes a few degrees sideways. In our turn today the force is full from the first 0.1 s and flat to the release, the skis never slide more than ~5°, and an over-long hold jumps from a clean carve to a full skid in 0.2 s, so the "scrape at the limit" is never ridden.

We tested this overlay as a trial link:

```json
{"steerRamp": 0.5, "steerCarveCap": 1.25, "skidGrip": 17}
```

- `steerRamp` 0.5: the turn eases in. On a 1 s hold at 20 m/s the sideways acceleration builds from 6 to 22 m/s² over the first quarter of the hold instead of being full at once.
- `steerCarveCap` 1.25: the skis rotate a little faster than a clean carve, so the slip grows through the hold to ~12° at its end (carve quality ~0.9). That is the scrape at the end of the turn.
- `skidGrip` 17 (carve grip stays 20): a real edge holds less once it slides. The edge now lets go gradually in an over-long hold (carve quality 0.97 → 0.68 over ~0.4 s) before the overturn rule breaks it.

The user rode it and said it "feels great". Claude's checks on the published build: see the table at the end of §4.

## 1. The change
| Key | Today | New default |
|---|---|---|
| `steerRamp` | 0.15 s | **0.5 s** |
| `steerCarveCap` | 1.05 | **1.25** |
| `skidGrip` | 20 | **17** |

- **Where:** the Built-in defaults layer only (under character, environment and map). Update range, label and help text that names the old default ("default 0.15", "default 1.05", "default 20").
- **`steerRamp` range:** today the Tune panel and overlays clamp it at 0.5 s, so the new default sits at the top. Raise the top of the range to **1.0 s**. No default ride changes by this. A character multiplier is already applied after the clamp today (Orange's ×2 gives 1.0 s with the overlay above): keep that exactly.
- **Characters and environments:** each keeps its own modifiers as they are (Green `steerCarveCap` set 1.2 and grip ×1.2; Orange `steerRamp` ×2; Purple `steerRamp` ×0.5 and `steerCarveCap` set 1.5). A multiplier now applies to the new default. In the report, list each character and, per key, its effective value before and after. With the overlay above on the old build they are: Base 0.5 / 1.25 / 17, Green 0.5 / 1.2 / 20.4 (carve grip 24), Orange 1.0 / 1.25 / 17, Purple 0.25 / 1.5 / 17. The new build with no overlay must give the same.
- **Saved tuning:** handle it as in phases 1r and 1y.
  - A saved tuning (local storage, a tuning export, a `#tune` link) that holds a key at exactly the old default and was saved as "same as default" follows the new default.
  - A value the player set on purpose stays.
- **Old run logs and replays:** a run log replays with the values it recorded, so every old run log still gives its old final hash. If a run log doesn't record these keys, replay it with the old defaults (0.15 / 1.05 / 20), and say which run logs that applies to.
- **Tune panel:** the three keys show their new defaults, and "Reset to default" goes to the new values. `differsFromDefaults` is false for a config equal to the new defaults.

## 2. Don't change
- Physics code, the steering, carve cap, grip, overturn and surface-steer mechanisms.
- Every other key and its default; `carveGrip` stays 20.
- Maps and their hashes, spawns, scripted-line planning rules, bot logic.
- Formats, visuals, the swish and other snow effects, audio. (The spray will be retuned to the scrape in a later visual prompt.)

## 3. Checks that rode the old defaults
Some checks and the bot baseline ride on Built-in defaults, so they move with this change. Keep each check's meaning, not its hash:
- **A check that is about a specific older setup** (for example the 1r steering, the 1p overturn checks, anything that names cap 1.05 or ramp 0.15) must now pass an explicit overlay `{"steerRamp": 0.15, "steerCarveCap": 1.05, "skidGrip": 20}`. It then keeps its old hash.
- **A check that is about the game as shipped** re-records its reference on the new defaults.
- A check that already used an explicit overlay or a character's own value keeps its hash.
- **A check that tests "a press turns at once"** (a heading change within 0.1 s of a press, principle "input responds on the same frame"): with ramp 0.5 the first 0.1 s of a hold turns ~2° instead of ~8°. Don't change its threshold. Ride it with the explicit old overlay above, and add a report-only line with its value on the new defaults.
- List every check you changed: name, which of the ways above, old hash, new hash.
- Re-record the bot baseline once at the very end. Say how many entries changed and how many stayed the same.

## 4. Acceptance (for Claude's machine; on yours, prove each as a relative check)
On machine fingerprint `6d935606`, Base, map default environment, **Built-in defaults with no overlay**, every ride below must give exactly this final hash. These are the hashes the old build (phase 2g.1, simCode `b5491195`) gave **with the overlay above**. On your machine, prove the same thing: each ride with no overlay on the new build equals the same ride with the overlay on the old build.

Turn lab (`turn-lab`), segment `p14`, entry speed 17, entry heading 0, inputs `[tick, turn, crouch]`:

| Ride | `inputs` | Ticks | Final hash |
|---|---|---|---|
| No keys | `[[0,0,0]]` | 1200 | `4c79b608` (unchanged: no keys) |
| Hold right 1 s | `[[0,0,0],[30,1,0],[150,0,0]]` | 360 | `73fe3b57` |
| Tap right 0.1 s | `[[0,0,0],[30,1,0],[42,0,0]]` | 240 | `960655a3` |
| Hold right 3 s (the edge lets go: a skid at tick 203, then the overturn rule) | `[[0,0,0],[30,1,0],[390,0,0]]` | 480 | `2368371d` |

Other maps, to the end:

| Ride | Final hash |
|---|---|
| Slalom ladder `v20-r20`, inputs `[[1,0,0],[19,-1,0],[175,0,0],[211,1,0],[367,0,0],[475,-1,0],[631,0,0],[685,1,0],[817,0,0],[1021,-1,0],[1033,0,0]]` (presses timed for the old turn; on the new defaults this ride passes 2 of 5 gates, which is expected) | `eab39fa4` |
| Wall lab `ch20`, no keys | `c951b439` (unchanged) |
| Wall lab `sb26`, no keys | `a1e54fb2` (unchanged) |
| Wall lab `cn20`, no keys | `01ee81e5` (unchanged) |
| Berms `f18-30`, `swish.scriptedRun` with no overlay (6/6 gates, no skid) | `ff9572c9` |
| Rollers `v12-h0.75`, `swish.scriptedRun` with no overlay | `0c70f3e5` (unchanged: no turns) |

Also:
1. The same rides **with** the overlay `{"steerRamp":0.5,"steerCarveCap":1.25,"skidGrip":17}` give the same hashes as without it (the overlay is now a no-op).
2. The same rides with `{"steerRamp":0.15,"steerCarveCap":1.05,"skidGrip":20}` give the old build's no-overlay hashes: Turn lab hold 1 s `0c9a3dc0`, tap `d7838266`, hold 3 s `1364159e`; Slalom `01d1ef75`; Berms f18-30 scripted `a0c4c80c`; the unchanged rides keep their hashes.
3. `swish.checks()` all pass with the changes from §3 (on the old build Claude saw 234 pass, 0 fail, 2 skipped: the two Wall steer checks).
4. Give the config hash of Built-in defaults with no overlay, and say whether it equals the old build's hash for the overlay above (Claude saw `80be8830` for the overlay, `8bd4bd17` for today's defaults).
5. An old run log recorded on phase 2g.1 with Built-in defaults still replays to its old final hash.
6. Orange with no overlay has an effective `steerRamp` of 1.0 s, and a `steerRamp` of 1.0 typed into the Tune panel is kept (not clamped to 0.5).


## Out of scope
- Any other default, the physics code, maps, bots, the swish and display.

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
- everything is in Node, plus one `verify_game_runtime` look at the Tune panel: the three keys show their new defaults, "Reset to default" goes to them, and `steerRamp` accepts 1.0;
- simCode will change, because the defaults are part of the sim; report before and after.

## Decisions during the build (2026-12-14, answers to the AI's questions, given by the map-building session on the user's request)
1. **Checks that now fail on behaviour** (ladder carver C cells, R 28 speed, 1m berms carve ≥ 0.9, berm-line smoothness, Overturn 8): ride them with the explicit old overlay `{"steerRamp":0.15,"steerCarveCap":1.05,"skidGrip":20}` (they test the old clean turn), plus a report-only line with each one's value on the new defaults.
2. **Anti-exploit** (Teal's taps beat alternating slalom; Base leads by 6 m, the check wants 20 m): old overlay + report line, flagged in the report as an open finding. No default or threshold changes. Claude looks at it after publish.
3. **Rides for the relative proofs:** exactly the §4 rides, Base only (the AI's copy seemed to miss the tables): Turn lab p14 no keys / hold 1 s / tap 0.1 s / hold 3 s; Slalom ladder v20-r20 with the given inputs; Wall lab ch20 / sb26 / cn20 no keys; Berms f18-30 and Rollers v12-h0.75 `scriptedRun`. Per ride: new build, no overlay = old build + the new overlay; new build + the old overlay = old build, no overlay. Plus Orange for item 6.
