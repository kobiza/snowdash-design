# Swish Run — Visual Pass 3.2b: Rider Kit, Part 2 of 2, and the Locker

## Why
3.2a copied the first four kit files. This prompt copies the last two plus the manifest, and puts the kit in place of the 3.0 Locker models. You wire it in. **Don't redesign, rewrite or "improve" any of it.** The race doesn't change. The character setup for new players comes next, in 3.2c.

The kit protocol from 3.2a holds: `riderkit/` is ours and copied verbatim, the glue is yours, and the Locker is data-driven so later kit drops need no glue.

## Rules
- **Copy the kit files verbatim.** No TypeScript conversion, no added or removed comments, no formatting, no renames, no reordering, no "fixes" (unused variables, `==`, lint), no splitting or merging files. Each file uses LF line endings and has **no final newline** (your file tools trim it, so the bytes and SHA-256 in the tables are of each file without it).
- After writing them, compute the **SHA-256 of each file** in the workspace and compare it with the table. If one differs, find the differing lines and fix only those, until all match. Report the hashes and how many fix rounds the copy needed.
- If something in the kit truly can't work in the game as written, **stop and ask me** before changing it.
- **Every piece of glue goes in separate files of your own** (an adapter, the Locker wiring).
- **Rendering and the Locker UI only.** No changes to the simulation, physics, gates, bots, checks, config defaults or the race skier. Determinism and replay must stay identical, with identical hashes.
- The kit loads only with the Locker (through `ui/lockerlink.ts`, as now). Headless checks, bots and Node must not need it.

## 1. Copy the last kit files
Into `riderkit/`, next to the four from 3.2a:

| File | Bytes | SHA-256 |
|---|---|---|
| `riderkit/catalog.js` | 21,607 | `30e569b81304ba57710f81fee6fd54072a56fc09f9cbb9e3e2f314fa53ed2ac8` |
| `riderkit/rider.js` | 16,222 | `d3cd6b982ce12f0f00a25e006aff0962138c7d3c5980995fdc7e94f659f0bd1d` |
| `riderkit/MANIFEST.json` | 856 | `8d2ceed70027e69287e3717eef9c57197e298f6ab5e83fee6e72d913ce0d3c3f` |

- Then check all six kit files against `MANIFEST.json` (the four from 3.2a must still match).
- Import the kit from your TypeScript only through `riderkit/rider.js`; `rider.d.ts` declares its API.
- The materials are the kit's own `MeshStandardMaterial`s, with flat shading and vertex colours. Keep them; don't swap in Lambert.
- The print shader is an `onBeforeCompile` patch with `customProgramCacheKey`. It adds the vertex attributes `pmask` and `bpos`.

## 2. Replace the 3.0 rider builders
- **Remove** from the Locker: `gear.ts`, `bodies.ts`, `geo.ts`, the 3 presets in `riders.ts`, and the builder in `rig.ts`.
- **Keep**: `stage.ts` (snow, lights, cameras), `screen.ts`, `core.ts`, `shots.ts`, `ui/lockerlink.ts`, `locker.css` and the `swish.locker` API.
- **Adapter** (your file): make `RiderBuild` from the kit:
  - `buildRider(look, pose)` returns `{ root, head }`. `root` stands on y = 0 and faces +Z.
  - `headCenter` = `head`; `itemTriangles` = `riderStats(root).bySlot`; `setPose(name)` rebuilds with that pose; `update(dt)` does nothing for now.
  - When you replace a model, dispose of the old one's geometries.
  - No IK and no pose blend in this pass: the kit places the legs on the skis itself.
- **Bodies**: two, `man` and `woman`, from the kit's `body` slot. They replace the 3.0 bodies and the body picker. Every gear item fits both; the kit sizes the parts itself.
- **Slots**: the kit's slots replace the 3.0 ones, in two groups (`catalogItems()` gives each item's `group`):
  - **Character** (not rewards): `body` (Man, Woman), `skin` (tone), `hair` (the hair colour is its colourways, for both bodies; style: men always Short, women pick Ponytail, Braid, Pigtails or Low bun), `face` (label "Beard": Clean shaven, Full beard, Goatee, Moustache; men only, in the hair colour). A woman's own pick is her hair style, a man's is his beard.
  - **Gear** (worn, and later won): `head` (helmet or beanie), `goggles`, `neck` (none, neck gaiter, bandana), `top`, `bottom`, `gloves`, `boots`, `skis`, `poles`.
  - **Suit:** not a slot. A suit is a matching top + pants (`SUITS`), put on with `wearSuit(look, name)`; `suitOf(look)` names the suit worn, or `null` when the top and pants are picked apart.
  - An option with `bodies` is only for those bodies. `allowed(look, slot, id)` tells you. Hide the options that aren't allowed.
  - After a body change, call `fitBody(look)`: it swaps a not-allowed option for the body's first allowed one (a woman gets Ponytail, a man Short hair and Clean shaven) and keeps the hair colour.
  - A worn gaiter or bandana hides the beard and nose; the kit does this itself.

## 3. The Locker with the kit
- **Riders:** the 8 kit presets (`RIDERS`: Kai, Nova, Blaze, Zee, Roar, Pix, Rad, Luna), in that order, replace Rider 1–3. Edited looks are stored on the device as now. **Reset rider** returns to the preset.
- **Two sections**, split by `group`: **Character** (Body, Skin, Hair, Beard) above **Gear** (Head, Goggles, Neck, Suit, Top, Pants, Gloves, Boots, Skis, Poles). Order and labels come from the kit (`catalogItems()` order, `GEAR` labels), not from your code.
- A row shows only what its slot has: Body shows only its two chips; for a man, Hair shows only the colour swatches; Beard shows only its chips and is hidden for a woman. Changing Body calls `fitBody` and keeps the gear on.
- **Suit row** (above Top): one chip per `SUITS` entry, with the rarity badge of its top. Picking one sets the top and pants. When they don't match a suit, the row says "mixed". Top and Pants stay as their own rows.
- **Gear rows** from `catalogItems()`, one per slot: the option chips; the colourway swatches with `swatch` (a CSS `background` value) as the background; the rarity badge with three levels, `standard`, `rare` and `legendary` (new: its own badge colour, purple, distinct from rare). When the option changes, keep the colourway with the same name if the new option has one; otherwise keep the index if it exists, else 0.
- **Poses:** only `POSE_NAMES` ("Standing", "Ski stance", "Crouch"). The other 3.0 poses (tuck, carve, air) leave the Locker until the posable rig arrives later. "Crouch" is the reference for the race crouch: a ski crouch, not a squat (shins ~40° forward into the boots, knees ahead of the toes, hips over the feet, back leaning forward, hands ahead, poles pointing back), with the knees clear of the jacket.
- **Line-up:** all 8 riders side by side, 0.95 m apart. Widen the camera and the shadow camera so all 8 fit.
- **Views, light presets, turntable, portrait 128/64 px:** unchanged. The portrait follows the selected rider's `head`.
- **Copy loadout / Paste loadout:** `toLoadout(look)` and `fromLoadout(json)`, format `swish-run.loadout/v1`. `body` is `"man"` or `"woman"` (an old `"average"` reads as man); `items` holds every other slot, the character slots included.
- **Glossary:** update every Locker label and the gear names in the UI glossary and its check (section labels: Character, Gear; slot labels: Body, Skin, Hair, Beard, Head, Goggles, Neck, Suit, Top, Pants, Gloves, Boots, Skis, Poles). Build the gear-name part of the glossary from the kit's catalogue, so kit drops update it without glue.

