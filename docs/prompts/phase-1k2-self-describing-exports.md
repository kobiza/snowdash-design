# Swish Run — Phase 1k.2: Self-Describing Exports and One Shared Vocabulary

## Why
I analyze the game from what I paste: run logs, bot reports, map and config exports. Two problems keep costing us time:

1. **A paste doesn't always say what produced it.** The last bot report said `"variants": ["current"]` and `"reference": {"config": "built-in defaults", "differsFromDefaults": ["steerRamp 0.5", "steerCarveCap 1.2"]}`. It took a full phase (1k.1) to learn that a previous "current" run had used my saved tuning rather than the defaults. Even now the report doesn't show the values the sim actually used, and the map has no hash. I could only confirm the config by matching known rides.
2. **We call things by different names.** The panels, tabs, buttons and fields have names in the UI; my notes and prompts use other names ("Data paste", "Tune", "Character tab", "variants field", "current", "Config selector"). I then have to guess what you meant, and you have to guess what I meant.

Goal: **every export carries its full context, and every UI label has one name used everywhere.** Then I can paste an export with no explanation ("I picked Yellow on v17-r28 with my tuning"), and the reader knows exactly what ran.

This prompt is self-contained. It doesn't change the sim, physics, defaults, bots or maps. Every sim hash and replay must stay the same.

## 1. A `context` block at the top of every export
Every export (run log, bot report, map export, config export, scripted run, and any other "Copy …" output) starts with the same `context` block, right after `format`:

```json
"context": {
  "summary": "Slalom ladder v17-r14 · Base · Packed (map default) · tuning: steerCarveCap 1.2, steerRamp 0.5 · build phase-1k.2",
  "build": "phase-1k.2",
  "simCode": "…",
  "exportedAt": "2026-12-04T10:12:00",
  "map": {"id": "slalom-ladder", "name": "Slalom ladder", "hash": "54542a7d", "frozen": true},
  "segment": {"id": "v17-r14", "label": "17 m/s · R 14 m"},
  "character": {"id": "base", "name": "Base", "builtIn": true},
  "environment": {"id": "packed", "name": "Packed", "source": "map default"},
  "tuning": {
    "source": "my current tuning",
    "differsFromDefaults": {"steerCarveCap": {"default": 0, "value": 1.2}, "steerRamp": {"default": 0.1, "value": 0.5}}
  },
  "configHash": "…",
  "machine": {"mathFingerprint": "…"}
}
```

- **`summary`**: one line a human can read, built from the fields below it.
- **`tuning.source`**: what the run actually used, named exactly as in the UI (for example "Built-in defaults" or "My current tuning"). `differsFromDefaults` lists every key where the used base config differs from the built-in defaults, with both values. An empty object means pure defaults.
- **`configHash`**: a hash of the full **effective** config the sim used (base × environment × character, every key). Two exports with the same `configHash` ran with identical physics. Document how it's computed.
- **`machine.mathFingerprint`**: a short hash of a fixed set of math results (`Math.sin`, `cos`, `atan2`, `exp`, `pow` on fixed inputs). It shows whether two machines can produce identical rides. This is the same issue as the per-machine bot baseline.
- Fields that don't apply are `null` (for example `segment` in a free run on Test Mountain).
- In a **bot report**, `context` describes the run as a whole: `tuning` is the config choice of the runner (the selector), and `character`, `segment` and `environment` are `null`. The details go into §2.
- Also state the **live** tuning separately when it differs from what the export used: `"liveTuningDiffers": {…}`. The last report mixed these two up.

