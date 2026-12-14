# Character Studio and the rider kit hand-off

The Character Studio (`index.html`) is where we build and check riders. The rider kit (`kit/`) is the code behind it, and the game runs the same files. Gameix copies the kit verbatim into `riderkit/`, so what we see here is what the game shows.

## Files
| File | What it is |
|---|---|
| `kit/math.js`, `kit/paint.js`, `kit/parts.js` | Geometry helpers, colours and prints, body parts and gear meshes |
| `kit/catalog.js` | Slots, options, colourways, suits, starter outfits, example riders, `allowed` and `fitBody` rules |
| `kit/rider.js` | `buildRider(look, pose)`, poses, hashes, stats, loadout in and out, `KIT` and `KIT_VERSION` |
| `kit/rider.d.ts` | Types of the public API |
| `kit/rig.js`, `kit/rig.d.ts` | R1: the posable race rig (`buildRig`, `setPose`, channel presets) and its types. Sent with kit 1.1.0 (R2): the Locker builds with it |
| `drop-glue/<version>.md` | Optional game-side changes for a kit drop (new API to wire, a Locker change); `make-handoff.py drop` puts it in as §2, its first paragraph as the Why |
| `kit/MANIFEST.json` | Generated: kit version, bytes and SHA-256 of every file |
| `reference-hashes.json`, `reference-counts.json` | `riderHash` and triangle/mesh counts of every example rider in every pose: the game must match them |
| `make-handoff.py` | Writes the hand-off prompts |
| `pose-recordings` | A link to `../pose-recordings/` (the R0 recordings), so the studio can load them when served from this folder |
| `fresh-kit.sh` | Copies `kit/` to `.fresh/kit-<time>/` (git-ignored) and prints the studio URL that loads it |

## The protocol with Gameix (holds for every kit prompt)
1. `riderkit/` is ours. Gameix copies files byte for byte and never edits them; game code imports the kit API only.
2. The Locker is data-driven: slots, options, colourways, suits and the Character/Gear grouping all come from `catalogItems()`, `SUITS`, `STARTER` and `allowed`. A new item in `catalog.js` shows up in the Locker with no UI change.
3. Proof: Gameix reports the SHA-256 of every file (must equal `MANIFEST.json`), `KIT_VERSION`, and `swish.locker.hashes()` (must equal `reference-hashes.json`).
4. A kit prompt never changes the simulation, physics or race hashes.
5. **No final newline.** Gameix's file tools trim the last newline of every file (found in 3.2a). The game keeps its files that way, so `make-handoff.py` hashes each file without its final newline (the repo files keep theirs). Don't "fix" this on either side.
6. **Slot labels:** in 3.2b Gameix imported `GEAR` from `riderkit/catalog.js` for each slot's `label` and `group` (the one allowed exception). Kit 1.1.0 exports them (`slotInfo()`, `slotLabel` in `catalogItems()`) and the drop removes that import: the game imports from `riderkit/rider.js` and `riderkit/rig.js` only.

## First release (kit 1.0.0)
Send in order, one at a time, and check each before the next (`docs/queue.md`):
1. `docs/rider-look/prompts/visual-pass-3-2a.md`: copy math, paint, parts, types.
2. `docs/rider-look/prompts/visual-pass-3-2b.md`: copy catalog, rider, manifest, and wire the Locker.
3. `docs/rider-look/prompts/visual-pass-3-2c.md`: the character setup step (no kit files).

After 3.2b is verified, record what was sent:
```bash
python3 make-handoff.py sent
```

## Adding gear later (a kit drop)
1. Build the item in the kit and check it in the studio (front, back, portrait; man and woman; all three poses).
2. Bump `KIT_VERSION` in `kit/rider.js` and `kit/rider.d.ts` (new items: minor, fixes to existing looks: patch).
3. Refresh `reference-hashes.json` and `reference-counts.json` from the studio.
4. Write the drop prompt. It holds only the changed files, the new manifest and a "What's new" list taken from the catalogue diff:
   ```bash
   python3 make-handoff.py drop
   ```
5. Send `docs/rider-look/prompts/kit-drop-<version>.md`, add it to `docs/queue.md`, verify the hashes, then run `python3 make-handoff.py sent`.

