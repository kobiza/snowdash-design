# Handoff: Rider look (riders, gear, the Locker, Character Studio, kit hand-off, rider in the race)

Status: 2026-12-08. Written for a new Claude account that sees only the repo. Kit 1.0.0 is in the game and verified (3.2a, 3.2b, 3.2c). Kit drop 1.0.1 (neck gap fix) and R0 (pose recordings) are written and not sent.

## Paste this to start
```
We are continuing the Rider look project of Swish Run (riders, gear, the Locker,
the Character Studio and the rider kit we hand to the game verbatim, and the
R0-R4 plan to put the kit rider in the race).
Read AGENTS.md, then docs/handoff/1-rider-look.md, then docs/rider-look/README.md,
docs/rider-look/character-system.md and docs/rider-look/character-studio/README.md.
Talk to me in Hebrew; write docs and prompts in English.
First: tell me in short where we are and what is next (kit drop 1.0.1, R0,
the Portrait camera fix, republishing the Character Studio on this account),
then wait for my pick. Ask before running any test on the published game.
```

## Read first
1. `AGENTS.md`: the repo rules (Hebrew chat, English docs, ask before tests, prompts self-contained).
2. `docs/rider-look/README.md`: the project page. Steps table 3.0 to R4 with status, the race-rider plan, where the studio lives and how to run it.
3. `docs/rider-look/character-system.md`: design and every decision (§2), slots, loadout, style rules, hand-off rules (§9).
4. `docs/rider-look/character-studio/README.md`: the kit protocol with Gameix, kit drops, running, publishing and previewing the studio, reference hashes.
5. `docs/queue.md`, section "Rider look prompts": the detailed status and the Gameix reports of every rider prompt (read only; other sessions own it).
6. `docs/rider-look/prompts/kit-drop-1-0-1.md` and `visual-pass-3-r0-pose-recording.md`: the two prompts waiting to be sent.
7. `docs/style-guide.md` §6 (characters) and `docs/rider-look/ideas.md` (LED skis, sets, costumes, parked).
8. `docs/rider-look/rewards.md` only if the topic touches earning, rarity or sets (another handoff owns rewards).

## Where we are
- **Kit 1.0.0 in the game** (`src/engine/threejs/riderkit/` on the game side). 6 files plus `MANIFEST.json`, all SHA-256 match. `swish.locker.hashes()` gave 24/24 equal to the studio (8 example riders x 3 poses), in the in-app browser and in the user's Chrome. FPS in Chrome: 1 rider 118, line-up of 8 112 (high) / 119 (low). `make-handoff.py sent` recorded it (`character-studio/sent/1.0.0.json`).
- **3.2c verified** on the published build: Create rider for both bodies, Done = starter outfit + picks, Cancel, Reset rider, the selected rider survives a reload, Front and Back show the whole rider. Race camera `camFrame` change mid-run gave no stretch.
- **Open bug (game side, not the kit):** the Portrait camera is far too close in the wide frame (Skin and Beard steps and View > Portrait): goggles fill the screen, the helmet top is cut, the beard hides under the step panel. The 128/64 px square portrait is fine. Not written yet. Next bug number is `bug-5`.
- **Kit 1.0.1 ready, not sent:** neck gap in Ski stance and Crouch (a see-through gap under the chin). Fix in `kit/rider.js`: the neck's top anchor sits 6 cm below the head centre instead of 10 cm. Every riderHash changed, triangle and mesh counts did not. `reference-hashes.json` re-recorded in the studio for 1.0.1. Prompt: `prompts/kit-drop-1-0-1.md` (`rider.js` and `MANIFEST.json` only).
- **R0 ready, not sent:** `prompts/visual-pass-3-r0-pose-recording.md` (dev-only pose recordings: `swish.pose.fromRunLog`, `start/stop/last`, Copy pose recording, `swish-run.pose-recording/v1`).
- **The race skier is still the old one.** Its crouch puts the knees into the body (that is the old rig; R3 replaces it).
- **The studio artifact** (link in `character-system.md` §2) belongs to the old account. It may not hold the latest kit (the repo has 1.0.1). Republish from the repo (see `character-studio/README.md`).

