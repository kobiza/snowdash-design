# Character System: Layers, Gear and Loadouts

Status: draft, 2026-12-07. Design decisions from the chat with the user. The first build step is `prompts/visual-pass-3-0.md` (Locker screen).

## 1. Goal
A rider made of layers: a **body** plus swappable **gear** (helmet, goggles, jacket, pants, gloves, boots, skis, poles). Every item comes in a few shapes and colourways. Other players see your rider as a **status symbol** in the leaderboard and on ghosts.

## 2. Decisions
- ✅ **The riders are real people: a man and a woman (updated 2026-12-08, user decision).** There are no animal bodies. The earlier idea of legendary animal characters as a new body is dropped.
- ✅ **Animal looks come only as costumes.** A costume is a onesie (top + bottom, plus a matching hood and paws) worn over the normal man or woman body. The **Panda costume** is the first one, built as a prototype to see how a costume looks. The user likes it, and it is in the Locker with the rest of the kit (kit 1.0.0). There may be a few more costumes later. Panda cream is `#e6dcc3`, never white.
- ❓ **Starter pack and item rarities are not decided.** The rarities in `catalog.js` today (the panda pieces are marked legendary, for example) are placeholders. Which items a new player starts with, and the rarity and set of each item, get decided before we build the real shop and rewards (`rewards.md`).
- ✅ **A Locker screen before the race.** First we build the rig and the gear on their own screen, to view and swap them (visual pass 3.0). Once we're happy with 2–3 characters and 2–3 options per item, visual pass 3 puts the rig on the skis in the race.
- ✅ **Cosmetics never change physics.** Bodies and gear are rendering only. A legendary character is not faster.
- ❓ **Looks vs. ride style.** The six characters in `config-layers.md` carry physics multipliers. The proposal: split the look (body + gear) from the ride style (physics), so choosing a jacket never forces a physics choice. Open.
- ❓ **Where status comes from.** The proposal: mostly **earned** by skill (a gold medal on a map unlocks a rare colourway), because in a skill game an earned item means more than a bought one. Open.
- 💡 The swish itself (colour, style of the snow spray) could become a gear slot. It's the most visible thing on screen.
- ✅ **LED skis (rare), user idea 2026-12-07.** A rare ski with an LED strip at the tail that leaves a light trail behind the rider. Proposed rules (open until the race pass):
  - **The trail shows how well you carve.** It's bright and continuous on a clean carve, fades as the carve drops, and breaks in a skid or in the air. The status item rewards skill, and a good rider's ghost draws clean light lines through the gates.
  - **Readability first.** The trail is thin and short (about 1–1.5 s), sits on the snow at the tail, and never uses the gate red or blue. It must not hide the line or the swish.
  - **No postfx.** The glow comes from a bright unlit colour and an additive, fading ribbon, not from bloom (postfx is out of scope, GDD).
  - It reads best in late afternoon; it must still be visible at midday. A future night or dusk preset would make it a highlight.
  - In the Locker (pass 3.1, `prompts/visual-pass-3-1.md`, **on hold** 2026-12-07, see `ideas.md`): the ski model with a glowing tail strip only. The trail itself comes with the race pass.

