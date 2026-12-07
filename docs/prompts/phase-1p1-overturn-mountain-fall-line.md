# Swish Run — Phase 1p.1: Measure the Overturn Against the Mountain, Not the Local Slope

This prompt is self-contained. Build on phase 1p (the overturn rule: character keys `overturnAngle` and `overturnFade`, the `overturn` event and sample field, the hiss 20° ahead, scenario metrics `fallAngleAt` and `maxFallAngle`).

## Why
Phase 1p works on the open slope: all 132 checks pass, the long hold breaks at 109–111°, and 60 human-level slalom rides are unchanged. But the rule measures the angle against `fallAngle`, the fall line of the **local surface under the skier**. That's the wrong reference in two places. Measured on the published phase-1p build (simCode `bb3632b3`, fingerprint `6d935606`), with overlay `{"steerCarveCap": 1.05, "steerRamp": 0.15, "overturnAngle": 100, "overturnFade": 15}`:

1. **Side banks.** Off the gate line on the Slalom ladder the snow tilts back toward the course. On v20-r20, after a turn held too long, the skier rides at a constant heading of 47° (no key held), while `fallAngle` grows from 64° to 121° as the bank tilts under the skis. A skier crossing that bank with a key held would "overturn" while still pointing down the mountain.
2. **Berms.** The berm walls tilt the local fall line sideways. The scripted lines hold a key at up to **93°** from the local fall line on Berms f14-45 (87° on f18-45, 83° on f22-45), while their heading never passes 68°. Nothing fires today: no `overturn` event, and the replay reports `hissTime` 0 with and without the rule. But the margin is 7°, and a human who rides a berm higher or tighter would get a skid the game shouldn't give.

The design intent is "the skis point across the mountain and then up it". A berm wall or a side bank isn't "up the mountain".

## Goal
The overturn rule and its hiss measure the angle between the skis and the **mountain's fall line**: the general downhill direction of the slope, not the tilt of the snow right under the skier. Berm walls, side banks, rollers and kickers never count. On the open slope nothing changes.

## 1. The mountain's fall line
- Define it as the downhill direction of the slope smoothed over a wide area around the skier, about 40 m. Local features (berms, banks, rollers, kickers, lips) must not move it. On the test maps (Slalom ladder, Tempo ladder, Arc track, Rollers, Jumps & landings, Berms) this equals the map's downhill direction, the direction `heading` 0 already uses. On Test Mountain it follows the run.
- You may choose how to compute it (a precomputed field per map, a wide average of the surface normal, or the map's downhill axis on the test maps). Say which one you chose and why. It must be deterministic and frozen with the map, like the slopes.
- New sample field `mountainAngle`: the angle between the skis and the mountain's fall line, signed like `fallAngle`. Keep `fallAngle` as it is (local surface).

## 2. Use it for the overturn rule
- Everything in the 1p rule that used |`fallAngle`| now uses |`mountainAngle`|: the condition "steering takes the skis further from the fall line", the threshold `overturnAngle`, the fade `k`, and the hiss that starts 20° before `overturnAngle`.
- Nothing else in 1p changes: the keys and defaults (`overturnAngle` 0 = off, `overturnFade` 15), the carve-quality drop, the release ending the rule at once, no effect in the air, the `overturn` event and sample field.
- Scenario metrics: add `mountainAngleAt` and `maxMountainAngle` (same options as `fallAngleAt` and `maxFallAngle`), and keep the two old ones.

## 3. Small fix
In Watch mode the scenario caption bar at the top ("Watch: …") still overlaps the large timer. Lay out the map name, the caption and the timer so that none of them overlap, at the default window size and at 1280×720.

## 4. Checks (update the "Overturn (1p)" group; add 7–9)
All on Slalom ladder (`54542a7d`) unless named, Base, map default environment, Built-in defaults plus the overlay. "Candidate" means `{"steerCarveCap": 1.05, "steerRamp": 0.15}`, and "candidate + overturn" adds `"overturnAngle": 100, "overturnFade": 15`.

1. **Off changes nothing.** With `overturnAngle` 0, every existing check passes with the same hashes. On fingerprint `6d935606`: `swish.simulate({map:'slalom-ladder', segment:'v20-r20', inputs:[[1,0,0],[60,1,0],[180,0,0]], ticks:400})` → `95fb3765`; with overlay `{steerCarveCap:1.05, steerRamp:0.15}` → `016b9856`. Bot baseline 78/78 same.
2. **The long hold still breaks.** v14-r28, v17-r28, v20-r28, holds right and left (`[[1,0,0],[30,±1,0],[390,0,0]]`, `until` 4 s), candidate + overturn: a `skidStart` in 0.25–3.25 s, with |`mountainAngle`| at the first `skidStart` between 100° and 120°. On 1p these broke at 109.0–110.6° (local); report both angles per ride.
3. **The warning still comes first:** the hiss starts ≥ 0.3 s before the first `skidStart` in the same 6 rides (check through replay; 1p gave 0.308–0.417 s).
4. **Below the line nothing moves:** the 1p check 4 rides (the 13 clean holds, the 3 taps, the three slalom rides v17-r14, v20-r20, v20-r14) give the same final hash with candidate and with candidate + overturn.
5. **Release ends it** (as in 1p).
6. **No key, no rule** (as in 1p, the v20-r20 ride with inputs `[[1,0,0],[51,-1,0],[143,0,0],[145,-1,0],[197,0,0],[252,1,0],[381,0,0],[460,-1,0],[562,0,0],[779,1,0],[944,0,0]]`).
7. **Berms don't overturn.** On all 12 Berms segments (f14 / f18 / f22 × 0 / 15 / 30 / 45), with the scripted line under candidate + overturn: no `overturn` event, no overturn hiss, the same final hash as with candidate alone. Report per segment the largest |`fallAngle`| and |`mountainAngle`| while a key is held (expected: up to ~93° local, ≤ ~68° mountain).
8. **A steep berm line still doesn't overturn.** On Berms f14-45 and f18-45, ride the scripted line with every key press lengthened by 0.15 s and then by 0.3 s. Report the largest |`mountainAngle`| while a key is held, and whether `overturn` fired. It may fire only if |`mountainAngle`| actually passed 100°.
9. **A side bank doesn't overturn.** v20-r20, candidate + overturn, inputs `[[1,0,0],[19,-1,0],[175,0,0],[211,1,0],[527,0,0],[540,-1,0],[741,0,0]]` (two gates, the turn held too long, release, a 1.7 s press back down the hill). On 1p: one skid at 4.1 s and the ride recovers at 12–13 m/s. Report: the `overturn` and `skidStart` times, and the largest |`fallAngle`| and |`mountainAngle`| after the release at 4.39 s. After the release there must be no further `overturn` event.

## 5. Don't change
Built-in defaults, characters, maps, bots, the skid / carve / cue / pump models, the 1p mechanism (except the reference angle), and the scenario and Watch formats (except the new fields and metrics). Build label: `phase-1p.1`.

## 6. Report
- How you compute the mountain's fall line, and its value against `heading` on each test map (it should match the map's downhill direction).
- Checks 1–9 with every number asked for, including the per-segment table of check 7.
- simCode before and after.
- Anything you couldn't run in the browser, marked as not confirmed.
