# Swish Run — Visual Pass 3.2c: Create Rider in the Locker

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
1. **Body:** Man / Woman. Picking one calls `newRider(body, { skin, hair, face })` with what was picked so far, so the rider wears that body's **starter outfit** (`STARTER`). Camera: Three-quarter.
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
- `setupState()` returns `{ step, body, loadout }` while the steps are open, else `null`.
- `selected()` returns `{ rider, name, loadout }` for the selected rider.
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
