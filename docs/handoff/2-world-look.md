# Handoff: World look (pre-release graphics)

Status: 2026-12-08. Plan only. No world-look prompt written or sent. W0 and W1 are Claude's own work and haven't started.

## Paste this to start

```text
We're continuing the World look project for Swish Run: pre-release graphics for the world (snow, terrain, rocks, trees, background mountains, atmosphere), packages W0–W10.
Read AGENTS.md, then docs/handoff/2-world-look.md, then docs/world-look/README.md, docs/style-guide.md and docs/agent-playbook.md.
Start with W0: propose the fixed shot set (exact ?shot links) and the "before" captures, and ask me before running anything in the browser.
```

## Read first

1. `AGENTS.md`: working rules (Hebrew in chat, English in docs, ask before test runs, prompts self-contained).
2. `docs/world-look/README.md`: the plan. Gap list vs. the reference, packages W0–W10 with "done when", the visual lab tools, lessons from visual pass 2, open decisions.
3. `docs/style-guide.md`: the style rules every visual prompt must inline (the platform AI can't read `docs/`). §1 reference, §4 light and colour, §8 camera (pending W1).
4. `docs/agent-playbook.md`: how Claude drives the published build (`swish.*`), verifies builds, and when to ask the user.
5. `docs/automated-testing.md`: T0/T1 checks after a rendering-only package (hashes must stay identical), and the troubleshooting row about 30 FPS in the browser pane.
6. `docs/prompts-visuals/visual-pass-2-3.md` (the visual lab spec) and `visual-pass-2-4.md` (terrain relief readability): the closest earlier work.
7. `docs/map-building.md` rules 15–30: before W8 (natural edges) or W9 (terrain shaping).
8. `docs/queue.md` (read only here): section "World look prompts"; add each new `w<n>-*.md` there as `not run`.

## Where we are

- **Visual pass 2 is closed** (user, 2026-12-08). It ran 2.1–2.5: lighting presets (morning, midday, late afternoon; late afternoon is the default), the swish (clumps style, Claude's candidate B, verified 2026-12-04), the visual lab, and terrain relief shading (2.4, closed as superseded by world-look). All further world graphics go here. Characters and gear are a separate project (`docs/rider-look/`).
- **World look** was planned on 2026-12-07 from a side-by-side with *Lonely Mountains: Snow Riders*. The plan is in `world-look/README.md`. Nothing has been sent to the platform AI.
- The reference frames (`docs/screens/terrain-compare-2026-12-07/`) are **gitignored, local only** on the user's Mac. The README describes what they showed, in case they are gone.
- Camera work for W1 already has a known bug to fix (from bug 3): the camera loses the skier on walls (`cn20` canyon), and shot mode doesn't settle the camera after its skip. Details in the README under W1.
- The style guide now names Snow Riders as the main reference and marks §8 camera as pending W1 (updated 2026-12-08 during this handoff).

## Decisions (user-confirmed)

- 2026-12-02: tone is teens, flowing and fun, not childish (GDD §4). Not final graphics yet, but nothing should spoil the feel.
- 2026-12-02: style references Lonely Mountains: Downhill (main) and Grand Mountain Adventure (second); the user "really liked" Downhill. On 2026-12-07 Claude found the video the user sent was actually *Snow Riders* (same studio, a skiing game), which fits better; the user then planned the whole project on it. Style guide updated accordingly.
- 2026-12-02: visual prompts are their own track with their own numbering; world-look prompts live in `docs/world-look/` as `w<n>-<slug>.md`.
- 2026-12-03: visual tuning is done by Claude in the browser with the visual lab, not by recording-and-report rounds. Structural choices go to the AI as 2–3 variants behind one key.
- 2026-12-04: fixed 16:9 game frame on every screen (phase 1n).
- 2026-12-07: build in small, closable packages. Each one is verified and accepted before the next. A separate folder for this project.
- 2026-12-07 (after riding Wall lab): course edges should be huge mountain walls that turn the rider back, nets only in some places (W8).
- 2026-12-08: visual pass 2 closed; graphics continue in world-look.
- 2026-12-10: focus on competition-course maps (Skill Run, Full 2, Slalom generator courses). The course stays clean; rocks, new vegetation and other new shapes are graphics only, no collision, outside the playable corridor. Packages now carry a type in the README table: graphics (W0, W2–W6), camera (W1), world-building (W7–W10).
- 2026-12-13: camera framing C, high ~40° down (W1). Ground dressing (W5–W7) now comes before the background (W4).
- 2026-12-10: gameplay stays competition-style (like *Ski Challenge*), but the look follows *Grand Mountain Adventure 2*: the course is part of a landscape, a slope between mountains and trees, not a stadium. W10 = natural set pieces, no race props. W8 leans to natural edges (tree lines, rock, terrain), nets only at danger.

## Open questions (not decided)

- Do test maps (ladders, labs) stay plain, with only real maps dressed? (Likely yes after 2026-12-10; not confirmed.)
- W8 edges: the look is natural; what physically stops a rider at the edge (map bounds, rising terrain, edge trees as obstacles, a time penalty)?
- Where the live preview vs. Node camera gap (~90 px, bug 3) comes from.

## How we work on this topic

- **One package = one visible change.** Send, Claude verifies on the published build, the user looks, then accept / retune / roll back. The user explicitly asked for this after big prompts took long and drifted.
- **Rendering only.** Sim, physics, bots, checks keep identical hashes. After every package: `swish.checks()` and T1 (ask the user first).
- **Keys first, prompt second.** Every new look value is a `kind: cosmetic` key in Tune › Display › Visuals (use the exact glossary path). Claude tunes with `swish.visual.shot / sheet / perf`, then sends the user a `#visual=` trial link to ride. The AI then only sets the chosen values as defaults (like visual pass 2.5).
- **Structural questions as variants:** ask the AI for 2–3 versions behind one choice key, compare them in one contact sheet across the three presets, pick. The swish went dots → sheet → clumps this way; the AI's own default pick (sheet) was the worst.
- **Judge from the side-by-side, never from the AI's report.** The AI often reports more than it built, skips checks, or the user hasn't published yet. Check `swish.info()` first; ask for a publish if stale. Send a short follow-up message listing the unreported items.
- **Always all three presets.** Late afternoon is the palest for white effects; midday caps some multipliers.
- **FPS:** measure in the user's Chrome (Claude in Chrome). The app's browser pane locks at 30 FPS at its default size. Baseline is ~118–120 on high.
- **Contact sheets are small:** crop around the subject and zoom; whole-frame cells were too small to judge.
- Videos from the user (`.mov` screen recordings in `docs/screens/`): ffmpeg isn't installed, so extract frames with a small Swift script using AVFoundation `AVAssetImageGenerator` (args: video, out dir, step, max width), then crop the game area and downsize with `sips -c … --cropOffset …` and `sips -Z 1000`. The HUD TIME roughly matches video time. Prefer the lab over recordings for anything Claude can reproduce.
- **What the user liked / disliked (visuals):**
  - Disliked: grey "gravel" particles, blob/ellipse shadows, a character made of ellipses, a too-visible swish shadow, a sketch moodboard of flat SVGs ("cardboard", far from the game), thick trail lines, a laser-like red line across the course, everything cream/pale.
  - Liked: the faceted hip-high clumps swish ("felt much better"), warm-white late-afternoon snow, blue-violet shade, GS gates, Lonely Mountains' look.
  - The user prefers concrete game references over abstract mood. When the direction is unclear, show real games, not drawn sketches.
- Prompts must be self-contained, include the style summary, list new keys with ranges, demand identical hashes, and end with the standard "How to verify" section (`tuning-workflow.md`).

## Next steps

1. **W0, shot set.** Re-planned 2026-12-13 on Skill Run and Full 2 (8 frames S1–S8, × 3 presets, + perf), see README W0. **Captured 2026-12-13 on `phase-2f`** (user's yes): `docs/world-look/w0-shots.md`. Shots ride the scripted run on Built-in defaults via `ride: 'runLog'` (the user's live tuning differs). Steady ~108–110 FPS. Chrome blocks a second download from the page: bundle everything into one JSON download, build sheets locally with Swift. Done when: `docs/world-look/w0-shots.md` has the exact links and numbers and the "before" images are saved (in `docs/screens/world-look/before/`, local only, gitignored).
2. **W1, camera trial** (planned in detail 2026-12-13, README "W1 plan": step 1 lab trial of A/B/C with view-ahead and safe-box tables, then the user picks; step 2 prompt `w1-camera-aim.md`). **Step 1 done 2026-12-13** (README "W1 step 1 results"): Claude recommends C (high ~40°): rollers and berms readable, view ahead ≥ A; walls (`sb26` apex) lose the skier in B and C. **User picked C on 2026-12-13** (took the recommendation without riding). Next: the step 2 prompt `w1-camera-aim.md` (when the user asks), then the user rides C for speed feel. Three framings with `camHeight`, `camDist`, `camFov`, `camMinHeight`, `camLookTime`; measure seconds of view ahead on Tempo ladder; check the skier stays in a safe box on `cn20` (11.7 / 16.7 / 18.9 s), `sb26`, Berms. Send trial links. Done when: the user picks a framing; write it into `style-guide.md` §8. A prompt is likely needed for the aim fix and shot-mode camera settle.
3. **W2, palette and light**: lab pass done 2026-12-13 (README "W2 lab results"): first candidate sun −8; the user then preferred the stripe relief shader off with a front sun: **candidate W2c** = `reliefStrength`/`crestRim`/`groomLines` 0 + `sunAzimuthShift` 180 (good in late afternoon and morning, midday flat). The cream sunlit snow, shade tint, sky, nets and a per-preset sun need new keys (W2b prompt, not written). Was planned: existing keys first (whiter snow, stronger blue-violet shade, less saturated sky). Done when the W0 side-by-side shows clear sun/shade contrast in all presets and the gates and skier are still the most saturated things.
4. Then W3–W9 in the README order; ask the open questions above before W8.

## History in brief

- **2026-12-02, visual pass 1** (one big prompt): lighting, snow shading, thin trails, pose, GS gates, orange nets. A big step, but the swish looked like grey gravel and the rider like ellipses.
- **2026-12-02, style talk:** a flat SVG moodboard failed ("cardboard"); the user picked from a list of real games: Lonely Mountains: Downhill. `style-guide.md` written. Pass 2 and 3 kept separate (the AI cuts corners on merged prompts; harder to diagnose).
- **2026-12-03, passes 2.1–2.2:** the swish became the carve reward (turn load, streak). Recording rounds were slow; the 2.2 build dropped to 30 FPS (real: all particles drawn, 120 shadow decals).
- **2026-12-03, pass 2.3 visual lab:** Claude tuned alone; found the clumps look; FPS fixed. A false 30 FPS came from the app browser pane, not the game.
- **2026-12-03, 2.4 / 2.5:** 2.4 (terrain relief, written by another session) showed light alone can't show rollers. Claude once overwrote another session's 2.4 file by mistake and restored it from that transcript: check `git status` and existing files before writing a prompt number.
- **2026-12-04, phase 1n:** fixed 16:9 frame so every screen sees the same world.
- **2026-12-07, world look planning:** the comparison with Snow Riders, ten gaps, packages W0–W10.

## Source sessions

- "World look planning vs Lonely Mountains / Snow Riders" (2026-12-07, 33d0eeac)
- "Visual pass 2: the visual lab, swish tuning" (2026-12-02 to 12-04, b910f7f1)
- "Visual pass 1" (2026-12-02, 272899c0)
- "Screens and resolution, phase 1n" (2026-12-04 to 12-07, 91ecb37f)
- 2026-12-13: W1 + W2b published together and verified by Claude (`w2b`): camera C default, safe box passes, stripes off, sun per preset relative to the course (behind the rider). W2 tuning 1 (nets sat 0.4, midday sun 35°, whiter snow, blue-violet shade) approved by the user; prompt `world-look/w2c-light-defaults.md` (also fixes two checks), not run. Next: W2d feature markers (jump lip dye lines; README "Jump lips don't read"), then W3/W5.