## Running and publishing the studio
- **Locally:** serve this folder and open `index.html`, for example `python3 -m http.server 8793 --bind 127.0.0.1 --directory docs/rider-look/character-studio` (the `studio-repo` entry in `.claude/launch.json` does the same). The page loads three 0.184.0 from jsDelivr, so it needs the network.
- **In the page:** `window.studio` exposes `state`, `rebuild`, `setView`, `setLight`, `hashes()` (every example rider in every pose, as `"<riderHash> <triangles>t <meshes>m"`), `riderStats` and `KIT`.
- **Reference hashes:** after a kit change, run `studio.hashes()` on a fresh load of the kit and write the result into `reference-hashes.json` (and the counts into `reference-counts.json`). Hashes can differ in the last bit between browsers, so when checking the game, compute `studio.hashes()` and `swish.locker.hashes()` in the **same** browser.
- **Published copy:** the studio is also a claude.ai artifact (link in `../character-system.md`). The current one belongs to the old Claude account. To publish from a new account, publish `index.html` as the page with the `kit/*.js` files (now six, with `kit/rig.js`) as supporting files at the same paths (`kit/math.js` and so on), plus the R0 recordings as `pose-recordings/<name>.pose.json.gz` for the playback list, then update the link in `character-system.md`. `index.html` starts with `<title>` and has no doctype on purpose (the artifact host adds the skeleton).
- `make-handoff.py drop` needs `node` (it reads the catalogue with it for the "What's new" list).

## Previewing changes
The browser caches the kit's modules, so an edited kit can show the old look. To preview, copy `kit/` to a fresh folder and load the page with `?kit=<that folder>`: `./fresh-kit.sh` does both and prints the URL (`index.html?kit=.fresh/kit-<time>&t=<time>`). The page shows the kit folder it loaded in the stats line under the gear. In December 2026 two elbow fixes were "checked" on a stale cached kit and looked fine while the real kit had got worse; always confirm a fix on a fresh load.

## R1: the posable rig (`kit/rig.js`)
Status 2026-12-09: built and measured in the studio; look approved by the user the same day (race poses in the Race view). Not in the game: R2 (kit drop 1.1.0) sends it.

**API** (types in `kit/rig.d.ts`):
- `buildRig(look, { pose })` builds every part once as a rigid segment, the same meshes in the same order as `buildRider`. `pose` (default `'Ski stance'`) is the Locker pose (or a channel set) the parts are made in: it sets the neck and pole lengths the parts are built at and where prints are baked. The race builds in Ski stance; a static Locker pose can build in its own pose for an exact match.
- `setPose(rig, input)` poses it every frame: the race channels `crouch, tuck, lean, angulation, brace, twist, air, extend, absorb, surge, crashed, chatter, load` (missing = 0, `angulation` = 0.45), plus `stand` (Locker and studio only), optional root placement `px, py, pz, yaw, pitch, roll` (Euler YXZ, as the race view sets it) and `t` (seconds, drives the chatter judder at ~16 Hz). No allocations; about 3.3 µs per call (Chrome, M-series Mac).
- `PRESETS`: the Locker poses as channels: Standing = `{ stand: 1 }`, Ski stance = `{}`, Crouch = `{ crouch: 1, tuck: 1 }` (the race sets both together when crouch is held).
- `CHANNELS` (ranges), `channelsToBody` (the blend, for checks).

**How it poses:**
- Body pose = Ski stance plus a weighted change per channel. Ski stance to Crouch is split: crouch takes the knee bend and most of the hip drop, tuck takes the arms, poles and the rest, so the auto tuck at speed alone gives arms forward and slightly lower hips. When the hips drop (absorb, load, crash) they also come forward over the feet, and the back leans forward: a ski crouch, never a chair sit. Hands are in the upper body's frame, so the arms go where the chest goes.
- `lean` inclines the body about the line between the skis on the snow; `angulation` takes a share back in the upper body (hips take half of it). `twist × brace` turns the upper body toward the travel (hips 40%).
- **Skis on the snow:** both skis lie along the root, 1 cm ahead of the ankle, tipped onto the edge on the lean side by the lean angle; the edge stays on the snow. The boot is a child of the ski, so it can never slide on it. In the air the skis come up toward the body (knees drawn up).
- **Legs by two-joint IK** from the hip joints to the ankles on the skis. If a leg can't reach, the hips come down (never the skis up).
- **Limits that keep the knees out of the jacket** when channels stack (a tuck landing: crouch + tuck + absorb + air): hips no lower than 0.66 m, forward lean at most 0.85 rad, and in the air the skis rise only while the hips stay at least 0.42 m above the ankles.
- `crashed` is a placeholder (low, arms out) until the R4 tumble. It is a step in the recordings; the race view eases it 0.2 per frame, so the studio eases it at 13.4 /s.

**In the studio:** Rig (R1) group: mode (Locker build = `buildRider`, Rig, Compare = `buildRider` left and the rig right in the same Locker pose), presets (the three Locker poses plus Auto tuck, Carve left/right, Berm load, Skid, Pop, Air, Landing, Pump, Crash placeholder), a slider per channel, and pose recording playback (the 12 R0 recordings from the list, or any `.pose.json.gz` file; Play/Pause, scrub, 0.25 to 2×). In playback the world is turned so the travel direction is +Z, a snow plane with a 5 m grid follows the recorded snow, and the **Race** view follows the recording like the game's chase camera (approx.: `camDist` 7.5 back along the 3D travel and `camHeight` 3.6 up, both shrinking with speed to 4.5 / 2.2 m, aimed 1.7 s ahead, vertical FOV 55° + 0.8°/(m/s) up to +20°). **Side** is a new fixed view for checking crouches. `studio.measureRecordings()`, `studio.compareLocker()`, `studio.timeSetPose()` and `studio.contactSheet(cells)` run the checks below.