- ✅ **We build the riders ourselves (2026-12-07).** The models live in the Character Studio (`character-studio/`, artifact https://claude.ai/artifact/N6AQSxjAwDv6zGoaiUfxzv). The builder code is the **rider kit** (`character-studio/kit/`, `swish-run.rider-kit/v1`, three 0.184.0). It goes to the game **verbatim**, never as a description:
  - `make-handoff.py` writes the hand-off prompt with each file and its SHA-256, and the platform AI must match every hash;
  - after publish, Claude compares `swish.locker.hashes()` with `studio.hashes()` in the same browser (`riderHash`: rider-space positions and colours rounded to 1e-5);
  - Claude compares side-by-side shots under the same lights (`swish.locker.lights()`).
  Any look change happens in the studio first, then a new hand-off.
- ✅ **One body for now** (user decision 2026-12-07). Broad and slim come back later as part of the kit.
- ✅ **The Locker shows only Standing, Ski stance and Crouch** until the posable rig exists (user decision 2026-12-07; Crouch added the same day as the reference for the race crouch, where the 3.0 rig's knees went into the body). The posable rig is built in the studio first, driven by the game's pose-driver channels (`crouch, tuck, lean, angulation, brace, twist, air, extend, absorb, …`).
- ✅ **Colour rule, revised (user decision 2026-12-07).** A top's or pants' main **solid** colour is never white, red or blue. High-contrast prints (zebra) are allowed. The white ski pants became Glacier grey.
- ✅ **Prints are allowed.** The kit's print shader (flames, zebra, leopard, tiger, camo, pixel camo, checker, chevrons, dots, galaxy, fade, retro bands, wood, goggle mirror) counts as flat colour. There are still no image textures.
- ✅ **Rarity has three levels:** standard, rare and legendary.
- ✅ **A bare face is allowed, with an optional beard and a small nose block** (studio). This departs from "no face" in §7; `style-guide.md` §6 still needs that update.
- Character setup (decided 2026-12-07; picked once by a new player, not rewards): `body` (man, woman; same gear fits both), `skin`, `hair` colour for both; style is the woman's pick (Ponytail, Braid, Pigtails, Low bun; the setup shows it from the back; tails swing back in the ski stance and over a hoodie's hood), men always have short hair; `face` = Beard is the man's pick (clean shaven, full beard, goatee, moustache; in the hair colour). Each body: 3 setup steps (Body, Skin, then Hair or Beard). Then the body's starter outfit (`STARTER`). Gear kit slots: `head` (helmet or beanie; one helmet only), `goggles` (the strap always shows over the headwear from behind), `neck` (none, neck gaiter, bandana; a worn gaiter or bandana hides the beard and nose), `top`, `bottom` (or a suit: matching top + pants worn as one, `SUITS`), `gloves`, `boots`, `skis`, `poles` (own slot and colours).

## 3. Layers and slots

| Slot | Required | Notes |
|---|---|---|
| `body` | yes | Man or woman (the character setup). No animal bodies: animal looks are costumes |
| `helmet` | yes | The face is never shown: helmet + goggles + neck gaiter |
| `goggles` | yes | The strap must read from behind |
| `top` | yes | Jacket |
| `bottom` | yes | Pants |
| `suit` | no | A one-piece that **covers** `top` and `bottom` |
| `gloves`, `boots` | yes | |
| `skis`, `poles` | yes | |

## 4. Sockets (attachment points)
Every item attaches to named sockets: `head`, `face`, `neck`, `chest`, `pelvis`, `hand.L/R`, `foot.L/R`, `ski.L/R`. Each **body** defines its own position and scale for every socket, plus head-fit values (for example ear holes or a costume hood over the head). So one helmet fits every body, and a new body works with all existing gear.

## 5. Item definition (registry)
An item is data plus a builder: `id`, `slot`, `label`, optional `covers`, its colour slots, a list of **colourways**, a `rarity` label (preview only for now), and a function that builds faceted low-poly geometry from (shape params, colours, socket fit). Adding an item is one registry entry, not a rebuild.

## 6. Loadout (data)
```json
{ "format": "swish-run.loadout/v1",
  "body": "average",
  "items": { "helmet": {"id": "shell", "colorway": 1}, "goggles": {"id": "frame", "colorway": 0}, "...": {} } }
```
Small and stable, so it can travel with every run log, ghost and leaderboard row later.

## 7. Style rules (from `style-guide.md` §6)
- Faceted low-poly, flat colours, no textures, no smooth spheres or ellipsoids, no outlines.
- No face. Slightly bigger gloves, boots and helmet. No chibi proportions.
- Jacket and suit primary colours are never white, red or blue (white vanishes in the snow; red and blue are the gates).
- Status reads through **silhouette, colour and trim**, not tiny detail: it must read in a 64 px leaderboard portrait.
- Costumes (animal onesies): fun, worn over the normal body; the rider's face area stays as it is (no face). No big cartoon eyes.

## 8. Roadmap
1. Visual pass 3.0: the Locker screen. Rig, 3 bodies, 2–3 options per slot, colourways, loadout export, `swish.locker` API. Not in the race.
2. Iterate on the look in the Locker, using Claude's screenshots through the API.
3. Visual pass 3 (rewrite on top of 3.0): the rig on the skis in the race, with IK and sim-driven poses.
4. Loadout in run logs, ghosts and the leaderboard portrait.
5. Earning and unlocks (`rewards.md`). Before that: decide the starter pack and each item's rarity and set.

## 9. Hand-off to the game (decided 2026-12-07)
- The rider kit in `character-studio/kit/` is the source of truth. The game copies it verbatim into `riderkit/` and never edits it; every file is proved by SHA-256 against `MANIFEST.json`, and the riders by `riderHash` and triangle counts.
- **Kit 1.0.0** is the first release. It goes out in two copy prompts (3.2a: math, paint, parts, types; 3.2b: catalog, rider, manifest, plus the Locker wiring), then 3.2c adds the character setup step with no kit files.
- New gear later is a **kit drop**: built and checked in the Character Studio, `KIT_VERSION` bumped, then `make-handoff.py drop` writes a prompt with only the changed files. The Locker is data-driven, so a new item needs no UI work on the game side. Workflow: `character-studio/README.md`.
