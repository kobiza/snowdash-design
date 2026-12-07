# Swish Run — Visual Pass 3.2: The Rider Kit in the Locker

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
| `riderkit/catalog.js` | 15,801 | `477ebdb49b345491c52688d64b27a2f4807042d6f42554f69bfb1c44505295cb` |
| `riderkit/math.js` | 6,742 | `c20f249f1c4e47c161795a8afb9d75555b3bec7d93f677ce6e9a674af5f0dd5e` |
| `riderkit/paint.js` | 8,538 | `b2c1e89264b19520a3ff256fae77df854833f89608911e208820828a41c44b17` |
| `riderkit/parts.js` | 16,914 | `a8d72f39098c1445ea7a92c9387fc4dbf0257c22e6fd4a5254f034bef44e5f49` |
| `riderkit/rider.js` | 12,094 | `2cb71f835f3af00de5ad649ac2af8e14e3e90cc4966b8a11258c310795a70103` |
| `riderkit/rider.d.ts` | 1,545 | `03cb1fa441bc63d59138c8bd23c282097337dd669018d642453b9edc4b9d856e` |

- The kit imports only `three`; it was built and checked on `three` 0.184.0.
- Import it from your TypeScript through `riderkit/rider.js`. `rider.d.ts` declares its public API (the other files are internal; don't import them).
- The materials are the kit's own `MeshStandardMaterial`s, with flat shading and vertex colours. Keep them; don't swap in Lambert.
- The print shader is an `onBeforeCompile` patch with `customProgramCacheKey`. It adds the vertex attributes `pmask` and `bpos`.

## 2. Replace the 3.0 rider builders
- **Remove** from the Locker: `gear.ts`, `bodies.ts`, `geo.ts`, the 3 presets in `riders.ts`, and the builder in `rig.ts`.
- **Keep**: `stage.ts` (snow, lights, cameras), `screen.ts`, `core.ts`, `shots.ts`, `ui/lockerlink.ts`, `locker.css` and the `swish.locker` API.
- **Adapter** (your file): make `RiderBuild` from the kit:
  - `buildRider(look, pose)` returns `{ root, head }`. `root` stands on y = 0 and faces +Z.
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
- New: `hash({ rider, pose })` returns `riderHash(buildRider(RIDERS[rider].look, pose).root)`, built off screen and disposed.
- New: `hashes()` returns, for every preset rider in both poses, `{ rider, "Standing": "<hash> <triangles>t <meshes>m", "Ski stance": "…" }`.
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
| Kai | 2,372 | 55 |
| Nova | 2,360 | 54 |
| Blaze | 2,436 | 57 |
| Zee | 2,360 | 58 |
| Roar | 2,436 | 57 |
| Pix | 2,344 | 56 |
| Rad | 2,384 | 56 |
| Luna | 2,340 | 53 |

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
export const SKIN = [{ name: 'Light', a: '#efc9a4', b: '#d9ad86' }, { name: 'Tan', a: '#d29d72', b: '#b98559' }, { name: 'Brown', a: '#a06a45', b: '#86563a' }, { name: 'Deep', a: '#6b4430', b: '#553424' }];

export const GEAR = {
  head: {
    label: 'Head',
    options: [{ id: 'helmet', label: 'Helmet' }, { id: 'beanie', label: 'Beanie' }],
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
  skin: {
    label: 'Skin',
    options: [{ id: 'skin', label: 'Skin tone' }],
    colorways: [
      { name: 'Pale', a: '#f6dcc4', b: '#e6c6a8' }, ...SKIN.slice(0, 2), { name: 'Olive', a: '#c49a6c', b: '#a9825a' }, ...SKIN.slice(2),
    ],
  },
  face: {
    label: 'Face',
    options: [{ id: 'clean', label: 'Clean shaven', colorways: [{ name: 'Clean shaven', tone: '#d9c2a8' }] }, { id: 'beard', label: 'Beard' }, { id: 'moustache', label: 'Moustache' }],
    colorways: [
      { name: 'Brown', beard: '#6b4a2e' }, { name: 'Black', beard: '#1f1a17' }, { name: 'Ginger', beard: '#b8582a' },
      { name: 'Blonde', beard: '#c9a25a' }, { name: 'Grey', beard: '#9a9aa0' },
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
    ] }, { id: 'hoodie', label: 'Oversized hoodie' }],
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
    ] }, { id: 'cargo', label: 'Baggy cargo' }],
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
    options: [{ id: 'glove', label: 'Glove' }, { id: 'mitt', label: 'Mitten' }],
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
};
export const cwList = (slot, id) => { const d = GEAR[slot]; const o = d.options.find(x => x.id === id) || d.options[0]; return o.colorways || d.colorways; };
export const cw = (look, slot) => { const l = cwList(slot, look[slot].id); return l[Math.min(look[slot].cw, l.length - 1)]; };
export const pick = (slot, id, name) => { const i = cwList(slot, id).findIndex(c => c.name === name); if (i < 0) console.warn('missing colourway', slot, id, name); return { id, cw: Math.max(0, i) }; };
export const kit = o => Object.fromEntries(Object.entries(o).map(([s, [id, n]]) => [s, pick(s, id, n)]));
export const RIDERS = [
  { name: 'Kai', look: kit({ head: ['helmet', 'Teal'], goggles: ['pano', 'Sunset mirror'], skin: ['skin', 'Light'], face: ['clean', 'Clean shaven'], neck: ['none', 'None'], top: ['jacket', 'Teal / ember'], bottom: ['ski', 'Ember'], gloves: ['glove', 'Black / ember'], boots: ['boot', 'Teal'], skis: ['allmtn', 'Night ember'] }) },
  { name: 'Nova', look: kit({ head: ['helmet', 'Galaxy'], goggles: ['flat', 'Purple haze'], skin: ['skin', 'Tan'], face: ['clean', 'Clean shaven'], neck: ['gaiter', 'Black'], top: ['jacket', 'Galaxy'], bottom: ['ski', 'Galaxy'], gloves: ['glove', 'Violet'], boots: ['boot', 'Graphite'], skis: ['helmet', 'Galaxy'] }) },
  { name: 'Blaze', look: kit({ head: ['helmet', 'Flames'], goggles: ['pano', 'Gold mirror'], skin: ['skin', 'Tan'], face: ['beard', 'Black'], neck: ['none', 'None'], top: ['jacket', 'Inferno'], bottom: ['ski', 'Inferno'], gloves: ['glove', 'Black / ember'], boots: ['boot', 'Graphite'], skis: ['twin', 'Inferno'] }) },
  { name: 'Zee', look: kit({ head: ['beanie', 'Cream knit'], goggles: ['classic', 'Ice mirror'], skin: ['skin', 'Deep'], face: ['clean', 'Clean shaven'], neck: ['none', 'None'], top: ['hoodie', 'Zebra'], bottom: ['cargo', 'Charcoal'], gloves: ['mitt', 'Cream'], boots: ['boot', 'White'], skis: ['park', 'Zebra'] }) },
  { name: 'Roar', look: kit({ head: ['helmet', 'Gold'], goggles: ['pano', 'Smoke'], skin: ['skin', 'Light'], face: ['beard', 'Ginger'], neck: ['none', 'None'], top: ['jacket', 'Tiger'], bottom: ['ski', 'Charcoal'], gloves: ['glove', 'Tan leather'], boots: ['boot', 'Graphite'], skis: ['powder', 'Gold rush'] }) },
  { name: 'Pix', look: kit({ head: ['beanie', 'Teal'], goggles: ['flat', 'Emerald'], skin: ['skin', 'Pale'], face: ['clean', 'Clean shaven'], neck: ['gaiter', 'Teal print'], top: ['jacket', 'Pixel camo'], bottom: ['cargo', 'Pixel camo'], gloves: ['mitt', 'Neon lime'], boots: ['boot', 'Lime'], skis: ['allmtn', 'Pixel'] }) },
  { name: 'Rad', look: kit({ head: ['helmet', 'Ember'], goggles: ['classic', 'Rainbow'], skin: ['skin', 'Brown'], face: ['moustache', 'Black'], neck: ['none', 'None'], top: ['jacket', 'Retro 80s'], bottom: ['ski', 'Charcoal'], gloves: ['glove', 'Violet'], boots: ['boot', 'Violet'], skis: ['retro', 'Wood retro'] }) },
  { name: 'Luna', look: kit({ head: ['beanie', 'Charcoal knit'], goggles: ['pano', 'Rose gold'], skin: ['skin', 'Brown'], face: ['clean', 'Clean shaven'], neck: ['none', 'None'], top: ['jacket', 'Leopard'], bottom: ['ski', 'Charcoal'], gloves: ['glove', 'Cream'], boots: ['boot', 'White'], skis: ['twin', 'Candy dots'] }) },
];
```

### `riderkit/math.js`

```js
/* Swish Run rider kit (math): vectors, noise, colour helpers, faceted geometry builders
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const TAU = Math.PI * 2;

// ---------- deterministic noise ----------
export function rng(seed) { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
export function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
export function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const s = t => t * t * (3 - 2 * t); const u = s(x - xi), v = s(y - yi), w = s(z - zi);
  let r = 0;
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++)
    r += (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w) * hash3(xi + dx, yi + dy, zi + dz);
  return r;
}

// ---------- colour + painting ----------
export const tmpC = new THREE.Color();
export const col = hex => new THREE.Color(hex);
export const shade = (hex, f) => col(hex).multiplyScalar(f);
export const mix = (a, b, t) => col(a).lerp(col(b), t);

// ---------- geometry helpers ----------
// Loft: rings stacked along Y (ascending). ring = {y, rx, rz, x, z, n (superellipse), j (jitter)}
export function loft(rings, seg, o = {}) {
  const { jitter = 0, seed = 7, phase = 0, capTop = true, capBot = true } = o;
  const R = rng(seed), pos = [], idx = [];
  const se = (v, n) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
  for (const r of rings) {
    for (let j = 0; j < seg; j++) {
      const ang = phase + j / seg * TAU, n = r.n || o.n || 2;
      const jt = 1 + (R() * 2 - 1) * (r.j ?? jitter);
      pos.push((r.x || 0) + se(Math.sin(ang), n) * r.rx * jt, r.y + (r.dy ? r.dy(ang) : 0), (r.z || 0) + se(Math.cos(ang), n) * r.rz * jt);
    }
  }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * seg + j, b = i * seg + (j + 1) % seg, c = (i + 1) * seg + j, d = (i + 1) * seg + (j + 1) % seg;
    idx.push(a, b, c, b, d, c);
  }
  if (capBot) { const r0 = rings[0], B = pos.length / 3; pos.push(r0.x || 0, r0.y - (r0.dome || 0), r0.z || 0); for (let j = 0; j < seg; j++) idx.push(B, (j + 1) % seg, j); }
  if (capTop) { const L = rings.length - 1, rl = rings[L], T = pos.length / 3; pos.push(rl.x || 0, rl.y + (rl.dome || 0), rl.z || 0); for (let j = 0; j < seg; j++) idx.push(T, L * seg + j, L * seg + (j + 1) % seg); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
// A limb segment drawn from y=0 (start joint) down to y=-L (end joint). rings by t (0..1 along the bone).
export function limb(L, rs, seg, o) { return loft(rs.map(r => ({ ...r, y: -r.t * L })).sort((p, q) => p.y - q.y), seg, o); }

// Triangle soup builder that orients each face along a hint.
export class GB {
  constructor() { this.p = []; }
  tri(a, b, c, hint) {
    if (hint) { const n = V().subVectors(b, a).cross(V().subVectors(c, a)); if (n.dot(hint) < 0) [b, c] = [c, b]; }
    this.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  }
  quad(a, b, c, d, hint) { this.tri(a, b, c, hint); this.tri(a, c, d, hint); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); return g; }
}
// Curved band around the Y axis (goggle frames, lenses, straps, collars). u runs -1..1 across the arc.
export function arcBand(rIn, rOut, a0, a1, seg, top, bot, zs = 1) {
  const g = new GB();
  const P = (r, a, y) => V(r * Math.sin(a), y, r * Math.cos(a) * zs);
  const U = a => (a - a0) / (a1 - a0) * 2 - 1;
  const T = typeof top === 'function' ? top : () => top, B = typeof bot === 'function' ? bot : () => bot;
  for (let k = 0; k < seg; k++) {
    const a = a0 + (a1 - a0) * k / seg, b = a0 + (a1 - a0) * (k + 1) / seg, m = (a + b) / 2;
    const ta = T(U(a)), tb = T(U(b)), ba = B(U(a)), bb = B(U(b));
    const rad = V(Math.sin(m), 0, Math.cos(m));
    g.quad(P(rOut, a, ba), P(rOut, b, bb), P(rOut, b, tb), P(rOut, a, ta), rad);
    g.quad(P(rIn, a, ba), P(rIn, b, bb), P(rIn, b, tb), P(rIn, a, ta), rad.clone().negate());
    g.quad(P(rIn, a, ta), P(rIn, b, tb), P(rOut, b, tb), P(rOut, a, ta), V(0, 1, 0));
    g.quad(P(rIn, a, ba), P(rIn, b, bb), P(rOut, b, bb), P(rOut, a, ba), V(0, -1, 0));
  }
  const closed = Math.abs(a1 - a0 - TAU) < 1e-6;
  if (!closed) {
    const end = (a, s) => g.quad(P(rIn, a, B(U(a))), P(rOut, a, B(U(a))), P(rOut, a, T(U(a))), P(rIn, a, T(U(a))), V(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(s));
    end(a0, -1); end(a1, 1);
  }
  return g.geo();
}
export function box(w, h, d, x = 0, y = 0, z = 0, edit) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (edit) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i); edit(v); p.setXYZ(i, v.x, v.y, v.z); } }
  g.translate(x, y, z); return g;
}
export function ico(rx, ry, rz, detail = 1, jitter = 0, seed = 3) {
  const g = new THREE.IcosahedronGeometry(1, detail); const p = g.attributes.position; const R = rng(seed);
  const cache = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    if (!cache.has(key)) cache.set(key, 1 + (R() * 2 - 1) * jitter);
    const k = cache.get(key); p.setXYZ(i, p.getX(i) * rx * k, p.getY(i) * ry * k, p.getZ(i) * rz * k);
  }
  return g;
}
export function cyl(r0, r1, L, seg = 6) { const g = new THREE.CylinderGeometry(r1, r0, L, seg, 1); g.translate(0, -L / 2, 0); return g; }

// Orient an object so its local +Y points from end to start and it sits at start.
export function place(o, s, e, fwd = V(0, 0, 1)) {
  const Y = s.clone().sub(e).normalize();
  const Z = fwd.clone().sub(Y.clone().multiplyScalar(fwd.dot(Y))).normalize();
  const X = V().crossVectors(Y, Z);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  o.position.copy(s); return o;
}
// Two-bone IK: returns the middle joint.
export function ik(R, T, L1, L2, pole) {
  const d = T.clone().sub(R); const len = Math.min(d.length(), L1 + L2 - 1e-4); const u = d.normalize();
  const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + len * len - L2 * L2) / (2 * L1 * len), -1, 1));
  const p = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))).normalize();
  return R.clone().add(u.clone().multiplyScalar(Math.cos(a) * L1)).add(p.multiplyScalar(Math.sin(a) * L1));
}
```

### `riderkit/paint.js`

```js
/* Swish Run rider kit (paint): per-face colour, the print shader, mesh()
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';
import { V, col, tmpC } from './math.js';
import { cw } from './catalog.js';

export const PC = spec => { const c = new THREE.Color(1, 1, 1); c.pat = spec; return c; };
export const PATS = { on: false, slot: '' };

export function finalize(g, paint) {
  if (g.index) g = g.toNonIndexed();
  const p = g.attributes.position, n = p.count;
  const out = new Float32Array(n * 3), mask = new Float32Array(n);
  const a = V(), b = V(), c = V(), ctr = V(), e1 = V(), e2 = V(), nor = V();
  let spec = null;
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    ctr.copy(a).add(b).add(c).multiplyScalar(1 / 3);
    e1.subVectors(b, a); e2.subVectors(c, a); nor.crossVectors(e1, e2).normalize();
    let k = typeof paint === 'function' ? paint(ctr, nor, i / 3) : paint;
    if (!(k instanceof THREE.Color)) k = tmpC.set(k);
    const m = k.pat ? 1 : 0; if (m) spec = k.pat;
    for (let v = 0; v < 3; v++) { out[(i + v) * 3] = k.r; out[(i + v) * 3 + 1] = k.g; out[(i + v) * 3 + 2] = k.b; mask[i + v] = m; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  g.setAttribute('pmask', new THREE.BufferAttribute(mask, 1));
  g.setAttribute('bpos', new THREE.BufferAttribute(new Float32Array(p.array), 3));
  g.userData.patSpec = spec;
  g.computeVertexNormals();
  return g;
}

export const MAT = {
  cloth: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92 }),
  hard: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.5 }),
  lens: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.2, metalness: 0.1, side: THREE.DoubleSide }),
  snow: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }),
};

/* Pattern shader: procedural prints (flames, zebra, leopard...) drawn in rider space,
   so a print runs on across pieces. Faces painted with PC(spec) get it; others keep their flat colour. */
