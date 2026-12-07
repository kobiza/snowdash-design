# Swish Run — Phase 1p: An Over-Long Hold Breaks the Edge

This prompt is self-contained. Build on phase 1o (scenario tests, Watch mode, `window.swish` API, config layers, edge cue).

## Why
We are testing a steering candidate on the Slalom ladder (map `54542a7d`, Base): `steerCarveCap` 1.05 + `steerRamp` 0.15. Measured on the published phase-1o build (simCode `b74da84c`, machine fingerprint `6d935606`) with `swish.scenario.run`:

- **Short and medium holds are good.** A held key now carves a clean arc: holds of 0.4 / 0.8 / 1.2 s from the 14, 17 and 20 m/s spawns stay on the edge (no skid, min carve ≥ 0.85, 9 of 9). A 0.1 s tap turns 5–6° with no skid (3 of 3). The user rode it and said "the turn starts the moment I press".
- **An over-long hold never breaks.** Holding one key for 3 s keeps carving round and round: from 20 m/s it turns ~200°, and from 14 m/s it carves a full circle, still at carve 1.0. The user held too long on purpose and said it "felt a bit weird that it didn't break into a skid". The design decision: **a hold that turns you past across-the-hill and uphill must break into a skid.**
- **A bigger cap is not the fix.** The cap ties the break to grip, not to how far you turned. Cap 1.2 does break the long hold (at 96–117° of turn), but it also makes normal slalom less forgiving: our skilled test riders pass 5 of 10 rides instead of 8 of 10, and 8 of 10 weak rides stop dead. We want to keep the cap near 1.05 and add a separate rule.

Measured on the same build, clean slalom rides (all gates passed) never point more than **63°** from the fall line. The only rides that go past 100° are rides that already lost the line, and they do it with no key held. Note: the Slalom ladder spawns face about **30° across the fall line** (`fallAngle` ≈ 30.5 at the start of v14-r28, v17-r28 and v20-r28).

## Goal
A skier who keeps holding a turn until the skis point across the hill and then uphill feels the edge let go: a skid, with the edge cue's hiss as a warning just before it. Any turn that stays within ~90° of the fall line is exactly as it is today.

## 1. The overturn rule
New **character** keys (steering group, next to `steerCarveCap`):

| Key | Label | Default | Range | Meaning |
|---|---|---|---|---|
| `overturnAngle` | Overturn angle | **0 (off)** | 0–180° | Angle from the fall line past which a held turn breaks the edge. 0 turns the rule off |
| `overturnFade` | Overturn fade | 15 | 1–60° | Over how many degrees past `overturnAngle` the edge lets go completely |

The rule, on each tick:
- It applies only when **all** of these hold: the skier is on the snow, a steer key is held, `overturnAngle` > 0, and the steering is taking the skis **further from the fall line** (the turn direction increases |`fallAngle`|).
- Then, when |`fallAngle`| > `overturnAngle`, compute `k = clamp((|fallAngle| − overturnAngle) / overturnFade, 0, 1)` and let the edge go by `k`:
  - the carve cap (`steerCarveCap`) lifts toward no cap: at `k` = 1, the rotation rate is the uncapped steer rate;
  - carve grip falls toward skid grip: at `k` = 1, the grip is the skid grip.
  
  Use the existing slip and skid model from there. Don't add a new skid type: the skid that follows must be the same `skidStart` / skid state the game already has.
- **Release ends it at once.** When the key is released, or the steering turns back toward the fall line, the rule stops on that tick: cap and grip return to their normal values. The skid then ends the way any skid ends today.
- In the air the rule does nothing.
- If the mechanism above can't meet the targets in §3, you may change how the edge lets go (for example, a faster grip drop). Keep the keys and the conditions, and say what you changed.

## 2. Warning, logging, panel
- **Edge cue:** under the same conditions, the hiss starts when |`fallAngle`| reaches `overturnAngle` − 20°, and grows like the existing graded hiss. At ~1 rad/s of turn, 20° is ~0.35 s of warning. Cosmetic only, with no effect on the simulation.
- **Run log:** a new event `overturn` {`angle`} on the tick the rule first acts (`k` > 0) in each hold. Add a sample field `overturn` (the value of `k`, 0–1).
- **Scenario metrics:** add `fallAngleAt` (|`fallAngle`| at a moment, same `at` options as `headingAt`) and `maxFallAngle` (the largest |`fallAngle`| in a window).
- **Tune panel and glossary:** both keys appear in the Character tab with their labels, ranges and the effective column, and they appear in config and character exports.
- **Small fix from 1o:** in Watch mode the large timer overlaps the map name at the top centre. Move one of them so both are readable.

