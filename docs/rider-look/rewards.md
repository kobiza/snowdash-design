# Rewards: medals, Flakes, boxes, sets and the rider level

Status: decided in a design chat with the user, 2026-12-07 (updated the same day: shop, hidden sets, lessons). ✅ = decided, 💡 = proposed or later, ❓ = open.
Related: `character-system.md` (slots, rarities, suits), `character-studio/kit/catalog.js` (the items), `ideas.md` (where item sets started), `../swish-run-gdd.md` (levels and medals). The economy model is simulated in `rewards-sim.mjs`.

**Not decided yet (2026-12-08):** this file decides the model (medals, Flakes, boxes, sets). Which items are in the starter pack, and the rarity and set of each item (the Panda costume included), are still open. We decide them before building the real shop. Rarities in `catalog.js` today are placeholders.

Character choices (body, skin, hair, beard) are picked at the start and are **never** rewards. Only gear is.

## 1. The loop
✅ A medal gives two things: **trophies** (kept forever; they raise the rider level) and **Flakes** (a currency you spend). Flakes buy **boxes**. Each box gives **one item**, and the item shows the **set** it belongs to ("Galaxy set: 3 of 7"). A rider who wears a whole set gets that set's **background** behind their avatar.

```
medal ──► trophies ──► rider level ──► level-up reward (box or wildcard)
      └─► Flakes ─┬──► box (Snow / Peak / Summit) ──► one new item ──► set progress ──► set background
                  └──► shop (standard items only, 100) ─┘
```

Why this shape: medals measure skill, so all progress comes from skill (design principle: status is earned). Flakes and box prices give us three knobs to shape the progress curve. Boxes are cosmetic, so their randomness never touches a race result (principle 17).
- The first draft gave a fixed, visible item per medal. The user chose currency and boxes instead, because then the progress curve is set by three numbers (Flakes per medal, box price, box odds) instead of by hand for every map.
- Trophies and Flakes are two things on purpose. Trophies feel like an achievement, and spending them would feel like deleting one. Flakes are money, made to be spent.

## 2. Medals
- ✅ Four medals per map: **bronze, silver, gold, Platinum**. Platinum is the GDD's secret "dev" time (GDD §6), renamed for players. It sits near the best run that is possible (the perfect bot profile) and stays hidden until the player has gold. Not "Legend", which clashes with the legendary rarity.
- ✅ A medal pays trophies and Flakes **once**, the first time it is won. An upgrade (bronze to gold) pays the difference. Replaying an easy map pays nothing, so total campaign income is fixed and known.

| Medal | Trophies | Flakes, Academy map | Flakes, chapter map |
|---|---|---|---|
| bronze | 1 | 10 | 15 |
| silver | +1 | +15 | +25 |
| gold | +1 | +25 | +40 |
| Platinum | +2 | +50 | +80 |
| **all four** | **5** | **100** | **160** |

## 3. Campaign structure (v1)
- ✅ **Academy:** about 12–16 maps (14 used for planning), one technique each.
- ✅ **Chapters:** combination maps, 8 per chapter, as many chapters as we make. Planning number for v1: Academy + 2 chapters = **30 maps**.
- ✅ **Rewards do not come straight from medals.** Medals give trophies and Flakes, and the boxes give items.
- ✅ **The v1 content is not all of the game, and nobody earns every reward in v1.** That is intended (user decision). The **v1 promise**: every **standard and rare set** can be completed in v1. Legendary sets are the long run, finished with later chapters, the daily map and competition.

v1 income: 150 trophies and 3,960 Flakes in total. All gold (no Platinum) is 90 trophies and 1,980 Flakes.

## 4. Boxes
✅ Three boxes. A dearer box never gives a standard item. Legendary stays rare.

| Box | Price (Flakes) | Unlocks | standard | rare | legendary |
|---|---|---|---|---|---|
| **Snow** | 50 | from the start (the first one is a gift after map 1) | 85% | 15% | 0% |
| **Peak** | **120** | after 5 gold medals | 0% | 95% | 5% |
| **Summit** | 300 | after every Academy map has gold | 0% | 75% | 25% |

