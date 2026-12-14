# Pose recordings (R0 set 1)

Recordings of the race's pose driver, made by Claude on 2026-12-09 for designing the R1 rig in the Character Studio. Each one comes from a run log and was produced with `swish.pose.fromRunLog(runLog)` (60 Hz) on the published build: label `phase-2a`, simCode `848e3226`, math fingerprint `6d935606`, in the user's Chrome. Every recording's `runLogFinalHash` equals its run log's `finalHash`.

## Files
- `<name>.pose.json.gz`: the recording, format `swish-run.pose-recording/v1` (gzip). It holds `channels` (range, meaning, sign and smoothing per channel), `notes.fields` (per sim field), `fields`, `samples` (one row per 1/60 s) and `events`.
- `<name>.runlog.json.gz`: the run log it came from. If the pose driver changes, feed it to `swish.pose.fromRunLog` again to rebuild the recording. The replay must give the same `finalHash`.

Read in Python: `json.load(gzip.open(path))`. In a page: `new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).json()`.

## The set
Peak values are the largest absolute value in the recording. The race's bots ride clean, so skids and chatter come from scripted inputs (inputs are `[tick, turn, crouch]` at 120 ticks/s).

| Name | Source | Length | What it shows (peaks, key events) |
|---|---|---|---|
| `01-stance-straight` | `simulate`: Turn lab p8, 10 m/s, no input | 3.0 s | Neutral stance on gentle snow; tuck 0.31 from speed only |
| `02-carve-slalom` | bot L3, Slalom ladder v20-r20 | 9.3 s | Rhythmic carved turns: lean 0.70, auto tuck 0.62, pumps at 3.6, 5.0, 7.2 s |
| `03-carve-tight` | bot L2, Slalom ladder v14-r10 | 15.5 s | Tight turns at low speed: lean 0.67, 7 pumps |
| `04-skid-chatter` | `simulate`: Turn lab p14, 12 m/s, inputs `[[1,0,0],[30,1,0],[270,-1,0],[510,0,0]]`, 720 ticks | 6.0 s | Over-turn into a skid: brace 1, chatter 1, twist 0.32; overturn 1.47 s, skidStart 1.56 s |
| `05-skid-long` | `simulate`: Turn lab p8, 18 m/s, same inputs | 6.0 s | Long skid at speed: brace 0.98, chatter 1, twist 0.38; skidStart 1.92 s |
| `06-tuck-pop` | `simulate`: Turn lab p14, 14 m/s, inputs `[[1,0,0],[60,0,1],[420,0,0],[540,0,1],[600,0,0]]`, 780 ticks | 6.5 s | Full crouch and tuck held 3 s, release into the extend (0.9) at 3.5 s, a short crouch and a small extend at 5.0 s |
| `07-rollers-pump` | bot L3, Rollers v20-h2.5 | 8.6 s | Absorbing crests (absorbCrest ×5), air 1.59–2.48 s, absorb 0.92, extend 0.9, load 0.98 |
| `08-jump-small` | bot L3, Jumps and landings h10-m | 12.1 s | Pop takeoffs (extend just before takeoff), 3 small jumps, soft landings (absorb 0.30) |
| `09-jump-big-landing` | bot L3, Jumps and landings b20-22 | 8.2 s | Two bigger jumps (2.63–3.47 s, 4.02–5.03 s), landing absorb 0.57 |
| `10-berm-wall` | bot L2, Berms fe26-30 | 13.0 s | Turns on banked walls: lean 0.69, load 1.0 (full load squat), 6 pumps |
| `11-skill-run-crash` | bot L2, Skill Run | 57.4 s | A full run with everything. **Crashes:** a landing crash at 32.81 s (impact 15.5), recovered at 33.92 s; an obstacle crash at 53.31 s, recovered at 54.42 s. Twist up to 0.9 around the crashes. Perfect landings at 22–27 s (impact 0.7–2.0) |
| `12-skill-run-full` | bot L3, Skill Run | 70.8 s | A full run that finishes: 16 pumps, 5 jumps, 14 extends, 1 crash |

## What these recordings can't give
- `edgeAngle` and the per-ski fields (`skiLeftYaw`, `skiLeftEdge`, `skiRightYaw`, `skiRightEdge`) are always `null`: the sim has no edge angle, and the race view doesn't place the skis separately. R1 derives the ski placement itself (skis along the snow from the root, edge from lean and angulation).
- `angulation` is a constant (0.45), not driven by the run.
- The race view adds two per-frame effects that aren't recorded: the crash tumble (0.2 per frame) and the chatter judder (+1.7 rad per frame). In the air, the lean target halves every frame (frame-rate dependent). R3 must turn these into per-second rates.
- Root rotation is Euler order YXZ. `lean > 0` means leaning left, into a left turn (turn input −1). The run log timeline's `turnRate` is in °/s: `latAcc` = speed × turnRate (rad), clamped at ±20 m/s².
