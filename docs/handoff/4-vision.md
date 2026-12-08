# Handoff: Vision (game direction beyond the core time trial)

Status: 2026-12-08. **Nothing beyond the core is decided.** A direction was proposed on 2026-12-03 and the user never answered it. This topic is the place to have that conversation and close the decisions.

## Paste this to start

```
Topic: Swish Run vision. What kind of game it becomes beyond the core time trial:
challenges and medals, async competition (friend ghosts, a daily or weekly map,
ranks), prizes, real-time multiplayer or not, and external playtests.
Read AGENTS.md, then docs/handoff/4-vision.md, then docs/swish-run-gdd.md
(§1-4, §19-20, §19a, §30-31), docs/design-principles.md and docs/fun-log.md.
First: walk me through the open direction proposal (GDD §19a) in short, and help me
decide it question by question. Mark only what I confirm as decided.
```

## Read first

1. `AGENTS.md`: the repo rules (Hebrew in chat, English in docs, what lives where).
2. `docs/swish-run-gdd.md`: §1 Vision, §3 Kinds of fun, §4 Audience, §19 Ghosts and leaderboards, **§19a Game direction** (the open proposal), §20 Data, §30 Phases, §31 Open questions.
3. `docs/design-principles.md`: principle 2 (every decision serves a kind of fun), 3 (feel before content), 4 (decide by playing), 8 (decided vs. proposed), 17 (no randomness in results), 18 (same experience on every platform), 20a (rewards never touch the race).
4. `docs/fun-log.md`: what actually felt fun. The proof for "challenge near the limit" and "speed is the reward".
5. `docs/fun-questionnaire.md`: the kinds-of-fun questionnaire. Part 5 (Fellowship) and Part 8 (pass tests for sandbox, first level, "one more try"). The ✍️ answers were never filled in.
6. `docs/rider-look/rewards.md` §1, §2 and **§8 Later**: the reward model (decided) and the sketches for a daily map and 6-player challenges (proposals).
7. `docs/old-game-extraction.md` lines 20-30: what the platform gave the previous game (sign-in, a PlayerProfile table, a leaderboard, no backend functions).
8. `docs/queue.md`, "Later": cross-machine determinism must land before ghosts or leaderboards.

## Where we are

