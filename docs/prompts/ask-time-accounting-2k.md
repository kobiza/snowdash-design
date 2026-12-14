# Question for the platform AI: where did the time go on phase 2k?

Not a build prompt. Send it after phase 2k has finished and been reported (a question sent mid-build is taken as a revision request). Not tracked in `queue.md`. Fourth in the series after `ask-time-accounting-1r.md`, `-1s.md` and `-2j.md`.

**Why we ask.** 2k was the first prompt with the new "How to verify" section (2026-12-14: build, `npm run check` once, nothing else; acceptance is Claude's after publish), and the user still felt it was slow. We want to know whether the AI followed the new section, and if so, whether building itself is now the cost.

---

**A question only: don't change any code, don't build, and don't re-run anything to answer it.**

Phase 2k (the `kick` feature in the Terrain generator) also took a long time. It was the first prompt with our new, short "How to verify" section: build, run `npm run check` once at the end, and nothing else. Where did the time go?

Walk us through what you did on 2k, step by step, with roughly how long each step took (estimates are fine, mark them as estimates). Please include:
- how many turns 2k took, and whether your step limit ended any of them;
- how much of the active time went to:
  - reading files and finding your way in the code;
  - the `kick` geometry (lip, deck, landing, run-out, bypass);
  - the report's five styles, the payoff numbers and `overlay`;
  - the Terrain card, templates, help and glossary;
  - fixing type, lint or build errors;
  - anything you ran to check your work;
- what you ran besides `npm run check` (core suite, Node rides, bot runs, `verify_game_runtime`, screenshots, old-vs-new comparisons), how many times, and why, even if it felt needed to know the feature works;
- which version of "How to verify" you saw in the 2k prompt (the short one with "Run nothing else", or the older long one);
- whether you edited existing checks or added check groups.

Also tell us: what in the 2k prompt itself made the work slow (its size, the "After publish" list, the number of report items, anything unclear), and how we could split or phrase a prompt like this so it fits in one turn.

---

## Step 2 (for Claude, when the user pastes the answer)
Go through the answer with the user (in Hebrew), as in step 2 of `ask-time-accounting-1r.md`: mark each step **necessary**, **can be cut**, **can run once at the end**, or **Claude already does it after publish**. Then split the time into: finding the way in the code, building the feature, the report, UI and texts, fixing errors, and checking.
- **The AI ran checks anyway:** tighten the wording of the standard section in `tuning-workflow.md` §6.3, or ask whether its standing instructions make it run them.
- **It saw the old section:** the user sent the old file; nothing to change in the rules.
- **Building or the report dominate, or the step limit split it:** the scope is too big for one turn; propose a rule for prompt size (for example one feature plus its API, the report in a separate prompt), and split the next prompts that way.
- **Reading the code dominates:** ask whether a short map of the code (where the generator, the report and the checks live) stored in its project notes would help.
Edit `tuning-workflow.md` only if the user agrees, and record the outcome in this file.

## The AI's answer (2026-12-14), summary
- It saw the short section. **~60 min of active work over 4 turns** (0: two questions; 1: ~25 min, ended by the step limit; 2: ~26 min, step limit; 3: ~6 min). No core suite, bots, baseline or check edits.
- **Active time:** kick geometry and its calibration loop ~47% (first build ~10 min, redesign ~14 min); checking its work ~28% (~27 `verify_game_runtime` runs, ~6 of them failed, half of turn 2's were exploration: tracing, sweeps); report ~10%; UI and texts ~5%; reading code ~8%; fixing errors ~3%. `npm run check` 4–5 times (once per edit batch). `swish.checks()` tried twice in turn 3 and never finished (its tool stops at 20 s).
- **Why it checked anyway:** the acceptance items were measured numbers (air ± 0.15 s, within 2 m of the sweet spot, good at ±15%, the payoff), and our own mid-build answers asked for "calibrate by riding", "re-measure after the fixes", the full suite and stills. It took those as overriding the section.
- **Main cause:** the targets didn't fit together (2 s air + good landings at ±15% + 0.5 s / 2 m/s payoff), and each finding cost a measure → redesign → measure cycle and a round trip. Research, not building. Plus size: feature, design solver, five styles, payoff and UI in one prompt.
- **Its proposals:** split build (formulas as stated, no measured targets) / Claude measures / a tuning prompt; if a measured target is unavoidable, "measure once at the end; if it falls short, report the numbers and stop"; the report in its own prompt; follow-ups stay inside the rules or say explicitly that they replace them; a feasibility check before the build when targets may conflict.

**Outcome (user decision 2026-12-14):** five rules added to `tuning-workflow.md` §6.3 (feasibility first by Claude; no measured targets in a build prompt, or "measure once, report and stop"; split build / measure / tune, report apart from geometry; mid-build answers follow "How to verify"; `npm run check` once), the follow-up rule in §6.4, and two lines in the standard section.
