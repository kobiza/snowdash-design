# Swish Run: Design Principles

This document defines **how** we make design decisions. Every new idea is checked against it.
The GDD (`swish-run-gdd.md`) defines **what** we build.

---

## A. Process principles: how we work

**1. Goals before tactics.**
First define what the player should feel and do (the goal), and only then how to get there (a mechanic, rule or parameter). When debating an idea, ask: are we talking about the goal or the tactic? When a mechanic fails in testing, replace it and keep the goal.

**2. Every decision serves a kind of fun.**
The primary kind of fun is **Challenge**. The secondary ones are **Sensation** and **asynchronous Fellowship**. A system that serves none of them, or serves a kind we chose to drop, doesn't go into the game.

**3. Feel comes before content.**
We don't build levels, menus or systems until the movement itself is fun in an empty sandbox. If skiing with no goal isn't fun for a minute, no amount of content will fix it.

**4. Decide by playing, not by theorizing.**
When there are two reasonable options, build both as a parameter or a mode, and play. The decision comes after a playtest, ideally after someone *else* has played.

**5. Curate, don't invent.**
We learn from existing games (GMA2, Trackmania, SpiderHeck, Spelunky) and from the previous game. Our job is to pick the right ideas and combine them into something cohesive.

**6. Every number is a parameter.**
No constants in code. Each value is defined once in the config with a range and a unit, shows up in the tuning panel, and is used by the bots and tests too.

**7. Every change is tested automatically.**
After a change to physics or a level, run the tests: determinism, physics rules, replays and bots. Read the report and decide whether the result is what we wanted.

**8. Separate "decided" from "proposed".**
In the GDD every decision is marked ✅ decided or 💡 proposed (waiting for approval or a playtest). Open questions go on a dedicated list, so they don't get lost in conversation.

**9. Simple first.**
Start with the simplest version that can be tested. Add complexity only when the simple version works, and only when it serves a goal.

---

## B. Game principles: what's good for us

**10. Hard, but never unfair.**
Players should blame themselves, not the game. Frustration from your own mistake is part of the fun. Frustration from unfairness destroys it.

**11. Difficulty comes from what you have to do, not from what you can't see.**
Players see at least 2.5–3 seconds ahead, readably, at any speed. One exception: a deliberate blind obstacle (such as a crest) that is part of the level design and is learned through repeated attempts.

**12. Every failure is understandable.**
Players always know why they crashed. The cause is shown to them, and the rule behind it is consistent.

**13. Failure is cheap and fun.**
Restart in under half a second. Crashes are funny to watch. Players fail hundreds of times, so each failure should cost little, and even be a little enjoyable.

**14. Depth lives in the physics, not the buttons.**
Simple controls (two sides and a crouch), with a high skill ceiling that comes from timing, line choice and understanding the physics. Add a button only when there's no other way.

**15. Sharp controls, physics that make you think ahead.**
Input responds on the same frame. The challenge comes from inertia, drift and turn radius, not from slow response.

**15a. Physics is real first, and sensible on every surface.** (user, 2026-12-07)
Order: realism first, then fun by riding, then balance. A mechanic must look like physics, not like something unrelated to it. A change made for an edge case (steep berm walls, a canyon) must not spoil ordinary snow: every physics candidate is judged on the gentle maps too (Turn lab, Slalom, Rollers, the test set, bots). The check for realism is the Newton reference (`physics-model.md` §8).

**16. Skill is visible.**
The difference between a beginner and an expert shows: in the trail, the sound, the splits and the ghost. Players can see for themselves that they're improving.

**17. No randomness that affects the outcome.**
The same inputs give the same result. Randomness is allowed only in cosmetics (spray, animation).

**18. The same experience on every platform.**
Mobile and desktop get the same physics, the same input and the same field of view, because they compete on the same leaderboard.

**19. One element at a time.**
Each level teaches one new element, and only then are elements combined. Hard levels are built from parts the player already knows.

**20. Every part serves the whole.**
A system that pulls in another direction (for example build randomness inside a time trial) hurts the game, even if it's fun on its own.

**20a. Rewards never touch the race; status is earned.**
Cosmetics never change physics, and progress comes from medals, so from skill (decided in `rider-look/character-system.md` and `rider-look/rewards.md`, 2026-12-07). Randomness in rewards (boxes) is allowed because it never affects a result (principle 17).

---

## C. Technical principles: non-negotiables

**21. The simulation doesn't know graphics exist.**
Physics is pure data, runs on a fixed timestep, and can run headless. Rendering only reads from it.

**22. Determinism from day one.**
It's very hard to add after the fact, and without it there are no ghosts, replays or regression tests.

**23. One source of truth.**
One data source for the terrain (a heightfield) that both physics and rendering use. One config that both the game and the bots read from.

**24. Everything graphical is replaceable.**
Views, theme and the asset registry are separate, so the graphics can be upgraded without touching the physics.
