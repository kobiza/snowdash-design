# Feel Probes: Automated Feel Checks by Player Profile

A **feel probe** answers a feel question ("how do fast turns feel?", "how do jumps feel?") without the user riding. It goes: question → scenario (maps, segments) → player profiles → feel metrics → a report that compares the profiles. The working mode (the agent runs the whole cycle, and the user watches replays and decides) is in [`agent-playbook.md`](agent-playbook.md) §3.8.

Status: **pilot done** (tuning log #47, 2026-12-04) with the tools in phase-1l. The tools the probes need are listed in §4. They aren't built yet.

## 1. Player profiles
| Profile | Represents | Target model |
|---|---|---|
| **Perfect** | The physics' limit for the question | Search with an objective per probe (max speed, max height, min skid), with oracle knowledge |
| **Skilled** | A player who follows `technique.md` | Reaction ~0.12 s, small timing spread, knows every technique |
| **Average** | A normal player | Reaction ~0.2 s, medium spread, presses longer, sometimes misplaces a release, doesn't always pump |
| **Weak** | A beginner | Reaction ~0.3 s, long presses, overcorrects, doesn't know pump or absorb, does the beginner reversal (#30) |

Every human profile also has an **aim margin**: how far from the pole it aims. The weak player aims at the gate centre, the skilled player close to the pole. Human profiles run with 10–20 seeds and are reported as median and spread, never as one ride.

**Pilot approximation (phase-1l):** profiles as L3 bot-key overlays (values in tuning log #47). Use it only for speed, carve and skid by profile. Its pass counts aren't meaningful (§3).

## 2. Feel metrics (from `feel-language.md` axes)
| Axis | Metric | In the run log today |
|---|---|---|
| Responsiveness | press → heading-rate onset | partly (`gates[].turnStart`, 10 Hz samples) |
| Turn authority | line radius vs. limit radius | yes (`measure.turns[]`, `usedMargin`) |
| Grip | carve share, min carve, skid starts and time | yes |
| Momentum | speed lost per turn, speed out | yes (`arrivalSpeeds`, `speedOut`) |
| Skill payoff | time and speed gap between profiles | from the probe |
| Forgiveness | does the weak profile finish, how often does it skid or crash | from the probe |
| Air / landing | airtime, apex, impact vs. threshold, absorbed landings | yes (`measure`) |

## 3. Pilot lessons (tuning log #47)
- **The built-in L3 bot isn't a human model.** It aims ~2 m off centre in a 4.5 m gate (the pole line), so tiny key changes flip pass and fail. It doesn't adapt to the config either: under a steer ramp it doesn't press earlier, so it fails even on its own keys.
- **Open-loop `simulate` works well for mechanism questions** (tap length × speed), in under a second per ride.
- **Samples are 10 Hz,** too coarse for responsiveness metrics.
- **No way to show the user a ride:** a bot cell's run log can't be opened in Replay from a link.

## 4. Tools needed
**Phase 1o** (`prompts/phase-1o-scenario-tests-watch-mode.md`, user decision 2026-12-04) builds items 4 and 5 first, plus **scenario tests**: the agent computes the presses of each player level by hand (no closed-loop player yet), writes them with notes and expectations as `swish-run.scenario/v1`, runs them in batch (`swish.scenario.run`), and sends the user Watch links only for failed expectations. Items 1–3 (stepper, observation, controllers) come after, when precomputed inputs stop being enough.

1. **Stepper:** `swish.sim.start({map, segment, character, environment, config, entrySpeed, seed})` → `observe()`, `step(input, n)`, `snapshot()` / `restore()`, `note(text)`, `runLog()`. It uses the game's own sim, and its run logs replay like any other.
2. **Observation:** rider state, gates ahead, terrain profile ahead within sight, the geometric feature class, events; plus an opt-in `oracle` (e.g. predicted touchdown) for the perfect player.
3. **Controller in the run spec:** `controller` (source string) + `params` + `seeds`, run in workers, so the agent's own players fill the matrix.
4. **Sample rate option** (up to 120 Hz) for run logs.
5. **Watch mode:** Replay with the input overlay (←/→/↓), a timeline of presses, notes as captions, physics events, a large clock, slow motion, scrubbing, `M` to mark a moment; opened by a link `?dev#watch=<run log>&at=<s>`; a ghost for a second run.
6. **Run history:** the last 50 runs kept automatically (`swish.runs.history()`).
7. **Named player presets** (user, 2026-12-04): once a few agent players prove useful, they go into the game as built-in presets with a name and a version (e.g. `player: "weak@1"`), so a spec names the preset instead of carrying the whole definition; overrides go on top. Until then the code lives in [`players/`](players/README.md).
8. Later: `swish.feel(runLog)`, rating after a run, a blind A/B trial link, parametric micro-scenarios.

### Roadmap (agreed direction, 2026-12-04)
Note (2026-12-08): the phase numbers 1r and 1s planned here were used for other prompts (1r promoted the steering defaults, 1s added berm load). The feel-tool steps below are renamed Feel A–C; they get a real phase number when written. None of them is built yet.

| Step | Contents | Needs a build | Status |
|---|---|---|---|
| **1o** | Scenario tests (precomputed inputs + notes + expectations, batch run), sample rate, Watch mode, Try it, marks | yes | done (phase 1o; `swish.scenario.run`, Watch links) |
| Agent side, now | Scenario catalog per feel goal and player level (`scenarios/`, catalog 01 turning done, #57); expectation thresholds with the user; experiment ledger; scores in `feel-goals.md` | no | running |
| **Feel A** (was "1r") | Stepper with snapshot/restore, observation (+ oracle), controller in run specs (workers), `entrySpeed`/start state (start state came in 1q), named player presets | yes | not written; write after 1o is used and its gaps are known |
| **Feel B** (was "1s") | The user's feel as data: run history (last 50), rating after a run (feel axes + 1–5), blind A/B trial link (`#trial=`), reading them from the user's Chrome tab | yes | not written |
| **Feel C** (was "1r") | `swish.feel(runLog)` metrics computed in game, parametric micro-scenarios (one turn of R at v, one kicker of h), feel baselines per build | yes | not written |
| Physics | G1b: the over-turn itself breaks the edge (from tuning log #49). Catalog 01 (#57): cap 1.2 passes G1b but makes the slalom less forgiving, so G1b needs its own mechanism | yes | done: phase 1p/1p.1 (overturn rule), default since 1r |

## 5. Probe catalog
| Probe | Scenario | Metrics | Targets (to agree with the user) |
|---|---|---|---|
| Fast turns | Slalom ladder v17 / v20, Arc track a17 / a20 | speed out, carve, skid, usedMargin, time gap by profile | not set |
| Jumps and landings | Map C (phase 1m), Test Mountain kicker | airtime, apex, landing grade, crashes by profile | not set |
| Rollers / pump | Rollers | timed vs. no input vs. hold, time on snow | `technique.md` §4 checks |