## 3. Checks (add to `swish.checks()`, group "Overturn (1p)")
All scenarios ride Slalom ladder (`54542a7d`), Base, map default environment, Built-in defaults plus the overlay given. "Candidate" means `{"steerCarveCap": 1.05, "steerRamp": 0.15}`, and "candidate + overturn" adds `"overturnAngle": 100`.

1. **Off changes nothing.** With `overturnAngle` 0, every existing check passes with the same hashes. On fingerprint `6d935606` these must still hold: `swish.simulate({map:'slalom-ladder', segment:'v20-r20', inputs:[[1,0,0],[60,1,0],[180,0,0]], ticks:400})` → finalHash `95fb3765`; the same with overlay `{steerCarveCap:1.05, steerRamp:0.15}` → `016b9856`. The bot baseline compares 78/78 the same. simCode will change because the step function changes; say so in the report.
2. **The long hold breaks (6 rides).** Spawns v14-r28, v17-r28, v20-r28, candidate + overturn, inputs `[[1,0,0],[30,1,0],[390,0,0]]` (right) and `[[1,0,0],[30,-1,0],[390,0,0]]` (left), `until` 4 s. Each ride: a `skidStart` exists in 0.25–3.25 s, and |`fallAngle`| at the first `skidStart` is **between 100° and 120°**.
3. **The warning comes first.** In the same 6 rides, the hiss starts at least 0.3 s before the first `skidStart`.
4. **Nothing below the line moves.** These rides give the **same final hash** with candidate and with candidate + overturn (the rule never acts in them):
   - clean holds: the same spawns, right and left, `[[1,0,0],[30,±1,0],[30+N,0,0]]` with N = 48, 96 (all three speeds) and 144 (17 and 20 m/s), keeping only the rides whose |`fallAngle`| stays ≤ 95° (list which ones);
   - a 0.1 s tap: `[[1,0,0],[30,1,0],[42,0,0]]` on all three spawns;
   - three slalom rides (all gates, max 53° from the fall line), each ridden to the finish:
     - v17-r14: `[[1,0,0],[55,-1,0],[211,0,0],[319,1,0],[475,0,0],[631,-1,0],[751,0,0],[967,1,0],[1003,0,0],[1057,1,0],[1117,0,0]]`
     - v20-r20: `[[1,0,0],[19,-1,0],[175,0,0],[211,1,0],[367,0,0],[475,-1,0],[631,0,0],[685,1,0],[805,0,0],[1021,-1,0],[1033,0,0]]`
     - v20-r14: `[[1,0,0],[19,-1,0],[175,0,0],[283,1,0],[439,0,0],[511,-1,0],[547,0,0],[565,-1,0],[685,0,0],[793,1,0],[949,0,0]]`
5. **Release ends it.** On v20-r28 right, candidate + overturn: find the first tick where `overturn` > 0.5, release the key on that tick, and ride on 2 s. From the release tick on, `overturn` is 0 and cap and grip are back at their normal values.
6. **No key, no rule.** A ride that turns past 100° with no key held (the ski keeps turning after a release, or follows the terrain) never logs an `overturn` event. Use v20-r20 with `[[1,0,0],[51,-1,0],[143,0,0],[145,-1,0],[197,0,0],[252,1,0],[381,0,0],[460,-1,0],[562,0,0],[779,1,0],[944,0,0]]`, whose last key release is at 7.9 s and which passes 100° from the fall line after ~10 s, with no key held: same final hash with and without the rule.

## 4. Don't change
- Any built-in default, character, map or bot setting. `overturnAngle` stays 0 by default; we'll sweep it and ride it before choosing a default.
- The existing skid, carve, cue and pump models, except as §1 and §2 say.
- The build label: set it to `phase-1p`.

## 5. Report
- Check results 1–6, with each number. For check 2, a table per ride: |`fallAngle`| when the rule first acts, |`fallAngle`| and time at the first `skidStart`, the time from `overturnAngle` to the skid, speed at the skid, and speed 1 s later.
- Check 4: the list of clean holds kept (|`fallAngle`| ≤ 95°) and their hashes with and without the rule.
- What you changed in the mechanism, if anything (§1, last point).
- simCode before and after, and why it changed.
- Anything you couldn't run in the browser, marked as not confirmed.
