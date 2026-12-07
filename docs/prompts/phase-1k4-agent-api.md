# Swish Run — Phase 1k.4: Every Dev Action as a Console API (Agent Access)

## Why
Since phase 1k.3, an AI agent tests every build itself. It opens the published build with `?dev` in a browser and calls `swishRun(spec)`. It ran the full Slalom ladder (1,080 cells) in 47 s and compared every cell to a stored baseline. Nobody pressed a button.

The rest of the dev tools are still buttons only, so the agent still asks me to copy and paste:
- map exports (**Tune › Data › Map and run › Copy map**)
- the config, character and environment exports (**Tune › Data › Export**)
- the UI glossary (**Tune › Data › Checks › Copy UI glossary**)
- the check suite (**Tune › Data › Checks › Run checks**), which only you run, in Node
- run logs, replays and scripted runs

Goal: **every dev action in the panels is also a function under `window.swish`.** It uses the same code path as the button and returns the same JSON the button copies. Then anything I can do in the panels, an agent can do from the console. The only things left to a human are riding, feel, fun ratings and publishing.

This prompt is self-contained. It changes no sim, physics, defaults, bot technique or maps. Every sim hash, ride hash, replay, map hash and the bot baseline must stay the same.

## 1. Rules for the whole API
1. **Same code as the button.** Each function and its button call one shared internal function. The JSON a function returns is byte-identical to what the button copies (timing fields and `exportedAt` aside).
2. **Dev only.** `window.swish` exists only in dev mode (`?dev` or the stored dev flag). Its code loads on demand, as the 1k.3 runner does, so players never download it.
3. **No dialogs.** A confirmation in the UI becomes a parameter. Nothing waits for a click.
4. **Read and dry-run by default.** A function that changes stored state (tuning, presets, custom characters or environments, calibration, acceptance, baseline) doesn't change anything unless called with `{apply: true}`. Without it, it returns what *would* change, as a diff.
5. **Never touch My current tuning implicitly.** Only `swish.tuning.set(…, {apply: true})` and `swish.tuning.reset({apply: true})` change it. Runs, replays and simulations use their own config and leave the live state alone.
6. **Async and explicit.** Every function returns a promise. Long jobs update `swish.status()` (`{job, state: "idle" | "running" | "done" | "error", done, total, elapsedSeconds, error}`). Errors reject with a readable message and never hang.
7. **Self-describing.** Every returned export carries its `context` block (as in phase 1k.2). `swish.help()` lists every function with its signature, one line on what it does, its glossary `label` and `where`, and whether it reads, runs or writes.
8. **Keep 1k.3 working.** `swishRun`, `swishRunChecks`, `swishRunEncode` and the `swishRun*` status globals stay as they are, as aliases. URL mode (`?dev#runspec=`) is unchanged.

## 2. The functions
Names are suggestions. Keep the grouping, and tell me any name you change.

**Discovery and state**
- `swish.help()`
- `swish.info()`: build, `simCode`, `machine.mathFingerprint`, worker count, dev flag, the selected map / segment / character / environment, and whether the live tuning differs from the built-in defaults.
- `swish.status()`

**Exports (read only)**
- `swish.exportGlossary()`: the same as **Copy UI glossary**.
- `swish.exportConfig()`: the **Full config** export.
- `swish.exportCharacter(id)` and `swish.exportEnvironment(id)`: built-in or custom.
- `swish.listMaps()`: id, name, hash, frozen, accepted status, segment ids.
- `swish.exportMap(id)`: the same as **Copy map** for any map, not only the loaded one.
- `swish.listCharacters()`, `swish.listEnvironments()`, `swish.listPresets()`

**Tuning (writes need `{apply: true}`)**
- `swish.tuning.get()`: the base values that differ from the built-in defaults, plus the selected character and environment.
- `swish.tuning.set(values, opts)`: the same as **Tune › Data › Paste › Apply**. It takes every form the paste box takes.
- `swish.tuning.reset(opts)`: the same as **Tune › Data › Presets › Reset all**.
- `swish.presets.save(name, opts)`, `swish.presets.load(name, opts)`, `swish.presets.delete(name, opts)`
- `swish.characters.save(def, opts)` and `swish.characters.delete(id, opts)`, and the same for environments.

