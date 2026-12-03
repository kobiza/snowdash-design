# Swish Run — Phase 1h: Menus, Pause and Run Start

## Why
The game now has many dev tools, and using them is getting in the way of playing:
- **The map screen cells are hard to read.** A Slalom ladder cell currently shows something like this:
  ```
  C
  1
  margin ×2.86 · R 28 / limit 9.8 m · 4.6°
  centre R 17.42 (×1.78) · arcs R 36.4 (×3.71)
  scripted 5/5 · skid 0 s · carve 100%
  gates at 13.5 13.8 14.2 14.5 14.8 m/s
  last: S – open · 13×
  ```
  To pick a segment I need its name, its grade and whether I played it. The rest is analysis data: keep it, but don't put it on the card.
- **The Tune panel is one long scroll** with three separate JSON areas (character/environment JSON, "Paste config", "Tuning JSON"), each with its own import/export buttons. It's hard to know which one to use.
- **The game keeps running behind the menus.** Opening Maps (`M`) or Tune (`P`) doesn't stop the skier. Phase 1e said the map screen pauses the game; it doesn't today. Clicking outside a menu doesn't close it.
- **A run starts moving immediately** at spawn and after `R`, before I have my hands on the controls.

This prompt is self-contained. Keep the architecture rules: the sim is deterministic at 120 Hz, input is the only thing that drives it, and every run replays exactly from its log. Nothing in this phase changes physics.

## 1. One pause, one "waiting" state
Use the **shared pause system** (one pause with holders: editor, hidden tab, player; the game resumes only when the last holder lets go; keep drawing while paused). Everything below goes through it; no menu has its own timer logic.

- **Opening any menu pauses the game:** Maps, Tune, and the new pause menu (§2). The sim does not advance a single tick while a menu is open. Sound pauses too.
- **Closing a menu:** `Esc`, the menu's own key (`M`, `P`), its Close button, or **a click/tap outside the menu**. Closing never loses typed text (keep the paste box draft).
- **After closing, the game waits for input** instead of jumping straight back in (no countdown). The world is frozen and drawn, the HUD shows a small "Ready: steer to go" hint, and the **first gameplay input** (turn left/right, crouch, `Space`/`Enter`, or any touch) unfreezes the sim **on that same tick, with that input applied**. This way the player is already holding the turn they need when the game resumes mid-run.
- Input is cleared when a menu opens (no stuck keys), as on blur.
- **Spawn and restart use the same waiting state** (§3).

## 2. Pause menu and top bar
- **Top bar:** `❚❚` (pause), Maps (`M`), Restart (`R`), Tune (`P`). They work on touch.
- **Pause menu** (`Esc` when no menu is open, or `❚❚`): Resume, Restart, Maps, Sound on/off, and the current build label. Small and centred. Sound on/off moves here from the top bar.
- `Esc` priority: close the open menu if there is one, otherwise open the pause menu.
- Resume closes the menu into the waiting state (§1). Restart and choosing a map go to the waiting state at the new spawn (§3).

## 3. Run start: begin on the first input
- At spawn, after `R`, after choosing a map or segment, after `1`–`9` / previous / next, and after "Restart after apply", the skier stands at the spawn with the segment's set speed and heading, and **the sim is frozen at tick 0**. The HUD shows "Ready: steer to go". The run timer shows 0.00.
- The first gameplay input (as in §1) starts the run **at tick 0 with that input**. The timer starts with it.
- **No countdown.** This is a time trial: the player chooses when to go, like a start wand, and fast restarts stay fast.
- **Headless runs never wait:** Run checks, Replay last run, and the bot test runner (if built) start at tick 0 with the logged or scripted inputs, exactly as before.

## 4. Run log
- The run's tick 0 is the tick the first input arrived. Time spent waiting or paused is **not** in the timeline, the duration or the summary.
- Add `pauses` to the summary: count and total real (wall-clock) seconds, for information only.
- Add events `pause{tick, source}` and `resume{tick}` (`source`: `menu-maps`, `menu-tune`, `menu-pause`, `hidden`, `editor`). They don't affect replay.
- Config changes made in Tune during a paused run go into `configChanges` at the paused tick, as today.