- Why the floors and locks: the user's rule is that a dearer box you saved for never gives a standard item. Snow has no legendary, so luck in the cheap box never gives one early. Summit waits for the whole Academy at gold; otherwise a player could save 300 Flakes after about 1.5 h and get a legendary far too early.
- ✅ **No duplicates.** A box first rolls the rarity, then draws only from items the player doesn't own.
- ✅ **Pity:** the 8th Summit box without a legendary gives a legendary.
- ✅ **Odds are shown** on the box screen.
- ✅ **Never sold for real money.** Paid loot boxes are restricted by law in some countries, and they would weaken "status comes from skill".
- 💡 Peak was 150 in the chat. The simulation (§9) shows 150 keeps the v1 promise for about 92% of completionists, and 120 for about 99%. So **120** is the proposed price.
- ❓ An empty tier: if a box rolls a rarity whose pool is empty, it refunds its price. Proposed; check when the pools get small.
- ✅ **Two-step reveal.** An opened box first shows the rarity colour (standard, rare, legendary), then the item, its set and the set progress. The first piece of a set is the discovery moment (§5a).

## 4a. The shop (direct purchase)
- ✅ **Any standard item can be bought directly for 100 Flakes.** That is 2× a Snow box; a standard item from Snow boxes costs about 59 Flakes on average, so boxes stay the better deal and the shop is for the item you want.
- ✅ **What the shop shows:**
  - every **loose** standard item (not in any set), always;
  - the **standard pieces of every set the player has discovered**, always.
  - Pieces of undiscovered sets are never shown.
- ✅ **Rare and legendary are never sold directly.** Rare comes from Peak and Summit, the last-piece rule and wildcards; legendary from Summit, Peak at 5% and wildcards.
- ✅ **A fixed shop, no daily rotation** (user decision 2026-12-07). A rotating shop would hide the item a player wants on the day they want it, and its main use elsewhere is pressure to spend real money, which we don't have.
- ✅ **Try on before you buy.** In the shop and the Locker, the player can wear any item on trial and see the portrait. For the last piece of a set, they also see the set background.
- Simulated (§9): at 100, buying only the last few standard set pieces cuts the unlucky players' wait for their standard sets by about 2 h, and changes nothing for legendary. At 200 it hurts, because Flakes spent there are missing from Peak.

## 5. Sets
- ✅ **One item per slot** in a set, so a set can always be worn as a whole.
- ✅ **A set has a style.** **Mountain:** helmet, jacket, ski pants. **Street:** beanie, hoodie, baggy cargo. The hoodie goes with baggy cargo.
- ✅ **Set slots:**
  - Standard and rare sets: `head`, `top`, `bottom`, `gloves`, `boots` (5).
  - Legendary sets add matching `skis` and `poles` (7).
- ✅ **Outside sets:** `goggles` (loose items only), `neck` (no new neck items for now; it hides the beard), and skis and poles outside legendary sets.
- ✅ **Mixed legendary sets:** in a legendary set, `top`, `bottom` and `skis` are legendary, and `head`, `gloves`, `boots` and `poles` are rare. So a legendary set needs 3 legendary drops, not 7. With all 7 legendary, one set would take about 5 hours of Platinum medals alone; the mixed rule keeps legendary for the pieces seen from far away.
- ✅ **Set bonus = the set's background.** It shows behind the avatar **everywhere the avatar is shown** (leaderboard, ghosts, results, the Locker) while the rider wears the whole set. The Locker shows a small portrait preview: "how others see you".
- ✅ **A set's item list is frozen once it ships.** A new slot (a new accessory) only joins **new** sets, so nobody's finished set turns incomplete.
- ✅ **Helping players close sets:**
  - **Set focus:** when a box draws within a rarity, it picks from sets the player has started 80% of the time (simulated value; the chat proposed 60%).
  - **Last piece:** if a set is one item short at the rolled rarity, the box gives that item. The rarity roll is unchanged, so this never makes legendary more likely.
  - **Wildcards:** a token that becomes any item of its rarity, chosen by the player. They come from level-ups (§6).
  - **The shop:** the standard pieces of a discovered set can be bought (§4a).
- ❌ No trading between players.

### 5a. Hidden sets
- ✅ **A set stays hidden until its first piece drops from a box.** Then: "New set discovered: Galaxy, 1 / 7", with a preview of the background the player gets when the set is complete.
- ✅ **The Locker shows how many sets are still to discover**, as closed cards ("4 sets to discover"), with no names or pictures.
- ✅ **Seen on someone else, still hidden.** A rider on the leaderboard can wear a set the viewer hasn't discovered. Tapping the portrait shows "Undiscovered set", so the player knows it exists and still finds it themselves.

