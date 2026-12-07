# Build Ledger

One row per published build the test set ran on. Says what kind of change the build was, so a test result can be read against it. Kinds: **code** (mechanism, fix, new map: re-run the baseline, triage, check the working overlay still applies) and **promote** (only defaults changed: the new baseline must reproduce the old working hashes exactly). See [`README.md`](README.md) §6.

| Build | simCode | Fingerprint | Kind | Defaults changed | Working overlay after | Snapshots recorded (run #) |
|---|---|---|---|---|---|---|
| phase-1q | `88b11a05` | `6d935606` | code (start rule, Turn lab, `start`) | none | `{steerCarveCap 1.05, steerRamp 0.15, overturnAngle 100, overturnFade 15}` | working: run 1 (stage 1); run 2 (stage 2); run 3 (stage 3); run 4 (stage 4); baseline: not yet |
| phase-1r (pending: prompt [`phase-1r-promote-steering-defaults.md`](../prompts/phase-1r-promote-steering-defaults.md), not published yet) | — | `6d935606` | promote | `steerCarveCap` 0 → 1.05, `steerRamp` 0.1 → 0.15, `overturnAngle` 0 → 100 | `{}` after the promote | baseline run must reproduce the 68 working hashes of runs 1–4 |
| phase-1s (live label still "phase-1r") | `e490620e` | `6d935606` | code (`loadN`, load cue, `gripLoadGain` default 0, 12 fast-entry Berms cells; Berms `e4eaa729` → `1773b163`) | none (new keys default off) | unchanged `{steerCarveCap 1.05, steerRamp 0.15, overturnAngle 100, overturnFade 15}` | working: run 5, all 68 saved hashes same (Berms run with the new map hash; pilot file update pending the user's OK); no new snapshots |
| phase-1u | `41b6929b` | `6d935606` | code (`surfaceSteer` default 0; fields `crossTilt`, `surfaceTurn`, `skiTurn`) | none (new key default off) | unchanged; candidates `gripLoadGain` 0.25 (accepted, in working.json), `surfaceSteer` 0.5 (measured, run 8) | run 7 = run 6 for 159/159; no new snapshots |
