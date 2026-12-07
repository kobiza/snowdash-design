# Swish Run — Phase 1t: Log the Pump Window, Delete Test Mountain, Label Map Cells

This prompt is self-contained. Build on phase 1s (Berms load cue and fast-entry cells, on the 1r steering defaults).

**No physics change.** No ride changes in any way. This phase adds data to the run log, removes one map, and adds text labels to map cells. Build label: `phase-1t`.

## Why
We are building a **recipe player**: an agent that rides each map by a general rule based on the terrain ("crouch before the top, release just after it"), with no search. It checks two things: that a map tests what it should, and that the rule wins against "no input" and against "crouch held the whole way". Its first rule, Pump on the Rollers map, failed at first because we guessed wrong where the game's pump window opens:
- We used the roller's highest point. The window actually opens earlier, about 2–4 m before the crest on a downhill base.
- We measured it from extend events (`pitch`, `offsetMs`, early / best / late). Our best guess is that the window opens at whichever comes first of two moments:
  - the ground under the skis stops rising;
  - an `absorbCrest` (the crouched rider would have taken off here).
- On some rollers no window opens at all: on Rollers v16-h0.75, 4 of 5 rollers can't be pumped.

**We had to reverse-engineer this.** The game knows it exactly, so we want it in the run log.

Second, a map clean-up decided with the user:
- Test Mountain, the original random sandbox, goes away.
- A few map cells get a written label: what each cell tests, and which cells are past the limit on purpose.

## 1. Log the pump window
The sim already computes a pump window. It has a start, the best moment (`terrainPumpBest`), an end (`terrainPumpWindow`, 0.25 s), and the early / best / late timing of an extend. Make that window visible.

**New event `pumpWindow`**, one per window the sim opens. Log it at whichever moment is easier: when the window opens, or when it closes. Every field must be filled either way.

| Field | Meaning |
|---|---|
| `tick` | tick the window opens |
| `z` | rider z at that tick |
| `reason` | why it opened, in the code's own terms. For example `groundFallsAway` (the ground along the path stops rising past the tolerance) or `absorbCrest` (a crest passed crouched). If there are more cases, or the rule is different from our guess above, add a value and say so in the report. **That answer is the most important part of this phase.** |
| `bestTick` | tick of the best moment |
| `endTick` | last tick of the window |
| `speed` | rider speed at `tick`, m/s |
| `pitch` | ground pitch under the skis at `tick`, the same convention as the extend event's `pitch` |
| `crouched` | was the rider crouched at `tick` |
| `outcome` | `pump` (an extend inside the window gave a terrain pump), `none` (the window passed with no extend), or the extend's `result` if it was something else |

- **When to log.** Log a window whenever the sim computes one, crouched or not. If the sim only computes windows while crouched, log those, say so, and tell us whether a standing rider gets a window at all.
- **Timeline sample field `pumpWin`:** 1 while a window is open, 0 otherwise. This is for scripts that read the timeline at 120 Hz.
- **Summary.** Add `pumpWindows` (count) and `pumpWindowsUsed` (with `outcome` = pump) to the run summary next to the existing pump counts.
- **Everywhere events go.** The event and the field appear wherever timeline events and samples already go: run logs, `swish.simulate` timelines, scenario runs, Watch. No on-screen display in this phase.
- **Firm:** the event must not change the sim. Every final hash stays the same.

## 2. Delete Test Mountain
Remove the map `test-mountain` (the original sandbox: slalom, side slope, rollers, a kicker, a shelf, a tree corridor) from the game: from the map selection screen, `swish.listMaps()`, the Test runner and the bot specs.
- **The game must open somewhere else.** If Test Mountain is the map the game opens on, or the default anywhere (the first run, a missing map in a saved state, a `#tune` link without a map), use Slalom ladder (`slalom-ladder`) instead. That choice is flexible: say what you chose.
- **Old run logs, scenarios or Watch links that name `test-mountain`** show a clear message ("This map was removed") instead of an error. They must not fall back to another map silently.
- **Checks and bot baselines.** Remove the built-in checks, bot-baseline entries and scripted rides that only exist on Test Mountain. List each one you removed (name, what it checked). If a check tests a mechanic that exists only on Test Mountain (for example camber on its side slope, or its kicker), don't move it to another map: list it, and we decide what replaces it.
- **Keep the code.** Terrain and gate code that other maps also use stays. Remove only what belongs to this map alone.