### v1 sets
Counts come from the kit catalogue on 2026-12-07.

| Set | Rarity | Style | Pieces | In the kit now | To build |
|---|---|---|---|---|---|
| Galaxy | legendary | Mountain | 7 | head, jacket, ski pants, boots, skis | gloves, poles |
| Inferno | legendary | Mountain | 7 | head (Flames), jacket, ski pants, skis | gloves, boots, poles |
| Zebra | rare | Street | 5 | head, hoodie, cargo (Night zebra), gloves | boots |
| Leopard | rare | Mountain | 5 | jacket, ski pants, gloves | head, boots |
| Checker | standard | Mountain | 5 | head, jacket, ski pants | gloves, boots |
| Bolt | standard | Mountain | 5 | jacket, ski pants | head, gloves, boots |
| Pixel camo | standard | Street | 5 | hoodie, cargo | head, gloves, boots |
| **Total** | | | **39** | **23** | **16 items + 7 backgrounds** |

Rarity changes in the catalogue: under the mixed rule, Galaxy head and Galaxy boots move from legendary to rare.
Saved for later sets: Aurora (legendary), Tiger, Retro 80s (rare), Arctic pixel, Dots (standard). Also the Galaxy, Inferno and Tiger hoodies; they are loose items until a Street set needs them.

### The item bank
- ✅ **An item = one colourway** in its slot's list. Jacket and hoodie have separate lists, so they are separate items. Why: counting shape × colour gives about 210 items, 78 of them skis (6 shapes × 13 colours), which inflates the bank without the player feeling they got something new.
- 💡 Where a colourway list is shared by shapes (`head`: helmet and beanie; `skis`: 6 shapes; `goggles`: 3 shapes), an item gives that colourway on every shape the player owns. Shapes (beanie, mitten, extra ski and goggle shapes) are loose standard items. Confirm when the bank is built.

| | standard | rare | legendary | total |
|---|---|---|---|---|
| Colourways in the kit now (all gear slots) | 64 | 28 | 13 | 105 |
| Minus starter items (15, both bodies) | 49 | 28 | 13 | 90 |
| v1 bank (+16 new set items, 2 legendary moved to rare) | 57 | 38 | 11 | **106** |

**Each new chapter** needs about **30 items**, about 20 of them new: 1 legendary set, 1 rare set, 1–2 standard sets, loose items and their backgrounds. It goes out as a kit drop.

## 6. Rider level
- Why levels, not collection milestones: the chat first proposed a wildcard at 25 / 50 / 75 % of the collection. Percentages drop every time a kit drop adds items (a player at 50% falls to 40%), and fixed item counts still tie the pace to box luck. The user proposed levels from trophies instead: the pace follows skill, and the level itself is a status symbol.
- ✅ **Every 10 trophies is a level.** The level shows next to the avatar (leaderboard, profile). It is cosmetic only, so it is an allowed exception to "XP and levels" in GDD §29, which was about levels that give power.
- ✅ **Level-up rewards:**

| Level | Reward |
|---|---|
| every level | a Snow box |
| 3, 6, 9, 12 | also a rare wildcard |
| 15 (every v1 medal, Platinum included) | also a legendary wildcard |

- 💡 After 15, the pattern repeats (a rare wildcard every 3rd level, a legendary wildcard every 15th), fed by the daily map and competition.

## 7. Pacing (v1, estimates)
Time per map: bronze about 2 min, silver about 5, gold about 15, Platinum about 45 (Academy maps a bit less, chapter maps more).

| Moment | About |
|---|---|
| First box (gift) | after map 1 |
| A box (Snow) while chasing gold | every 12–15 min |
| First rare | 15–20 min |
| Level 2 | 20–30 min |
| First full standard set | 1.5–2 h |
| Academy all gold, Summit opens (level 4) | 3 h |
| All gold in v1 (level 9) | 9 h |
| All Platinum in v1 (level 15) | 25 h |
| First legendary | median 11 h when saving for Summit right after the Academy (10%: 6 h); median 16 h for a completionist who finishes the rare sets first |

