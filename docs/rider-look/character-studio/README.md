# Character Studio and the rider kit hand-off

The Character Studio (`index.html`) is where we build and check riders. The rider kit (`kit/`) is the code behind it, and the game runs the same files. Gameix copies the kit verbatim into `riderkit/`, so what we see here is what the game shows.

## Files
| File | What it is |
|---|---|
| `kit/math.js`, `kit/paint.js`, `kit/parts.js` | Geometry helpers, colours and prints, body parts and gear meshes |
| `kit/catalog.js` | Slots, options, colourways, suits, starter outfits, example riders, `allowed` and `fitBody` rules |
| `kit/rider.js` | `buildRider(look, pose)`, poses, hashes, stats, loadout in and out, `KIT` and `KIT_VERSION` |
| `kit/rider.d.ts` | Types of the public API |
| `kit/MANIFEST.json` | Generated: kit version, bytes and SHA-256 of every file |
| `reference-hashes.json`, `reference-counts.json` | `riderHash` and triangle/mesh counts of every example rider in every pose: the game must match them |
| `make-handoff.py` | Writes the hand-off prompts |

## The protocol with Gameix (holds for every kit prompt)
1. `riderkit/` is ours. Gameix copies files byte for byte and never edits them; game code imports the kit API only.
2. The Locker is data-driven: slots, options, colourways, suits and the Character/Gear grouping all come from `catalogItems()`, `SUITS`, `STARTER` and `allowed`. A new item in `catalog.js` shows up in the Locker with no UI change.
3. Proof: Gameix reports the SHA-256 of every file (must equal `MANIFEST.json`), `KIT_VERSION`, and `swish.locker.hashes()` (must equal `reference-hashes.json`).
4. A kit prompt never changes the simulation, physics or race hashes.
5. **No final newline.** Gameix's file tools trim the last newline of every file (found in 3.2a). The game keeps its files that way, so `make-handoff.py` hashes each file without its final newline (the repo files keep theirs). Don't "fix" this on either side.
6. **One allowed exception (3.2b):** Gameix imports `GEAR` from `riderkit/catalog.js`, only for each slot's `label` and `group`, with the type declaration in its own file. Kit to-do for the next feature drop (R2, 1.1.0): export slot labels from `rider.js` (for example `slotLabel` in `catalogItems()`), then the game switches to it.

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
- **Published copy:** the studio is also a claude.ai artifact (link in `../character-system.md`). The current one belongs to the old Claude account. To publish from a new account, publish `index.html` as the page with the five `kit/*.js` files as supporting files at the same paths (`kit/math.js` and so on), then update the link in `character-system.md`. `index.html` starts with `<title>` and has no doctype on purpose (the artifact host adds the skeleton).
- `make-handoff.py drop` needs `node` (it reads the catalogue with it for the "What's new" list).

## Previewing changes
The browser caches the kit's modules, so an edited kit can show the old look. To preview, copy `kit/` to a fresh folder with a timestamp in its name and point the page's imports at it. In December 2026 two elbow fixes were "checked" on a stale cached kit and looked fine while the real kit had got worse; always confirm a fix on a fresh load.
