# Swish Run — Visual Pass 3.0: The Locker (characters and gear, outside the race)

## Why
We want riders built from layers: a body, plus gear the player swaps (helmet, goggles, jacket, pants, gloves, boots, skis, poles). Each item comes in a few shapes and colourways. Later, other players will see your rider in the leaderboard and on ghosts, so the gear becomes a status symbol, and some of it will be earned.

Before any of this goes into the race, I want to see and play with the models on their own screen. This pass builds that screen (the **Locker**) and the rig and gear behind it. **Nothing in the race changes:** the current race skier stays exactly as it is. A later pass puts this rig on the skis.

So this pass has one job: a character rig, a gear registry, and a screen to view and swap gear.

## Rules
- **Rendering and UI only.** No changes to the simulation, physics, gates, hit detection, bots, checks, config defaults or the race skier. Determinism and replay must stay identical, with identical hashes.
- The Locker code loads only when the Locker opens. Headless checks, bots and Node must not need it.
- **Cosmetics never touch physics.** No loadout value may be read by the sim.

## Style (fixed)
- Faceted low-poly with flat shading, the same look as the world. **No textures, no smooth spheres or ellipsoids, no outlines.**
- **No face:** the head is always covered by a helmet, goggles and a neck gaiter.
- Slightly stylized proportions: gloves about 1.3× real size, chunky boots about 1.2×, a helmeted head about 1/6.5 of the height (reference height 1.75 m). No chibi proportions.
- Flat colour blocks. Status reads through **silhouette, colour and trim**, not tiny details. It must read in a 64 px portrait.
- Jacket and suit primary colours are **never white, red or blue** (white vanishes in the snow; red and blue are the gate colours).
- Tone: teens, confident, snow culture. Not cute.

## 1. The rig
- Build the body in code from faceted segments (tapered prisms with 5–8 sides, bevelled boxes, faceted domes), each its own mesh, parented in a joint hierarchy. No skinning. Small gaps at the joints are fine.
- Joints: pelvis → spine → chest → neck → head; chest → shoulder → upper arm → forearm → hand (L/R); pelvis → thigh → shin → foot (L/R).
- **The skis are not children of the feet.** They lie on the snow, and the legs reach them (a simple two-joint IK is fine). This prepares the race pass, where the skis follow the physics.

## 2. Bodies and sockets (the contract, firm)
Three bodies on the same skeleton, about the same height:
- `average`: the default.
- `broad`: wider shoulders and chest, thicker limbs, slightly lower stance.
- `slim`: narrower, longer-looking limbs.

Gear attaches to **named sockets**: `head`, `face`, `neck`, `chest`, `pelvis`, `hand.L`, `hand.R`, `foot.L`, `foot.R`, `ski.L`, `ski.R`. **Each body defines the position and scale of every socket**, plus a head fit (head size and shape the helmet and goggles adapt to). So every item fits every body without per-body code. Build this as data: later I'll add very different bodies (for example a two-legged animal with a bigger head and ears), and all existing gear must work on them through their sockets. Don't build any animal now.

## 3. The gear registry
Each item is a registry entry: `id`, `slot`, `label`, optional `covers` (slots it replaces), its colour slots, a list of **colourways**, a `rarity` label (`standard` / `rare`, display only), and a builder that makes the geometry from the socket fit and the colours. Adding an item later must be one new entry.

Colour slots: **primary**, **secondary**, **accent**, and **gear** (usually dark). Each item has 3 colourways. On jackets, pants and suits, one colourway is `rare`: it adds a visible trim (for example a gold or metallic accent band, a bold stripe across the chest, or a coloured zip line) made of geometry and flat colour, not textures.

The options (shapes are suggestions; keep them clearly different in silhouette):

| Slot | Options |
|---|---|
| `helmet` | `shell` round faceted shell · `race` sharper, longer race helmet with a small ridge · `beanie` helmet with a knit beanie and a pom-pom over it |
| `goggles` | `frame` classic framed goggles · `cyl` big frameless cylinder lens · `visor` slim wraparound visor. The strap shows from behind; the lens is a flat tinted colour with one lighter facet |
| `top` | `shell` fitted shell jacket · `baggy` baggy jacket with a hood · `puffer` quilted puffer with horizontal bands |
| `bottom` | `fitted` fitted pants · `baggy` baggy pants over the boots |
| `suit` (optional) | `race` one-piece race suit with a bold side panel. **Covers `top` and `bottom`.** Taking it off brings back the last top and bottom |
| `gloves` | `glove` five-finger glove (simple faceted block with a thumb) · `mitt` mitten |
| `boots` | `boot` one chunky ski boot shape, 3 colourways |
| `skis` | `race` narrow, low tip · `allmtn` medium width, raised tip · `twin` freestyle twin tip, raised tip and tail, a bit wider. All solid, about 1.65 m long, with a lighter top sheet so they read from behind |
| `poles` | `classic` thin pole with a small basket · `free` slightly shorter and thicker |

