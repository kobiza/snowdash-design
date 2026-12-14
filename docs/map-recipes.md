# Map Recipes: Every Map Comes with Its Rule

Lessons for building maps and the catalog of all maps: [`map-building.md`](map-building.md).

Status: **draft for discussion** (2026-12-06). Nothing here is built yet. No build prompt until the user asks for one.

## 1. Why
The pro-rides session ([`pro-rides.md`](pro-rides.md)) looked for the fastest inputs per segment by search (thousands of simulations, then timing refinement). That shows what the physics rewards, but not what the map was built to teach. On Rollers the result was "crouch almost the whole way, flick up on each backside", which isn't the intended rhythm. The user's own experience matches: on the roller maps it didn't seem to matter where they crouched.

The user's direction (2026-12-06):
- Every map comes with its **recipe**: the expected way to ride it, derived from the map's structure, not found by trial and error.
- A recipe is a set of **general rules relative to the terrain and the rider** ("crouch ~0.4 s before the top of the up face"), not a list of seconds. The exact ticks change with character, environment and speed; the rule doesn't.
- In-game indications of the rule (crest markers, release cues) may come later. **For now: development only**, the rule isn't shown to the player.

## 2. A recipe rule
| Part | Meaning | Example (roller) |
|---|---|---|
| **Trigger** | What on the terrain or gate, relative to the rider, starts the action. Measured in time at the current speed, or in metres | Next crest 0.4–0.6 s ahead |
| **Action** | `turn` left/right, `crouch`, or release | Crouch and hold |
| **End** | What ends the action | Release 0.10–0.15 s after the crest (1–2 m down the backside) |
| **Window** | How early/late the action may be and still count as "doing it right" | Release 0.0–0.37 s after the crest (pump window) |
| **Expected outcome** | What a correct execution produces, as measurable events and numbers | No takeoff; `extend` = `terrainPump`; +~1.4 m/s per roller |

Rules come from [`technique.md`](technique.md) §2–3 (crouch / extend / air) and from the turning goals in [`feel-goals.md`](feel-goals.md). A map uses one rule (skill maps) or a short sequence of rules (combo maps).

## 3. What a map must prove (map validity)
A map is valid only if all of these hold, for every built-in character and the map's default environment:
1. **The recipe beats the alternatives by a clear margin.** Alternatives: no input; the action held the whole time; the action at the wrong moment (too early, too late, reversed). Margin per map (to agree), e.g. ≥ 0.3 s or ≥ 1 m/s of exit speed.
2. **The window is human-sized.** The recipe still wins when executed with a timing error a skilled human makes (±0.1 s start, release by eye). Proposed minimum window: 0.15 s.
3. **The expected outcome shows in the run log** (the event and the number in the rule's "Expected outcome"), so a test can check it.
4. **Mistakes have a visible cost** and are recoverable: a wrong action costs speed or a gate, not a crash, on skill maps.

If the recipe doesn't win, that's a finding about the map or the physics, never a reason to search for a different recipe.

## 4. The recipe player
A deterministic player that executes a map's rules on the ride as it happens (it reads where the rider is, the speed, and the terrain ahead), so it adapts to any character and environment without search. Variants with human limits (reaction delay, timing spread, release by eye; the levels in `players/level-ride.js`) measure how forgiving the window is.

**Decided (user, 2026-12-06): start as agent code in `players/`, move it into the game once the method works.**
- **Agent code first:** no build. Speed is fine for a rule player: one decision per feature (crest, lip, gate), each a `simulate` from the spawn (5–10 ms), so about a second per ride and minutes for hundreds of rides. Only search is slow (thousands of candidates per segment, as in `pro-rides.md`). On the Berms map use `simulate` while riding: `scenario.run` there takes ~2 s per ride.
- **In the game later:** a bot that takes the map's declared rules, so the map, the bot and later the cues share one definition, and it runs in run specs across every character. Needs a build prompt once the agent version has proven the rules. The built-in L2/L3 bots are close, but their rules aren't the map's recipe (e.g. L2 doesn't pump on small rollers at speed, `pro-rides.md` findings).

## 5. A new map set: one skill per map, then combos
The existing maps (Slalom ladder, Tempo ladder, Arc track, Rollers, Jumps & landings, Berms) stay as **physics ladders**: they measure limits (carve radius vs speed, takeoff speed vs roller height). The new set is **skill maps**: each teaches and tests one rule, built so the rule is the clear way to ride it.

