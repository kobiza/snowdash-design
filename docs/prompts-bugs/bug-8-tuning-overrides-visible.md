# Swish Run — Bug 8: Show Every Tuning Change in One Place, Reset It There, and Make Trial Links Work

This prompt is self-contained. Build on the latest published build (`phase-2d`). Build label: `bug-8`.

**One job: the player must always know which tuning they ride, see every changed value in one place, and reset it there.** Plus trial links that apply a tuning for one session. No physics, bot, map, HUD-measure or default change. Every ride hash stays the same.

## The bugs (seen on the published phase-2d build, 2026-12-10, the user's Chrome)
1. **Hidden changes.** The user's **My current tuning** held `steerCarveCap` 1.2 and `skidGrip` 16, left over from earlier tests. The user didn't know. Nothing on screen said the tuning differed from **Built-in defaults**. Only a config export showed it (`context.tuning.differsFromDefaults`). So the user's rides weren't on the same physics as the bots, which run on Built-in defaults.
2. **No single list of changes.** To find what differs, the user must open each Tune group and compare by eye.
3. **Reset is hard to find.** The only reset is **Tune › Data › Presets › Reset all**. It sits in Presets, where nobody looks for it, and there is no reset for one value.
4. **Trial link didn't apply.** Opening `?dev&gen=slalom&v=17&t=1.6&m=0.6&w=4.5&n=8&slope=auto#tuning={"steerCarveCap":1.3,"skidGrip":14}` (the fragment URL-encoded) loaded the course. The tuning stayed `steerCarveCap` 1.2 / `skidGrip` 16, and nothing on screen mentioned the fragment.

## Part 1: Tune › Changes
A new section at the **top of Tune**, named **Changes**, always visible when Tune opens:
- One row per config key whose value differs from Built-in defaults. Each row shows the key's label (as in its Tune group), its Tune group, the **default**, the **current value**, and its **source**: `saved` (My current tuning), `preset <name>`, `trial link`, or `live` (changed in the panel and not saved yet, if your panel has that state).
- Every row has a **↺** button that sets that key back to its default and saves it, like editing the field by hand.
- A **Reset all** button at the top of the section, doing exactly what **Tune › Data › Presets › Reset all** does. Keep the one in Presets too.
- Rows are grouped by kind: **physics / rules** first, then **environment / map / character**, then **display / cosmetic**. A display-only change must not look like a physics change.
- With no changes, the section reads **"Built-in defaults: no changes"**.
- The list must come from the **same source** as `context.tuning.differsFromDefaults` in exports, so the screen and the run log can never disagree.

## Part 2: always-visible tuning badge
- A small badge next to the **Tune (P)** button in the top bar: **"Defaults"** (quiet) when nothing differs, **"My tuning · N changes"** (in a warning colour) when N keys differ, **"Trial · N changes"** during a trial link (Part 4).
- Clicking the badge opens Tune scrolled to **Changes**.
- In every Tune group, a changed field gets a small coloured dot and its own **↺** (same action as in Changes).

## Part 3: say it before the run
- In the waiting state, under **"Ready: press any key to go"**, add one short line when the tuning isn't Built-in defaults: **"Riding with My tuning: N changes"** (or **"Trial tuning: N changes"**). No line on defaults.
- Same line on the **Maps V2 › Slalom** card and on the map card of any map, under the Ride button.

## Part 4: trial links
- `#tuning=<URL-encoded JSON object of key: value>` (works with or without `?dev`, and together with `?gen=…` or any map URL) applies those values **on top of My current tuning, for this page session only**. It is **not saved**: reloading without the fragment returns to My current tuning.
- If a trial link syntax already exists under another name, keep it working and add this one. Say what it was.
- While a trial is active: the badge reads **"Trial · N changes"**, the Changes rows from the link show source `trial link`, and Changes shows two buttons: **Keep** (save the trial values into My current tuning) and **Discard** (drop them now, back to My current tuning).
- An unknown key or an out-of-range value in the fragment: show a short message naming the key, apply the valid part, never fail silently.
- Exports and run logs during a trial: `context.tuning.source` = `"Trial link"`, and `differsFromDefaults` lists the trial values as they apply.
- `swish.trialLink(overlay, url?)` returns such a link for the current page, or for `url` if given (so Claude can build links without hand-encoding).

## Part 5: glossary and help
- Glossary entries (with their exact labels and paths) for **Tune › Changes**, its **↺**, its **Reset all**, the tuning badge, **Keep**, **Discard**, and the waiting-state line. Export notes for `context.tuning.source` `"Trial link"`.
- `swish.help()` describes `swish.trialLink` and the `#tuning=` fragment.

## Checks (add a group "Tuning visibility" to `swish.checks()`)
1. On Built-in defaults: Changes is empty, badge "Defaults", no waiting-state line.
2. Change one physics key and one display key: Changes lists exactly those two, in their kind groups, with default, value and source `saved`; badge "My tuning · 2 changes"; the list equals `context.tuning.differsFromDefaults` of a config export.
3. **↺** on one row: that key is back at its default, the other stays. **Reset all** in Changes: same result as Presets › Reset all (same config hash).
4. Trial link with two keys: applied (config hash = My current tuning plus those two), source "Trial link", badge "Trial · 2 changes"; reload without the fragment → back to My current tuning; **Keep** saves them; **Discard** restores the previous config hash.
5. A fragment with an unknown key and an out-of-range value: a message names both, the valid key applies.
6. `swish.trialLink({skidGrip: 14})` round-trips: opening the link gives a config with `skidGrip` 14 and source "Trial link".
7. The UI glossary check passes.

## Out of scope
- Any default, physics, bot, map or ride change. The look of Tune beyond the new section, dots and ↺ buttons. Preset storage format.

## Done when
- Changes, the badge, the dots, ↺, the waiting-state line and trial links work as described, from the screen and from `swish`.
- Checks 1–7 pass.
- Every ride hash, map hash and reference ride is the same as on `phase-2d` (relative check, before vs. after, in Node).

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

For this prompt: use `verify_game_runtime` once to see Tune › Changes, the badge in both states, the waiting-state line and a trial link with Keep / Discard.
