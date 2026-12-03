# Swish Run — Phase 1k.3: Run Spec, URL Mode and a Faster Test Runner

## Why
I run the bot **Test runner** (T) often, and two things slow me down:

1. **Setting it up by hand.** I pick the maps, characters, environment, **Test runner › Config**, **Test runner › Bot levels** and type every variant into **Test runner › Variants**. A typo or a forgotten variant costs a whole run. Once, a run used my saved tuning when we thought it used the defaults.
2. **Run time.** The last run (Slalom ladder, 6 built-in characters, levels 1–3, 5 variants, 1,080 cells) took 445 s. Bot level 2 took 405 s of it (91%, about 1.1 s per cell, 640M sim ticks for 360 cells). Level 3 took 0.5 s, and level 1 took ~0 s. The rest (~40 s) was time between frames.

Goal:
- One JSON **run spec** fully describes a run, and I can paste it into the panel.
- The same spec also runs from a URL on the published build, with no UI. Then a browser automation can run it and read the report.
- Level 2 runs in parallel.

We discussed this approach with you before this prompt, and your answers are built into it.

This prompt is self-contained. It changes no sim, physics, defaults, bot technique or maps. Every sim hash, ride hash, replay and map hash must stay the same.

## 1. A complete, versioned run spec
A run spec is one JSON object with `"format": "swish-run.runspec/v1"`. It must be **self-contained**: a fresh browser with nothing saved must be able to run it and get the same result.

```json
{
  "format": "swish-run.runspec/v1",
  "name": "ramp sweep with cap 1.2",
  "build": "phase-1k.3",
  "maps": [{"id": "slalom-ladder", "hash": "54542a7d"}],
  "characters": {"builtIn": "all", "custom": []},
  "environment": "map default",
  "config": {"name": "Built-in defaults", "values": {}},
  "levels": [1, 2, 3],
  "variants": [
    {"name": "cap 1.2", "overlay": {"steerCarveCap": 1.2}},
    {"name": "cap 1.2 + ramp 0.5", "overlay": {"steerCarveCap": 1.2, "steerRamp": 0.5}}
  ],
  "baseline": null
}
```

- **`config`**: `name` is "Built-in defaults" or "My current tuning". `values` holds every key where the base config differs from the built-in defaults, with its value. It's empty for Built-in defaults. When a spec is copied with "My current tuning", the values are written in, so the spec doesn't depend on what this browser has saved.
- **`characters.custom`** and any custom environment: their full definitions go inline, in the same format as their config export. Built-in ones are referenced by id.
- **`maps[].hash`**: the run refuses when a map's hash in this browser differs from the spec's (for example, after a device recalibration). The error names the map and both hashes. The report states whether any map used a device calibration rather than the frozen one.
- **`segments`** (optional): limits a map to some segments, as "one segment" does today.
- **`variants`**: the first variant has no overlay and is named after the config, as today. The spec lists only the overlay variants.
- **`baseline`** (optional): a bot baseline carried inline (per cell and level: pass/fail, gates, `rideHash`), in the same format as the stored one. With it, the required baseline check works in a fresh browser. If it's `null`, the run uses this device's stored baseline, as today.
- **`build`** (optional): if it differs from the running build, the run starts anyway and the report shows a warning.
- **Validation**: an unknown map, character, environment, config key or level stops the run with a list of every error. Never skip anything silently.
- **The report's `spec` block becomes the full run spec**, the exact one that ran. Pasting the `spec` from any report repeats that run.

## 2. In the panel: Paste spec, Copy spec, Copy bot baseline
- **Test runner › Paste spec**: paste a run spec. The form fills in, and every field stays visible and editable before Run. A spec never changes **My current tuning**; its config and overlays exist only inside the run.
- **Test runner › Copy spec**: copies what the form holds now as a run spec, with `config.values` and custom definitions written in.
- **Results › Copy bot baseline**: copies this device's stored bot baseline in the format `baseline` uses in the spec.
- Add the new labels to the UI glossary, and keep the glossary check passing.

## 3. URL mode and a script API on the published build
Only with the existing dev flag (`?dev`, or the flag stored in the browser). Without it, the game starts normally and ignores the spec.