## 3. Label map cells
Every map section already has a `note` (e.g. "12 m/s · 0.75 m"). Add a short label per cell for the cells below. Show it where the note is shown (the segment grid / map card and the info panel), and in `swish.exportMap` as a new section field `label`.

**Firm: map hashes must not change.** If the hash covers `note`, put the label in a field the hash doesn't cover. Rollers stays `aa0f3e72`, Tempo ladder stays `035b781f` and Arc track stays `b12c1b69`. Our regression sets and baselines are keyed on these hashes.

| Map | Cells | Label |
|---|---|---|
| Rollers | v12-h0.75, v12-h1.5, v16-h1.5, v20-h0.75 | `pump` |
| Rollers | v16-h2.5, v20-h1.5, v20-h2.5 | `absorb` |
| Rollers | v12-h2.5 | `mixed: pump only with a late release` |
| Rollers | v16-h0.75 | `control: nothing to pump` |
| Tempo ladder | t20-1.3, t23-1.0 | `limit marker: beyond what anyone rides` |
| Arc track | a20-r16 | `limit marker: beyond what anyone rides` |

The label wording is flexible if space is short. Keep the first word: pump / absorb / mixed / control / limit marker.

## 4. Don't change
- physics, config keys and their defaults, characters, environments;
- the geometry and hashes of the other maps, spawns, the start rule;
- bot logic, scenario / Watch / export formats (except the additions above), visuals, audio, the HUD.

## 5. Acceptance
Relative checks, on your machine:
1. **Same rides.** The rides below give the same final hash on the old build (1s) and the new one (1t). All are on Rollers, Base, Built-in defaults, no overlay, map default environment, inputs as `[tick, turn, crouch]`, run to the finish:
   - A, v12-h0.75: `[[1,0,0],[214,0,1],[297,0,0],[423,0,1],[506,0,0],[615,0,1],[697,0,0],[795,0,1],[873,0,0],[964,0,1],[1038,0,0]]`
   - B, v12-h0.75: `[[1,0,1]]` (crouch held)
   - C, v16-h0.75: `[[1,0,0],[153,0,1],[323,0,0],[324,0,1],[488,0,0],[489,0,1],[585,0,0],[648,0,1],[744,0,0],[807,0,1],[903,0,0]]`
   - D, v20-h0.75: `[[1,0,0],[123,0,1],[202,0,0],[258,0,1],[326,0,0],[385,0,1],[451,0,0],[507,0,1],[573,0,0],[627,0,1],[690,0,0]]`
2. **Ride A:** 5 `pumpWindow` events, all with `outcome` pump. Each of the 5 extends falls between that window's `tick` and `endTick`, and its `offsetMs` agrees with `bestTick` (offset ≈ (extend tick − `bestTick`) × 1000/120).
3. **Ride C:** report every `pumpWindow` (tick, reason, outcome). We expect windows on the last rollers only, and none on the first ones. If that's not what you see, report it; it's data, not a failure.
4. **Ride D:** report the `reason` of each window. We expect `absorbCrest` (or its equivalent) on most of them.
5. **Ride B:** report whether any window is logged (the rider is crouched the whole way and never extends).
6. **Map hashes.** Rollers, Tempo ladder and Arc track have the same map hash as in 1s. `swish.listMaps()` no longer lists `test-mountain`.
7. **Removed map.** A scenario naming `test-mountain` shows the "map removed" message.

For Claude, after publish (don't try to match these): on fingerprint `6d935606`, rides A–D gave `94ae843d`, `4bf78968`, `f6b85dd7`, `3a22b0d8` on phase 1r (simCode `e490620e`).

## 6. Report
- The exact rule that opens a pump window, in words, with every `reason` value. Say where it differs from our guess in "Why".
- Acceptance 1–7, one line each, with the event tables for rides A–D.
- Removed checks, bot-baseline entries and scripted rides, by name. The default map you chose instead of Test Mountain.
- Where the label is stored, and confirmation that the map hashes didn't change.
- simCode before and after: it should stay the same. Say if it doesn't, and why.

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
