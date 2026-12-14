# Swish Run: Technique Guide (crouch, extend, air)

What a skilled player does on each kind of terrain, and what they should expect to happen. This is the **shared reference** for three things:
1. **The player** (and the user when playtesting): what to try, and what "doing it right" looks like.
2. **The bots**: the level 3 (human-like) bot and the level 2 (expert) bot follow these rules, so a bot run shows what a skilled player gets (§4).
3. **Tuning**: when a ride follows this guide and the outcome doesn't match "Expect", that's a finding (a physics, map or feedback gap), not a player mistake.

Values are from the built-in defaults at build phase-1l (`popMax` 2.5, `terrainPumpImpulse` 1.5, `terrainPumpWindow` 0.25; earlier values from phase-1k.2), config keys in brackets. Items marked ⚠️ are where the game today differs from the intended feel. Items marked ❓ are estimates still to verify against run logs.

Related: GDD §10 (Tuck) and §12 (Air and landing), `test-maps.md` §3 (Rollers) and §4 (Jumps and landings), tuning log #30.

---

## 1. The one rule

**Crouch before the feature. Where you release decides what happens.**

| Where you release (extend) | Result |
|---|---|
| On the top of a crest or at a lip | **Pop**: you get extra vertical speed and fly |
| Just after the top, as the ground starts to fall away (backside) | **Terrain pump**: a push along the snow, you stay on the ground |
| Nowhere: keep holding until the feature is behind you | **Absorb**: you stay low, with no takeoff |
| On flat or a uniform slope | Nothing. Spam gives no gain |

