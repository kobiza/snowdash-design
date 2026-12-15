# Swish Run — World look W2e: middle camera framing, a contact shadow and a clear landing puff

This prompt is self-contained. Build on the latest published build (`bug-10`, or `phase-2n` if bug 10 isn't published yet). Build label: **`w2e`**. Display only: no physics change, and every map, ride and sim hash stays the same.

## Why
- **Camera:** the user rode three framings on a winding slalom and picked the middle one ("felt the most right"). Today's framing sees too far ahead and makes the rider small. A shot check (Claude, `phase-2k`) shows the middle framing keeps the next 2–3 gate pairs in view, keeps the landing in view during a 2.4 s flight, and makes the rider about 20% larger.
- **Air:** on a big jump (Jumps & landings `b24-22`: takeoff at t 2.12, landing at 4.53, 20–23 m/s), the sun shadow is today's only height cue. It drifts sideways, left at midday and right in the morning, and late in the day it is small and far off. The camera rises with the rider, so the air frame looks almost the same as the snow frame. Games read height with a soft shadow straight below the rider that shrinks and fades as the rider rises.
- **Touchdown:** the landing should read as an event. Today the frame just after touchdown shows no clear puff.

## 1. Camera defaults (the middle framing)
Change these defaults. Every other camera key stays as it is.

| Key | Old | New |
|---|---|---|
| `camHeight` | 12 | 9 |
| `camDist` | 8 | 7.5 |
| `camMinHeight` | 8 | 6.5 |
| `camMinDist` | 6 | 5.5 |

- The "Camera safe box" check group must pass with the new defaults. If any of its expected values are written in terms of the old defaults, update them to the new ones; the safe box rules themselves don't change.
- A saved tuning or trial link that sets these keys still wins over the defaults, as for every key.

## 2. Contact shadow (new)
A soft dark shape on the snow **straight below** the rider: a vertical drop onto the sim's snow surface, not along the sun. It is drawn in addition to the sun shadow, in every light preset and at every quality level.
- **Shape:** an ellipse lying on the snow, oriented to the surface (follows its slope), long axis along the skis, soft edge (radial falloff, no hard rim).
- **On the snow** (height above the surface ≈ 0) it sits under the skis and is subtle. It mostly adds contact, and must not look like a black hole.
- **In the air** it stays at the same point under the rider, **fades and spreads** as the height grows, and is gone at `contactShadowFade`. Height = the rider's height above the snow surface directly below, from the sim (not the camera).
- It doesn't draw over gates, poles or nets. It may draw over trails and spray.

New keys (Visual lab, group Visuals; also in `swish.visual.keys()` and the glossary):

| Key | Default | Range | What |
|---|---|---|---|
| `contactShadow` | 0.45 | 0–1 | Opacity at the centre when on the snow (0 = off) |
| `contactShadowSize` | 1.3 | 0.3–4 | Length of the ellipse on the snow, m (width = 0.45 × length) |
| `contactShadowFade` | 6 | 1–20 | Height above the snow where it is gone, m |
| `contactShadowGrow` | 1.8 | 1–4 | Size factor at the fade height (it grows linearly with height) |

Opacity with height h: `contactShadow × (1 − h / contactShadowFade)²`, clamped at 0. Size: `contactShadowSize × (1 + (contactShadowGrow − 1) × min(h / contactShadowFade, 1))`.

## 3. Landing puff
At each touchdown (the sim's `landed` event), a burst of snow at the skis that is easy to see from the chase camera, scaled by impact:
- Size and particle count grow with the landing impact (the value the run log already records as `impact`). A soft landing gives a small puff, and a hard landing gives a big one.
- It is visible for 0.3–0.6 s, then settles.
- `landPuff` (existing) stays the master strength. Add `landPuffSize` (default 1, range 0.2–3), the overall size factor.
- On `b24-22` (default scripted ride, impact ≈ 2.2), a shot 0.1 s after `landed` shows the puff covering at least 1.5% of a 640 × 400 frame.

## 4. Camera readout in shots
`swish.visual.shot(...).context` gets `camera: {fov, height, dist, pitchDeg}`, the values actually used for that frame. These are the camera's height and distance above and behind the rider, after speed effects and smoothing. No API reads them back today.

## 5. Check group "Air cues (w2e)"
1. The defaults of the 4 camera keys and the 5 new keys equal the tables above.
2. On Jumps & landings `b24-22`, default scripted ride, midday:
   - at t 1.8 (on the snow) and at t 3.3 (in the air), the contact shadow's centre is within 0.15 m of the rider's vertical drop onto the snow;
   - its opacity at t 3.3 is below its opacity at t 1.8, following the formula.
3. A shot at `landed` + 0.1 s on that ride: the puff covers at least 1.5% of a 640 × 400 frame.
4. With `contactShadow` 0, `landPuffSize` 1 and the 4 old camera values, a shot equals the `phase-2n` image for the same ride and tick (pixel-identical, or the same hash if shots are hashed).
5. Sim and ride hashes are unchanged: the 7 level map hashes, plus one scripted ride on `b24-22` and one on `v2-slalom`, give the same final hash as before.
6. `context.camera` exists, and on that ride at t 6.7 its `height` and `dist` are at or below the new resting values (`camHeight` 9, `camDist` 7.5) plus speed effects.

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