## 8. Later 💡
- **Daily map:** one map per day, **the same for everyone** (seed = date), built from map pieces that have already passed the bot checks. Bots check that every gate can be passed and set the four medal times before the map goes live. It has its own daily leaderboard and pays like a chapter map, up to 160 Flakes and 5 trophies a day. That is about one Summit box every 2 days and one level every 2 days. It needs an exception to GDD §29 ("not endless, not per player: one daily map for everyone"). It is a later build project. The alternatives are a hand-made map of the week, or player maps (an editor, GDD §31).
- **6-player challenges:**
  - Riders never collide, so "realtime" means **live ghosts** (state samples, as GDD §19), with no shared physics.
  - Build the async version first: 6 players, one map, a time window, riding against the others' ghosts. Then realtime if the platform can stream positions at 10–20 Hz (to ask the platform AI).
  - Rewards: Flakes by place (for example 60 / 40 / 30 / 15 / 15 / 15) with a daily cap, trophies by place, and **season sets and backgrounds** by league rank. These are never in boxes or the campaign; they are the top status symbol.
  - Times that pay rewards need server checks (GDD §31). Determinism lets the server replay the inputs.
- New accessory slots (the user plans more). They follow the frozen-set rule in §5.

## 9. Simulation (`rewards-sim.mjs`)
The simulation runs 5,000 completionist players through all 30 v1 maps, with level-up rewards and the box rules above. The player buys Snow until the standard sets are done, then Peak until the rare set pieces are done, then Summit. The defaults are the decided model: Peak 120, set focus 80%, and a direct purchase at 100 for the last 5 standard set pieces.

**How to run:** `node docs/rider-look/rewards-sim.mjs`. Environment variables change one knob each: `PK` (Peak price), `FO` (set focus, 0..1), `SF=1` (draw set items before loose items), `DB` (direct price of a standard item, `0` = no shop), `DL` (buy directly when this many standard set pieces are left). For example `PK=150 DB=0 node docs/rider-look/rewards-sim.mjs`. It prints averages over 5,000 players: items owned by rarity (`std`, `rare`, `leg`), `allSR` (share who finish every standard and rare set), `legSets` (legendary sets done, average), first legendary in hours (`firstLegMedianH`, 10% and 90%), standard sets done in hours (median and slowest 10%), final level and hours. With the defaults on 2026-12-08: `allSR` 0.990, `leg` 2.49, `legSets` 0.20, first legendary median 15.2 h, standard sets done 4.1 h (slowest 10%: 5.7 h).

**Limits:** the hours come from the pacing estimates in §7, not from play data. The item pool is hard-coded in `pool()` and `sets` (57 / 38 / 11 earnable items and the 7 v1 sets). When the starter pack and the rarities are decided, update those counts and run it again before any price is changed. The model is a completionist; it does not simulate a player who stops early or buys loose items.

Without the shop:

| Peak price | Set focus | Every standard and rare set done | Legendary items (average) | A legendary set done | First legendary (median) |
|---|---|---|---|---|---|
| 150 | 80% | 92% | 2.2 | 12% | 19 h |
| 120 | 80% | 99% | 2.5 | 19% | 16.5 h |

Direct purchase of standard items (Peak 120):

| Direct price | Bought when | Standard sets done: median | Standard sets done: slowest 10% | Every standard and rare set done | First legendary (median) |
|---|---|---|---|---|---|
| none | – | 4.7 h | 7.7 h | 99% | 16.5 h |
| **100** | **last 5 pieces** | **4.1 h** | **5.7 h** | **99%** | **15 h** |
| 150 | last 5 pieces | 4.7 h | 6.7 h | 97% | 16.5 h |
| 200 | last 5 pieces | 5.5 h | 8.3 h | 95% | 18 h |
| 100 | every piece | 4.2 h | 4.6 h | 98% | 15 h |

A player who buys every standard piece directly finishes sets as fast, but ends v1 with fewer items (about 24 standard instead of 35). That is a fair trade: choice instead of surprise.

Without the set-completing spend order (Summit as soon as it opens), only 5–14% finish every standard and rare set. The **last-piece rule and rare wildcards matter**, and the Locker should show which box fits a set ("Peak finishes Zebra").

## 10. What this means for other work
- **Kit catalogue:** for each colourway, add `set` and its `rarity`, and mark starter items. Add a `SETS` export: name, rarity, style, slots and items, background. Add a background (backdrop) per set, built in the Character Studio like gear. Then the Locker can show set progress with no glue.
- **Maps:** every map needs four medal times (bronze, silver, gold, Platinum), set from the bot profiles. Each map is tagged Academy or a chapter number, which sets its payout (§2).
- **Menus:**
  - Results screen: medal, trophies and Flakes gained.
  - Level-up screen.
  - Box screen: 3 boxes, prices, odds, lock reasons, pity counter.
  - Box opening: two-step reveal, the set-discovery moment.
  - Shop: loose standard items and the standard pieces of discovered sets, with try-on.
  - Locker: collection count, set progress, closed cards for undiscovered sets, set backgrounds, wildcard redeem, portrait preview.
