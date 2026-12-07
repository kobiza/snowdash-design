# Swish Run — Phase 1r: Make the Tested Steering the Built-in Defaults

This prompt is self-contained. Build on phase 1q (the clean start, the Turn lab map `turn-lab`, scenario `start`).

## Why
For two weeks we have ridden and tested the steering with one overlay on top of the Built-in defaults:

```json
{"steerCarveCap": 1.05, "steerRamp": 0.15, "overturnAngle": 100, "overturnFade": 15}
```

- `steerCarveCap` 1.05 + `steerRamp` 0.15: a held key draws a clean arc and a short tap still turns a little (the user rode it and approved it).
- `overturnAngle` 100 + `overturnFade` 15: a hold that keeps turning past 100° from the mountain's fall line breaks the edge, and the berm walls never count (phases 1p and 1p.1).

A closed regression test set of 74 rides (Turn lab, Slalom ladder, Berms) passes on this overlay, and every ride's final hash is recorded. The user has approved it. Now these values become the game's own defaults, so a player with no tuning rides them, and the overlay goes back to empty.

**This is a defaults change only.** With no overlay, the new build must ride exactly as the old build did with the overlay: same hashes, tick for tick.

## 1. The change
Change the Built-in default of three keys. Nothing else.

| Key | Today | New default |
|---|---|---|
| `steerCarveCap` | 0 (off) | **1.05** |
| `steerRamp` | 0.1 s | **0.15 s** |
| `overturnAngle` | 0 (off) | **100°** |
| `overturnFade` | 15 | 15 (no change; listed so the four values stay together) |

- **Where:** the Built-in defaults layer only (the layer under character, environment and map). Update the range/label/help text if it names the old default ("default 0.1", "0 = off by default").
- **Characters:** a character that sets one of these keys itself keeps its own value. A character that doesn't set it now gets the new default. In the report, list for each character (Base, Green, Orange, Purple, Yellow, Teal) and each of the three keys whether it inherits the new default or keeps its own value, with that value.
- **Saved tuning:** a saved tuning (local storage, a tuning export, a `#tune` link) that holds a key at exactly the **old** default (`steerRamp` 0.1, `steerCarveCap` 0, `overturnAngle` 0) and was saved as "same as default" follows the new default, as in visual pass 2.5. A value the player changed on purpose stays. Say how you tell the two apart.
- **Old run logs and replays:** a run log replays with the values it recorded, so every old run log still replays exactly and gives its old final hash. If a run log doesn't record these keys, replay it with the old defaults (0 / 0.1 / 0), and say which run logs that applies to.
- **Tune panel:** the three keys show their new defaults, and "Reset to default" goes to the new values. `differsFromDefaults` in the export `context` is false for a config equal to the new defaults.

## 2. Don't change
Physics code, the steering and overturn mechanisms, other keys and their defaults, characters' own values, environments, maps and their hashes, spawns, the start rule, bots' logic, scenario / Watch / export formats, visuals and audio. Build label: `phase-1r`.

## 3. Check references and bot baselines
Some built-in checks and the bot baseline ride on Built-in defaults, so their reference hashes move with the defaults. That is expected.
- Re-record only the references whose ride uses Built-in defaults for one of these keys. A check that already rode with an explicit overlay or character value must keep its old hash.
- List every reference you re-recorded: check name, old hash, new hash.
- Re-record the bot baseline in the same way, and say how many entries changed and how many stayed the same.
- Replays of saved run logs inside the checks must keep their old hashes (see §1).

## 4. Acceptance
On machine fingerprint `6d935606`, Base, map default environment, **Built-in defaults with no overlay**. Every scenario below must give exactly this final hash. These are the hashes the old build (phase 1q, simCode `88b11a05`) gave with the overlay above, so they prove the new defaults equal the tested overlay.

Turn lab (`turn-lab`, map hash `e64baccb`), segment `p14`, `start: {"speed": 17, "heading": 0}`, inputs as `[tick, turn, crouch]`:

| Ride | `inputs` | `until` | Final hash |
|---|---|---|---|
| No keys | `[[0,0,0]]` | 10 | `4c79b608` |
| Hold right 1 s | `[[0,0,0],[30,1,0],[150,0,0]]` | 3 | `a2772988` |
| Tap right 0.1 s | `[[0,0,0],[30,1,0],[42,0,0]]` | 2 | `e3fb533c` |
| Hold right 3 s (the overturn rule breaks the edge) | `[[0,0,0],[30,1,0],[390,0,0]]` | 4 | `b4999b7b` |
| Hold right, release at tick 218 | `[[0,0,0],[30,1,0],[218,0,0]]` | 4 | `86b5506e` |

Slalom ladder (`slalom-ladder`, map hash `54542a7d`), segment `v20-r20`, no `start`, run to the finish:

| Ride | `inputs` | Final hash |
|---|---|---|
| One hold per gate | `[[1,0,0],[19,-1,0],[175,0,0],[211,1,0],[367,0,0],[475,-1,0],[631,0,0],[685,1,0],[805,0,0],[1021,-1,0],[1033,0,0]]` | `e6ed6ba5` |

Berms (`berms`, map hash `e4eaa729`), segment `f18-30`: `swish.scriptedRun({map:'berms', segment:'f18-30'})` with no overlay → `e1401c92`.

Also:
1. The same seven rides **with** the old overlay `{"steerCarveCap":1.05,"steerRamp":0.15,"overturnAngle":100,"overturnFade":15}` give the same hashes as without it (the overlay is now a no-op).
2. The Hold-right-3-s ride and the release-at-tick-218 ride each log exactly one `overturn` event (the release ride lets go just as the rule acts); No keys, Hold right 1 s, Tap and the Slalom ride log none. (Corrected 2026-12-06: the first version said the release ride logs none, which was wrong.)
3. `swish.checks()` all pass, with the re-recorded references from §3.
4. The config hash of Built-in defaults with no overlay. If the config hash is computed from the effective values, it should equal the old build's hash for the overlay above (`5453302f`); if it isn't, say what it's computed from.
5. An old run log recorded on phase 1q with Built-in defaults (no overlay) still replays to its old final hash.

## 5. Report
- The change, and the per-character table from §1.
- How saved tuning that holds the old default is handled.
- Acceptance 1–5 and the seven hashes, each marked same / different. If any hash differs, stop and report it: don't change anything else to make it match.
- Every re-recorded check reference and the bot-baseline counts (§3).
- simCode before and after (it changes, because the defaults are part of the sim; say if it doesn't).
- Anything you couldn't run in the browser, marked as not confirmed.
