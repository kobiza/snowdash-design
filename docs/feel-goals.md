# Feel Goals: The Scorecard

Named experiences we want the game to deliver, each with a measurable test and a score. A score is the share of test cases that pass, for example **G1 29/30**. We don't aim at 100% on day one. A goal at 90% with a clear list of the failing 10% is a good result, because the failures tell us where to look.

How to use it:
- Every goal has the user's words (the intent), a test the agent runs alone (`swish.simulate`, run specs, the agent's own players), and pass rules.
- Pass rules marked **(provisional)** are the agent's proposal. The user confirms or changes them.
- Scores are recorded per build and config in §3. A change that lowers a score is a regression, even if the bots still pass.
- New goals come from the fun log, feel reports and design wishes. A goal is retired only by the user.

Related: [`feel-probes.md`](feel-probes.md) (profiles, metrics, tools), [`fun-log.md`](fun-log.md), [`design-principles.md`](design-principles.md), [`technique.md`](technique.md), [`agent-playbook.md`](agent-playbook.md) §3.8.

---

## 1. Turning

### G1 Hold = arc
- **Intent (user, fun log #6–#7, design wish 2026-12-03):** a held key pulls toward the press direction like a ski on its edge. The longer the hold, the more you turn. You don't pulse to stay in one turn.
- **Test:** from each Slalom ladder spawn (14 / 17 / 20 m/s), both directions, hold one key for T = 0.2 / 0.4 / 0.6 / 0.8 / 1.0 / 1.5 s, then release.
- **Pass (provisional):** every hold that turns less than 90° stays clean (no `skidStart`, min carve ≥ 0.85). Past 90° is not scored (open question: skid or clean, see G1b).
- **Also checked:** the turn grows with hold time (strictly monotonic).
- **Why (2026-12-04):** keyboard racers that give full lock at any speed make players drum the keys; most games fix that with speed-dependent steering and input smoothing, so a long press is one arc, and skill is timing and line, with quick taps for corrections. The risk on the other side is **"on rails"** (cap ≤ 1.0: nothing ever breaks, skill disappears). So every candidate is checked both ways: one press per turn rides clean (G1, G2), **and** a 0.1–0.2 s timing error still costs (G3), **and** an over-long hold breaks (G1b).
- **Status:** shipped. Cap 1.05 + ramp 0.15 + overturn 100/15 became the Built-in defaults in phase 1r (2026-12-06), and the closed test set (`tests/`) pins them down. Model: `physics-model.md` §1–2.

### G1b Over-long hold breaks into a skid (decided by the user, 2026-12-04)
- **Intent:** a hold that's too long turns you around and **breaks into a skid**. The user rode cap 1.05, held too long on purpose, and said it "felt a bit weird that it didn't break into a skid" (tuning log #49, fun log #13).
- **Test (provisional):** the same spawns as G1, holds of 1.5 / 2 / 2.5 s; and the user's ride-2 presses from #49 under each candidate.
- **Pass (provisional):** a skid starts before the turn passes ~120°, while G1 (clean under 90°) still passes.
- **Restated (2026-12-05, provisional, tuning log #60):** measure the break by the angle from the fall line, not by degrees turned: the spawns face ~30° across the fall line, so "degrees turned" depends on the direction. **Pass:** a `skidStart` while |`fallAngle`| is 100–120°, with the hiss ≥ 0.3 s before it. G1 then covers holds that stay within ~90–95° of the fall line. Phase 1p adds the rule (`overturnAngle`).
- **Restated (user, 2026-12-14, phase 2j):** **Pass: skid start at 95–120° from the fall line.** On 2j the break comes at 102.9 / 100.4 / 97.9° at 14 / 17 / 20 m/s: at speed the edge lets go a little before the traverse. The user rode it on a fast GS course and called it fair; cap 1.15 instead made the skid unreachable ("can't skid at all").
- **Before 1p:** with a carve cap the steer rate follows the grip limit, so the break comes late: cap 1.1 after ~200°, 1.15 after ~155°, 1.2 after ~120–135°. A cap alone can't tie the break to "too much turn"; that may need a build (#49).

### G2 One press per turn
- **Intent:** a fast slalom can be ridden with one held press per gate, timed right, with no tapping.
- **Test:** the agent's one-press planner (a search over the start and length of one press per gate, beam search, `simulate`) on the Slalom ladder C and E cells (8 cells).
- **Pass:** all gates passed, no skid.

### G3 Timing pays, but forgives (planned)
- **Intent:** starting or releasing 0.1–0.2 s off costs time and speed, but a C cell can still be finished (design principle 10).
- **Test:** the G2 plan with seeded timing errors (±0.05 / ±0.1 / ±0.2 s on each press start and length), 20 seeds.
- **Pass (provisional):** ±0.1 s still passes ≥ 80% of C cells; the exact plan is faster than the ±0.2 s plan by a clear margin (to set).

### G5 Quick taps are small corrections
- **Intent:** quick taps still exist, for corrections and tight sections. A tap gives a small, proportional change and never a skid.
- **Test:** the same spawns, taps of 0.05 / 0.1 s.
- **Pass:** no skid, heading change ≤ 12°, and a 0.1 s tap turns at least 1°.

### G6 Response starts at once
- **Intent:** principle 15, "Input responds on the same frame." The ramp may build the turn, but the first moment of a press must already be felt.
- **Test:** heading change 0.1 s after the press starts, on holds ≥ 0.2 s.
- **Pass (provisional):** ≥ 3°. Defaults give 7.8°; ramp 0.5 gives 1.6° (fails).
- **Restated (user, 2026-12-14, phase 2j):** the turn may ease in (the scrape turn: ramp 0.5, felt "great"), but a press must still be felt at once. **Pass: ≥ 1° in the first 0.1 s.** Phase 2j gives 1.18–1.95°; old defaults 4–5°. Side effect accepted: a 0.1 s tap now turns ~1.8° (was 5–6°).

## 2. Goals to add (from the fun log and principles)
| Goal | Intent | Source |
|---|---|---|
| Recoverable mistake | One overshoot costs speed, but the player can work it back; no 1.6 s skid to 5 m/s | fun log #2 |
| Speed is the reward | A clean line at 20 m/s keeps its speed (speed out ≥ speed in − 1.5) | fun log #1 |
| Skill shows | Time gap between the weak and the skilled profile ≥ a set share | principles 14, 16 |
| Skid is warned | Every skid is preceded by the hiss ≥ 0.3 s | phase 1k |
| Pump pays | On rollers, timed technique beats no input and holding | `technique.md` §4 |
| Landings are absorbed | Every planned landing with a crouch survives | `technique.md` §2.4, Map C |
| Walls follow Newton | A no-key ride on a wall stays within 1 m of the Newton reference (`physics-model.md` §8) | user 2026-12-07, tuning log #73–#84; checked today by `swish.checks()` "Wall steer" |
| The bank is a ladder | On Berms 0/15/30/45°, the turn gets easier as the wall steepens (L2 pass rises with the wall) | tuning log #68 (gain 0.25: 3/6/14/17 of 18) |
| Smooth banks | On the 7 line-on-hill Berms cells the load stays ≥ 0.7 g and changes ≤ 0.5 g in 0.2 s (0.1 s average) | phase 1x.1, tuning log #86 |
| Pressed into the snow | On a bank the load cue grows with `loadN`, and the edge cues stay quiet unless near the grip limit | user 2026-12-06, fun log #14, phase 1s |
| Gentle snow unharmed | A physics change for walls doesn't hurt the Turn lab, Slalom, Tempo, Arc or Rollers (test set, bots L3 within noise) | user 2026-12-07, tuning log #79 |
| Overturn is not too harsh | ❓ The break after an over-long hold: today 17.8 → 3.8 m/s within 1 s at 20 m/s. The user never ruled on it; `overturnFade` softens it | tuning log #61 |

## 3. Scores
| Date | Build / simCode | Config | G1 | G2 | G5 | G6 | Notes |
|---|---|---|---|---|---|---|---|
| 2026-12-04 | phase-1l / `61dfc9c4` (`6d935606`) | Built-in defaults (cap 0, ramp 0.1) | 6/18 | see #48 | 12/12 | 36/36 | Any hold ≥ 0.4 s skids or nearly skids at every speed (0.4 s at 20 m/s: carve 0.19, skid after 0.35 s) |
| 2026-12-04 | same | cap 1.2 + ramp 0.5 (the user's "fun" ride, fun log #7) | 29/30 | see #48 | 12/12 | **0/36** | Clean holds, but a press takes 0.1 s to start turning (1.6°), which fails principle 15 |
| 2026-12-04 | same | cap 1.2 + ramp 0.1 | 24/28 | — | 12/12 | 36/36 | Holds of ~1 s (70–85°) drop to carve 0.64–0.82 |
| 2026-12-04 | same | cap 1.1 + ramp 0.1 / 0.15 / 0.2 | 28/28 · 29/29 · 30/30 | see #48 | 12/12 | 36/36 | A 1.5 s hold at 20 m/s (~100°) dips to carve 0.75: the over-long hold starts to skid (G1b) |
| 2026-12-04 | same | cap 1.05 + ramp 0.1–0.2 | 30/30 | — | 12/12 | 36/36 | Over-long hold stays nearly clean (carve 0.95) |
| 2026-12-04 | same | cap 1.0 + ramp 0.1–0.2 | 31/31 | see #48 | 12/12 | 36/36 | Never skids, even at 1.5 s (~90°): fully "on rails" past the turn |

| 2026-12-05 | final 1m / `b74da84c` (`6d935606`) | Built-in defaults | 1/9 | — | 3/3 | — | Catalog 01 probes (`scenarios/`): a subset of G1 (right holds 0.4–1.2 s). G1b 0/6: skids at 38–63°, too early |
| 2026-12-05 | same | cap 1.05 + ramp 0.15 (candidate) | 9/9 | see `scenarios/` | 3/3 | — | **G1b 0/6**: no skid in a 3 s hold |
| 2026-12-05 | same | cap 1.2 + ramp 0.15 | 6/7 | — | 3/3 | — | **G1b 6/6** (skid at 96–117°), but the slalom levels get less forgiving (skilled 5/10, weak riders stop); see #57 |
| 2026-12-05 | phase-1p / `bb3632b3` (`6d935606`) | cap 1.05 + ramp 0.15 + `overturnAngle` 100 + `overturnFade` 15 | 9/9 (unchanged) | 60 level rides unchanged | 3/3 | — | **G1b 6/6**: skid at 109–111° from the fall line, hiss ≥ 0.3 s ahead; skid point ≈ angle + 0.65 × fade (#61) |
| 2026-12-14 | phase-2j / `ea458543` (`6d935606`) | Built-in defaults (ramp 0.5, cap 1.25, skidGrip 17) | test set: holds 22/22 clean (min carve ≥ 0.80) | one-press planner 5/5 on v20-r20, v17-r14, v20-r14; L2 bots 55/72 (old 63) | taps 18/18 (1.8°) | 22/22 at ≥ 1° (0/22 at the old 3°) | **G1b 6/6** (band 95–120° since 2026-12-14): skid at 102.9° / 100.4° / 97.9° at 14 / 17 / 20 m/s. Tuning log #102–#104 |

G1 counts only holds that turn less than 90°, so the case count differs by config. **G1b by cap (ramp 0.15, catalog 01, 2026-12-05):** 1.1 → 0/6 (skid at 138–183°), 1.15 → 0/6 (112–141°), 1.2 → 6/6 (96–117°), 1.25 → 3/6 (84–100°).

**G2 (one press per gate, 8 ladder C/E cells, `players/one-press.js`, beam 4), 2026-12-04, same build:**
| Config | Cells clean | Gates | Hold lengths found |
|---|---|---|---|
| Built-in defaults | **0/8** | 18/40 | 0.1–0.5 s; any longer press skids |
| cap 1.1 + ramp 0.15 | 5/8 | 36/40 | mostly 1.0–1.3 s (the grid's top), i.e. one hold through the whole turn |
| cap 1.0 + ramp 0.15 | **7/8** | 38/40 | mostly 1.0–1.3 s |
| cap 1.2 + ramp 0.5 (first planner version, not comparable) | 4/8 | 32/40 | — |

Note (2026-12-05): the planner's next-gate angle term read the wrong gate coordinate until this date (`players/README.md`), so the hold lengths it preferred may change; pass/fail rules were unaffected.

Failing cells (the "10%"): v14-r20 in both cap configs (3/5), v17-r14 and v14-r28 in cap 1.1 (4/5). Not yet known whether that is the physics or the planner: at 14 m/s a wider grid (pauses up to 2.2 s) fixed v14-r28 but not v14-r20.

**G3 (timing forgives): not measurable yet.** With one press per gate and no correction taps, a timing error of ±0.05 s finishes ≤ 1 of 8 rides, even with a line ≥ 1 m from the pole and with replanning after every press (`players/closed-ride.js`). At 20 m/s with a capped turn (~1 rad/s), 0.05 s ≈ 3° of heading ≈ 1 m at the next gate, half the margin of a 4.5 m gate. A human corrects between gates with small taps, so G3 needs a player that can correct, which needs the stepper.