**Checked (2026-12-09, fresh kit, in-app browser):**
- **Locker poses keep their look** (`compareLocker()`, all 8 example riders): Ski stance gives the same `riderHash` as `buildRider`. Standing and Crouch differ only in the skis, by 30 mm and 10 mm along the ski: `buildRider` moved the boot along the ski from pose to pose (by up to 4 cm), the rig fixes the boot on the ski and moves the ski with it. Every other part is within float error. The race rig (built in Ski stance, posed by the presets) shows the same numbers. Knees in the jacket: 0 in all three, before and after. Side-by-side shots: man and woman, front, back, 3/4, side.
- **All 12 recordings, all 8 example riders, every frame at 60 Hz** (12,999 frames per rider; man and woman, jacket and hoodie, ski pants and cargo): knee-region vertices (lower 40% of the thigh, top 25% of the shin) inside the top's main block, by ray parity: **0 frames**. Shin end to ankle and forearm end to hand: 0 mm (always reached). Hips lowered to keep a boot reachable: 0 frames. Boot on its ski: 0 mm movement (by construction, measured). Ski base under the binding while on the snow: −2.8 to +2.7 mm from the snow plane (sidecut width past the edge pivot; a residual lift while `air` fades). Ski centre moves under the body by at most 6 mm per frame, from rolling onto the edge and the stance width, never along the snow under a planted edge.
- Before the knee limits, 5 frames in 4 recordings put the knees into the jacket (tuck landings: crouch + tuck + absorb + air); after them, 0.
- Race poses: shots from back, front, 3/4, side and the race camera angle (carve, berm load, skid, tuck, pop, air, landing).

**Not checked yet / open for R2 and R3:**
- The Portrait insets and the 64/128 px portraits only in the Locker poses (where the rig matches exactly).
- The rig's look in motion is the user's call (lean amount, angulation, hand positions, the crash placeholder).
- Snow height in the air is not in the recordings, so the studio hides the snow plane in the air. The studio's snow is a flat plane through the rider's contact, so on a berm wall the camera can still clip it. The game has real terrain.
- The Race view is an approximation of the game's chase camera from its config keys, not its code.
- R2 (kit 1.1.0 in the game, verified by Claude 2026-12-09: `hashes()` 24/24 and 6 race channel sets equal the studio in the same Chrome; recorded as sent): `kit/rig.js` and `kit/rig.d.ts` added to `make-handoff.py`'s file list; the Locker builds every rider with `buildRig` (in Ski stance) and poses it with `setPose(PRESETS[pose])`; `studio.hashes()` now computes the same (`studio.buildHashes()` keeps the 1.0.x way, `studio.rigHash(rider, pose or channels)` for single checks); checked: Ski stance hashes equal 1.0.1, triangles and meshes unchanged, a rig posed through other poses and back gives the fresh hash. Decided: the Locker shows the rider in Standing (user decision 2026-12-09: in the Locker you see the rider standing; it uses the rig with the Standing preset, `{stand: 1}`), and re-record `reference-hashes.json` (Standing and Crouch change by the ski shift).
- R3: per-frame effects of the race view become per-second rates (crash tumble, chatter judder, air lean relax).

**Kit 1.1.1: the race stance (2026-12-12).** From the race's chase camera the Locker stances read nearly upright and the poles, stretched to plant on the snow, read as standing. `setPose` takes two more inputs: `race` (1 in the race: `RACE` offsets in `rig.js`, the body lower and further forward, the poles keep their own length and point back and out, so the tips trail behind off the snow; a crouch brings them in) and `ground` (1 on the snow: no ski lift while `air` eases out after a landing). The Locker passes neither, so its look and `reference-hashes.json` are unchanged; `reference-hashes.json` also lists 5 race cases for Kai. Studio: `studio.raceCam(pitch, speed, zoom)` / `resetCam()` frame a rider like the chase camera on a slope; `measureRecordings({ race: true, ground: true })`. Checked: 12 recordings × 8 riders × every frame (103,992): 0 knee-in-jacket frames (a forward-lean limit of 1.15 gave 81 frames in crouched carves for bulky tops, so it is 1.1), 0 mm leg and arm gaps, skis on the snow on every frame that isn't air (0 mm above, 2.8 mm below at most). The user chose depth "B" over a shallower "A" and approved the poles held back from race-camera shots (`docs/screens/r3/`).