export const PAT_ID = { flames: 1, zebra: 2, leopard: 3, tiger: 4, camo: 5, pixel: 6, checker: 7, chevron: 8, dots: 9, galaxy: 10, fade: 11, mirror: 12, wood: 13, retro: 14 };
const PAT_GLSL = `
uniform int uPat; uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
uniform float uBase; uniform float uScale; uniform int uAxis; uniform float uK;
varying float vMask; varying vec3 vB;
float ph(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float pn(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(ph(i), ph(i + vec3(1.0, 0.0, 0.0)), f.x), mix(ph(i + vec3(0.0, 1.0, 0.0)), ph(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(ph(i + vec3(0.0, 0.0, 1.0)), ph(i + vec3(1.0, 0.0, 1.0)), f.x), mix(ph(i + vec3(0.0, 1.0, 1.0)), ph(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
float pf(vec3 p) { return 0.5 * pn(p) + 0.25 * pn(p * 2.03 + 7.1) + 0.125 * pn(p * 4.01 + 3.7); }
float aa(float d) { float w = max(fwidth(d), 1e-5); return smoothstep(-w, w, d); }
float bnd(float d, float w) { return 1.0 - aa(abs(d) - w); }
float wor(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); float d1 = 8.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 g = vec3(float(x), float(y), float(z));
    vec3 o = vec3(ph(i + g), ph(i + g + 11.3), ph(i + g + 27.1));
    d1 = min(d1, length(g + o - f));
  }
  return d1;
}
vec3 patCol(vec3 p0) {
  vec3 p = p0;
  if (uAxis == 1) p = vec3(p0.x, p0.z, p0.y);
  if (uAxis == 2) p = vec3(p0.x, -p0.z, p0.y);
  vec3 q = p * uScale; float hs = (p.y - uBase) * uScale;
  vec3 c = uC0;
  if (uPat == 1) {
    float n = pn(vec3(q.x * 9.0, q.y * 1.6, q.z * 9.0));
    float r = 1.0 - abs(n * 2.0 - 1.0);
    float m = pf(vec3(q.x * 4.0, q.y * 1.2 + 3.0, q.z * 4.0));
    float o = 0.08 + 0.42 * r * r + 0.28 * m - hs;
    c = mix(uC0, uC1, aa(o));
    c = mix(c, uC2, aa(o - 0.17 - 0.1 * m));
  } else if (uPat == 2) {
    float v = sin(q.y * 44.0 + 7.0 * pf(q * 2.5)) - (pf(q * 5.0 + 3.0) - 0.45) * 1.4;
    c = mix(uC0, uC1, aa(v - 0.15));
  } else if (uPat == 3) {
    vec3 r = q * 16.0 + 0.7 * vec3(pn(q * 5.0), pn(q * 5.0 + 4.0), pn(q * 5.0 + 8.0));
    float d = wor(r);
    c = mix(uC0, uC2, 1.0 - aa(d - 0.22));
    c = mix(c, uC1, bnd(d - 0.32, 0.07) * aa(pn(r * 3.0) - 0.3));
  } else if (uPat == 4) {
    float v = sin(q.y * 34.0 + 5.0 * pf(q * 2.0)) - 0.42 - 0.9 * (pn(q * 7.0) - 0.5);
    c = mix(uC0, uC1, aa(v));
  } else if (uPat == 5) {
    float n = pf(q * 6.0);
    c = uC1; c = mix(c, uC0, aa(n - 0.36)); c = mix(c, uC2, aa(n - 0.46)); c = mix(c, uC3, aa(n - 0.56));
  } else if (uPat == 6) {
    float n = pf(floor(q * 30.0) / 30.0 * 6.0);
    c = n < 0.36 ? uC1 : n < 0.46 ? uC0 : n < 0.56 ? uC2 : uC3;
  } else if (uPat == 7) {
    vec3 g = floor(q * 14.0);
    c = mod(g.x + g.y + g.z, 2.0) < 0.5 ? uC0 : uC1;
  } else if (uPat == 8) {
    float v = q.y * 7.0 - abs(q.x) * 5.0;
    c = fract(v) < 0.36 ? (mod(floor(v), 2.0) < 0.5 ? uC1 : uC2) : uC0;
  } else if (uPat == 9) {
    vec3 g = floor(q * 14.0); float d = length(fract(q * 14.0) - 0.5);
    c = mix(uC0, ph(g) < 0.5 ? uC1 : uC2, 1.0 - aa(d - 0.28));
  } else if (uPat == 10) {
    c = mix(uC0, uC1, smoothstep(0.3, 0.65, pf(q * 3.0)));
    c = mix(c, uC2, 0.8 * smoothstep(0.5, 0.75, pf(q * 5.0 + 9.0)));
    vec3 g = floor(q * 55.0); float d = length(fract(q * 55.0) - 0.5);
    c = mix(c, vec3(1.0), step(0.93, ph(g)) * (1.0 - aa(d - 0.2)));
  } else if (uPat == 11 || uPat == 12) {
    float t = clamp(hs, 0.0, 1.0);
    c = uK > 0.5 ? (t < 0.5 ? mix(uC0, uC1, t * 2.0) : mix(uC1, uC2, t * 2.0 - 1.0)) : mix(uC0, uC1, t);
    if (uPat == 12) { float v = p.x * 0.75 + p.y; c = mix(c, vec3(1.0), bnd(v - 0.02, 0.008) * 0.5 + bnd(v - 0.046, 0.004) * 0.4); }
  } else if (uPat == 13) {
    float v = sin(q.x * 260.0 + 9.0 * pf(vec3(q.x * 3.0, q.y * 0.7, q.z * 3.0)));
    c = mix(uC0, uC1, aa(v - 0.55));
  } else if (uPat == 14) {
    float s = hs + p.x * 0.5;
    c = mix(c, uC1, bnd(s - 0.30, 0.04)); c = mix(c, uC2, bnd(s - 0.39, 0.03)); c = mix(c, uC3, bnd(s - 0.46, 0.02));
  }
  return c;
}
`;
const patCache = new Map();
export function patMat(base, s) {
  const key = base + JSON.stringify(s);
  if (patCache.has(key)) return patCache.get(key);
  const m = MAT[base].clone();
  const U = {
    uPat: { value: PAT_ID[s.type] || 0 }, uC0: { value: col(s.c0 || '#000000') }, uC1: { value: col(s.c1 || s.c0 || '#000000') },
    uC2: { value: col(s.c2 || s.c1 || '#000000') }, uC3: { value: col(s.c3 || s.c2 || s.c1 || '#000000') },
    uBase: { value: s.base || 0 }, uScale: { value: s.scale || 1 }, uAxis: { value: s.axis || 0 }, uK: { value: s.k || 0 },
  };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute float pmask;\nattribute vec3 bpos;\nvarying float vMask;\nvarying vec3 vB;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vMask = pmask; vB = bpos;');
    sh.fragmentShader = PAT_GLSL + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  if (vMask > 0.5) diffuseColor.rgb = patCol(vB);');
  };
  m.customProgramCacheKey = () => 'swish-pat';
  patCache.set(key, m); return m;
}
export function mesh(g, paint, mat = 'cloth') {
  const geo = finalize(g, paint), s = geo.userData.patSpec;
  const m = new THREE.Mesh(geo, s ? patMat(mat, s) : MAT[mat]);
  m.castShadow = true; m.receiveShadow = true; m.userData.slot = PATS.slot; return m;
}
// After assembly: write rider-space positions into bpos so prints line up across pieces.
export function bakePat(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), v = V();
  root.traverse(m => {
    const s = m.isMesh && m.geometry.userData.patSpec; if (!s || s.local) return;
    M.multiplyMatrices(inv, m.matrixWorld);
    const p = m.geometry.attributes.position, b = m.geometry.attributes.bpos;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); b.setXYZ(i, v.x, v.y, v.z); }
    b.needsUpdate = true;
  });
}
export const patSpec = (look, slot, base) => { const c = cw(look, slot); return PATS.on && c.pat ? { ...c.pat, base: c.pat.base ?? base } : null; };
```

### `riderkit/parts.js`

```js
/* Swish Run rider kit (parts): torso, head, goggles, gloves, boots, skis, poles (block style)
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';
import { V, TAU, hash3, vnoise, col, shade, mix, loft, GB, box, ico, cyl, place } from './math.js';
import { PC, PATS, mesh } from './paint.js';
import { cw } from './catalog.js';

export const GEARDARK = '#1b1d22';

export function pantsPaint(look, off = 0) {
  const c = cw(look, 'bottom');
  if (PATS.on && c.pat) return () => PC(PATS.bottom);
  if (!c.camo) return () => c.base;
  return ctr => {
    const s = 0.06, q = vnoise(ctr.x / s + off, ctr.y / s + off * 2, ctr.z / s) * 0.7 + vnoise(ctr.x / (s / 2) + 9, ctr.y / (s / 2), ctr.z / (s / 2) + off) * 0.3;
    return q < 0.38 ? c.camo[1] : q < 0.52 ? c.camo[0] : q < 0.64 ? c.camo[2] : c.camo[3];
  };
}

// Ski shapes: length, waist width, sidecut, tip rise/length, tail rise/length.
export const SKI = {
  allmtn: { L: 1.65, w: 0.074, sc: 0.03, tip: 0.1, tipL: 0.23, tail: 0.02, tailL: 0.1 },
  twin: { L: 1.65, w: 0.08, sc: 0.026, tip: 0.1, tipL: 0.22, tail: 0.085, tailL: 0.2, twin: true },
  race: { L: 1.78, w: 0.064, sc: 0.034, tip: 0.065, tipL: 0.18, tail: 0.012, tailL: 0.08 },
  powder: { L: 1.72, w: 0.108, sc: 0.026, tip: 0.13, tipL: 0.38, tail: 0.05, tailL: 0.2 },
  park: { L: 1.55, w: 0.086, sc: 0.012, tip: 0.08, tipL: 0.2, tail: 0.075, tailL: 0.2, twin: true },
  retro: { L: 1.8, w: 0.07, sc: 0.008, tip: 0.13, tipL: 0.22, tail: 0.0, tailL: 0.05, point: true },
};
export function ski(look, x, zc) {
  const c = cw(look, 'skis'), S = SKI[look.skis.id] || SKI.allmtn;
  const k = S.L / 1.65, z0 = -0.72 * k, z1 = 0.93 * k, N = 32, b = new GB(), st = [];
  const sp = PATS.on && c.pat ? { ...c.pat, axis: c.pat.axis || 1, local: true } : null;
  if (sp) sp.base = sp.axis === 2 ? -z1 : z0;
  for (let i = 0; i <= N; i++) {
    const z = z0 + (z1 - z0) * i / N;
    const u = z > 0.1 ? (z - 0.1) / (z1 - 0.1) : (z - 0.1) / (0.1 - z0);
    let w = S.w + S.sc * Math.min(1, u * u);
    if (S.point && z > z1 - 0.22) w *= Math.max(0.06, (z1 - z) / 0.22);
    else if (z > z1 - 0.07) w *= 0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - ((z - (z1 - 0.07)) / 0.07) ** 2));
    if (z < z0 + 0.06) w *= 0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - (((z0 + 0.06) - z) / 0.06) ** 2));
    let y = 0;
    if (z > z1 - S.tipL) y += S.tip * ((z - (z1 - S.tipL)) / S.tipL) ** 2;
    if (z < z0 + S.tailL) y += S.tail * (((z0 + S.tailL) - z) / S.tailL) ** 2;
    const t = 0.006 + 0.014 * (1 - Math.min(1, Math.abs(u) ** 3));
    st.push({ z, w, y, t });
  }
  const P = (s, xx, top) => V(xx, s.y + (top ? s.t : 0), s.z);
  for (let i = 0; i < N; i++) {
    const a = st[i], d = st[i + 1];
    const xs = s => [-s.w / 2, -s.w * 0.17, s.w * 0.17, s.w / 2];
    const xa = xs(a), xd = xs(d);
    for (let q = 0; q < 3; q++) b.quad(P(a, xa[q], 1), P(a, xa[q + 1], 1), P(d, xd[q + 1], 1), P(d, xd[q], 1), V(0, 1, 0));
    b.quad(P(a, xa[0], 0), P(a, xa[3], 0), P(d, xd[3], 0), P(d, xd[0], 0), V(0, -1, 0));
    b.quad(P(a, xa[0], 0), P(d, xd[0], 0), P(d, xd[0], 1), P(a, xa[0], 1), V(-1, 0, 0));
    b.quad(P(a, xa[3], 0), P(d, xd[3], 0), P(d, xd[3], 1), P(a, xa[3], 1), V(1, 0, 0));
  }
  const tipZ = z1 - S.tipL * 0.55, tailZ = z0 + S.tailL * 0.55;
  const paint = (ctr, n) => {
    if (n.y < -0.5) return '#2a2d33';
    if (n.y < 0.5) return c.edge;
    const z = ctr.z, rel = Math.abs(ctr.x);
    if (z > tipZ || (S.twin && z < tailZ)) return c.tip;
    if (!sp && rel < 0.012 && z > -0.45 * k && z < tipZ - 0.06) return c.stripe;
    if (z > tipZ - 0.24 && z < tipZ - 0.19) return c.stripe;
    return sp ? PC(sp) : c.base;
  };
  const g = new THREE.Group();
  g.add(mesh(b.geo(), paint, 'hard'));
  g.add(mesh(box(0.07, 0.03, 0.07, 0, 0.03, 0.2), GEARDARK, 'hard'));
  g.add(mesh(box(0.075, 0.045, 0.09, 0, 0.035, -0.17), GEARDARK, 'hard'));
  g.add(mesh(box(0.076, 0.012, 0.02, 0, 0.05, -0.13), c.stripe, 'hard'));
  g.position.set(x, 0, zc);
  return g;
}

export function pole(look, hand, tip, segs = 6) {
  const g = new THREE.Group();
  const top = hand.clone().add(V(0, 0.07, 0));
  const L = top.distanceTo(tip);
  const shaft = new THREE.Group(); shaft.add(mesh(cyl(0.011, 0.008, L, segs), '#3a3f48', 'hard'));
  shaft.add(mesh(cyl(0.019, 0.017, 0.15, segs === 4 ? 4 : 7), GEARDARK, 'hard'));
  const basket = mesh(cyl(0.045, 0.045, 0.012, segs === 4 ? 6 : 8), cw(look, 'skis').stripe, 'hard'); basket.position.y = -(L - 0.09); shaft.add(basket);
  place(shaft, top, tip); g.add(shaft);
  return g;
}


/* =====================================================================
   Block style: chamfered boxes, colour zones follow the geometry edges.
   ===================================================================== */