| # | Map | Skill | Recipe rule (draft) | Success looks like | Must beat |
|---|---|---|---|---|---|
| 1 | **Carve** | A held press is an arc | Start the press when the line to the next marker needs it; hold for the arc; release when the skis point at the exit | Carve ≥ 0.85 the whole arc, no skid, speed kept | Tapping, over-holding (skid) |
| 2 | **Rhythm** | Linked turns | Start each turn ~0.2–0.4 s before the gate (by speed and offset); one hold per turn | All gates, passing near the pole, no skid | Turning at the gate (late, wide line) |
| 3 | **Pump** | Down on the way up, up on the way down | Crouch in the second half of the up face (≥ 0.4 s before the crest); hold over the crest; release just after it | No takeoff, a `terrainPump` on every roller, speed rises | No input, holding the whole way, releasing on the crest (pop) |
| 4 | **Absorb** | Don't fly off a crest | Crouch before the crest; don't release until it's behind you | No takeoff (`absorbCrest`) | No input (takes off and lands on the next up face) |
| 5 | **Pop** | Height from the lip | Crouch ~0.5 s before the lip; release at the lip (±0.12 s) | Extra height, landing on the landing slope | No pop (lands short), early release |
| 6 | **Land** | Absorb the impact, pump the landing | Crouch ≥ 0.15 s before touchdown; on a downslope ≥ 8°, release just after it | Absorbed landing, no crash, speed kept | Landing standing (hard impact or crash) |
| 7 | **Tuck** | Speed on a straight, at a steering cost | Hold the crouch on straights; release before a turn | Higher speed at the end of the straight; the turn still made | Standing (slower), tucking through the turn (misses it) |
| 8 | **Berm** | Banked turn line | Enter high; carve along the wall; drop low on the exit (crouch over the exit lip so it doesn't launch you) | All gates, speed out ≥ speed in, no takeoff | Flat line through the berm, standing at the exit |
| 9+ | **Combos** | Two rules in a row, then full courses | E.g. Pump then Pop, Rhythm into a Berm | Each rule's outcome | — |

Each skill map should vary one thing per segment (speed, or feature size) so the recipe's timing visibly changes while the rule stays the same.

## 6. Decision needed first: one button for tuck, absorb and pump

**Status (user, 2026-12-06): not critical, parked.** The free tuck only matters on maps without turns; on gate maps it costs steering (×0.45). Run 2 showed that the Pump recipe beats "hold all" even with the tuck off, so it doesn't block the Pump map.
Today crouch is at once the **tuck** (40% less air drag while held), the **absorb** (hold over a crest) and the **pump** (release on a backside). Two of the three say "hold", so holding all the time wins, and rule 3 (Pump) can't be tested cleanly. Measured on Rollers v20-h0.75: no input 7.73 s, hold the whole way 7.07 s, hold plus a release on each backside 6.40 s: most of the gain comes from just holding.

Options (to decide with numbers before building the Pump map):
1. **Tuck only after a long hold** (e.g. > 1 s): short crouches are absorb/pump only.
2. **Tuck only on smooth terrain** (no crest within sight).
3. **Weaker tuck** (`tuckDragMult` closer to 1).
4. **A separate tuck control.**
5. **Keep it, and accept** that on rollers the skill is "when to flick up", not "when to go down".

## 7. Next steps (proposed)
1. User decisions: one skill per map (§5, drafted that way), the tuck question (§6, after the measurement in step 2). Where the recipe player lives: decided (§4).
2. Measure on the existing Rollers map with the recipe rule as written (no search): recipe vs no input vs hold vs wrong timing, and the window width. That shows how far today's physics is from §3, and which §6 option to try.
3. Then write the skill-map cards in full (geometry, segments, expected numbers), and only then a build prompt.

## 8. Run 1: the Pump rule on the existing Rollers map (2026-12-06)
Build **phase-1r** (simCode `e490620e`, math `6d935606`), Rollers `aa0f3e72`, Built-in defaults (1r promoted cap 1.05 / ramp 0.15 / overturn 100), character Base. Player: [`players/recipe-ride.js`](players/recipe-ride.js), no search. Crests from the map's roller feature (crest k at z0 + 22.5·(k + ½)), checked against the rider's height. Rule as in §2: crouch 0.5 s before each crest (not before the trough), release 0.12 s after it, stand between rollers. 126 rides in ~30 s. Inputs, hashes and numbers of every ride: [`recipe-runs-rollers-01.json`](recipe-runs-rollers-01.json).

**Recipe vs the alternatives** (time; "to" = takeoffs). "T1" = the same with the tuck switched off (`tuckDragMult` 1), to separate tuck from pump (§6 option 3):

| Segment | No input | Hold all | Recipe | Pumps | Winner | T1: hold | T1: recipe | T1 winner |
|---|---|---|---|---|---|---|---|---|
| v12-h0.75 | 12.74 s | 11.68 s | 12.48 s | 1/5 | **hold** | 12.74 s | 12.74 s | **tie** |
| v12-h1.5 | 13.03 s | 11.93 s | 11.55 s (3 to) | 5/5 | **recipe** | 13.03 s | 11.83 s (1 to) | **recipe** |
| v12-h2.5 | 13.43 s (4 to) | 12.43 s | 11.85 s (5 to) | 5/5 | **recipe** | 13.58 s | 12.02 s (5 to) | **recipe** |
| v16-h0.75 | 9.57 s | 8.76 s | 9.29 s | 0/5 | **hold** | 9.57 s | 9.57 s | **tie** |
| v16-h1.5 | 10.07 s (5 to) | 8.91 s | 8.87 s (5 to) | 5/5 | **tie** | 9.73 s | 9.18 s (5 to) | **recipe** |
| v16-h2.5 | **stopped** (1 to, **crash**) | 9.19 s | 9.48 s (5 to) | 5/5 | **hold** | 10.04 s | 9.69 s (5 to) | **recipe** |
| v20-h0.75 | 7.73 s (5 to) | 7.07 s | 6.73 s (1 to) | 5/5 | **recipe** | 7.73 s | 6.96 s | **recipe** |
| v20-h1.5 | 8.93 s (5 to) | 7.17 s | 7.5 s (5 to) | 5/5 | **hold** | 7.83 s | 7.78 s (5 to) | **tie** |
| v20-h2.5 | 13.48 s (2 to, **crash**) | 8.57 s (2 to) | 13.01 s (3 to, **crash**) | 2/4 | **hold** | 9.34 s (1 to) | 12.98 s (3 to, **crash**) | **hold** |

**Timing window** (release time relative to the crest, s; a cell "wins" if it beats hold-all by > 0.05 s):

| Segment | −0.15 | 0 | +0.05 | +0.12 | +0.2 | +0.3 | +0.45 | Beats hold at |
|---|---|---|---|---|---|---|---|---|
| v12-h0.75 | 10.79 s | 11.4 s | 11.86 s | 12.48 s | 12.45 s | 12.41 s | 12.34 s | -0.15, 0 |
| v12-h1.5 | 13.86 s (4 to) | 10.86 s (4 to) | 11.02 s (3 to) | 11.55 s (3 to) | 12.32 s | 12.72 s | 12.66 s | 0, 0.05, 0.12 |
| v12-h2.5 | 16 s (5 to) | 12.22 s (5 to) | 11.56 s (5 to) | 11.85 s (5 to) | 12.3 s (3 to) | 13.29 s | 13.25 s | 0, 0.05, 0.12, 0.2 |
| v16-h0.75 | 9.41 s | 9.34 s | 9.32 s | 9.29 s | 9.25 s | 9.21 s | 9.15 s | none |
| v16-h1.5 | 9.68 s (5 to) | 8.86 s (5 to) | 8.73 s (5 to) | 8.87 s (5 to) | 9.31 s | 9.38 s | 9.32 s | 0.05 |
| v16-h2.5 | **stopped** (1 to, **crash**) | 10.38 s (5 to) | 9.53 s (5 to) | 9.48 s (5 to) | 9.36 s (2 to) | 9.71 s | 9.65 s | none |
| v20-h0.75 | 7.58 s (5 to) | 7.38 s (5 to) | 6.97 s (5 to) | 6.73 s (1 to) | 6.76 s | 7.03 s | 7.28 s | 0.05, 0.12, 0.2 |
| v20-h1.5 | 8.33 s (5 to) | 7.82 s (5 to) | 7.55 s (5 to) | 7.5 s (5 to) | 7.51 s | 7.47 s | 7.4 s | none |
| v20-h2.5 | 12.29 s (3 to, **crash**) | 9.18 s (5 to) | 12.88 s (3 to, **crash**) | 13.01 s (3 to, **crash**) | 13.12 s (2 to, **crash**) | 13.13 s (1 to, **crash**) | 13.11 s (1 to, **crash**) | none |

**What it shows**
1. **With today's tuck, holding the crouch all the way beats the recipe on 5 of 9 segments** (v12-h0.75, v16-h0.75, v16-h2.5, v20-h1.5, v20-h2.5). The recipe wins clearly only on v12-h1.5, v12-h2.5 and v20-h0.75. The rule the map is meant to teach isn't the best way to ride most of it: this matches "it doesn't matter where I crouch".
2. **With the tuck off, the recipe wins on 5 of 9** and ties on the 0.75 m rollers at 12 and 16 m/s (there, crouching does nothing at all without the tuck). So the tuck is what makes "hold everything" win: §6 is the first thing to fix for a Pump map.
3. **On 0.75 m rollers at 12–16 m/s a release after the crest never pumps** (every extend scores `none`). On v12-h0.75 a release **0.15 s before** the geometric crest pumps 5/5 and is the fastest ride (10.79 s). On a downhill slope a small roller's surface already falls away before its crest, so the game's "backside" starts earlier than the crest. **The rule's trigger must use the game's own feature definition** (where the surface starts dropping), not the geometric crest. `technique.md` §2.1 ("release just after the top") is wrong for small rollers.
4. **The recipe still flies on 1.5 m and 2.5 m rollers** (3–5 takeoffs), and none of those landings is absorbed: the release right after the crest drops the absorb, so the rider takes off on the backside standing. Hold-all stays on the snow there. "Pump" and "stay on the snow" conflict on tall rollers.
5. **v20-h2.5 isn't a pump cell:** the recipe crashes (impact 11.9 > 8.5 standing); only holding the crouch survives. At 20 m/s on 2.5 m the skill is "absorb and land", not pump.
6. **Where the recipe works, the window is human-sized:** v12-h1.5 beats hold for releases from 0 to +0.12 s, v20-h0.75 from +0.05 to +0.2 s (about 0.15–0.2 s wide).

**Watch** (the recipe, with "hold all" as the ghost unless noted):
- [v12-h1.5: recipe beats hold (11.55 vs 11.93 s), 5 pumps but 3 takeoffs](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_5VTO2-DMBD-K8hTK0Fq8wiBsVPnriiD4x7FimMiY2iqKP-9dxTUKqhqspnv7nv4zpzZXts3VrJOgZVOtyz8OZZnVrfuID3VP3TXRK63q7n8NAhs1kR2oKJBxFEjVlnkwPCViLHmtTfwd_lo5Ce4sT5DB3kk12_R1hhwHaKN7BoEpOR1AnnMLpgR3g9gKdgsjH2qkU4qP2ruZAcIgR20a-3Ui_LBG9SyN57aW1vrd_Kz8kA5n3ttfKTt3EPegzQ9dNh0Qdd2AIeh6Qtvbo89tpRVJUIe8m1YxesYTwJPSZJNWLrJJyxbz3055xOW5-mEFXzmFvnMFbzIJlCI9WZEtyGzradE1RkHrPasJFvm4UQ3fB2HFogyUK7tVRM88FVaBF2wA1wlBL4BrEDnH3GKswClXQrgVgCHGNBqUEDWONgf_i86XfGKHv_2z_g__jSZpcDN_jTOK3pylz9tYSlwsz-t7oqe3jV_2vhS4Gb_8Zlc8bO7Aoyva6nwXwJ8i3A6gkJWtcU_otZWmpfvn7XYrHNVpwm7fAHlFWdvYwQAAA&at=0&compare=H4sIAAAAAAAC_3WPzW6DMBCEXwX5DCmmbSpxTC99B8Rha5bYilkj_5BUiHfvugX11Itl73ye2VnFzdAgWhEUEnjjRPl3bVcxOj9BzPrdBF35RKdDflokwyZ_9qiqRTaVlqfXSjs7sBBNtPiPNlv4Qs_i_p5gzmG_Xs5a9IGnGoLmAUA9PuNbIzZeDa8TUt7nsGROafCg4o_hJwTkEdJivKOdZftiwBGSjRl3NJprziOY8oaXZGysDB1Mzl7AJgwMbZzqFvS8cX5xYZoTI23XybIuZd-XglzMbLdyaXUTreT2-MjJ794lpQuNdiiixuLOhflkr43_4WNGxVjXs-9oCOzHXrmp4XyuX8T2DbhzAGygAQAA)
- [v20-h0.75: recipe beats hold (6.73 vs 7.07 s), the clearest pump cell](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_5VTwXKCMBD9FSandgZoIAKWY08998p4iLiUjDE4IVA7jv_eXYVqZabqLbx9-97mbdiztTIrlrO2BCOtaph_PuZ7VjV2Ix3Vv1RbB7Yz4Vh-6SMkK2q2UAZ9zIOah1kSWNA8jGIsOuU0_FPfavkN9kgYoY3cku9JttEabItoLdsaASl5JSCL2QGnhM8NGBrtVxmJZS2tLN1RdClbQAhMr2xjBjLqeyuoZKcd0RtTqU8yNHJDk751SrtAmZFD5r3UHbRIOqBt04PFqekLL2-2HVLyooh87vOFX0QixlOEp5inAxanIybEiIm5GLBZkg1YwkdeksUDlkbJgKXz2RFb-Mw0juYp9hhwuWY5mTIHO7rfxzEzL8q90jZdWXtPPEy413pLwF2C52rACrTuGUMcBWjWqQAuBTBCjzaDArLCWM_9l-3pxD9-yJ9ymQrc7U9hXrWLh_xpB1OBu_1pcVfts0v_WXbDn_Y9Fbjbnx7JVXvyxz-94U9vaypwyx9fIuy2UGJXscC_oVJG6vfTn7paLUGI6JUdfgBuPJacYgQAAA&at=0&compare=H4sIAAAAAAAC_3WPzW6DMBCEXwX5DCkkaog4tpe-A-KwNevYilkj_5BUiHfvuknaUy-WvfN5ZmcVF0Oj6ESQSOCNE-XftVuFcn6CmPWrCbryiXZP-WVpGDb5s0dZLfu60vWufa20syMr0USL_4mzhS_0rD7eE8w57u7mrEUfeKohaB4A1OqA7V5svByeJ6S80a8ng1KDBxl_HD8hII-QFuMdPWD2L0ZUkGzMuCNlzjmQYMo7viVjY2XoyeTwBWzCwNDGsW5BzyvnF3emOTHS9X1T1mUzDKUgFzPbr1xbXkTXcH-85eR375LUhUY7FlFjceXGfLLXxv_wNqNkrB_YVxkC-3HvfDoe1UkdWrF9A7xiZdujAQAA)
- [v16-h0.75: hold beats the recipe (8.76 vs 9.29 s), no extend pumps](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_5VTy26DMBD8FeRTK0HKszyOPfXcK8rBIUuwYgwyhqaK8u_dTaCJQGqSm5ndmVnPmiPbC7VlGesKUFyLhtnXY3ZkZaNrbqj-LbrK0b1aTeW3wcNmQWQNhTN4707lruLI0SDdledj0Qgj4Z96K_kP6HPDBNW8Jd-LbCMl6A7RincVApy7ZQCxz044JexqUDTanzI2FhXXvDBn0Q3vACFQg9CNGptR39pCyXtpqL1RpdiRoeI1TfrRC2kcoaYeMh-47KHDphPaNgNonJq-8PKq7bEly3PPdm13bedenOLJw5MfBSMWhBMW-v6IRV48YlHqjth7EoxYHMUjloTJiKX-xWNtM9UYmic_YsDFnmVkygwc6H5f58wsL7MK3fRFZb24q8i1OmsDuEuwTAVYgc68YoiTAM26FMClAEZo0WZQgJcY65V_Q6cLzuj-rX-Y3vGnXJYCD_tTmDN68JQ_7WAp8LA_LW5GD5_Kn_a9FHjYnx7JjB49dX96W0uBe_74EuHQQoGsfI1_QykUl5-XPzWBbRBHSchOv4LxEehiBAAA&at=0&compare=H4sIAAAAAAAC_3WPzW6DMBCEXwX5DCkUpZE4Npe-A-KwNUtsxayRf0iqiHfvbpO0p14se-fzzM5NnS2NqlNRI0GwXpV_1-6mJh9mSKJfbDRVyLR7yi9rw7CVzwF1tTZvlal3h31lvBtZSTY5_E9cHHxhYPXxnmGRuLubdw5D5KmBaHgAUE8tHl7VxsvhaUaSjX49GdQGAuj04_gJEXmEtNrg6QGzfzHiBNklwT1N9iSBBLPs-J6tS5WlJyPhK7iMkaGNY_2KgVeWF3emJTPS9X1T1mUzDKUin4Ttb1xbn1XXcH-8SvIx-KxNYdCNRTJYXLgxn-y18T-8LqgZ6wf2nSyB-7h3rvWIum33avsGs-OX8aMBAAA)
- [v12-h0.75: release 0.15 s before the crest (10.79 s, 5 pumps) vs the rule's 0.12 s after (ghost, 12.48 s, no pumps)](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_5VTwXKCMBD9FSandgZsgoDIsaeee2U8RFwkYwxMCNSO4793F9F2pNPqLbx97-3LbjiynTIblrG2ACOtqpn_fcyOrKztXjqqf6i2CmxnZpfySy-QrEhsoQh6EQYVny3iwIIO-EzEWHXKafiL0Gj5CXZgXLG9bKj12bnWGmyLaCXbCgEpeTmHRchOGBS2ezCU7uqNxKKSVhZucF3LFhAC0ytbm5GM_t4GStlpR_TalGpLDY3cU9bXTmkXKHPhUPNe6g5aJJ2wbd2Dxdj0hfc3TYeULM-Fz32-8vMwXuBJ0Gm5HLEoSUYs5umIJfFyxBb8ok2jcMTSNBoxwcWFKHhyZq58ZmpHifIjDrnYsYzaMgcHuuH7MDVPZF5h666ovCc-i7nXemvAhYLnKsAKtO4Zx3g1wLRTA9wL4BA92s0vBj_0dMcbffhQABrN1OD-ADTQG_38oQC0h6nB_QFoezf66KEAtPSpwf0BhqdyYxA_lGB4YVOHfyPgg4RDAwXK8hX-FqUyUr-df1mRxGWacmCnL12MdNNuBAAA&at=0&compare=H4sIAAAAAAAC_5VTy07DMBD8lcgnkJJixw2BHDlx5hr14LobYuE6leOEoqr_zq5pADUStDd7dmdmH_aBvRm3YRXrNTjlTcfSn2N1YE3ntypQ_N30beYHt5jCd6PAZENkDzobRZ61fFEWmQfLFyLHYDDBwh_xnVUf4GPCBG3Vjny_ZDtrwfeItqpvEVCKNxLKnB2xSnjdgqPSvpUxUbfKKx2i6Fr1gBC40fjOnZJRP9lAowYbKL1zjXklQ6e2VOnTYGzIjJtyyHxUdoAek45o243gsWq6YfNuN2BKVdci5SlfpXVelHgSeJJywpYPE1bc8xNWCnnCyhgl7FFOeYKLiSxE5EQ0lzKiq5S5LlBJ9QFnrN9YRb4swJ5afIljS0SVaN8Nuk1u-KLgSZ-sAdcJSWgBI9CHW5zjJEDlzgVwL4BTTGg5KKAanOwP_xedejyj57_9l4__-NNo5gIX-9M8z-jyqv7LeQPyCn_a3Rl9eZV_XPlc4eIC4js54xdXbSA-r7nCfxXgY4T9DjSy6hX-icY4ZZ-__muz0aXEH8uOn1_GGhloBAAA)
- [v12-h2.5: the recipe flies 5 times; hold stays on the snow](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_5VTTY-CMBD9K6Sn3QRcWkWF4572vFfioeIgjbWYUlg3xv--M1jiRrJZuZU38z46Uy7soMyOZawpwEirahbej9mFlbU9Skf1L9VUkW3NbCi_dRybFZEtFFHHRVSJWRJZ0PGMC6w55TT8XT5p-Q22rw_QUZ7I9SZaaw22QbSSTYWAlHE5h5VgV8wI-yMYCjYIY19RSSsL12tuZQMIgemUrY3vRflgB6VstaP22pRqT35GHinne6u0i5QZesi7k7qFBpuu6Fp3YDE0feHNzanFlizPeRiH8SbMxXKNJ46n-UJ4LImFx5LV0mMrnnpslc49lorEY2maeoxzsfAg5-m6RzchM7WjRPkFB1wcWEa2zMGZbvjZDy3gWVDYui2q4CWeJXHQBFvAVULgKsAKNO4VpzgIUNqxAG4FcIgBrQYFZImDvfN_0emKD3QxyZ8mMxZ42p_G-UCfT_KnLYwFnvan1T3QF5P8aeNjgaf9-2fywE8mBehf11jhvwT4FuF8ggJZ-Qb_iFIZqT9uP-s22eL_mpTs-gOHyQcEYwQAAA&at=0&compare=H4sIAAAAAAAC_3WPzW6DMBCEXwX5DCmGVq04tpe-A-KwNUtsxayRf0gqxLt33QT11Itl73ye2dnExdAoOhEUEnjjRPl37TYxOT9DzPrVBF35RKdDflolwyZ_9qiqVTaVbk4vlXZ2ZCGaaPEfbbHwjZ7Fx3uGJYfdvZy16ANPNQTNA4B6avG1ETuvhucZKe9zWDKnNHhQ8dfwCwLyCGk13tGDZftixAmSjRl3NJlzziOY84bvydhYGTqYnL2CTRgY2jnVreh54_ziwrQkRrq-l2VdymEoBbmY2X7j0uoiOsnt8ZaTP7xLShca7VhEjcWVC_PJXjv_w9uCirF-YN_JENjPe-Vn2b7hWLdi_wHeAnhMoAEAAA)
- [v20-h2.5: the recipe crashes; hold survives](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_5VTPW-DMBD9K8hTK0Fq7CQ0jJ06d0UZHOcoVh0TGUNTRfnvvSOgREFVEybz7t6H7-DIvozbspw1Gpzypmbx5ZgfWVn7nQpU_zZNlfjWzcbyS5disyGyB510gieVmC0SD5bPUoG1YIKFv8t7q37A9_UR2qk9uZ5Fa2vBN4hWqqkQUIqXEjLBTpgRPnfgKNgojH26Ul7p0GtuVAMIgeuMr93Qi_LRFkrV2kDttSvNJ_k5taOcb62xITFu7CHvTtkWGmw6oWvdgcfQ9IY3d_sWW_KiSGMe83VcpHKOpxRPgmcDJrkYMJktByybvw7YqxAjl8tsAFN8RlQs5YhKedZcx8zVgTIVRxyx_mI5GbMAB7rjRz-2KM0j7etWV9ETn81XURNtAJcJUagAK9CEZ5zjKEB5pwK4F8AxRrQcFFAljvbCv6LTJW_o4tp_wf_xp9lMBe72p4He0OVD_rSHqcDd_v3ybvjzhwL0O58q3J-APpQb_uKxBHJ6h8X_CfBrhMMeNLKKNf4VpXHKvp9_WC23muuVZKdfZF8YxWcEAAA&at=0&compare=H4sIAAAAAAAC_3WPzW6DMBCEXwX5DCkQoUoc20vfAXFYzDq2YtbIPyQV4t27bhL11Itl73ye2dnF1dAsehEkEnjjRPl37XehnF8gZv1mgq58otNLftsahk3-7FFWW1tXuj11lXZ2ZiGaaPEfbbXwjZ7F53uBNYc9vJy16ANPNQTNA4BanfG9FQevhpcFKe_zsmROavAg46_hBAF5hLQZ7-jJsn0xo4JkY8YdKXPJeQRL3vAjGRsrQy8mZ29gEwaGDk51G3reOL-4MK2JkX4YmrIum3EsBbmY2WHn0vIq-obb4z0nf3qXpC402rmIGosbF-aTvQ7-h_cVJWPDyL7KENivR-VzN01SdkocP3b5VnGgAQAA)

**Next (proposed):** (a) define the Pump trigger from the game's backside detection instead of the geometric crest, and re-run; (b) decide §6 (the run supports option 3 or 1 as a first try: with the tuck off the recipe wins wherever pumping exists); (c) Rollers rows that test nothing (0.75 m at 12–16 m/s) or something else (2.5 m at 20 m/s: absorb and land) get a clear role in the new set or go.

## 9. Run 2: Pump rule v2, the game's own "top" (2026-12-06)
Same build, map and config as run 1. **What changed:** run 1 anchored the release on the roller's geometric crest. Probing single releases (the `extend` event carries the slope under the skis, `pitch`, and a label early / best / late with `offsetMs`) shows the game arms the pump window at **whichever comes first**:
- (a) the snow under the skis stops climbing (slope crosses 0; a release before it pops), or
- (b) an `absorbCrest` event: the moment the crouched rider would have left the snow.

On v12-h0.75 the top is 4.2 m before the crest (geometry predicts 4.24 m), on v16-h1.5 it's the absorbCrest 3.5 m before the crest, on v20-h0.75 the absorbCrest 2.2 m before. In all three the game's "best" comes ~0.2 s after that top (pump window 0.25 s). **If neither happens there is no top and the roller can't be pumped:** 0.75 m rollers on the 8.3° base (v16 rows) are never steeper than the base (~6° vs 8.3°), and at 17 m/s the crouched rider doesn't reach the takeoff point.

Rule v2 ([`players/recipe-ride.js`](players/recipe-ride.js)): crouch 0.5 s before the top; release 0.2 s after it; if airborne at that moment, keep the crouch through the landing and release 0.05 s after touchdown; no top: absorb the roller and stand in the trough. Inputs and numbers: [`recipe-runs-rollers-02.json`](recipe-runs-rollers-02.json).

| Segment | No input | Hold all | Rule v2 | Pumps | Winner | T1: hold | T1: rule | T1 winner |
|---|---|---|---|---|---|---|---|---|
| v12-h0.75 | 12.74 s | 11.68 s | 10.37 s | 5/5 | **rule** | 12.74 s | 10.6 s | **rule** |
| v12-h1.5 | 13.03 s | 11.93 s | 10.95 s (3 to) | 5/5 | **rule** | 13.03 s | 11.15 s (4 to) | **rule** |
| v12-h2.5 | 13.43 s (4 to) | 12.43 s | **stopped** (3 to, **crash**) | 2/3 | **hold** | 13.58 s | **stopped** (3 to, **crash**) | **hold** |
| v16-h0.75 | 9.57 s | 8.76 s | 8.94 s | 1/5 | **hold** | 9.57 s | 9.57 s | **tie** |
| v16-h1.5 | 10.07 s (5 to) | 8.91 s | 8.77 s (5 to) | 5/5 | **rule** | 9.73 s | 8.94 s (5 to) | **rule** |
| v16-h2.5 | **stopped** (1 to, **crash**) | 9.19 s | 11.03 s (5 to) | 5/5 | **hold** | 10.04 s | 11.08 s (5 to) | **hold** |
| v20-h0.75 | 7.73 s (5 to) | 7.07 s | 6.93 s (5 to) | 5/5 | **rule** | 7.73 s | 7.15 s (5 to) | **rule** |
| v20-h1.5 | 8.93 s (5 to) | 7.17 s | 7.75 s (5 to) | 5/5 | **hold** | 7.83 s | 7.96 s (5 to) | **hold** |
| v20-h2.5 | 13.48 s (2 to, **crash**) | 8.57 s (2 to) | 10.7 s (5 to) | 2/5 | **hold** | 9.34 s (1 to) | 10.79 s (5 to) | **hold** |

**Timing window** (release after the game's top, s; "beats hold" = faster than hold-all by > 0.05 s, without a crash):

| Segment | +0.05 | +0.1 | +0.15 | +0.2 | +0.25 | +0.3 | +0.4 | Beats hold at |
|---|---|---|---|---|---|---|---|---|
| v12-h0.75 | 13.03 s (5 to) | 11.09 s | 10.7 s | 10.37 s | 10.58 s | 10.94 s | 11.73 s | 0.1, 0.15, 0.2, 0.25, 0.3 |
| v12-h1.5 | 12.28 s (2 to) | 11.11 s (4 to) | 10.88 s (4 to) | 10.95 s (3 to) | 11.27 s (3 to) | 11.73 s | 12.65 s | 0.1, 0.15, 0.2, 0.25, 0.3 |
| v12-h2.5 | 15.08 s (2 to) | 14.91 s (3 to) | **stopped** (3 to, **crash**) | **stopped** (3 to, **crash**) | 12.28 s (5 to) | 12.14 s (5 to) | 12.02 s (3 to) | 0.25, 0.3, 0.4 |
| v16-h0.75 | 9.07 s | 9 s | 8.98 s | 8.94 s | 8.78 s | 8.82 s | 8.94 s | none |
| v16-h1.5 | 10.63 s (4 to) | 9.33 s (5 to) | 9.17 s (5 to) | 8.77 s (5 to) | 8.68 s (5 to) | 8.78 s (5 to) | 9.11 s (1 to) | 0.2, 0.25, 0.3 |
| v16-h2.5 | **stopped** (1 to, **crash**) | **stopped** (1 to, **crash**) | 15.08 s (3 to, **crash**) | 11.03 s (5 to) | 10.38 s (5 to) | 9.55 s (5 to) | 9.48 s (5 to) | none |
| v20-h0.75 | 7.53 s (5 to) | 7.48 s (5 to) | 7.34 s (5 to) | 6.93 s (5 to) | 6.74 s (2 to) | 6.66 s | 6.89 s | 0.2, 0.25, 0.3, 0.4 |
| v20-h1.5 | 8.21 s (5 to) | 7.93 s (5 to) | 7.7 s (5 to) | 7.75 s (5 to) | 7.62 s (5 to) | 7.53 s (5 to) | 7.48 s | none |
| v20-h2.5 | 8.31 s (5 to, **crash**) | 12.18 s (3 to, **crash**) | 10.74 s (5 to) | 10.7 s (5 to) | 10.53 s (5 to) | 10.49 s (5 to) | 10.54 s (5 to) | none |

**What it shows**
1. **With the right top, the rule wins on the pump cells:** v12-h0.75 (by 1.3 s; it lost in run 1), v12-h1.5 (1.0 s), v16-h1.5 (0.14 s) and v20-h0.75 (0.14 s; 0.41 s when released at +0.3). On v12-h0.75 it never leaves the snow and gets 5/5 pumps. **The window there is wide** (+0.1 to +0.3 s beats hold: ~0.2 s), human-sized.
2. **On v16-h2.5, v20-h2.5 and v20-h1.5 holding wins at every release time, by 0.3–2 s.** The release on the backside launches the rider (5 takeoffs). v12-h2.5 is mixed: at +0.15–0.2 the landings come standing and crash, but a late release (+0.25 to +0.4) beats hold by 0.15–0.4 s. At those heights and speeds the main skill is **absorb**, not pump: in the new set they belong on the Absorb map.
3. **v16-h0.75 tests nothing:** no top on most rollers, so nothing to pump and no takeoff. Crouching helps (hold 8.76 s vs 9.57 s without input) only through the tuck; the rule (8.94 s) adds nothing.
4. **The tuck no longer decides it:** with the tuck off (T1), the winner stays the same on every pump cell. Run 1's "hold beats the rule" was mostly the wrong trigger, not the tuck. §6 is less urgent than it looked, though holding still gets the tuck for free on every cell.
5. **`technique.md` §2.1 needs a fix:** "release 1–2 m after the top" is right only if "top" means the game's top (slope stops climbing, or where you'd take off), not the roller's highest point. On a downhill slope that is 2–4 m before the crest. A player sees the crest, not the game's top: a readability gap for later (cues).

**Watch** (rule v2, with "hold all" as the ghost):
- [v12-h0.75: the rule wins clearly (10.37 vs 11.68 s), 5/5 pumps, never leaves the snow](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_5VTy26DMBD8FeRTK0HKm8Cxp557RTm4ZClWHBsZQ1tF-ffuUkibIKH0EMmZndnZFyd2EGrPCtZVoLgRmrm_z-LEam2O3FL8Q3SNZ3q1mcNPQ4BkQWIDVegNQeg1_iZLPAPS34QYtMJKWIm3kn-BGQkTcuQt2f5k1VKC6RBteNcgwLlfR5CF7IxFwvsRFFV2yYvEquGGV3bM-cY7QAjUIIxWExnzO3uoeS8t0bWqxTsZKn6kQp97Ia0n1Mwh84HLHjokndFWD2CwaPqHvau2R0pRloHru_7OLcMgxldArzybsDiMJizx0wlLg2TC0gsvy2dsm0UTlqdzvsCPtiO4c5nSlgoqTzjg6sAKcmUWPqnB13FoTlA4ldF91TgP_ibOnc55A9wlOLbBn24fcYYXOZawlONKACfo4F5QzWsc6iz-o6XmbrThP6xpIkv5fdY0wxttdGW9XbVOl11H91rTqm608ZV1smpN-13K77Omi7jRJlfW4ar1eEZL_ao3Xhx8tlChpNzh2ddCcfny80nmMYdtHO3Z-Rs0WYuySgQAAA&at=0&compare=H4sIAAAAAAAC_3WQy3KDMAxFf4XxGlKgDxKW7ab_wLBQjIg9MTLjB0mH4d8rN0m76sZj6R7fK3kVZ02DaIWXSOC0FfnftV3FaN0EIekX7VXhIu0e8tNSMazTY4eyLpaqLlS5a14LZc3AUtDB4L_qbOALHcv3eoI5Bd78rDHoPHcVeMUNgHJ8xqYWG4-HpwkpzfTryaBU4ECGH8cjeOQW0qKdpTvM_tmAI0QTEm5p1KcUSDClId-jNqHQ9GBS-AImomdo41i7oOORU8Vb0xwZabuuysu86vtckA2J7VbeW55FW_EH4DUlfzgbpcoUmiELCrMLb8wne238Dq8zSsa6nn1HTWA-bzu_HMdmf3jbi-0b29-3UaUBAAA)
- [v20-h0.75: the rule wins (6.93 vs 7.07 s); the top here is the absorbCrest, not a slope change](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_52TwW6jMBCGX8XyqStB1pgQshx3Lz33inIwZChWHRsZQ1tFefedobC7DdJGzc38M_7n88xw5i_aHnnB-xqs8trx6O-xOPPG-ZMKFH_VfRv7wW6W8PcxwWRNlz3UMh6liFuxybPYgxEbicGgg4H_xDuj3sFPCbNyUh2V_XB1xoDvUW1V36KglGhSyCW_ICQ8n8AS2R9fTKxb5VUdJs9K9YAS2FF7Z-dk9GdHaNRgAqU72-hnKmjViUB_DtqEWNslh4qPygzQY9IFy7oRPELTF77ddgOmFGWZRCISh6hMZIqnBE9SyFmT2X7WUrmbtXSfzdo2W-5mIp-1LE9nbScXbfdDTNoh4tYF4inP2N_6hRdUlAd4o_c9TT1jScFq74a6ZQ9is92xnlWAowQWWsAI9OEbNnExINa1Ac4EsIUMB4P3VYNdna4H17EHVfXOV79WTvjWKyf5L0qa30ChFq0N7kGhFl85pZ9QshsoNJm1wT0oNNkrp-2XUGgh1gb3oNBCXTlln1DSGyi0h2uDL6DgAsNbBzUalAf8iRptlXn8-MFTJWUljnt--Q05V74lmAQAAA&at=0&compare=H4sIAAAAAAAC_3WQTW6DMBCFr4K8hhSImkQs203vgFhMzTi2YsbIPyQV4u4dN0m76sbyzPv83oxXcTE0ik4EiQTeOFH-XbtVKOcniFm_mqArn2j3lF-WhmGTH3uUbbW0daXr3fG10s6OLEUTLf6rzha-0LP8qCeYc-Ddz1mLPnBXQ9DcAKjVHo-t2Hg8PE9IeaZfTwalBg8y_jh-QkBuIS3GO3rA7F-MqCDZmHFHypxzIMGUh3xLxsbK0JPJ4QvYhIGhjWPdgp5HzhVvTXNipOv7pqzLZhhKQS5mtl95b3kRXcMfgLec_O5dkrrQaMciaiyuvDGf7LXxO7zNKBnrB_ZVhsB-3Hc-HQ7qpPZHsX0DEkhKs6UBAAA)
- [v16-h0.75: no top on the first rollers, nothing to pump; hold is as good](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_52TT4-bMBDFv4rFaStByn9Yju2l515RDgaGYC2xkW3oVlG-e2eC03ZB2lX2Zt48fvMYDxfvRcjOqzzTguRaKM__d6wuXq_0mVuq_xJmCPQsD_fy1yVCs6CXNbRxsER5MISHIgs0jOEhxqIVdoR36tPIf4O-GZxy5hO1XalqHEEbVAduBhQ4D_sEiti7Ykg4nUFSsr9cNLYD17y1N2bDDaAEchFaSWdGPuug5_Noya5kL07UUPIzBf02i9EGQt491Hzh4wwGTVdsqxbQGJqe8NvlNKOlquvID_3w6NdRluApwlMSJ05L4tRpaVk6LS2fnZaVmdPytHRakaZOK8PCac_hyjv6nlSW8tQXnG_74lXU1LPwSt_38zYzFlWs1WpuB_YUHpKcGdYAXiUwOwBWwNgvOMQ7gLLuAVIxqyY2gIaK8cYo3fjMWC47hgMikMUWp-ENKN2C4jdJkg-S0IT2gE8koQFvQMn_SfLwgyR0L3sA7ingWjFcVnyf97hpa3-M97Qm-74l0b1uSOlDUWgd9oDPRKF12pCyh6LQFu4BD0TB9YXXCVoE1Ef8hXoh-fhj_b37vCmzriu86x872B73lgQAAA&at=0&compare=H4sIAAAAAAAC_3WQz26DMAzGXwXlDB0UdZU4bpe9A-LgBdNEDQ7KH9qp4t1nr-122iWK_f3yfXZu6mxpVJ2KGgmC9ar8u3Y3NfkwQxL9YqOpQqbdU35ZG4atPA6o99XavFam3h0PlfFuZCnZ5PBfdXHwhYHlRz3DIoF3P-8chshdA9FwA6CeWjzu1cbj4WlGkpl-PRnUBgLo9OP4CRG5hbTa4OkBs38x4gTZJcE9TfYkgQSzDPmWrUuVpScj4Su4jJGhjWP9ioFHloq3piUz0vV9U9ZlMwylIp-E7W-8tz6rruEPwKskvweftSkMurFIBosLb8wne238Dq8Lasb6gX0nS-A-7jvXekTdtge1fQNzFLV1pQEAAA)
- [v12-h2.5: the release launches the rider and the landing crashes; hold stays on the snow](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_5VSQW6DMBD8CvKplSDFpoSEY08994pycJwlWHFsZAxNFeXv3U1AjRI1ag9IZnZmZzxwZDttN6xknQIrvXYs_jmWR1Y7v5eB5p-6axLf29k0fhk4kjWJPSiRDFwkjZjliQeTzgTOgg4Gfh-3Rn6BP89HZC9bMr3sdMaA7xBtZNcgIGVaZ1AIdsKIsN2DpVzTWuSpRnqpwnnlWnaAENhBe2dHLq6PNlDL3gSiO1vrLflZuaeYb702IdF24pD3IE0PHZJO6OoG8JiZ3vDitu2RUlYVj9M4XcWVyOd44njKRD5ir0s-Yvk8HbGCixErigu2ipl1gXyqI7amdqykZSzAgXJ_nKuIeBkp73rVRE_pLFtEXbQG_D4QhQYf1z5jM5OcEtzLsWjAYiJsG9Wyxq4m8ZWWMt9oxT-s6aL38r9ZUzU32uzaWjy2pj7v5Q-tsXo4tKBQUq3ws9baSvN--eMW8wXnar1kp29x9JzUJwMAAA&at=0&compare=H4sIAAAAAAAC_3WPzW6DMBCEXwX5DCmGVq04tpe-A-KwNUtsxayRf0gqxLt33QT11Itl73ye2dnExdAoOhEUEnjjRPl37TYxOT9DzPrVBF35RKdDflolwyZ_9qiaapVNpZvTS6WdHVmJJlr8T1wsfKNn9fGeYclxdzdnLfrAUw1B8wCgnlp8bcTOy-F5RsobHZbMKQ0eVPw1_IKAPEJajXf0YNm-GHGCZGPGHU3mnPMI5rziezI2VoYOJmevYBMGhnZOdSt63ji_uDItiZGu72VZl3IYSkEuZrbfuLW6iE5yfbzl5A_vktKFRjsWUWNx5cJ8stfO__C2oGKsH9h3MgT28175WbZvONat2H8Ak54fu6IBAAA)
- [v20-h1.5: 5 pumps but 5 takeoffs; hold is 0.58 s faster](https://swish-run-movement-sandbox-a1cd0fcc.play.gameix.ai/?dev#watch=H4sIAAAAAAAC_51Ty07DMBD8FcsnkJLiPNpCjnDhzDXqwQ2bxsK1I9sJoKr_zm6bAEqEUHtzZsez49nNgb8p88oL7isw0inLo59jceC1dXsZqP6ufBO7zizG8l2fIFnRZQdVGvepiJtksYwdaLFIsRZU0PB3udXyE9ypPiB72VLTs6bVGpxHtJG-QUBKUWewTvkRLcJuD4Z8jbLIqxrpZBVOklvpASEwvXLWDFyUZ69Qy04HoltTqx31M3JPNh87pUOszMih3r3UHXgkHbGr7cGhZ_rCh5u2Q0pRlkkkIrGJyiTN8JTQ6SEfsHSVDFiWpQOWixHL1yO2zMWArZIRW92PvPXyjG0ibmwgP-UB063eeEFNeYAPet_LKTKWFKxytqsadiMW2QPzbAs4R2ChAayAD7eY4bcAep0L4EgAI2Q4F7wva0z1dD3Ylt3Irbdu-zRVordOlNKLrFBEc4FrrFDEE6XsIis0mbnANVZoshOl_LeVXPxjhRZiLnCNFVqoidLyolRoD-cCF1jBBYaPFioUKDf4E9XKSP18_r-zexA5rFf8-AXMQyjIlQQAAA&at=0&compare=H4sIAAAAAAAC_3WPzW6DMBCEXwX5DCmQVpE4tpe-A-KwNUtsxayRf0gqxLt3t0nUUy-WvfN5ZmdTF0uj6lTUSBCsV-XftdvU5MMMSfSrjaYKmQ5P-WVtGLbyOaBuq7WtK9Mc3irj3chKssnhf-Li4BsDq4_3DIvE3d28cxgiTw1EwwOAejriqVU7L4fnGUk2eloypw0E0OnX8Asi8ghptcHTg2X7YsQJskuCe5rsWfIIZlnxPVuXKktPRrJXcBkjQzun-hUDbywvrkxLZqTr-6asy2YYSkU-Cdtv3FpfVNdwfbxJ8kfwWZvCoBuLZLC4cmE-2Wvnf3hbUDPWD-w7WQL3ea98bKEeT6-o9h89XQlCogEAAA)

**Proposed reading of the Rollers map for the new set:** pump cells = v12-h0.75, v12-h1.5, v16-h1.5, v20-h0.75; absorb cells = v16-h2.5, v20-h2.5, v20-h1.5; mixed = v12-h2.5 (pump only with a late release, crashes at +0.2); dead cell = v16-h0.75. A Pump skill map should use only pump-cell geometry (roller steeper than the slope, speed below the takeoff point), and vary speed so the top's timing visibly changes.

## 10. Phase 1t: the game's own rule for the pump window (2026-12-07)
Since 1t, every pump window is in the run log as a `pumpWindow` event (`reason`, `bestTick`, `endTick`, `closedBy`, `outcome`), and `pumpWin` is a 120 Hz timeline field. The rule, from the AI's report:
- `groundFallsAway`: the ground was level or rising within 1° on the previous tick, and now falls away, with no lip ahead.
- `backsideStart`: the ground gets 4° steeper than behind it, once per roller.
- `downslopeLanding`: a landing on ground falling away by ≥ 8°.

The best moment is 14 ticks (0.12 s) after the window opens. The clock stops in the air.

What this corrects in §9:
- **`absorbCrest` is not a reason.** On v20-h0.75 the windows come 14–17 ticks after the absorbed crest, by `backsideStart`. Rule v2 worked there because "absorbCrest + 0.2 s" lands near "backsideStart + 0.12 s".
- **v16-h0.75:** only the last roller opens a window (`backsideStart`). The others have no window at all, as §9 found.
- **Crouch held over v12-h0.75:** all 5 windows open (`groundFallsAway`) and expire unused.

**Next for the recipe player (v3):** read the window straight from `pumpWindow`. Don't compute the top from geometry. Crouch LEAD s before the window's `tick`, release at `bestTick` + REL. The rides in §9 keep their hashes on 1t (rides A–D checked by the AI).

## 11. Run 3: Pump rule v3, crouch from the trough (2026-12-08)
Build **bug-6** (simCode `f5018d65`, phase-1y physics, math `6d935606`), Rollers, Built-in defaults, Base, Claude in Chrome. Player: [`players/recipe-ride-v3.js`](players/recipe-ride-v3.js). Data: [`recipe-runs-rollers-03.json`](recipe-runs-rollers-03.json). Prompted by the 2a build: its scripted rider lost to "hold all" by 0.3 s, and a "crouch from the trough, release at the window's best" timing won by 0.45–0.68 s.

**Rule v3:** crouch at the trough (start of the up face); release at the `pumpWindow` `bestTick`; no window: keep the crouch. **Flick** = the same, then crouch again 0.15 s after the release (keeps the tuck between rollers). Time and speed at the segment's end.

| Segment | No input | Hold all | v3 | Flick | Flick beats hold by | Tuck off: gap | Pump 2.5: gap |
|---|---|---|---|---|---|---|---|
| v12-h0.75 | 12.74 s / 12.1 | 11.67 / 14.0 | 10.29 / 17.1 | **10.00 / 18.6** | **1.67 s** | 2.18 | 2.61 |
| v12-h1.5 | 13.03 / 12.2 | 11.93 / 14.1 | 10.67 / 16.3 | **10.13 / 17.6** | **1.80 s** | 2.33 | 2.79 |
| v12-h2.5 | 13.43 / 12.5 | 12.42 / 14.1 | 11.39 / 15.1 | **10.72 / 16.2** | **1.70 s** | 2.37 | 1.86 |
| v16-h0.75 | 9.56 / 16.1 | 8.76 / 18.7 | 8.72 / 19.7 | 8.68 / 20.6 | 0.08 (control: 2 windows) | 0.00 | 0.23 |
| v16-h1.5 | 10.07 / 15.4 | 8.90 / 18.6 | 8.74 / 18.0 | **8.24 / 20.0** | **0.66 s** | 1.10 | 1.08 |
| v16-h2.5 | crash | 9.19 / 18.4 | 10.18 / 14.9 | 9.75 / 17.1 | −0.56 | 0.25 | −0.35 |
| v20-h0.75 | 7.72 / 20.0 | 7.06 / 23.3 | 6.64 / 26.0 | **6.55 / 27.4** | **0.51 s** | 0.83 | 0.88 |
| v20-h1.5 | 8.93 / 16.8 | 7.16 / 23.2 | 8.13 / 17.4 | 7.85 / 19.3 | −0.69 | −0.38 | −0.14 |
| v20-h2.5 | 13.47 / 14.6 | 8.56 / 18.4 | 9.27 / 16.3 | 8.96 / 18.1 | −0.40 | 0.07 | −0.40 |

**Window** (flick, release relative to `bestTick`; gain over hold-all ≥ 0.3 s): v12 cells −0.1 to +0.15 s (~0.25 s wide); v16-h1.5 0 to +0.15 (~0.15 s); v20-h0.75 −0.05 to +0.05 (+0.1 gives 0.29: ~0.1–0.15 s). Early is a cliff (−0.2 s pops and loses 0.3–3.8 s); late fades (+0.3 s: no pump, ~0.2–0.3 s behind hold).

**Entry-speed sweep** (`entrySpeed` 14–24 m/s, flick vs hold): v12-h0.75 gap 1.40 → 0.57 s, window ≥ 0.3 s about 0.2 s wide up to 22 m/s; v20-h0.75 0.41–0.59 s from 16 to 24 m/s, window ~0.1 s; v12-h1.5 ≥ 0.5 s up to 22 m/s, but the early side closes above 18 m/s; v16-h1.5 0.95 → 0.40 at 14–18 m/s, 0 at 20, negative at 22; v20-h1.5 never.

**What it shows**
1. **The rider's timing was the main cause, not the physics.** Reading the game's window and releasing at its best moment turns run 2's 0.14 s wins (v20-h0.75, v16-h1.5) into 0.51–0.66 s, and v12-h0.75 from 1.3 to 1.67 s. Re-crouching right after the release (flick) adds another 0.1–0.5 s.
2. **The target is met on 0.75 m rollers at 18–24 m/s** (gap ≥ 0.4 s, +3–4 m/s at the exit: v20-h0.75 27.4 vs 23.3 hold vs 20.0 no input). This confirms the 2a choice (5°, 22.5 m, 0.75 m with trough timing).
3. **The height × speed ceiling is real for taller rollers:** 1.5 m stops paying above ~18–20 m/s, 2.5 m above ~12–16 m/s. There the cell tests absorb. Lesson 3 holds; 0.75 m is the pump height for real-map speeds.
4. **The free tuck is secondary:** switching it off adds 0.3–0.5 s to the gap but isn't needed to reach 0.3 s. §6 can stay parked.
5. **Pump 2.5 widens the gap (v20-h0.75 0.51 → 0.88 s) and adds takeoffs;** it doesn't rescue the absorb cells. A feel question, not a pay question.
6. **The window is narrow at 20 m/s on the steeper base** (~0.1 s at ≥ 0.3 s gain). Short hops (~0.02 s of air) remain after many pumps; they don't cost time.
7. **`technique.md` §2.1 is out of date:** "crouch in the second half of the up face" and "stand in the trough" are slower than crouching from the trough and flicking back down. Updated 2026-12-08 (user: "Yes, update"); the in-game L2/L3 bots still use the old rule until a build prompt changes them.
