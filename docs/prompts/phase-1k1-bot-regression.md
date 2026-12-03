# Swish Run — Phase 1k.1: Bot Regression After 1k

## Why
I ran the bot test runner on the Slalom ladder (built-in characters, map default, levels 1, 2 and 3) after phase 1k. I stopped it after the **"current"** variant, i.e. the built-in defaults with no overlay. The bots got much worse, on the same terrain and the same physics:

| Level | Before 1k (build phase-1h/1j, 2026-12-02, current config) | After 1k (phase-1k, current config) |
|---|---|---|
| 2 expert | **68/72** pass | **36/53** pass (Base, Green, Orange, Purple, part of Yellow) |
| 3 human-like | **63/72** pass | **13/53** pass |

The map is the same: the Slalom ladder hash was `54542a7d` before and after (the 1k slopes were frozen at exactly those values). Phase 1k says no physics default changed and every sim fingerprint matches. So **something in the bots changed**, not the game.

What the level 3 failures look like (all with the default config, no skid anywhere):
- They fail on **easy C cells**, often at **gate 1**, overshooting it on the outside by 2.5–3.5 m. Base v14-r28: 3/5, missed gate 1 by +3.46 m, speed 14 → 9.15. Before 1k the same cell passed 5/5, 14 → 11.03.
- **Long holds, few switches:** `turnShare` 0.87–0.95 and 0.6–0.9 side switches per second. Before 1k level 3 made 2–3 switches per second.
- They ride at the limit the whole time: `usedMargin` 0.9–0.98, max slip 9–10.5° (just over `slipLo` 8), min carve 0.96–0.99.
- Before 1k: Base v17-r28 L3 passed (out 13.72), v20-r20 L3 passed (out 16.18). Now: v17-r28 1/5, v20-r20 2/5.
- Purple is the exception. It still passes almost every level 3 C cell, with 2–2.5 switches per second.

Level 2 changed less, but Orange now fails C cells it passed before: v14-r28 3/5, v14-r14 4/5, v14-r10 3/5, v20-r20 2/5 (`found: false`). Base level 2 on v14-r28 is about the same as before (out 13.09; it was 13.24).

This prompt is self-contained.

## 1. Find the cause
Compare the 1j build and the 1k build on the Slalom ladder cells above, with the default config, at levels 2 and 3. Find what 1k changed that the bots use. Candidates I can think of:
- The ramp-aware look-ahead or release prediction from the scripted carver being shared with, or leaking into, the level 3 controller or the level 2 search.
- Line or gate data the bots read (pole line, segment geometry, spawn heading or speed) that changed when the slopes became frozen map data.
- The edge feel (`botEdgeFeel`, 0.75 of the slip limit) now reading a different quantity, for example something tied to the new hiss settings or the retired hiss keys.
- The runner's start state or warm-up differing from 1j.

Tell me the cause, with the evidence (a 1j vs. 1k comparison of the same cell's inputs).

## 2. Fix it
- With the default config, levels 2 and 3 must ride exactly as in 1j, on the frozen terrain: same inputs and the same ride hash per cell. If something can't match exactly, explain why and show the pass counts side by side.
- Keep everything 1k added: frozen slopes, the ramp-aware scripted carver, the new hiss, Tempo ladder and Arc track in the runner, the built-in-only character list.
- If the scripted carver and the level 3 bot share code, the ramp awareness must not change level 3 on the default config.

## 3. New required check: bot baseline
Store a bot baseline on the Slalom ladder with the default config: per cell and level (2 and 3), pass/fail, gates and the ride hash. A required check fails if a default-config bot ride changes without my approval, the same way the sim fingerprints work. Re-record it only with my OK.

## 4. Report
- The cause and the fix.
- Level 2 and level 3 pass counts on the Slalom ladder (6 built-in characters, default config): 1j, 1k, and after this fix.
- The full check list (pass/fail).

## Out of scope
Bot technique improvements (carry-aware release, aiming below the limit, a level 2 search that brakes), ramp awareness for the level 3 bot, and any change to physics, defaults or the hiss.

## Done when
I run the runner on the Slalom ladder with the default config, and levels 2 and 3 pass about as before 1k (68/72 and 63/72), with the same rides.