## 2. Bot report: what's missing
Keep everything the report has today, and add:
- **Per map:** `hash`, `frozen`, and the pitch per row.
- **Per variant:** the full overlay, the resulting **effective config** for each character (the full config once for Base, plus each character's modifiers and the resulting differences), and a `configHash` per character.
- **Per cell (levels 2 and 3):** `rideHash` (the final sim hash of that ride), `configHash`, and the ride's input rows `[tick, turn, crouch]`. Then I can rebuild any bot ride as a run log. If this makes the report too big, add a **"Copy cell run log"** action on each cell in the results, and keep only `rideHash` and `configHash` in the report.
- **Bot baseline:** whether a baseline exists for this machine, its date and build, and per cell `baseline: "same" | "changed" | "none"`. Add a count in the summary.
- **Summary per variant:** pass counts per level, the required and identity checks, and a list of the cells that changed from "current".
- **Rename for clarity:** the variant with no overlay should be named after the config choice (for example "Built-in defaults" or "My current tuning"), not "current".

## 3. Run log: small additions
The run log already has `character`, `environment`, `segment`, `config`, `effective` and `preset`. Add:
- The `context` block from §1.
- **`effective` covers every key** that affects the run, including the cosmetic cue keys (hiss, shake, camera shake) and anything else read during the run. Put cosmetic keys in a separate `effectiveCosmetic` group so they don't enter `configHash`.
- **Where each non-default value came from:** for every key whose effective value differs from the built-in default, a row `{key, default, base, environmentMod, characterMod, effective}`.
- If the run came from a bot, a scripted carver or a replay, say so: `"rider": "human" | "bot L2" | "bot L3" | "scripted" | "replay"`.

## 4. Map and config exports
- **Map export:** the `context` block, plus the frozen pitches and the date/build of the last recalibration.
- **Config export:** the `context` block, plus all layers (base, environments, characters, cosmetic) and `configHash` for every built-in character on the default environment.

## 5. One shared vocabulary: the UI glossary
Add a **"Copy UI glossary"** action on the dev menu. It copies a JSON list of every dev screen, panel, tab, section, button, field, selector, checkbox and keyboard shortcut. For each one give:
- `label`: the exact text in the UI (case and spelling as shown)
- `where`: its path, for example "Dev panel › Tune › Character" or "Map screen › Slalom ladder › Recalibrate"
- `what`: one short sentence on what it does
- `exportKey`: the JSON key it writes to, or reads from, in the exports, if any
- `shortcut`, if any

Then:
- **Fix mismatches:** where the UI and the exports use different names for the same thing (for example, the bot report's "current" vs. the runner's "My current tuning"), choose one name, use it in both, and list every rename in your report.
- **Keep it current:** every later change that adds or renames a label also updates the glossary. A check fails if a label in the UI is missing from the glossary.
- I'll keep the glossary in my notes and use your labels exactly. When my prompts use a name that isn't in the glossary, tell me which label I meant.

## 6. Checks
- **No sim change:** every sim fingerprint, replay, map hash and the bot baseline are unchanged.
- **Context:** every export type includes `context` with all fields filled in or `null`. With the Data paste `{"steerCarveCap": 1.2}`, a run log shows it in `tuning.differsFromDefaults` with default 0 and value 1.2. A bot report with "Built-in defaults" selected shows an empty `differsFromDefaults`, and shows the paste under `liveTuningDiffers`.
- **configHash:** equal for two runs with the same effective config (for example the built-in Purple and a custom copy with identical values); different when any physics key differs; unaffected by cosmetic keys.
- **Bot report:** every map has a hash; every level 2/3 cell has `rideHash` and `configHash`; a copied cell run log replays to its `rideHash`.
- **Glossary:** every UI label appears once; no label differs from its export name without a note.

## Report after building
- An example `context` block from a run log and from a bot report.
- How `configHash` and `mathFingerprint` are computed.
- **The full UI glossary**, pasted in your report as well.
- The list of renames.
- The full check list (pass/fail).

## Out of scope
Physics, defaults, characters, maps, bot technique, the hiss, and cross-machine math (only the fingerprint is new; the deterministic math module comes later).

## Done when
I paste a run log or a bot report with no explanation, and it tells you the map and its hash, the segment, the character, the environment, the exact config with every non-default key and where it came from, the build and the machine. And when I say "the Tune tab" or "the variants field", we both mean the same UI label.
