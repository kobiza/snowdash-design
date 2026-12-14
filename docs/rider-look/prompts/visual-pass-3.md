# Swish Run — Visual Pass 3 (R3): The Locker Rider in the Race

## Why
The Locker runs on our rider kit 1.1.0: every rider is built once with the rig (`riderkit/rig.js`, `buildRig`) and posed with `setPose`. The rig is verified in the game: its hashes match our Character Studio in the three Locker poses and in race poses built from the pose channels. This pass puts that rider **in the race**, in place of today's skier. The rider wears the look picked in the Locker, and your race pose driver moves it, channel for channel. Build on the latest published build, and don't undo anything other prompts changed. **No kit files in this prompt**: everything comes from the kit API you already have.

## Rules
- **Rendering only.** No changes to the simulation, physics, gates, bots, checks, config defaults, the hitbox or the camera target (the camera keeps following the physics position, never a part of the rider). Determinism and replay must stay identical, with identical hashes.
- **Headless stays headless:** bots, checks, `swish.replay`, `swish.pose.fromRunLog` and Node must not load the kit or the rider.
- Don't touch `riderkit/`. Every piece of glue is in your own files.
- The **physics character** (`base`, `green`, `orange`, `purple`, `yellow`, `teal` and its multipliers) and the **rider's look** are separate. The look never changes physics, and the physics character never changes the look.

## 1. Which rider rides
- **No first-run flow** (user decision). A player who has never picked a rider in the Locker rides **Kai** (`RIDERS[0]`, his preset look).
- A player who picked or edited a rider in the Locker (rider chips, gear, Create rider, Reset rider) rides that rider: the look of `swish.locker.selected()`, saved on the device as now.
- A Locker change shows from the next run start (or at once if no run is going). There is no swap in the middle of a run.

## 2. Building and posing the race rider
- Build the race rider **once per look** with `buildRig(look)`, with no `opts`. When the look changes, build the new one and dispose of the old one's geometries.
- **Every drawn frame:** call `setPose(rig, input)` with one reused input object that holds:
  - the 13 pose channels from your race pose driver: `crouch, tuck, lean, angulation, brace, twist, air, extend, absorb, surge, crashed, chatter, load`, with the same values the race view uses now (exactly what `swish.pose` records);
  - `t` = the sim time in seconds (it drives the kit's chatter judder);
  - the root placement `px, py, pz, yaw, pitch, roll`: the skier root position and its Euler YXZ rotation, **exactly as the race view sets them for today's skier** (the same values the pose recording's `px … roll` fields record, from `render/skiframe.ts`).
- `rig.root` stands with the skis' base on its own y = 0 plane and faces +Z. If today's skier root uses another forward axis or another height origin, add a fixed offset in your glue, never in the kit. The proof is in §5: the skis sit on the snow.
- The kit places the skis, the legs (by IK), the arms and the poles itself. Remove the old skier's own leg, ski and arm placement from the race; it would fight the rig.
- **`crashed`:** feed the eased value, as the race view eases it now, but per second (§3). The kit's crash pose is a placeholder (low, arms out). Keep today's cosmetic crash tumble on the root, on top of it. The real tumble on the rig comes later.
- **Shadows:** the rider casts and receives shadows on high, as today's skier does; low keeps a simpler shadow.
- **Load:** the kit loads at game start in the background, in the browser only. If it isn't ready when a run starts, that run shows today's skier, and the kit rider takes over from the next run start. Don't wait for the kit before the run starts.

