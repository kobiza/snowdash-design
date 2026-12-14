#!/usr/bin/env python3
"""Build the hand-off prompts for the platform AI (Gameix) from the rider kit files.

The kit goes to the game verbatim, file by file, with a SHA-256 for each file. The game's file tools
trim the final newline, so bytes and hashes are of each file without it (see game()). The same files and
hashes are also written as kit/MANIFEST.json, which the game copies too, so the game can say which
kit release it runs.

Usage:
  python3 make-handoff.py            # writes the first hand-off: visual-pass-3-2a/b/c.md
  python3 make-handoff.py drop       # writes a kit drop (only the files changed since the last
                                     # sent release): rider-look/prompts/kit-drop-<version>.md
  python3 make-handoff.py drop "fix"  # the same, for a fix to existing parts: the text says what was wrong
                                     # and what changed; it goes into Why and What's new
  A drop that needs game-side changes (new API to wire, a Locker change) gets them from
  drop-glue/<version>.md: its text goes in as section 2, and its first paragraph is the Why.
  python3 make-handoff.py sent       # after the user sends a hand-off or drop: records the current
                                     # files and catalogue as the release the game has (sent/<version>.json)

Bump KIT_VERSION in kit/rider.js before a drop. Re-run after any change to kit/.
"""
import hashlib, os, json, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.join(HERE, 'kit')
OUTDIR = os.path.join(HERE, '..', 'prompts')
SENT = os.path.join(HERE, 'sent')
FILES = ['math.js', 'paint.js', 'parts.js', 'rider.d.ts', 'catalog.js', 'rider.js', 'rig.d.ts', 'rig.js']  # rig: kit 1.1.0 (R2)
GLUE = os.path.join(HERE, 'drop-glue')   # optional drop-glue/<version>.md: game-side changes a drop needs
PART1 = ['math.js', 'paint.js', 'parts.js', 'rider.d.ts']   # 3.2a: copy only
PART2 = ['catalog.js', 'rider.js']                          # 3.2b: copy + wire
COUNTS = json.load(open(os.path.join(HERE, 'reference-counts.json')))
VERSION = re.search(r"KIT_VERSION = '([^']+)'", open(os.path.join(KIT, 'rider.js')).read()).group(1)


def read(f):
    data = open(os.path.join(KIT, f), 'rb').read()
    assert b'\r' not in data and data.endswith(b'\n') and not data.endswith(b'\n\n'), f
    assert b'```' not in data, f
    return data


def game(f):
    # The game's file tools trim the final newline (Gameix, 3.2a, 2026-12-08), so the game form of a
    # kit file is our file without it. Bytes and SHA-256 in prompts and MANIFEST.json are of the game form.
    return read(f)[:-1]


def sha(data):
    return hashlib.sha256(data).hexdigest()


def manifest():
    m = {'kit': 'swish-run.rider-kit/v1', 'version': VERSION,
         'files': {f: {'bytes': len(game(f)), 'sha256': sha(game(f))} for f in FILES}}
    return json.dumps(m, indent=2)  # no final newline, like every file in the game


def write_manifest():
    open(os.path.join(KIT, 'MANIFEST.json'), 'w').write(manifest())


def table(files):
    return '\n'.join(f'| `riderkit/{f}` | {len(game(f)):,} | `{sha(game(f))}` |' for f in files)


def block(f):
    if f == 'MANIFEST.json':
        return f'### `riderkit/MANIFEST.json`\n\n```json\n{manifest()}\n```\n'
    lang = 'ts' if f.endswith('.ts') else 'js'
    return f'### `riderkit/{f}`\n\n```{lang}\n{read(f).decode()}```\n'


def counts_table():
    return '| Rider | Triangles | Meshes |\n|---|---|---|\n' + '\n'.join(
        f'| {r} | {c["triangles"]:,} | {c["meshes"]} |' for r, c in COUNTS.items())


def catalog_snapshot():
    """Options and colourway names per slot, plus the suit names, read from kit/catalog.js with node."""
    js = ("import('" + os.path.join(KIT, 'catalog.js') + "').then(m => { const o = {}; for (const [s, d] of Object.entries(m.GEAR)) "
          "o[s] = Object.fromEntries(d.options.map(x => [x.id, m.cwList(s, x.id).map(c => c.name)])); "
          "o.suits = m.SUITS.map(x => x.name); console.log(JSON.stringify(o)); })")
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js]))


