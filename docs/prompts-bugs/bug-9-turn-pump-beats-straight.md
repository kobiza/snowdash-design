# Swish Run — Bug 9: Turn pump makes zigzagging faster than going straight

This prompt is self-contained. Build on the latest published build. Build label: **`bug-9`**.

## The bug
The **turn pump** gives a fixed speed boost on every edge switch near the fall line:
- `pumpImpulse` 1.6 m/s;
- anti-spam rules: `pumpMinArc` 20°, `pumpFullArc` 35°, `pumpMinSpeed` 3 m/s.

Because the boost is the same speed at every speed, a rider who turns in rhythm ends up **faster than a rider who goes straight**. Measured on the Built-in defaults (Base, Packed), with `swish.simulate`:

| Slope | Crouched, straight | Crouched, a turn key every 1 s (27 pumps in 20 s) | The same zigzag with `pumpImpulse` 0 |
|---|---|---|---|
| 9.15° | 22.0 m/s, steady | 25.0 / 27.2 / 29.6 m/s at 6 / 12 / 20 s | 21.9 m/s, steady |
| 15° | — | 38.4 m/s at 20 s (standing 27.4) | — |

- **Energy check:** on straight rides and on a free swing in a U, drag (`airDrag` · v², ×`tuckDragMult` crouched) plus friction (`snowFriction` · g · loadN) match the measured loss exactly. All the extra speed comes from the pump.
- **Why it's wrong:**
  - In real skiing, on an even slope, turning always costs speed, and the straight tuck is the fastest.
  - Real pumping is limited by the skier's power: about 10–15 W/kg in a short burst.
  - Air drag grows with v³: about 2 W/kg at 10 m/s, about 30 W/kg at 25 m/s. So pumping helps a lot at low speed and barely at high speed.
  - The game's fixed 1.6 m/s adds about v · 1.6 J/kg per pump. At 25 m/s that is about 40 W/kg every second.
- **What it breaks:** courses are designed around the speed a slope gives. A rhythmic turner runs ~35% above it, so gate timing and wall timing fall apart. This was found when the Terrain generator's riding styles ran away to 27–38 m/s on walls and valleys.

## The fix
Keep the turn pump, but make it behave like real pumping:
1. **Energy, not speed.** Each pump adds a fixed amount of energy, `E = 0.5 · ((v₀ + 1.6)² − v₀²)` with v₀ = 12 m/s, about 22.5 J/kg, instead of a fixed 1.6 m/s. So `Δv = √(v² + 2E) − v`:

   | v (m/s) | Δv (m/s) |
   |---|---|
   | 8 | ~2.3 |
   | 12 | 1.6 |
   | 20 | ~1.1 |
   | 25 | ~0.9 |

   Add the key `pumpEnergy` (J/kg). Its default is the value above.
2. **A ceiling.** The boost fades to zero as the speed nears the **straight-tuck terminal speed of the slope under the rider**. That is the speed where `g · sin(slope) = tuckDrag · v² + snowFriction · g · cos(slope)`, with tuckDrag = `airDrag` · `tuckDragMult`.
   - The fade is linear from 85% to 100% of that speed.
   - On a slope of 0° or less there's no ceiling from this rule. The existing `pumpMinSpeed` and anti-spam rules still apply.
   - So zigzagging can win back speed lost in turns, but never beats going straight.
3. **Unchanged:**
   - the terrain pumps (on a backside of a roll or crest, and the landing pump);
   - every other physics key.

## How to verify
- This section replaces every verification step from earlier prompts. Build the change, then run `npm run check` once at the end, as your standing instructions say. Run nothing else.
- This is a physics change. Ride hashes on courses with edge switches will move; checks that compare against them are expected to fail. Don't edit existing checks or references; Claude triages them after publish.
- Make `pumpEnergy` and the ceiling's terminal speed readable through `swish` and the run log samples, so Claude can check them after publish.
- If something can't be built as written, stop and ask in one short message.

## After publish (Claude, not the AI)
- **Zigzag ceiling:** repeat the table above. Zigzag crouched must stay at or under the straight-tuck speed.
- **Speed after a mistake:** recovery from a slow speed (8–12 m/s) must still feel quick.
- **Feel goals:** a feel cycle before the user's ride. Score the change in `feel-goals.md`, with bots on the Slalom ladder, Berms and the Valley templates.
- **The user rides a trial link and confirms the feel.**
- Then re-record the baselines, with the user's OK.
