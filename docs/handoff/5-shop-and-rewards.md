# Handoff: Shop and rewards

Status: 2026-12-08. The rewards model is decided and written in `docs/rider-look/rewards.md`. The starter pack and each item's rarity and set are **not** decided. Nothing is built in the game yet, and there are no build prompts.

## Scope (agreed with the user 2026-12-08)

This topic owns **the catalogue and the economy numbers: what the rewards buy**. Topic 4 (`4-vision.md`) owns **the player flow and where rewards come from**.

- **Here:** the decided model in `rewards.md` (medal payouts, boxes, prices, odds, shop, sets, rider level), the starter pack, each item's rarity and set (Panda included), the v1 sets and the set bank, the simulation (`rewards-sim.mjs`), catalogue changes and building items.
- **Topic 4, not here:** the game direction, the campaign flow (`rewards.md` §3), the daily map, competition, ranks and seasons, what happens after level 15 (`rewards.md` §8).
- **The boundary rule:** when topic 4 adds or changes income, it marks it "needs a simulation rerun" in `rewards.md` §8. This topic reruns the simulation, checks the v1 promise, and proposes any price or odds change to the user.

## Paste this to start

```
We are continuing the Swish Run rewards and shop design: medals, trophies, Flakes,
boxes, item sets, the shop and the rider level. Read AGENTS.md, then
docs/handoff/5-shop-and-rewards.md, then docs/rider-look/rewards.md,
docs/rider-look/character-system.md and docs/rider-look/character-studio/kit/catalog.js.
Talk with me in Hebrew. The model is decided; the open work is the starter pack and
each item's rarity and set (the Panda costume included). Start by showing me a
review table of the current items: slot, colourway, rarity today, proposed rarity,
proposed set or "loose", and starter yes/no. Don't write build prompts yet.
```

## Read first