## 3. Frame-rate-free race view
Three effects in today's race view step **per drawn frame**. Make them per second, so they look the same at any frame rate. At 60 FPS they must give the same values as today (floating-point only).
- The `crashed` ease of 0.2 per frame becomes a rate of 13.4 per second: `x += (target − x) · (1 − e^(−13.4·dt))`.
- The chatter judder of +1.7 rad per frame on today's skier goes away. The kit's judder takes over, driven by `t`.
- In the air the lean target halves per frame. Make it `e^(−41.6·dt)` per step (½ per frame at 60 FPS). This is inside the pose driver, so the recorder changes with it. `swish.pose.fromRunLog(runLog, { hz: 60 })` must give the same recording as before (byte-identical JSON on the same run log, timing fields aside). If floating-point makes any value differ, report the largest difference.
- If you find more per-frame steps in the race view or the pose driver, convert them the same way and list them in the report.

## 4. Fallback and agent API (behind `?dev`)
- **`swish.rider.model(name?)`**: `'kit'` (the default) or `'classic'` (today's skier), for comparing. With no argument it returns the current one. It isn't saved and it isn't a config key.
- **`swish.rider.info()`** returns `{ model, rider, name, loadout, kitVersion, triangles, meshes, drawCalls: { colour, shadow } }` for the race rider.
- **`swish.rider.hash(pose)`**: `pose` is a Locker pose name or a channel set, as in `swish.locker.hash`. It poses the race rider's own rig that way, takes `riderHash(rig.root)`, and puts the rig back. Outside a run it builds the race rider's look off screen.
- **`swish.rider.probe()`**, during a run, for the current drawn frame, returns:
  - `t`, `tick`, `mode`, the 13 channels and the root (`px … roll`) as passed to `setPose`;
  - for each ski: the world position of the ski base under the binding, `swish.surfaceAt` there, and the gap (ski base minus snow, in metres).
- Add them to `swish.help()` and the glossary.

## 5. Out of scope
- Ghosts: they stay as they are. Ghosts that wear their rider's loadout come later (R4), together with the crash tumble on the rig and the finish gesture.
- The kit, the Locker (apart from §1's "the selected rider rides"), new gear, the shop, unlocks, earning, sound.
- The race camera, its framing and its config keys.

## Done when
- A new player (no saved Locker data) rides Kai. After you pick or edit a rider in the Locker, the next run uses that rider. Proof: `swish.rider.info()` before and after, on two looks of different bodies (a man and a woman).
- The rider in the race is the Locker rider: for Kai, `swish.rider.hash('Ski stance')` equals `swish.locker.hash({ rider: 0, pose: 'Ski stance' })`, and the same holds for a channel set such as `{ lean: 0.5, crouch: 0.3 }`. Triangles and meshes in `swish.rider.info()` equal the Locker's.
- **Skis on the snow:** with `swish.rider.probe()` on a ridden Skill Run and on Full 2, sample every drawn frame on the snow (`mode` ride, not air, not crashed). Report the largest |gap| per ski, which should be at most 3 cm; if it's more, report where. In the air the gap is above 0.
- The classic model still works with `swish.rider.model('classic')`, and switching back gives the kit rider.
- §3: the three per-frame steps are per second, `fromRunLog` at 60 Hz gives the same recording on two run logs, and any other per-frame steps you found are listed.
- The race is unchanged: same final hashes as the build before this pass on the reference rides, in Node. Bots and checks don't load the kit.
- Report: triangles, meshes and draw calls of the race rider; FPS on high and low on Skill Run (from shot mode or a short ride, on your machine; Claude measures on the user's machine after publish); which offset (if any) the glue needed for the root (§2); the per-frame steps you converted.

## How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude. Claude also compares `swish.locker.hashes()` with the studio in the same browser, so don't try to match geometry hash values yourself (only the SHA-256 of the files and the triangle and mesh counts).
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- If a spec can't be built as written, stop and ask in one short message before working around it.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: only for menus, layout and input, in one planned pass of scripts under 8 s each (the preview cuts scripts at ~10 s). Never for rides or sim hashes: Node covers those, and Claude checks on-screen ride results after publish. For a picture of a ride, use shot mode at a given tick.
- Tables, sweeps and bot runs: only the ones this prompt asks you to produce. Claude produces the rest after publish.
- Report: one line per acceptance item, and anything not confirmed.