## 4. Agent API (`swish.locker`, behind `?dev`)
- `items()`, `riders()`, `rider(n)`, `equip(slot, id, colorway)`, `loadout()`, `setLoadout(json)`, `reset()`, `shot(...)`, `sheet(...)`, `stats()`: same as now, on the new slots and the 8 riders.
- New: `kit()` returns the copied `MANIFEST.json` (kit name, `version`, files with bytes and SHA-256), plus `KIT_VERSION` from `rider.js` (they must agree).
- New: `hash({ rider, pose })` returns `riderHash(buildRider(RIDERS[rider].look, pose).root)`, built off screen and disposed.
- New: `hashes()` returns, for every preset rider in every pose, `{ rider, "Standing": "<hash> <triangles>t <meshes>m", "Ski stance": "…", "Crouch": "…" }`.
- New: `lights()` returns every Locker light preset with all the values the stage uses: sun colour, intensity and position; hemisphere sky colour, ground colour and intensity; exposure, tone mapping, background and fog (if any). I'll use it to set our studio to the same lighting.
- Add them to `swish.help()` like the other functions.

## 5. Style rules (update the Locker rules from 3.0)
- **Prints are allowed.** They're drawn by the kit's print shader, which counts as "flat colour" for this game. There are still no image textures.
- **Colour rule:** a top's or pants' main colour is never white, red or blue (white vanishes in the snow; red and blue are the gates). This applies to solid colours. High-contrast prints (zebra) are allowed. If a check enforces the rule, update it to match; don't change the kit's colours.

## Out of scope
- The character setup step (3.2c).
- The race skier and anything in the race; posing, IK and animation (a later pass adds a posable rig to the kit).
- More bodies, the shop, unlocks and earning, the LED ski (pass 3.1 waits), sound.

## Done when
- All six kit files and `MANIFEST.json` are in `riderkit/`, and every SHA-256 matches the manifest.
- The Locker shows the 8 riders, the Character and Gear sections, the Suit row, both bodies, every slot's options and colourways, the three rarity levels, the three poses and the line-up of 8. Nothing in your code names a kit item.
- Triangles and meshes per rider (from `riderStats` or `hashes()`) match this table, in every pose:

| Rider | Triangles | Meshes |
|---|---|---|
| Kai | 2,568 | 58 |
| Nova | 2,612 | 59 |
| Blaze | 2,632 | 60 |
| Zee | 2,732 | 69 |
| Roar | 2,616 | 60 |
| Pix | 2,652 | 63 |
| Rad | 2,580 | 59 |
| Luna | 2,636 | 58 |

- Copy loadout → Paste loadout gives the same rider.
- `swish.locker.kit`, `hash`, `hashes` and `lights` work behind `?dev` and are listed in `swish.help()`; `kit().version` is `1.0.0`.
- The race is unchanged: same hashes as the build before this pass, in Node.
- Report back: the SHA-256 values and fix rounds; the names of your glue files; FPS with the line-up of 8 on high and low, and the draw calls; anything in the kit you had to ask about or couldn't use as is.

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

### `riderkit/catalog.js`

