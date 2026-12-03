# Swish Run — Phase 1d.1: Graded Edge Cue

## Problem
The edge-limit warning from phase 1d (chatter sound + skier and camera shake + jagged trail) fires on almost every ordinary turn, and it feels like the game is vibrating for no reason. Playtest confirmed it: with `{"edgeCue": 0}` the vibration is gone.

From the run log (default config, `edgeCueStart` = 0.55):
- The cue starts at `edgeLoad` 0.55, i.e. about 4.4° of slip, while the carve is still fully clean (`carve` = 1). For example, at 10.5 m/s `edgeLoad` reached 0.66–0.96 with carve quality 1.0.
- Above ~9 m/s, a held full turn rotates the skis faster than a clean carve can follow, so a normal 0.3–0.5 s press reaches `edgeLoad` 1–2.7 for a moment. The cue fires in nearly every turn from about 10 m/s.

So the warning has become noise. We still want an early warning (about 0.3 s before a skid, longer than a human reaction time), but it must not feel like the whole game shakes on every turn.

## Goal
A **graded** cue: a gentle signal that rises as you approach the carve limit, and the physical shake only once you're actually past it. The ear gets the early warning; the body and camera say "you crossed the line".

## What to change
Split the cue into two layers, each with its own config entries (`kind: cosmetic`, group Visuals/Audio):

| Layer | When | What |
|---|---|---|
| **1. Approach** | `edgeLoad` from a start value (e.g. 0.6) up to 1 | **Sound only**: a soft edge "hiss/chatter" whose volume and pitch rise smoothly with `edgeLoad`. Quiet at the start, clearly audible near 1. No shake, no trail change. |
| **2. Over the limit** | `edgeLoad` ≥ 1 (the carve is breaking into a skid) | Skier shake, jagged trail, and a stronger chatter, all scaled by how far past 1 you are. Smooth on/off (short attack and release), no flicker when `edgeLoad` hovers around 1. |

- **Camera shake** from the cue: only in a real skid (e.g. `edgeLoad` ≥ 1.5 or carve quality below ~0.7), and smaller than today. Keep the separate speed-based camera shake (`camShake`, `camShakeSpeed`) independent, with its own toggle.
- Remove the single `edgeCueStart` threshold, or map it to the layer-1 start. Suggested new entries, for example: `edgeHissStart`, `edgeHissVolume`, `edgeShakeStart` (default 1.0), `edgeShakeAmount`, `edgeCamShakeStart`, `edgeCamShakeAmount`, `edgeTrailStart`. Each with range, unit and description, editable through Paste config.
- Keep `edgeCue` as the master toggle.

## Run log
Add the cue state to the 10 Hz samples: layer-1 intensity (0–1) and layer-2 intensity (0–1). Add the per-segment/run summary: time with layer 1 on, time with layer 2 on, and the average lead time between layer 1 starting and a `skidStart`.

## Checks
- On the clean slalom line (scripted carve), layer 2 never fires.
- In a held full turn at 20 m/s, layer 1 starts at least 0.3 s before `skidStart`.
- Report (not pass/fail): in a scripted run of ordinary alternating turns at 10–14 m/s with 0.3–0.5 s presses, the share of turning time with layer 1 on and with layer 2 on. We'll use it to tune the thresholds.

## Done when
Ordinary turns no longer make the skier and camera shake. I can hear the edge getting loaded before a skid, and I clearly see and feel the shake when I actually push past the carve limit.
