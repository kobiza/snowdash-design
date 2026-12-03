# Swish Run — Phase 1f: Config Layers, Characters, Environments

## Why
So far every number lives in one flat config. To explore what feels fun, and later to ship characters ("faster but unstable", "rides like a snowboard"), we need to vary **who** skis separately from **where** they ski and from **the rules everyone shares**. A short shared language matters too: "Purple felt great in the air but couldn't turn" should map straight onto numbers.

Two findings from the logs shape this phase:
- **Carve and skid have the same grip today** (`skidGrip` = `carveGrip` = 20). There is no moment where the edge lets go, so the Grip axis is mostly untested.
- **Every turn runs at the grip limit, even on the easiest cell.** On Slalom ladder v14-r28 (margin ×2.86) a player's every turn had `usedMargin` 0.98–1.00: a held press rotates the skis at 126°/s, while a 28 m arc at 14 m/s needs ~29°/s, so turns become corners plus straight traverses. Steering that depends on speed is needed to test round carving turns.

The full classification of every key is in `docs/config-layers.md`. Read it first; this prompt is the build spec.

Keep the architecture rules: deterministic sim, every gameplay number in the config schema, rendering only reads state, replay must match.

## 1. Layers
Every schema entry gets a new field **`layer`**: `rules` · `environment` · `character` · `display`. The map stays the map (geometry); it now also names its default environment.

| Layer | Meaning | Keys (current) |
|---|---|---|
| `rules` | Physics, anti-exploit thresholds, crash rules, input timing. Equal for everyone | `gravity`, `pumpMinArc`, `pumpFullArc`, `pumpMinSpeed`, `takeoffG`, `terrainExtend`, `minAirEvent`, `terrainLookAhead`, `terrainLookMin`, `crestThreshold`, `backsideThreshold`, `terrainPumpBest`, `terrainPumpWindow`, `landPumpMinPitch`, `absorbHold`, `crashImpact`, `crashDuration`, `recoverSpeed`, `treeCrashSpeed`, `grazeLoss`, `skierRadius`, `grazeMargin` |
| `environment` | Snow and air | `snowFriction`, `landingLoss`, plus new `surfaceGrip`, `surfaceDrag` |
| `character` | The skier and gear | `steerRate`, `steerRamp`, `steerReverseMult`, `tuckSteerMult`, `airSteerMult`, `airDrag`, `tuckDragMult`, `backBrake`, `carveGrip`, `skidGrip`, `slipLo`, `slipHi`, `carveRetention`, `pumpImpulse`, `pumpAlignPower`, `popMin`, `popMax`, `popChargeTime`, `absorbTakeoffMult`, `absorbBonus`, `terrainPumpImpulse`, plus the new character keys (§3) |
| `display` | Camera, visuals, audio, cues | everything else (`cam*`, visuals, `trail*`, `pose*`, `edge*` cues, `vol*`) |

**Composition:** effective value = base (schema value) × environment modifier × character modifier.
- `carveGrip` and `skidGrip` are also multiplied by the environment's `surfaceGrip`.
- `crashImpact` (rules) is multiplied by the character's `crashToughness`.
- Characters can't modify `rules` or `display` keys; reject such entries with a warning.
- **Key names don't change.** Old run logs, presets and pasted configs stay readable.

