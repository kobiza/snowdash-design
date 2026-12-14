# Retrospective: why we aren't converging (2026-12-11)

The user's feeling: we work a lot, but we don't arrive at the experience we planned at the start. This doc looks at the road from 2026-12-01 to 2026-12-11 (prompts, queue, fun log, handoffs, decisions) and proposes a way to converge. Nothing here is decided until the user confirms it.

## 1. What we planned

GDD §1–§7, written 2026-12-02:
- **Core loop:** pick a level → ride 20–60 s → time and medal → restart or next level.
- **Best moment:** "gold after 15 attempts, by hundredths of a second."
- **Emotional loop:** "one more try" → a small improvement → "I knew I could" → sharing.
- **Levels:** hand-made, short, each one teaches one element.

## 2. What we built (10 days, about 75 prompts, about 124k words of prompts)

| Kind | Prompts | Examples |
|---|---|---|
| Tools, tests, exports, verification | ~22 | 1b, 1c, 1f, 1g, 1g.1, 1k–1k.4, 1o, 1q lab, 1r/1y promote, bug 6, bug 7, bug 8, R0, visual lab 2.3 |
| Physics and feel | ~11 | 1, 1d, 1d.1, 1j, 1l, 1p, 1p.1, 1s, 1u, bug 2, bug 4 |
| Test maps and labs | ~11 | 1e, 1e.1, 1i, 1m, 1v, 1w, 1x, 1x.1, 2c, 2d, 2e |
| Real courses | 2 | 2a Skill Run, 2b Full 2 (both ~62–65 s) |
| Visuals, rider kit, Locker | ~18 | visual 1, 2–2.5, 3.0–3.2c, kit drops, pose recordings |
| Menus and display | ~4 | 1h, 1n, 1n.1, bug 5 |

Next to that: a rewards economy with a simulation (Flakes, boxes, sets, Platinum), the world-look plan W0–W10, 98 tuning-log entries, a 72 KB queue, and 7 open handoff topics.

**What doesn't exist:** a level with a timer, medals, a personal best, splits, a ghost or a results screen. Phases 2a and 2b put "medals, results screen, HUD splits" explicitly out of scope. `handoff/4-vision.md`: "No timer-and-medals level, no campaign, no competition built yet."

## 3. Why we don't converge (diagnosis)

### 3.1 The planned experience is a property of the loop, and the loop was never built
"One more try" and "gold by hundredths" come from a visible clock, a best time to beat, a medal just out of reach and an instant restart. They don't come from physics. We tried to reach that feeling by tuning physics in labs, and labs can't produce it. That's why the fun log is mostly "fine", "a bit better", "mid": a ride with nothing at stake can't feel like "one more try".

### 3.2 We read principle 3 as "physics must be perfect first"
Principle 3 says: no content until skiing in an empty sandbox is fun for a minute. That bar was passed: fun log #7, #15, #17, #18, #19 ("everything feels fine"), #21 ("liked it very much"). After that, the physics kept getting refined (overturn, surface steer, Newton walls, berms rebuilt twice) because there was no next stage to move to. Meanwhile meta systems far from the core (Locker, rider kit with SHA-256, rewards economy, boxes) were designed and built. So principle 3 was strict for levels and loose for cosmetics: the opposite of the intended order.

