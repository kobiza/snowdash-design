# Rider Look: riders, gear and the Locker

Status: 2026-12-08. Kit 1.0.0 is in the game (3.2a, 3.2b, verified): the Locker runs on the kit, the panda costume included. 3.2c (Create rider) is verified. Kit 1.0.1 (neck gap fix) is in the game, verified. The race skier is still the old one until visual pass 3.

Goal: riders that look good and personal (man or woman, skin, hair or beard) and a gear collection that grows over time, built by us and shown in the game exactly as we built them. The world around them is a separate project (`docs/world-look/`).

## Folder
| Path | What it is |
|---|---|
| `character-system.md` | Design: slots, bodies, suits, rarities, loadout, style rules, decisions |
| `character-studio/` | The Character Studio (`index.html`) and the rider kit (`kit/`), the source of truth for every rider and item. Hand-off workflow: `character-studio/README.md` |
| `prompts/` | Every prompt of this project (visual pass 3.x, kit drops), listed in `docs/queue.md` under "Rider look prompts" |
| `rewards.md` | Rewards design: medals, Flakes, boxes, the shop, hidden sets and backgrounds, rider level, pacing; simulated in `rewards-sim.mjs` |
| `ideas.md` | Ideas parked for later (LED skis; item sets, now designed in `rewards.md`) |

## The rider in the race (plan, 2026-12-08)
User decision: no shortcuts (no stiff Ski-stance rider in the race first).
- **Why a rig.** Today `buildRider(look, pose)` builds new geometry for each pose: it solves knees and elbows, then makes the meshes. That fits the Locker. The race needs the rider posed every frame, so R1 builds the parts once, as rigid segments on a skeleton, and `setPose(channels)` only moves and turns them, with no allocations per frame.
- **Driven by the game's pose driver.** The race already smooths the sim into channels: `crouch, tuck, lean, angulation, brace, twist, air, extend, absorb, surge, crashed, chatter, load`. R0 records them from real runs (and from bot cell run logs), so R1 is designed against real motion.
- **Skis on the snow, legs follow.** The skis are placed on the snow along the physics ski direction and stay there in a crouch, lean or skid. The legs reach them by two-joint IK, and the feet never slide on the skis or sink.
- **First race pass (R3):** stance, turn (lean and angulation), crouch and extend, tuck, skid, air and landing. Crash, finish gesture and ghosts come in R4.
- **Proof:** the sim and race hashes stay unchanged. The Locker's three poses keep their look (new reference hashes from the studio). FPS is checked in the race on the user's machine.

## How we work
- **We build, the game copies.** Riders and gear are made and checked in the Character Studio (front, back, portrait; man and woman; Standing, Ski stance, Crouch). The game gets the rider kit verbatim into `riderkit/`, proved by SHA-256 per file and by rider hashes.
- **The Locker is data-driven.** A new item is a change in the kit only. It goes to the game as a **kit drop** (`make-handoff.py drop`) with only the changed files.
- One step at a time: send a prompt, Claude verifies on the published build, the user looks, then the next one.
- Rendering and the Locker only. The race, sim and hashes stay the same unless a step says otherwise.