VERIFY = """## How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude. Claude also compares `swish.locker.hashes()` with the studio in the same browser, so don't try to match geometry hash values yourself (only the SHA-256 of the files and the triangle and mesh counts).
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- If a spec can't be built as written, stop and ask in one short message before working around it.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: only for menus, layout and input, in one planned pass of scripts under 8 s each (the preview cuts scripts at ~10 s). Never for rides or sim hashes: Node covers those, and Claude checks on-screen ride results after publish. For a picture of a ride, use shot mode at a given tick.
- Tables, sweeps and bot runs: only the ones this prompt asks you to produce. Claude produces the rest after publish.
- Report: one line per acceptance item, and anything not confirmed."""

COPY_RULES = """- **Copy the kit files verbatim.** No TypeScript conversion, no added or removed comments, no formatting, no renames, no reordering, no "fixes" (unused variables, `==`, lint), no splitting or merging files. Each file uses LF line endings and has **no final newline** (your file tools trim it, so the bytes and SHA-256 in the tables are of each file without it).
- After writing them, compute the **SHA-256 of each file** in the workspace and compare it with the table. If one differs, find the differing lines and fix only those, until all match. Report the hashes and how many fix rounds the copy needed.
- If something in the kit truly can't work in the game as written, **stop and ask me** before changing it."""

PROTOCOL = f"""## The rider kit protocol (this holds for every kit prompt from now on)
We build the riders and the gear outside the game, in our Character Studio, and send them to you as the **rider kit**: plain JavaScript files you copy verbatim into `riderkit/`. This first hand-off comes in three prompts (3.2a copy part 1, 3.2b copy part 2 and the Locker, 3.2c character setup). After that, new gear comes as **kit drops**: a prompt that carries only the changed kit files and a new `riderkit/MANIFEST.json`.
- **`riderkit/` is ours.** Never edit, format or convert a file in it. Every piece of glue lives in your own files outside it.
- **`riderkit/MANIFEST.json`** names the kit release (`version`) and lists every kit file with its bytes and SHA-256. It is copied verbatim like the rest.
- **The Locker is data-driven.** Slots, options, colourways, rarities, suits, bodies and starter outfits all come from the kit (`catalogItems()`, `SUITS`, `STARTER`, `allowed`). Nothing in your code lists items by name, so a kit drop that adds items needs no change outside `riderkit/`. A drop that does need glue (a new slot, a new kind of control) says so in its own section.
- **Proof of a copy:** the SHA-256 of every file matches the manifest, and the triangle and mesh counts per preset rider match the drop's table. Claude then compares `swish.locker.hashes()` with the studio in the same browser after publish."""


