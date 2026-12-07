# Swish Run — Phase 1n: The Same Game on Every Screen (fixed 16:9 frame)

This prompt is self-contained. It's a display-only phase: nothing here changes the sim, the input-to-intent layer, tick timing, the run log format (apart from the new `context.display` block), `finalHash`, replay or any bot ride. `simCode` must not change.

## Why
A player on a 13" laptop and a player on a 27" 4K or 34" ultrawide monitor must get the same game: the same view of the course, the same HUD proportions and a similar frame rate. Only orientation is allowed to stop play: if the screen isn't landscape, we ask the player to rotate it or widen the window.

Today the physics is already screen-independent (fixed 120 Hz step, input sampled per tick, nothing in the sim reads the viewport). The display isn't. Measured on the published phase-1l build in Chrome (M2 Pro, devicePixelRatio 2), with the game in an iframe at exact sizes:

**1. The view gets wider with the screen.** The camera keeps a fixed vertical FOV (55°, `camFov`) and widens horizontally (Hor+). The skier, the horizon and the view ahead are the same everywhere, but the sides are not:

| Screen | Aspect | Horizontal FOV (at rest) | Visible width 20 m ahead |
|---|---|---|---|
| Laptop 1440×900 | 1.60 | 80° | 33 m |
| Desktop 1920×1080 | 1.78 | 85° | 37 m |
| Phone landscape 844×390 | 2.16 | 97° | 45 m |
| Ultrawide 3440×1440 | 2.39 | 102° | 50 m |
| Portrait window 820×1180 | 0.69 | 40° | 15 m |

At speed the FOV widens up to +20° (`camFovMaxAdd`), so an ultrawide reaches ~122° horizontally, with strong stretching at the edges. A wider screen sees side gates earlier, which is an advantage in a time trial.

**2. The HUD has fixed pixel sizes.** Font sizes are 10–17 px (root 16 px) on every screen. At 3840×2160 CSS px the HUD is 2.4× smaller relative to the screen than on a 1728×907 laptop. On an 844×390 phone it covers a large part of the picture.

**3. The frame rate falls with screen size.** The renderer caps the pixel ratio (2 on desktop) but not the total pixel count:

| CSS size | Render pixels | FPS |
|---|---|---|
| 1440×900 | 5.2 M | 70 |
| 1920×1080 | 8.3 M | 68 |
| 2560×1440 | 14.7 M | 53 |
| 3440×1440 | 19.8 M | 46 |
| 3840×2160 | 33.2 M | 36 |

(Absolute numbers are low because a second copy of the game was rendering behind the iframe; the trend is the finding.) The sim doesn't change, but a bigger screen gets a less smooth picture and more input-to-photon delay.

**4. No orientation gate on desktop.** The "Rotate your device to landscape" message exists in the DOM but isn't shown in an 820×1180 window; the game runs with a 40° horizontal view.

## 1. The game frame
- All gameplay rendering happens in one **game frame** with a fixed aspect of **16:9** (new Display key `frameAspect`, default 16/9).
- The frame is the largest 16:9 rectangle that fits the viewport, centered.
  - Viewport wider than 16:9 (ultrawide, most phones) → bars on the left and right.
  - Viewport narrower than 16:9 (16:10 and 3:2 laptops, 4:3) → bars on top and bottom.
- The camera aspect is always the frame aspect, so the world view (vertical FOV, horizontal FOV, everything seen) is identical on every screen. Keep the current camera keys and their meaning.
- **Bars:** a calm, dark, fixed colour from the style (e.g. a deep blue-grey night tone), with no gameplay information. No blur of the scene or stretched copy: it costs frame time and leaks extra view.
- Resize, fullscreen and orientation changes update the frame on the next frame, without a reload and without touching the sim.
- Use the safe area on phones (`env(safe-area-inset-*)`): the frame must not sit under a notch.
- New Display option **Tune › Display › Screen fit**: `16:9 frame` (default) / `Fill screen (dev)`. Fill restores today's Hor+ behaviour, for comparison only. Runs started in Fill mode are marked in `context.display.fit`.

## 2. HUD and menus scale with the frame
- Every HUD element, chip, button, menu, pause screen and the dev stats panel is placed **inside the frame**, relative to the frame's edges, never to the viewport's.
- One scale factor drives all of their sizes: `uiScale = frameHeight / 1080`, clamped to `[uiScaleMin, uiScaleMax]` (new Display keys, defaults 0.55 and 2.5). Apply it in one place (for example the root font size or a CSS variable that every size is written in), not per element.
  - At 1080 px frame height the HUD looks exactly as today on a 1080 px screen.
  - The lower clamp keeps text readable on phones, so on a phone the HUD can be slightly larger relative to the frame. That's the only allowed difference, and it's cosmetic.
- The Tune panel may stay a dev overlay on the viewport, but it must also follow `uiScale`.
- Touch controls (if present): their hit zones are defined as fractions of the frame, never in pixels. On phones they may extend into the side bars, which are good thumb space. Mouse and keyboard need no change.

## 3. A render budget, so frame rate doesn't depend on screen size
- Effective pixel ratio = `min(devicePixelRatio, prCap, sqrt(renderBudget / (frameW_css × frameH_css)))`.
  - `prCap` as today (1.5 touch, 2 desktop).
  - New Display key `renderBudget` in megapixels, default **8.3** (= 3840×2160 at ratio 1). Below 8.3 M nothing changes. A 2560×1440 Retina frame drops from ratio 2 to ~1.5, and a 4K frame at ratio 2 drops to 1.
