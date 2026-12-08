# Swish Run: Config Layers

Draft classification of every config key into layers, as the basis for characters, environments and the bot test runner (`bot-test-runner.md`). Source: the full config export pasted on 2026-12-02 (after phase 1e), stored in `configs/baseline-after-1e.json`. These are the panel values at export time, which may differ from the schema defaults (for example `edgeCue: 0`, `outlines: 0`).

Status: **built in phase 1f** (`prompts/phase-1f-config-layers-characters.md`). Note: the platform AI can't read this file; the prompt is the spec it built from. That prompt is the build spec: starter characters (Base, Green, Orange, Purple, Yellow, Teal; no red/blue, the gate colours), environments (packed, ice, powder), and the final names of the new keys (`steerCarveCap`, `steerRateHiMult`, `carveGripHiMult`, `steerCarry`, `steerSideBias`, `carveGripSideBias`, `edgeSwitchTime`, `skidLossMult`, `crashToughness`, `surfaceGrip`, `surfaceDrag`). §3 below is the earlier working list.

**Values are stale by design:** the tables below are the 2026-12-02 export. Since then defaults changed (`popMax` 2.5, `terrainPumpImpulse` 1.5, `terrainPumpWindow` 0.25 in 1l; `steerCarveCap` 1.05, `steerRamp` 0.15, `overturnAngle` 100 in 1r; `surfaceSteer` 1, `gripLoadGain` 0.25 in 1y) and keys were added (`overturnAngle` / `overturnFade` character keys in 1p; `gripLoadGain` / `gripLoadMin` / `gripLoadMax` and the `loadCue*` display keys in 1s; `surfaceSteer` in Tune › Rules › Grip in 1u). The current model and numbers: [`physics-model.md`](physics-model.md) §9. Live values: `swish.exportConfig()`.

---

## 1. The layers

| Layer | What it is | Who sets it | Changes between |
|---|---|---|---|
| **Rules** | Physics constants, anti-exploit thresholds, crash rules, input timing | Us; locked in the panel by default | Never (fairness, and what the player learns) |
| **Environment** | Snow and air conditions | The map provides defaults; the panel can override | Maps, and later sections within a map (an ice patch) |
| **Map** | Geometry: terrain, gates, obstacles, sections | The map file | Maps |
| **Character** | The skier and their gear | Character selection | Characters |
| *Display* | Camera, visuals, audio, cues. Does not touch the sim | User settings | Not a gameplay layer |

Rule of thumb: if it differs between two real skiers, it's Character. If it differs between days or slopes, it's Environment. If it protects against exploits or teaches the player, it's Rules.

### How they compose
```
effective value = rules base × environment × character
```
- **Characters hold only multipliers** (default ×1) on character and split keys, plus overrides for switches (0/1 keys). So base tuning reaches every character automatically, and the bot compares characters fairly.
- **Environment** holds multipliers on the split keys and its own values (`snowFriction`). A map carries an environment preset by name (`packed`, `ice`, `powder`) plus optional overrides.
- **Key names don't change.** "Paste config" keeps accepting flat JSON; each key routes to its layer through a new `layer` field in the schema (next to `kind`). Old run logs and presets stay readable.
- Every run log records each layer separately: rules, environment (and where it came from: map default or panel override), map id + hash, character id + its multipliers.

---

## 2. Classification of the current keys

Meanings were confirmed by the platform AI from the physics code on 2026-12-02 (see §5). The full schema (defaults, ranges, descriptions) has not been exported yet.

### 2.1 Character (the skier)

