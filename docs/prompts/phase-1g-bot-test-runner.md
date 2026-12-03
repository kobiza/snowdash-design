# Swish Run — Phase 1g: Bot Test Runner

## Why
With characters and environments (phase 1f) the number of combinations grows fast: 6 characters × 3 environments × every test map segment. Playing all of them by hand isn't practical, and we want every new map to be checked against every character before anyone plays it. We need an automatic, deterministic tool that runs bots over the maps and tells us, per character, whether a config is **viable** and by how much margin.

The bot is a **gate, not a judge**: it says whether something is possible and how close to the limit it is. Whether it's fun stays a human call. This prompt is self-contained.

Keep the architecture rules: headless, deterministic, same sim step and config as the game, no rendering.

## 1. The runner screen (dev tools)
A **Test runner** screen in the dev tools, next to "Run checks" (I have no code access, so everything runs from here).
- Choose **maps** (all test maps / one map / one segment), **characters** (all / one), **environment** (map default / an override / all), an optional **config overlay** (partial JSON, same format as Paste config, applied for this run only), and **bot levels** (1, 2, 3, any mix).
- "Run" executes headless in the background, with a progress bar and a Cancel button; the game stays usable.
- Results show as a **matrix**: rows = characters, columns = map segments. Each cell is coloured pass / fail / report, shows the margin, and opens the cell's run log with a **"Replay"** button to watch the bot's run.
- "Copy report" / "Download report" exports everything as JSON (§4).

## 2. Three bot levels
All bots act **only through player input** (`turn` −1/0/1, `crouch`), exactly like a player. They never read or write the physics state beyond what a player could see (position, speed, heading, the course ahead). So every bot run is an ordinary run log and replays exactly.

| Level | Question | How |
|---|---|---|
| **1 · Geometry** | Is the segment physically possible? | No sim run. Use the prediction model from the test maps: required radius vs. R_lim at the arrival speed (Slalom ladder), takeoff speed vs. roller crest (Rollers). Fast, rough. **Include the character keys the phase 1f grade ignores:** with side biases, use the weaker side's steering rate and grip; with `edgeSwitchTime`, use the reduced grip for the first part of each turn. (In 1f, Teal graded exactly like Base because of this) |
| **2 · Expert** | Does *any* input sequence pass? | A deterministic search over input sequences (e.g. a beam search planned gate to gate, scored by gates passed, speed, then time). If it fails, the character truly can't pass: a hard fail. Time budget per segment configurable (default ~2 s of compute) |
| **3 · Human-like** | Can a normal player pass? | A controller that aims for the next gate on the pole line, with human limits (all `rules` config, so they're tunable): reaction delay `botReaction` 0.15 s, minimum press `botMinPress` 0.06 s, at most `botMaxSwitches` 4 side switches per second, no frame-perfect timing (inputs quantized to `botInputStep` 1/30 s) |

- Level 2 much faster than level 3 through unusual inputs (e.g. many quick switches) → flag it as a **possible exploit** in the report.
- Level 2 passes and level 3 fails → the character is hard to control. That's a finding, not a bug.
- On Rollers, levels 2 and 3 use crouch/extend; level 3 times them with the same human limits.

## 3. Expectations
Expectations are data stored with each map (map definition), in two kinds:
- **Required for all**: e.g. "every character passes the C cells at level 3", "every character finishes Test Mountain at level 3".
- **Identity**: e.g. "Orange fails Slalom ladder R 10 at 17 m/s at level 3", "Yellow has the longest airtime on Rollers 2.5 m", "Green has the lowest peak slip on v17-r14". When one breaks, base tuning has erased a character's identity.

Seed the expectations from the phase 1f report (the per-character grids), for example: Green C on v20-r20 and S on v14-r10 (steering-limited at low speed); Purple S on v20-r20 and E on v20-r28; Orange has the most takeoffs on Rollers h2.5. Mark them as identity expectations, not required ones. The runner shows broken expectations at the top of the results. A map counts as **accepted** when all its "required" expectations pass.

## 4. Report (`"format": "swish-run.botreport/v1"`)
Self-describing like the other exports (`units`, `fields`, `note`). Contents:
- **Identity:** build, simCode, date, the runner settings (maps, characters, environments, overlay, levels).
- **Per cell:** map id + hash, segment, character id + modifiers, environment id + source, bot level, pass / fail / report, fail reason (missed gate i, crash cause, stopped, time limit), time, average / top speed, skid %, airtime, crashes, pumps, **margin** (the smallest available/required ratio: radius, crash threshold, takeoff speed), arrival speed per gate, prediction vs. observed for test-map segments, and the input track (enough to replay).
- **Which limit:** in every turn the run logs already report `usedMargin`; also report `limitedBy` (`grip` or `steer`: which term of max(v²/grip, v/steerRate) was larger). The same `usedMargin` 1.00 means very different things: Green below ~18 m/s is held back by its steering rate and can't skid, while Base is held back by grip. Add `limitedBy` to the player run logs' `turns` too.
- **Summary:** pass counts per character and per level, broken expectations, exploit flags, and cells where levels disagree (1 vs. 2 vs. 3).
- Keep it compact: put the full per-tick timeline only in the per-cell run logs, not in the report.

## 5. Map acceptance
Adding a new map should come with running it through the runner. Add an "Accept map" action that runs the map's required expectations for all characters at levels 1 and 3, and stores the result (pass/fail, date, build, map hash) with the map. The map screen shows a small badge: accepted / not accepted / outdated (the map or build changed since).

## 6. Checks
- **Determinism:** the same runner settings twice give identical reports (byte for byte, except the date).
- **Replay:** every bot run log replays to its final hash in the game.
- **Input only:** the bots produce nothing but player input rows (inspect: the run log has no state writes).
- **Sanity:** level 3 passes every C cell of Slalom ladder with `base` on `packed`; level 1 and level 2 agree on S cells (level 2 fails where geometry says impossible, within ±5% margin).
- **Known disagreement (Slalom ladder v17-r14):** the grade is S at margin 0.97 (an "edge" cell, 3% under the limit), but the scripted carver passes 5/5 with no skid. A 3% margin is inside what the simple model can't resolve (gravity helps a little when turning toward the fall line, and the 8° slip allowance). Make **edge cells report-only** in the scripted-vs-grade check, like E cells, and show the scripted result next to them. Also show it for Teal: its strong side has 1.2× grip, so its scripted runs reach `usedMargin` 0.83–0.85 without a skid, which only the side-aware grade (level 1, §2) explains.
- **Exploit guard:** level 2 on a straight with no gates never gains speed from side switches beyond the phase 1 anti-spam limit.
- **Performance (report):** time for the full matrix (all test maps × all characters × packed × levels 1 and 3), and for level 2 per segment. Keep the game responsive while it runs.

## Out of scope
Judging fun, auto-tuning (the runner never changes config on its own), cloud runs, leaderboards, ghosts.

## Done when
I open the Test runner, pick "all test maps × all characters × map default × levels 1 + 3", press Run, and get a matrix I can read. I tap a failed cell, press Replay, and watch the bot miss the gate it failed on. I copy the report and anyone reading it can tell, per character, where it passes, where it fails, and by how much. Adding level 2 to the same run shows where a better player could still pass. I can accept a test map and see its badge.