export const BP = TAU / 16;
export const bl = (rings, o = {}) => loft(rings, 8, { phase: BP, n: 6, ...o });
export const bandOf = i => Math.floor(i / 16);
export const colOf = i => Math.floor((i % 16) / 2);
export const zones = (cols, fallback) => (ctr, n, i) => cols[Math.min(bandOf(i), cols.length - 1)] ?? fallback;
export const vFront = k => a => k * Math.max(0, Math.cos(a));

export function bTorso(look) {
  const jacket = look.top.id === 'jacket', c = cw(look, 'top');
  const F = k => (PATS.top ? PC(PATS.top) : col(c[k]));
  const g = new THREE.Group();
  if (jacket) {
    const rings = [
      { y: -0.075, rx: 0.2, rz: 0.15, z: 0.012 },
      { y: -0.035, rx: 0.202, rz: 0.152, z: 0.01 },
      { y: 0.08, rx: 0.19, rz: 0.14, z: 0.006 },
      { y: 0.29, rx: 0.197, rz: 0.138, dy: vFront(-0.075) },
      { y: 0.44, rx: 0.212, rz: 0.13 },
      { y: 0.5, rx: 0.165, rz: 0.1 },
      { y: 0.53, rx: 0.09, rz: 0.08 },
    ];
    const body = F('body'), top = F('top');
    g.add(mesh(bl(rings, { seed: 21 }), zones([shade(c.body, 0.82), body, body, top, top, top], top)));
    const front = y => { for (let i = 0; i < rings.length - 1; i++) { const a = rings[i], b = rings[i + 1]; if (y >= a.y && y <= b.y) { const fa = a.rz * 0.985 + (a.z || 0), fb = b.rz * 0.985 + (b.z || 0); return fa + (fb - fa) * (y - a.y) / (b.y - a.y); } } return rings[0].rz; };
    const zb = new GB();
    for (let y = -0.075; y < 0.5; y += 0.05) { const y2 = Math.min(0.5, y + 0.05); zb.quad(V(-0.008, y, front(y) + 0.004), V(0.008, y, front(y) + 0.004), V(0.008, y2, front(y2) + 0.004), V(-0.008, y2, front(y2) + 0.004), V(0, 0, 1)); }
    g.add(mesh(zb.geo(), c.zip, 'hard'));
    for (const s of [-1, 1]) { const z = mesh(box(0.009, 0.12, 0.006, 0, 0, 0), c.zip, 'hard'); z.position.set(s * 0.1, 0.13, front(0.13) + 0.002); z.rotation.z = s * 0.55; g.add(z); }
    g.add(mesh(bl([{ y: 0.47, rx: 0.124, rz: 0.112 }, { y: 0.52, rx: 0.122, rz: 0.11 }, { y: 0.537, rx: 0.122, rz: 0.11 }], { capTop: false, capBot: false }), zones([top, col(c.trim)])));
  } else {
    const rings = [
      { y: -0.13, rx: 0.2, rz: 0.15 }, { y: -0.08, rx: 0.2, rz: 0.15 }, { y: 0.06, rx: 0.19, rz: 0.142 },
      { y: 0.3, rx: 0.2, rz: 0.145 }, { y: 0.44, rx: 0.205, rz: 0.135 }, { y: 0.5, rx: 0.155, rz: 0.105 }, { y: 0.53, rx: 0.09, rz: 0.08 },
    ];
    const b2 = k => (PATS.top ? PC(PATS.top) : c.body2 ? mix(c.body2, c.body, k) : col(c.body));
    g.add(mesh(bl(rings, { seed: 22 }), zones([shade(c.body, 0.84), b2(0), b2(0.45), b2(0.8), b2(1), b2(1)], b2(1))));
    g.add(mesh(box(0.22, 0.11, 0.022, 0, 0.04, 0.142, v => { if (v.y > 0) v.x *= 0.8; }), PATS.top ? col(c.hood) : shade(c.body2 ? c.body2 : c.body, 0.9)));
    const hood = mesh(bl([{ y: -0.08, rx: 0.11, rz: 0.035 }, { y: 0.08, rx: 0.12, rz: 0.04 }]), c.hood); hood.position.set(0, 0.43, -0.16); hood.rotation.x = -0.25; g.add(hood);
    g.add(mesh(bl([{ y: 0.48, rx: 0.124, rz: 0.112 }, { y: 0.532, rx: 0.12, rz: 0.108 }], { capTop: false, capBot: false }), c.hood));
    for (const s of [-1, 1]) g.add(mesh(box(0.009, 0.12, 0.009, s * 0.035, 0.42, 0.14), '#ece2c8', 'hard'));
  }
  return g;
}