| Key | Value | Meaning | Feel axis |
|---|---|---|---|
| `steerRate` | 2.2 rad/s | Ski rotation rate while a side is held | Turn authority, Responsiveness |
| `steerRamp` | 0.1 s | Time to reach full rotation rate | Responsiveness |
| `steerReverseMult` | 2 | Ramp speed-up when reversing direction | Responsiveness |
| `tuckSteerMult` | 0.45 | Steering in a tuck | Turn authority |
| `airSteerMult` | 0.6 | Steering in the air | Air |
| `airDrag` | 0.0042 | Body air drag (∝ v²) | Acceleration (top speed) |
| `tuckDragMult` | 0.6 | Drag multiplier in a tuck | Acceleration, Skill payoff |
| `backBrake` | 6 m/s² | Extra slowdown only while sliding tail-first (forward part of velocity points backwards) | Weight |
| `carveGrip` | 20 m/s² | Sideways speed the edges can cancel per second at carve quality 1 (includes gravity's sideways pull on a traverse). Tightest clean radius = max(v²/carveGrip, v/steerRate) | Turn authority, Grip |
| `skidGrip` | 20 m/s² | Same sideways cap at carve quality 0; blended linearly with `carveGrip` by q. **Equal to `carveGrip` today, so grip does not drop in a skid** | Grip |
| `slipLo` / `slipHi` | 8° / 30° | Slip angle (travel vs. skis) where carve quality q starts to drop / reaches 0, smoothstep between. `slipLo` also scales edge load for the edge cue. The gap is the transition sharpness, but today it only shapes speed loss (via `carveRetention`), not grip, because `skidGrip` = `carveGrip` | Grip, Skill payoff |
| `carveRetention` | 0.9 | Fraction (× q) of the sideways kinetic energy the edges remove that is moved to forward speed. 0.9 in a clean carve, 0 in a full skid. **Today this is the only difference between carve and skid** | Skill payoff, Grip |
| `pumpImpulse` | 1.6 | Turn-pump strength | Skill payoff |
| `pumpAlignPower` | 1.5 | How strongly the pump favours switching near the fall line | Skill payoff |
| `popMin` / `popMax` | 0.6 / 4.2 | Pop strength, uncharged / fully charged | Air |
| `popChargeTime` | 0.4 s | Time to fully charge the pop | Air, Responsiveness |
| `absorbTakeoffMult` | 3.5 | Takeoff threshold multiplier while crouched (stay on the ground over crests) | Air, Skill payoff |
| `absorbBonus` | 1.45 | Crash threshold multiplier when absorbing a landing | Landing |
| `terrainPumpImpulse` | 1 | Strength of the terrain pump (extend on backsides) | Skill payoff |

### 2.2 Environment (snow and air)

| Key | Value | Meaning |
|---|---|---|
| `snowFriction` | 0.035 | Snow friction coefficient |
| `landingLoss` | 0.2 | After the impact (speed into the slope) is removed, speed along the slope drops by `landingLoss × impact` m/s. Kept here as "soft vs. hard snow"; open point §4 |

### 2.3 Rules (locked)

| Key | Value | Why it's a rule |
|---|---|---|
| `gravity` | 9.81 | Physics constant |
| `pumpMinArc` / `pumpFullArc` | 20° / 35° | Anti-spam (tuning log #3). A character must never bring the exploit back |
| `pumpMinSpeed` | 3 m/s | Anti-exploit |
| `takeoffG` | 1 g | Most downward acceleration the skier can take to follow the ground; above it they launch (×`absorbTakeoffMult` when crouched). Physics, not character |
| `terrainExtend` | 1 | On/off switch (≥ 0.5 = on) for the whole terrain-extend system: crest/backside classification, crouched takeoff multiplier, backside and landing pump windows. A mechanic switch, kept equal for everyone |
| `minAirEvent` | 0.12 s | Logging threshold for an air event |
| `terrainLookAhead` / `terrainLookMin` | 0.15 s / 2 m | Crest/backside detection |
| `crestThreshold` / `backsideThreshold` | 4 / 4 | Crest/backside detection |
| `terrainPumpBest` / `terrainPumpWindow` | 0.12 / 0.16 s | Terrain pump timing: triangle peaking at `best`, zero at ±`window`; the timer starts on entering a backside (or a qualifying landing) and expires at best + window (0.28 s). Kept equal for everyone so timing is learnable |
| `landPumpMinPitch` | 8° | After a real landing, if the slope falls away at least this much along the direction of travel, the backside pump window opens |
| `absorbHold` | 0.15 s | Input timing for landing absorb |
| `crashDuration` | 1.1 s | Crash penalty |
| `recoverSpeed` | 2 m/s | Speed after getting up |
| `treeCrashSpeed` | 6 m/s | Tree hit above this speed = crash, below = graze |
| `grazeLoss` | 0.3 | Speed lost on a graze |
| `skierRadius` / `grazeMargin` | 0.35 / 0.55 m | Hitbox. Equal for everyone so maps check the same for all characters |

### 2.4 Split keys (one key today, two layers)

| Today | Becomes |
|---|---|
| `carveGrip`, `skidGrip` | Base (Rules) × **surface grip** (Environment, new) × gear (Character) |
| Drag | `airDrag` (Character) / **powder drag** (Environment, new) |
| `crashImpact` (8.5) | Base (Rules) × **toughness** (Character multiplier, new) |
| Pump | Thresholds (Rules) / strength (Character) — already separate keys |

### 2.5 Display (not gameplay)
All `cam*`, `gfxQuality`, `sun*`, `skyLight`, `snowBounce`, `shadowRange`, `fog*`, `vignette`, `speedLines*`, `speedStreaks`, `streakSpeed`, `trail*`, `spray*`, `carveSpray`, `leanGain`, `pose*`, `gateSway`, `outlines`, `snowGrain`, `snowSparkle`, `snowMottle`, all `edgeCue*` / `edgeShake*` / `edgeTrail*` / `edgeCam*` / `edgeHiss*`, all `vol*`.

Notes:
- A character may later carry *cosmetic* identity (pose, trail colour), but never through these sim-free keys in a way that changes physics.
- The camera affects speed sensation (`camSpeed*`, `camFovMaxAdd`). It stays shared for now so that comparisons between characters are about physics, not framing.

---

## 3. New keys characters and environments need

From the gap analysis. Each is one hypothesis; none is committed yet.

| New key (working name) | Layer | What it adds | Enables |
|---|---|---|---|
| Steering vs. speed (`steerRateHi` at a reference speed, or a cap relative to the carve rate) | Character | Steering that changes with speed. Also answers the open GDD question on steering rate vs. speed | "Fast but nervous" |
| Grip vs. speed (`carveGripHi`) | Character | Edge hold that fades or grows at speed | "Stable at low speed, wild at high speed" |
| Heading carry after release (`steerCarry` / damping) | Character | The skis keep rotating a little after release (deterministic, never random) | Unstable control |
| Left/right asymmetry (`steerSideBias`, `carveGripSideBias`) | Character | Heelside vs. toeside | Snowboard |
| Edge switch time (`edgeSwitchTime`) | Character | Short flat-base moment with low grip at each side switch | Snowboard, heavy skis |
| Skid speed loss (`skidLossMult`) | Character | Skidding costs less (speed control through sliding) | Snowboard |
| Toughness (`crashToughness`) | Character | Multiplier on `crashImpact` | Robust vs. fragile |
| Surface grip (`surfaceGrip`) | Environment | Multiplier on `carveGrip` / `skidGrip` | Ice, packed, soft |
| Powder drag (`surfaceDrag`) | Environment | Extra speed-dependent snow drag | Powder |

Note: an edge that "lets go" can already be tested without a prompt: set `skidGrip` below `carveGrip` (today they are equal), and narrow the `slipLo`–`slipHi` gap for a sudden break.

---

## 4. Open points
- Export the full schema (defaults, min/max, descriptions) and compare the defaults with the baseline values.
- `terrainPumpWindow`: Rules (equal for all) or a "forgiveness" Character multiplier?
- `landingLoss`: Environment (snow) or Character (technique)?
- Character colour names should not clash with gate colours.

---

## 5. Findings from the physics explanation (2026-12-02)
- **Carve and skid have the same grip today.** `skidGrip` = `carveGrip` = 20, so the sideways grip is 20 m/s² at any carve quality. A skid differs from a carve only by losing the energy that `carveRetention × q` would have kept. "Grip" as a feel axis is therefore mostly unexplored: there is no "the edge lets go" moment in the current tuning.
- **Two limits on the turn radius:** `v²/carveGrip` and `v/steerRate`. Below v = carveGrip / steerRate ≈ 9.1 m/s the steer rate is the limit; above it, the grip. So `steerRate` belongs to turn authority at low speed, `carveGrip` at high speed.
- **Grip is shared with gravity on a traverse.** On a side slope part of the grip holds the skier against gravity, so less is left for turning. A slope effect, not a key.
- **The terrain pump window is cut off at the start.** The timer starts at 0 on the backside and the peak is at 0.12 s with ±0.16 s, so an extend right at 0 s already earns 25% and the early half of the triangle is missing. Probably fine (a too-early extend still pays a little); note for tuning.
