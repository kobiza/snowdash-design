# UI Glossary: one shared vocabulary

The game's own glossary (build phase-1k.2, exported 2026-12-03) is in [`ui-glossary.json`](ui-glossary.json): every screen, tab, button, field and shortcut, with its exact on-screen `label`, its `where` path, what it does, and the `exportKey` it maps to.

**Rule:** in chat, docs and prompts, name UI things by their exact `label` and `where` path from the glossary. For example, write "Tune › Data › Paste", not "Data paste" or "the panel". A config key is written as its schema key (`steerRamp`), and its on-screen label is added when it helps ("Ramp time"). If a name isn't in the glossary, look it up there before using it. To refresh the glossary, press **Tune › Data › Checks › Copy UI glossary** and replace the JSON.

## The terms we use most

| Say this (UI label, path) | Not this (old names) | What it is | Export key |
|---|---|---|---|
| **Tune** (HUD button "Tune (P)") | Tuning panel, dev panel, dev menu, panel | The dev panel with the tabs Character, Environment, Rules, Display, Data | `context.tuning` |
| **My current tuning** | current, Tune values, my saved tuning | The base values in Tune (what a paste changes) | `context.tuning.source` |
| **Built-in defaults** | defaults, current (in old bot reports) | The shipped default values. **Tune › Data › Presets › Reset all** returns Tune to them | `context.tuning.source` |
| **Tune › Data › Paste** (then **Apply**) | Data paste, Paste config, paste box | Paste `{key: value}`, a character, an environment, a config or a map | — |
| **Tune › Character** tab, columns **Setting / Base / Modifier / Effective / Unit** | Character tab, "Key" column | Per-key modifiers of the selected character | `valueSources[]`, `effective` |
| **Character (C)** selector (in Tune) | character selector | Picks the character | `context.character` |
| **Environment** (selector and tab) | Snow, snow selector, Snow tab | Snow and air modifiers. "Map default (…)" follows the map | `context.environment` |
| **Tune › Rules** | — | Keys equal for everyone, including the bot technique (Look-ahead time, Edge feel, …) | `config` |
| **Tune › Display › Camera / Visuals / Audio** | Visuals/Audio settings | Cosmetic keys (hiss, shake, camera) | `effectiveCosmetic` |
| **Copy last run (L)** | run log, Copy run log | The run log of the current or last run | `swish-run.runlog/v1` |
| **Copy map** | map export | The map export | `swish-run.map/v1` |
| **Copy scripted run** | — | The scripted carver's ride as a run log (`rider: "scripted"`) | `rider` |
| **Maps** screen (M) | Map screen, map menu | Map list and a map's segment grid | — |
| **Map screen › <map> › Recalibrate** | — | Recalibrates the frozen slopes (asks first) | `map.slopes` |
| **Test runner** (T) | runner, bot runner | Bot runs: maps × characters × environments × levels × variants | — |
| **Test runner › Config** (Built-in defaults / My current tuning) | Config selector | Which base config the bots use; also the name of the variant with no overlay | `spec.config` |
| **Test runner › Variants** | variants field | Named overlays on top of the Config choice | `variants[].overlay` |
| **Test runner › Bot levels**: 1 geometry, 2 expert (slow), 3 human-like | L1/L2/L3 (still fine as shorthand in analysis) | — | `spec.levels` |
| **Test runner › Environment › Map default / Every environment** | Every snow | — | `spec.environment` |
| **Results › Copy report** | bot report | The bot report (now `swish-run.botreport/v2`) | — |
| **Results › cell › Copy cell run log** | Copy run log | A bot ride as a run log; it replays to the cell's `rideHash` | `cells[].rideHash` |
| **Results › Record bot baseline…** | Record | Replaces this device's bot baseline (asks first) | `baseline` |
| **Tune › Data › Checks › Run checks** | the check list | All headless checks | — |
| **Fun?** (Shift+1–5) | fun rating | Rates the segment just finished | `segments[].fun` |

## Config keys: label ↔ key (the ones we tune most)

| UI label | Key | | UI label | Key |
|---|---|---|---|---|
| Steer rate | `steerRate` | | Carve slip limit | `slipLo` |
| Ramp time | `steerRamp` | | Skid slip angle | `slipHi` |
| Carve cap | `steerCarveCap` | | Carve grip | `carveGrip` |
| Steer carry | `steerCarry` | | Skid grip | `skidGrip` |
| Reverse ramp × | `steerReverseMult` | | Grip at high speed × | `carveGripHiMult` |
| Edge feel (bot) | `botEdgeFeel` | | Edge hiss warning time | `edgeHissHorizon` |

## Renames in phase 1k.2
- "current" (variant name) → **Built-in defaults** / **My current tuning** (the Test runner › Config choice)
- `spec.reference.config` → `spec.config` and `context.tuning.source`
- Copy run log (Test runner cell) → **Copy cell run log**
- Tuning (panel title) → **Tune**
- Snow (selector) → **Environment**; Every snow → **Every environment**; Save as new snow → **Save as new environment**
- Key (column) → **Setting**
- Map badge "test" → **active**
- Run log `preset.differsFromDefault` → `preset.differsFromDefaults`