```js
/* Swish Run rider kit (catalog): gear options, colourways, prints and the preset riders. Data only.
   Part of swish-run.rider-kit/v1. */

/* =====================================================================
   Gear catalogue (data). Colourways carry their own colours.
   A colourway with `pat` is a print (pattern shader). rarity: rare | legendary.
   ===================================================================== */
export const PT = {
  flames: { type: 'flames', c0: '#1b1d22', c1: '#f06a1a', c2: '#ffc93a' },
  zebra: { type: 'zebra', c0: '#efe7d2', c1: '#17181c' },
  leopard: { type: 'leopard', c0: '#e0a54a', c1: '#2a1d14', c2: '#a8642a' },
  tiger: { type: 'tiger', c0: '#ea7f1c', c1: '#16171a' },
  pixel: { type: 'pixel', c0: '#5d6b45', c1: '#3a4330', c2: '#8f8a5c', c3: '#24291f' },
  arctic: { type: 'pixel', c0: '#b9c2cf', c1: '#7d8899', c2: '#e6e9ee', c3: '#4b5566' },
  check: { type: 'checker', c0: '#1b1d22', c1: '#f0c341' },
  bolt: { type: 'chevron', c0: '#2a2f3a', c1: '#d8ff3a', c2: '#1fb5a3' },
  dots: { type: 'dots', c0: '#e86aa8', c1: '#fff4fa', c2: '#4a2a7a' },
  galaxy: { type: 'galaxy', c0: '#14122a', c1: '#5a2fa8', c2: '#1fa3b5' },
  aurora: { type: 'fade', c0: '#1fb5a3', c1: '#6b3fc4', c2: '#e86aa8', k: 1 },
  retro: { type: 'retro', c0: '#2a2558', c1: '#ff8a2a', c2: '#ff4fa0', c3: '#ffd23a' },
  camoForest: { type: 'camo', c0: '#56603e', c1: '#2f3628', c2: '#857f55', c3: '#a8a072' },
  camoSnow: { type: 'camo', c0: '#c9ced6', c1: '#8f98a6', c2: '#eceef2', c3: '#5d6675' },
};
const pj = (name, p, trim, rarity, o = {}) => ({ name, body: p.c0, top: p.c0, sleeve: p.c0, trim, zip: '#1d2026', pat: { ...p, ...o }, rarity });
const phd = (name, p, hood, rarity, o = {}) => ({ name, body: p.c0, sleeve: p.c0, hood, trim: hood, pat: { ...p, ...o }, rarity });
const pp = (name, p, band, rarity, o = {}) => ({ name, base: p.c0, pocket: p.c1, band, pat: { ...p, ...o }, rarity });
const cp = (name, p, rarity) => ({ name, base: p.c0, pocket: p.c1, pat: p, rarity });
// Costumes (prototype): animal onesies worn over the normal body, never a new body. Panda cream is not white
// (the colour rule), and the black limbs, yoke, ears and patches carry the silhouette on snow.
const PANDA = { cream: '#e6dcc3', ink: '#1c1d21' };
export const SKIN = [{ name: 'Light', a: '#efc9a4', b: '#d9ad86' }, { name: 'Tan', a: '#d29d72', b: '#b98559' }, { name: 'Brown', a: '#a06a45', b: '#86563a' }, { name: 'Deep', a: '#6b4430', b: '#553424' }];

// Slots in group 'character' are picked once when the player starts (body, skin, hair, facial hair).
// Every other slot is gear: worn, won and swapped later. Every gear item fits both bodies.
export const GEAR = {
  body: {
    label: 'Body', group: 'character',
    options: [{ id: 'man', label: 'Man' }, { id: 'woman', label: 'Woman' }],
    colorways: [{ name: 'Body' }],
  },
  skin: {
    label: 'Skin', group: 'character',
    options: [{ id: 'skin', label: 'Skin tone' }],
    colorways: [
      { name: 'Pale', a: '#f6dcc4', b: '#e6c6a8' }, ...SKIN.slice(0, 2), { name: 'Olive', a: '#c49a6c', b: '#a9825a' }, ...SKIN.slice(2),
    ],
  },
  hair: {
    label: 'Hair', group: 'character',
    // Style (the chips) and colour (the swatches) are picked apart. The colour also colours the beard and moustache.
    // Men keep short hair (their pick is the beard); women pick a tail style. A woman starts with a ponytail.
    options: [{ id: 'short', label: 'Short', bodies: ['man'] }, { id: 'ponytail', label: 'Ponytail', bodies: ['woman'] }, { id: 'braid', label: 'Braid', bodies: ['woman'] },
      { id: 'pigtails', label: 'Pigtails', bodies: ['woman'] }, { id: 'bun', label: 'Low bun', bodies: ['woman'] }],
    colorways: [
      { name: 'Black', a: '#1f1a17' }, { name: 'Dark brown', a: '#3b2a1e' }, { name: 'Brown', a: '#6b4a2e' }, { name: 'Auburn', a: '#8a3a22' },
      { name: 'Ginger', a: '#b8582a' }, { name: 'Blonde', a: '#c9a25a' }, { name: 'Platinum', a: '#e3d8bc' }, { name: 'Grey', a: '#9a9aa0' },
      { name: 'Pink dye', a: '#e86aa8' }, { name: 'Teal dye', a: '#1fa39a' },
    ],
  },
  face: {
    label: 'Beard', group: 'character',
    // Men only (bodies). Takes the hair colour.
    options: [{ id: 'clean', label: 'Clean shaven' }, { id: 'beard', label: 'Full beard', bodies: ['man'] }, { id: 'goatee', label: 'Goatee', bodies: ['man'] }, { id: 'moustache', label: 'Moustache', bodies: ['man'] }],
    colorways: [{ name: 'Hair colour' }],
  },
  head: {
    label: 'Head',
    options: [{ id: 'helmet', label: 'Helmet' }, { id: 'beanie', label: 'Beanie' },
      { id: 'hood', label: 'Panda hood', colorways: [{ name: 'Panda', a: PANDA.cream, b: PANDA.ink, lining: '#2a2b30', rarity: 'legendary' }] }],
    colorways: [
      { name: 'Charcoal knit', a: '#2c3038', b: '#e3a72f' },
      { name: 'Cream knit', a: '#ece2c8', b: '#2c3038' },
      { name: 'Ember', a: '#e8742a', b: '#1d2026' },
      { name: 'Teal', a: '#1c8a8e', b: '#e8742a' },
      { name: 'Violet', a: '#5a3fb0', b: '#f0c341' },
      { name: 'Gold', a: '#e3b23c', b: '#1b1d22', rarity: 'rare' },
      { name: 'Flames', a: '#1b1d22', b: '#f06a1a', pat: { ...PT.flames, scale: 2.3 }, rarity: 'rare' },
      { name: 'Zebra', a: '#efe7d2', b: '#17181c', pat: { ...PT.zebra, scale: 1.6 }, rarity: 'rare' },
      { name: 'Checker', a: '#1b1d22', b: '#f0c341', pat: { ...PT.check, scale: 1.6 } },
      { name: 'Galaxy', a: '#14122a', b: '#c9b8ff', pat: { ...PT.galaxy, scale: 1.5 }, rarity: 'legendary' },
    ],
  },
  goggles: {
    label: 'Goggles',
    options: [{ id: 'pano', label: 'Panoramic' }, { id: 'classic', label: 'Classic frame' }, { id: 'flat', label: 'Flat shield' }],
    colorways: [
      { name: 'Sunset mirror', bot: '#d0206e', top: '#ffb020', frame: '#16181d', strap: '#e8742a', strap2: '#16181d' },
      { name: 'Ice mirror', bot: '#3a46d8', top: '#7cf0ff', frame: '#eef1f4', strap: '#e9eef2', strap2: '#2b6fd6' },
      { name: 'Emerald', bot: '#0f5f3a', top: '#7af0a0', frame: '#16181d', strap: '#1d9ea0', strap2: '#16181d' },
      { name: 'Rose gold', bot: '#9a3f5a', top: '#ffc8b4', frame: '#f2e6e0', strap: '#d98a8a', strap2: '#f2e6e0' },
      { name: 'Smoke', bot: '#121418', top: '#59606c', frame: '#16181d', strap: '#2c3038', strap2: '#e8742a' },
      { name: 'Purple haze', bot: '#2a1a6a', top: '#c070ff', frame: '#16181d', strap: '#5a3fb0', strap2: '#c9b8ff' },
      { name: 'Gold mirror', bot: '#8a5a10', top: '#ffe58a', frame: '#16181d', strap: '#16181d', strap2: '#e3b23c', rarity: 'rare' },
      { name: 'Chrome', bot: '#5d6470', mid: '#c9d0da', top: '#ffffff', frame: '#c9d0da', strap: '#1b1d22', strap2: '#c9d0da', rarity: 'rare' },
      { name: 'Rainbow', bot: '#7a3cff', mid: '#2fd0c0', top: '#ffc020', frame: '#16181d', strap: '#16181d', strap2: '#ff4fa0', rarity: 'legendary' },
    ],
  },
  neck: {
    label: 'Neck',
    options: [{ id: 'none', label: 'None', colorways: [{ name: 'None', tone: '#d9c2a8' }] }, { id: 'gaiter', label: 'Neck gaiter' }, { id: 'bandana', label: 'Bandana' }],
    colorways: [
      { name: 'Black', a: '#1d2026', b: '#3a3f49' },
      { name: 'Teal print', a: '#1f8f86', b: '#ece2c8' },
      { name: 'Ember print', a: '#c9462a', b: '#1d2026' },
      { name: 'Violet print', a: '#5a3fb0', b: '#f0c341' },
      { name: 'Lime', a: '#c8f03a', b: '#1b1d22' },
    ],
  },
  top: {
    label: 'Top',
    options: [{ id: 'jacket', label: 'Ski jacket', colorways: [
      { name: 'Teal / ember', body: '#137a80', top: '#1d9ea0', sleeve: '#1d9ea0', trim: '#e8742a', zip: '#1d2026' },
      { name: 'Violet / gold', body: '#4e33a3', top: '#6b4cc8', sleeve: '#6b4cc8', trim: '#f0c341', zip: '#1d2026' },
      { name: 'Ember / night', body: '#c95a24', top: '#e8742a', sleeve: '#e8742a', trim: '#1d2026', zip: '#1d2026' },
      { name: 'Night gold', body: '#1f2228', top: '#30343c', sleeve: '#30343c', trim: '#e3b23c', zip: '#e3b23c', rarity: 'rare' },
      pj('Inferno', PT.flames, '#f06a1a', 'legendary'),
      pj('Zebra', PT.zebra, '#e8742a', 'rare'),
      pj('Leopard', PT.leopard, '#2a1d14', 'rare'),
      pj('Tiger', PT.tiger, '#ece2c8', 'rare'),
      pj('Pixel camo', PT.pixel, '#e8742a'),
      pj('Arctic pixel', PT.arctic, '#1d9ea0'),
      pj('Racing check', PT.check, '#f0c341'),
      pj('Bolt chevrons', PT.bolt, '#d8ff3a'),
      pj('Bubblegum dots', PT.dots, '#4a2a7a'),
      pj('Galaxy', PT.galaxy, '#c9b8ff', 'legendary'),
      pj('Aurora fade', PT.aurora, '#1d2026', 'legendary', { scale: 1.6 }),
      pj('Retro 80s', PT.retro, '#ffd23a', 'rare'),
    ] }, { id: 'hoodie', label: 'Oversized hoodie' },
      { id: 'onesie', label: 'Panda onesie', colorways: [{ name: 'Panda', body: PANDA.cream, sleeve: PANDA.ink, yoke: PANDA.ink, trim: PANDA.ink, rarity: 'legendary' }] }],
    colorways: [
      { name: 'Mustard / charcoal', body: '#e3a72f', sleeve: '#2c3038', hood: '#2c3038', trim: '#ece2c8' },
      { name: 'Glacier teal', body: '#1f9a8f', sleeve: '#444a55', hood: '#444a55', trim: '#f0c341' },
      { name: 'Aurora fade', body: '#6b3fc4', body2: '#1fb5a3', sleeve: '#6b3fc4', sleeve2: '#2a2f3a', hood: '#1d2026', trim: '#1d2026', rarity: 'rare' },
      phd('Inferno', PT.flames, '#1b1d22', 'legendary'),
      phd('Zebra', PT.zebra, '#17181c', 'rare'),
      phd('Tiger', PT.tiger, '#16171a', 'rare'),
      phd('Galaxy', PT.galaxy, '#14122a', 'legendary'),
      phd('Pixel camo', PT.pixel, '#3a4330'),
    ],
  },
  bottom: {
    label: 'Pants',
    options: [{ id: 'ski', label: 'Ski pants', colorways: [
      { name: 'Ember', base: '#e57c25', pocket: '#c96a1c', lower: '#15607a', band: '#9fd6e3' },
      { name: 'Charcoal', base: '#363a42', pocket: '#2c2f35', lower: '#2a2d33', band: '#e8742a' },
      { name: 'Glacier grey', base: '#b4bcc6', pocket: '#9ea7b2', lower: '#1d9ea0', band: '#f0c341' },
      { name: 'Snow camo', base: '#c9ced6', camo: ['#c9ced6', '#8f98a6', '#eceef2', '#5d6675'], pocket: '#8f98a6', pat: PT.camoSnow, rarity: 'rare' },
      pp('Inferno', PT.flames, '#f06a1a', 'legendary', { scale: 0.9 }),
      pp('Zebra', PT.zebra, '#17181c', 'rare'),
      pp('Leopard', PT.leopard, '#2a1d14', 'rare'),
      pp('Tiger', PT.tiger, '#16171a', 'rare'),
      pp('Pixel camo', PT.pixel, '#24291f'),
      pp('Arctic pixel', PT.arctic, '#4b5566'),
      pp('Racing check', PT.check, '#f0c341'),
      pp('Bolt chevrons', PT.bolt, '#d8ff3a'),
      pp('Bubblegum dots', PT.dots, '#4a2a7a'),
      pp('Galaxy', PT.galaxy, '#c9b8ff', 'legendary'),
      pp('Aurora fade', PT.aurora, '#1d2026', 'legendary', { scale: 1.1 }),
      pp('Retro 80s', PT.retro, '#ffd23a', 'rare'),
    ] }, { id: 'cargo', label: 'Baggy cargo' },
      { id: 'onesie', label: 'Panda onesie', colorways: [{ name: 'Panda', base: PANDA.ink, pocket: PANDA.ink, hip: PANDA.cream, tail: PANDA.ink, rarity: 'legendary' }] }],
    colorways: [
      { name: 'Sand', base: '#b89c6c', pocket: '#a1875b' },
      { name: 'Charcoal', base: '#3a3e47', pocket: '#31343b' },
      { name: 'Forest camo', base: '#56603e', camo: ['#56603e', '#2f3628', '#857f55', '#a8a072'], pocket: '#2f3628', pat: PT.camoForest, rarity: 'rare' },
      cp('Pixel camo', PT.pixel),
      cp('Night zebra', { ...PT.zebra, c0: '#2c3038', c1: '#9aa3b0' }, 'rare'),
    ],
  },
  gloves: {
    label: 'Gloves',
    options: [{ id: 'glove', label: 'Glove' }, { id: 'mitt', label: 'Mitten' },
      { id: 'paw', label: 'Panda paws', colorways: [{ name: 'Panda', a: PANDA.ink, b: PANDA.ink, pad: '#3a3b42', rarity: 'legendary' }] }],
    colorways: [
      { name: 'Black / ember', a: '#23262d', b: '#e8742a' },
      { name: 'Tan leather', a: '#b8875a', b: '#3a2a1f' },
      { name: 'Cream', a: '#ece2c8', b: '#2c3038' },
      { name: 'Neon lime', a: '#c8f03a', b: '#1b1d22' },
      { name: 'Violet', a: '#5a3fb0', b: '#f0c341' },
      { name: 'Leopard', a: '#e0a54a', b: '#2a1d14', pat: { ...PT.leopard, scale: 1.4 }, rarity: 'rare' },
      { name: 'Zebra', a: '#efe7d2', b: '#17181c', pat: { ...PT.zebra, scale: 1.5 }, rarity: 'rare' },
    ],
  },
  boots: {
    label: 'Boots',
    options: [{ id: 'boot', label: 'Ski boot' }],
    colorways: [
      { name: 'Teal', shell: '#1c8a8e', buckle: '#d5dade' },
      { name: 'Graphite', shell: '#2e3239', buckle: '#e8742a' },
      { name: 'White', shell: '#e3e7ea', buckle: '#1d2026' },
      { name: 'Ember', shell: '#e8742a', buckle: '#1b1d22' },
      { name: 'Violet', shell: '#5a3fb0', buckle: '#f0c341' },
      { name: 'Lime', shell: '#c8f03a', buckle: '#1b1d22' },
      { name: 'Gold', shell: '#e3b23c', buckle: '#1b1d22', rarity: 'rare' },
      { name: 'Galaxy', shell: '#14122a', buckle: '#c9b8ff', pat: { ...PT.galaxy, scale: 1.4 }, rarity: 'legendary' },
    ],
  },
  skis: {
    label: 'Skis',
    options: [{ id: 'allmtn', label: 'All-mountain' }, { id: 'twin', label: 'Twin tip' }, { id: 'race', label: 'Race' }, { id: 'powder', label: 'Powder' }, { id: 'park', label: 'Park' }, { id: 'retro', label: 'Retro' }],
    colorways: [
      { name: 'Night ember', base: '#1d2026', stripe: '#e8742a', tip: '#ece2c8', edge: '#121418' },
      { name: 'Glacier', base: '#e6ebef', stripe: '#1f9a8f', tip: '#2c3038', edge: '#121418' },
      { name: 'Gold rush', base: '#22252b', stripe: '#e3b23c', tip: '#e3b23c', edge: '#c9952a', rarity: 'rare' },
      { name: 'Neon lime', base: '#c8f03a', stripe: '#1b1d22', tip: '#1b1d22', edge: '#121418' },
      { name: 'Sunset fade', base: '#ff8a2a', stripe: '#ffffff', tip: '#2a1a4a', edge: '#121418', pat: { type: 'fade', c0: '#ff8a2a', c1: '#e8406e', c2: '#6b3fc4', k: 1, scale: 0.62 }, rarity: 'rare' },
      { name: 'Inferno', base: '#1b1d22', stripe: '#f06a1a', tip: '#1b1d22', edge: '#121418', pat: { ...PT.flames, axis: 2, scale: 0.8 }, rarity: 'legendary' },
      { name: 'Zebra', base: '#efe7d2', stripe: '#17181c', tip: '#17181c', edge: '#121418', pat: { ...PT.zebra, scale: 0.8 }, rarity: 'rare' },
      { name: 'Checker', base: '#1b1d22', stripe: '#f0c341', tip: '#f0c341', edge: '#121418', pat: { ...PT.check, c1: '#f2f2f2', scale: 2.2 } },
      { name: 'Galaxy', base: '#14122a', stripe: '#c9b8ff', tip: '#14122a', edge: '#121418', pat: { ...PT.galaxy, scale: 1.2 }, rarity: 'legendary' },
      { name: 'Bolt', base: '#2a2f3a', stripe: '#d8ff3a', tip: '#d8ff3a', edge: '#121418', pat: { ...PT.bolt, scale: 1.4 } },
      { name: 'Wood retro', base: '#c08a4e', stripe: '#e8742a', tip: '#1b1d22', edge: '#2a1d14', pat: { type: 'wood', c0: '#c48e52', c1: '#8a5a2e' } },
      { name: 'Candy dots', base: '#7fd6ff', stripe: '#ff5fa2', tip: '#ff5fa2', edge: '#121418', pat: { type: 'dots', c0: '#7fd6ff', c1: '#ffffff', c2: '#ff5fa2', scale: 2.2 } },
      { name: 'Pixel', base: '#5d6b45', stripe: '#e8742a', tip: '#24291f', edge: '#121418', pat: { ...PT.pixel, scale: 1.4 } },
    ],
  },
  poles: {
    label: 'Poles',
    options: [{ id: 'pole', label: 'Ski poles' }],
    colorways: [
      { name: 'Graphite', shaft: '#3a3f48', grip: '#1b1d22', basket: '#e8742a' },
      { name: 'Night', shaft: '#1f2228', grip: '#1b1d22', basket: '#1f2228' },
      { name: 'Teal', shaft: '#1c8a8e', grip: '#1b1d22', basket: '#e8742a' },
      { name: 'Ember', shaft: '#e8742a', grip: '#1b1d22', basket: '#1b1d22' },
      { name: 'Violet', shaft: '#5a3fb0', grip: '#1b1d22', basket: '#f0c341' },
      { name: 'Lime', shaft: '#c8f03a', grip: '#1b1d22', basket: '#1b1d22' },
      { name: 'Gold', shaft: '#e3b23c', grip: '#1b1d22', basket: '#1b1d22', rarity: 'rare' },
      { name: 'Chrome', shaft: '#c9d0da', grip: '#1b1d22', basket: '#5d6470', rarity: 'rare' },
    ],
  },
};
export const allowed = (look, slot, id) => { const o = GEAR[slot].options.find(x => x.id === id); return !!o && (!o.bodies || o.bodies.includes(look.body ? look.body.id : 'man')); };
// Suits: a matching top + pants, worn as one item (the top and pants can still be picked apart).
// The starter suits come first; the print suits pair every jacket print with the ski pants of the same name.
export const SUITS = [
  { name: 'Teal / ember', top: ['jacket', 'Teal / ember'], bottom: ['ski', 'Charcoal'] },
  { name: 'Violet / gold', top: ['jacket', 'Violet / gold'], bottom: ['ski', 'Charcoal'] },
  ...GEAR.top.options[0].colorways.filter(c => c.pat && GEAR.bottom.options[0].colorways.some(d => d.name === c.name))
    .map(c => ({ name: c.name, top: ['jacket', c.name], bottom: ['ski', c.name], rarity: c.rarity })),
  { name: 'Pixel camo street', top: ['hoodie', 'Pixel camo'], bottom: ['cargo', 'Pixel camo'] },
  { name: 'Panda costume', top: ['onesie', 'Panda'], bottom: ['onesie', 'Panda'], rarity: 'legendary' },
];
// The first option of a slot this body may have (used when a body change leaves a not-allowed option on).
export const firstAllowed = (look, slot) => GEAR[slot].options.find(o => allowed(look, slot, o.id)).id;
export const cwList = (slot, id) => { const d = GEAR[slot]; const o = d.options.find(x => x.id === id) || d.options[0]; return o.colorways || d.colorways; };
export const cw = (look, slot) => { const l = cwList(slot, look[slot].id); return l[Math.min(look[slot].cw, l.length - 1)]; };
export const pick = (slot, id, name) => { const i = cwList(slot, id).findIndex(c => c.name === name); if (i < 0) console.warn('missing colourway', slot, id, name); return { id, cw: Math.max(0, i) }; };
export const kit = o => Object.fromEntries(Object.entries(o).map(([s, [id, n]]) => [s, pick(s, id, n)]));
// What a new player gets: the character defaults and the starter outfit for each body (all standard items).
// The setup screen changes only the character slots; the gear comes from here.
export const STARTER = {
  man: kit({ body: ['man', 'Body'], skin: ['skin', 'Light'], hair: ['short', 'Brown'], face: ['clean', 'Hair colour'],
    head: ['helmet', 'Teal'], goggles: ['pano', 'Smoke'], neck: ['none', 'None'], top: ['jacket', 'Teal / ember'], bottom: ['ski', 'Charcoal'],
    gloves: ['glove', 'Black / ember'], boots: ['boot', 'Graphite'], skis: ['allmtn', 'Night ember'], poles: ['pole', 'Graphite'] }),
  woman: kit({ body: ['woman', 'Body'], skin: ['skin', 'Light'], hair: ['ponytail', 'Brown'], face: ['clean', 'Hair colour'],
    head: ['helmet', 'Violet'], goggles: ['pano', 'Rose gold'], neck: ['none', 'None'], top: ['jacket', 'Violet / gold'], bottom: ['ski', 'Charcoal'],
    gloves: ['glove', 'Violet'], boots: ['boot', 'Violet'], skis: ['twin', 'Candy dots'], poles: ['pole', 'Violet'] }),
};
export const RIDERS = [
  { name: 'Kai', look: kit({ body: ['man', 'Body'], head: ['helmet', 'Teal'], goggles: ['pano', 'Sunset mirror'], skin: ['skin', 'Light'], hair: ['short', 'Black'], face: ['clean', 'Hair colour'], neck: ['none', 'None'], top: ['jacket', 'Teal / ember'], bottom: ['ski', 'Ember'], gloves: ['glove', 'Black / ember'], boots: ['boot', 'Teal'], skis: ['allmtn', 'Night ember'], poles: ['pole', 'Teal'] }) },
  { name: 'Nova', look: kit({ body: ['woman', 'Body'], head: ['helmet', 'Galaxy'], goggles: ['flat', 'Purple haze'], skin: ['skin', 'Tan'], hair: ['ponytail', 'Dark brown'], face: ['clean', 'Hair colour'], neck: ['gaiter', 'Black'], top: ['jacket', 'Galaxy'], bottom: ['ski', 'Galaxy'], gloves: ['glove', 'Violet'], boots: ['boot', 'Graphite'], skis: ['race', 'Galaxy'], poles: ['pole', 'Violet'] }) },
  { name: 'Blaze', look: kit({ body: ['man', 'Body'], head: ['helmet', 'Flames'], goggles: ['pano', 'Gold mirror'], skin: ['skin', 'Tan'], hair: ['short', 'Black'], face: ['beard', 'Hair colour'], neck: ['none', 'None'], top: ['jacket', 'Inferno'], bottom: ['ski', 'Inferno'], gloves: ['glove', 'Black / ember'], boots: ['boot', 'Graphite'], skis: ['twin', 'Inferno'], poles: ['pole', 'Ember'] }) },
  { name: 'Zee', look: kit({ body: ['woman', 'Body'], head: ['beanie', 'Cream knit'], goggles: ['classic', 'Ice mirror'], skin: ['skin', 'Deep'], hair: ['braid', 'Black'], face: ['clean', 'Hair colour'], neck: ['none', 'None'], top: ['hoodie', 'Zebra'], bottom: ['cargo', 'Charcoal'], gloves: ['mitt', 'Cream'], boots: ['boot', 'White'], skis: ['park', 'Zebra'], poles: ['pole', 'Night'] }) },
  { name: 'Roar', look: kit({ body: ['man', 'Body'], head: ['helmet', 'Gold'], goggles: ['pano', 'Smoke'], skin: ['skin', 'Light'], hair: ['short', 'Ginger'], face: ['goatee', 'Hair colour'], neck: ['none', 'None'], top: ['jacket', 'Tiger'], bottom: ['ski', 'Charcoal'], gloves: ['glove', 'Tan leather'], boots: ['boot', 'Graphite'], skis: ['powder', 'Gold rush'], poles: ['pole', 'Gold'] }) },
  { name: 'Pix', look: kit({ body: ['woman', 'Body'], head: ['beanie', 'Teal'], goggles: ['flat', 'Emerald'], skin: ['skin', 'Pale'], hair: ['pigtails', 'Platinum'], face: ['clean', 'Hair colour'], neck: ['gaiter', 'Teal print'], top: ['jacket', 'Pixel camo'], bottom: ['cargo', 'Pixel camo'], gloves: ['mitt', 'Neon lime'], boots: ['boot', 'Lime'], skis: ['allmtn', 'Pixel'], poles: ['pole', 'Lime'] }) },
  { name: 'Rad', look: kit({ body: ['man', 'Body'], head: ['helmet', 'Ember'], goggles: ['classic', 'Rainbow'], skin: ['skin', 'Brown'], hair: ['short', 'Black'], face: ['moustache', 'Hair colour'], neck: ['none', 'None'], top: ['jacket', 'Retro 80s'], bottom: ['ski', 'Charcoal'], gloves: ['glove', 'Violet'], boots: ['boot', 'Violet'], skis: ['retro', 'Wood retro'], poles: ['pole', 'Violet'] }) },
  { name: 'Luna', look: kit({ body: ['woman', 'Body'], head: ['beanie', 'Charcoal knit'], goggles: ['pano', 'Rose gold'], skin: ['skin', 'Brown'], hair: ['bun', 'Auburn'], face: ['clean', 'Hair colour'], neck: ['none', 'None'], top: ['jacket', 'Leopard'], bottom: ['ski', 'Charcoal'], gloves: ['glove', 'Cream'], boots: ['boot', 'White'], skis: ['twin', 'Candy dots'], poles: ['pole', 'Chrome'] }) },
];
```

