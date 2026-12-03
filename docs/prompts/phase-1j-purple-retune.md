# Swish Run — Phase 1j: Purple Retune (and a panel fix)

## Why
Purple as shipped in phase 1f is unrideable for a human. On Slalom ladder v17-r20 one slightly long press set off a 1.6 s skid and dropped the speed from 15.9 to 5.6 m/s, and the run took 21.7 s. The bot showed the same result in 1g.1. At 17 m/s its skis rotate at 164°/s while the path can follow only ~55°/s, so the edge breaks within ~0.2 s of any press.

I tested custom characters made in the panel, one change at a time. The winner is **purple-d**:

| Version | v17-r20 time | Speed out | Skids |
|---|---|---|---|
| Purple (1f) | 21.7 s | 9.6 m/s | 3 (one of 1.6 s) |
| + `skidGrip` ×1 | 17.0 s | 9.8 | 4 |
| + `slipHi` ×1 | 17.4 s | 9.9 | 2 |
| + `steerCarveCap` =1.5 (purple-d) | **10.9 s** | **15.2** | 1 (0.22 s) |

On v20-r20 (S grade for Purple), purple-d passes 5/5, with 2 skids that the edge cue warns of about 1 s ahead. It's hard but fair, and that's the identity we want: quick, and the edge fades at speed. This prompt is self-contained.

## 1. Replace the built-in Purple
Set the built-in `purple` character to exactly these modifiers. Remove every other modifier, including `skidGrip` ×0.5 and `slipHi` ×0.65:

| Key | Modifier |
|---|---|
| `steerRate` | ×1.3 |
| `steerRamp` | ×0.5 |
| `airDrag` | ×0.85 |
| `slipLo` | ×1.5 |
| `carveGripHiMult` | set 0.7 |
| `steerCarry` | set 0.12 |
| `steerCarveCap` | set 1.5 |

- Keep the id `purple`, the name and the colour. New one-line description: "Quick and sharp: fast steering at low speed, the edge fades at high speed."
- If I have a saved custom copy (purple-b/c/d), leave it untouched.
- Re-seed Purple's identity expectations from the new grids (Slalom ladder and Rollers, levels 1 and 3), and show me what changed. Keep "every character passes its C cells at level 3" as required.

## 2. Panel fix: a multiplier on a key whose neutral value is 0
I typed ×1.5 on `steerCarveCap`. The effective value stayed 0 (0 × 1.5), and nothing told me. For every key whose neutral value is 0 (`steerCarveCap`, `steerCarry`, `steerSideBias`, `carveGripSideBias`, `edgeSwitchTime`, `surfaceDrag`, and any other):
- In the panel, typing `×` (or a plain number in the modifier field) on such a key becomes a **set** (`=`), with a short note ("this key is off at 0, so it was set to 1.5").
- In Paste config / import, a `mult` on such a key is converted to `set` with a warning in the diff.

## 3. Checks
- **Data:** the built-in Purple's effective values equal purple-d's from my run log (`steerRate` 2.86, `steerRamp` 0.05, `slipLo` 12, `slipHi` 30, `skidGrip` 20, `steerCarveCap` 1.5, `steerCarry` 0.12, `carveGripHiMult` 0.7, `airDrag` 0.00357).
- **Replay:** my purple-d run log on v17-r20 (final hash `e274056e`) replays to the same hash with the new built-in Purple selected, since the effective config is identical.
- **No regression:** Base, Green, Orange, Yellow and Teal hashes unchanged. All existing checks pass.
- **Panel:** `×1.5` on `steerCarveCap` gives effective 1.5 with the note. A pasted `{"steerCarveCap": {"mult": 1.5}}` in a character converts to set with a warning.
- **Report:** the test runner matrix for Purple (Slalom ladder, Rollers, Test Mountain × packed × levels 1 and 3), before and after.

## Out of scope
Other characters, base defaults (a base `steerCarveCap` is being tested separately), new keys.

## Done when
I pick Purple, ski v17-r20 and v20-r20, and it rides like my purple-d. The runner shows Purple passing its C cells at level 3, or tells me exactly which ones it still fails and why.
