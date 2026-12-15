# Swish Run — Phase 2m: A Ski per Race Type

This prompt is self-contained. Build on the latest published build (phase 2l or later). Build label: `phase-2m`.

**One job:** every rider owns two ski types, **long** and **short**, and each course picks the type its race type calls for. A pole course (slalom) rides the short ski with a quick turn build-up; every other course keeps today's ski, the long one (giant slalom). On a course with no poles nothing changes: same hashes, tick for tick.

## Why
Phase 2j gave the turn a slow build-up (`steerRamp` 0.5 s): the force builds through the arc and the edge scrapes at the end. The user loves it on gate courses with long arcs. On pole courses (slalom: turns every 0.7–1.0 s, short taps of ~0.35 s) the user rode A/B links and preferred the old quick build-up (`steerRamp` 0.15 s) over 0.3 and 0.5. On a gate course (giant slalom style) the same A/B confirmed the opposite: the 0.5 s arc. Real racing works the same way: a slalom ski is short and turns at once, a GS ski is long and builds through the arc. So the ski follows the race type: like a real racer, every rider has a quiver of ski types and rides the one the course calls for.

## 1. Ski types and the race-type map

### 1.0 Ski types
A **ski type** is a named set of values for some physics keys, applied over the Rules base. This build supports two types. More types (for example a downhill ski) are added later as new rows, with no new mechanism.