def first_handoff():
    rows1, rows2 = table(PART1), table(PART2)
    a = f"""# Swish Run — Visual Pass 3.2a: Rider Kit, Part 1 of 2 (copy only)

## Why
We built the riders ourselves, outside the game, in a three.js "Character Studio": a character (man or woman, skin, hair, beard) dressed from one gear collection: 8 example riders, printed suits (flames, zebra, leopard, tiger, camo, galaxy…), 6 ski shapes, 3 goggle shapes, helmet and beanie, neck gaiters, bandanas and poles. I want them in the game **exactly as they are**. The kit is about 75 KB, so it comes in two prompts. **This one only copies the first four files.** Nothing is wired, imported or removed yet; that's 3.2b.

{PROTOCOL}

## Rules
{COPY_RULES}
- **Don't import these files anywhere yet** and don't change any other file. `parts.js` imports `catalog.js`, which arrives in 3.2b, so nothing would run anyway.
- No changes to the game: the build, the Locker, the race and every check stay as they are.

## 1. Copy these four files into `riderkit/` (next to the Locker code)

| File | Bytes | SHA-256 |
|---|---|---|
{rows1}

- `rider.d.ts` declares the kit's public API for your TypeScript (`rider.js`, in 3.2b, is the only file you'll import).
- The kit imports only `three` and was built and checked on `three` 0.184.0.

## Out of scope
- Everything except the copy: no wiring, no Locker changes, no removed 3.0 files, no glossary changes.

## Done when
- The four files are in `riderkit/` and their SHA-256 values match the table.
- `npm run check` passes as before (the new files aren't imported).
- Report back: the four SHA-256 values and how many fix rounds the copy needed.

{VERIFY}

## The kit files (copy verbatim)

{chr(10).join(block(f) for f in PART1)}"""

    b = f"""# Swish Run — Visual Pass 3.2b: Rider Kit, Part 2 of 2, and the Locker

## Why
3.2a copied the first four kit files. This prompt copies the last two plus the manifest, and puts the kit in place of the 3.0 Locker models. You wire it in. **Don't redesign, rewrite or "improve" any of it.** The race doesn't change. The character setup for new players comes next, in 3.2c.

The kit protocol from 3.2a holds: `riderkit/` is ours and copied verbatim, the glue is yours, and the Locker is data-driven so later kit drops need no glue.

## Rules
{COPY_RULES}
- **Every piece of glue goes in separate files of your own** (an adapter, the Locker wiring).
- **Rendering and the Locker UI only.** No changes to the simulation, physics, gates, bots, checks, config defaults or the race skier. Determinism and replay must stay identical, with identical hashes.
- The kit loads only with the Locker (through `ui/lockerlink.ts`, as now). Headless checks, bots and Node must not need it.

## 1. Copy the last kit files
Into `riderkit/`, next to the four from 3.2a:

| File | Bytes | SHA-256 |
|---|---|---|
{rows2}
| `riderkit/MANIFEST.json` | {len(manifest().encode()):,} | `{sha(manifest().encode())}` |

- Then check all six kit files against `MANIFEST.json` (the four from 3.2a must still match).
- Import the kit from your TypeScript only through `riderkit/rider.js`; `rider.d.ts` declares its API.
- The materials are the kit's own `MeshStandardMaterial`s, with flat shading and vertex colours. Keep them; don't swap in Lambert.
- The print shader is an `onBeforeCompile` patch with `customProgramCacheKey`. It adds the vertex attributes `pmask` and `bpos`.

## 2. Replace the 3.0 rider builders
- **Remove** from the Locker: `gear.ts`, `bodies.ts`, `geo.ts`, the 3 presets in `riders.ts`, and the builder in `rig.ts`.
- **Keep**: `stage.ts` (snow, lights, cameras), `screen.ts`, `core.ts`, `shots.ts`, `ui/lockerlink.ts`, `locker.css` and the `swish.locker` API.
- **Adapter** (your file): make `RiderBuild` from the kit:
  - `buildRider(look, pose)` returns `{{ root, head }}`. `root` stands on y = 0 and faces +Z.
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
- New: `hash({{ rider, pose }})` returns `riderHash(buildRider(RIDERS[rider].look, pose).root)`, built off screen and disposed.
- New: `hashes()` returns, for every preset rider in every pose, `{{ rider, "Standing": "<hash> <triangles>t <meshes>m", "Ski stance": "…", "Crouch": "…" }}`.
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

{counts_table()}

- Copy loadout → Paste loadout gives the same rider.
- `swish.locker.kit`, `hash`, `hashes` and `lights` work behind `?dev` and are listed in `swish.help()`; `kit().version` is `{VERSION}`.
- The race is unchanged: same hashes as the build before this pass, in Node.
- Report back: the SHA-256 values and fix rounds; the names of your glue files; FPS with the line-up of 8 on high and low, and the draw calls; anything in the kit you had to ask about or couldn't use as is.

{VERIFY}

## The kit files (copy verbatim)

{chr(10).join(block(f) for f in PART2 + ['MANIFEST.json'])}"""

    c = f"""# Swish Run — Visual Pass 3.2c: Create Rider in the Locker

## Why
**This continues 3.2b.** The rider kit is in the Locker (3.2a, 3.2b, published and verified: kit 1.0.0, every rider hash matches our studio). Other prompts may have run since 3.2b. Build on the Locker as it is now, and don't undo anything those prompts changed.

We aren't building the game's real start screens yet (no player sign-up, no first-run flow, no shop). For now the guided "create your rider" steps live **inside the Locker, behind a button**, so we can try them. The steps are: a man or a woman, skin, then the body's own pick (hair for a woman, beard for a man), and the rider starts in that body's starter outfit. Everything else stays a playground: every gear option in the Locker is free to try. **No kit files in this prompt**: everything comes from the kit API you already have.

## Rules
- Don't touch `riderkit/`. Everything here is your own UI code.
- **UI only.** No changes to the simulation, physics, gates, bots, checks, config defaults or the race skier. Determinism and replay must stay identical, with identical hashes.
- Data-driven as in 3.2b: the steps read options, colourways, `allowed` and `STARTER` from the kit. Don't list items by name.
- **Nothing at game start.** The game opens exactly as it does now; there is no first-run screen and no check for a saved rider.

## 1. "Create rider" in the Locker
A **Create rider** button in the Locker panel (near the Rider row) opens the guided steps over the Locker's stage, with its lights, full screen, with **Back** and **Next** buttons, **Done** on the last step and **Cancel** on every step.
1. **Body:** Man / Woman. Picking one calls `newRider(body, {{ skin, hair, face }})` with what was picked so far, so the rider wears that body's **starter outfit** (`STARTER`). Camera: Three-quarter.
2. **Skin:** the skin swatches. Camera: Portrait.
3. **Woman → Hair:** the style chips (Ponytail, Braid, Pigtails, Low bun) and the hair-colour swatches. Camera: **Back**, so the hair shows.
   **Man → Beard:** the beard chips (Clean shaven, Full beard, Goatee, Moustache) and the hair-colour swatches (they colour the beard). Camera: Portrait.
- Each body has 3 steps. Going Back to Body and switching keeps skin and hair colour (`newRider` + `fitBody`).
- **Done** replaces the **selected rider's** look with the new rider, in the starter outfit, saved on the device like any Locker edit, and returns to the Locker, where every gear option works as before. **Reset rider** still brings back the preset.
- **Cancel** returns to the Locker with nothing changed.
- **The selected rider is remembered** on the device: after a reload, the Locker opens on the rider picked last. This is UI state only; the race skier doesn't use it yet.
- The Locker's Character section still changes body, skin, hair and beard directly; changing the body there keeps the gear on (3.2b).

## 2. Agent API (`swish.locker`, behind `?dev`)
- `setup()` opens the Create rider steps (like the button).
- `newRider(body)` returns the starter loadout for `"man"` or `"woman"` (`toLoadout(newRider(body))`).
- `setupState()` returns `{{ step, body, loadout }}` while the steps are open, else `null`.
- `selected()` returns `{{ rider, name, loadout }}` for the selected rider.
- Add them to `swish.help()`.

## 3. Glossary
Add the new labels: Create rider, Body, Skin, Hair, Beard, Man, Woman, Back, Next, Done, Cancel, and the steps' title ("Create your rider").

## 4. Locker fix from the 3.2b check: frame the whole rider
In the Locker's **Front** view, the ski tips are cut off at the bottom edge of the frame (seen on the published 3.2b build, Kai in Ski stance).
- Pull the Front camera back, or aim it lower, so the whole rider fits with a small margin: helmet or hood on top, ski tips and tails below. Check every pose (Standing, Ski stance, Crouch) and both bodies.
- Check the **Back** view and the Create rider cameras the same way.
- **Portrait** stays as it is (a head shot by design).
- Camera framing only: no change to the riders, the lights or the kit.

## Out of scope
- Changing the kit, the race (the race skier stays as it is), the shop, earning, owned items and player sign-up.
- A first-run screen or a main-menu flow.
- Locker layout changes other than the Create rider button and the framing fix in §4.

## Done when
- The game opens as before: no new screen at start.
- The Locker's Create rider button opens the steps. A woman goes Body → Skin → Hair (camera Back), and a man goes Body → Skin → Beard (camera Portrait).
- Done sets the selected rider to a loadout equal to `toLoadout(newRider(body, picks))`, and the Locker shows it in the starter outfit, with every gear option still working. Cancel changes nothing. Reset rider brings back the preset.
- After a reload, the Locker opens on the last selected rider.
- `swish.locker.setup`, `newRider`, `setupState` and `selected` work behind `?dev` and are listed in `swish.help()`.
- In the Locker's Front and Back views, the whole rider is in the frame, ski tips included, in all 3 poses for both bodies.
- `swish.locker.hashes()` is unchanged: same values as 3.2b (rider geometry didn't change).
- The race is unchanged: same hashes as the build before this pass, in Node.

{VERIFY}
"""
    for name, text in (('visual-pass-3-2a.md', a), ('visual-pass-3-2b.md', b), ('visual-pass-3-2c.md', c)):
        open(os.path.join(OUTDIR, name), 'w').write(text)
        print('wrote', name, len(text), 'chars')


