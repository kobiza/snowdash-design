# Phase 1m addendum: Grade Landings by Impact

Sent during phase 1m, in reply to the platform AI's three options (tuning log #46). Decision: **option 2, grade by impact**, plus the slow-side fix and the lip-speed readout.

---

Thanks for the analysis. You're right on both counts: the near-tangent touchdown moves ~5 m per 1%, and the lip speed is the named speed (my 19.47 came from the takeoff event, 0.12 s into the climb). Decision: **option 2, grade by impact**, plus the slow-side fix and the lip-speed readout from option 3.

**Why impact:**
- Impact is what costs speed. It equals the speed into the snow, v · sin(mismatch).
- Real jump design uses the equivalent fall height (impact² / 2g), not the angle.
- The same angle is gentle at 12 m/s and hard at 24 m/s. Impact captures that.

## 1. Grades
| Grade | Rule (Rules keys, defaults to start) |
|---|---|
| **perfect** | impact ≤ 3.0 m/s (`landPerfectImpact`) |
| **good** | impact ≤ 5.5 m/s (`landGoodImpact`) |
| **hard** | above that, no crash |
| **crash** | as today (8.5 standing, 12.3 absorbed) |

- Retire the angle thresholds (`landPerfectAngle`, `landGoodAngle`), or keep them report-only. Old run logs replay unchanged: grading doesn't touch the sim.
- Keep `mismatch` in every landed event, next to `impact`, `kept`, `absorbed` and `lipSpeed`.

**Targets per cell, with a pop at the lip and an absorbed landing:**
- **Big jumps:** perfect for about ±2–3% of lip speed around the design speed, good for about −5…+8%.
- **Hops:** about the same in %. If a hop's perfect band comes out much wider than ±5%, tell me, and propose per-family thresholds instead of one pair.

## 2. Slow-side fix (geometry)
- Move each big jump's knuckle back, or soften it, so that −1…−3% lands on the landing slope or the end of the knuckle curve and grades good, not hard on the deck. Keep the 33° landing (b16-22 may stay at ~35°).
- Do the same for the hops, so a slightly slow hop lands on the catch hill's backside, not its up face.
- Keep the other rules:
  - design speed with a pop grades perfect;
  - −15% absorbed survives (it may land on the deck);
  - +15% absorbed survives on the slope;
  - every run-out stays clean.

## 3. Lip-speed readout
- After every jump, the result card and the landing cue show the lip speed against the cell's design speed, for example "lip 19.6 / 20.0 m/s · good · impact 3.4".
- In the HUD, show the lip speed for about 1 s after takeoff.
- Cosmetic only, with an on/off in **Tune › Display**, and listed in the glossary with an `api` key.

## Report
- Per cell, the 1% sweep from −15% to +15% (lip speed, scripted ride, pop at the lip, absorbed): impact, mismatch and grade. Include the perfect and good bands in % for each cell, before and after the slow-side fix.
- Every geometry value that changed (knuckle position, curve length, sweet spot).
- Confirmation that the map hash change is the only hash change, and that the 75 Node checks still pass.

Then continue with the rest of 1m: the Berms map, the bots (L2/L3) on both maps, the landing cue, the run summary, and the new checks.
