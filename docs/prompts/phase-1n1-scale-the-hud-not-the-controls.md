# Swish Run — Phase 1n.1: Scale the In-Game HUD, Not the Buttons and Menus

This prompt is self-contained. It follows phase 1n (the fixed 16:9 game frame). Like 1n, it changes only the display: nothing here changes the sim, the input-to-intent layer, the run log format, `finalHash`, replay or any bot ride. `simCode` may move only if files move; every ride hash must stay the same.

## Why
Phase 1n added one UI scale, `uiScale = frameHeight / 1080` clamped to [0.55, 2.5], and applied it to **everything**: the HUD, the buttons, the menus, the pause screen, the dev stats panel and the Tune panel. That was a mistake in the request, not in your build. It has two problems:

1. **Buttons and menus should not follow the screen size.** Their size is for the hand and the eye. Plain CSS pixels already give about the same physical size on every screen, because the browser and the OS apply the display's pixel density and the user's display scaling. When we scale them by screen size, they get small on a laptop and huge on a large monitor.
2. **The reference of 1080 shrinks everything on laptops,** which is our main screen. Measured on the published build: a 1728×963 laptop window gets `uiScale` 0.89, a 1440×900 window 0.75, a 1280×800 window 0.67. Before 1n those screens showed everything at 1.0.

The real problem 1n set out to fix was a HUD that looked tiny on a very large screen running without OS scaling (for example 3840×2160 CSS pixels). The game frame, the render budget, the landscape gate and `context.display` from 1n are all correct. Keep them.

## 1. Two groups of UI
Sort every on-screen element into one of two groups, and list each element with its group in your report.

**A. In-game HUD: part of the picture, scales with the frame.** Player-facing text drawn over the gameplay:
- the "Ready" / start prompt chip,
- the map · segment title chip,
- the controls hint line at the bottom,
- the extend-result and landing-grade cue texts and any other short gameplay cue (pump / pop / overturn warnings, streak),
- any player-facing time or speed readout that isn't the dev stats panel.

**B. Controls and panels: fixed CSS size, never scaled by the screen.** Everything you click or read as a tool:
- the top buttons (pause, Maps (M), Restart (R), Tune (P)),
- every menu and screen: start, pause, map screen, result card, dialogs, the landscape message,
- the Tune panel and every tab in it,
- the dev stats panel (TIME, SPEED, … LOAD) and the dev FPS line,
- the Watch overlay: playback controls, timeline, captions, expectation panel,
- touch buttons and the GO screen.

When you're not sure, an element is in group B.

## 2. Group A: HUD scale
- On desktop (no touch): `hudScale = clamp(frameHeight / 1080, hudScaleMin, hudScaleMax)` with `hudScaleMin` = **1** and `hudScaleMax` = 2.5. So the HUD is never smaller than it was before 1n. It only grows on a frame taller than 1080 CSS px: 1.33 at 2560×1440, 2 at 3840×2160.
- On touch devices: `hudScale = clamp(frameHeight / 1080, hudScaleTouchMin, 1)` with `hudScaleTouchMin` = 0.55, as 1n does today. A phone-sized frame really is covered by a full-size HUD.
- Use the same touch test as `swish.display.layout({touch})`, so the layout function and the live game always agree.
- Rename the 1n keys: `uiScaleMin` → `hudScaleMin` (default 1, range 0.5–1), `uiScaleMax` → `hudScaleMax` (default 2.5, range 1–4), and add `hudScaleTouchMin` (default 0.55, range 0.3–1). Keep reading the old names from saved settings once, so a saved setting isn't lost. None of them affect `configHash`.
- Apply `hudScale` in one place (for example one CSS variable), and only to group A.

## 3. Group B: back to fixed CSS size
- Group B uses the CSS sizes it had before phase 1n (root font 16 px), with no screen-based factor. For reference, the pre-1n sizes on this build were: controls hint 12.8 px, "Ready" chip 13.6 px, stats panel labels 10.24 px and values 11.84 px.
- Don't bring back the three viewport-height text rules that 1n removed (stats panel, result card). They are a second screen-based scale.
- Group B elements stay **placed** inside the frame, as 1n does, but their **size** doesn't depend on the frame.
- If a menu or panel doesn't fit a short frame (a phone, or a 1280×720 window), solve it with layout: scrolling, one column, a collapsed section. Never by shrinking it.
- Touch buttons keep a hit target of at least 44 CSS px.

## 4. The landscape gate: no tick on return
Measured on the published build: start a run, switch to a portrait window (the run pauses correctly and TIME holds), then go back to landscape. The run clock moves **0.01 s** (and 0.04 s with a key held) before it holds and waits for the first input. Back in landscape, not a single sim tick may run until the player's next input, exactly as after a menu pause. A key that was already held during the portrait state doesn't count as a new input.

## 5. Agent API and export
- `swish.display.info()` and `swish.display.layout({width, height, dpr, touch})` report `hudScale` instead of `uiScale`, and add `controlsScale: 1` so it's explicit.
- `context.display` in every export: same change (`hudScale`; drop `uiScale`).

## 6. Checks (add to `swish.checks()` as "Display (1n.1)")
1. **HUD scale on desktop:** `layout()` with `touch: false` gives `hudScale` 1 at 1024×768, 1280×800, 1440×900, 1728×1117 and 1920×1080; 1.333 at 2560×1440 and 3440×1440; 2 at 3840×2160.
2. **HUD scale on touch:** `touch: true` gives 0.55 at 844×390 (frame 693×390) and at most 1 everywhere.
3. **Controls don't scale (live page):** resize the page (or an iframe of the page at an exact CSS size) to 1280×800, 1440×900, 1920×1080, 2560×1440 and 3840×2160. For every group B element that is visible (top buttons, the open Tune panel, the stats panel, a menu screen, the Watch controls when open), the computed font size and the width and height in CSS px are identical at all five sizes, within 0.5 px.
4. **Controls match pre-1n:** the sizes in check 3 equal the pre-1n sizes listed in §3.
5. **HUD scales as stated:** the computed font size of each group A element at each size equals its 1.0 size × `hudScale`, within 0.5 px.
6. **Gate, no tick:** start a run, go portrait, return to landscape, wait 2 s with no input: the sim tick and TIME are unchanged since the moment the portrait state began. Repeat with a key held through it: still unchanged.
7. **Settings migration:** a saved setting with `uiScaleMin` 0.8 loads as `hudScaleMin` 0.8.
8. **Everything else unchanged:** all 1n Display checks except check 3 (replaced by checks 1–2 here) still pass, the existing suite passes, the bot baseline is 144/144 same, and the reference rides 95fb3765 / 016b9856 on Slalom ladder v20-r20 keep their hashes.

## 7. Report
- The group list from §1: every element and its group.
- A table of `hudScale` and the size of 2 HUD elements and 2 controls at 1280×800, 1920×1080, 2560×1440, 3840×2160 and 844×390 (touch).
- Screenshots at 1440×900 and 3840×2160 with the Tune panel open, and at 844×390.
- What caused the extra tick on return to landscape, and the fix.

## Out of scope
Any HUD or menu redesign, new elements, colours or fonts. Changes to the frame, the bars, the render budget or the landscape message text. Any sim, input or bot change.

## Done when
- On every desktop screen, the buttons, menus and panels are the same size as before 1n, and the in-game HUD is never smaller than before 1n and grows only on screens taller than 1080 CSS px.
- On a phone, the HUD shrinks to fit the frame and the controls stay touch-sized.
- Returning to landscape doesn't advance the run.
- The new checks and all existing checks pass, with every ride hash unchanged.
