# Snow Dash — Game Design Document (GDD v2.0 — Code-Synced)

## 1. Core Concept & Vision

**Snow Dash** is a high-speed, adrenaline-fueled **Slalom Roguelike** skiing game ("Peak Flow"). The player carves down an endless alpine slope, threading through rhythmic slalom gates, launching off Big Air ramps, and building synergistic roguelike skill combinations.

- **Thematic Identity:** Pure high-speed alpine skiing, snow physics, aerodynamics, and flow — **no magic, fire, or fantasy elements**.
- **Core Loop:** Carve through slalom gates to earn XP and build chains -> avoid or shatter trees/rocks -> reach 2,000 m checkpoints for recovery and risk-reward Prize Wheel spins -> level up to draft skills and unlock Pro-Evolutions.

---

## 2. Core Loop Numbers & Progression (Currently Implemented)

### A. Run Structure & Distance Scaling (Endless)

- **Win/Loss Condition:** Endless descent; the run ends when `HP` reaches `0`.
- **Checkpoints (every 2,000 m):**
  - Grants `+30 XP` (or `+60 XP` for a hit-free segment).
  - Clears obstacles within `12 m` and enforces a clear corridor `60 m` before to `80 m` after the checkpoint line.
  - **Hit-Free Segment Bonus:** Automatically grants `+10 Max HP` and heals `+10 HP` (up to `350 Max HP`), then opens the **Checkpoint Prize Wheel**.
- **Distance Phases:**
  - `0 m`: Trees only. Forward speed `23.5 m/s`, obstacle density `0.8`.
  - `2,000 m`: Rocks appear (replacing `26%` of trees). Speed `26 m/s`.
  - `2,500 m`: Lateral obstacle gaps widen dynamically (`speed / 28`).
  - `3,000 m`: Big Air ramps appear; `Air Master` and `Sky Rush` unlock in the draft pool.
  - `4,000 m`: Speed `32.5 m/s`.
  - `6,000 m`: Peak standard speed `39.5 m/s`, peak standard density `1.48`. **Pro-Evolutions unlock** (also unlocks at Player Level 6).
  - `6,000–8,000 m`: Rock ratio climbs from `26%` to `35%`.
  - `8,000–10,000 m`: `+2.8 m/s` per `1,000 m`, reaching `47.9 m/s` at `10,000 m`.
  - `10,000 m+ (Summit Extreme)`: Speed scales `×1.025` per `2,000 m` (uncapped), damage `+10%` per segment, density `+4%` per segment (capped at `2.4`), rocks climb to `45%` by `24,000 m`, gate XP `+15%` per segment.
  - _Note:_ Obstacle rows spawn every `10.5 m / density` with `2–4` obstacles per row.

### B. Slalom Gates & Secret Portals

- **Slalom Gates (every 150 m, first at 60 m):**
  - Pass width: `±2.25 m` from gate center.
  - **Normal Pass:** `+25 XP` (scales `+15%` per `2,000 m` past `10,000 m`).
  - **Perfect Center (requires `Precision`):** `+15 / 22 / 30 / 38 / 45 XP` within `0.45–0.85 m` of center.
  - **Missed Gate:** No penalty in the main run (does not break chains or deal damage; chains break only on timer expiry).
- **Secret Portal (Bonus Track):**
  - Spawns `400–1,500 m` past a checkpoint (`8%` base chance; `16–32%` with `Lucky Socks`, or via the Prize Wheel).
  - Removes all obstacles, shifts sky to lavender, pauses main distance, and spawns **6 bonus slalom gates** (`62 m` apart, `±3–5.5 m` offset).
  - Clearing all 6 grants a **Golden XP Chest** (instant level-up); missing 1 gate (or passing `520 m`) ends the bonus track and returns to the slope with `2 s` invulnerability.

### C. HP, Obstacles & Pickups

- **Starting / Max HP:** Starts at `100 HP`, hard cap at `350 Max HP`.
- **Hitboxes & Damage:**
  - Skier radius: `0.42 m` (constant).
  - Trees (`0.62 m` radius): `35` base damage.
  - Rocks (`0.95 m × scale` radius): `45` base damage.
  - Post-hit protection: `1.2 s` invulnerability blink, `0.35 s` camera shake, `5 m/s` lateral knockback. Post-level-up: `2 s` invulnerability + `35 m` clear zone.