| Ski type | Used on | `steerRamp` | `steerCarveCap` | `skidGrip` |
|---|---|---|---|---|
| **Long** (GS) | every course that is not a slalom course (today's defaults) | 0.5 s | 1.25 | 17 |
| **Short** (slalom) | a slalom course (below) | **0.15 s** | 1.25 | 17 |

Only `steerRamp` differs. Every other key is the same for both types. The long ski holds no overrides: it is the Rules base as it is today.

**Race type → ski type map** (one fixed table in the Rules layer, shown in Tune › Rules, read-only in this build):

| Race type | Ski type |
|---|---|
| `slalom` | short |
| `gs` | long |

The course gives a race type (§1.1), the map gives the ski type, the ski type gives the values. Code must go through this table, never through `if slalom` checks spread around, so a new race type or ski type is a new row.

### 1.1 Which race type a course has
- **A slalom course is a course where every turn marker is a pole** (no gate anywhere). Generated courses: `style=poles`, or `style=auto` when every stage resolves to poles (each stage with `t` ≤ 1.0 s). A course that mixes gates and poles (for example the Tempo ladder under `auto`, where only the last stage has poles) is **not** a slalom course: GS ski, today's hashes.
- Every hand-built map (Turn lab, Wall lab, Slalom ladder, Berms, Rollers, Kicker lab, Load and Speed ladders, terrain-generator courses, …) has gates or no markers: **GS ski, nothing changes.**
- A map may carry an optional field `race`: `"slalom"` or `"gs"`, which overrides the rule above (for future hand-built maps). Canonical form: leave it out when it is not set. Leaving it out must not change any map hash.
- **The player never picks the ski type.** No menu, no setting. Every rider (character) owns both types. A Locker/shop ski item stays cosmetic and never changes physics (if a cosmetic ski item exists in this build, wearing it must not change a ride hash).

### 1.2 Where the short ski's value lives (the Ski layer)
- New key **`shortSkiSteerRamp`**, default **0.15 s**, same range as `steerRamp` (0 to 1.0 s), layer `ski`. Show it in **Tune › Rules** in a new **Skis** section: the race-type map, then per ski type its values (long: "= Rules base"; short: `shortSkiSteerRamp`, labelled "Turn build-up, short ski", with "Reset to default"). Rename the label of `steerRamp` to say it is the long ski's (the base). Existing key names don't change.
- On a course whose ski type is short, the sim uses `shortSkiSteerRamp` in place of `steerRamp`; on the long ski it uses `steerRamp`, as today. That is the only place a ski type acts in this build.
- **Overlays:** each key keeps acting on its own ski. An overlay or trial link with `steerRamp` changes only GS courses; one with `shortSkiSteerRamp` changes only short-ski courses. A pasted config or **My current tuning** with neither key changes nothing.
- **Characters keep their multipliers on top**, applied after the ski type exactly as today after the clamp: Orange `steerRamp` ×2 → 1.0 s on GS, **0.3 s on the short ski**; Purple ×0.5 → 0.25 s on GS, **0.075 s on the short ski**. Base, Green, Yellow and Teal: 0.5 / 0.15. Environments don't touch the ramp.
- **Dev override, for tests only:** `swish.simulate({…, ski: 'auto' | 'short' | 'long'})`, the same field in `swish.scriptedRun` and in run specs (`ski`, default `auto`), and the URL param `ski=short|long`, which works **only with `dev`**. Default `auto` = the race type of §1.1 through the race-type map. Not in any player UI.

## 2. Show it everywhere a ride is described
- Every export's `context` block gets **`ski`**: `{ "race": "slalom" | "gs", "type": "short" | "long", "source": "course: all poles" | "course: has gates" | "map race field" | "dev override", "steerRamp": <effective value after the character multiplier> }`.
- Run log, bot reports (per cell), `swishRun` results (per cell), `swish.v2.describe` (the course card: "Slalom · short ski" / "GS · long ski"), the run summary in `swish.simulate` and `swish.scriptedRun`.
- In the game, one small line on the course's start card: "Short ski" or "Long ski". No other HUD change.
- `configHash`: the new key enters the config like any other key, so the Built-in defaults hash moves. Report the old and the new value.

## 3. Don't change
- Physics code beyond picking the ramp per course; every other key and its default; GS courses tick for tick.
- Maps, map hashes, course generation, spawns, scripted-line planning rules, bot logic.
- Visuals, audio, the swish and spray, cameras.

## 4. Checks
New check group **"Ski per race type"** in `swish.checks()`:
1. GS courses unchanged: Turn lab p14 v17 hold 1 s, Slalom ladder v20-r20 scripted run, Berms f18-30 scripted run, a Tempo-ladder run under `auto` (mixed gates and poles): each gives the same final hash as on the previous build, and `context.ski.type` is `long`.
2. **Slalom course = old ride with a ramp overlay:** the generated course `gen=slalom&v=20&t=0.8&m=1&w=4.5&n=10&style=poles&slope=auto` (scripted run) with no overlay gives the same final hash as the previous build with overlay `{"steerRamp": 0.15}`. Same for `style=auto` on that spec (all poles). `context.ski.type` is `short`.
3. Overlay scope: on the course of check 2, overlay `{"steerRamp": 0.7}` gives the same hash as no overlay; overlay `{"shortSkiSteerRamp": 0.5}` gives the same hash as the previous build with no overlay. On Turn lab, `{"shortSkiSteerRamp": 0.5}` changes nothing.
4. Characters: on the course of check 2, Orange's effective ramp is 0.3 and Purple's 0.075 (read from `context.ski.steerRamp`), and Orange's ride equals the previous build's Orange ride with `{"steerRamp": 0.15}`.
5. Dev override: `ski: 'long'` on the course of check 2 gives the same hash as the previous build with no overlay; `ski: 'short'` on Turn lab gives the previous build's hash with `{"steerRamp": 0.15}`.
6. `race` field: the check-2 course loaded with `race: "gs"` equals check 5's long-ski ride; a map without the field keeps its hash.

**Existing checks on pole courses** (the phase 2e poles checks and any other check that rides an all-pole course with no overlay) now ride the short ski. Keep each check's meaning: if it compares to a stored reference hash or value, re-record it on the short ski. List every check you changed: name, old hash, new hash. The bot baseline has no all-pole course, so it must not move; say so.

## Out of scope
- Per-character ski values (a rider whose short ski differs from another's), more ski types, editing the race-type map in Tune.
- Other per-ski differences (a GS ski more stable at speed, a tighter slalom carve): not decided.
- Downhill / super-G skis, a ski choice for the player.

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

For this prompt:
- the six checks of §4 in Node, plus one `verify_game_runtime` look at Tune › Rules (both ramp keys with their labels and defaults) and at the start card of a pole course and a gate course;
- simCode will change; report before and after, and the old and new `configHash` of Built-in defaults.
