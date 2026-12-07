# Character System: Layers, Gear and Loadouts

Status: draft, 2026-12-07. Design decisions from the chat with the user. The first build step is `prompts-visuals/visual-pass-3-0.md` (Locker screen).

## 1. Goal
A rider made of layers: a **body** plus swappable **gear** (helmet, goggles, jacket, pants, gloves, boots, skis, poles). Every item comes in a few shapes and colourways. Other players see your rider as a **status symbol** in the leaderboard and on ghosts.

## 2. Decisions
- ✅ **Humans first, animals later.** Later, legendary animal characters (in the genre of unlockable animals in casual racers, never a copy of a specific game's characters) are the top tier of what a player can earn. They are another **body** on the same skeleton, standing on two legs with the same joint names. The contract supports them from the start. We don't build them now.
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
  - In the Locker (pass 3.1, `prompts-visuals/visual-pass-3-1.md`): the ski model with a glowing tail strip only. The trail itself comes with the race pass.

- ✅ **We build the riders ourselves (2026-12-07).** The models live in the Character Studio (`character-studio/`, artifact https://claude.ai/artifact/N6AQSxjAwDv6zGoaiUfxzv). The builder code is the **rider kit** (`character-studio/kit/`, `swish-run.rider-kit/v1`, three 0.184.0). It goes to the game **verbatim**, never as a description:
  - `make-handoff.py` writes the hand-off prompt with each file and its SHA-256, and the platform AI must match every hash;
  - after publish, Claude compares `swish.locker.hashes()` with `studio.hashes()` in the same browser (`riderHash`: rider-space positions and colours rounded to 1e-5);
  - Claude compares side-by-side shots under the same lights (`swish.locker.lights()`).
  Any look change happens in the studio first, then a new hand-off.
- ✅ **One body for now** (user decision 2026-12-07). Broad and slim come back later as part of the kit.
- ✅ **The Locker shows only Standing and Ski stance** until the posable rig exists (user decision 2026-12-07). The posable rig is built in the studio first, driven by the game's pose-driver channels (`crouch, tuck, lean, angulation, brace, twist, air, extend, absorb, …`).
- ✅ **Colour rule, revised (user decision 2026-12-07).** A top's or pants' main **solid** colour is never white, red or blue. High-contrast prints (zebra) are allowed. The white ski pants became Glacier grey.
- ✅ **Prints are allowed.** The kit's print shader (flames, zebra, leopard, tiger, camo, pixel camo, checker, chevrons, dots, galaxy, fade, retro bands, wood, goggle mirror) counts as flat colour. There are still no image textures.
- ✅ **Rarity has three levels:** standard, rare and legendary.
- ✅ **A bare face is allowed, with an optional beard and a small nose block** (studio). This departs from "no face" in §7; `style-guide.md` §6 still needs that update.
- Kit slots: `head` (helmet or beanie; one helmet only), `goggles` (the strap always shows over the headwear from behind), `skin` (tone), `face` (clean shaven, beard, moustache), `neck` (none, neck gaiter, bandana; a worn gaiter or bandana hides the beard and nose), `top`, `bottom`, `gloves`, `boots`, `skis`. The poles follow the skis. The `suit` slot is gone for now.

## 3. Layers and slots

| Slot | Required | Notes |
|---|---|---|
| `body` | yes | Build and proportions: `average`, `broad`, `slim`. Later: animal bodies |
| `helmet` | yes | The face is never shown: helmet + goggles + neck gaiter |
| `goggles` | yes | The strap must read from behind |
| `top` | yes | Jacket |
| `bottom` | yes | Pants |
| `suit` | no | A one-piece that **covers** `top` and `bottom` |
| `gloves`, `boots` | yes | |
| `skis`, `poles` | yes | |

## 4. Sockets (attachment points)
Every item attaches to named sockets: `head`, `face`, `neck`, `chest`, `pelvis`, `hand.L/R`, `foot.L/R`, `ski.L/R`. Each **body** defines its own position and scale for every socket, plus head-fit values (for example ear holes or ears through the helmet on a future animal). So one helmet fits every body, and a new body works with all existing gear.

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
- Animals (later): cool and confident, not cute. No big eyes.

## 8. Roadmap
1. Visual pass 3.0: the Locker screen. Rig, 3 bodies, 2–3 options per slot, colourways, loadout export, `swish.locker` API. Not in the race.
2. Iterate on the look in the Locker, using Claude's screenshots through the API.
3. Visual pass 3 (rewrite on top of 3.0): the rig on the skis in the race, with IK and sim-driven poses.
4. Loadout in run logs, ghosts and the leaderboard portrait.
5. Earning and unlocks. Then the first legendary animal body.
