# Handoffs: starting a topic in a new session

Written 2026-12-08, when work moved to a new Claude account that sees only this repo (not the old conversations or the old `~/.claude` memory). Each file lets a fresh session continue one open topic at the level of the old conversation: where we are, what was decided, what's open, how we work, the history, and the next steps.

To start a topic: open a new session in this repo and paste the block under **Paste this to start** from the topic's file.

| # | Topic | File | Main docs |
|---|---|---|---|
| 1 | Rider look: riders, gear, the Locker, Character Studio, kit drops, R0–R4 (rider in the race) | `1-rider-look.md` | `rider-look/README.md`, `rider-look/character-system.md` |
| 2 | World look: pre-release graphics, packages W0–W10 | `2-world-look.md` | `world-look/README.md`, `style-guide.md` |
| 3 | Riding feel: physics improvements, real-physics comparison (Newton), tests, bots, feel probes | `3-riding-feel.md` | `physics-model.md`, `tuning-workflow.md`, `agent-playbook.md` |
| 4 | Vision: game direction beyond the core time trial (competition, ranks, prizes, playtests) | `4-vision.md` | `swish-run-gdd.md` §19a, §30–31 |
| 5 | Shop and rewards: medals, Flakes, boxes, sets, shop, rider level | `5-shop-and-rewards.md` | `rider-look/rewards.md` |

Keep these files current: when a topic moves on, update its "Where we are" and "Next steps", or let it go stale on purpose once the topic docs say everything.

Things that do not travel with the repo:
- `docs/screens/` is gitignored (videos, reference frames, screenshots). It exists only on the user's Mac.
- claude.ai artifacts (the Character Studio page) belong to the old account. Republish them from the repo files.
- Old session transcripts and `~/.claude` memory. The rules that matter were moved into `AGENTS.md`.