- **Player entity (profile):** a new data record, a sketch:
  ```json
  { "format": "swish-run.profile/v1",
    "level": 4, "trophies": 42, "flakes": 130,
    "medals": { "<mapId>": { "medal": "gold", "bestMs": 31240 } },
    "items": ["top/jacket/Zebra", "..."], "setsDiscovered": ["zebra"], "wildcards": { "rare": 1, "legendary": 0 },
    "boxes": { "opened": { "snow": 12, "peak": 2, "summit": 0 }, "summitSinceLegendary": 0 },
    "loadout": { "...": "swish-run.loadout/v1" } }
  ```
  Later it is stored on the platform and checked on the server, so trophies and Flakes are trusted.
- **GDD:**
  - §6: the 4th medal is decided and named Platinum.
  - §29: the cosmetic rider level and the daily map are exceptions.
  - `character-system.md` §2: "Where status comes from" is now answered here.

  Done 2026-12-08.

## 11. Lessons from other games
Researched 2026-12-07. These are general lessons; we copy no game's content.
- **A shop where the last items are out of reach frustrates players.** In one platformer's costume shop (Sackboy: A Big Adventure), the shop opens after the first level, and its currency comes from levels and mini-games. Players can try on outfits and paint costume pieces. Prices are high, though: a fan guide says even a second full playthrough may not pay for the last items, so players looked for farming tricks.
  - For us: keep the v1 promise reachable (§9: 99%), and keep try-on.
- **Show exactly what a player pays for.** In 2019 Rocket League replaced paid random crates with blueprints (the exact item, at a set price) and a rotating item shop. That cut the randomness complaints; the backlash was about prices.
  - For us: the shop shows the exact item, and randomness lives only in boxes. We chose no rotation (§4a).
- **No randomness at all is boring.** In 2022 Brawl Stars removed its random boxes for a fixed reward track, to be "more fair and predictable". Many players said opening boxes was the fun part. Daily players kept falling, and random drops came back in 2023.
  - For us: keep **both**, random boxes for excitement and the shop, wildcards and last-piece rule for fairness. This is the model above.

