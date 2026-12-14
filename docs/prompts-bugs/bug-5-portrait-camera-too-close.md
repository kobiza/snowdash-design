# Swish Run — Bug 5: The Portrait Camera Is Far Too Close in the Wide Frame

This prompt is self-contained. Build on the latest published build (kit drop 1.0.1). Build label: `bug-5`.

**One job:** fix the framing of the Locker's **Portrait** camera on the big stage, so the whole head shows with a margin. Camera framing only: no change to the riders, the kit, the lights, the race or the sim.

## The bug (seen by Claude on the published 3.2c build, 2026-12-08, and still there after kit drop 1.0.1)
The Portrait camera is used in three places:
- the Locker's own **View › Portrait**;
- the **Skin** step of **Create rider** (both bodies);
- the **Beard** step of **Create rider** (man).

In a wide window (seen at 1440×900 and 1728×963), all three are far too close:
- the goggles fill most of the screen;
- the top of the helmet (or hood, or headwear) is cut off;
- in the Beard step the beard sits under the step panel, so the player can't see the beard they are picking.

The small square portraits (128 px and 64 px) are fine. Don't change them.

## What to do
1. **Frame the head from its real size.** Aim the Portrait camera at the head centre the kit gives (as now). Set its distance from the head's bounding box: the top of the headwear (helmet, beanie, hood, hair) down to the chin, or the bottom of the beard when there is one. Use the camera's **vertical** field of view and the stage's current aspect, so a wider window never brings the camera closer.
2. **Fit only the visible part of the stage.** When a panel covers part of the stage (the Locker panel, the Create rider step panel), frame the head inside the part that isn't covered. In the Beard step, the whole beard shows above the step panel.
3. **Size:** the head, top of headwear to chin or beard, takes about **40–55%** of the visible stage height (flexible), centred in the visible area, with at least **8%** of that height free above the headwear and below the chin or beard (firm). The top of the shoulders and collar may show.
4. **Every rider, every pose.** The same rule works for both bodies, every headwear (the panda hood is the biggest), with and without a beard, in Standing, Ski stance and Crouch. Recompute on window resize and when the rider, the gear or the pose changes.
5. **Narrow windows too.** In a tall, narrow window (for example 390×844), the head still fits with the same margins.
6. **Agent API (`swish.locker`, behind `?dev`):** `portraitFrame()` returns, for the current Portrait view, `{ view, stage: {x, y, w, h}, visible: {x, y, w, h}, head: {x, y, w, h} }` in CSS pixels: the whole stage, the part not under a panel, and the head's projected box (top of headwear to chin or beard). It returns `null` when the Portrait camera isn't in use. Add it to `swish.help()`.

## Out of scope
- The 128/64 px square portraits, the Front, Back and Three-quarter views, the lights and the turntable.
- The kit (`riderkit/`): don't touch it.
- The race, the race camera, the sim, bots, checks and config defaults.

## Done when
- In View › Portrait, the Skin step and the Beard step, at 1440×900, 1728×963 and 390×844: the whole head shows, the top of the headwear is not cut, and in the Beard step the beard is fully above the step panel.
- `portraitFrame().head` lies inside `portraitFrame().visible` with at least 8% of the visible height free above and below, and its height is about 40–55% of the visible height. Check: both bodies, Standing / Ski stance / Crouch, at least the helmet, a beanie, the panda hood, and a man with a full beard.
- The 128/64 px portraits look the same as before.
- `swish.locker.hashes()` is unchanged (rider geometry didn't change), and the kit files still match `MANIFEST.json`.
- The race is unchanged: same hashes as the build before this pass, in Node.

## How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude. Claude also compares `swish.locker.hashes()` with the studio in the same browser, so don't try to match geometry hash values yourself.
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- If a spec can't be built as written, stop and ask in one short message before working around it.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: only for menus, layout and input, in one planned pass of scripts under 8 s each (the preview cuts scripts at ~10 s). Never for rides or sim hashes: Node covers those, and Claude checks on-screen ride results after publish. For a picture of a ride, use shot mode at a given tick.
- Tables, sweeps and bot runs: only the ones this prompt asks you to produce. Claude produces the rest after publish.
- Report: one line per acceptance item, and anything not confirmed.

For this prompt: one `verify_game_runtime` pass for the framing (screens of View › Portrait, the Skin step and the Beard step in a wide and a narrow window, plus `portraitFrame()` values). The first Locker load is slow in the preview (about 3–4 s): time it instead of retrying. Skip FPS. Claude checks every rider and pose after publish.
