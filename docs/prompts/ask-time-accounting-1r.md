# Question for the platform AI: where did the time go on phase 1r?

Not a build prompt. Send it only after phase 1r has finished and been reported. Not tracked in `queue.md` (that file lists build prompts only). Step 2 (reading the answer with the user) is described at the end of this file.

---

**A question only: don't change any code, don't build, and don't re-run anything to answer it.**

Phase 1r was a defaults-only change of three keys, but it took much longer than we expected, and the recent phases (1p, 1p.1, 1q) also felt slower. Where did the time go?

Walk us through what you did on 1r, step by step, with roughly how long each step took. Please include:
- how many times you ran each build, check suite, preview run or re-record, and why each repeat was needed;
- which steps our prompt asked for and which you added yourself;
- what was slow because of your environment (for example, your machine's fingerprint differs from the user's `6d935606`).

Give numbers where you can (estimates are fine, mark them as estimates). Also tell us what you think could be skipped or run once at the end. We verify every published build ourselves on `6d935606` (`swish.checks()`, the bot baseline, and a fixed set of regression rides), so some of your checks may be duplicates.

---

## Step 2 (for Claude, when the user pastes the answer)
Go through the answer with the user (in Hebrew). For every step, mark one of:
- **necessary** (only the platform AI can do it: code, build, its own-machine checks needed to know the build works);
- **can be cut**;
- **can run once at the end** (not after every edit);
- **Claude already does it after publish** (`swish.checks()`, the T1 bot baseline on `6d935606`, the closed test set in `docs/tests/`, acceptance hashes on `6d935606`).

If the answer is too vague to judge a step, ask one short follow-up for that step only. End with a short list of concrete wording for future prompts (for example a standard "How to verify" section). Offer to write it into `docs/tuning-workflow.md` or a prompt template only if the user agrees.