1. `AGENTS.md`: working rules, language (Hebrew chat, English docs), where prompts go.
2. `docs/rider-look/rewards.md`: the whole model, the numbers, the simulation results, the set bank (§12). This is the source of truth.
3. `docs/rider-look/rewards-sim.mjs`: the Monte Carlo economy simulation. How to run it is in `rewards.md` §9.
4. `docs/rider-look/character-system.md`: slots, rarity levels, costumes (Panda), the open starter/rarity question.
5. `docs/rider-look/character-studio/kit/catalog.js`: the real item list (`GEAR`), `SUITS`, `STARTER`, `RIDERS`. Rarities in it are placeholders.
6. `docs/rider-look/ideas.md`: where item sets started (parked idea, now designed).
7. `docs/design-principles.md` §17 (no randomness that affects the outcome) and §20a (rewards never touch the race; status is earned).
8. `docs/swish-run-gdd.md` §6 (medals) and §29 (what's out). Both still need the updates listed under Next steps.

## Where we are

- **Decided model** (all in `rewards.md`): medals pay trophies and Flakes once each; trophies make the rider level (every 10); Flakes buy three boxes (Snow 50, Peak 120, Summit 300); each box gives one item, with no duplicates; items belong to hidden sets; a worn full set shows the set's background behind the avatar; a fixed shop sells standard items for 100 Flakes.
- **v1 planning size:** Academy 14 maps + 2 chapters of 8 = 30 maps. Income: 150 trophies, 3,960 Flakes. 7 v1 sets, 39 set items (23 exist, 16 to build) plus 7 backgrounds. v1 bank about 106 earnable items.
- **Simulation (defaults, rerun 2026-12-08):** 99% of completionists finish every standard and rare set; about 2.5 legendary items each; 20% finish a legendary set; first legendary median 15.2 h; standard sets done median 4.1 h, slowest 10% 5.7 h.
- **Catalogue state:** `catalog.js` has no `set` field and no `SETS` export yet. Rarity is a `rarity` field on a colourway (`rare` or `legendary`; no field = standard). Galaxy head and Galaxy boots are still `legendary` there, though the mixed-set rule in `rewards.md` §5 moves them to rare. The Panda pieces (hood, onesie, paws, the "Panda costume" suit) are marked `legendary` as a placeholder.
- **Kit 1.0.0** (with the Panda) is in the game's Locker. Everything in the Locker is free today; earning is out of scope until the rewards prompts.
- The set bank (`rewards.md` §12) has 20 candidate sets (8–27) with colours. Their rarities are Claude's proposals and wait for the user's review.

## Decisions

All user-confirmed in the rewards session, 2026-12-07, unless noted.
- Rewards come from currency and boxes, not a fixed item per medal. The user wanted to plan the progress curve with a few knobs.
- Trophies (kept) and Flakes (spent) are separate. The name "Flakes" was accepted.
- Four medals; the fourth is **Platinum** (the GDD's secret "dev" time), not "Legend" (clashes with the legendary rarity).
- Each medal pays once; an upgrade pays the difference. Total income is fixed and known.
- Three boxes; a dearer box never gives a standard item; legendary stays rare; 25% legendary in Summit; pity on the 8th Summit; odds shown; never sold for real money.
- Character choices (body, skin, hair, beard) are never rewards. Only gear.
- Sets: one item per slot; a style (Mountain: helmet, jacket, ski pants; Street: beanie, hoodie, baggy cargo). Standard/rare sets have 5 slots; legendary sets add skis and poles (7). Goggles and neck are outside sets. No new neck items for now.
- The set bonus is the set background, shown everywhere the avatar is shown. The Locker has a small "how others see you" portrait.
- Mixed legendary sets (top, bottom, skis legendary; the rest rare).
- A set's item list is frozen once it ships; a new accessory slot joins only new sets.
- The v1 content is not the whole game, and nobody earns everything in v1. The v1 promise: every standard and rare set can be completed in v1. A full legendary set is not expected from the v1 campaign alone.
- Set-closing help: set focus, last-piece rule, wildcards. No trading.
- Rider level from trophies, with level-up rewards (Snow box every level, rare wildcard at 3/6/9/12, legendary wildcard at 15). Cosmetic only.
- Shop: any standard item for 100 Flakes; rare and legendary never sold.
- Hidden sets until the first piece drops from a box; the shop shows loose standard items plus standard pieces of discovered sets only; closed cards in the Locker; "Undiscovered set" on other riders.
- **No shop rotation** (user decision 2026-12-07: it hurts maintenance and frustrates players).
- Try-on before buying; two-step box reveal.
- Peak at 120 (not 150) was set by Claude from the simulation and written into the doc; the user did not object, but `rewards.md` still marks the price as 💡 proposed.
- **2026-12-08:** the model in `rewards.md` is decided. The starter pack and each item's rarity and set (Panda costume included) are not, and get closed before building the real shop.

## Open questions

- Starter pack: which items a new player owns (today `STARTER` is one outfit per body, 15 items counted in the bank math).
- Each item's rarity and set, including the Panda costume (legendary? a set? a costume class of its own?). The user said they had not reviewed the rarities yet (2026-12-07).
- Rarities of the 20 candidate sets in `rewards.md` §12, and which sets go into which chapter.
- Empty-tier refund (box rolls a rarity with an empty pool → refund). Proposed.
- Shared colourway lists across shapes (head: helmet and beanie; skis: 6 shapes): does one item give the colour on every shape? Proposed yes.
- ~~What happens after level 15; the daily map; 6-player challenges and their rewards (§8).~~ Moved to topic 4 (`4-vision.md`) on 2026-12-08. This topic only reruns the simulation when topic 4 flags an income change.
- Showing future content honestly (for example a "Chapter 3" label on sets not yet earnable) was suggested but never confirmed, and partly conflicts with hidden sets.
- Looks vs. ride style split (`character-system.md`) is still open; it affects whether a "character" can ever be a reward.

## How we work on this topic

- **Design conversation first, in Hebrew, one decision point at a time.** End each message with a short numbered list of questions and Claude's recommendation for each. The user answers some and adds their own ideas; several of the best rules came from the user (boxes instead of fixed rewards, box floors, set backgrounds, levels from trophies, the shop for standard items, hidden sets).
- **Do the maths before proposing.** The user liked concrete tables: events × payouts vs. item counts, hours to each milestone. When a number matters (a price, a percentage), run `rewards-sim.mjs` and show the table. Peak 120, set focus 80% and direct price 100 all came from runs.
- **Say plainly when a number changed after the chat.** Claude changed Peak 150 → 120 while writing the doc and reported it right away; keep doing that.
- **Look at other games when the user asks.** The user asked for "lessons from the big ones" (Sackboy, Rocket League, Brawl Stars). Findings live in `rewards.md` §11, with sources. Copy lessons, never content.
- **The user rejects pressure mechanics.** The user dropped daily shop rotation as frustrating. No real money, no FOMO. Keep fairness (shop, wildcards, last piece) next to excitement (boxes).
- **The user wants long-term content.** They plan many chapters, a competition mode and more accessories, so they don't want players to reach rare items fast. Keep legendary scarce.
- **Explain jargon when it appears.** The user asked "what is dev?" and what collection milestones meant. Use the player-facing names (Platinum) and short examples.
- **Building items:** any new colourway or set piece is built and checked in the Character Studio (front, back, portrait; man and woman) and shipped as a kit drop (`docs/rider-look/character-studio/README.md`). New prints are shader work in `paint.js`; new shapes are the costliest. Every set must read differently in a 64 px portrait. Colour rule: a top's or pants' main solid colour is never white, red or blue.
- Write decisions to `rewards.md` with the doc's marks (✅ decided, 💡 proposed, ❓ open). Only write build prompts when the user asks; they go in `docs/rider-look/prompts/` and must be self-contained (the platform AI can't read `docs/`). Add each new prompt to `docs/queue.md` as `not run`.

## Next steps

1. **Rarity and set review.** Build a table of every gear colourway in `catalog.js` (and the Panda pieces) with today's rarity, a proposed rarity, a set or "loose", and starter yes/no. Walk the user through it. Done = the user approved every row; `rewards.md` §5 and the item-bank table are updated.
2. **Rerun the simulation** with the new counts (update `sets` and `pool()` in `rewards-sim.mjs`). Done = §9 numbers refreshed and the v1 promise (~99%) still holds, or a price change is proposed to the user.
3. **Pick the 7 v1 sets for sure** (and the set-bank rarities, §12). Done = §5 "v1 sets" table final.
4. **Catalogue change in the studio:** add `set` and the new `rarity` per colourway, mark starter items, add a `SETS` export (name, rarity, style, slots, items, background), and a background per set built as data. Done = studio check passes and a kit drop is ready.
5. **Update the GDD** (or ask the session that owns it): §6 fourth medal is Platinum; §29 exceptions for the cosmetic rider level and the daily map; `character-system.md` "Where status comes from" now answered by `rewards.md`. Done = no doc contradicts `rewards.md`.
6. **Build prompts, only when the user asks:** player profile entity, results screen with trophies and Flakes, level-up screen, box screen and opening, shop with try-on, Locker set progress. Maps also need four medal times from the bot profiles.

## History in brief

- The idea started in the character session (2026-12-06/07): status should be earned by skill; animal "legendary characters" were floated, later dropped for real riders plus costumes. Item sets were parked in `ideas.md`, then a dedicated rewards session was opened.
- First proposal: a fixed, visible item per medal (bronze/silver standard, gold rare, dev legendary), item = colourway, no shop. The user replaced it with currency + boxes.
- Set structure went through fixes: Claude first counted jacket and hoodie as two items of one set; the user pointed out they share a slot, which led to "one item per slot" and the Mountain/Street styles.
- 11 sets were too many for 15 maps; the plan moved to 7 v1 sets and a growing structure (Academy + chapters, each chapter a kit drop).
- Per-set boxes ("Galaxy box") and collection-percentage milestones were proposed and dropped (replaced by the shop and by levels).
- A daily rotating shop was proposed and rejected by the user.
- Simulation finding to remember: without the set-completing spend order (buying Summit as soon as it opens), only 5–14% finish every standard and rare set, so the last-piece rule, wildcards and Locker hints ("Peak finishes Zebra") matter.
- A Panda costume was prototyped in a side session from this one (2026-12-07), liked, and shipped in kit 1.0.0. Its rarity is a placeholder.
- The later part of that session (kit 1.0.0 hand-off checks, 3.2c, R0–R4 rider animation) belongs to the rider-look handoffs, not here.

## Source sessions

- "Rewards design: unlocks, sets and prize bank size" (main source).
- The character/rider session where layered riders, rarities and item sets started (2026-12-06/07).