- **The core is decided and being built:** short hand-made maps (20-60 s), time and medals, instant restart, real ski physics (GDD §1, §5-8 ✅). The game moved from Snow Dash (endless roguelike) to Swish Run on 2026-12-02, because the user wanted a game that "demands much more skill", inspired by SpiderHeck's parkour challenges (retry until gold).
- **Build stage:** still Phase 1 (movement). Latest physics phase published: 1y (`surfaceSteer` 1, `gripLoadGain` 0.25 as defaults; the user said everything feels fine, fun-log #19). In parallel: rider look (Locker, rider kit) and world look. No timer-and-medals level, no campaign, no competition built yet.
- **Feel gate not passed yet.** `fun-log.md` has 19 entries, mostly mid ratings, and "Patterns so far: none confirmed". Principle 3 says meta systems wait until one course is fun every time.
- **Rewards are decided** (2026-12-07, `rider-look/rewards.md`): four medals (bronze, silver, gold, Platinum), trophies and a cosmetic rider level, Flakes, boxes, sets, a fixed shop. All cosmetic. Its §8 already assumes a future daily map and competition as the long-run source of legendary sets and season sets. Those parts are 💡.
- **The direction proposal** (2026-12-03) is now written in GDD §19a as 💡, with matching ❓ items in §31. It is not decided.
- **External playtest plan** (2026-12-03) exists only as a proposal (summarised in GDD §31). The user said on 2026-12-08 it is **not critical now**.

## Decisions (user-confirmed)

- 2026-12-02: Skill-based time trial with short hard levels, medals and retries. Not endless, not procedural, no HP, no skill builds (GDD §1, §6, §29). Inspirations: SpiderHeck parkour challenges, Trackmania, GMA2.
- 2026-12-02: Must work on mobile (landscape) and desktop web with the same physics and view, because everyone shares one leaderboard (GDD §9, principle 18).
- 2026-12-02: Tone: teens, flowing and fun, not childish (GDD §4).
- 2026-12-07: Cosmetics never change physics; progress comes from medals; reward model as in `rider-look/rewards.md`. Nobody earns every reward in v1; legendary sets are the long run.
- 2026-12-08: The external playtest / survey is not critical now.

Caution: GDD Part F (§19) and the questionnaire mark some competition items ✅ ("Stage 1 personal ghost, Stage 2 challenge links, Stage 3 global leaderboard", "No real-time multiplayer at this stage"). They came from the GDD draft of 2026-12-02. The user says the GDD is mostly thoughts. Re-confirm them in the vision conversation before you treat them as closed.

## Open questions (not decided; GDD §19a and §31)

1. **The direction itself.** Challenges/medals as the core, async competition on top, no real-time for now. Confirm or change. The user's own options were: (1) many 3-star challenges you retry, (2) multiplayer with friends, maybe real-time tournaments by rank at a fixed hour (example: 18:00) with valuable prizes, (3) something else.
2. **Which async format first:** friend ghost links, a daily map, a weekly map, or 6-player async challenges (`rewards.md` §8).
3. **How a competition map is made:** hand-made map of the week, a daily map assembled from bot-checked pieces (seed = date), or player maps (needs an editor, GDD §31).
4. **Ranks:** by percentile on competition maps? Leagues and seasons (`rewards.md` §8 mentions season sets by league rank)?
5. **Prizes:** cosmetic only (proposed), or anything of value (proposal says no: legal risk, cheaters).
6. **Real-time:** never, or later as a fixed-hour "live window" with a large community. Riders never collide, so "real-time" means live ghosts only.
7. **Platform capabilities:** leaderboards per map, server-stored ghosts, server validation of times (replaying inputs, which determinism allows), position streaming at 10-20 Hz. Unknown. Ask the platform AI before planning Phase 4.
8. **Free Ride** as a relaxed separate mode later (GDD §3, Submission + Sensation)?
9. **External playtest:** when, with what build, and what to ask (see History).
10. **The questionnaire** (`fun-questionnaire.md`): the user never filled in the ✍️ lines. Its proposed answers still drive GDD Part A.

## How we work on this topic

- **Design conversation first.** Hold the discussion; write a build prompt only when the user asks (AGENTS.md). Vision talk produces decisions in docs, not prompts.
- **Decided vs. proposed is strict.** Only what the user explicitly confirms in chat becomes ✅, with the date. A recommendation the user didn't answer stays 💡. When a decision closes, update GDD §19a/§31 and remove the ❓.
- **Check every idea against the principles:** which kind of fun it serves (Challenge primary; Sensation and async Fellowship secondary), principle 3 (feel before content), 17 (no randomness in results), 18 (same on every platform), 20 (every part serves the whole). The roguelike systems were cut because they served luck and builds, not Challenge.
- **Ground it in the fun log.** The user's real fun moments: speed, "a bit hard", near the limit, no dead time between gates, recoverable mistakes, fast berms and canyon walls. Argue from these, not from theory.
- **Be honest about the order.** The user likes thinking ahead, but the earlier advice was: the direction matters now mainly to steer map design (short maps made for repeats and ranking); meta systems come after one course is fun every time.
- **Learn from other games, copy nothing** (principle 5): Trackmania (track of the day, medals, ghosts), SpiderHeck, GMA2, Lonely Mountains: Downhill.
- **Answer format the user liked:** a clear recommendation first in one bold line, then short reasons per option, what to take from the rejected option, one caveat, one open question. Hebrew in chat, short sentences.
- **The user's time is for riding, feel and decisions.** Don't ask them to research platform limits; draft the question for the platform AI instead.

## Next steps

1. **Close the direction (GDD §19a).** Go through open questions 1-6 with the user. Done when each is ✅ with a date or stays ❓ by the user's choice, and §19a/§30/§31 are updated.
2. **Draft a question for the platform AI** about server features (open question 7). Done when the user has a short English message to paste, and the answer is recorded in GDD §20/§31.
3. **Feed the decision into map design.** If confirmed, record in `docs/map-building.md` (another owner: coordinate) that real maps are 20-60 s and built for repeat and ranking. Done when map work references it.
4. **Revisit the playtest** only when the user brings it back. Done when a plan is agreed and its build is a prompt in `docs/prompts/`.
5. **Fill in the questionnaire** with the user if they want to settle Part A (experience goals and audience are still 💡).

## History in brief

- **2026-12-01** (early GDD review): the first sessions reviewed the old Snow Dash GDD (endless roguelike, HP, XP, skill cards, Prize Wheel). Feedback: too many XP-only skills, no meta-progression, random course makes gate penalties unfair.
- **2026-12-02** (pivot): the user wanted much more skill, levels and maybe competition between players, inspired by SpiderHeck parkour challenges. This became Swish Run, a new GDD and phased roadmap (Phase 4 = competition). The first platform prompt framed the sandbox as Phase 1 of a level-based game; the platform AI first thought the sandbox was the whole game, so say the bigger picture explicitly in prompts.
- **2026-12-03** (strategy + playtest): the user wanted to send the game to people for 10-15 minutes of feedback, and asked whether characters might be gear (long/short skis, snowboard). Advice: too early; first lock steering and a base that is fun across sessions, build a playtest build (controls screen, guided runs with A/B variants, a rating after each run, "copy results" to send by WhatsApp, dev tools hidden), one game-like 30-45 s map, and check the device. Then three small surveys in order: core feel (A/B of 2-3 base candidates), maps (rhythm, arcs, speed, rollers), gear last. Measure behaviour (restarts on their own, improving times) over scores; ask "which would you play again?"; alternate A/B order; 5-8 people are enough. Gear over colours was suggested (physics the player understands); snowboard parked. Gear/characters now live in the rider-look topic.
- **2026-12-03** (direction): the user offered the three options above. Recommendation: option 1 as the base, async parts of option 2 (friend ghosts, daily/weekly map, percentile ranks, cosmetic prizes), no real-time (player mass, tech, legal risk of valuable prizes, little gain without contact), no change of direction, Free Ride maybe later; build meta systems only after one course is fun every time; check platform backend early. **The user never replied.** Now in GDD §19a as 💡.
- **2026-12-07**: the rewards design (rider-look) assumed a daily map and competition later, and sketched them in `rewards.md` §8.
- **2026-12-08**: the user said the playtest plan is not critical now, and that the GDD is mostly thoughts: only decisions closed in conversation count as decided.

## Source sessions

- "Game development directions" (2026-12-03): the main source; options 1-3 and the async recommendation.
- Strategy and external playtest / survey plan (2026-12-03; user follow-up 2026-12-08).
- Early GDD review of Snow Dash (2026-12-01).
- Snow Dash review and the pivot to Swish Run, first platform prompt (2026-12-01 to 2026-12-02), two sessions.
