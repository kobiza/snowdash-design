# Swish Run — Bug 10: Levels freeze the browser while the bot times the course

This prompt is self-contained. Build on the latest build (`phase-2n`). Build label: **`bug-10`**. No physics change and no change to any course: every level, Terrain spec, fixed map and ride keeps its hash.

## The bug (measured by Claude on `phase-2n`, simCode `e6f7d8c6`, in Chrome)
- `swish.levels.load('c1-first-arc')` the first time in a page session blocks the main thread for **17.8 s in one piece**. A 50 ms heartbeat timer measured one gap of 17,811 ms. A second load in the same session takes 3 ms, because the result is cached in memory only.
- Every level uses `time=bot`. The L2 bot rides the course to time the gates before the course is built, all of it synchronously on the main thread. Levels that take 3 bot rounds (The Valley, Wall to Wall, Mountain Run) will block for longer.
- **After a reload the game restores the last map** (here `v2-terrain`, the level spec with `time=bot`) **and blocks again at startup.** The memory cache is gone, so the page freezes on every reload.
- In the editor, the studio sits on "Loading studio" while the game preview is blocked. The user saw the whole browser freeze and couldn't use the editor. Verification of phase 2n had to stop.

## The fix
1. **Levels never run the bot at load time.**
   - Compute the bot timing for the 7 chapter-1 levels once, now, on your machine.
   - Store the result as frozen data in the level table: whatever the build step needs, e.g. the final gate times or positions per level, plus the resulting map hash.
   - At runtime a level builds from that frozen data, with no bot ride.
   - A level whose spec no longer matches its frozen data (spec string or code changed) shows the existing level error. It doesn't silently re-time.
2. **Custom Terrain specs with `time=bot`** (Map screen › Custom maps › Terrain, trial links, `swish.v2.load`) still time with the bot, but never block the page.
   - Run the timing in a Web Worker if the sim runs there; otherwise cut it into slices of at most 30 ms that yield to the browser between slices.
   - While it runs, show a small "Preparing course… n%" message where the course will appear. Esc or Back cancels it.
   - Cache the result in localStorage, keyed by the spec string, the sim fingerprint and the code version, so a reload doesn't time the same spec again.
3. **Startup never blocks.** If the last map needs bot timing that isn't cached, start with the "Preparing course…" message instead of a frozen page. This rule applies to any map that needs a long build.
4. `swish.levels.check` and the API calls that need bot rides may stay heavy, but they must be async and yield the same way, so `await` works and the page keeps drawing.

## Acceptance
- **No long freeze:**
  - Cold load of each of the 7 levels, with the memory cache cleared and localStorage cleared: the longest main-thread block is ≤ 200 ms (heartbeat timer, as above).
  - Cold page start with the last map set to a level, and with it set to an uncached `time=bot` Terrain spec: no block over 200 ms. The page draws and responds within 2 s.
- **Nothing changes:**
  - All 7 levels give the same map as `phase-2n`, with the same `mapHash`: First Arc `ddc98654`, Pole Dance `6ac5b457`, Rolling Hills `03509462`, The Valley `49b2550d`, Ledge `ca1938a1`, Wall to Wall `0e05430a`, Mountain Run `c8af7906`. Same gate positions, and the same final hash on one scripted ride per level.
  - A custom `time=bot` spec gives the same map whether it was timed in one go (old code), in slices or in a worker, and whether it came from the cache or not.
- **Check group "No long freeze (bug 10)":** these checks, async, with the heartbeat measurement built in.
- The glossary has the "Preparing course…" message and any new API.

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
