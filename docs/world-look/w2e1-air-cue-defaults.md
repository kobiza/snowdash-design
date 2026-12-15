# Swish Run — World look W2e1: stronger rider shadow and landing puff defaults

This prompt is self-contained. Build on the latest published build (`w2e`). Build label: **`w2e1`**. Defaults only: no new feature, no physics change, every map, ride and sim hash stays the same.

## Why (measured by Claude on `w2e` in Chrome, Jumps & landings `b24-22`, default scripted ride, midday, 640 × 400 shots)
- **Rider shadow:** it works and sits straight below the rider. In the air (t 3.3, 2.9 m up) it shows on the snow below the rider with a clear gap, which is the height cue we wanted. At the current defaults (0.45 / fade 6 / grow 1.8) it is only 0.12 opaque at that height, too faint to read. Trial values 0.6 / fade 12 / grow 1.5 read clearly in the air and stay soft on the snow.
- **Landing puff:** at `landPuffSize` 1 it covers 0.76% of the frame 0.1 s after landing (target 1.5%). At 2 it covers 2.8%, but at 2–2.5 it turns into big soft white patches across the whole landing slope that look like fog. 1.5 is the chosen middle.

## Change
| Key | Old default | New default |
|---|---|---|
| `contactShadow` | 0.45 | 0.6 |
| `contactShadowFade` | 6 | 12 |
| `contactShadowGrow` | 1.8 | 1.5 |
| `landPuffSize` | 1 | 1.5 |

- `contactShadowSize` stays 1.3. Ranges stay as they are.
- A saved tuning that still holds the old W2e defaults moves to the new ones, the same way W2e moved the old camera defaults. Any value the player set stays.

## Check group "Air cues (w2e)"
- Item 1 (defaults) checks the new values.
- Item 2: the opacity check uses the new formula values. At t 3.3 the expected opacity is 0.6 × (1 − h / 12)².
- Item 3 (puff ≥ 1.5% of the frame at landing + 0.1 s) should now pass. Report its value.
- Everything else stays as it is.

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