The neck gaiter is part of the body, in the gear colour.

## 4. Three starter characters
Three preset riders, each a body plus a full loadout. Give each a clear look:
- **Rider 1:** `average`, shell helmet, frame goggles, shell top, fitted bottom, all-mountain skis. Graphite / near-black / orange.
- **Rider 2:** `slim`, race helmet, visor, race suit, race skis. Purple / near-black / pink.
- **Rider 3:** `broad`, beanie helmet, cylinder goggles, baggy top and bottom, twin tips. Teal / cream / orange.

Pick exact colours that read under all three lighting presets (morning, midday, late afternoon), on both sunlit and shaded snow. These riders are looks only. They aren't linked to the six physics characters.

## 5. The Locker screen
A new screen, **Locker**, opened from the main game screen (a button, and a free keyboard key; suggest `K`, and if it's taken pick another and tell me). Also open it straight from the URL with `?locker`.
- The rider stands on a patch of lit, faceted snow under the current lighting preset, with the preset switchable here (morning / midday / late afternoon).
- **Rider** picker: Rider 1–3.
- **Gear panel:** one row per slot, with the shape options and the colourway swatches. A `rare` colourway is marked. Changes show at once.
- **Views:** turntable (toggle), front, back, **chase** (the in-game chase camera angle and distance, from behind), and **portrait** (head and shoulders, square, shown at 128 px and 64 px side by side, as a leaderboard thumbnail would be).
- **Poses** (static, for viewing): stance, tuck, carve lean left, carve lean right, air. Smooth blend between them.
- **Line-up** toggle: all three riders side by side.
- **Copy loadout** and **Paste loadout**: the current rider's loadout as JSON:
  ```json
  { "format": "swish-run.loadout/v1", "body": "average",
    "items": { "helmet": {"id": "shell", "colorway": 0}, "goggles": {"id": "frame", "colorway": 1}, "top": {"id": "shell", "colorway": 2}, "bottom": {"id": "fitted", "colorway": 0}, "gloves": {"id": "glove", "colorway": 0}, "boots": {"id": "boot", "colorway": 0}, "skis": {"id": "allmtn", "colorway": 1}, "poles": {"id": "classic", "colorway": 0} } }
  ```
  A `suit` entry, when present, hides `top` and `bottom`. Store each rider's edited loadout locally. **Reset rider** returns to the preset.
- Add every new screen, button and field to the UI glossary with its exact label and path.

## 6. Agent API (behind `?dev`)
I review the look from the published build through the API, so add `swish.locker`:
- `open()`, `close()`
- `items()`: the registry (slot, id, label, colourways, rarity, triangle count)
- `riders()`, `rider(n)`
- `equip(slot, id, colorway)`, `loadout()`, `setLoadout(json)`, `reset()`
- `shot({rider, loadout, view, pose, light, size})` → a PNG data URL, without changing what's on screen. `view`: front / back / chase / portrait / turntable angle in degrees
- `sheet({slot, rider, view, light})` → one image with every option and colourway of one slot side by side
- `stats()` → triangles per rider and per item, draw calls

Add them to `swish.help()` with label, where and glossary, like the other functions.

## Performance
About 1–3k triangles per rider with full gear; share geometry between parts. The rider casts and receives shadows (contact shadow at the boots). 60 FPS on a mid-range laptop with the line-up of three.

## Out of scope
The race skier and its poses, IK on slopes, sim-driven poses, the finish gesture, the ragdoll, animal bodies, unlocks and earning, a store, leaderboard portraits, the loadout in run logs, sound.

## Done when
- The Locker opens from the game, from its key and from `?locker`, and the race is unchanged (same hashes as the build before this pass, in Node).
- Three riders, three bodies; every slot has the options in §3, each with 3 colourways; every item fits all three bodies.
- The race suit hides top and bottom, and removing it restores them.
- Every view and pose works, and the line-up shows all three.
- No smooth spheres, no textures, no outlines; no face is visible from any angle.
- Copy loadout → Paste loadout gives the same rider.
- `swish.locker` works behind `?dev`, listed in `swish.help()`.
- Report back:
  - triangles per rider and per item, FPS with the line-up on high and low
  - any option you built differently from §3, and why
  - the key you used to open the Locker

## How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude.
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- If a spec can't be built as written, stop and ask in one short message before working around it.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: only for menus, layout and input, in one planned pass of scripts under 8 s each (the preview cuts scripts at ~10 s). Never for rides or sim hashes: Node covers those, and Claude checks on-screen ride results after publish. For a picture of a ride, use shot mode at a given tick.
- Tables, sweeps and bot runs: only the ones this prompt asks you to produce. Claude produces the rest after publish.
- Report: one line per acceptance item, and anything not confirmed.