- **Slope Pickups (rolled every 320 m):**
  - **Heart (`7%` base):** Heals `20% Max HP`.
  - **XP Orb (`9%` base):** Grants `+35%` of current level's XP requirement. (`Lucky Socks` multiplies both chances up to `×2.2`).

### D. XP Curve & Level-Up

- **No passive distance XP** — XP is earned exclusively through gates, air time, pickups, clean segments, and `Powder Surge` shatters (`+10 XP` each).
- **Level-Up Formula:** `160 + (level - 1) × 35` (`160, 195, 230, 265...`).
- **Level-Up Flow:** Shockwave clears nearby obstacles -> `0.5 s` slow-motion ease-in -> 3 draft cards presented.

---

## 3. Controls & Input Handling (Implemented)

- **Mobile Touch:**
  - **Position-Based Steering:** Touching left or right of screen center steers proportionally (deadzone `6%` center, full lock at `80%` width, `^1.3` precision curve near center). Lifting finger eases steering back to straight. _(UI Fix Needed: Title hint currently says "Hold and drag to carve" — update copy to match position-based steering)._
  - **Manual Boost (`Swipe Up`):** Swiping up `35 px` during a touch triggers `Powder Surge` (once per touch).
- **Desktop:**
  - `A/D` or `←/→` to steer (`100 ms` ramp to full turn), `Space` or `↑` for `Powder Surge`, `Esc`/`P` for indefinite Pause (using active `dt` and safe resume grace period), `1/2/3` to draft cards, `R` to reroll.

---

## 4. Roguelike Skill System (11 Core Skills + 4 Pro-Evolutions)

### A. Flow Skills (4)

1. **Precision** _(Common, Max Tier 5)_: `+15 / 22 / 30 / 38 / 45 XP` for passing within `0.45–0.85 m` of gate center. Chaining 3 Perfect Centers (2 at T5) within `5.5–8.5 s` activates **Precision Flow** (`+50%` Perfect Center XP).
2. **Air Master** _(Rare, Max Tier 5, unlocks `>= 3,000 m`)_: T1 grants `+20 XP/s` airtime + `+40 XP` clean landing. T2–T5 increase jump height by `+10 / 20 / 30 / 40%` and air XP by `+25 / 50 / 80 / 120%`.
3. **Carve Wax** _(Common, Max Tier 5)_: Carve grip and turn speed `+10 / 16 / 22 / 28 / 35%`.
4. **Clean Line** _(Rare, Max Tier 5)_: Hit-free checkpoint segment grants `+120 / 180 / 250 / 330 / 420 XP`.

### B. Daredevil Skills (3)

5. **Powder Surge** _(Rare, Max Tier 5 — Active Boost)_: Charges over `18 / 15.5 / 13 / 11 / 9 s`. Manual `Swipe Up` / `Space` triggers a `4.5 / 5.2 / 6.0 / 6.8 / 7.5 s` aerodynamic boost (`+18%` forward speed, `+25%` lateral speed cap, `+5°` FOV). Shatters trees into snow powder (`+10 XP` and `+0.35 s` duration per tree, up to `+2.5 s`). Rocks still damage you.
6. **Sky Rush** _(Epic, Max Tier 5, unlocks `>= 3,000 m`)_: Chain 3 ramp jumps (2 at T5) within `6–9 s` between landing and next takeoff for `+50% XP`. Continues on subsequent jumps; ends on hit.
7. **Last Stand** _(Epic, Max Tier 4)_: Below `30% HP` (**Adrenaline Focus**): `+40 / 75 / 115 / 160% XP`, `+15 / 18 / 21 / 25%` carve speed, and `15 / 22 / 28 / 35%` crash dodge chance.

### C. Survival & Utility Skills (4)

8. **Lucky Socks** _(Epic, Max Tier 5)_:
   - Increases Rare/Epic/Legendary & high-tier (`T3–T5`) draft weights (`+15 / 30 / 50 / 75 / 100%`).
   - `8 / 14 / 20 / 26 / 32%` chance at card offer to roll a **`LUCKY +2 TIERS!`** gold card.
   - `1` reroll per level-up at `T1–T3`; `2` rerolls at `T4–T5`.
   - Up to `2.2×` slope pickups, `16–32%` Secret Portal chance, and upgrades Checkpoint Prize Wheel wedges to gold jackpots (`1.8×` landing weight).
