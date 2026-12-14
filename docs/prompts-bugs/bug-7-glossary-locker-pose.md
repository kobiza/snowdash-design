# Swish Run — Bug 7: Glossary Says "Locker › Pose" Is UI Only, and `hash()` Rejects `t`

This prompt is self-contained. Build on the latest published build (kit drop 1.1.0). Build label: `bug-7`.

**One job:** two small fixes in the dev tooling from kit drop 1.1.0. No change to the riders, the kit, the Locker's look, the race or the sim.

## The bugs (seen by Claude on the published 1.1.0 build, 2026-12-09, the user's Chrome)
1. **Glossary check fails.** `swish.checks()` gives 159 pass / 4 fail / 2 skipped. The one real failure is **"UI glossary: every control has an api, and swish.help() agrees with the glossary"**, with detail: `help swish.locker.pose: glossary "Locker › Pose" says UI only`. Kit drop 1.1.0 added `swish.locker.pose(input)`, but the glossary entry for the Locker's Pose row still says it has no function. The other three failures only repeat it ("every check above passes"): Scenario (1o), Display (1n) 9 and Display (1n.1) 8. Their own hashes match (v20-r20 `bacd222f`, with the steering overlay `0269ee73`).
2. **`swish.locker.hash()` and `swish.locker.pose()` reject `t`.** `hash({ rider: 3, pose: { chatter: 1, lean: 0.2, t: 1.23 } })` throws `unknown option "t"`. The kit's `setPose` takes `t` (seconds; it drives the chatter judder), so a channel set with chatter can only be checked at `t` = 0.

## What to do
1. In the UI glossary, give **Locker › Pose** its function, `swish.locker.pose`, like the other Locker rows that have one. Check the two other rows kit drop 1.1.0 added (**Play pose recording** / **Stop**, **Paste pose recording**): if they're marked UI only, link them to `swish.locker.play` and `swish.locker.stop`.
2. In `swish.locker.hash({ rider, pose })` and `swish.locker.pose(input)`, accept `t` (a number, in seconds) in a channel set, and pass it to `setPose` unchanged. Every other unknown option still throws.

## Out of scope
- `riderkit/`: don't touch it.
- The Locker's look and layout, the race, the race camera, the sim, bots, config defaults.

## Done when
- `swish.checks()`: the glossary check passes, and so do the three checks that only repeated it. No other check changes.
- `swish.locker.hash({ rider: 3, pose: { chatter: 1, lean: 0.2, t: 1.23 } })` returns a hash, and it differs from the same call with `t: 0` (the judder moves the parts).
- `swish.locker.hashes()` is unchanged, and the kit files still match `MANIFEST.json`.
- The race is unchanged: same hashes as the build before this prompt, in Node.

## How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude. Claude also compares `swish.locker.hashes()` with the studio in the same browser, so don't try to match geometry hash values yourself (only the SHA-256 of the files and the triangle and mesh counts).
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- If a spec can't be built as written, stop and ask in one short message before working around it.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: only for menus, layout and input, in one planned pass of scripts under 8 s each (the preview cuts scripts at ~10 s). Never for rides or sim hashes: Node covers those, and Claude checks on-screen ride results after publish. For a picture of a ride, use shot mode at a given tick.
- Tables, sweeps and bot runs: only the ones this prompt asks you to produce. Claude produces the rest after publish.
- Report: one line per acceptance item, and anything not confirmed.
