#!/usr/bin/env python3
"""Build the hand-off prompt for the platform AI from the rider kit files.

Writes ../prompts-visuals/visual-pass-3-2.md with every kit file inline and its SHA-256,
so the prompt always matches the code the studio runs. Re-run after any change to kit/.
Usage: python3 make-handoff.py
"""
import hashlib, os, json

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.join(HERE, 'kit')
OUT = os.path.join(HERE, '..', 'prompts-visuals', 'visual-pass-3-2.md')
FILES = ['catalog.js', 'math.js', 'paint.js', 'parts.js', 'rider.js', 'rider.d.ts']
# Machine-independent reference counts per preset rider (same in both poses), from the studio.
COUNTS = json.load(open(os.path.join(HERE, 'reference-counts.json')))

rows, blocks = [], []
for f in FILES:
    data = open(os.path.join(KIT, f), 'rb').read()
    assert b'\r' not in data and data.endswith(b'\n') and not data.endswith(b'\n\n'), f
    assert b'```' not in data, f
    rows.append(f'| `riderkit/{f}` | {len(data):,} | `{hashlib.sha256(data).hexdigest()}` |')
    lang = 'ts' if f.endswith('.ts') else 'js'
    blocks.append(f'### `riderkit/{f}`\n\n```{lang}\n{data.decode()}```\n')
counts = '\n'.join(f'| {r} | {c["triangles"]:,} | {c["meshes"]} |' for r, c in COUNTS.items())