## 5. Map screen
Keep the layout (map list → segment grid). Make the cards short:

- **Map list card:** name, status badge (`legacy` / `test` / `coming soon`), progress ("12 segments, 7 played"), and the acceptance badge if it exists. The question moves to Info.
- **Segment cell** shows only:
  - the **segment label** from its row and column (e.g. `v14 · r28` for Slalom ladder, `h2.5 · 17` for Rollers) and its `1`–`9` key when it has one;
  - the **grade** as the cell colour plus its letter (C / E / S, or the map's own grades), with the "edge" and "≠" marks;
  - the **last result** as one small mark: not played (empty), matched (✓), didn't match (✗), plus the play count.
- **Details stay available**, not on the card:
  - Hover (desktop) or long-press (touch) on a cell shows all of its numbers in a tooltip (margins, radii, scripted result, gate speeds, last result).
  - A **"Details"** switch at the top of the grid shows the full numbers on every cell (today's view), for analysis. Remember the switch (localStorage, try/catch).
  - The Info button keeps the full map description.
- Tapping a cell still starts that segment, now into the waiting state (§3).

## 6. Tune panel: tabs
Same contents and abilities, reorganised. Nothing is removed except duplicate JSON areas.

- **Fixed header** (always visible): title, Character selector, Snow/environment selector, Overlays switch (`O`), Close.
- **Tabs:** Character · Environment · Rules · Display · Data. Remember the last tab (localStorage, try/catch).
  - **Character:** the key table (base, modifier, effective, unit, reset per key), plus Save as new character, Revert, Delete.
  - **Environment:** the same table for environment keys.
  - **Rules:** locked by default with the Unlock switch.
  - **Display:** Camera, Visuals, Audio groups.
  - **Data:** everything that moves JSON in or out, in one place:
    - **One paste box** with Apply, Undo and "Restart after apply". It accepts every form we have: a flat `{key: value}`, `{"character": {...}}`, `{"environment": {...}}`, a full config export, a run log or a map (their `config` is used). It detects the form, shows what it found and the diff per layer before applying, and warns on unknown keys.
    - **Export:** full config, current character, current environment (each: copy and download).
    - **Presets:** name, Save, Load, Delete.
    - **Map:** Copy map, Download map, Height grid.
    - **Run:** Copy last run (`L`), Download last run, Replay last run.
    - **Checks:** Run checks, and the Test runner if it exists.
  - Remove the separate "Character / environment JSON" box and the "Tuning JSON" box: the paste box and the export buttons replace them.
- On a phone the panel takes the full height, with the header and tabs fixed and only the tab content scrolling.

## 7. Checks
- **Menus pause:** with Maps, Tune and the pause menu open, the sim tick doesn't advance (open for 2 s in a test, compare the tick).
- **Waiting state:** after spawn, restart and segment change, the tick stays 0 until the first input. The first input is logged at tick 0.
- **Replay:** a run with several pauses and a mid-run Tune open replays to the same final hash. A run recorded before this phase still replays to its final hash.
- **Headless never waits:** Run checks and Replay start immediately (no input needed).
- **Paste box:** each accepted form (flat, character, environment, full export, run log, map) applies the same values as the old boxes did.
- All existing checks pass.

## Out of scope
New physics, new maps, visual style of the menus (a later visual pass), production menus for players.

## Done when
I press `M` mid-run and the skier stops. I click outside the map screen and it closes; the skier waits until I press left, then continues from where it stopped, turning left. The Slalom ladder grid shows short cells (label, grade colour and letter, last-result mark), I hover one to see its numbers, and the Details switch shows them all. I restart and nothing moves until I steer. In Tune I find character keys in one tab and every import/export in the Data tab with one paste box. Replays still match and all checks pass.
