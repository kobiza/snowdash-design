# Swish Run — World look W7a: fix the World look picture and frame-rate checks, and trim the scatter's cost

This prompt is self-contained. Build on the latest published build (`w7`). Build label: **`w7a`**. No visual change except item 2's trim, no physics change, every map, ride and sim hash stays the same.

## Why
On the published `w6` and `w7` builds, Claude ran `swish.checks()` in a visible Chrome tab on an Apple M2 Pro. Several World look items fail for reasons in the checks, not in the game. Claude's own `swish.visual.shot` and `swish.visual.perf` calls on the same build show the right result.

| Item | What the suite reports | What Claude sees by hand |
|---|---|---|
| Rock kit (w5) 3, 4 and Vegetation (w6) 3: showcase picture items | 0 px of every rock shape ("NOT IN VIEW"), 0 snow-cap px, 2 sunlit / 0 shaded tree px | `swish.visual.shot({map:'showcase-scenery', segment:'run', ride:'runLog', at:1, light:'midday', quality:'high'})` shows all six rocks, caps and shaded pines. The Node part of item 3 puts them all in view |
| Atmosphere (w3) 5, Background mountains (w4) 6, Rock kit (w5) 8 frame-rate parts | "skipped (hidden tab)", or one setting at 0.8 fps (1,220–1,308 ms per frame) while the other reads ~50–85 fps | `swish.visual.perf` by hand: 60–88 fps mean, p5 ~59.5 for every setting |
| Background mountains (w4) 2, Rock kit (w5) 2: "same image as before" | No stored image for this GPU | – |
| Light keys (w2b) 2: late-afternoon horizon keys | 0 px change | The W4 ridgelines now cover the horizon, so that camera can't see the keys' effect |

## 1. Fixes
1. **Showcase picture items (W5 3 and 4, W6 3).** Find why the in-suite shot sees nothing. Likely causes: the shot runs before the showcase scenery is built, it uses a different map, segment or tick than the Node part, or the pixel mask reads the wrong render target. The fix: the in-suite shot must use the same map, segment, ride and tick as the Node part, and wait until the scenery is built (one extra frame after the map loads). Then the items should report their real pixel counts.
2. **Frame-rate items.**
   - Run each setting's measure after a warm-up of at least 1 s with that setting, so the first-frame build (shader compile, scatter build) isn't counted.
   - Run the settings in the order A, B, A, B and report the mean of each pair.
   - Decide "hidden tab" from `document.visibilityState` at the moment of the measure only.
   - If a single frame takes over 500 ms, drop it and say so in the detail line.
3. **"Same image as before" items (W4 2, W5 2, W7 2).** When no image is stored for this GPU, compare with the same shot taken in the same run with the new key set to 0. That is the old look by definition. Report "matches the key-0 shot" instead of failing.
4. **Light keys (w2b) item 2.** Move its late-afternoon horizon camera so the horizon is in view again with the W4 ridgelines on: aim above the ridges, or measure on a frame region where the sky meets the ridges. Or run that item with `mountainStyle` 0. Say which you chose.

## 2. Trim the scatter's cost
On `w7`, Skill Run at high quality: `scatter` 0 gives 72.9 fps mean, and `scatter` 1 gives 61.8 fps (~15% slower). p5 holds at 59.5 both ways, and the scatter adds 5 draw calls and ~21k triangles. The W7 target was within 5%.
- Find where the time goes (shadow pass, overdraw from the grove crowns, per-frame culling). Fix the largest cost without changing how the near scatter looks. For example: keep scatter out of the shadow pass beyond ~60 m, cull per batch chunk instead of per object, or use the 2-tier pine from 80 m instead of 150 m.
- Report the cost before and after, measured the way §1 item 2 sets up.

## 3. Report
For each item in §1: the cause found and the fix. For §2: what took the time, what you changed, and the numbers before and after.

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
- Picture checks and the frame rate: build them, but Claude runs them on the published build; don't spend time running them in the preview.
- Report: one line per acceptance item, and anything not confirmed.