Sources: [TheGamer: Sackboy Collectabells](https://www.thegamer.com/sackboy-a-big-adventure-collectabells-guide/), [Yekbot: Sackboy Collectabell farming](https://www.yekbot.com/sackboy-a-big-adventure-the-collectabell-farming-guide/), [PC Gamer: Rocket League Item Shop](https://www.pcgamer.com/heres-how-the-rocket-league-item-shop-works/), [Engadget: Rocket League blueprints](https://engadget.com/2019/10/01/rocket-league-loot-crate-replacement-blueprints-credits-cosmetics), [Game Developer: Brawl Stars removes loot boxes](https://gamedeveloper.com/business/supercell-pulls-loot-boxes-from-brawl-stars-in-favor-of-deterministic-rewards-), [Deconstructor of Fun: why it failed](https://www.deconstructoroffun.com/blog/why-removing-loot-boxes-in-brawlstars-failed), [Mobilegamer.biz: Brawl Stars comeback](https://mobilegamer.biz/supercell-explains-brawl-stars-big-comeback-from-an-all-time-low-to-8-8x-revenue/).

## 12. Set bank (candidates, 2026-12-07)
💡 A pool of set ideas to pick from. v1 takes 7 sets (§5), and each later chapter takes 1 legendary, 1 rare and 1–2 standard sets. **The rarities here are Claude's proposals; the user reviews them next.** Colours follow the kit rules: a top's or pants' main solid colour is never white, red or blue; prints count as flat colour.

**Cost:** a new colourway on an existing shape is one line in `catalog.js` plus a studio check (front, back, portrait; man and woman). A new print type is shader work in `paint.js`. A new shape is geometry work in `parts.js`, the most expensive. Nothing below needs a new shape. Each set also needs its background, which is built once as a system, then each one is data. The real limit is telling sets apart: every set must read differently in a 64 px portrait.

Pieces: standard and rare sets have head, top, bottom, gloves and boots; legendary sets add skis and poles (§5). "Have" counts pieces already in the kit.

### From existing prints and colours

| # | Set | Rarity | Style | Look (print, main colours) | Have | To build |
|---|---|---|---|---|---|---|
| 8 | Mustard street | standard | Street | Mustard/charcoal hoodie, Sand cargo, Charcoal knit beanie, Tan leather gloves | 4 | boots (mustard `#e3a72f`, charcoal buckle) |
| 9 | Arctic pixel | standard | Mountain | `PT.arctic` grey pixel camo | 2 (jacket, ski pants) | head, gloves, boots |
| 10 | Bubblegum dots | standard | Mountain | `PT.dots` pink, cream, plum | 2 (jacket, ski pants) | head, gloves, boots |
| 11 | Forest camo | standard | Street | `PT.camoForest` | 1 (cargo; moves rare → standard) | head, hoodie, gloves, boots |
| 12 | Glacier | standard | Mountain | plain cool grey `#8f9aa6` with teal `#1d9ea0` trim | 1 (Glacier grey ski pants) | head, jacket, gloves, boots |
| 13 | Desert camo | standard | Street | camo `#c8ad7f` / `#8f7550` / `#e3d2a8` / `#5e4a33` | 0 | all 5 |
| 14 | Lumberjack | standard | Street | big checker, dark green `#1f4a33` and black, mustard trim | 0 | all 5 |
| 15 | Tiger | rare | Mountain | `PT.tiger` | 2 (jacket, ski pants) | head, gloves, boots |
| 16 | Retro 80s | rare | Mountain | `PT.retro` | 2 (jacket, ski pants) | head, gloves, boots |
| 17 | Snow camo | rare | Mountain | `PT.camoSnow` | 1 (ski pants) | head, jacket, gloves, boots |
| 18 | Sunset | rare | Mountain | fade orange `#ff8a2a` → pink `#e8406e` → violet `#6b3fc4` | 0 | all 5 |
| 19 | White tiger | rare | Street | tiger print, grey `#c9ced6` and black | 0 | all 5 |
| 20 | Aurora | legendary | Mountain | `PT.aurora` teal → violet → pink | 2 (jacket, ski pants) | skis; head, gloves, boots, poles (rare) |
| 21 | Snow leopard | legendary | Mountain | leopard print, pale grey `#d5d9de`, charcoal, slate | 0 | all 7 |
| 22 | Champion | legendary | Mountain | black `#1f2228` and gold `#e3b23c` | 5 (Night gold jacket and Gold rush skis move rare → legendary; Gold head, boots, poles) | ski pants, gloves |
| 23 | Chrome | legendary | Mountain | silver `#c9d0da`, gunmetal `#5d6470`, black | 1 (Chrome poles) | 6 |

### New prints (shader work, very much "ours")

| # | Set | Rarity | Style | Print idea | To build |
|---|---|---|---|---|---|
| 24 | Topo | legendary | Mountain | contour lines of a mountain map, dark slate with lime lines | print + 7 |
| 25 | Glitch | legendary | Street | shifted pixel bands, night `#14122a`, teal `#2fd0c0`, pink `#ff4fa0` | print + 7 |
| 26 | Snowflake | rare | Street | snowflakes on charcoal navy `#2a2f3a` (ties to Flakes) | print + 5 |
| 27 | Aztec | rare | Mountain | stepped triangles, terracotta `#b8582a`, black, sand | print + 5 |

### Proposed use

| When | legendary | rare | standard |
|---|---|---|---|
| v1 (§5) | Galaxy, Inferno | Zebra, Leopard | Checker, Bolt, Pixel camo |
| Chapter 3 | Aurora | Tiger | Arctic pixel, Mustard street |
| Chapter 4 | Snow leopard | Retro 80s | Bubblegum dots, Forest camo |
| Chapter 5 | Glitch | Sunset | Glacier, Lumberjack |
| Chapter 6 | Topo | White tiger | Desert camo |
| Spare | – | Snow camo, Snowflake, Aztec | – |
| Competition seasons (never in boxes, §8) | Champion, Chrome | – | – |

**Totals:**
- Sets 8–27: about 89 new items (65 from existing prints, 24 on new prints), 4 new prints and 20 backgrounds.
- With v1, that is 27 sets: about 6 chapters of content, plus 2 season sets.
- Rarity moves in the catalogue: Forest camo cargo rare → standard; Night gold jacket and Gold rush skis rare → legendary (Champion).