### 3.3 The tools serve the agent, not the player
About a third of the prompts build tools: hashes, fingerprints, tamper checks, glossaries, baselines, the agent API, scenario tests. Each one made sense locally (determinism, verification without bothering the user). Together they:
- cost about a third of the build effort and most of the words in every prompt (each prompt carries a long verify section);
- create their own maintenance work (bug 6, the six 1r leftovers tracked across five builds, stale pro rides, bots that don't match the physics);
- turn the user's role into "publish and say if it feels fine".

### 3.4 We measure proxies instead of the goal
Feel goals G1–G6 measure steering mechanics. The skill gap is measured with bots, and the bots were wrong about the human: L3 said t 0.9 is a wall, and the user passed Very hard 10/10. Nothing measures the goal itself: does the player want to retry, and do they get better at it?

### 3.5 Labs instead of levels
Test maps isolate one variable (a ladder of cells, a grid of speeds). That's good for tuning and bad for fun: dead time, no decisions, no meaning. The only two real courses (Skill Run, Full 2) were built as **yardsticks for the skill gap**, 62–65 s, longer than the GDD's 20–60 s, and not as levels you want to repeat.

### 3.6 Questions stay open, so topics multiply
Never answered: the direction (2026-12-03), the fun questionnaire, the target skill gap, boosts vs. principle 15a, overturn harshness. Without a forcing function, each open question became a topic (7 handoffs), and each topic keeps work going in parallel. Breadth grows; depth on the main path doesn't.

### 3.7 The skill-gap question is partly the wrong frame
We searched for a 30-vs-45 s gap. In Trackmania the gaps between good players are tenths of a second, and it's still the most compelling "one more try" game there is. What makes small gaps matter is the clock, the personal best, the medal times and the ghost: the loop again. With a loop, a 4.5% gap (Skill Run) may already be plenty, if the medal times sit inside it. The real physics problem is narrower: "turns can't go wrong" (0 skids, 97–99% of grip used everywhere). That makes mistakes invisible, and a medal system will show whether it matters.

## 4. Proposals

### P1. Build the vertical slice now: one chapter of 5 short levels with the full loop
- **Loop:** a run timer, splits against the personal best (green/red), bronze/silver/gold (and the hidden Platinum later), a results screen with "Retry" as the default button, restart under 0.5 s, a ghost of your own best run, the best time saved.
- **Levels:** 20–40 s each, one element per level, made from the pieces that were already fun: (1) the tempo slalom close to the fall line (#21), (2) wide arcs into a fast berm (#15), (3) the canyon swing (#17, #18), (4) rollers with pump (#8), (5) a combination level. Medal times come from the scripted ride (gold ≈ scripted + small %, bronze easy).
- This is GDD §5–§8, already decided. No new decision is needed to start.

### P2. A physics freeze until the slice is ridden
No physics change unless it blocks a level. Open physics questions (overturn harshness, friction by load, skid grip, boosts) wait for the slice: the medals will show which of them matter.

### P3. One goal at a time; park the side tracks
Park rider look, world look, shop and rewards, and vision meta until the slice passes its test (P4). One active topic: "the first chapter is fun to repeat".

### P4. Measure the goal itself
- **Main sign:** voluntary retries. The user (later 3–5 friends) plays the chapter with no instructions. Pass: at least 3 of the 5 levels got 5+ retries without being asked, and at least one "one more" moment.
- Add one line to the fun log per session: "Did you want to retry? Why, or why not?"
- The game records retries and best-time progress per level in the run log, so we read behaviour, not only words.

### P5. A budget for tools
- At most 1 of every 4 prompts is tooling, and only when it unblocks a change the player can see.
- No new checks, hashes or glossary work unless something broke because it was missing.
- Old leftovers (the six 1r checks, stale pro rides, bot recalibration) are closed as "won't fix" unless they block the slice.
- Queue entries: one line each. Details go to the prompt file.

### P6. Shorter prompts with one visible outcome
Every prompt opens with one line: "After this build, the player will feel/see: …". If that line is about the agent's tools, the prompt goes into the tools budget (P5). Target length under ~1,500 words; the verify section shrinks to what proves that line.

### P7. Close the blocking questions by playing, not by talking
Principle 4: build both options as a knob, ride, decide. The two that matter for the slice:
- **Boosts for clean riding (vs. 15a):** a knob, off by default, tried on level 5 of the slice.
- **Medal times:** set from the scripted ride; the user's retries say whether gold is "just out of reach".
Everything else (direction, competition, economy) waits until the slice passes.

## 5. Suggested order (about one week)
1. User decides on P1–P7 (accept, change or drop each).
2. Claude designs the 5 levels as recipes (`map-building.md`, `map-recipes.md`) and checks them with the scripted ride: no prompt yet.
3. One prompt: the loop (timer, splits, PB, medals, results, ghost, restart). One prompt: the 5 levels as a "Chapter 1" category.
4. The user plays the chapter for 20 minutes with no task. Claude reads the run logs and retry counts.
5. Only then: decide what comes next (physics, more levels, look, or friends playtest).
