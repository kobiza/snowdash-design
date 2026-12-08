# Swish Run — Visual Pass 3.1: LED Skis (a rare ski in the Locker)

## Context
This follows **Visual Pass 3.0** ("The Locker"), which you built just before this: the character rig, the gear registry, the Locker screen and the `swish.locker` API. Run this on top of it.

I want a **rare ski with LEDs**: a glowing light strip at the tail. Later, in the race, it will leave a light trail behind the rider, as a status item other players see on ghosts and in the leaderboard. **This pass only adds the ski to the Locker. Don't build the trail.**

One job: one new item in the gear registry, plus one cosmetic key.

## Rules
- **Rendering only.** No changes to the simulation, physics, gates, bots, checks, config defaults or the race skier. Determinism and replay must stay identical, with identical hashes.
- Same style as 3.0: faceted low-poly, flat shading, no textures, no outlines.
- Add it as **one registry entry**, the way 3.0 says new items are added. If that isn't possible, tell me what stopped it: that's a gap in the 3.0 registry, and I want to know about it.

## 1. The `led` ski
- A new `skis` option: id `led`, label "LED". The shape is the all-mountain ski (`allmtn`: medium width, raised tip, about 1.65 m, solid, lighter top sheet).
- **Lights:** a glowing strip across the tail, plus thin glowing lines along both edges over the back third of the ski. They're geometry, not textures.
- **The light is a bright unlit colour:** it ignores the scene lighting, so it reads as light in all three presets (morning, midday, late afternoon), in the sun and in the shade. **No bloom or other postfx.**
- **3 colourways, all `rare`:** cyan light, lime light, magenta light, each on a dark ski body. Never the gate red or blue.
- It fits every body through the `ski.L` / `ski.R` sockets, like the other skis.

## 2. Tail points for the future trail
Give every ski (all options, not only `led`) a named point at the tail centre on the snow: `ski.L.tail` and `ski.R.tail`. The race trail will start from them later. Show them only in a dev overlay, if you have one.

## 3. New config key
| Key | Label | Range | Default | Unit | `kind` | Where |
|---|---|---|---|---|---|---|
| `ledGlow` | LED brightness | 0–2 | 1 | × | cosmetic | Tune › Display › Visuals |

0 turns the lights off (the strip shows as the dark ski colour), and 2 is the brightest. Add the key to the UI glossary.

## Out of scope
The light trail, any race use of the new rig, the other gear, unlocks, sound.

## Done when
- The `led` ski shows up in the Locker's skis row with 3 `rare` colourways, and in `swish.locker.items()` with its triangle count.
- `swish.locker.sheet({slot: "skis"})` shows it next to the other skis.
- The lights read as light in all three presets, in the sun and in the shade, and `ledGlow` changes their brightness (0 = off).
- It fits all three bodies, from every Locker view.
- The race is unchanged (same hashes as the build before this pass, in Node).
- Report back:
  - whether the item went in as a single registry entry, and if not, why
  - its triangle count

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