- **Fragment:** `#runspec=<spec>`, where the spec is JSON, compressed with the browser's built-in compression and encoded in base64url. Also accept plain URL-encoded JSON, for short hand-written specs.
- In URL mode, branch **before** creating the 3D renderer: no WebGL, no audio, no menus. The page shows:
  - a progress line (cells done / total, elapsed seconds), and when finished,
  - the full bot report as plain text in a `<pre>` element with the id `swish-run-report`.
- **Script API**, available in dev mode on any page load:
  - `window.swishRun(spec)` returns a promise of the report object.
  - `window.swishRunStatus` is one of `"idle"`, `"running"`, `"done"` or `"error"`.
  - `window.swishRunProgress` is `{done, total, elapsedSeconds}`.
  - `window.swishRunReport` holds the last report.
  - `window.swishRunError` is the error message and stack on failure. An exception must never look like a hang.
- The runner and report code load on demand, so a normal player never downloads them.
- In this mode the runner must not depend on animation frames. A background or headless tab must not slow it down (workers, §4, or large time slices).

## 4. Level 2 in parallel (Web Workers)
- Run cells in a pool of workers, `navigator.hardwareConcurrency − 1` (at least 1). Do this in the panel and in URL mode.
- Each cell is self-contained: its own map build, effective config and controller state, with nothing shared or mutable between workers.
- Results are assembled **by cell index**, never in the order they finish. The report must be identical whatever the worker count. Only timing fields (`ms`, `elapsedSeconds`) may differ, and they stay out of every comparison.
- The report gives `workers` (the count used) under `run`.
- **Reuse within a run:** two cells with the same map hash, segment, level and `configHash` give the same ride. Compute such a cell once and copy the result. Mark the copy `"reusedFrom": "<variant name>"`. Examples: Green and Purple under Built-in defaults vs. cap 1.2, or a variant whose overlay equals the base. Nothing is cached across runs.

## 5. Report size
Keep the default report about the size it is today. Cell input tracks and full run logs stay out of it. **Results › cell › Copy cell run log** still rebuilds any ride. Add a **full** option (in the spec: `"report": "full"`; in the panel: a checkbox) that includes each level 2/3 cell's input rows `[tick, turn, crouch]`.

## 6. Checks
- **No sim change:** every sim fingerprint, replay, map hash and stored bot baseline is unchanged.
- **Worker identity:** a small spec (Slalom ladder, Base and Orange, levels 2 and 3, 2 variants) run with 1 worker and with N workers gives byte-identical reports, timing fields aside.
- **Reuse identity:** the same spec with reuse on and off gives identical results, apart from the `reusedFrom` marks.
- **Paste-back:** run a spec, copy the `spec` block from its report, and run it again. The results are identical.
- **Self-contained:** a spec with "My current tuning" and one custom character, copied in one browser and run in a fresh one (cleared storage, or a private window), gives the same `configHash` and `rideHash` per cell.
- **Map hash guard:** a spec with a wrong map hash refuses to run and names the map and both hashes.
- **URL mode:** on the published build with `?dev`, the fragment link runs the small spec and shows the report in `#swish-run-report`. `window.swishRun(spec)` returns the same report. Without the dev flag, the game starts normally.
- **Published vs. preview:** on the same machine and browser, the published build gives the same `machine.mathFingerprint` and `rideHash`es as the editor preview. Run the check suite once on the published build.
- **Errors:** an invalid spec sets `swishRunStatus` to `"error"` with a readable message, and the page shows it.
- **Glossary:** the new labels are in the UI glossary, and the glossary check passes.

## Report after building
- The run-spec format with every field, and an example with "My current tuning" and one custom character.
- How to build the URL: the compression, the encoding and an example link for the small spec.
- The script API, exactly as built.
- Run time for the full ladder spec (6 built-in characters, levels 1–3, the 5 variants above): before, and after with workers and reuse. Give the worker count and the core count.
- The full check list (pass/fail).
- Any renamed or new UI label.

## Out of scope
Bot technique (including level 3 ramp anticipation), physics, defaults, maps, characters, the cross-machine math module, a command-line runner, and saved specs with short ids.

## Done when
- I paste a run spec into the Test runner and it runs exactly what the spec says. Pasting the `spec` from a report repeats that run.
- A browser automation opens the published build with `?dev#runspec=…`, or calls `window.swishRun(spec)`, and reads the same report.
- The full ladder run takes a fraction of today's 445 s, with identical results.