**Runs, replays and simulation (no stored state changes)**
- `swish.run(spec)`: the 1k.3 run spec (the same as `swishRun`).
- `swish.checks({filter})`: **Run checks**, the full suite. Returns the same list your Node run prints: `[{name, pass, detail, group}]`, with group totals. `filter` is an optional substring or group name. There's no time limit, and progress shows in `status()`.
- `swish.replay(runLog)`: the same as **Replay last run**, for any run log I give it. Returns `{finalHash, expectedHash, match, ticks, events, cues}`. `cues` holds the summary values a run log has (hiss time, leads, skids).
- `swish.simulate({map, segment, character, environment, config, inputs, rider})`:
  - Rides the given input rows (`[tick, turn, crouch]`, each held until the next row) from the segment's spawn, or from the map top for a free ride.
  - Uses the given config: `{"name": "Built-in defaults" | "My current tuning", "values": {…}}` plus an optional `overlay`, as in a run spec.
  - Returns a full run log, with `context`, `effective` and the per-tick samples the run log already has.
  - `rider` defaults to `"replay"`.
  - This is how I'll ask "the same presses with `steerRamp` 0.25 instead of 0.5".
- `swish.scriptedRun({map, segment, config})`: the same as **Copy scripted run**.
- `swish.cellRunLog(report, cell)`: the same as **Results › cell › Copy cell run log**, from a report object and a cell name.
- `swish.lastRun()`: the same as **Copy last run (L)**, or `null` if there's no run.

**Maps (writes need `{apply: true}`)**
- `swish.maps.recalibrate(id, opts)`: without `apply`, returns old and new pitch per row and the new hash. With `apply`, it does what **Recalibrate › Apply** does.
- `swish.maps.resetCalibration(id, opts)`: the same as **Back to built-in slopes**.
- `swish.maps.accept(id, report, opts)`: the same as **Accept map**, for the configuration of that report.

**Bot baselines**
- `swish.baselines.list()`: every baseline the game knows, built-in ones and the one stored on this device, each with `{source, build, date, math, map, cells: count}`.
- `swish.baselines.export(math?)`: the baseline for a fingerprint (default: this machine) in the run-spec `baseline` format.
- `swish.baselines.record(report, opts)`: the same as **Record bot baseline…**, device storage only, with `{apply: true}`.

**UI-only actions:** riding, the HUD and menus, **Fun?**, the Result card buttons, Close/Back buttons and sound get no function. Mark them `"api": "UI only"` in the glossary (§4).

## 3. Built-in bot baselines and the no-silent-re-record rule
- Today the game has a built-in bot baseline for Node's math fingerprint `eb8640f0`. **Add a second built-in baseline for fingerprint `6d935606`** (my machine), exactly as given in the appendix. It is the Slalom ladder `54542a7d`, Built-in defaults, 6 built-in characters, levels 2 and 3, 144 cells. It was recorded with phase-1k.3 and matches my phase-1k.2 report cell for cell.
- The **Bot baseline** check uses whichever built-in baseline matches the machine's fingerprint. A device-recorded one still takes precedence when it matches, as today.
- **Never re-record or edit a built-in baseline on your own**, not even as part of a change that is meant to alter bot rides. If a default-config bot ride changes, the check fails. Report which cells changed (cell, old and new `status gates rideHash`, and whether `configHash` changed), explain why, and wait for my OK. I keep my own copy of these baselines and compare after every build. An unannounced edit will show up as a mismatch.

## 4. Glossary
- Add `"api"` to every glossary entry: the function name (for example `"swish.exportMap(id)"`), or `"UI only"`.
- A check fails if a `button`, `checkbox`, `selector` or `field` entry has no `api` value.
- Add the new functions to `swish.help()` and keep it consistent with the glossary. A check compares the two.

## 5. Checks
- **No sim change:** every sim fingerprint, replay, map hash and bot baseline is unchanged. The full suite passes as in 1k.3 (83/83 in Node), plus the new checks.
- **Same as the button:** for **Copy map** (every test map), **Full config**, one character, one environment, **Copy UI glossary**, **Copy scripted run** (one Slalom ladder cell) and **Copy cell run log** (one cell), the function's JSON equals the button's (timing and `exportedAt` aside).
- **Replay:** `swish.replay` on the check suite's run logs matches their final hashes. A run log with one input row changed gives `match: false`.
- **Simulate:** `swish.simulate` with a run log's own spawn, config and input rows gives the same final hash as that run log. The same inputs with a changed overlay give a different hash and leave the live tuning unchanged.
- **Dry run:** every write function without `apply` changes nothing in storage (compare storage before and after) and returns a diff. With `apply` it does what the button does.
- **Live state untouched:** `run`, `checks`, `replay`, `simulate`, `scriptedRun` and the exports leave **My current tuning**, the selected character, environment and map, and storage unchanged.
- **Checks via the API:** `swish.checks()` in the browser returns the same names and pass/fail as your Node run, and the same hashes on a machine with the same fingerprint.
- **Built-in baseline:** `swish.baselines.export("6d935606")` equals the appendix exactly (the same JSON after key sorting). On a `6d935606` machine, the Bot baseline check passes with 144 cells compared, 0 changed.
- **Dev only:** without the dev flag, `window.swish` is undefined, and the API code isn't downloaded.
- **Glossary:** every entry has `api`. `help()` and the glossary agree.

