# Handoffs: starting a topic in a new session

Written 2026-12-08, when work moved to a new Claude account that sees only this repo (not the old conversations or the old `~/.claude` memory). Each file lets a fresh session continue one open topic at the level of the old conversation: where we are, what was decided, what's open, how we work, the history, and the next steps.

To start a topic: open a new session in this repo and paste the block under **Paste this to start** from the topic's file.

| # | Topic | File | Main docs |
|---|---|---|---|
| 1 | Rider look: riders, gear, the Locker, Character Studio, kit drops, R0–R4 (rider in the race) | `1-rider-look.md` | `rider-look/README.md`, `rider-look/character-system.md` |
| 2 | World look: pre-release graphics, packages W0–W10 | `2-world-look.md` | `world-look/README.md`, `style-guide.md` |
| 3 | Riding feel: physics improvements, real-physics comparison (Newton), tests, bots, feel probes | `3-riding-feel.md` | `physics-model.md`, `tuning-workflow.md`, `agent-playbook.md` |
| 4 | Vision and player flow: game direction, campaign flow, daily map, competition, ranks, where rewards come from, playtests | `4-vision.md` | `swish-run-gdd.md` §19a, §30–31; `rider-look/rewards.md` §3, §8 |
| 5 | Shop and rewards catalogue: the economy numbers, boxes, shop, starter pack, item rarities and sets, simulation (what rewards buy) | `5-shop-and-rewards.md` | `rider-look/rewards.md` |
| 6 | Full runs: Full 1 · Skill Run and Full 2, real start-to-finish courses that measure and widen the gap between players; the user's Full 2 rides, berm feel | `6-full-runs.md` | `prompts/phase-2a-skill-run-map.md`, `prompts/phase-2b-full-2-map.md`, `map-building.md` lessons 38-40 |
| 7 | Difficulty limits: the Maps V2 slalom generator, ladders (Load / Tempo / Speed), where the script, the bots and the user break; phase 2d | `7-difficulty-limits.md` | `prompts/phase-2c-…`, `prompts/phase-2d-…`, tuning log #91-92 |

Topics 6 and 7 feed topic 4's skill-gap questions (open questions 13-14 there): they measure, topic 4 decides.

Topics 4 and 5 meet at `rewards.md` §8: topic 4 decides where income comes from and flags each change "needs a simulation rerun"; topic 5 reruns the simulation and owns prices and odds.

Keep these files current: when a topic moves on, update its "Where we are" and "Next steps", or let it go stale on purpose once the topic docs say everything.

Things that do not travel with the repo:
- `docs/screens/` is gitignored (videos, reference frames, screenshots). It exists only on the user's Mac.
- claude.ai artifacts (the Character Studio page) belong to the old account. Republish them from the repo files.
- Old session transcripts and `~/.claude` memory. The rules that matter were moved into `AGENTS.md`.
