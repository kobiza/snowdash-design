# Handoff: Riding feel (physics, tuning cycles, tests, bots)

Status: 2026-12-08. The riding physics is in a good, closed state: phase 1y shipped `surfaceSteer` 1 and `gripLoadGain` 0.25 as defaults, the user rode it and said "everything feels fine" (fun log #19), and the closed test set has a fresh baseline (run 12). Steering (hold = arc, overturn) has been default since 1r. Two loose ends are still open (confirmed 2026-12-08: the old account did not close them): the 6 1r leftover checks and the bot recalibration. They are now this topic's work.

## Paste this to start

```
Topic: Swish Run riding feel. The physics model (steering, carve cap, overturn,
surface steer on walls, grip by load, crouch/pop/pump, landings), the Newton
reference, the closed regression test set, bots, feel goals and feel probes, and
the improvement cycle (measure, prompt, verify, ride).
Read AGENTS.md, then docs/handoff/3-riding-feel.md, then docs/physics-model.md,
docs/agent-playbook.md, docs/automated-testing.md, docs/tests/README.md,
docs/feel-goals.md, docs/technique.md and docs/map-recipes.md.
First: read the latest rows of docs/queue.md, docs/tests/runs.md and
docs/tests/builds.md and tell me in short where things stand (is the 1r leftover /
bot recalibration closed? which build is live?). Then propose the next step from
the handoff's "Next steps" and wait for my OK before running any test.
```

## Read first

1. `AGENTS.md`: repo rules (Hebrew in chat, English in docs, ask before every test run, where prompts go).
2. `docs/physics-model.md`: **the model in one place** (what each part does, real-ski comparison, the Newton reference, key numbers, open physics questions). Start here.
3. `docs/agent-playbook.md`: what the agent does alone with `window.swish`; §2 API table and **API gotchas**; §3.8 the autonomous feel cycle; §4 rules (incl. the user's working preferences, rules 10–14).
4. `docs/automated-testing.md`: URL, fingerprints, procedure; §8 Chrome troubleshooting; **§8.1 moving data in/out of the page** (gzip+base64, local save server); §8.2 simCode and reference hashes.
5. `docs/tests/README.md`, `runs.md`, `builds.md`, `working.json`: the closed regression test set (74 rides + compares), triage, promote procedure (§6). Owned by the test-set process: read, don't edit casually.
6. `docs/feel-goals.md`: the scorecard (G1 hold = arc, G1b overhold breaks, G2 one press per turn, G3 timing forgives, G5 taps, G6 response) and the goals still to add.
7. `docs/technique.md`: what a skilled player does with crouch/extend/air, and (new) §2.6 berms and walls. The bots follow it.
8. `docs/map-recipes.md` + `docs/map-building.md`: maps with meaning (recipes as relative rules), the next work (Pump skill map), map-building lessons 1–37 incl. walls (15–32) and jumps (33–37), the catalog.
9. `docs/tuning-workflow.md`: §6.3 prompt rules (one job, standard "How to verify"), §6.4 replying to GAMEIX, §9 tuning log #1–#87 (the full history with numbers).
10. `docs/feel-probes.md`, `docs/players/README.md`, `docs/scenarios/`: player profiles, agent players, the turning catalog.
11. `docs/fun-log.md`, `docs/feel-language.md`, `docs/design-principles.md` (esp. 10, 14, 15, **15a**): what felt fun, the feel vocabulary, the rules.

## Where we are

- **Live build:** phase-1y (simCode `f5018d65` on `6d935606`), Built-in defaults configHash `8bd4bd17`. Published URL and `?dev` in `automated-testing.md` §2.
- **Shipped physics** (details `physics-model.md`): carve cap 1.05, ramp 0.15, overturn 100/15 (1r, 2026-12-06); grip by load 0.25 and load cue (1s); surface steer σ 1 (1u + bug 2; promoted 1y, 2026-12-08). Wall maps: Wall lab `ch20` / `sb26` / `cn20`, Berms rebuilt (`81df0e06`, 7 smooth line-on-hill cells, 11 limit markers).
- **Verified by Claude:** every phase through 1y (tuning log #61–#87). 1y: 20/20 acceptance hashes, `swish.checks()` 157/163 with only the 6 known 1r leftovers, test set run 12 = 146 pass / 0 fail, baseline written with the user's OK (74 snapshots).
- **1r leftovers** (seen in every `swish.checks()` since 1r, **all 6 still fail on phase-1y**, confirmed 2026-12-08): (a) the built-in bot baseline check shows 78/78 changed: the AI re-recorded only its sandbox baseline (`eb8640f0`), not the `6d935606` reference; (b) the replay and (c) watchLink **tamper** checks return the same hash for a changed input; (d–f) 3 "nothing else moved" checks fail only because of those. (An earlier note that only the tamper checks mattered was wrong.) Not closed in the old account. 2026-12-08: Claude re-recorded the `6d935606` bot baseline (repo file, phase-1y) and wrote `prompts-bugs/bug-6-stale-references-and-tamper-checks.md` (built-in record verbatim, new v20-r20 references, real tamper edits); replay itself detects edits correctly, the checks' own edit is a no-op. Bug 6 published and verified 2026-12-08 (tuning log #88): the 6 pass, T1 144/144. Re-run in Chrome: 161/0/2 skipped of 163. **1r leftovers closed.** Expected `swish.checks()` from now on: 161 pass, 2 skipped (Wall steer, no `6d935606` reference). Run checks in Chrome: a hidden built-in pane fails "Display (1n.1) 6" (no tick after the landscape gate).
- **Bots:** still plan with pre-1r steering in places (kept to hold Berms hashes); L3 on Arc a17-r25 dropped 15 → 11 of 36 at σ 1. Recalibration (incl. Orange, worst in 1r) is the user's loose end.
- **Pro rides** (`pro-rides.md`, generated by `pro-rides.py`) are on 1q (`065bf2bf`): stale; re-run the stored inputs on the live build before using them.
- **Next feel topic agreed (2026-12-06), not started:** the Pump skill map end to end (`map-recipes.md` §3, §7, §10), then Absorb, Pop, Land, Berm, Carve.

## Decisions (user-confirmed)

- 2026-12-02: Purple = purple-d (skidGrip ×1, slipHi ×1, Carve cap =1.5) → phase 1j. Mistakes must be recoverable; every character needs a felt upside.
- 2026-12-04: Steering: "longer presses, not pulses; timing still matters, sometimes quick presses, but not short pulses within one turn" → G1/G2/G5/G6.
- 2026-12-04: An over-long hold **must break into a skid** (G1b), after riding cap 1.05 ("felt a bit weird it didn't break").
- 2026-12-04: The autonomous feel cycle: Claude writes exact inputs, tests by player tier, reports with replay links; the user mostly watches ("mostly fully automatic; sometimes I'll say let me feel it too").
- 2026-12-04/05: Landing grade by impact (perfect ≤ 3.0, good ≤ 5.5 m/s); camera zooms out with speed, not jumps; no long flats; one surface (packed) for now; what a jump rewards is decided when building levels.
- 2026-12-05: Fix G1b with its own mechanism (overturn rule), measured on the mountain fall line (1p, 1p.1).
- 2026-12-05/06: A closed regression test set: exact inputs/outputs, rules + snapshots, triage statuses, two configs only (baseline + one working overlay), run only on request, never inside `swish.checks()`. Ask before every test run, even after a publish.
- 2026-12-06: Promote steering (1r). Orange/Purple keep their scaled ramp.
- 2026-12-06: Maps must have meaning: a known recipe as relative rules, not trial-and-error. Recipe player in Claude's code first. Tuck "hold all" issue not critical (real maps have turns). Delete Test Mountain (done in 1t).
- 2026-12-06: Prompt rules: standard "How to verify" section; one job per prompt; data tables are Claude's; terrain in two steps; firm vs flexible numbers; no live rides in the AI preview.
- 2026-12-06: `gripLoadGain` 0.25 ("didn't feel a big difference, accept if it improves something").
- 2026-12-06: Surface steer on **all terrain, behind a knob** (not only "no key").
- 2026-12-07: Realism first, then fun by riding, then balance. Steep Berms are **edge tests**; physics must be sensible on every surface and must not spoil gentle courses (principle 15a). Rebuild all Berms banks and take a new baseline; add a canyon.
- 2026-12-07: Bank around the riding line (1x.1); 7 line-on-hill cells smooth, the rest limit markers.
- 2026-12-07: Camera losing the skier on walls → World look W1 (not this topic).
- 2026-12-08: Promote σ 1 + gain 0.25 (1y); "everything feels fine". Test-set baseline re-recorded (run 12, "Yes, write baseline").
- **2026-12-13/14, scrape turn and speed feel:** GS video comparison (tuning log #100) → trial D `{steerRamp 0.5, steerCarveCap 1.25, skidGrip 17}` ("feels great", fun log #18) → phase 2j sent to the AI (#101–#103; open: G6 / weaker taps, and the anti-exploit finding: Teal's taps beat alternating slalom). Speed feel without physics (World look W2f): World look owns all presentation (camera states, FOV, speed lines/blur, shake, the km/h HUD and the wind sound; final per `world-look/README.md` W2f); this topic owns the sim triggers (speed, tuck = crouch held, air, landing impact; display only, no hash change) and the honesty rule (HUD = true speed × 3.6, never inflated), plus the sim-side check of rides at 25–30 m/s; map-building owns edge objects. Try today's keys first.

- **2026-12-14, a ski per race type (user decision, from the map-1 slalom session):** pole courses (slalom) ride a quick-build-up slalom ski (`steerRamp` 0.15), gate courses keep the 2j GS ski (0.5); the course picks the ski, never the player, and Locker skis stay cosmetic. Build prompt: `prompts/phase-2m-ski-per-race-type.md` (user framing: every rider owns ski types, long and short, and a race-type → ski-type map picks one per course; key `shortSkiSteerRamp`, used only on all-pole courses; mixed courses and hand-built maps stay GS so tests and bot baselines don't move). Since 2j, L3 is no tempo yardstick on pole courses (map 1: 51/55 → 20/55). Not decided: a steadier GS ski at speed (`carveGripHiMult` > 1), a tighter slalom carve.

## Open questions (not decided)

1. **Overturn harshness:** 17.8 → 3.8 m/s within 1 s at 20 m/s. The user never ruled; knob `overturnFade`.
2. **Friction by load** (μ·N instead of μ·g·n_y): moves every hash, ~0.5 m/s² on steep walls. Design question, not urgent. (Not in `queue.md` "Later" yet.)
3. Untested physics cases: crouch mid-turn (steering ×0.45 kills the turn), 25–30 m/s control, compressions, moguls, angled landings, air pitch control (`physics-model.md` §10).
4. Skid grip below carve grip (a real "edge lets go") was never tried with the cap.
5. Pump feel after 1l never re-ridden; `{"terrainPumpImpulse": 2.5}` proposed, never ridden.
6. G3 "timing pays but forgives": needs a correcting player (stepper, Feel A in `feel-probes.md`).
7. G2 failing cells (v14-r20; v17-r14/v14-r28 at cap 1.1): physics or planner?
8. Feel-goal thresholds are still provisional; the new goals in `feel-goals.md` §2 have no thresholds confirmed by the user.
9. Arc a17-r25 harder for L3 at σ 1: watch, no decision.
10. Tuck on one button with absorb/pump (hold-all wins on turnless maps): deferred, "not critical".
11. Purple: what positive moment does it have? (moot for now.)

## How we work on this topic

**Roles.** The user rides, watches, decides, publishes builds, and pastes prompts to GAMEIX (the platform AI). Claude computes inputs, runs everything in the published build (`?dev`, `window.swish`) in the user's Chrome (Claude in Chrome), writes prompts, verifies every claim. The user's time is for riding, feel, fun and decisions.

**The cycle** (it repeated ~15 times, see History):
1. A feel report or wish from the user ("it doesn't feel centrifugal", "glued to the side", "dives / thrown out"). If there's no run log, ask for one (`L` right after the moment). Read `context` first: map + hash, character, `tuning.source`, `differsFromDefaults`. The user's rides often carry a pasted override; preview and published keep **separate** "My current tuning".
2. Measure the "before" yourself: `simulate` on the user's presses, `scriptedRun`, bots, Turn lab probes, Newton reference. Explain the physics plainly with numbers (centripetal vs. felt force, balanced bank, swing period). Separate proven from suspected.
3. Propose the rule in plain words and agree it with the user before any prompt (e.g. "turn rate = ski part + surface part").
4. Prompt GAMEIX: **new mechanic behind a knob, default off**, so all hashes hold; every new value visible in the run log; one job per prompt; standard "How to verify" (since 2026-12-14: the AI builds and runs `npm run check` only; the acceptance list is Claude's, checked after publish, `tuning-workflow.md` §6.3).
5. While it builds: answer its questions (Hebrew recommendation per question + an English paste-ready block with decisions only); append them to the prompt file under "Decisions during the build".
6. After the user publishes (and says yes to the runs you proposed): `swish.info()` (label may lag; trust simCode), `swish.checks()` in the background, acceptance hashes, test set run, Newton, bots. Log in the tuning log and `queue.md`.
7. Sweep the knob (bots L2/L3 as a "ladder" and "don't hurt weak riders" check; Turn lab, Slalom, Tempo, Arc, Rollers as the "gentle snow unharmed" guard). Bring 1–2 candidates.
8. The user rides the candidate (paste JSON for Tune › Data › Paste, naming map, segment, character, environment; or a Watch/trial link). Log fun/boring in `fun-log.md`.
9. Promote by a **defaults-only** prompt quoting frozen hashes; after publish, the baseline must reproduce the working hashes exactly; re-time frozen inputs that were timed for the old physics; write the new baseline only with the user's OK.

**Tests.** Tiers: T0 smoke / `swish.checks()`, T1 bot regression, T2 sweeps (`automated-testing.md`); the closed set separately (`tests/`). Ask before every run. Never write snapshots or baselines without OK; show what changed first. Triage every surprise with the user: accepted as baseline / bug / wrong expectation, and log it in `tests/runs.md`. Frozen presses become invalid after a physics change: re-record or re-time, and triage.

**Newton first on walls.** Before blaming the game or the map, compare a no-key ride with the Newton reference; and check the reference itself (it once produced a fake "speed loss" from micro-hops). If both fly off, it's the shape; if only the game is odd, it's the sim. Trust the in-game "Wall steer" reference first.

**Feel probes and players.** Profiles weak / average / skilled / perfect, several seeds; agent players in `docs/players/` (one-press planner, level-ride with release by eye, closed-ride, recipe-ride, newton-line). Store generated presses in files (computing live players took ~20 min; rerunning stored ones takes seconds) and keep the generator code. Send the user **real rides with a "before" ghost**, never lab probes; check each Watch link before sending.

**Chrome mechanics** (`automated-testing.md` §8–8.1): results with `?&=#` are blocked and get truncated (~1–3k chars); CDP times out at ~45 s (run in background, poll < 39 s); one loop at a time (reload to kill old ones); gzip+base64 in, local save server `127.0.0.1:8765` out (a background Python server on the scratchpad; restart it each session); reload after a hash-only navigation.

**The user's preferences and feedback:**
- Orderly, closed process: defined tests, defined "done", one stage at a time with approval ("I feel we're a bit in a loop; I want an orderly step-by-step process", 2026-12-06). Tests run on request, not on every change.
- Plain words, no jargon (baseline / working / overlay / blind confused the user); test cards use "Without / With improvements" and "Answer first" (verdict hidden until the user answers). Tests and docs in English, chat in Hebrew (the user once asked "write it to me in Hebrew").
- One MD page in the repo for watching test results (`tests/watch.md`), not a new artifact per run. Fewer, simpler models (two configs, not profiles).
- Maps with meaning and known recipes; "I prefer not to work by guesses". Recipes as relative rules ("crouch 0.3 s before the end of the climb"), not seconds.
- Realism and fun together; the user's physics intuition is strong and was right each time: take their proposals seriously and check them with numbers.
- Explain panel steps exactly: which field, `=1.5` not `×1.5` (× on a 0 key does nothing; the user hit this with purple-d), check the effective column; always say which character/map/segment; say whether a new paste replaces the previous one.
- Hates course bounds or a finish that cut into a curve; wants wide courses, a far finish, finish not necessarily parallel to the start (fun log #16).
- Likes: speed and "a bit harder" slalom (v20 row), fast-entry berms ("cool"), Wall lab ("fun"), canyon at σ 1 ("feels good, as I expect"), new defaults ("everything feels fine"). Disliked: dead time between flags (14/17 m/s rows), jumping every roller (boring), a 1.6 s skid to 5 m/s (Purple).
- Mobile matters (the user rejected a keyboard-only start; GO screen in 1q).
- Feel words the user uses (Hebrew → meaning): נמעך לשלג "pressed into the snow"; דבוק לצד "glued to the side"; צולל "dives" (pulled down into the inside); עף החוצה "thrown out"; ברקס "braking" (an over-long hold stopping dead); מכה "a jolt" at turn entry; "doesn't feel centrifugal". Vocabulary: `feel-language.md`.

## Next steps

1. **Status check** (no runs needed): read `queue.md` 1r/1y rows, `tests/runs.md`, `tests/builds.md`; ask the user whether the 1r leftovers and bot recalibration are closed. Done: one short status message in Hebrew.
2. **Propose a T0 + test-set run** on the live build (ask first). Done: checks count vs the 6 known leftovers (or 0 if closed), test set = run 12 hashes.
3. **Pump skill map end to end** (`map-recipes.md` §3, §7, §10): recipe player v3 reads `pumpWindow`; validity rule (recipe beats no input and hold-all by ≥ 0.3 s, window ≥ 0.15 s, no crash) on Rollers; then a Pump map card, then a build prompt (terrain in two steps). Done: the user rides the Pump map and confirms the recipe feels right.
4. Then Absorb, Pop, Land (review the Jumps map cells first, `map-building.md` catalog), Berm (add the berm-exit crouch rule, lesson 11), Carve.
5. **Re-run pro rides** on the live build (`pro-rides.py`), and replace the 6 removed Test Mountain checks on Rollers/Jumps/Slalom in a later prompt.
6. **Open physics tests** (`physics-model.md` §10): propose a short simulate study (crouch mid-turn, 25–30 m/s, angled landings, compressions) and ask the user which matter. Done: numbers in the tuning log, a decision per item.
7. Ask the user to rule on overturn harshness (offer a trial with a softer `overturnFade`) and on friction by load.
8. When G3 matters: write the Feel A prompt (stepper, snapshot/restore, controller in run spec).

## History in brief

**C1–C2 (2026-12-02) Slalom ladder calibration.** The ladder's a7/a9 rows had been steepened to 37–40° because the scripted bot skidded; grades mixed two grip models. → 1e.1: columns by pole-line radius 28/20/14/10, one carve model max(v²/carveGrip, v/steerRate). The user felt no change with `{"skidGrip":10,"slipLo":14,"slipHi":20}` on v14-a3: the cell was far too easy and the user's 0.11–0.15 s taps reached only 9–13° slip. Lesson: test at the limit (v20-r20) and hold longer; slipLo/Hi alone did nothing because carveGrip = skidGrip.

**C3 (12-02) "Every turn is a corner".** A held key rotated the skis at 126°/s at every speed; an R28 arc at 14 m/s needs ~28°/s, so every press hit the grip limit (usedMargin 0.98–1.00 even on the easiest cell) and players turned only 22–35% of the time. → 1f `steerCarveCap`, 1g `limitedBy`.

**C4 (12-02) "No arc needed, just small corrections".** Claude's error: 4.5 m pass-through gates allow straight legs (heading change per gate R28 26° … R10 66°). → Tempo ladder and Arc track (1i), turn-share metrics, in-game "Fun? 1–5".

**C5 (12-02) Purple unrideable.** One 0.37 s press at v17 → 65° rotation, slip 48–60° for 1.6 s, 15.9 → 5.6 m/s, 17 s to recover (skidGrip ×0.5 the main cause). purple-b/c/d steps; first purple-d was a no-op because ×1.5 on a key whose neutral is 0 does nothing. purple-d: 10.9 s, 1 skid. → 1j, and the panel now converts × on a 0 key to =.

**C6 (12-02) Bot runner.** L1 geometry, L2 search (also an exploit detector), L3 human-like; gap L2–L3 = controllability; bots are a gate, not a judge. S grade = "costs speed", no formula fix.

**C7 (12-03) Rollers pump.** The user did the beginner reversal (crouch on the way down). Measured: pop zone reached 5 m into the backside (physically wrong), early release cost ~5 m/s, holding crouch all the way was nearly as good as perfect (skill worth 0.6 s), `popMax` 4.2 ≈ 0.9 m (real ollie 0.3–0.5). Candidate `{"popMax":2.5,"terrainPumpImpulse":1.5,"terrainPumpWindow":0.25}`. User: jumping every roller boring (Fun 2), pump "a bit more fun but I don't feel momentum" (Fun 3). A light test (Light A) made crests readable: 5/5 caught. → visual pass 2.4 + 1l (pop ends at top, cue PUMP!/early/late). Lip bugs found by sweeping every tick (kicker face stopped popping; last ~20 ticks flat; skis left 1 m before the visible lip; the `takeoff` event fires 15 ticks late, Claude measured from it wrongly) → coyote pop at lips.

**C8 (12-04/05) Jumps (1m).** Ballistics: each big jump is built for one speed; too slow = table-top/step-down, never teleport. Mid-phase fixes: landings 39–53° → 30–35°; Claude's "−15% clears the deck" rule was wrong; perfect by angle held only ±0.1 m/s → grade by impact; 22° step-ups = advanced; hop rhythm ±5% self-correcting. Lessons now in `map-building.md` 33–37.

**C9–C10 (12-04) Fast-turn pilot and scorecard.** ~1,000 rides by profile on v20-r20: perfect 8.68 s, skilled 9.57, average 11.1, weak 13.5; average skids 16/24 at 20 m/s; the challenge was drumming. User asked for metrics and scores ("90% pass with a clear 10% is fine"). Cap 1.2 + ramp 0.5 (the user's "fun" ride) failed principle 15 (1.6° in the first 0.1 s); cap 1.05 + ramp 0.15 chosen between extremes. The user's ride: one press per gate 0.9–1.1 s, 5/5, 0 skid, 9.07 s (defaults 11.6 s, 4 skids). The user's long hold turned 152° with no skid → G1b.

**C11 (12-05) Catalog 01** (82 scenarios). Cap 1.05: G1 9/9, G1b 0/6. Cap 1.2 fixes G1b (96–117°) but skilled 8/10 → 5/10 and weak riders stop dead → G1b needs its own mechanism. Imperfect players miss gates, not speed.

**C12–C13 (12-05) Overturn 1p, 1p.1.** Skid at ≈ A + 0.65·F (110° at 100/15), hiss ≥ 0.32 s ahead, 60 level rides identical with and without (forgiveness intact). The user found Watch link 5 "broken": it was a lab probe from a 30°-across spawn, not a ride → lesson "send real rides". Investigating it showed the local fall line reads 121° on banked edges while the rider is 47° from downhill, and berm lines came within 7° of the threshold → 1p.1 measures on the mountain fall line (berms ≤ 68° while steering).

**C14 (12-05/06) Clean start + Turn lab (1q).** First input only starts the run; mirrors exact; at 10 m/s a 1 s hold turns 95–118° ("a lot"). Minor gaps: lab scenario `ended` "restarted", FALL LINE 0° at tick 0.

**C15 (12-06) Closed test set** (session "top"). The user felt the work looped with no definition of done. Stages 1–4 with approval at each; 6/6 calibration cards agreed (3 blind); run 2's slow steep hold (p26 v10, min carve 0.72) accepted as physics; SL-nokey-v20-r20 removed (never reaches 100° on capped steering). Runner bugs were Claude's (scope precedence, `note` field rejected, tick vs rounded time). 1r written with 7 frozen hashes. Prompt-time study: half of GAMEIX's 45–60 min went to self-added checks → "How to verify" + scope rules.

**C16 (12-06) Pro rides → recipes.** "Pro = fastest clean ride by search" (25 rides). The user objected: maps have meaning, they want a recipe derived from map structure, not guesses. Cause of "rollers felt wrong wherever I crouched": one button = tuck + absorb + pump, so hold-all wins. Recipe run 1 (geometric crest) lost on 5/9; run 2 (game's top) wins on pump cells. → 1t `pumpWindow` event, Test Mountain deleted.

**C17 (12-06) Berm load (1s).** "On a bank the speed should press you into the snow and raise grip; I don't feel it." Measured: motion right (+26% felt force at 30°), signal backwards (edgeLoad 3.0 on 0° → 0.11 on 45°, grip fixed 20, so the most loaded turn was the quietest). Note: that first measurement passed keys as `config` and silently ran on defaults (gotcha now in the playbook). 1s: `loadN`, load cue, grip-by-load knob, 12 fast-entry cells. User: "the Berms maps feel much better now" (from the cue and maps; gain was still 0).

**C18 (12-06) Gain sweep.** 0/0.25/0.5/0.75/1 on 24 cells, 864 rides. 0.25 makes the walls a ladder (L2 3/6/14/17); 0.5 makes 15° easy and doesn't help L3. Cost: presses timed for flat grip spin on 45°. User accepted 0.25.

**C19 (12-06/07) Glued to the wall → surface steer (1u).** Balanced bank for fe cells is ~71°; the sim never turned without a key, so a free rider went up and over. The user then widened it: the snow's push should shape every turn by speed and wall angle. Rule agreed; "all terrain behind a knob". 1u matched g·tanφ/v. Sweep: σ 0.5 best for bots, σ 1 over-turns weak riders on steep walls; user: 0.5 "improved a little", 1 "gave a real sense of what it does". The user asked what's real vs fun: σ 1 = Newton for a passive rider; realism first.

**C20 (12-07) Wall lab (1v), bug 2.** Wide courses, gate `dir`, Wall lab with a channel and a bowl, `surfaceAt`. Newton showed the channel over-turned ~15° on the way down (skis ran 18° ahead of the path) → bug 2 (bend the velocity in the snow's plane; `skiDir`): gap 11.2 → 0.7 m. The bowl flew off in Newton too: shape, not sim (flat half-lane gave a 24° crossing; turn shorter than the swing).

**C21 (12-07) "Dives / thrown out" on fe26-45.** From the user's two run logs: the bank started 28 m before the turn on the straight, and every Berms bank was an 8 m plank tilted about its centre with a 3.8 m V-ditch at the inside edge (loadN 13.6, crash). σ 0 had hidden it. User: rebuild all 24, add a canyon; edge tests must not ruin gentle snow.

**C22 (12-07) 1w switchback + canyon; Newton saga; bugs 3–4.** Claude's "downhill side" spec error caught by the AI. The `sb26` Newton check failed at 1 m; Claude first blamed reference convergence, the AI showed that made it worse; a labelled "known gap" guard was used; after publish Claude found the gap was the **reference's** micro-hops (27% of steps) → bug 4 (2 cm snap): 0.255 m. Lesson: check the reference first. Bug 3: the skier sank in the canyon (far snowfields above the floor). User: Wall lab "feels fun"; idea of mountain walls as course edges (W8).

**C23 (12-07) 1x, 1x.1 Berms rebuild.** 1x: zero crashes but a 2.7 g jolt even at 15° (the line rose 1.07 m in ~12 m because the bank pivoted on its inside edge). 1x.1: bank about the riding line; 11 of 18 banked cells don't have room → limit markers; 7 smooth cells (f22-15 entry peak 2.74 → 1.39 g).

**C24 (12-07/08) σ decision, 1y.** The user rode `cn20` in preview at σ 1: "feels good, as I expect"; on published it rode σ 0 (separate saved tuning) and went over the top. → 1y defaults-only. Verified 20/20 hashes; test set run 11 had 5 fails from inputs timed for σ 0 (overturn now 15–18 ticks later; Slalom v20-r20 last gate) → re-timed (release ticks 206/234/262, hold to 817), run 12 clean, baseline written. Bots: Slalom/Tempo L3 up, Arc a17-r25 L3 down. User: "everything feels fine".

**Mistakes not to repeat:** passing tuning as `config` (silently ignored); trusting the `takeoff` event time or AI-reported hashes; sending lab probes as Watch links; blaming the game before checking the reference; a 4.5 m pass-through gate assumed to force an arc; telling the user `×` for a key whose neutral is 0; big prompts with three jobs (GAMEIX skips parts or hits its step limit).

## Source sessions

- c4792cf6, "config calibration" (2026-12-02).
- 2764485b, "crouch mechanism / technique" (2026-12-03 → 05).
- e42d3fb9, "berms centrifugal physics" (2026-12-04).
- 8a41ff81, "Automation of experience and behaviour checks" (2026-12-04 → 06).
- 03a4afe7, "Closed test set, step by step" ("top", 2026-12-06).
- e719c88f, "Improve riding feel on the Berms maps" (2026-12-06 → 08).
- 0c527bcc, "Pro rides" (2026-12-06).
- 9cec5f20, "Why GAMEIX prompts take long" (2026-12-06).
