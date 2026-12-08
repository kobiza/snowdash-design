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

## Previewing changes
The browser caches the kit's modules, so an edited kit can show the old look. To preview, copy `kit/` to a fresh folder with a timestamp in its name and point the page's imports at it.
