# Bug 1: Jitter in the waiting state at run start

This prompt is self-contained. It's a render-only fix: nothing here changes the sim, tick 0, the run log, `finalHash` or replay.

## Symptom
Since phase 1h (runs start on the first input), the skier and the start line visibly jitter while the game waits in "Ready: steer to go". The jitter seems to stop as soon as the player starts skiing.

## Cause (your diagnosis, from the code)
- The sim really is frozen. In the waiting branch of the frame update in `Game.tsx`, `acc = 0` each frame, so `alpha` stays at 0 and the skier is drawn at `prev`, which equals the tick-0 state.
- `update()` in `render/camera.ts` advances `time += dt` on every rendered frame and adds the speed vibration: `fast = clamp((speed − camShakeSpeed) / 10)`, `buzz = camShakeAmount · 0.022 · fast (+ edgeCamShakeAmount · 0.025 · edge)`. That gives a sine shake of about 24 Hz on position and roll. While waiting, `speed` is the segment's spawn speed, so the camera keeps shaking (30% at 17 m/s, 60% at 20 m/s, none at 14 m/s or less). Over a still scene that reads as a few-pixel shimmer of the whole picture. While skiing, the moving snow hides it.
- After a mid-run pause during a skid, the frozen edge value keeps the skid camera shake running. `chatterPhase += 1.7` per frame in `render/skier.ts` keeps the skier's judder running too.

## Goal
While the run is frozen, the picture is completely still. On the first input, every effect continues from where it stopped, with no jump.

## What to change
1. **General rule:** every cosmetic effect that advances on frame time holds still while frozen. That includes camera speed vibration, impact shake, skid camera shake, skier judder, snow spray or particles, and any looping sound tied to speed or edge. Frozen = `waiting || blocked`, or `playback.ended` for a bot replay. Pass the flag to the render updates (e.g. `rig.update(..., frozen)`) and don't advance their clocks or phases while it's true. An impact `shake` that is already decaying may finish decaying.
2. **Frame-rate independence:** skier judder must be time-based, not `+1.7` per frame. Today it runs twice as fast at 120 fps as at 60 fps, so it looks different on phone and desktop. Check render code for any other per-frame increment and make those time-based too.
3. In your report, list every effect the rule covers.

## Test hook
To make the check below possible, make the frame update callable without a browser animation frame, as a small dev-only hook. It must not ship in production builds.

## Checks
- **Waiting state is a still picture:** spawn on Slalom ladder v20-r20 (20 m/s, so the vibration is on). Call the frame update 120 times with delta 1/120 s and no input. `skier.group.position`, `camera.position` and `camera.quaternion` stay exactly equal (`===`), and the sim hash stays unchanged at tick 0.
- **Mid-run skid pause:** hold a skid, open a menu, close it, then run the same 120 frames with no input. The same values stay exactly equal.
- **Frame-rate independence:** the judder phase after 1 s is the same at deltas of 1/60 s and 1/120 s.
- **Replay:** existing run logs still replay to their final hash. All existing checks pass.

## Out of scope
Changing the vibration's look, strength or defaults. New effects. Any sim change.

## Done when
- No visible jitter in the waiting state at 17 and 20 m/s spawns, or after a mid-run skid pause.
- The three new checks pass and all existing checks still pass.
- The report lists every frozen effect and every per-frame increment that was made time-based.
