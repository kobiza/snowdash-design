# Bot baselines

The stored bot baselines. The test strategy is in [`../automated-testing.md`](../automated-testing.md).

Since phase 1k.3, Claude runs the bot Test runner itself on the published build. The user doesn't copy reports or press buttons for this.

## The published build
- URL: `https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/` (non-production, published by the user).
- Dev mode: add `?dev`. Without it, the game ignores run specs.
- **URL mode:** `?dev#runspec=<spec>`, where `<spec>` is URL-encoded JSON (or gzip + base64url). The page skips the 3D renderer and shows the bot report in `<pre id="swish-run-report">`.
- **Script API** (on any `?dev` page): `await swishRun(spec)` returns the report. `swishRunStatus` is `idle` / `running` / `done` / `error`. `swishRunProgress` is `{done, total, elapsedSeconds}`. `swishRunError` holds the error. `await swishRunChecks()` runs the 8 run-spec checks.
- How Claude runs it: open the URL in the desktop app's built-in browser (or Claude in Chrome), then call `swishRun` through the JavaScript tool. Start long runs without `await` and poll for the result.
- Speed (12 cores, 11 workers): the full Slalom ladder (6 built-in characters × levels 1–3 × 5 variants, 1,080 cells) takes 46.8 s. Defaults only, levels 2 and 3 (144 cells), take ~10 s.

## Run spec (`swish-run.runspec/v1`)
```json
{"format":"swish-run.runspec/v1","name":"…","maps":[{"id":"slalom-ladder","hash":"54542a7d","segments":["v14-r28"]}],
 "characters":{"builtIn":"all","custom":[]},"environment":"map default",
 "config":{"name":"Built-in defaults","values":{}},"levels":[1,2,3],
 "variants":[{"name":"cap 1.2","overlay":{"steerCarveCap":1.2}}],"baseline":null}
```
- `segments` is optional. `characters.builtIn` takes `"all"` or a list of ids. `config.name` is "Built-in defaults" or "My current tuning", and then `values` holds the non-default keys. `report: "full"` adds the input rows.
- The first variant (no overlay) is added automatically and named after the config.
- The report's `spec` block is the exact spec that ran (with the map hash filled in). Pasting it back repeats the run.

## Baseline files
Format: `{"build","date","math","map","cells":{"L3 base v14-r28":"pass 5 <rideHash>", …}}`. The value is `status gatesPassed rideHash`. Level 1 isn't included.

| File | Map | Config | Math fingerprint | Cells | Recorded |
|---|---|---|---|---|---|
| `slalom-ladder@54542a7d.math-6d935606.json` | Slalom ladder `54542a7d` | Built-in defaults, 6 built-in characters, L2 + L3 | `6d935606` (the user's Mac and the desktop app's browser) | 144 (L3 61/72 pass, L2 67/72) | 2026-12-03, build phase-1k.3; identical to the user's 1k.2 report. **2026-12-05, phase-1l** (user's OK): 3 L3 cells re-recorded, hash only (L3 purple v17-r10 `0a439520`, L3 purple v20-r10 `a4948944`, L3 teal v20-r20 `4046262c`; tuning log #41). The game's built-in 6d935606 record was still phase-1k.3 on bundle index-DTjN-Ttv.js (the AI re-recorded only its Node `eb8640f0` record) |

- A baseline only applies on a machine with the same math fingerprint. If the fingerprint differs, the game ignores it and says so in `warnings`.
- The game also has its own built-in baseline for Node's fingerprint `eb8640f0`, which the platform AI uses in its check suite.

## How they're used
The procedure (when to run, how to inject a baseline, how to record a new one and when that's allowed) is in [`../automated-testing.md`](../automated-testing.md), §4 T1 and §5.

Verified on 2026-12-03: the inline baseline gives 144/144 `same`, and a tampered hash on `L3 base v14-r28` shows as `changed`.