def last_sent():
    if not os.path.isdir(SENT):
        return None
    vs = sorted(os.listdir(SENT))
    return json.load(open(os.path.join(SENT, vs[-1]))) if vs else None


def drop():
    prev = last_sent()
    assert prev, 'nothing sent yet: run "sent" after the first hand-off goes out'
    assert prev['version'] != VERSION, f'bump KIT_VERSION in kit/rider.js (the game has {VERSION})'
    changed = [f for f in FILES if prev['files'].get(f, {}).get('sha256') != sha(game(f))]
    assert changed, 'no kit file changed since the last release'
    cat, old = catalog_snapshot(), prev.get('catalog', {})
    news = []
    for slot, opts in cat.items():
        if slot == 'suits':
            add = [n for n in opts if n not in old.get('suits', [])]
            if add: news.append(f'- Suits: {", ".join(add)}')
            continue
        for oid, cws in opts.items():
            was = old.get(slot, {}).get(oid)
            if was is None: news.append(f'- `{slot}`: new option `{oid}` ({len(cws)} colourways)')
            else:
                add = [n for n in cws if n not in was]
                if add: news.append(f'- `{slot}` / `{oid}`: new colourways {", ".join(add)}')
    gone = [f'`{s}` / `{o}`' for s, opts in old.items() if s != 'suits' for o in opts if o not in cat.get(s, {})]
    if gone: news.append(f'- Removed options: {", ".join(gone)} (saved loadouts that use them fall back to the preset; `fromLoadout` does this)')
    glue_path = os.path.join(GLUE, f'{VERSION}.md')
    glue = open(glue_path).read().strip() if os.path.exists(glue_path) else ''
    glue_why, _, glue_body = glue.partition('\n\n')
    fix = sys.argv[2] if len(sys.argv) > 2 else ''
    if fix: news.insert(0, f'- Fix: {fix}')
    why = 'A fix to existing parts from our Character Studio.' if fix and len(news) == 1 else 'New gear from our Character Studio.'
    items_done = '' if fix and len(news) == 1 else '- The new items appear in the Locker with their colourways and rarity badges, with no change outside `riderkit/` (or the glue gap is reported and fixed generically).\n'
    added = [f for f in changed if f not in prev['files']]
    if added: news.insert(0, f'- New kit files: {", ".join(f"`riderkit/{f}`" for f in added)}')
    if glue:
        why = glue_why
        news.append('- Game-side changes: §2')
    if not any(n.startswith('- `') or n.startswith('- Suits') for n in news): items_done = ''
    if glue: items_done += '- Everything in §2\'s own "Done when" list.\n'
    only = ('- **`riderkit/` changes only by the copy; the game-side changes are the ones §2 lists**, in your own files outside `riderkit/`. '
            'New items still show up by themselves: never name a kit item in your code.') if glue else (
            '- **Only `riderkit/` changes.** The Locker is data-driven, so the new items show up by themselves. If something doesn\'t, that\'s a gap in the glue from 3.2b: tell me what, and fix that glue so it reads the kit, rather than naming the new items.')
    glue_sec = f'\n\n{glue_body}' if glue else ''
    name = f'kit-drop-{VERSION.replace(".", "-")}.md'
    text = f"""# Swish Run — Rider Kit Drop {VERSION}

## Why
{why} The game runs kit {prev['version']}; this drop brings it to {VERSION}. It follows the rider kit protocol (3.2a): copy the changed files verbatim, check every file against the new manifest, {'make only the game-side changes in §2' if glue else 'no glue changes'}, no redesign.

## What's new
{chr(10).join(news) if news else '- Changes to the existing parts (shapes or colours); no new items.'}

## Rules
{COPY_RULES}
{only}
- No changes to the simulation, physics, gates, bots, checks, config defaults or the race skier.

## 1. {'Add or replace' if added else 'Replace'} these files in `riderkit/`

| File | Bytes | SHA-256 |
|---|---|---|
{table(changed)}
| `riderkit/MANIFEST.json` | {len(manifest().encode()):,} | `{sha(manifest().encode())}` |

The other kit files stay as they are; after the copy, every file must match the new `MANIFEST.json`.{glue_sec}

## Done when
- Every kit file matches `MANIFEST.json`, and `swish.locker.kit().version` is `{VERSION}`.
{items_done}- Triangles and meshes per rider match this table, in every pose:

{counts_table()}

- The race is unchanged: same hashes as the build before this drop, in Node.
- Report back: the SHA-256 values and fix rounds; any file outside `riderkit/` you had to touch, and why.

{VERIFY}

## The kit files (copy verbatim)

{chr(10).join(block(f) for f in changed + ['MANIFEST.json'])}"""
    open(os.path.join(OUTDIR, name), 'w').write(text)
    print('wrote', name, len(text), 'chars; changed:', ', '.join(changed))


def sent():
    os.makedirs(SENT, exist_ok=True)
    rec = json.loads(manifest()); rec['catalog'] = catalog_snapshot()
    open(os.path.join(SENT, f'{VERSION}.json'), 'w').write(json.dumps(rec, indent=2) + '\n')
    print('recorded release', VERSION, 'as sent')


write_manifest()
{'drop': drop, 'sent': sent}.get(sys.argv[1] if len(sys.argv) > 1 else '', first_handoff)()
