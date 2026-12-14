# Swish Run — Phase 2h: "Kicker lab", Kickers You Can See

This prompt is self-contained. Build on the latest published build (`phase-2g` if it is published, else the latest one). Build label: **`phase-2h`**.

**One job: a new test map, Kicker lab, with four kickers side by side.** One is built the way real kickers should be; three change one thing each, back toward today's shape. No physics, HUD, camera, display, bot or other map change. No marks, lines or other drawing on the kickers: this map is the "before" picture for later visual work.

## Why
- **Players can't see where the jump is.** On Skill Run the lip is a soft 6° kink after a 14–16° in-run, so it doesn't show. The edge the eye sees is the end of the deck (the knuckle), well past the real takeoff. A player who times the pop on that edge is late.
- **A full-width hop reads as terrain, not a jump.** Skill Run's kicker and the Jumps & landings hops (`h…`) span the whole course: no side faces, white on white. The narrow big-air ramps (`b…`) with shaded side faces read better.
- **The rule we want to prove:** a clear lip that kicks up well above the in-run, ends sharply, and has the snow fall away right after it, so **the first visible edge is the takeoff**. This map measures whether that shape reads better, with no extra marks, and gives the later visual work a fixed bench.

## The map
- Map id **`kicker-lab`**, name **"Kicker lab"**, `kind` `test`, in the test maps list.
- **Four segments**, each with its own spawn, side by side or in a row, like the other test ladders. Each spawn starts at the start of its in-run at **18 m/s, heading 0** (straight down). The clean-start rule applies: the first input only starts the run.
- Course width **≥ 40 m** between the side fences in every segment. The fences are the course edge.

### The reference kicker K
| Part | Shape |
|---|---|
| **In-run** | Straight, **2.5–3 s** at 18 m/s (~45–55 m), **no gate**, nothing else on it. Calibrate its pitch (about 10°) so the scripted rider, spawned at 18 m/s and riding the technique below, reaches the lip at **18 ± 0.3 m/s**. Report the pitch |
| **Lip** | Kicks up **+12° relative to the in-run** (about 2° above horizontal on a 10° in-run). The ramp rises in a smooth transition, then **ends sharply** |
| **Step-down deck** | Right after the lip the snow falls away to a deck **0.5–0.8 m below the lip**. The face between them is at most **35°** steep |
| **Deck, knuckle, landing** | A flat deck, a rounded knuckle, then a **straight landing of 30–35°**, a concave foot and a run-out back to the in-run's pitch |
| **Width** | The kicker (in-run ramp, lip, deck, knuckle, landing) is **~10 m wide**, with **side faces of 30–35°** that catch the light |
| **Bypass** | A lane **≥ 6 m wide on each side**, on the snow, with no air, that goes around the kicker and joins the run-out below the landing's foot. No bypass slope steeper than 20° |

**Calibration (one design speed, 18 m/s).** Distance grows with v², so build the deck and landing for this one speed:
- At **18 m/s with a pop** at the lip, the rider lands **inside the straight part of the landing**, not at the knuckle, with a **perfect** grade.
- At **15.3 m/s (−15%)**, landing on the deck or the knuckle is allowed (a hard landing), but an **absorbed** landing (crouched ≥ 0.15 s before touchdown) never crashes.
- At **20.7 m/s (+15%)**, an absorbed landing still lands on the straight landing and never crashes.
- Landing grades are by impact (speed into the snow): perfect ≤ 3.0 m/s, good ≤ 5.5 m/s. A crash happens above 8.5 standing, or above 12.3 crouched.
- The flight at design speed lasts about **1.2–1.5 s**, long enough to judge from the camera. If the calibrated K flies less than 1.0 s, say so and ask.

### The four segments
Each B segment changes **one thing** relative to K, or the stated set for B-today. Everything else stays K's. Recalibrate only what the change forces (the deck and landing distances), so 18 m/s with a pop still lands perfect, and keep the ±15% rule.

