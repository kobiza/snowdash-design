# Swish Run — Bug 3: The Skier Sinks into the Snow at the Bottom of the Canyon

This prompt is self-contained. Build on the latest published build (phase 1w). Build label: `bug-3`.

**One job:** the snow you see must be the snow the sim rides on. A rendering fix plus a check. No sim, physics, map geometry or bot change, so every sim hash stays the same.

## The bug (the user, 2026-12-07, Wall lab `cn20`)
In the canyon, the snow in the middle of the pipe is drawn higher than where the skier rides. The skier sinks into it until you can't see them.

Likely causes (suggestions only; find the real one):
- **The drawn mesh is coarser than the sim's surface.** On a concave curve (a valley, a U, a dip), a straight chord between two mesh points lies *above* the curve. The canyon is a 14 m U, so a coarse mesh puts the drawn snow above the sim's snow along the bottom.
- **Visual-only shaping on the playable surface:** smoothing (`snowSmooth`), relief (`reliefTrough`, `reliefStrength`), groom lines or snow grain that raises the drawn surface.
- **The skier's draw height:** taken from a different surface than the sim's (for example a lower-detail copy).

## The rule (firm)
On the playable surface, the drawn snow must lie within **3 cm** of the sim's surface (`swish.surfaceAt`) under and around the skier:
- on every map;
- at every quality setting;
- with every visual key at its default.

The skier is never drawn below the drawn snow. Visual relief may only go outside the playable surface, or downward (never above the sim's surface).

## What to do
1. Find the cause on `cn20` and fix it in the renderer. If the mesh is coarse on concave terrain, refine it where the curvature needs it. Don't change the sim's surface.
2. **A new API for Claude:** `swish.visual.surfaceGap({map, x, z})` returns `{simY, drawnY, gap}` (gap = drawnY − simY, in metres), using the mesh actually drawn at the current quality.
3. **A new check group, "Drawn snow = sim snow (bug 3)":** for each map's scripted line (Wall lab: the no-key rides), sample `gap` under the skier every 0.1 s. Pass when |gap| ≤ 0.03 m everywhere, at high and low quality. Report the largest gap per map, and where it is.

## Acceptance (relative checks on your machine)
1. **No sim change.** Every map's scripted line, Turn lab p14 straight, and Wall lab `ch20` / `sb26` / `cn20` with no keys at σ 0 and 1 give the same final hash before and after.
2. **Before / after on `cn20`:** the largest gap along the no-key ride at 20 m/s, before and after the fix, at high and low quality.
3. **The new check group passes** on every map. Pay attention to:
   - Berms (walls and the fe dip);
   - Rollers troughs;
   - Jumps landings;
   - Wall lab (all cells).
4. **One shot-mode still** of `cn20` with the skier at the bottom of the pipe, after the fix: skis and boots visible on the snow.

## Out of scope
- The sim surface, map geometry, physics, bots, the look of the snow beyond the fix.

## How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude.
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- If a spec can't be built as written, stop and ask in one short message before working around it.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: only for menus, layout and input, in one planned pass of scripts under 8 s each (the preview cuts scripts at ~10 s). Never for rides or sim hashes: Node covers those, and Claude checks on-screen ride results after publish. For a picture of a ride, use shot mode at a given tick.
- Tables, sweeps and bot runs: only the ones this prompt asks you to produce. Claude produces the rest after publish.
- Report: one line per acceptance item, and anything not confirmed.

For this prompt: the gap check needs the drawn mesh. If Node can't build it, run the check in one `verify_game_runtime` pass, split per map into scripts under 8 s. Claude re-runs it on the published build.

## Decisions after the report (2026-12-07)
- Accepted: the cause was the far snowfields drawn through the course area (one 60 × 45 m triangle spanning the canyon, 1.16 m above its floor), not the course mesh. Fix: snowfields cut away inside the course, and a finer drawn mesh where the gap is > 1 cm.
- Camera (the skier leaves the frame in `cn20` because `camLookTime` aims at the snow ahead, up on the far wall): not in this build. The user (2026-12-07): it goes into World look W1 (the camera trial), since the camera framing changes there anyway; recorded in `world-look/README.md`. W1 also covers the unexplained ~90 px gap between the Node camera model and the live preview.
- Before closing: time the Wall lab and Berms load with the extra triangles, against bug-2 and 1w.