## Steps
| # | Step | Prompt | Status |
|---|---|---|---|
| 3.0 | The Locker screen (rig, gear registry, loadout, `swish.locker`) | `prompts/visual-pass-3-0.md` | done (its models are replaced by 3.2) |
| 3.2a | Kit 1.0.0 part 1: copy math, paint, parts, types; sets the kit protocol | `prompts/visual-pass-3-2a.md` | done (2026-12-08) |
| 3.2b | Kit 1.0.0 part 2: copy catalog, rider, manifest; the Locker on the kit | `prompts/visual-pass-3-2b.md` | done, verified by Claude (2026-12-08) |
| 3.2c | Create rider in the Locker (guided steps behind a button; no first-run screen yet) and the Front/Back framing fix | `prompts/visual-pass-3-2c.md` | done, verified by Claude (2026-12-08). Open: the Portrait camera (Skin and Beard steps, View › Portrait) is far too close in the wide frame; fix: `docs/prompts-bugs/bug-5-portrait-camera-too-close.md` (not run) |
| drops | New gear and fixes as kit drops | `prompts/kit-drop-<version>.md` | 1.0.1 (neck gap in Ski stance and Crouch, `rider.js` only): done, verified by Claude (2026-12-08) |
| R0 | Pose recordings from the game: `swish.pose.fromRunLog`, `start/stop/last`, Copy pose recording (`swish-run.pose-recording/v1`); dev tool only | `prompts/visual-pass-3-r0-pose-recording.md` | done, verified by Claude (2026-12-09). Set 1 of 12 recordings (stance, carves, skids, tuck and pop, rollers, jumps, berms, crashes): `pose-recordings/` |
| R1 | The posable rig in the Character Studio: build once, `setPose(channels)` every frame, skis on the snow from the physics, legs by IK; channel sliders, pose presets, playback of R0 recordings | – (our work) | built and measured in the studio; look approved by the user 2026-12-09 (race poses in the Race view). Next: R2 (kit drop 1.1.0). `kit/rig.js`: Locker poses match `buildRider` (Ski stance hash-equal; Standing and Crouch differ only by the boot now fixed on the ski); all 12 recordings, 8 riders, every frame: 0 knees in the jacket, 0 mm leg gap, boots fixed on the skis. API and checks: `character-studio/README.md`, "R1" |
| R2 | Kit drop 1.1.0: the rig in the game; the Locker shows the rider in Standing (user decision 2026-12-09) and plays a recording; slot labels exported from `rider.js` | `prompts/kit-drop-1-1-0.md` (generated; game-side changes from `character-studio/drop-glue/1.1.0.md`) | done, verified by Claude (2026-12-09): hashes 24/24 and 6 race channel sets equal the studio, playback works, FPS 115–120; open: glossary check (`prompts-bugs/bug-7-glossary-locker-pose.md`, not run). The Locker on the rig, opening in Standing; dev playback of pose recordings; `slotInfo()`/`slotLabel`; new `reference-hashes.json` (Ski stance unchanged) |
| R3 | Visual pass 3, rewritten: the selected rider (`swish.locker.selected()`) replaces the race skier, posed by the pose driver; sim and race hashes unchanged. User decision 2026-12-09: no first-run flow; a player who never opened the Locker rides the default rider **Kai** (`RIDERS[0]`), and editing or picking a rider in the Locker updates the race rider | `prompts/visual-pass-3.md` (rewritten 2026-12-09) | written, not run |
| R3b | Kit drop 1.1.1: race stance (lower, further forward, poles held back) and skis on the snow after a landing (`race`, `ground` inputs) | `prompts/kit-drop-1-1-1.md` (generated) | done, verified by Claude (2026-12-13): race hashes equal the studio, skis within 0.52 cm after landings, FPS 113–118, checks 203/0/2; waiting for the user's look in the game. Approved from studio race-camera shots (`docs/screens/r3/`) |
| R4 | Crash tumble on the new rig, finish gesture, ghosts wearing their rider's loadout | – | later |
| later | Loadout in run logs, ghosts and the leaderboard portrait; earning and unlocks | – | design decided in `rewards.md`; no prompts yet |
| on hold | 3.1 LED skis | `prompts/visual-pass-3-1.md` | on hold, see `ideas.md` |

## The Character Studio: where it lives and how to run it
- **Source:** `character-studio/index.html` plus `character-studio/kit/*.js`. The repo files are the truth; the published page is only a copy.
- **Published copy:** a claude.ai artifact (link in `character-system.md` §2, "We build the riders ourselves"). It belongs to the **old Claude account** (until 2026-12-08). A session on another account can't update it: republish the studio from the repo files as a new multi-file artifact (`index.html` as the page, `kit/math.js`, `kit/paint.js`, `kit/parts.js`, `kit/catalog.js`, `kit/rider.js` as files at the same relative paths), then write the new link in `character-system.md`.
- **Run locally:** `.claude/launch.json` entry `studio-repo` (port 8793) serves `character-studio/` straight from the repo; open `http://127.0.0.1:8793/index.html`. The entries `studio` and `studio-panda` point at old scratchpad folders that no longer exist; ignore them. Without the launch file: `python3 -m http.server 8793 --bind 127.0.0.1 --directory docs/rider-look/character-studio`.
- **Module cache:** the browser caches the kit modules, so after editing `kit/` a reload can still show the old look. Before trusting a screenshot or a hash, load the kit fresh (see `character-studio/README.md`, Previewing changes).
- **Screenshots** go to `docs/screens/`, which git ignores: they stay on this machine only.

Other files in `prompts/`: `ask-rider-kit-handoff.md`, the question we asked the platform AI about how to hand the kit over (answered; it led to 3.2).
