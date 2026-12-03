# Swish Run: Bot Test Runner

Design note. Build spec: `prompts/phase-1g-bot-test-runner.md` (not run yet; needs phase 1f). An automatic, deterministic tool that runs bots over the test maps with every character and reports whether each config is viable. Pulls the GDD's "bots for level checks" (phase 3) forward into the tuning phase.

Depends on: `config-layers.md` (characters, environments), `test-maps.md` (the maps and their predictions).

---

## 1. Goals
- Check that a config, character or environment is **viable**: can the course be finished, and by how much margin.
- Check that every **new map** is passable, and by whom, before anyone plays it.
- Keep **character identity**: a character that should be weak somewhere stays weak there after base tuning.
- Find **exploits**: input sequences that beat clean skiing.

Non-goal: judging fun. The bot is a gate, not a judge. "What's fun" stays the user's call; we never tune to raise bot scores.

## 2. Constraints
- **Headless and deterministic only.** It runs the same sim step as the game at 120 Hz with no rendering. The same inputs always give the same result.
- **In the game, from the admin/dev screen.** The user has no code access, so it can't be an external script. A "Test runner" screen inside the dev tools, next to "Run checks".
- **The bot only uses player input** (`turn` −1/0/1, `crouch`). It never reads or writes physics. So every bot run is an ordinary run log and can be watched with "Replay".

## 3. Three levels

| Level | Question | How |
|---|---|---|
| **1. Geometry** (no bot) | Is the map physically possible? | Formulas from `tuning-workflow.md` §5.3: required radius per gate vs. carve radius at arrival speed; crest radius vs. takeoff speed. Fast, rough |
| **2. Expert** (search) | Does *any* input sequence pass? | Deterministic search over input sequences (e.g. beam search between gates). If it fails, the character truly can't pass: hard fail |
| **3. Human-like** | Can a normal player pass? | A controller that aims for the next gate, with human limits: ~150 ms reaction delay, minimum press length, limited side switches per second, no frame-perfect timing |

- Expert passes and human fails → the character is hard to control. A finding, not a bug.
- Expert is much faster than human through odd inputs → possible exploit. Report it.

## 4. The run screen
Choose:
- **Maps:** all test maps, one map, or one segment.
- **Characters:** all, or one.
- **Environment:** the map's default, or an override preset.
- **Config overlay:** an optional partial JSON pasted in (same as "Paste config"), applied on top for this run only.
- **Bot levels:** 1 / 2 / 3, any mix.

Then "Run". Results show as a matrix (character × map/segment). Each cell opens its run log, with "Replay" to watch it.

**Variants (added after the 1g report, 2026-12-02; build spec `prompts/phase-1g1-test-runner-screen-variants.md`):** instead of one overlay, a list of named overlays (e.g. Purple with `steerCarry` 0.06 / 0 / `steerRamp` ×1 / `steerRate` ×1.15), run on the same maps and levels and shown side by side, with a diff against the current values. "Copy report" includes every variant. This lets the user test after each change without asking the platform AI to run anything. The bot's own technique values (e.g. edge feel 0.75 of `slipLo`) are config in the Rules layer, so they can be varied the same way.

## 5. Report (JSON, pasted into the chat)
Format `swish-run.botreport/v1`, self-describing like the other exports. Per cell:
- Map id + hash, segment, character, environment, config overlay, bot level, build.
- Pass / fail, and the reason for a fail (missed gate i, crash cause, stopped).
- Time, average/top speed, skid %, airtime, crashes, pumps.
- **Margin:** the smallest ratio of available to required (radius, crash threshold, takeoff speed). For example 13 m available vs. 11 m required = 1.18.
- Prediction vs. observed for test map segments (reuse the 1e predictions).
- The bot's input track, so the run can be replayed.

## 6. Expectations
Kept as data next to each map, in two kinds:
- **Required for all:** e.g. the base course is finishable at level 3 by every character.
- **Identity:** e.g. "Orange fails the tight slalom row at level 3", "Blue has the longest airtime on Map C". Breaking one means tuning has erased a character's identity.

A map is accepted when all its "required" expectations pass. New maps go through the same matrix.

## 7. Order
1. Characters and environments (`config-layers.md`).
2. Level 1 + level 3 on the test maps, with the report.
3. Level 2 (search), the heaviest.

## 8. Open points
- The search budget for level 2 (time per segment) so a full matrix stays practical in the browser.
- Human-like limits: start values, and should they be config entries (they should, under Rules).
- Where expectations live: in the map file, or a separate expectations file per map.

**Crouch, extend and air technique:** level 2 and level 3 follow `technique.md` (§4 there lists the bot rules, the checks and the per-extend report).