- Post-processing targets (bloom etc.) and the shadow map follow the same budget, not the raw window size.
- Keep the existing quality setting (high / low, G). The budget applies inside each quality level.
- Show the effective ratio and the render megapixels on the dev FPS line, e.g. `60 · high · 0 fx · 1.5× 6.2 MP`. Keep the line short enough not to cover the top bar.

## 4. Landscape only
- If the viewport aspect is below **1.0** (new Display key `minAspect`), on any device:
  - Show a full-screen message instead of the game. On touch devices: "Rotate your device to landscape". Otherwise: "Make the window wider to play".
  - Pause the run (the same frozen state as a menu pause). Nothing advances: no sim, no timer, no cosmetic effect.
  - When the aspect is ≥ 1.0 again, the message goes away and the game stays paused until the player's first input, as after any pause.
- Between 1.0 and 16:9 the game plays in the frame with top and bottom bars. No warning.
- The dev Test runner and `window.swish` keep working behind the message: they don't render.

## 5. Screen info in every export
Add a `display` block to the `context` of every export (run log, bot report, config, map):
```json
"display": {
  "fit": "frame16x9",
  "viewport": [1728, 907],
  "frame": [1612, 907],
  "frameAspect": 1.778,
  "dpr": 2,
  "pixelRatio": 2,
  "renderMP": 5.85,
  "uiScale": 0.84,
  "vFovBase": 55,
  "hFovBase": 85.1,
  "fpsAvg": 118,
  "fpsP5": 112,
  "quality": "high"
}
```
- In a run log, the frame values come from the start of the run. Add the rule that a resize during a run sets `"resized": true`.
- `fpsAvg` and `fpsP5` (5th percentile) are measured over the run's rendered frames.
- Exports and `configHash` must not depend on these values: `context.display` is informational only and is excluded from every hash.

## 6. Agent API
Add to `window.swish` (and to `swish.help()` and the glossary, as for the other functions):
- `swish.display.info()` (read): the current `display` block from §5, plus the bar rectangles and the orientation state.
- `swish.display.layout({width, height, dpr, touch})` (read): the pure layout function used by the game, for any size: frame rectangle, bars, camera aspect, horizontal and vertical FOV at rest and at max speed widening, `uiScale`, effective pixel ratio, render MP, and whether the landscape message shows. It must be the same function the game uses, not a copy.

## 7. Checks (add to `swish.checks()`)
1. **Same view everywhere:** `layout()` for 1280×800, 1440×900, 1728×1117, 1920×1080, 2560×1440, 3440×1440, 3840×2160, 5120×1440, 844×390 and 1024×768 gives camera aspect 1.778 and identical horizontal and vertical FOV, at rest and at max widening.
2. **Bars:** 3440×1440 → side bars only; 1440×900 → top and bottom bars only; 1920×1080 → no bars. The frame is centred and its aspect is 16:9 within 1 px.
3. **HUD scale:** `uiScale` = 1 at 1920×1080, 1.333 at 2560×1440, 2 at 3840×2160, 0.833 at 1440×900 (frame 1600×900), and clamped to 0.55 at 844×390 (frame 693×390).
4. **Render budget:** render MP ≤ `renderBudget` + 1% for every size in check 1 at dpr 1, 1.5, 2 and 3; unchanged (ratio = min(dpr, cap)) when it's under the budget.
5. **Landscape gate:** 820×1180 and 390×844 → message shown; 1000×1000 → no message, top and bottom bars.
6. **Live frame:** on the real page, `display.info()` matches `layout()` for the current window, and the canvas's CSS size equals the frame size.
7. **HUD inside the frame:** on the real page, the bounding box of every visible HUD element lies inside the frame rectangle.
8. **Frame-rate independence of cosmetics:** step the render update for 1 s at deltas of 1/30, 1/60 and 1/120 s from the same state. The camera's position and look direction (smoothed with `camPosDamp` / `camDirDamp`), the FOV widening and the roll end within 1e-3 of each other. Fix any damper or per-frame increment that fails, and list them in the report.
9. **Sim untouched:** `simCode` unchanged, all existing checks pass with the same hashes, T1 bot regression 144/144 `same`, and existing run logs replay to their final hash.

## 8. Report
- Your measured FPS at 1440×900, 1920×1080, 2560×1440 and 3840×2160 (one copy of the game only), before and after.
- Screenshots of the frame at 1440×900, 1920×1080, 3440×1440 and 844×390, plus the landscape message.
- Every HUD element you moved into the frame, and every damper or per-frame effect you made frame-rate independent.
- All new Display keys with their defaults and ranges.

## Out of scope
Changing camera keys, FOV values or any look. New HUD design. Any sim, input or bot change. Phone-specific touch layout redesign (only the move to frame-relative zones).

## Done when
- At every tested size the world view is identical, the HUD has the same proportions to the frame (apart from the phone clamp), and render MP stays under the budget.
- A portrait or narrow window shows the landscape message and pauses the run.
- Every export carries `context.display`.
- All new checks and all existing checks pass, with `simCode` and every hash unchanged.
