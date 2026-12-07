# Question for the platform AI: how do we hand over the rider kit without losing anything?

Not a build prompt. Send it now (visual pass 3.0 may still be running; the question asks about that too). Not tracked in `queue.md` (that file lists build prompts only). Background: we built the riders ourselves in the Character Studio (`character-studio/index.html`, artifact v10): 8 riders, printed suits drawn by a pattern shader, 6 ski shapes, 3 goggle shapes. The plan is to hand the builder code to the game **verbatim**, with geometry hashes and side-by-side shots as the lossless check. This question finds out what the platform can take.

---

**A question only: don't change any code, don't build, and don't re-run anything to answer it.**

We built the rider models ourselves, outside the game: a single three.js module (about 45–50 KB of plain JavaScript, no dependencies other than `three`). It has a gear catalogue as data, 8 preset riders, the part builders (faceted low-poly, vertex colours, flat shading), and a small pattern shader. The shader is a `MeshStandardMaterial` clone with `onBeforeCompile`: it adds two vertex attributes (`pmask`, `bpos`) and a GLSL function that draws prints like flames, zebra and camo. It uses `fwidth`, so it needs WebGL2 (or standard derivatives).

We want to put it into the game **exactly as written**: same geometry, same colours, same look. You would wire it in, not redesign it. Before we write that prompt, please answer:

1. **Getting the code to you.**
   - Can a single prompt carry about 50 KB of code that you copy into a file word for word? What is the practical limit before you start summarising, shortening or rewriting it?
   - If 50 KB is too much, which works better: two prompts (data first, builders second), or a file you fetch from a public URL (for example a GitHub gist)? Can you fetch a URL at all?
   - Can you guarantee a byte-for-byte copy? If not, what changes do you usually make on your own (formatting, TypeScript conversion, renaming, "fixes")? How do we stop them?
2. **The three.js setup in the game.**
   - The exact `three` version.
   - WebGL1 or WebGL2.
   - The renderer settings: colour management / output colour space, tone mapping and exposure, shadow map type.
   - Is the project TypeScript with strict checks? Would a plain `.js` module with no types pass `npm run check` as it is, or do we need a `.d.ts` file, or `// @ts-nocheck`?
   - Do you allow `onBeforeCompile` shader patches on standard materials, and custom vertex attributes on geometry? Anything in your pipeline (postfx, custom shadow or depth materials, material overrides, instancing) that would break or ignore them?
3. **Visual pass 3.0 (the Locker).**
   - What is its status: still running, finished, or published?
   - If it's built: how is it structured? Name the files, the gear registry format, how the Locker screen gets a rider model, and what `swish.locker` exposes.
   - Which parts would stay if we swap in our builders (screen, camera, light presets, API, loadout JSON), and which would go?
   - Is there anything in 3.0 that our module would conflict with?
4. **Checking the copy.** We plan to compute a hash of each rider's geometry (positions and colours of every mesh, in build order) and a triangle count, and ask the game to return the same numbers through `swish.locker`.
   - Is that practical on your side?
   - Would the same JS produce bit-identical `Float32Array`s in the game (same `three` version), or do you know of anything that would change them (bundler minification of numbers, a different `three` build)?
5. **Later, in the race (just tell us what you'd need; don't plan it yet).**
   - Our builder currently makes a static rider in a fixed pose, with each body part as its own mesh.
   - For the race we'd add a `pose(rider, params)` call that moves the part transforms every frame (carve lean, crouch, air).
   - What per-frame inputs from the sim are available for that (edge angle, crouch, speed, airborne, turn direction)?
   - Is there a frame budget for the rider (draw calls, ms)?

Please answer point by point, short and concrete. Say "I don't know" where you don't know rather than guessing.

---