prompt = f"""# Swish Run — Visual Pass 3.2: The Rider Kit in the Locker

## Why
We built the riders ourselves, outside the game, in a three.js "Character Studio": 8 preset riders, printed suits (flames, zebra, leopard, tiger, camo, galaxy…), 6 ski shapes, 3 ski-goggle shapes, helmet and beanie, beards, neck gaiters and bandanas. I want them in the game **exactly as they are**. This pass puts our code in place of the 3.0 Locker models. You wire it in. **Don't redesign, rewrite or "improve" any of it.** The race doesn't change.

## Rules
- **Copy the six kit files verbatim** (they're at the end of this prompt). That means no TypeScript conversion, no added or removed comments, no formatting, no renames, no reordering, no "fixes" (unused variables, `==`, lint), and no splitting or merging files. Each file uses LF line endings and ends with exactly one newline.
- After writing them, compute the **SHA-256 of each file** in the workspace and compare it with the table in §1. If one differs, find the differing lines and fix only those, until all six match. Report the six hashes.
- **Every piece of glue goes in separate files of your own** (an adapter, the Locker wiring). If something in the kit truly can't work in the game as written, **stop and ask me** before changing it.
- **Rendering and Locker UI only.** No changes to the simulation, physics, gates, bots, checks, config defaults or the race skier. Determinism and replay must stay identical, with identical hashes.
- The kit loads only with the Locker (through `ui/lockerlink.ts`, as now). Headless checks, bots and Node must not need it.

## 1. Copy the kit
Put the files in a folder `riderkit/` next to the Locker code. Expected sizes and hashes:

| File | Bytes | SHA-256 |
|---|---|---|
{chr(10).join(rows)}

- The kit imports only `three`; it was built and checked on `three` 0.184.0.
- Import it from your TypeScript through `riderkit/rider.js`. `rider.d.ts` declares its public API (the other files are internal; don't import them).
- The materials are the kit's own `MeshStandardMaterial`s, with flat shading and vertex colours. Keep them; don't swap in Lambert.
- The print shader is an `onBeforeCompile` patch with `customProgramCacheKey`. It adds the vertex attributes `pmask` and `bpos`.

## 2. Replace the 3.0 rider builders
- **Remove** from the Locker: `gear.ts`, `bodies.ts`, `geo.ts`, the 3 presets in `riders.ts`, and the builder in `rig.ts`.
- **Keep**: `stage.ts` (snow, lights, cameras), `screen.ts`, `core.ts`, `shots.ts`, `ui/lockerlink.ts`, `locker.css` and the `swish.locker` API.
- **Adapter** (your file): make `RiderBuild` from the kit:
  - `buildRider(look, pose)` returns `{{ root, head }}`. `root` stands on y = 0 and faces +Z.
  - `headCenter` = `head`.
  - `itemTriangles` = `riderStats(root).bySlot`.
  - `setPose(name)` rebuilds with that pose.
  - `update(dt)` does nothing for now.
  - When you replace a model, dispose of the old one's geometries.
  - There is no IK and no pose blend in this pass: the kit places the legs on the skis itself.
- **Bodies**: one body for now. Remove the body picker. The loadout keeps `body: "average"`.
- **Slots**: the kit's slots replace the 3.0 ones: `head`, `goggles`, `skin`, `face`, `neck`, `top`, `bottom`, `gloves`, `boots`, `skis`.
  - `head` is a helmet or a beanie (one helmet only). `skin` is the skin tone. `face` is clean shaven, beard or moustache. `neck` is none, neck gaiter or bandana; when one is worn, the kit hides the beard and nose itself.
  - There is no `suit` or `poles` slot. The poles are built with the skis and take the ski colour.
  - `riderStats().bySlot` also reports `poles`.

## 3. The Locker with the kit
- **Riders:** the 8 kit presets (`RIDERS`: Kai, Nova, Blaze, Zee, Roar, Pix, Rad, Luna), in that order, replace Rider 1–3. Edited looks are stored on the device as now. **Reset rider** returns to the preset.
- **Gear rows:** from `catalogItems()`, one row per slot:
  - the option chips;
  - the colourway swatches, with `swatch` (a CSS `background` value) as the swatch background;
  - the rarity badge, with three levels: `standard`, `rare`, and `legendary` (new: give it its own badge colour, purple, distinct from rare).
  - When the option changes, keep the colourway with the same name if the new option has one; otherwise keep the index if it exists, else 0.
- **Poses:** only `POSE_NAMES` ("Standing", "Ski stance"). The other 3.0 poses (tuck, carve, air) leave the Locker until the posable rig arrives later.
- **Line-up:** all 8 riders side by side, 0.95 m apart. Widen the camera and the shadow camera so all 8 fit.
- **Views, light presets, turntable, portrait 128/64 px:** unchanged. The portrait follows the selected rider's `head`.
- **Copy loadout / Paste loadout:** `toLoadout(look)` and `fromLoadout(json)`, format `swish-run.loadout/v1` with the slots above.
- **Glossary:** update every Locker label and the gear names in the UI glossary and its check (slot labels: Head, Goggles, Skin, Face, Neck, Top, Pants, Gloves, Boots, Skis).

## 4. Agent API (`swish.locker`, behind `?dev`)
- `items()`, `riders()`, `rider(n)`, `equip(slot, id, colorway)`, `loadout()`, `setLoadout(json)`, `reset()`, `shot(...)`, `sheet(...)`, `stats()`: same as now, on the new slots and the 8 riders.
- New: `hash({{ rider, pose }})` returns `riderHash(buildRider(RIDERS[rider].look, pose).root)`, built off screen and disposed.
- New: `hashes()` returns, for every preset rider in both poses, `{{ rider, "Standing": "<hash> <triangles>t <meshes>m", "Ski stance": "…" }}`.
- New: `lights()` returns every Locker light preset with all the values the stage uses:
  - sun colour, intensity and position;
  - hemisphere sky colour, ground colour and intensity;
  - exposure, tone mapping, background and fog (if any).
  - I'll use it to set our studio to the same lighting.
- Add them to `swish.help()` like the other functions.

## 5. Style rules (update the Locker rules from 3.0)
- **Prints are allowed.** They're drawn by the kit's print shader, which counts as "flat colour" for this game. There are still no image textures.
- **Colour rule:** a top's or pants' main colour is never white, red or blue (white vanishes in the snow; red and blue are the gates). This applies to solid colours. High-contrast prints (zebra) are allowed. If a check enforces the rule, update it to match; don't change the kit's colours.

## Out of scope
- The race skier and anything in the race.
- Posing, IK and animation (a later pass will add a posable rig to the kit).
- More bodies, the shop, unlocks and earning, the LED ski (pass 3.1 waits for this one), sound.

## Done when
- The six kit files are in `riderkit/` and their SHA-256 values match §1.
- The Locker shows the 8 riders, every slot's options and colourways, the three rarity levels, both poses and the line-up of 8.
- Triangles and meshes per rider (from `riderStats` or `hashes()`) match this table, in both poses:

| Rider | Triangles | Meshes |
|---|---|---|
{counts}

- Copy loadout → Paste loadout gives the same rider.
- `swish.locker.hash`, `hashes` and `lights` work behind `?dev` and are listed in `swish.help()`.
- The race is unchanged: same hashes as the build before this pass, in Node.
- Report back:
  - the six SHA-256 values, and how many fix rounds the copy needed;
  - the names of your glue files;
  - FPS with the line-up of 8 on high and low, and the draw calls;
  - anything in the kit you had to ask about or couldn't use as is.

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

## The kit files (copy verbatim)

{chr(10).join(blocks)}"""
open(OUT, 'w').write(prompt)
print('wrote', os.path.normpath(OUT), len(prompt), 'chars')
for r in rows: print(r)
