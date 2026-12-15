# Race maps: what we learned from Map 1 (slalom) and Map 2 (GS)

Summary of the tests from 2026-12-14 (builds phase-2k to phase-2m). The details of each course and ride, with links and hashes, are in [`generated-maps.md`](generated-maps.md) (sections "Map 1 prototype" and Map 2 / "GS limit ladder"). This page holds the conclusions only.

Terms: `t` = seconds between gates, `m` = R_line / R_lim (how tight the line is against the clean-carve limit at the design speed `v`; m < 1 cannot be carved clean at `v`), `ja` = offset jitter, a = sideways offset of a gate.

## 1. Where things stand

| Race | Hardest level | Level below | Status |
|---|---|---|---|
| Slalom (poles, short ski) | **Map 1 v3** `81a58c3c`: 47/55 first ride, "hard but possible" | **Map 1 v3-easy** `f9583edd`: 54/54 first ride, "good level below v3" | Ridden on the ramp 0.15 overlay, before 2m; not re-checked on 2m's short ski |
| GS (gates, long ski) | **Map 2 v5** `ddfefc22`: 44/49, "with practice I can finish it well" | **Map 2 v5-mid** `e5a68f28` (m 0.8): 45/49 on the first ride, no skid, "fair, 100% with focus"; v4 `218a7984` "fairly easy" | v1–v3 are all "easy" |

## 2. Slalom (Map 1)

1. **Tempo is the difficulty, not the carve limit.** On map 1 v1 every miss was on intervals ≤ 0.85 s, whatever `m` was.
2. **The "0.9 s limit" was a first-ride limit.** By the third ride, short taps (presses about 0.35 s, skis within ±15° of the fall line at the pole) made 0.6 s figures rideable: 34 → 45 of 55. Slalom is learnable, and the learning is technique (short presses, tight clearance).
3. **Offset jitter and a winding course make it read like real slalom.** The user prefers `ja` 0.25–0.5 over 0, and wants the course to wind (bend 15, bendLen 10). v3 with both was better on the first ride than v1 on the third.
4. **On v3 the misses are a line cut too close** (pole hits on the wrong side), not late turns.
5. **The quick turn (ramp 0.15) suits slalom; the slow 2j build-up suits GS.** Phase 2m made this a ski per race type.
6. **The middle camera (height 9, dist 7.5) felt the most right**; it went to World look for the shot check.
7. **Generator quirks:** every change of `v` adds about 70 m without gates; a plain stage-to-stage junction leaves a gap of about t_prev + t_next (about 2.7 s on v3-easy's slow stages); the `D` figure always leaves a pair at m ≈ 0.5 at its exit.

## 3. GS (Map 2)

1. **Turns at m ≥ 1.05 are easy no matter what else changes.** v1–v3 tried more speed, narrower gates (3.5 m) and delay figures, and all felt easy. The long ski never had to do anything but carve.
2. **m ≈ 0.9 is solved by losing speed, not by skill (v4).** The rider dropped from 24 to 19 m/s, which shrinks the limit radius by about (19/24)², and then carved it clean. The cost is time, which the game didn't show (8.6 s behind the carver).
3. **m 0.7 (v5) is real GS skill.** The rider starts each arc at the previous gate (0.4–0.9 s early). That is the early GS line, and it beat the scripted carver.
4. **The limit belongs to a pair of turns, not to one turn.** Every miss on v4 and v5 is the gate right after a tight turn: a tight turn, then a big sideways move. The stage `m` is not the per-turn `m`; `ja` and bend spread single turns widely, so check per-turn and per-pair `m` with describe.
5. **The GS limit ladder** (`1dcc20d3`, 5 user runs, best 40/42):

   | Tight stage | User, gates per run (of 6) | Reading |
   |---|---|---|
   | t 1.6, m 0.7 | 4, 6, 5, 4, 6 | GS, rideable at about 19 m/s |
   | t 1.6, m 0.6 | 3, 4, 6, 6, 6 | Rideable, but the early runs had to scrub to 16–17 m/s |
   | t 1.4, m 0.6 | 4, 5, 2, 4, 4 | **Never clean.** A trap: it looks carvable at GS speed but needs near-perfect timing |
   | t 1.4, m 0.5 | 6, 3, 5, 5, 6 | Passed by braking (min speed 8.7–17.8), so it is not GS |

6. **Entry speed does not explain the order.** The rider entered the m 0.5 stage as fast as the m 0.6 one, and still did better there. The difference is the rider's choice: the wider-looking stage makes the rider brake, and the narrower-looking one invites carving at speed.
7. **Most misses come right after the breather:** the 2nd gate of each tight stage, when an m 1.3 breather jumps straight into a tight pair.

## 4. Proposed design rules

### GS
- **Normal levels:** every tight pair at m ≥ 0.7 when t ≥ 1.6 (m ≥ 0.75 is safer).
- **Expert ceiling:** m 0.6 at t 1.4, single pairs only. It reads easier than it is.
- **Never:** m ≤ 0.5, because it is passed only by braking.
- **Ramp in:** before a tight stage, add one gate at an in-between m instead of jumping from m 1.3.
- Below m 1 the rider pays in speed and time, so the level needs a visible time target (time vs par or a ghost) for the challenge to show.

### Slalom
- **Hardest level:** intervals down to 0.6 s in figures, `ja` 0.25, bend 15. **The level below it:** every interval ≥ 0.9 s.
- Mix tempo, figures and offsets so no pattern can be learned.

### Both
- Keep one `v` per section (no gate-free speed zones).
- Watch the junction gaps (about t_prev + t_next).
- Check per-pair m, not only stage m.

## 5. What the bots can and can't do

- **Scripted carver:** a good check of passability at full speed. It never scrubs, so it fails stages that need braking.
- **L3 (reactive):** no yardstick for tempo since 2j.
- **Lookahead + backtracking player** (`look-ride.js`, in the session scratchpad, to move to `docs/players/`): one long press per gate, judged by the next gate. Calibrated on v5 gates 1–18 at 17/18, equal to the user. **A pass proves a stage possible; a fail is only a hint.** After one lost gate it doesn't recover the way a human does.
- **Can't control entry speed:**
  - The target-speed variant can't scrub below about 21.8 m/s in a breather.
  - `simulate`'s `entrySpeed` works only on test-map segments.
  - A breather at a lower stage `v` makes the generator add a 263 m run-up.
- **So limits are set by the user's ladder rides; the bots pre-check what is possible.**

## 6. Open items

- ~~Re-check Map 1 v3 and v3-easy on 2m's short ski~~: done 2026-12-14, the same scripted ride as before 2m (see `queue.md`, phase 2m). Their ride links can drop the `steerRamp` 0.15 fragment.
- 2m checks (2026-12-14): 239/248. Open fails: Banks · Easy and Kick and rolls don't parse; the UI glossary misses "Turn build-up, short ski"; the Slalom-ladder bot baseline is stale since 2j.
- ~~Ride Map 2 v5-mid~~: done, 45/49, the level below v5 is confirmed.
- **Steep stages speed up:** where `slope=auto` hits the 15° cap, the rider gains speed above the design `v` (v5-mid's s6 ran at 25–25.6 m/s), so the same m rides harder there. Keep tight stages under the cap, or lower their `v`.
- Show the time cost below m 1 (time vs par, or a ghost).
- Fix the generator's junction gaps (or accept them as rest).
- Move `look-ride.js` to `docs/players/` and add these lessons to `map-building.md` (the natural-terrain session owns that file).