### `riderkit/rider.js`

```js
/* Swish Run rider kit (rider): poses, assembly, public API
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';
import { V, limb, box, ico, place, ik, col, shade } from './math.js';
import { PC, PATS, mesh, bakePat, patSpec } from './paint.js';
import { GEAR, RIDERS, SUITS, STARTER, cw, cwList, pick, allowed, firstAllowed } from './catalog.js';
import { BP, bl, zones, vFront, pantsPaint, bTorso, bHead, bGlove, bBoot, ski, pole, bodyOf, scaleRings } from './parts.js';

export const POSES = {
  'Standing': { lean: 0.04, pelvis: [0, 0.985, -0.02], ax: 0.12, az: 0.02, hand: [0.27, 1.0, 0.17], elbow: s => V(s * 0.45, -0.6, -0.65), tip: [0.32, 0.21], head: 0.03, headOff: [0, 0.108, 0.03], hairSwing: 0.12 },
  'Ski stance': { lean: 0.2, pelvis: [0, 0.86, -0.07], ax: 0.125, az: 0.05, hand: [0.32, 0.93, 0.3], elbow: s => V(s, -0.15, -0.55), tip: [0.43, null], head: -0.02, headOff: [0, 0.118, 0.055], hairSwing: 0.55 },
  // Crouch: a ski crouch, not a squat: the shins lean ~40° forward into the boots, the knees go ahead of the toes,
  // the hips stay over the feet, the back leans forward, the hands reach ahead and the poles point back.
  'Crouch': { lean: 0.75, pelvis: [0, 0.73, 0.0], ax: 0.13, az: 0.06, hand: [0.24, 0.86, 0.44], elbow: s => V(s * 0.6, -0.5, -0.4), tip: [0.34, -0.45], head: -0.1, headOff: [0, 0.085, 0.095], hairSwing: 0.95 },
};
function assemble(look, poseName = 'Standing') {
  PATS.on = true;
  const P = POSES[poseName], B = bodyOf(look);
  const root = new THREE.Group();
  const lean = P.lean, pelvis = V(...P.pelvis);
  const pc = cw(look, 'bottom'), skiPants = look.bottom.id === 'ski', onesie = look.bottom.id === 'onesie', jacket = look.top.id === 'jacket', tc = cw(look, 'top');
  PATS.top = patSpec(look, 'top', pelvis.y + (jacket ? -0.075 : -0.13));
  PATS.bottom = patSpec(look, 'bottom', 0.12);
  PATS.gloves = patSpec(look, 'gloves', 0);
  PATS.boots = patSpec(look, 'boots', 0.04);
  const TF = k => (PATS.top ? PC(PATS.top) : col(tc[k]));
  const chest = new THREE.Group(); chest.position.copy(pelvis); chest.rotation.x = lean; root.add(chest);
  PATS.slot = 'top'; chest.add(bTorso(look));
  PATS.slot = 'bottom';
  const pp = pantsPaint(look, 3);
  // pelvis: one wide block as broad as the jacket, legs come out below the crotch line; belt at the jacket hem
  const hips = new THREE.Group(); hips.position.copy(pelvis); hips.rotation.x = lean * 0.55; root.add(hips);
  const hipW = rs => rs.map(r => ({ ...r, rx: r.rx * B.hip }));
  hips.add(mesh(bl(hipW([
    { y: -0.215, rx: 0.17, rz: 0.118, z: -0.006 },
    { y: -0.15, rx: 0.186, rz: 0.13, z: -0.008 },
    { y: -0.06, rx: 0.188, rz: 0.132, z: -0.008 },
    { y: 0.06, rx: 0.18, rz: 0.12, z: -0.006 }])), onesie ? pc.hip : pp));
  if (onesie) {
    // costume pants: no belt (the onesie runs on), cream hips and a short round tail at the back
    const tail = mesh(ico(0.044, 0.042, 0.036, 0), pc.tail); tail.position.set(0, -0.12, -0.15); hips.add(tail);
  } else {
    const beltC = skiPants && pc.band ? (look.bottom.cw === 0 ? '#e3a72f' : pc.band) : '#2a2d33';
    hips.add(mesh(bl(hipW([{ y: -0.112, rx: 0.194, rz: 0.137, z: -0.008 }, { y: -0.072, rx: 0.194, rz: 0.137, z: -0.008 }]), { capTop: false, capBot: false }), beltC, 'hard'));
    hips.add(mesh(box(0.06, 0.05, 0.014, 0, -0.092, 0.132), shade(beltC, 0.8), 'hard'));
  }
  root.updateMatrixWorld(true);
  const toW = v => v.clone().applyMatrix4(chest.matrixWorld);
  for (const side of [-1, 1]) {
    const hip = V(side * 0.09 * B.hipX, pelvis.y - 0.1, pelvis.z), ankle = V(side * P.ax, 0.155, P.az);
    const knee = ik(hip, ankle, 0.37, 0.45, V(side * 0.15, 0, 1));
    const thighL = hip.distanceTo(knee), shinL = knee.distanceTo(ankle);
    PATS.slot = 'bottom';
    const thigh = new THREE.Group();
    thigh.add(mesh(limb(thighL, scaleRings(skiPants ? [{ t: -0.04, rx: 0.084, rz: 0.09 }, { t: 0.35, rx: 0.09, rz: 0.094 }, { t: 1.1, rx: 0.084, rz: 0.088 }] : [{ t: -0.04, rx: 0.09, rz: 0.096 }, { t: 0.35, rx: 0.098, rz: 0.102 }, { t: 1.1, rx: 0.092, rz: 0.096 }], B.leg), 8, { phase: BP, n: 6, capTop: false, capBot: true }), pantsPaint(look, side * 5)));
    if (!skiPants && !onesie) { thigh.add(mesh(box(0.032, 0.11, 0.09, side * 0.094 * B.leg, -0.55 * thighL, 0), pc.pocket)); thigh.add(mesh(box(0.038, 0.024, 0.096, side * 0.097 * B.leg, -0.55 * thighL + 0.055, 0), shade(pc.pocket, 0.88))); }
    place(thigh, hip, knee); root.add(thigh);
    const ch = vFront(0.032);
    const shin = new THREE.Group();
    const shinRings = skiPants
      ? [{ t: -0.1, rx: 0.084, rz: 0.088 }, { t: 0.3, rx: 0.085, rz: 0.09, dy: ch }, { t: 0.4, rx: 0.086, rz: 0.091, dy: ch }, { t: 0.84, rx: 0.088, rz: 0.093 }]
      : [{ t: -0.1, rx: 0.09, rz: 0.094 }, { t: 0.75, rx: 0.11, rz: 0.115 }, { t: 1.12, rx: 0.122, rz: 0.127 }];
    const shinPaint = skiPants && pc.lower ? zones([col(pc.lower), col(pc.band), col(pc.base)], col(pc.base)) : pantsPaint(look, side * 7 + 2);
    shin.add(mesh(limb(shinL, scaleRings(shinRings, B.leg), 8, { phase: BP, n: 6, capTop: true, capBot: false }), shinPaint));
    place(shin, knee, ankle); root.add(shin);
    PATS.slot = 'boots'; root.add(bBoot(look, ankle, Math.atan2(knee.z - ankle.z, knee.y - ankle.y)));
    PATS.slot = 'skis'; root.add(ski(look, side * P.ax, 0.06));
    PATS.slot = 'top';
    const shoulder = toW(V(side * 0.168 * B.shoulder, 0.41, -0.005)), hand = V(side * P.hand[0], P.hand[1], P.hand[2]);
    const elbow = ik(shoulder, hand, 0.29, 0.27, P.elbow(side));
    // elbow: both sleeve parts run into the joint and a rounded puff (same block style, no wider than the
    // sleeve) sits on it along the bend, so from any side the bend reads as one padded sleeve with no step or gap.
    const du = elbow.clone().sub(shoulder).normalize(), df = hand.clone().sub(elbow).normalize();
    const uL = shoulder.distanceTo(elbow), fL = elbow.distanceTo(hand);
    const upper = new THREE.Group();
    upper.add(mesh(limb(uL, scaleRings([{ t: -0.24, rx: 0.07, rz: 0.08 }, { t: 0.25, rx: 0.077, rz: 0.074 }, { t: 1.0, rx: 0.063, rz: 0.06 }], B.arm), 8, { phase: BP, n: 6, capBot: true }), TF('sleeve')));
    place(upper, shoulder, elbow, toW(V(0, 0, 1)).sub(toW(V(0, 0, 0)))); root.add(upper);
    const chord = du.clone().add(df).normalize(), puff = new THREE.Group();
    puff.add(mesh(bl(scaleRings([{ y: -0.05, rx: 0.05, rz: 0.047 }, { y: -0.022, rx: 0.061, rz: 0.058 }, { y: 0.022, rx: 0.061, rz: 0.058 }, { y: 0.05, rx: 0.05, rz: 0.047 }], B.arm)), TF('sleeve')));
    place(puff, elbow, elbow.clone().sub(chord), du.clone().sub(df).add(V(0, 0, 1e-3))); root.add(puff);
    const fore = new THREE.Group();
    const cuffC = jacket ? col(tc.trim) : shade(tc.sleeve, 0.82);
    fore.add(mesh(limb(fL, scaleRings([{ t: 0, rx: 0.063, rz: 0.06 }, { t: 0.8, rx: 0.061, rz: 0.058 }, { t: 1.0, rx: 0.061, rz: 0.058 }], B.arm), 8, { phase: BP, n: 6, capTop: true }), zones([cuffC, TF('sleeve')], cuffC)));
    place(fore, elbow, hand); root.add(fore);
    const dir = hand.clone().sub(elbow).normalize();
    PATS.slot = 'gloves'; const gl = bGlove(look, side); place(gl, hand.clone().sub(dir.clone().multiplyScalar(0.02)), hand.clone().add(dir), V(side * 0.2, 0.3, 1)); if (B.hand !== 1) gl.scale.setScalar(B.hand); root.add(gl);
    PATS.slot = 'poles'; root.add(pole(look, hand.clone().add(dir.clone().multiplyScalar(0.06)), V(side * P.tip[0], 0, P.tip[1] ?? hand.z - 0.5), 4));
  }
  const neck = toW(V(0, 0.545, 0.012));
  const hpos = neck.clone().add(V(...P.headOff));
  PATS.head = patSpec(look, 'head', hpos.y - 0.07);
  // the hair swings back with the pose, and further over a hoodie's hood
  const head = bHead(look); head.position.copy(hpos); head.rotation.x = P.head; if (head.userData.hairPivot) head.userData.hairPivot.rotation.x = P.hairSwing + (look.top.id === 'hoodie' ? 0.35 : 0); root.add(head); root.userData.head = head.position.clone();
  // neck: runs from inside the collar to inside the head, so it follows the lean and never sticks out in front of the collar
  const nTop = hpos.clone().add(V(0, -0.1, 0).applyAxisAngle(V(1, 0, 0), P.head)), nBot = toW(V(0, 0.47, -0.004));
  PATS.slot = head.userData.neckSlot; const neckG = new THREE.Group();
  neckG.add(mesh(limb(nTop.distanceTo(nBot), [{ t: -0.15, rx: 0.064, rz: 0.066 }, { t: 1.0, rx: 0.062, rz: 0.064 }], 8, { phase: BP, n: 6, capTop: false, capBot: false }), head.userData.neckCol));
  place(neckG, nTop, nBot); root.add(neckG);
  bakePat(root);
  PATS.slot = '';
  return root;
}

/* ---------------- public API ---------------- */
export const KIT = 'swish-run.rider-kit/v1';
// Kit release. Every kit drop sent to the game bumps it; riderkit/MANIFEST.json carries the same value.
export const KIT_VERSION = '1.0.0';
export { RIDERS, SUITS, STARTER };
// A new player's look: the starter outfit for that body, with any character slots given (skin, hair, face) on top.
export function newRider(body = 'man', character = {}) {
  const look = structuredClone(STARTER[body] || STARTER.man);
  for (const s of ['skin', 'hair', 'face']) if (character[s] && GEAR[s].options.some(o => o.id === character[s].id)) look[s] = { id: character[s].id, cw: character[s].cw | 0 };
  return fitBody(look);
}
// After a body change: any character option the body can't have (short hair on a woman, a beard on a woman)
// becomes the body's first allowed option; the colour stays.
export function fitBody(look) {
  for (const s of ['hair', 'face']) if (!allowed(look, s, look[s].id)) look[s] = { id: firstAllowed(look, s), cw: s === 'hair' ? look.hair.cw : 0 };
  return look;
}
// The suit the look wears (its top and pants match one of SUITS), or null.
export function suitOf(look) {
  const f = (slot, [id, n]) => look[slot].id === id && cw(look, slot).name === n;
  const s = SUITS.find(x => f('top', x.top) && f('bottom', x.bottom)); return s ? s.name : null;
}
// Put a suit on: sets the top and the pants together. Returns the same look.
export function wearSuit(look, name) {
  const s = SUITS.find(x => x.name === name); if (!s) return look;
  look.top = pick('top', ...s.top); look.bottom = pick('bottom', ...s.bottom); return look;
}
export const POSE_NAMES = Object.keys(POSES);
export const SLOTS = Object.keys(GEAR);
// Build one rider. look = { slot: { id, cw } } for every slot in GEAR. Returns the root group (rider space,
// feet on y = 0, facing +Z) and the head centre (for portrait cameras). Every mesh has userData.slot.
export function buildRider(look, pose = 'Standing') {
  const root = assemble(look, POSES[pose] ? pose : 'Standing');
  return { root, head: root.userData.head.clone(), look, pose };
}
// Triangles and meshes in total and per slot (slots: the GEAR slots plus 'poles').
export function riderStats(root) {
  const bySlot = {}; let triangles = 0, meshes = 0;
  root.traverse(m => { if (!m.isMesh) return; const t = m.geometry.attributes.position.count / 3; meshes++; triangles += t; const s = m.userData.slot || 'other'; bySlot[s] = (bySlot[s] || 0) + t; });
  return { triangles, meshes, bySlot };
}
// Geometry fingerprint: rider-space positions and colours of every mesh in build order, rounded to 1e-5,
// plus each mesh's slot and print spec. Same code -> same hash; any change in shape or colour changes it.
export function riderHash(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), v = new THREE.Vector3();
  let h = 0x811c9dc5, triangles = 0, meshes = 0;
  const mixI = n => { h ^= n & 0xffff; h = Math.imul(h, 16777619); h ^= (n >>> 16) & 0xffff; h = Math.imul(h, 16777619); };
  const mixS = s => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } };
  const r5 = (k, x) => (typeof x === 'number' ? Math.round(x * 1e5) / 1e5 : x);
  root.traverse(m => {
    if (!m.isMesh) return;
    meshes++;
    M.multiplyMatrices(inv, m.matrixWorld);
    const p = m.geometry.attributes.position, c = m.geometry.attributes.color;
    triangles += p.count / 3;
    mixS(m.userData.slot || ''); mixS(JSON.stringify(m.geometry.userData.patSpec || null, r5));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(M);
      mixI(Math.round(v.x * 1e5)); mixI(Math.round(v.y * 1e5)); mixI(Math.round(v.z * 1e5));
      if (c) { mixI(Math.round(c.getX(i) * 1e5)); mixI(Math.round(c.getY(i) * 1e5)); mixI(Math.round(c.getZ(i) * 1e5)); }
    }
  });
  return { format: 'swish-run.rider-hash/v1', hash: (h >>> 0).toString(16).padStart(8, '0'), triangles, meshes };
}
// Loadout JSON (swish-run.loadout/v1) <-> look. body is 'man' or 'woman' (an old 'average' reads as 'man');
// items holds every other slot, the character slots (skin, hair, face) included.
export function toLoadout(look) {
  return { format: 'swish-run.loadout/v1', body: look.body.id, items: Object.fromEntries(SLOTS.filter(s => s !== 'body').map(s => [s, { id: look[s].id, colorway: look[s].cw }])) };
}
export function fromLoadout(loadout, fallback = RIDERS[0].look) {
  const look = structuredClone(fallback);
  if (loadout && GEAR.body.options.some(o => o.id === loadout.body)) look.body = { id: loadout.body, cw: 0 };
  else if (loadout && loadout.body === 'average') look.body = { id: 'man', cw: 0 };
  for (const s of SLOTS) {
    if (s === 'body') continue;
    const it = loadout && loadout.items && loadout.items[s];
    if (!it || !GEAR[s].options.some(o => o.id === it.id)) continue;
    look[s] = { id: it.id, cw: Math.max(0, Math.min(it.colorway | 0, cwList(s, it.id).length - 1)) };
  }
  return fitBody(look);
}
// Every option and colourway, for gear rows and items(): [{ slot, group, id, label, bodies?, colorways: [{ name, rarity, swatch }] }]
// group 'character' = picked at the start (body, skin, hair, facial hair); 'gear' = worn and won. bodies limits an option.
export { allowed };
export function catalogItems() {
  const out = [];
  for (const [slot, d] of Object.entries(GEAR)) for (const o of d.options) out.push({ slot, group: d.group || 'gear', id: o.id, label: o.label, ...(o.bodies ? { bodies: o.bodies } : {}), colorways: cwList(slot, o.id).map(c => ({ name: c.name, rarity: c.rarity || 'standard', swatch: swatchCss(slot, c) })) });
  return out;
}

function patSwatch(p) {
  const a = p.c0, b = p.c1, d = p.c2 || p.c1;
  switch (p.type) {
    case 'zebra': case 'tiger': return `repeating-linear-gradient(160deg, ${a} 0 4px, ${b} 4px 7px)`;
    case 'flames': return `radial-gradient(circle at 50% 125%, ${d} 0 32%, ${b} 32% 58%, ${a} 58%)`;
    case 'leopard': case 'dots': return `radial-gradient(circle, ${b} 0 2px, transparent 2.5px) 0 0/8px 8px, radial-gradient(circle, ${d} 0 2px, transparent 2.5px) 4px 4px/8px 8px, ${a}`;
    case 'checker': return `conic-gradient(${a} 0 25%, ${b} 0 50%, ${a} 0 75%, ${b} 0) 0 0/10px 10px`;
    case 'chevron': return `repeating-linear-gradient(45deg, ${a} 0 4px, ${b} 4px 7px, ${a} 7px 11px, ${d} 11px 14px)`;
    case 'retro': return `linear-gradient(160deg, ${a} 0 40%, ${b} 40% 52%, ${d} 52% 62%, ${p.c3} 62% 70%, ${a} 70%)`;
    case 'fade': return `linear-gradient(0deg, ${a}, ${b}${p.c2 ? ', ' + p.c2 : ''})`;
    case 'galaxy': return `radial-gradient(circle at 30% 30%, #fff 0 1px, transparent 1.5px), radial-gradient(circle at 68% 62%, #fff 0 1px, transparent 1.5px), radial-gradient(circle at 40% 70%, ${d}, transparent 60%), radial-gradient(circle at 60% 30%, ${b}, ${a} 70%)`;
    case 'wood': return `repeating-linear-gradient(90deg, ${a} 0 3px, ${b} 3px 4px)`;
    default: return `conic-gradient(${a} 0 30%, ${b} 30% 55%, ${d} 55% 80%, ${p.c3 || a} 80%)`;
  }
}
// CSS background for a colourway swatch (gear rows, shop). c = the colourway object from GEAR.
export function swatchCss(slot, c) {
  if (c.pat) return patSwatch(c.pat);
  if (slot === 'goggles') return `radial-gradient(circle, transparent 52%, ${c.frame} 54%), linear-gradient(0deg, ${c.bot}, ${c.mid ? c.mid + ', ' : ''}${c.top})`;
  const vals = Object.entries(c).filter(([k, v]) => typeof v === 'string' && v.startsWith('#')).map(([, v]) => v);
  const a = vals[0], b = vals[1] || vals[0], d = vals[2] || b;
  return `conic-gradient(${a} 0 50%, ${b} 50% 80%, ${d} 80% 100%)`;
}
```

### `riderkit/MANIFEST.json`

```json
{
  "kit": "swish-run.rider-kit/v1",
  "version": "1.0.0",
  "files": {
    "math.js": {
      "bytes": 6741,
      "sha256": "853e6146b4d1cc675b41dfdf5bee8b12209a7674bb05d82c540e4f27ccefef3c"
    },
    "paint.js": {
      "bytes": 8537,
      "sha256": "d49c7a8bb41a4f004483093709cbaf23b771839336eb8cc3eb645129f4f1382c"
    },
    "parts.js": {
      "bytes": 24443,
      "sha256": "ec94c4238528497b4d9b25b054bcc7b51699a110dfc345972429c219d9710cd1"
    },
    "rider.d.ts": {
      "bytes": 2187,
      "sha256": "f83fce7a4fcfe1ce422acc308cb534877ba1b03d64604d9c6e716406f5431d94"
    },
    "catalog.js": {
      "bytes": 21607,
      "sha256": "30e569b81304ba57710f81fee6fd54072a56fc09f9cbb9e3e2f314fa53ed2ac8"
    },
    "rider.js": {
      "bytes": 16222,
      "sha256": "d3cd6b982ce12f0f00a25e006aff0962138c7d3c5980995fdc7e94f659f0bd1d"
    }
  }
}
```