## 2. Characters and environments as data
- **Character** = id, name, colour, short description (one line: what it's good and bad at), and a list of modifiers on character keys: `mult` (continuous keys, default ×1) or `set` (keys whose neutral value is 0, e.g. biases and times).
- **Environment** = id, name, description, modifiers (`mult`/`set`) on environment keys.
- Built-ins ship as data files. Custom ones are saved to localStorage (try/catch) and can be exported/imported as JSON.
- **Each map names a default environment** (all current maps: `packed`). Design the map data so environment zones per section can be added later; don't build zones now.

### Starter characters
Colours must not be red or blue (those are gate colours). The values are first guesses for testing; each one exaggerates one area on purpose.

| Id | Colour | Idea | Modifiers |
|---|---|---|---|
| `base` | White | Today's skier | none |
| `green` | Green | On rails: stable, round carves, slower to react | `steerRate` ×0.6, `carveGrip` ×1.2, `skidGrip` ×1.2, `steerCarveCap` set 1.2 |
| `orange` | Orange | Heavy truck: fast on straights, slow to redirect, tough | `steerRate` ×0.75, `steerRamp` ×2, `airDrag` ×0.8, `popMax` ×0.7, `crashToughness` ×1.3 |
| `purple` | Purple | Fast but nervous: quick steering, edge lets go at speed | `steerRate` ×1.3, `steerRamp` ×0.5, `airDrag` ×0.85, `skidGrip` ×0.5, `slipLo` ×1.5, `slipHi` ×0.65, `carveGripHiMult` set 0.7, `steerCarry` set 0.12 |
| `yellow` | Yellow | Air specialist: big pop, weaker edge | `popMax` ×1.5, `popChargeTime` ×0.7, `airSteerMult` ×1.6, `absorbBonus` ×1.2, `carveGrip` ×0.85 |
| `teal` | Teal | Board-like: asymmetric turns, slow edge change, cheap skids | `steerSideBias` set 0.25, `carveGripSideBias` set 0.2, `edgeSwitchTime` set 0.18, `skidLossMult` set 0.5, `popMax` ×1.2 |

### Starter environments
| Id | Idea | Modifiers |
|---|---|---|
| `packed` | Today's snow | none |
| `ice` | Edges slip, fast | `surfaceGrip` ×0.6, `snowFriction` ×0.6 |
| `powder` | Grippy, draggy, soft landings | `surfaceGrip` ×1.1, `surfaceDrag` set (≈ powder drag that roughly halves terminal speed on the sandbox slope; tune), `snowFriction` ×1.5, `landingLoss` ×0.5 |

## 3. New keys
Every new key's **neutral value reproduces today's behaviour exactly**, so `base` on `packed` gives the same hashes as before.

### Character
| Key | Neutral | Range | Unit | What it does |
|---|---|---|---|---|
| `steerCarveCap` | 0 (off) | 0–3 | × | Caps the ski rotation rate at this multiple of the clean-carve rate at the current speed (carveGrip / v). At 1.2, a long hold carves a round arc just past the limit instead of a corner. Applies only when it lowers the rate |
| `steerRateHiMult` | 1 | 0.3–2 | × | Steering rate multiplier at `steerHiSpeed`, blended linearly from `steerLoSpeed` |
| `carveGripHiMult` | 1 | 0.3–2 | × | Same for `carveGrip` and `skidGrip` |
| `steerLoSpeed` / `steerHiSpeed` | 8 / 22 | 0–40 | m/s | Speeds for the two blends above (`rules`: equal for everyone, so characters are comparable) |
| `steerCarry` | 0 | 0–0.5 | s | After release, the rotation rate decays to 0 over this time instead of stopping (deterministic, never random) |
| `steerSideBias` | 0 | −0.5–0.5 | × | Turns to one side get (1 + bias) rotation rate, the other (1 − bias). Positive = right turns stronger |
| `carveGripSideBias` | 0 | −0.5–0.5 | × | Same for carve and skid grip |
| `edgeSwitchTime` | 0 | 0–0.5 | s | After each side switch, grip is multiplied by `edgeSwitchGrip` for this long (flat-base moment) |
| `edgeSwitchGrip` | 0.5 | 0–1 | × | Grip during the edge switch (`rules`) |
| `skidLossMult` | 1 | 0–2 | × | Scales the speed a skid loses compared with a clean carve (1 = today, 0.5 = skids cost half) |
| `crashToughness` | 1 | 0.5–2 | × | Multiplies `crashImpact` |

### Environment
| Key | Neutral | Range | Unit | What it does |
|---|---|---|---|---|
| `surfaceGrip` | 1 | 0.3–1.5 | × | Multiplies `carveGrip` and `skidGrip` |
| `surfaceDrag` | 0 | 0–0.05 | per m | Extra snow drag ∝ v², on top of `airDrag` |

Add the new keys to the debug overlay and HUD where useful (e.g. the effective steering rate and grip now, and the edge-switch window).

## 4. Panel and controls
- At the top of the panel: **Character** selector and **Environment** selector ("Map default (packed)" or an override).
- `C` cycles characters and restarts the current segment (or the map) at the same spawn. The HUD label shows the character ("Slalom ladder · 17 m/s · R 14 · Purple").
- The **skier's jacket takes the character's colour**, so it's always clear who is skiing.
- Panel groups by layer: **Character (Purple)**: each key shows its modifier and effective value; edit, reset, "Save as new character", export/import. **Environment**: the same. **Rules**: locked by default, with an "Unlock" switch. **Display**: unchanged, shared by all characters.
- **Paste config**: a flat `{key: value}` still sets base values, as today. New forms `{"character": {...}}` and `{"environment": {...}}` create or update one. Show the diff per layer.
- Test map predictions (Slalom ladder grades, Rollers takeoffs, scripted runs) are computed with the **effective** config of the selected character and environment, and recomputed when either changes.

## 5. Run log and map export
- Run log: add `character` (id, modifiers), `environment` (id, source `map default` / `override`, modifiers), and `effective` (the full effective config). `config` stays the base values. Character or environment changes during a run go into `configChanges` with the layer. Replay uses all of them.
- Add the effective steering rate and grip to the `samples` (new sample fields), and an `edgeSwitch` event with its duration.
- Map export: the default environment.
- Fix the `version.build` label on every release (it shows the current phase).

## 6. Checks
- **No regression:** `base` on `packed` replays an existing run log (recorded before this phase) to the same final hash. All existing checks pass.
- **Neutral values:** each new key at its neutral value changes nothing (hash equality on a scripted run).
- **Each new key works** (scripted runs, pass/fail): `steerCarveCap` 1.2 lowers the peak slip in a held turn at 17 m/s; `steerRateHiMult` 0.6 lowers the rotation rate at 22 m/s and not at 8 m/s; `steerCarry` 0.12 keeps rotating after release, then stops; side biases make left and right turns measurably different; `edgeSwitchTime` lowers grip right after a switch; `skidLossMult` 0.5 loses less speed in the same forced skid; `surfaceGrip` 0.6 forces a skid where packed snow carves.
- **Anti-exploit holds for every character:** rapid tapping on one side never beats a well-timed alternating slalom (phase 1 check #6), run for each built-in character.
- **Layer rules:** a character modifier on a rules key is rejected.
- **Determinism:** switching characters back and forth and restarting gives identical hashes.
- **Report** (no pass/fail): for each character on `packed`, the Slalom ladder grid (grade + margin) and the Rollers takeoff grid. I'll use it to check the characters really differ.

## Out of scope
The bot test runner (next phase), environment zones within a map, character selection for players (menus, unlocks), character models or art beyond the jacket colour, tuning the base defaults.

## Done when
I can pick Purple and Ice in the panel, see the skier in purple, ski Slalom ladder v20-r20 and feel the edge let go, then press `C` to switch to Green and feel a round, held carve on the same cell. The run log tells you exactly which character, environment and effective values I skied with. `base` on `packed` plays and replays exactly as before, and all checks pass.
