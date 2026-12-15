# Swish Run: The Riding Physics Model (as of phase 1y)

One place that describes how the rider moves today, how each part compares with real skiing, and what the Newton reference is. It points to the detail docs instead of repeating them. Written 2026-12-08 from the tuning log (`tuning-workflow.md` §9, #7–#87), the build prompts and the feel conversations.

Markers: ✅ decided and built (shipped default or user decision) · 💡 proposed, not decided · ❓ open question.

Build at writing: **phase-1y**, simCode `f5018d65` on fingerprint `6d935606`, Built-in defaults configHash `8bd4bd17` (the test set's working overlay is `{}`). Check `swish.info()` and `docs/tests/builds.md` for anything newer.

Related: [`config-layers.md`](config-layers.md) (key meanings and layers; its values are from 2026-12-02), [`technique.md`](technique.md) (what a player does with crouch/extend/air and on walls), [`feel-goals.md`](feel-goals.md) (the scorecard), [`map-building.md`](map-building.md) §1 rules 15–32 (walls and banks), [`test-maps.md`](test-maps.md) §4 (jumps, landing grade), [`tests/README.md`](tests/README.md) (the closed test set that pins this model down).

---

## 0. The model in ten lines
1. Gravity gives the speed. Air drag (`airDrag` 0.0042 · v²) and snow friction (`snowFriction` 0.035 · g · n_y) take it away. ✅
2. A turn key rotates the skis. The rotation rate is capped so a held key draws a clean arc at the grip limit (**hold = arc**). ✅ (1f key, default since 1r)
3. The edges cancel sideways speed up to a grip limit (m/s²). A clean carve moves most of that sideways energy into forward speed; a skid loses it. ✅
4. Holding a turn past ~100° from the mountain's fall line breaks the edge into a skid (**overturn**). ✅ (1p/1p.1, default since 1r)
5. The snow's sideways push turns the path by itself, with or without a key (**surface steer**, σ = 1). ✅ (1u + bug 2, default since 1y)
6. The snow's normal load (`loadN`, in g) raises grip on banks and in compressions (**grip by load**, gain 0.25). ✅ (1s, default since 1y)
7. One crouch button does four jobs: tuck (less drag, less steering), absorb (no takeoff over crests, softer landings), pop (extend at a lip or crest top), pump (extend on a backside). ✅ (1d–1m)
8. The rider leaves the snow when following it would need more than 1 g down (×3.5 crouched). A landing removes the speed into the snow (the impact) and grades by it. ✅ (1m)
9. Everything is deterministic at 120 Hz; the same inputs give the same final hash on the same math fingerprint. ✅
10. The Newton reference (a point mass on the same snow, no skis, no keys) is how we check the no-key motion is real. On every wall we built, the game is within ~1 m of it. ✅

---

## 1. Steering and carving

### 1.1 Mechanism ✅
- **Velocity split.** Each tick the velocity splits into forward (along the skis) and lateral parts. The edges remove lateral speed up to a grip limit (m/s²), blended between `skidGrip` and `carveGrip` by carve quality q. Both are **20 m/s²**, so carve and skid differ only in what happens to the removed energy: `carveRetention` (0.9) × q of it goes into forward speed. (`config-layers.md` §2.1, §5.)
- **Carve quality q** = smoothstep of the slip angle (travel vs. skis) between `slipLo` 8° and `slipHi` 30°.
- **Ski rotation.** A held key rotates the skis at up to `steerRate` 2.2 rad/s (126°/s), built up over `steerRamp` (0.15 s since 1r; Orange 0.3, Purple 0.075 keep their scaled ramp), faster when reversing (`steerReverseMult` 2).
- **Carve cap** `steerCarveCap` **1.05** (since 1r): the rotation rate is capped at cap × `gripNow` / v, i.e. the rate of a clean carve at the grip limit. So a held key draws an arc whose radius is ~v²/grip, and turns grow with hold time. Below ~9 m/s `steerRate` is the limit, above it grip.
- **Tuck** steering ×0.45 (`tuckSteerMult`), **air** steering ×0.6 (`airSteerMult`; skis > 45° off the motion at touchdown = crash).
- **Turn pump** (`pumpImpulse` 1.6): a small boost on an edge switch near the fall line, with anti-spam rules (`pumpMinArc` 20°, `pumpFullArc` 35°, `pumpMinSpeed` 3). Rarely discussed since 1c.
  - ⚠️ **Measured 2026-12-14 (phase-2l1, Built-in defaults): turn pump makes zigzagging faster than going straight.**
    - Plain 9.15° slope (the `tuck` pitch for 22 m/s), crouched:
      - straight: holds 22.0 m/s;
      - with a turn key every 1 s (27 pump events in 20 s): 25.0 / 27.2 / 29.6 m/s at 6 / 12 / 20 s;
      - the same zigzag with `pumpImpulse` 0: 21.9 m/s flat.
    - On a 15° slope: 38.4 m/s crouched, against 27.4 standing.
    - Energy check: drag + friction (`airDrag`·v², `snowFriction`·g·loadN) match the measured energy within 0.1% on straight rides and on a free swing in a valley. All the extra speed comes from the pump impulses. Walls add nothing by themselves.
    - So the speed ceiling of a slope is not the straight-tuck terminal speed: a rhythmic turner goes ~35% above it. This is why the 2l/2l1 report styles (`hold`) ran away to 27–38 m/s on walls and valleys. The L2 bot and the user, who stand up to turn, lose speed instead (Valley · Narrow 21.1 → 18.1 m/s).

### 1.2 Why "hold = arc" (the history in short)
- Before 1f a held key rotated the skis at 126°/s at every speed; a round R28 arc at 14 m/s needs ~28°/s. Every press became a fast corner on the grip limit, then a straight traverse. At 20 m/s players had to "drum" pulses (~45% duty) to stay in one turn (tuning log #8–#10, #47).
- The user (2026-12-04): "I expect longer presses, not pulses; timing still matters, sometimes quick presses, but not short pulses within one turn." → feel goals G1/G2/G5/G6.
- Other games: keyboard racers with full lock at any speed make players drum keys; most fix it with speed-dependent steering and input smoothing (a long press = one arc, skill = timing and line, quick taps for corrections). The risk on the other side is "on rails" (cap ≤ 1.0: never skids, skill disappears). The cap 1.05 + ramp 0.15 sits between them; the overturn rule (§2) adds the punishment for an over-long hold that the cap alone can't.

### 1.3 Real-ski comparison
- ✅ Real: a turn is one continuous motion, the edge angle grows through the arc, and the carve radius follows the ski's sidecut and edge angle. Game: the held key ≈ increasing edge angle, capped at the grip limit. Close enough for feel.
- ⚠️ Real skis lose grip in a skid (dynamic friction < static). Game: `skidGrip` = `carveGrip`, so a skid doesn't slide wider; it only loses speed. The overturn rule fakes the "edge lets go" moment. 💡 Setting `skidGrip` < `carveGrip` was never tried with the cap.
- ⚠️ On gentle slopes at σ 1 a released turn drifts back toward the fall line (a point mass does that; a real skier on edge holds a line). Accepted by the user (fun log #19).

## 2. Overturn: an over-long hold breaks the edge ✅
- Keys `overturnAngle` **100°**, `overturnFade` **15°** (1p, default since 1r). Measured against the **mountain fall line** (the map's downhill axis, +z, heading 0), not the local surface (1p.1), so berm walls and side banks never trigger it. Sample field `mountainAngle`.
- Acts only **while a key keeps turning further from the fall line**. Past angle A, k = (|angle| − A)/F: the cap lifts toward no cap, grip falls toward skid grip, and carve quality ×(1 − k) (the AI's addition, needed because the two grips are equal). Releasing the key ends it on that tick. No key = no overturn.
- Skid at ≈ **A + 0.65·F ≈ 110°** on every ride (±2°). At σ 1 (since 1y) the wall pulls the path back, so the break comes 15–18 ticks later: 1.18 / 1.34 / 1.50 s at 14 / 17 / 20 m/s were the σ 0 times. Hiss from 80° (A − 20°), ≥ 0.3 s ahead.
- ❓ **The break is hard:** at 20 m/s 17.8 → 3.8 m/s within 1 s (12.9 → 5.9 at 14). The user never ruled on the harshness; `overturnFade` is the softness knob (tuning log #61).
- Clean slalom rides stay within 53° of the fall line (skilled 63°), so the rule never touches a good ride; 60 level rides gave the same hash with and without it.

## 3. Surface steer (σ) ✅
- Key `surfaceSteer` σ = **1** (Tune › Rules › Grip; 1u, fixed in bug 2, default since 1y).
- **Rule (user + Claude, tuning log #70):** turn rate = the ski's part (key, capped by grip) + the surface's part (always on, from the cross tilt under the skis, uncapped). No key → only the surface part. Off in the air and below 1 m/s.
- **How (after bug 2):** the surface part bends the **velocity in the snow's plane** by σ·g·sin φ / v (φ = cross tilt), and the skis are set from it. Horizontal turn rate on a wall ≈ g·tan φ / v: 45° at 26 m/s 21.6 °/s, at 15 m/s 37.5 °/s; 30° at 26 m/s 12.5 °/s. A capped hold at 26 m/s is ~47 °/s, so on a wall the key and the wall add up.
- On a plane traverse the path drifts toward the fall line at g·sin α·sin ψ / v (p14, 30° across, 17 m/s: 3.88 °/s, mirrors exact). Straight down stays straight.
- **Meaning:** σ 1 = Newton for a passive rider (a sled, a skateboard in a bowl). σ 0 = a rider holding a perfect edge against the slope with no effort (unreal: on a wall it rides straight up and over). Real = σ 1, with the key as the work that resists.
- Fields: `crossTilt`, `surfaceTurn`, `skiTurn`, `skiDir`. **On tilted snow `heading` is not the ski direction** (it is the horizontal angle whose projection onto the snow is the ski axis); compare `skiDir` with `velDir` on walls.

## 4. Normal load and grip by load ✅
- **`loadN`** = the snow's normal force ÷ (m·g), each tick on the snow (1s). 1.0 on flat, cos(pitch) on a plane (p14 0.970), > 1 in berms and compressions, < 1 over crests, 0 in the air. The **landing tick is left out** (it would read 30–40 g); landings keep their own impact grade. Averaging over 0.1 s is needed to read it (the 0.75 m grid and full key presses make the raw value swing ±0.2–0.3 g).
- **Grip by load:** `gripFactor = clamp(1 + gripLoadGain·(loadN − 1), gripLoadMin 1, gripLoadMax 2)` on `carveGrip` and `skidGrip`; the carve cap follows `gripNow`. `gripLoadGain` **0.25** (1s key, default since 1y). Floor 1 → planes and gentle slopes never change. Saturates (grip 40) from about gain 0.5.
- Why 0.25: it makes the Berms walls a ladder for the bots (0° hard, 15° borderline, 30° doable, 45° comfortable; L2 passes 3/6/14/17 of 18), where 0.5 makes 15° easy and doesn't help L3 (tuning log #68).
- **Load cue** (display only): squat, camera dip, deep press sound, deeper groove, from 1.3 g to full at 2.5 g (`loadCue*`, Tune › Display › Load). The edge cues (hiss, shake, spray) still follow `edgeLoad` = "near the grip limit". Before 1s the most loaded turn was the quietest moment.

### 4.1 Real-ski comparison: berms and centripetal force
- Real: on a flat turn the edge (friction) gives all the inward force m·v²/R; too fast for the radius → grip runs out → skid. On a bank the snow pushes square to the wall; that push leans inward and does part of the turn, and it is bigger than body weight, so you are pressed into the snow. Snow grip ≈ μ·N grows with load. The *felt* force √(a² + g²) is the same on any bank at one speed and radius; the bank only turns its direction from sideways into the snow.
- **Banked-turn statics** (bank θ, horizontal turn acceleration a = v²/R): sideways grip needed = a·cos θ − g·sin θ; normal load N/(m·g) = (a·sin θ + g·cos θ)/g. **Balanced bank** (no grip needed, "glued to the wall"): tan θ = v²/(g·R). Fast-entry cells (R = v²/28) need ~71° at every row; at R 24 m: 15 m/s 44°, 20 → 60°, 26 → 71°, 30 → 75°.
- **The f14-45 example (2026-12-04, e42d3fb9):** at 14 m/s the map radius 8.3 m needs 23.6 m/s² (~2.4 g); a frictionless 45° bank balances only g·tan 45° = 9.8 m/s², i.e. R 20 m; holding 8.3 m with no edge needs ~67°. So any passive rider climbs that wall. What a real rider adds is balance (standing perpendicular to the resultant, so on a 45° wall he is on a 45° edge and the skis carve into the berm by themselves). σ 1 + grip by load is the model of that.
- **Quarter pipe:** a passive rider swings up and back in 2π√(r/g) (~6 s at r 10 m; canyon 14 m ≈ 7.5 s); climb height (v·sin h)²/2g. Wall design rules: `map-building.md` rules 15–32.
- ⚠️ **Friction ignores the wall's extra load:** sim friction is μ·g·n_y, not μ·N. ❓ "Friction by load" is an open design question: it would move every hash and costs only ~0.5 m/s² of extra braking on a steep wall at 2.4 g. `players/newton-line.js` has `friction:'load'` to measure it.

## 5. Crouch, extend, pop, pump, tuck ✅
Details and numbers: [`technique.md`](technique.md). The physics in short:
- **Tuck** = holding crouch: drag ×0.6 (`tuckDragMult`), felt only at speed (+~3 m/s over 5 s at 20 m/s), steering ×0.45.
- **Absorb:** crouched, the takeoff threshold is ×3.5 (`absorbTakeoffMult`, `takeoffG` 1 g); an `absorbCrest` event is logged.
- **Pop:** an extend at or before the top / at a lip adds up to `popMax` **2.5 m/s** (`popMin` 0.6, full charge after `popChargeTime` 0.4 s). Since 1l the pop zone ends at the top (`popToTop`). At kicker lips a release up to `lipPopGrace` 0.125 s after the skis leave still gives a full pop (coyote time).
- **Terrain pump:** an extend after the top gives up to `terrainPumpImpulse` **1.5 m/s**, in a window (`terrainPumpWindow` 0.25) whose best moment is 0.12 s (14 ticks) after it opens. Since 1t the game logs every window: `pumpWindow` event with `reason` `groundFallsAway` / `backsideStart` / `downslopeLanding`, and the `pumpWin` field. **The window opens at the game's "top", 2–4 m before the visible crest on a downhill base.** `absorbCrest` never opens a window.
- **Real-ski comparison:** real skiers absorb (knees up) over the top and extend into the backside; the game matches. Real pumping on rollers adds speed by pushing on the falling slope, as here. A real ollie is ~0.3–0.5 m; `popMax` 4.2 gave ~0.9 m, hence 2.5.
- ⚠️ One button = tuck + absorb + pump, so on maps without turns "hold all the way" gets the tuck for free (~0.8–1 s on every Rollers cell). User (2026-12-06): not critical, real maps have turns. Skill maps must beat "hold all" (`map-recipes.md` §6).
- ❓ Crouch mid-turn costs steering ×0.45 like a full tuck, so absorbing a crest in a turn kills the turn. Real skiers absorb and turn together. Never measured.

## 6. Lips, air and landings ✅
- **Takeoff:** the rider leaves the snow when following it needs more than `takeoffG` (1 g) down, ×3.5 crouched. Since 1m the skis leave at the visible lip (≤ 0.14 m). Tilt is read over ~1 m (smoothed normal), so a rounded wall top counts as a lip.
- **Event timing:** the `takeoff` event fires 0.12 s (15 ticks) after the skis leave the snow (`minAirEvent`); measure from `leftTick`, and read `lipSpeed`, not the speed at the event.
- **Air:** gravity + drag only; tuck flies a bit farther. No pitch control (real skiers lean; 💡 a possible new mechanic, parked).
- **Landing:** the speed along the slope is kept; the speed into it is the **impact** = v·sin(mismatch), where the mismatch is between the motion at touchdown and the snow (not the body). Then `landingLoss` 0.2 × impact more is lost along the slope. Crash above `crashImpact` 8.5, or 12.3 crouched ≥ 0.15 s before touchdown (`absorbBonus` 1.45, `absorbHold`). A crouch raises the threshold; it doesn't lower the impact. The player's main control is the lip speed.
- **Landing grade by impact** (2026-12-05): perfect ≤ 3.0, good ≤ 5.5 m/s on big jumps (park "equivalent fall height": 3 m/s ≈ a 0.46 m drop, 5.5 ≈ 1.5 m); hops scale with lip speed. Big jumps: perfect within ~±3% of the design lip speed. `test-maps.md` §4.
- **Land and pump:** an extend after landing on a slope falling ≥ 8° (`landPumpMinPitch`) opens a pump window.

## 7. Speed budget ✅
- Terminal speed √(g·(sin α − μ·cos α)/k) with k = `airDrag`: 9 / 15.6 / 18 / 22.9 / 26.9 / 32 m/s on 4 / 8 / 10 / 15 / 20 / 28° (`map-building.md` rule 28).
- On walls the game's speed follows its own energy budget (gravity on its own path, drag, μ·g·n_y) within 0.13 m/s.
- ❓ Untested above ~25 m/s: whether turning, camera and readability hold at 25–30 m/s (L3 reached 28 m/s on Rollers v20-h0.75; `sb26` at 30 m/s gets 2/3 gates, kept as a limit marker).

---

## 8. The Newton reference
**What:** a point mass on the sim's own surface, with gravity, air drag and snow friction, no skis, no keys. It answers "what would a passive body do on this snow?", so we can tell a shape problem (both fly off) from a sim problem (only the game does something odd). `map-building.md` rule 15.

**Two implementations:**
1. **In-game** (bug 2, fixed in bug 4): check group "Wall steer" in `swish.checks()`. 2 cm contact snap, sim friction on every snow step. **Trust it first:** it follows the sim's surface model best.
2. **Claude's page version** [`players/newton-line.js`](players/newton-line.js): `newtonLine({map, x, z, heading, speed, T, dt, snap, friction})` on `swish.surfaceAt`, rows `[t, x, z, y, speed, air]` at 30 Hz. Compare with `swish.simulate({..., overlay:{surfaceSteer:1}, inputs:[], sampleHz:30})` (σ 1 is the default since 1y, so the overlay is only needed on older builds). Use `dt` = 1/1920 s for long curved rides: 1/240 moved 2.7 m on a 16 s `sb26` ride.

**How it's computed:** explicit steps; after each step, if the point is below the snow or within 2 cm above it, put it on the snow and remove the velocity into it (the normal impulse); friction μ·g·n_y·dt (`'sim'`) or μ × the normal impulse (`'load'`).

**Results at σ 1, no keys** (tuning log #80–#86): bug 2 cut the channel gap from 11.2 m to 0.75 m. In-game reference after bug 4: `ch20` 0.043 m at 6 s; `sb26` 26 m/s 0.255 m, finish 16.708 vs 16.692 s; skis vs path ≤ 0.13°; 1x/1x.1 fe26-45 0.049 / 0.067 m, f18-30 0.023 m. Page version: `sb26` 22 m/s 0.25 m, 30 m/s 1.89 m; `cn20` 0.95 m over 30 s. σ 0 is the farthest from Newton (`ch20`, `sb26`, `cn20` fly off).

**Lessons:** (a) check the reference before blaming the game: without the snap it micro-hopped in ~27% of steps on curved snow, skipped friction and ran 0.41 s ahead, which looked like "the game loses speed on curved walls" (it doesn't); (b) on steep walls "Newton" carries 0.04–0.8 m of model choice (which normal you project with), all under 1 m.

**Known gaps (❓ open, none urgent):**
- Friction ignores the wall's extra load (§4.1).
- Steep walls read shallower than their geometry (1 m smoothed normal: a 75° top reads 62.6–67.8°).
- `sb26` at 30 m/s: the game "flickers" airborne for up to 4 ticks (≤ 0.4 cm, no takeoff event) coming down a 70° wall, because the smoothed tilt anticipates the snow falling away. Decided not to fix (touches every map, negligible).
- A rounded wall top counts as a lip: `bw26` took off 0.105 s earlier than Newton. Accepted.
- Gentle slopes: a held turn up the hill turns 1–7° less in 1.25 s, a released turn drifts back to the fall line (§1.3).

---

## 9. Key numbers (Built-in defaults, phase-1y)
| Group | Keys |
|---|---|
| Steering | `steerRate` 2.2 rad/s · `steerRamp` 0.15 s · `steerReverseMult` 2 · `steerCarveCap` 1.05 · `tuckSteerMult` 0.45 · `airSteerMult` 0.6 |
| Grip | `carveGrip` 20 · `skidGrip` 20 · `slipLo` 8° · `slipHi` 30° · `carveRetention` 0.9 · `gripLoadGain` 0.25 · `gripLoadMin` 1 · `gripLoadMax` 2 |
| Overturn | `overturnAngle` 100° · `overturnFade` 15° (mountain fall line) |
| Surface | `surfaceSteer` 1 · `snowFriction` 0.035 · `airDrag` 0.0042 · `tuckDragMult` 0.6 |
| Crouch | `popMin` 0.6 · `popMax` 2.5 · `popChargeTime` 0.4 s · `absorbTakeoffMult` 3.5 · `terrainPumpImpulse` 1.5 · `terrainPumpWindow` 0.25 · best +0.12 s · `lipPopGrace` 0.125 s |
| Air/landing | `takeoffG` 1 g · `crashImpact` 8.5 · `absorbBonus` 1.45 · `absorbHold` 0.15 s · `landingLoss` 0.2 · `landPumpMinPitch` 8° |
| Display (load) | `loadCueFrom` 1.3 g · `loadCueFull` 2.5 g · `loadCamDip` 0.25 m · `loadSmooth` 0.08 |

Characters scale some of these (`config-layers.md`); Orange and Purple keep their own ramp. Read live values with `swish.exportConfig()`; values here can go stale.

## 10. Open physics questions (❓) and untested cases
1. Overturn break harshness (§2).
2. Friction by load (§4.1).
3. Skid grip below carve grip: an edge that lets go (§1.3).
4. Crouch mid-turn costs full tuck steering (§5).
5. Top speed 25–30 m/s: turning, camera, readability (§7).
6. Compression: a steep-to-flat transition has only `loadN` and grip by load; no impact or cue beyond the load cue was ever tested.
7. Moguls (3–5 m wavelength): is the 0.25 pump window too long for a fast rhythm?
8. Angled landings: does a player straightening in the air (air steer ×0.6, > 45° = crash) crash by accident?
9. Air pitch control: a new mechanic, parked.
10. Arc track a17-r25 got harder for L3 at σ 1 (15 → 11 of 36: the path drifts down between presses). Watch, no decision.
11. Bots and scripted riders still plan with pre-1r steering values in places (kept to hold the Berms hashes): recalibration pending.