## Report after building
- `swish.help()` output in full.
- Any function name you changed from §2, and why.
- An example `swish.simulate` call and the top of its result.
- The full check list (pass/fail), with the new checks marked.
- The glossary entries you marked "UI only".

## Out of scope
Physics, defaults, maps, characters, bot technique (including level 3 ramp anticipation), the cross-machine math module, and publishing or deploy automation.

## Done when
An agent opens the published build with `?dev` and can, without any click:
- export any map, config, character, environment or the glossary
- run every check
- replay any run log, and simulate any input rows under any config
- run bot specs, and compare them against the built-in baseline for its machine

And it can only change stored state when it asks to, with `{apply: true}`.

## Appendix: built-in bot baseline for math fingerprint `6d935606`
Use exactly this JSON (Slalom ladder `54542a7d`, Built-in defaults, levels 2 and 3):

```json
{"build":"phase-1k.3","date":"2026-12-03","math":"6d935606","map":"54542a7d","cells":{"L2 base v14-r28":"pass 5 1957fdd8","L3 base v14-r28":"pass 5 18f7f744","L2 base v14-r20":"pass 5 f29a4974","L3 base v14-r20":"pass 5 f5fc20cf","L2 base v14-r14":"pass 5 047ec011","L3 base v14-r14":"pass 5 048cf2ce","L2 base v14-r10":"pass 5 5dac8fb3","L3 base v14-r10":"pass 5 9289c3e6","L2 base v17-r28":"pass 5 2b4d01a6","L3 base v17-r28":"pass 5 b1497ab6","L2 base v17-r20":"pass 5 7c706160","L3 base v17-r20":"pass 5 a9e7f2ad","L2 base v17-r14":"pass 5 e7ead9a4","L3 base v17-r14":"pass 5 dc8fa05a","L2 base v17-r10":"pass 5 920e6c65","L3 base v17-r10":"pass 5 ae26ddac","L2 base v20-r28":"pass 5 7adf9425","L3 base v20-r28":"pass 5 c295d96c","L2 base v20-r20":"pass 5 4b3eb1ed","L3 base v20-r20":"pass 5 1aad3d88","L2 base v20-r14":"pass 5 4e821b89","L3 base v20-r14":"pass 5 19934c64","L2 base v20-r10":"pass 5 b0836af2","L3 base v20-r10":"pass 5 4324591c","L2 green v14-r28":"pass 5 836388ad","L3 green v14-r28":"pass 5 32e1314f","L2 green v14-r20":"pass 5 46ce1152","L3 green v14-r20":"pass 5 2f252941","L2 green v14-r14":"pass 5 13c28bcf","L3 green v14-r14":"pass 5 919eb24a","L2 green v14-r10":"pass 5 4a70840a","L3 green v14-r10":"pass 5 00884460","L2 green v17-r28":"pass 5 ddfbccf8","L3 green v17-r28":"pass 5 77a625fb","L2 green v17-r20":"pass 5 0512e477","L3 green v17-r20":"pass 5 606b91f3","L2 green v17-r14":"pass 5 b5f1f9c9","L3 green v17-r14":"pass 5 fc26fa46","L2 green v17-r10":"pass 5 e09949a3","L3 green v17-r10":"pass 5 a8d6673c","L2 green v20-r28":"pass 5 b23dbbe7","L3 green v20-r28":"pass 5 88a5abeb","L2 green v20-r20":"pass 5 322ede92","L3 green v20-r20":"pass 5 d8b0e34d","L2 green v20-r14":"pass 5 c6a9a68c","L3 green v20-r14":"pass 5 41debe30","L2 green v20-r10":"pass 5 07aa3695","L3 green v20-r10":"pass 5 b00fb56b","L2 orange v14-r28":"pass 5 53028809","L3 orange v14-r28":"pass 5 382e3038","L2 orange v14-r20":"pass 5 405f174f","L3 orange v14-r20":"pass 5 00c70ee9","L2 orange v14-r14":"pass 5 734a1681","L3 orange v14-r14":"pass 5 303f26b6","L2 orange v14-r10":"pass 5 2437ec34","L3 orange v14-r10":"fail 3 311db2d0","L2 orange v17-r28":"pass 5 59e7d0e8","L3 orange v17-r28":"pass 5 5e08336b","L2 orange v17-r20":"pass 5 8265ed31","L3 orange v17-r20":"fail 4 be1e01f1","L2 orange v17-r14":"pass 5 18c25e69","L3 orange v17-r14":"pass 5 d800790c","L2 orange v17-r10":"pass 5 ba5ad4f9","L3 orange v17-r10":"pass 5 39b23e01","L2 orange v20-r28":"pass 5 a9282d65","L3 orange v20-r28":"pass 5 614cc3fb","L2 orange v20-r20":"pass 5 0d26794d","L3 orange v20-r20":"pass 5 a24ff64a","L2 orange v20-r14":"pass 5 13854205","L3 orange v20-r14":"pass 5 241e296a","L2 orange v20-r10":"fail 2 ea36d957","L3 orange v20-r10":"pass 5 da93ee8f","L2 purple v14-r28":"pass 5 7fa425df","L3 purple v14-r28":"fail 4 00a37283","L2 purple v14-r20":"pass 5 8e23a39d","L3 purple v14-r20":"pass 5 b367127d","L2 purple v14-r14":"pass 5 f4e45385","L3 purple v14-r14":"fail 4 267e8b66","L2 purple v14-r10":"pass 5 cd1a31d9","L3 purple v14-r10":"fail 4 dbaccfa6","L2 purple v17-r28":"pass 5 b9284ac0","L3 purple v17-r28":"pass 5 91b2a10e","L2 purple v17-r20":"pass 5 2feaa4f3","L3 purple v17-r20":"pass 5 e4a16ab1","L2 purple v17-r14":"pass 5 afcac3f1","L3 purple v17-r14":"fail 4 5df58855","L2 purple v17-r10":"pass 5 27774f4b","L3 purple v17-r10":"fail 3 b0e0f55a","L2 purple v20-r28":"pass 5 827ca153","L3 purple v20-r28":"pass 5 ef40c68c","L2 purple v20-r20":"pass 5 a4cfb058","L3 purple v20-r20":"pass 5 d8ce32e2","L2 purple v20-r14":"fail 2 3454af37","L3 purple v20-r14":"fail 2 1a530785","L2 purple v20-r10":"fail 1 d124b886","L3 purple v20-r10":"fail 3 34751376","L2 yellow v14-r28":"pass 5 c39d54f3","L3 yellow v14-r28":"pass 5 47699cfa","L2 yellow v14-r20":"pass 5 cf65c91e","L3 yellow v14-r20":"pass 5 f07515d6","L2 yellow v14-r14":"pass 5 14089e6c","L3 yellow v14-r14":"pass 5 2be9324b","L2 yellow v14-r10":"pass 5 d533e07a","L3 yellow v14-r10":"pass 5 c546097a","L2 yellow v17-r28":"pass 5 b275b8f7","L3 yellow v17-r28":"pass 5 ac11b1c0","L2 yellow v17-r20":"pass 5 2d5548b7","L3 yellow v17-r20":"pass 5 5ba30d7b","L2 yellow v17-r14":"pass 5 045ead7c","L3 yellow v17-r14":"pass 5 625e92e9","L2 yellow v17-r10":"pass 5 eb33cbc1","L3 yellow v17-r10":"pass 5 2b5d7cdf","L2 yellow v20-r28":"pass 5 bb0b754e","L3 yellow v20-r28":"pass 5 a6afa429","L2 yellow v20-r20":"pass 5 f63c39b5","L3 yellow v20-r20":"pass 5 af53c10a","L2 yellow v20-r14":"pass 5 c09d1425","L3 yellow v20-r14":"pass 5 37dd3814","L2 yellow v20-r10":"fail 4 9e8fb9ac","L3 yellow v20-r10":"pass 5 84bc3df8","L2 teal v14-r28":"pass 5 887ac542","L3 teal v14-r28":"pass 5 42b937e7","L2 teal v14-r20":"pass 5 7f6fc857","L3 teal v14-r20":"pass 5 d4c6420f","L2 teal v14-r14":"pass 5 ed8a7193","L3 teal v14-r14":"pass 5 dab6224c","L2 teal v14-r10":"pass 5 cd6f3eff","L3 teal v14-r10":"fail 3 2f9d348b","L2 teal v17-r28":"pass 5 4c71e060","L3 teal v17-r28":"pass 5 a6964136","L2 teal v17-r20":"pass 5 5b55d114","L3 teal v17-r20":"pass 5 dd6d96ac","L2 teal v17-r14":"pass 5 9e8b8ed9","L3 teal v17-r14":"pass 5 3b60cc28","L2 teal v17-r10":"pass 5 e22ba98f","L3 teal v17-r10":"pass 5 e5e593d7","L2 teal v20-r28":"pass 5 552797c6","L3 teal v20-r28":"pass 5 da393a01","L2 teal v20-r20":"pass 5 467e6280","L3 teal v20-r20":"fail 3 d101f53e","L2 teal v20-r14":"pass 5 9f09620e","L3 teal v20-r14":"pass 5 5cde411e","L2 teal v20-r10":"fail 1 3f05f319","L3 teal v20-r10":"pass 5 cf10157a"}}
```