| Segment | Label | Change from K |
|---|---|---|
| **`k18-a`** | "18 m/s · clear lip" | None: this is K |
| **`k18-soft`** | "18 m/s · soft lip" | A **soft lip**: only **~+4°** relative to the in-run, reached over a **long transition (~15 m)**. The control: today's kind of lip |
| **`k18-full`** | "18 m/s · full width" | The kicker spans the course **from fence to fence**, with **rounded ends** that ease down to the fences over 4–6 m, so the lip shows in silhouette against them. No bypass |
| **`k18-today`** | "18 m/s · today's shape" | Soft lip (as `k18-soft`) **+ deck level with the lip** (no step-down) **+ full width with plain, unshaped ends** (fence to fence, like Skill Run's kicker) |

### Map rules (firm)
1. **No drop anywhere a rider can reach** steeper than **20° counting the base slope**, with three exceptions: the landings (30–35°), the step-down face between the lip and the deck (≤ 35°, ≤ 0.8 m high), and the kicker's side faces (≤ 35°). A rider who rolls off the lip or a side face slowly just drops a little and never crashes. Measure on the sim's terrain. The side fences are the course edge and are exempt.
2. **Smooth joints:** slope changes over ≥ 15 m outside the kicker itself. No bump launches a rider anywhere except the lip.
3. **The snow you see is the snow you ride:** drawn snow within **3 cm** of the sim's surface on the whole playable area. Watch the concave parts: the foot of each landing, and the bottom of each step-down face and side face.
4. **Freeze the geometry:** slopes are fixed in the map, so a config change never moves the terrain.

### The scripted rider's technique on a kicker
- Stand on the in-run, or tuck if it needs the speed.
- **Crouch about 0.5 s before the lip.**
- **Release at the lip.** A full pop comes from a release up to ~0.12 s before or after the skis leave the snow.
- **Crouch again from the top of the arc**, at least 0.15 s before touchdown, and hold through the landing.

## Feature list in the map export
`swish.exportMap('kicker-lab')` gets a `features` list. If the export already has one (phase 2g added it for Full 3), use the same format.
- Each entry has `id`, `type`, `section` (here: the segment id), and key points as distance and z along the segment.
- One entry per kicker, `type: "kicker"`:
  - `lip`: where the sim's own lip-takeoff logic places the lip (the point that code uses, not a point on the drawing);
  - `knuckle`: where the deck ends and the landing begins;
  - `landingStart`;
  - `x0` / `x1`: the lip's lateral extent;
  - `lipDeg` and `inrunDeg`: the slope just after and just before the lip;
  - `full`: true if the kicker spans the course from fence to fence.
- The list must not change any map hash.

## Map card
- **Question:** "Does a kicker read better when its lip is clear, its deck steps down, and it stands narrower than the course?"
- **How to use:** "Ride each kicker at its speed. Pop at the lip, land crouched. Notice where you think the jump starts."
- **Look for:** "On the clear lip, the first edge you see is where you take off. On today's shape, the edge you see is past the takeoff."

## Acceptance (relative checks on your machine; report every item)
1. **Nothing else moved:** every other map keeps its hash (Full 1, Full 2, Full 3 if built, Jumps & landings included). These keep the same final hash: Slalom ladder `v20-r20` scripted, Turn lab `p14` straight, Wall lab `ch20` (no keys, σ 1), the Full 1 and Full 2 scripted rides.
2. **Calibration per segment:** in-run pitch, lip angle, step-down height (0 on `k18-today`), deck length, landing angle and length, and the scripted rider's lip speed from an 18 m/s spawn.
3. **Rides per segment**, with the technique above, at lip speeds of **15.3 / 18 / 20.7 m/s** (set them with the spawn speed). Also, at 18 m/s:
   - no pop (crouch held through the lip);
   - **standing at touchdown** (no crouch before landing).

   Per ride: touchdown place (deck / knuckle / landing), impact, grade, air time, the greatest height above the snow directly below, exit speed.

   Expected:
   - no crash on any absorbed landing;
   - 18 m/s with a pop lands perfect on the straight landing;
   - report whether the standing landing crashes (allowed, as on the big-air jumps).
4. **Takeoff at the lip:** for every ride in item 3, the distance along the segment between the listed `lip` and the skis leaving the snow (`leftTick`, not the takeoff event, which fires 0.12 s later). Target ≤ **0.3 m**.
5. **Bypass:** on `k18-a` and `k18-soft`, the scripted rider at 18 m/s riding the bypass instead of the kicker. Report the time from the spawn to a fixed point in the run-out, next to the 18 m/s jump ride's time to the same point. On a test map the bypass doesn't need to be slower; report it either way.
6. **Rule 1 and rule 3:** per segment, the steepest fall, listing the step-down face, side faces and landing separately; the largest drawn-snow gap and where it is.
7. **Feature list:** the `features` export for all four kickers.
8. **Stills (shot mode).** Per segment, on the 18 m/s ride with a pop, using `camHeight` 12, `camDist` 8, `camLookTime` 0.3 as a shot-only overlay:
   - one at **1.0 s before the skis leave the snow**;
   - one **in mid-air**.

   That makes 8 stills, with no marks or lines added.

**Stop there and report.** Claude then checks the build, and the visual work uses this map for its "before" shots.

## Out of scope
- Any mark, dye line, marker, shadow, trail, pose, camera or sound change: they come later, judged on this map.
- Physics, bots, other maps, Skill Run's and Full 2's kickers.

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

For this prompt: everything is in Node, plus the eight shot-mode stills. Use `verify_game_runtime` only to check that "Kicker lab" shows in the test maps list and that each of its four segments starts.

## After publish (Claude, not the AI)
- `swish.checks()`, lip-to-takeoff and the ±15% landings on the published build, and the bypass times.
- From the race camera, with no marks: does the clear lip read better than the soft one, and narrow better than full width? Can you tell the rider is in the air?
- The World look session takes its "before" shots here, then runs the lip-mark and air-cue work on this map.