// A curved shell that follows the block head (superellipse n=6) across a list of angles (degrees, 0 = front).
// d0/d1: inner/outer offset from the head surface; top/bot(u): edge heights, u = -1..1 across the whole angle list.
export const se6 = v => Math.sign(v) * Math.pow(Math.abs(v), 1 / 3);
// R(y, angleDeg) gives the radii the shell sits on at that height and angle.
export function arcShell(angs, i0, i1, d0, d1, top, bot, R) {
  const b = new GB(), N = angs.length - 1, U = k => k / N * 2 - 1;
  const P = (k, d, y) => { const a = angs[k] * Math.PI / 180, r = R(y, angs[k]); return V(se6(Math.sin(a)) * (r.rx + d), y, se6(Math.cos(a)) * (r.rz + d)); };
  for (let k = i0; k < i1; k++) {
    const m = (angs[k] + angs[k + 1]) / 360 * Math.PI, out = V(Math.sin(m), 0, Math.cos(m));
    const t0 = top(U(k)), t1 = top(U(k + 1)), b0 = bot(U(k)), b1 = bot(U(k + 1));
    b.quad(P(k, d1, b0), P(k + 1, d1, b1), P(k + 1, d1, t1), P(k, d1, t0), out);
    b.quad(P(k, d0, b0), P(k + 1, d0, b1), P(k + 1, d0, t1), P(k, d0, t0), out.clone().negate());
    b.quad(P(k, d0, t0), P(k + 1, d0, t1), P(k + 1, d1, t1), P(k, d1, t0), V(0, 1, 0));
    b.quad(P(k, d0, b0), P(k + 1, d0, b1), P(k + 1, d1, b1), P(k, d1, b0), V(0, -1, 0));
  }
  for (const [k, s] of [[i0, -1], [i1, 1]]) {
    const a = angs[k] * Math.PI / 180, tg = V(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(s), t = top(U(k)), bb = bot(U(k));
    b.quad(P(k, d0, bb), P(k, d1, bb), P(k, d1, t), P(k, d0, t), tg);
  }
  return b.geo();
}
export const HEAD_RINGS = [{ y: -0.115, rx: 0.084, rz: 0.09 }, { y: -0.03, rx: 0.097, rz: 0.103 }, { y: 0.07, rx: 0.099, rz: 0.105 }, { y: 0.115, rx: 0.078, rz: 0.084 }];
export const headR = y => {
  const r = HEAD_RINGS; if (y <= r[0].y) return r[0];
  for (let i = 0; i < r.length - 1; i++) if (y <= r[i + 1].y) { const t = (y - r[i].y) / (r[i + 1].y - r[i].y); return { rx: r[i].rx + (r[i + 1].rx - r[i].rx) * t, rz: r[i].rz + (r[i + 1].rz - r[i].rz) * t }; }
  return r[r.length - 1];
};
// Goggle shapes: frame across all angles, lens panel (mirror shader) across l0..l1, nose notch at the centre.
export const GOG = {
  pano: { angs: [-98, -66, -33, 0, 33, 66, 98], l0: 1, l1: 5, H: 0.074, f: 0.009, depth: 0.02, tc: 0.12, bc: 0.22, notch: 0.02 },
  classic: { angs: [-95, -62, -28, 0, 28, 62, 95], l0: 1, l1: 5, H: 0.058, f: 0.015, depth: 0.018, tc: 0.25, bc: 0.4, notch: 0.016 },
  flat: { angs: [-96, -64, -24, 0, 24, 64, 96], l0: 1, l1: 5, H: 0.068, f: 0.01, depth: 0.027, tc: 0, bc: 0.05, notch: 0.026 },
};
// Headwear: one helmet (rounded shell, rim trim, two top ribs, a goggle clip at the back) and a beanie (folded cuff, lower at the back).
const HELMET_RINGS = [
  { y: -0.064, rx: 0.122, rz: 0.128, dy: vFront(0.092) }, { y: -0.054, rx: 0.124, rz: 0.13, dy: vFront(0.092) },
  { y: 0.02, rx: 0.128, rz: 0.134 }, { y: 0.08, rx: 0.121, rz: 0.127 }, { y: 0.122, rx: 0.098, rz: 0.104 }, { y: 0.146, rx: 0.058, rz: 0.064, dome: 0.006 }];
const backDrop = k => a => -k * Math.max(0, -Math.cos(a));
const BEANIE_RINGS = [
  { y: 0.046, rx: 0.115, rz: 0.122, dy: backDrop(0.066) }, { y: 0.088, rx: 0.116, rz: 0.123 }, { y: 0.09, rx: 0.108, rz: 0.115 },
  { y: 0.145, rx: 0.082, rz: 0.088 }, { y: 0.172, rx: 0.04, rz: 0.044 }];
export function bHead(look) {
  const g = new THREE.Group();
  // skin, face (clean / beard / moustache) and neck (none / gaiter / bandana) are separate slots.
  // A gaiter or bandana covers the lower face, so the beard, moustache and nose are not built under it.
  PATS.slot = 'skin';
  const sk = cw(look, 'skin'), fc = cw(look, 'face'), nk = look.neck.id, nc = cw(look, 'neck');
  const cover = nk === 'gaiter' || nk === 'bandana';
  const skinC = col(sk.a);
  const jaw = nk === 'bandana' ? ((ctr, n, i) => (hash3(i, 3, 9) < 0.3 ? col(nc.b) : col(nc.a))) : null;
  g.add(mesh(bl(HEAD_RINGS), (ctr, n, i) => (bandOf(i) === 0 && cover ? (jaw ? jaw(ctr, n, i) : col(nc.a)) : skinC)));
  g.userData.neckCol = cover ? col(nc.a) : skinC;
  g.userData.neckSlot = cover ? 'neck' : 'skin';
  if (nk === 'bandana') {
    PATS.slot = 'neck';
    const b = new GB(), p1 = V(-0.075, -0.04, 0.106), p2 = V(0.075, -0.04, 0.106), p3 = V(0, -0.155, 0.098);
    b.tri(p1, p2, p3, V(0, 0, 1)); b.tri(p1.clone().setZ(0.098), p2.clone().setZ(0.098), p3.clone().setZ(0.09), V(0, 0, -1));
    g.add(mesh(b.geo(), (ctr, n, i) => (i % 2 ? col(nc.b) : col(nc.a))));
  }
  if (!cover) {
    PATS.slot = 'face';
    const fid = look.face.id;
    if (fid === 'beard') g.add(mesh(arcShell([-100, -70, -36, 0, 36, 70, 100], 0, 6, -0.003, 0.011, u => -0.09 + 0.03 * Math.abs(u), u => -0.142 + 0.04 * u * u, headR), fc.beard));
    if (fid === 'beard' || fid === 'moustache') g.add(mesh(box(0.07, 0.015, 0.02, 0, -0.072, headR(-0.07).rz * 0.97 + 0.01, v => { if (v.y < 0) v.x *= 1.15; }), shade(fc.beard, 0.9)));
    PATS.slot = 'skin';
    g.add(mesh(box(0.03, 0.036, 0.024, 0, -0.038, headR(-0.038).rz * 0.974 + 0.01, v => { if (v.y > 0) v.z -= 0.008; }), shade(sk.a, 0.95)));
  }
  // ski goggles: chunky frame, a protruding mirrored lens with a nose notch, and a wide strap with a stripe
  // that runs over the headwear at the back (it must read from behind).
  PATS.slot = 'goggles';
  const G = GOG[look.goggles.id] || GOG.pano, gc = cw(look, 'goggles');
  const helmet = look.head.id === 'helmet';
  const GR = helmet ? () => ({ rx: 0.119, rz: 0.125 }) : () => ({ rx: 0.099, rz: 0.105 });
  const top = u => G.H / 2 * (1 - G.tc * u * u), bot = u => -G.H / 2 * (1 - G.bc * u * u) + G.notch * Math.max(0, 1 - Math.abs(u) * 3);
  const N = G.angs.length - 1, gog = new THREE.Group();
  gog.add(mesh(arcShell(G.angs, 0, N, 0.002, G.depth, u => top(u) + G.f, u => bot(u) - G.f, GR), gc.frame, 'hard'));
  const lens = gc.mid ? { type: 'mirror', c0: gc.bot, c1: gc.mid, c2: gc.top, k: 1 } : { type: 'mirror', c0: gc.bot, c1: gc.top };
  Object.assign(lens, { base: -G.H / 2, scale: 1 / G.H, local: true });
  gog.add(mesh(arcShell(G.angs, G.l0, G.l1, G.depth - 0.002, G.depth + 0.006, top, bot, GR), PC(lens), 'lens'));
  const h0 = headR(0), SA = [90, 120, 150, 180, 210, 240, 270];
  const SR = helmet ? () => ({ rx: 0.131, rz: 0.141 }) : (y, a) => {
    const t = Math.min(1, Math.max(0, ((a > 180 ? 360 - a : a) - 95) / 45));
    return { rx: h0.rx + 0.004 + (0.115 - h0.rx) * t, rz: h0.rz + 0.004 + (0.122 - h0.rz) * t };
  };
  gog.add(mesh(arcShell(SA, 0, 6, 0, 0.006, () => 0.02, () => -0.02, SR), gc.strap));
  gog.add(mesh(arcShell(SA, 0, 6, 0.005, 0.0075, () => 0.0065, () => -0.0065, SR), gc.strap2));
  if (helmet) gog.add(mesh(box(0.034, 0.03, 0.012, 0, 0, -0.147), shade(cw(look, 'head').b, 1), 'hard'));
  g.add(gog);
  // headwear
  PATS.slot = 'head';
  const hc = cw(look, 'head');
  const H = k => (PATS.head ? PC(PATS.head) : col(hc[k]));
  if (helmet) {
    const helm = mesh(bl(HELMET_RINGS, { capBot: false }), (ctr, n, i) => (bandOf(i) === 0 ? col(hc.b) : H('a')), 'hard');
    helm.position.z = -0.004; g.add(helm);
    for (const x of [-0.032, 0.032]) g.add(mesh(box(0.014, 0.012, 0.13, x, 0.138, -0.012, v => { if (Math.abs(v.z) > 0.03) v.y -= 0.012; }), shade(hc.a, 0.78), 'hard'));
  } else {
    const bean = new THREE.Group();
    bean.add(mesh(bl(BEANIE_RINGS, { capBot: false }), zones([shade(hc.a, 0.9), shade(hc.a, 0.9), H('a'), H('a')], H('a'))));
    const pom = mesh(ico(0.04, 0.038, 0.04, 0, 0.08, 21), hc.b); pom.position.set(0, 0.196, -0.004); bean.add(pom);
    g.add(bean);
  }
  return g;
}

export function bGlove(look, side) {
  const c = cw(look, 'gloves'), mitt = look.gloves.id === 'mitt';
  const A = PATS.gloves ? PC(PATS.gloves) : c.a;
  const g = new THREE.Group();
  g.add(mesh(bl([{ y: -0.035, rx: 0.056, rz: 0.052 }, { y: 0.035, rx: 0.059, rz: 0.055 }]), c.b));
  const w = mitt ? 0.09 : 0.084, len = mitt ? 0.11 : 0.098;
  g.add(mesh(box(w, len, 0.074, 0, -0.035 - len / 2, 0.006, v => { if (v.y < 0) { v.x *= 0.88; v.z *= 0.85; } }), A));
  const th = mesh(box(0.03, 0.058, 0.03), A); th.position.set(-side * 0.04, -0.07, 0.03); th.rotation.z = side * 0.35; g.add(th);
  return g;
}

export function bBoot(look, ankle, shinAngle) {
  const bc = cw(look, 'boots');
  const S = PATS.boots ? PC(PATS.boots) : col(bc.shell);
  const g = new THREE.Group(); g.position.copy(ankle);
  const soleY = 0.035 - ankle.y;
  g.add(mesh(box(0.124, 0.03, 0.31, 0, soleY + 0.015, 0.035), GEARDARK, 'hard'));
  g.add(mesh(box(0.116, 0.085, 0.27, 0, soleY + 0.03 + 0.0425, 0.04, v => { if (v.z > 0 && v.y > 0) v.y -= 0.035; if (v.z > 0) v.x *= 0.9; }), S, 'hard'));
  g.add(mesh(box(0.12, 0.014, 0.05, 0, soleY + 0.072, 0.09), bc.buckle, 'hard'));
  const cuff = mesh(bl([{ y: -0.06, rx: 0.068, rz: 0.078 }, { y: -0.005, rx: 0.068, rz: 0.078 }, { y: 0.015, rx: 0.069, rz: 0.079 }, { y: 0.06, rx: 0.069, rz: 0.079 }, { y: 0.08, rx: 0.07, rz: 0.08 }, { y: 0.1, rx: 0.07, rz: 0.08 }]),
    zones([S, col(bc.buckle), S, col(bc.buckle), S], S), 'hard');
  cuff.rotation.x = shinAngle; cuff.position.z = -0.005; g.add(cuff);
  return g;
}
```

### `riderkit/rider.js`

```js
/* Swish Run rider kit (rider): poses, assembly, public API
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';
import { V, limb, box, place, ik, col, shade } from './math.js';
import { PC, PATS, mesh, bakePat, patSpec } from './paint.js';
import { GEAR, RIDERS, cw, cwList } from './catalog.js';
import { BP, bl, zones, vFront, pantsPaint, bTorso, bHead, bGlove, bBoot, ski, pole } from './parts.js';

export const POSES = {
  'Standing': { lean: 0.04, pelvis: [0, 0.985, -0.02], ax: 0.12, az: 0.02, hand: [0.27, 1.0, 0.17], elbow: s => V(s * 0.45, -0.6, -0.65), tip: [0.32, 0.21], head: 0.03, headOff: [0, 0.108, 0.03] },
  'Ski stance': { lean: 0.2, pelvis: [0, 0.86, -0.07], ax: 0.125, az: 0.05, hand: [0.32, 0.93, 0.3], elbow: s => V(s, -0.15, -0.55), tip: [0.43, null], head: -0.02, headOff: [0, 0.118, 0.055] },
};
function assemble(look, poseName = 'Standing') {
  PATS.on = true;
  const P = POSES[poseName];
  const root = new THREE.Group();
  const lean = P.lean, pelvis = V(...P.pelvis);
  const pc = cw(look, 'bottom'), skiPants = look.bottom.id === 'ski', jacket = look.top.id === 'jacket', tc = cw(look, 'top');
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
  hips.add(mesh(bl([
    { y: -0.215, rx: 0.17, rz: 0.118, z: -0.006 },
    { y: -0.15, rx: 0.186, rz: 0.13, z: -0.008 },
    { y: -0.06, rx: 0.188, rz: 0.132, z: -0.008 },
    { y: 0.06, rx: 0.18, rz: 0.12, z: -0.006 }]), pp));
  const beltC = skiPants && pc.band ? (look.bottom.cw === 0 ? '#e3a72f' : pc.band) : '#2a2d33';
  hips.add(mesh(bl([{ y: -0.112, rx: 0.194, rz: 0.137, z: -0.008 }, { y: -0.072, rx: 0.194, rz: 0.137, z: -0.008 }], { capTop: false, capBot: false }), beltC, 'hard'));
  hips.add(mesh(box(0.06, 0.05, 0.014, 0, -0.092, 0.132), shade(beltC, 0.8), 'hard'));
  root.updateMatrixWorld(true);
  const toW = v => v.clone().applyMatrix4(chest.matrixWorld);
  for (const side of [-1, 1]) {
    const hip = V(side * 0.09, pelvis.y - 0.1, pelvis.z), ankle = V(side * P.ax, 0.155, P.az);
    const knee = ik(hip, ankle, 0.37, 0.45, V(side * 0.15, 0, 1));
    const thighL = hip.distanceTo(knee), shinL = knee.distanceTo(ankle);
    PATS.slot = 'bottom';
    const thigh = new THREE.Group();
    thigh.add(mesh(limb(thighL, skiPants ? [{ t: -0.04, rx: 0.084, rz: 0.09 }, { t: 0.35, rx: 0.09, rz: 0.094 }, { t: 1.1, rx: 0.084, rz: 0.088 }] : [{ t: -0.04, rx: 0.09, rz: 0.096 }, { t: 0.35, rx: 0.098, rz: 0.102 }, { t: 1.1, rx: 0.092, rz: 0.096 }], 8, { phase: BP, n: 6, capTop: false, capBot: true }), pantsPaint(look, side * 5)));
    if (!skiPants) { thigh.add(mesh(box(0.032, 0.11, 0.09, side * 0.094, -0.55 * thighL, 0), pc.pocket)); thigh.add(mesh(box(0.038, 0.024, 0.096, side * 0.097, -0.55 * thighL + 0.055, 0), shade(pc.pocket, 0.88))); }
    place(thigh, hip, knee); root.add(thigh);
    const ch = vFront(0.032);
    const shin = new THREE.Group();
    const shinRings = skiPants
      ? [{ t: -0.1, rx: 0.084, rz: 0.088 }, { t: 0.3, rx: 0.085, rz: 0.09, dy: ch }, { t: 0.4, rx: 0.086, rz: 0.091, dy: ch }, { t: 0.84, rx: 0.088, rz: 0.093 }]
      : [{ t: -0.1, rx: 0.09, rz: 0.094 }, { t: 0.75, rx: 0.11, rz: 0.115 }, { t: 1.12, rx: 0.122, rz: 0.127 }];
    const shinPaint = skiPants && pc.lower ? zones([col(pc.lower), col(pc.band), col(pc.base)], col(pc.base)) : pantsPaint(look, side * 7 + 2);
    shin.add(mesh(limb(shinL, shinRings, 8, { phase: BP, n: 6, capTop: true, capBot: false }), shinPaint));
    place(shin, knee, ankle); root.add(shin);
    PATS.slot = 'boots'; root.add(bBoot(look, ankle, Math.atan2(knee.z - ankle.z, knee.y - ankle.y)));
    PATS.slot = 'skis'; root.add(ski(look, side * P.ax, 0.06));
    PATS.slot = 'top';
    const shoulder = toW(V(side * 0.168, 0.41, -0.005)), hand = V(side * P.hand[0], P.hand[1], P.hand[2]);
    const elbow = ik(shoulder, hand, 0.29, 0.27, P.elbow(side));
    const uL = shoulder.distanceTo(elbow), fL = elbow.distanceTo(hand);
    const upper = new THREE.Group();
    upper.add(mesh(limb(uL, [{ t: -0.24, rx: 0.07, rz: 0.08 }, { t: 0.25, rx: 0.077, rz: 0.074 }, { t: 1.12, rx: 0.064, rz: 0.061 }], 8, { phase: BP, n: 6, capBot: false }), TF('sleeve')));
    place(upper, shoulder, elbow, toW(V(0, 0, 1)).sub(toW(V(0, 0, 0)))); root.add(upper);
    const fore = new THREE.Group();
    const cuffC = jacket ? col(tc.trim) : shade(tc.sleeve, 0.82);
    fore.add(mesh(limb(fL, [{ t: -0.12, rx: 0.065, rz: 0.062 }, { t: 0.8, rx: 0.061, rz: 0.058 }, { t: 1.0, rx: 0.061, rz: 0.058 }], 8, { phase: BP, n: 6, capTop: false }), zones([cuffC, TF('sleeve')], cuffC)));
    place(fore, elbow, hand); root.add(fore);
    const dir = hand.clone().sub(elbow).normalize();
    PATS.slot = 'gloves'; const gl = bGlove(look, side); place(gl, hand.clone().sub(dir.clone().multiplyScalar(0.02)), hand.clone().add(dir), V(side * 0.2, 0.3, 1)); root.add(gl);
    PATS.slot = 'poles'; root.add(pole(look, hand.clone().add(dir.clone().multiplyScalar(0.06)), V(side * P.tip[0], 0, P.tip[1] ?? hand.z - 0.5), 4));
  }
  const neck = toW(V(0, 0.545, 0.012));
  const hpos = neck.clone().add(V(...P.headOff));
  PATS.head = patSpec(look, 'head', hpos.y - 0.07);
  const head = bHead(look); head.position.copy(hpos); head.rotation.x = P.head; root.add(head); root.userData.head = head.position.clone();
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
export { RIDERS };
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
// Loadout JSON (swish-run.loadout/v1) <-> look. One body for now ('average').
export function toLoadout(look) {
  return { format: 'swish-run.loadout/v1', body: 'average', items: Object.fromEntries(SLOTS.map(s => [s, { id: look[s].id, colorway: look[s].cw }])) };
}
export function fromLoadout(loadout, fallback = RIDERS[0].look) {
  const look = structuredClone(fallback);
  for (const s of SLOTS) {
    const it = loadout && loadout.items && loadout.items[s];
    if (!it || !GEAR[s].options.some(o => o.id === it.id)) continue;
    look[s] = { id: it.id, cw: Math.max(0, Math.min(it.colorway | 0, cwList(s, it.id).length - 1)) };
  }
  return look;
}
// Every option and colourway, for gear rows and items(): [{ slot, id, label, colorways: [{ name, rarity, swatch }] }]
export function catalogItems() {
  const out = [];
  for (const [slot, d] of Object.entries(GEAR)) for (const o of d.options) out.push({ slot, id: o.id, label: o.label, colorways: cwList(slot, o.id).map(c => ({ name: c.name, rarity: c.rarity || 'standard', swatch: swatchCss(slot, c) })) });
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

### `riderkit/rider.d.ts`

```ts
/* Types for rider.js (swish-run.rider-kit/v1). Declares only the public API. */
import type { Group, Vector3 } from 'three';

export type Slot = 'head' | 'goggles' | 'skin' | 'face' | 'neck' | 'top' | 'bottom' | 'gloves' | 'boots' | 'skis';
export type Rarity = 'standard' | 'rare' | 'legendary';
export type Look = Record<Slot, { id: string; cw: number }>;
export interface Loadout { format: 'swish-run.loadout/v1'; body: string; items: Record<string, { id: string; colorway: number }> }
export interface RiderModel { root: Group; head: Vector3; look: Look; pose: string }
export interface RiderStats { triangles: number; meshes: number; bySlot: Record<string, number> }
export interface RiderHash { format: 'swish-run.rider-hash/v1'; hash: string; triangles: number; meshes: number }
export interface CatalogItem { slot: Slot; id: string; label: string; colorways: { name: string; rarity: Rarity; swatch: string }[] }

export const KIT: 'swish-run.rider-kit/v1';
export const SLOTS: Slot[];
export const POSE_NAMES: string[];
export const POSES: Record<string, unknown>;
export const RIDERS: { name: string; look: Look }[];
export function buildRider(look: Look, pose?: string): RiderModel;
export function riderStats(root: Group): RiderStats;
export function riderHash(root: Group): RiderHash;
export function toLoadout(look: Look): Loadout;
export function fromLoadout(loadout: unknown, fallback?: Look): Look;
export function catalogItems(): CatalogItem[];
export function swatchCss(slot: Slot, colorway: Record<string, unknown>): string;
```
