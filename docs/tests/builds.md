# Build Ledger

One row per published build the test set ran on. Says what kind of change the build was, so a test result can be read against it. Kinds: **code** (mechanism, fix, new map: re-run the baseline, triage, check the working overlay still applies) and **promote** (only defaults changed: the new baseline must reproduce the old working hashes exactly). See [`README.md`](README.md) §6.

| Build | simCode | Fingerprint | Kind | Defaults changed | Working overlay after | Snapshots recorded (run #) |
|---|---|---|---|---|---|---|
| phase-1q | `88b11a05` | `6d935606` | code (start rule, Turn lab, `start`) | none | `{steerCarveCap 1.05, steerRamp 0.15, overturnAngle 100, overturnFade 15}` | working: run 1 (stage 1); run 2 (stage 2); run 3 (stage 3); run 4 (stage 4); baseline: not yet |
