# Question for the platform AI: where did the time go on phases 2j and 2k?

Not a build prompt. Sent 2026-12-14 (2k had in fact not run yet). Not tracked in `queue.md`. Third in the series after `ask-time-accounting-1r.md` and `ask-time-accounting-1s.md`.

**Why we ask again (Claude's measurement, 2026-12-14).** The user feels every prompt is slow again. What Claude measured in the repo:
- **The prompt text did not grow.** Sent size (up to "After publish"): 1s 12.4K, 1t–1y 7.5–11.6K, 2a–2k 7.1–18.6K (median ~12K). The standard "How to verify" section is 1.7K. Over the ~12K limit: 2b 18.6K, 2i 15.7K, 2c 14.5K, 2k 13.3K, bug 6 12.9K.
- **What each prompt asks did grow.** Acceptance items: 0–7 per prompt in 1s–1y, 8–14 in 2a–2k. Almost every prompt adds 1–3 new check groups, a `verify_game_runtime` pass and 2–6 shot-mode stills. The generator prompts (2i, 2k) ask the AI for a report per ride style per template, which is close to the "data tables are Claude's" line in the scope rules.
- **The game grew under the fixed end checks.** `swish.checks()` went from 98 (1s) to 236 (2i); the core Node suite from 109 to 177. The "once at the end" run of `npm run check` + the core suite now costs more every phase, and before/after lists grew (2i: 21 values).
- **Unknown:** whether the standard section was ever stored in the AI's project instructions (`tuning-workflow.md` §6.4, ❓).

2j is the right one to ask about, like 1r was: a defaults-only change of three keys.

---

**A question only: don't change any code, don't build, and don't re-run anything to answer it.**

Phases 2j and 2k both took longer than we expected. 2j was a defaults-only change of three keys (`steerRamp`, `steerCarveCap`, `skidGrip`), much like 1r, which you once estimated at 20–25 minutes under the "How to verify" rules. Where did the time go?

For **2j**, and then more briefly for **2k**, walk us through what you did, step by step, with roughly how long each step took (estimates are fine, mark them as estimates). Please include:
- how long one run of `npm run check` takes now, and one run of the core Node check suite (177 checks); how many times you ran each, and why each repeat was needed;
- how many builds, `verify_game_runtime` passes, shot-mode stills and bot baseline re-records you did, and why;
- which steps the prompt asked for and which you added yourself (for example the "old-overlay checks" in 2j, or a bot performance baseline);
- in 2k: how much time went to building the `kick` feature, how much to the report's five styles and the payoff numbers, and how much to the new check groups;
- whether your step or turn limit cut a phase into more than one turn;
- whether the "How to verify" section from our prompts is stored in your project instructions, or you only see it in each prompt.

Also tell us: what in our prompts makes the work slow now (length, number of acceptance items, new check groups every time, stills, the before/after lists, anything unclear), and what you would change. If the end checks themselves have become slow as the game grew, say how a faster subset could look (for example only the check groups the change touches, plus the full suite once).

---

## Step 2 (for Claude, when the user pastes the answer)
Go through the answer with the user (in Hebrew), as in step 2 of `ask-time-accounting-1r.md`: mark each step **necessary**, **can be cut**, **can run once at the end**, or **Claude already does it after publish**. Then split the time into four parts: building the feature, data asked for by the prompt (reports, tables), new checks and stills, and the fixed end checks. Likely outcomes and what to propose:
- **Fixed end checks dominate** (the suite grew): change the standard section in `tuning-workflow.md` §6.3 to run only the touched check groups while working and the full suite once, or move more of it to Claude after publish.
- **Acceptance items, check groups or stills dominate:** cap them in §6.3 (for example at most ~6 acceptance items, one new check group, stills only for visual prompts).
- **Building or reports dominate:** the scope is too big; split prompts, and move per-style reports to Claude's sweeps after publish.
- **The AI added steps itself:** tighten the wording of the standard section.
Edit `tuning-workflow.md` only if the user agrees, and record the result in §6.3 as the earlier breakdowns are.

## The AI's answer (2026-12-14), summary
- **2j took three turns, ~30–40 min of work, ~9½ h on the clock.** Almost all the clock time was waiting for the user's "continue" between turns: turn 2 hit the AI's step limit, turn 1 most likely too. Each new turn re-reads files to pick up where it stopped.
- **Active time (AI's estimate):**
  - ~40% making ~12 old-reference checks ride the old values with an overlay (2d.1, 2f.1, 2f.8, 2g.1, Tempo/Arc, old ladder rides, Purple, Overturn 1 and 8, Wall steer 1 and 1b, the 1m map checks, frame reference rides, bot sanity). This was its own choice, not asked by the prompt, and it grows with every defaults phase;
  - ~20% four core-suite runs (30–90 s each); runs 2 and 4 only because of the work in between;
  - ~20% the sandbox bot baseline re-record: ~30 s per character, ~3 min, no longer fits the 120 s tool limit. The first try in one call timed out, then it recorded in 4 parts;
  - ~15% relative proofs (old build restored twice, once per turn; 5 rides × 3 cases);
  - ~5% reading and the report.
- `npm run check` ~1 min, run once. 0 `verify_game_runtime` passes, 0 stills, 3 platform builds (one per turn).
- **2k:** no record: 2k had not been sent yet (`queue.md`: not run). It was rewritten to the new "How to verify" section before sending.
- **"How to verify" is not stored** in its instructions; it sees it only in each prompt. Each prompt has to carry it.
- **Its proposals:** (1) every reference records the config it was ridden on, so a defaults change touches no check files (one-time build prompt); (2) the bot baseline out of the phase, or level 3 only; (3) while working, run only the touched check groups, the full suite once at the end; (4) a fixed checklist for the fixed per-phase steps; (5) the number of acceptance items matters more than prompt length. Its estimate for a 2j-type phase with (1)–(3): one turn, 15–20 min.

**Outcome (user decision 2026-12-14):** the AI only builds and runs `npm run check`; every other check moves to Claude after publish. New standard section and its costs in `tuning-workflow.md` §6.3.