9. **Vitality Boost** _(Common, Max Tier 1 — Archero-style)_: Immediately grants `+50 Max HP` and heals `+50 HP`, then exits the draft pool.
10. **Impact Padding** _(Common, Max Tier 5)_: Reduces obstacle damage by `8 / 14 / 20 / 26 / 32%` (min 1 damage).
11. **Camp Recovery** _(Rare, Max Tier 5)_: Restores `10 / 16 / 22 / 28 / 35%` of `Max HP` at checkpoints; overheal converts to `+5` to `+15 Max HP`.

### D. Pro-Evolutions (Unlock at Level 6 or 6,000 m) & Overflow

- **Sonic Carve** _(requires `Powder Surge` T3)_: Boost shockwave also shatters rocks (`+0.4 s` per shatter up to `10 s` max), followed by a `7 s` recharge.
- **Time Carve** _(requires `Carve Wax` T3)_: Sharp high-speed turns slow time by `20%` for `0.8 s`; raises carve speed cap from `25` to `32 m/s`.
- **Powder Stomp** _(requires `Air Master` T3 + `Sky Rush` T1)_: Landing during `Sky Rush` clears a `20 m` radius and grants `1.5 s` invulnerability.
- **Avalanche Airbag** _(requires `Impact Padding` T3)_: Taking damage blasts away all trees and rocks within `25 m`.
- **Overflow Cards (all skills maxed):** `Second Wind` (`+25 HP`, `+15 Max HP`) and `Summit Dash` (`+500 m`).

---

## 5. Checkpoint Prize Wheel (Implemented)

- Appears at every `2,000 m` checkpoint: **`Spin Wheel (-15% Max HP)`** (disabled if paying drops `Max HP < 50`) vs. **`Skip & Keep HP`**.
- **6 Wedges:** `+1 Skill Tier` (×2), `+2 Skill Tiers`, `Instant Level-Up`, `+500 m`, `Secret Portal`.
- **Modifiers:** Hit-free segment upgrades lowest wedge up one step (`+500 m -> +1 Tier -> +2 Tiers -> Level-Up`); each `Lucky Socks` tier converts a standard wedge into a `1.8×` weighted gold jackpot.

---

## 6. Automated Simulators (Implemented)

1. **Balance Test (50 runs, 0–8,000 m, skill-less):** Uses real physics & spawning (`0.2 s` reaction bot) to classify each `2,000 m` stage (`Easy >= 70%` hit-free, `Balanced >= 40%`, `Hard >= 15%`, `Too Punishing`).
2. **Build Simulator (200 runs × 3 bot archetypes up to 30,000 m):** Tracks wipeout distance, `16,000 m+` survival rate, Pro-Evolution completion, and flags OP combos (`>= 1.35×` average distance or `>= 60%` reaching `16,000 m`).

---

## 7. Next Development Priorities (Inspired by _Grand Mountain Adventure 2_)

1. **Priority 1 — Physics & "Snow Feel" Overhaul:**
   - **True Heading vs. Velocity Drift:** Decouple ski facing angle (`heading`) from movement vector (`velocity`) so sharp turns produce lateral snow drift before edges bite.
   - **Fall-Line Acceleration & Carve Braking:** Straight down (`0°`) enters an aerodynamic **Tuck** that builds speed; wide carves (`35°–65°`) scrub speed naturally through snow friction.
   - **Persistent Parallel Ski Tracks & Powder Spray:** Draw dual carved ski tracks on the snow (thin when straight, thick ice-blue when carving) with directional snow spray fans.
   - **Procedural Web Audio:** Dynamic snow carve scrape sound (modulated by turn angle/speed), wind rush in mid-air, and muffled powder thud on landing.
2. **Priority 2 — UX & Clarity Polish:**
   - Fix title screen control hint (`"Touch left/right to carve • Swipe up to boost"`).
   - Add visual decay rings/timers for `Precision Flow` and `Sky Rush` combo windows so players never guess chain timings.
   - Make `Powder Surge` available earlier or as a `Common` skill so players experience the signature active mechanic within the first 30 seconds.
   - Clean up unused `58 m/s` speed cap constant in code.
3. **Priority 3 — Meta-Progression & Terrain Variety:**
   - Add terrain rollers/undulations that launch fast skiers naturally, plus persistent meta-progression (ski gear/wax unlocks or personal records) between runs.