## Step 2 (for Claude, when the user pastes the answer)
Go through it with the user (in Hebrew) and settle the hand-off plan:
- **Transport:** one prompt, two prompts, or a URL.
- **Format:** plain JS as is, or with the minimum the project needs (a `.d.ts` file or `// @ts-nocheck`). Never a rewrite.
- **Renderer differences** that will change the look (colour space, tone mapping, shadows): decide whether to match the studio to the game, or the game's Locker to the studio, so the side-by-side shots are fair.
- **What of 3.0 stays.**

Then:
- Extract the kit from the studio into a standalone module.
- Add `swish-run.rider-hash/v1` (geometry hash plus triangle count per preset rider) to both the studio and the prompt.
- Write `visual-pass-3-2` (or whatever number is next) with the standard How to verify section.
- Add it to `queue.md` as `not run`.

## Answer summary (received 2026-12-07)
- **Transport:**
  - It retypes code rather than pasting bytes, so it can't promise a byte-for-byte copy. It can prove one: we give the SHA-256 of each file (LF line endings, say whether there is a final newline), it hashes what it wrote and fixes only the lines that differ.
  - Split the code into 2–4 files of 12–20 KB.
  - A URL is no good as the source (the page tool returns converted text). A raw gist is useful only as a reference.
  - It changes things on its own unless told not to: converts to TS, adds header comments, reformats, renames, "fixes" code, splits files. Say "Copy verbatim… report SHA-256", and put glue in separate files.
- **three:**
  - Version 0.184.0, WebGL2 only.
  - Default colour management, sRGB output.
  - `NeutralToneMapping`, with per-preset exposure.
  - `PCFShadowMap`.
  - Locker lights: sun π, hemisphere π × 0.5, from the shared lighting presets.
  - The 3.0 rider uses flat Lambert.
  - The race adds a full-screen colour-grade quad and fog. The Locker has neither.
- **TypeScript:**
  - `strict`, `allowJs: false`. Plain `.js` builds fine.
  - Importing it from `.ts` needs a `.d.ts` next to it (declare only the exports used).
- **onBeforeCompile and custom attributes:** both are allowed (the game already patches snow, gates, toon look and swish). No `overrideMaterial`, no custom depth materials, no EffectComposer. Set `customProgramCacheKey` if the GLSL differs between materials.
- **3.0 is finished and in the code.**
  - **Keep:**
    - `stage.ts`, `screen.ts` (gear rows fed from the new catalogue), `core.ts`, `shots.ts`
    - `ui/lockerlink.ts`, `locker.css`
    - the `swish.locker` API (`open, close, items, riders, rider, equip, loadout, setLoadout, reset, shot, sheet, stats`)
  - **Replace:**
    - `gear.ts`, `bodies.ts`, `geo.ts`
    - the presets in `riders.ts`
    - `rig.ts` (`RiderBuild`: `root, body, loadout, setPose, pose, update(dt), headCenter, itemTriangles`)
  - **Loadout:** `swish-run.loadout/v1` = `{format, body, items: {slot: {id, colorway}}}`.
  - **The UI glossary check** lists the 3.0 gear names and must be updated.
  - **The 3.0 style rules conflict:**
    - "flat colour, no textures" rules out the pattern shader;
    - the white/red/blue colour rule may clash with the new riders. It doesn't know whether a check enforces it.
- **Geometry hash:**
  - Practical as `swish.locker.hash(rider)`. esbuild keeps number literals exact.
  - `Math.sin/cos/atan2/pow` can differ in the last bit between browsers and machines. Compute the reference in the same browser, or hash values rounded to about 1e-5.
- **Race inputs (for the posable rig later):**
  - The sim gives `mode`, `crouch`, `crouchTime`, `speed`, `vx/vz`, `heading`, `latAcc`, `carve`, `slip`, `edgeLoad`, `gripNow`, `loadN`, `crossTilt`, `terrainClass`, the ground normal and the turn input.
  - The existing pose driver already smooths these into channels: `crouch, tuck, lean, angulation, brace, twist, air, extend, absorb, surge, crashed, chatter, load`.
  - There is no explicit edge angle and no written frame budget (measure with `swish.locker.stats` and the visual lab).