- The crouch charges in **0.4 s** (`popChargeTime`). Any hold longer than that gives full strength.
- Holding the crouch by itself is the **tuck**: less air drag, much weaker steering (§2.5).
- This is how real skiing works too. You absorb (knees up) over the top and extend (push the feet down) into the backside. The common beginner mistake is the reverse: crouching on the way down and standing up at the top, which launches you (tuning log #30).

---

## 2. Situations

### 2.1 Roller or small hill: stay on the snow and gain speed
| Phase | Do |
|---|---|
| Up face | **Crouch from the trough**, at the start of the up face (updated 2026-12-08, `map-recipes.md` §11; the old rule "second half of the up face, ≥ 0.4 s before the crest" was slower) |
| Crest | **Keep holding.** The legs absorb the crest |
| Backside | **Release at the best moment of the game's pump window**, 0.12 s after it opens (cue: **PUMP!**, or *pump · early* / *pump · late*). Since phase 1l, a release at or before the top pops and any release after it pumps. Late is safer than early: −0.2 s pops and loses a lot, +0.3 s just gives nothing |
| Right after the release | **Flick back down: crouch again ~0.15 s after the release** and hold through the trough into the next up face. The pump is a short flick up, not a stand: you keep the tuck between rollers (worth 0.1–0.5 s per Rollers cell over standing in the trough) |

- **"The top" is the game's top, not the visible crest** (phase 1t). The pump window opens when the snow under the skis stops climbing (`groundFallsAway`) or, on rollers that never level out, when the ground gets 4° steeper than behind it (`backsideStart`). On a downhill base that is **2–4 m before the visible crest**. The best moment is 0.12 s (14 ticks) after the window opens. Read the `pumpWindow` event and the `pumpWin` field instead of computing it (`map-building.md` lesson 1, `map-recipes.md` §9–10).

- **What it pays** (run 3, bug-6 / `f5018d65`, `map-recipes.md` §11): this timing beats "crouch held all the way" by 1.7–1.8 s on the v12 Rollers cells, 0.66 s on v16-h1.5 and 0.51 s on v20-h0.75 (exit 27.4 m/s vs 23.3 holding and 20.0 with no input). On 0.75 m rollers it pays 0.4–0.6 s at every entry speed from 16 to 24 m/s. **Where it doesn't pay:** taller rollers at speed (1.5 m above ~18–20 m/s, 2.5 m above ~12–16 m/s). There a release launches you, and the skill is absorb (§2.2). The timing window (≥ 0.3 s gain) is ~0.25 s wide at 12 m/s, ~0.15 s at 16 m/s on 1.5 m, and only ~0.1 s at 20 m/s on 0.75 m.
- **Expect:** no takeoff (at most a short hop of a few hundredths of a second), and a forward push on every roller. Since phase 1l (`terrainPumpImpulse` 1.5), a best pump adds ~+1.4 m/s, and on v12-h2.5 roller 1 you reach the trough at 13.2 m/s against 12.2 with no input. The rhythm is **down on the way up, up on the way down**, like a pump.
- **Mistakes:**
  - Releasing on the crest gives a pop. The flight (~15 m at 11 m/s) lands on the next roller's up face, and you lose about half your speed (13.4 → 7.1 m/s in #30).
  - Releasing in the trough is too late: nothing happens.
  - Holding through the backside gives no push.
  - Standing up in the trough after the pump throws away the tuck until the next crouch.

### 2.2 A crest you just don't want to fly off
- **Do:** crouch before the crest and **don't release** until you're past it.
- **Expect:** you stay on the ground. A crouch raises the takeoff speed ×3.5 (`absorbTakeoffMult`), so on v12-h2.5 the takeoff speed goes from 10.1 to 18.9 m/s. An `absorbCrest` event is logged.

### 2.3 Ramp or kicker: fly
| Phase | Do |
|---|---|
| Approach | Stand, or tuck if you need speed |
| End of the ramp | **Crouch about 0.5 s before the lip** |
| Lip | **Release at the lip.** Since phase 1m a full pop comes from a release up to ~0.12 s before the skis leave the snow and up to ~0.12 s after ("Late pop at the lip", `lipPopGrace` 0.125 s). The height is the same anywhere in that window (tuning log #45) |

- **Expect:** extra height on top of what the ramp gives by itself.
  - Too early (still on the ramp): little or nothing happens, and you fly on the ramp alone.
  - Too late (already in the air): nothing happens.
- Only pop where there is a **landing slope** ahead. On rollers there isn't one.
- ⚠️ **Today the pop is always full.** Every pop in #30 scored timing 1, so precision doesn't matter yet. The GDD wants "timing at the lip sets the height".
- **Pop size:** `popMax` is 2.5 m/s since phase 1l (was 4.2, which added ~0.9 m of height on any feature; a real ski ollie is ~0.3–0.5 m). A full early pop on v12-h2.5 now costs ~2.4 m/s at the trough instead of ~5.5.
- ⚠️ **No map has a real kicker yet.** Map C (Jumps and landings) is still "coming soon".
- ~~The lip itself doesn't pop~~: fixed in phase 1m (the skis now leave at the visible lip, plus a 0.125 s late-pop grace; tuning log #44–#45).
- **Landing on a big jump (Map C):** tuck in the air, because it flies farther than standing (less drag) and the landings are built for it. Crouch before touchdown. The grade depends on the lip speed. Since the 1m addendum it is graded by impact, not angle: perfect ≤ 3.0 m/s, good ≤ 5.5 m/s into the snow on big jumps, and perfect holds within about ±3% of the design lip speed (tuning log #46, #54; the first angle grade, perfect ≤ 4°, held only within ~0.1 m/s, #45).

### 2.4 Landing
| Phase | Do |
|---|---|
| In the air | **Crouch at least 0.15 s before touchdown** (`absorbHold`). The simplest cue: from the top of the arc |
| Touchdown | Keep holding |
| After touchdown, on a downslope | **Release just after touchdown** (land and pump, only if the landing slope is ≥ 8°, `landPumpMinPitch`) |

- **Expect:**
  - A crouched landing survives a ×1.45 harder impact (`absorbBonus`): the crash threshold goes from 8.5 to 12.3.
  - Landing on a downslope keeps your speed. Landing on flat or on an up face loses a lot (`landingLoss`, plus the impact component).
  - Land and pump turns the landing into speed.
- **Mistake:** standing at touchdown. A hard landing crashes you above 8.5.
- **What decides the impact** (physics, 2026-12-04): the speed along the snow is kept; the speed into it is the impact = v · sin(mismatch). The mismatch is the angle between the **motion** at touchdown and the snow, not the body's pitch. A crouch raises the crash threshold but doesn't lower the impact. A tuck in the air flies slightly farther (less drag). Air steering only turns sideways (skis > 45° off the motion at touchdown = crash). There is no pitch control in the air, so the player's main control is **the speed at the lip**. See `physics-model.md` §6.

### 2.5 Long or straight descent: tuck for speed
- **Do:** hold the crouch while you don't need to turn.
- **Expect:** 40% less air drag (`tuckDragMult` 0.6). You only feel it at speed, because drag grows with v²:

  | Speed | Drag saved by the tuck |
  |---|---|
  | 10 m/s | ~0.17 m/s² (almost nothing) |
  | 15 m/s | ~0.38 m/s² |
  | 20 m/s | ~0.67 m/s² (≈ +3 m/s over 5 s) |
- **Cost:** steering ×0.45 (`tuckSteerMult`). Releasing on a straight does nothing.
- ⚠️ No test map isolates the tuck yet.

### 2.6 Berms, banks and walls (since phase 1y: `surfaceSteer` 1, `gripLoadGain` 0.25)
| Phase | Do |
|---|---|
| Approach | Enter at the planned line height. Don't set up with a big outward press: on an 8 m lane it puts you over the outside lip |
| In the turn | **Hold less than on flat.** The wall turns you by itself (≈ g·tan(tilt)/v: 22 °/s on 45° at 26 m/s), and the key adds to it. Release earlier than on a flat turn of the same radius |
| Exit | Crouch over the exit if the wall top or exit launches you at speed (lesson 11 in `map-building.md`) |

- **Expect:**
  - The bank presses you into the snow (`loadN` 2–3 g on 30–45°) and grip grows with it, so a steep bank holds a turn that would skid on flat. The load cue (squat, camera dip, deep press sound) shows it.
  - Slower on a steep wall = the wall turns you more; faster = it turns you less, and you climb. Too fast for the wall (above the balanced speed, tan θ = v²/(g·R)) and a hands-off rider goes over the top.
  - With no key you follow the snow like a sled (the Newton line). On a canyon or quarter pipe you swing from wall to wall.
- **Mistakes:** holding a turn timed for flat snow on a 45° wall over-turns (presses recorded at grip 20 spun to 180° from the fall line at gain 0.25, tuning log #68); a small outward correction before a steep bank throws you over the outside edge (#77).
- On gentle slopes the same push pulls a released turn back toward the fall line, a little. That is accepted (fun log #19).
- ❓ No bot or recipe rule for line height on a berm yet (`test-maps.md` §4.1).

---

## 3. Cheat sheet

| Situation | Crouch | Release | Expect |
|---|---|---|---|
| Roller (pump height: ≤ 0.75 m at 20 m/s) | From the trough | At the pump window's best (cue: PUMP!), then crouch again ~0.15 s later | On the snow, a push forward |
| Crest (no flight) | Before the crest | After it's behind you | Stay low |
| Kicker | ~0.5 s before the lip | At the lip | Extra height |
| Landing | ≥ 0.15 s before touchdown | After touchdown, on a downslope | Absorb, then a push |
| Straight descent | All the time | When you need to turn | Speed, at high speed only |

---

## 4. Bots follow this guide

The bots act only through player input (`turn`, `crouch`), so a bot run is an ordinary run log. To compare a human with "a skilled player", the level 2 and level 3 bots use exactly the technique above. Each rule has its own timing values in the **Rules** layer (bot technique config), so the runner can vary them as variants.

| Situation | Bot rule (what it sees, what it does) |
|---|---|
| Roller | Crouch when the next crest is ≤ `charge + reaction + margin` away in time; hold over the crest; release when the terrain ahead turns to backside, aiming at the best moment of the pump window. **⚠️ Out of date since 2026-12-08:** the rule is now crouch from the trough, release at the window's best, crouch again ~0.15 s later (§2.1, `map-recipes.md` §11). The in-game L2/L3 bots still use the old rule until a build prompt changes them (not written yet) |
| Crest, no landing ahead | Same crouch, never release on the top (absorb) |
| Kicker with a landing | Crouch ~0.5 s before the lip, release at the lip |
| In the air | Crouch ≥ `absorbHold` + reaction before the predicted touchdown; land and pump if the landing slope allows |
| Straight with no turn needed for ≥ ~1 s | Tuck, if speed is above a threshold where it pays |

- **Level 3 (human-like):** the same rules with human limits (reaction ~0.15 s, minimum press, input grid). It answers "can a skilled human do this?".
- **Level 2 (expert):** the same rules with exact timing. It answers "what's the best case?".
- **The bot tells a kicker from a roller by geometry, not graphics.** It reads the terrain ahead (heightfield, within the distance a player can see): how sharp the lip is, and whether a landing slope follows. It never reads a hidden label like "this is a kicker". The same geometric rule is the design rule for map makers, and the visual language must make it visible to the player, so all three share one definition.
- **A bot can't test readability.** A bot passing a map shows the technique works when the feature is known. Whether a player can *see* which feature it is gets tested by humans (e.g. a mixed map: did the player pick the right technique?).
- **Expectations the runner can check (pass/fail):**
  - On rollers, timed technique is faster than both no input and holding the crouch all the way. (Holding can beat no input, because it absorbs takeoffs: #32 measured hold 12.3 s vs. no input 13.3 s on v12-h2.5.)
  - With the roller technique, the time on snow on G\* cells is ≥ 95%.
  - Every bot landing after a pop is absorbed, and none crashes on a map's intended landing.
  - Tuck vs. no tuck on a straight shows the drag gain from §2.5.
- **Report per extend:** situation (roller / crest / kicker / landing), intended result vs. actual result (`pop` / `terrainPump` / `none`), timing. A mismatch on a bot run points at the game, not at the bot.

---

## 5. Open questions
- ~~The release point on a roller backside~~: measured in #32 (5–7 m after the top on v12-h2.5). Open: the pop zone should end at the top, so the pump window starts right after it (needs a build; `crestThreshold` 8 moves it only 2 m). Prompt written: phase 1l (with the extend cue, new defaults and technique bots).
- How the player tells a roller from a kicker (feature language, readability): to design next. Roller relief readability: Visual Pass 2.4.
- Pop strength vs. timing and size (`popMax`, a timing curve at the lip).
- A test map for the tuck, and Map C for kickers and landings.
- Never tested (proposed 2026-12-04, still open; `physics-model.md` §10): a crouch to absorb a crest **mid-turn** costs steering ×0.45 like a full tuck, so it kills the turn (real skiers absorb and turn together); **moguls** (3–5 m wavelength) to see if the pump window is too long for a fast rhythm; **compressions** (steep-to-flat); **angled landings** after straightening in the air; control at **25+ m/s**.
- Pump feel after 1l: the user never re-rode to confirm the "momentum from a good release" (fun log #8–#11). The bigger pump `{"terrainPumpImpulse": 2.5}` (≈ 2.45 m/s per pump) was proposed and never ridden.