## Decisions
User-confirmed; dates are when the user said it. Details are in `character-system.md` §2 and §9.
- 2026-12-06: cosmetics never change physics. The Locker comes first, the race later.
- 2026-12-07: we build the riders ourselves in the Character Studio; the game copies the kit verbatim (the platform AI's 3.0 models were bad).
- 2026-12-07: Block style (chamfered boxes, colour blocks on edges) over the Round style.
- 2026-12-07: colour rule: a top's or pants' main solid colour is never white, red or blue; prints (zebra and so on) are allowed. Panda cream is `#e6dcc3`.
- 2026-12-07: bare face allowed, with a small nose block and optional beard; balaclava dropped; one helmet shape; the goggle strap always shows over headwear from behind.
- 2026-12-07: character setup = Body (man, woman), Skin, then Hair style for a woman (Ponytail, Braid, Pigtails, Low bun; the user asked to keep the braid) or Beard for a man (men always short hair). Hair colour for both. Gear slots: head, goggles, neck, top, bottom (or a suit), gloves, boots, skis, poles.
- 2026-12-07: the Locker shows only Standing, Ski stance and Crouch until the posable rig exists.
- 2026-12-07: hand-off in parts (3.2a, 3.2b, 3.2c), then kit drops; LED skis (3.1) on hold, in `ideas.md`; item sets parked, later designed in `rewards.md`.
- 2026-12-07: the panda costume goes into kit 1.0.0.
- 2026-12-08: no first-run screen; Create rider is a button in the Locker; Done gives the starter outfit.
- 2026-12-08: no shortcuts to the race (no stiff Ski-stance rider first); plan R0 to R4 as in `README.md`. First race pass (R3): stance, turn, crouch and extend, tuck, skid, air and landing; crash, finish gesture and ghosts in R4.
- 2026-12-08: riders are real people (man or woman). Animal looks only as costumes; the panda is a liked prototype, in the Locker.
- 2026-12-08: the 1.0.1 neck fix goes out as a small kit drop now, not with R2 (user: "where you think it fits best").
- Hash form: the game's file tools trim the final newline, so we hash files without it; Gameix may read `GEAR` from `riderkit/catalog.js` for slot labels only, until R2 exports them from `rider.js`.

## Open questions
- **Starter pack and per-item rarity: not decided.** The rarities in `catalog.js` (panda pieces legendary, for example) are placeholders. Decide before the real shop and rewards.
- Looks vs. ride style: split the look from the physics characters of `config-layers.md`? Proposal only.
- Where status comes from: answered by the reward model in `rewards.md` (2026-12-07); only per-item rarity, sets and the starter pack stay open.
- LED skis: parked; trail rules in `character-system.md` are proposals.
- More costumes, a full Panda set: parked in `ideas.md`.
- Portrait camera fix: a bug prompt (bug-5) or part of the next Locker prompt? Not chosen.

## How we work on this topic
- **We build, the game copies.** Every look change is made in the studio first, checked, then sent as code with hashes. Never describe a rider in words to the platform AI, and never let it "improve" the kit. If it reports a conflict, fix the gap on our side (as with slot labels) rather than accept a hand-written list in its glue.
- **Check in the studio before showing the user:** front, back, 3/4, Portrait and the 128/64 px insets; man and woman; Standing, Ski stance, Crouch. Say plainly what you checked and what you did not.
- **Beware the module cache.** Load the kit fresh before any screenshot or hash (two elbow fixes once looked fine on a stale copy while the real kit got worse; the user caught it).
- **For geometry bugs, measure.** The neck gap was found by casting rays under the chin and counting rays that see a back face (Ski stance 29 to 4, Crouch 145 to 10), then a side-by-side render. Do the same before claiming a hole is closed.
- **After a kit change:** bump `KIT_VERSION` (patch for fixes, minor for new items), re-record `reference-hashes.json` with `studio.hashes()`, run `python3 make-handoff.py drop` (or `drop "<fix text>"` for a fix), add the prompt to `docs/queue.md` as not run (or tell the queue owner), send, verify, then `python3 make-handoff.py sent`. Never run `sent` before the game is verified to have that exact kit (it records the current files as what the game has).
- **Generated prompts:** edit the templates inside `make-handoff.py`, not the generated `.md`, or the next run loses the change. Prompts already sent stay as sent (a record).
- **Verifying a publish:** with the user's yes, open the published game with `?dev`: `swish.locker.kit()` (version and 6 hashes vs `MANIFEST.json`), `swish.locker.hashes()` vs `studio.hashes()` in the same browser, `swish.locker.stats({seconds: 5})` for FPS on the line-up, screenshots. Tell Gameix to skip FPS in its preview (software rendering) and to time slow loads instead of retrying.
- **Replies to Gameix:** give the user a short English block to paste; decide its options for it with one recommended choice and a reason.
- **What the user liked:** the Block style, prints (flames, zebra, leopard, galaxy), real ski goggles with big lenses and a wide strap, the panda, the braid, the sticky 3D view with only the panel scrolling. **What the user disliked or corrected:** round low-poly shapes, laser-strip goggles, the pear-shaped woman (hips wider than the jacket, legs splayed from behind), goggles and helmet too wide for the face, a helmet too tall or long, a pompom-like top, square knee fillers, elbow balls that stick out, a "chair sitting" crouch instead of a ski crouch, a jacket so long that legs come straight out from under it (wants a pelvis block that is part of the pants). Fix only what the user will see from the game's angles; hidden fold angles don't matter.
- **Tone:** cool, not cute; no brands, logos or copied characters from other games; take approaches, not looks.
- **Big design work in its own session** (the user agreed for the panda and suggested it for R1).

## Next steps
1. **Republish the Character Studio on the new account** from `docs/rider-look/character-studio/` (page `index.html`, files `kit/*.js`), and put the new link in `character-system.md`. Done when the link opens kit 1.0.1 and `studio.hashes()` there equals `reference-hashes.json` (same browser family as the note in that file).
2. **Send kit drop 1.0.1** (`prompts/kit-drop-1-0-1.md`). After publish (ask first): `kit()` is 1.0.1 and files match, `hashes()` 24/24 equal the studio in the same browser, the neck looks clean in Create rider in Ski stance. Then `python3 docs/rider-look/character-studio/make-handoff.py sent` and update the queue status.
3. **Fix the Portrait camera** in a short game-side prompt (bug-5 or the next Locker prompt; ask the user). Done when Skin and Beard steps and View > Portrait show the whole head with the beard above the panel, in a wide window.
4. **Send R0.** Verify `fromRunLog` reproduces the run log's final hash, recordings work in Node on bot cell run logs, and the race hashes are unchanged. Then produce a set of recordings (turns, tuck, skid, air, landing).
5. **R1 in the studio** (own session): build-once rig with `setPose(channels)`, skis on the snow from the physics ski direction, two-joint leg IK, no per-frame allocations; channel sliders, presets, R0 playback. Done when the three Locker poses keep their look and recordings play without knees through the jacket or feet sliding.
6. **R2** kit drop 1.1.0 (rig, Locker plays a recording, slot labels from `rider.js`), then **R3** rewrite of `prompts/visual-pass-3.md` (selected rider in the race, sim and race hashes unchanged, FPS on the user's machine), then **R4**.

## History in brief
- 2026-12-03: early style talk explored cute low-poly animals as a paid-skin model; later dropped (only costumes remain).
- 2026-12-06: plan for layered riders, sockets, loadout JSON; 3.0 Locker prompt written. LED skis idea moved to its own prompt (3.1) because 3.0 was already running.
- 2026-12-07: the platform AI's 3.0 Locker riders were poor; we started the Character Studio. Round style tried, then Block style won. Many polish rounds (pelvis, collar, neck, beanie, helmet, goggles, elbows, crouch). Asked Gameix how to hand over code (`prompts/ask-rider-kit-handoff.md`): it re-types code, so we split files under 20 KB and prove copies with SHA-256. Kit moved to three 0.184 and the game's renderer settings. Woman body and hair added; setup fields fixed. Work moved into `docs/rider-look/`. Panda costume built in a side session and put into 1.0.0.
- 2026-12-07/08: 3.2a copied in 0 fix rounds but every hash was off by the trimmed final newline; we switched our hashing instead of asking Gameix to work around its tools. 3.2b stopped on missing slot labels (our gap). 3.2b and 3.2c verified. A shortcut (stiff rider in the race) was offered and refused; the R0-R4 plan was written. The user spotted the neck gap in Create rider; the fix became kit 1.0.1.

## Source sessions
- Characters and gear (main session, still open on the old account; id 2753d902).
- Rewards design (id 3ad86681): its later part covers the 3.2a/b/c reports, Create rider, the R0-R4 plan and kit 1.0.1.
- Panda costume prototype in the Character Studio (id f23999b5).
- Early character style inspiration (id c5c87c90).
