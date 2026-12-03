# Swish Run — Phase 1b: Map Export and Run Log

## Why
We're tuning the movement sandbox and the slalom gates feel too hard (by the 3rd gate I can't make the turn). We don't know yet if the problem is the map layout, the movement model, or the player. To find out, I want to take the data out of the game and analyze it outside: **the map as data**, and **a log of my last run**. Both must be easy to copy and paste into a chat with another AI, so they need to be compact and readable as text.

This is a dev tool. Gate it like the rest of the debug tools (dev builds, opt-in flag in production). Do not change physics or the map in this phase.

## 1. Map export
A panel button **"Copy map"** (copies JSON to the clipboard) and **"Download map"** (saves a `.json` file).

Contents:
- `version`: game build/commit and a map id.
- `units`: meters, radians or degrees (state which), axis convention (which axis is downhill, which is up).
- `start`: start position and heading.
- `sections`: each sandbox section (slalom, side slope, rollers, ramp, flat landing, tree corridor) with its name and bounding range along the course.
- `gates`: for each gate in order: index, both flag positions (x, z, and terrain height), the gate center, width, and the direction the skier is meant to pass through.
- `obstacles`: trees and rocks with position and collision radius.
- `terrain`:
  - The generator parameters, if the terrain is generated from parameters.
  - A **course profile**: sampled along the course center every 2 m: distance, x, z, height, slope angle, fall-line direction. This is the most important part.
  - A coarse heightfield grid (e.g. every 5 m) over the playable area, as a compact array with its origin and spacing. Keep this optional (a checkbox), because it can be big.
- `config`: the full current config values (same format as the existing config export), plus the preset name.

Round numbers to 2 decimals. Keep the whole map export without the grid under ~50 KB.

## 2. Run log
The game keeps a log of the **current run and the last completed run**. A run starts at spawn or restart (R) and ends on the next restart. Keep the last run in memory (and in localStorage, so a page reload doesn't lose it).

Panel buttons: **"Copy last run"**, **"Download last run"**. Also a key shortcut (e.g. `L`) that copies the last run and shows a short "copied" toast.

The log has two parts:

### a. Summary (at the top, human readable)
- Run duration, distance, top speed, average speed.
- For each gate: passed or missed, time reached, speed at the gate, heading and velocity direction at the gate, lateral offset from the gate center (for a miss: how far outside and on which side).
- Count and total time of: carving, skidding, tucking, airborne. Number of pumps earned.
- Crashes with cause and time.
- Input stats: number of presses per side, shortest and average press duration, number of side switches.

### b. Timeline
- **Inputs**, stored compactly as changes only: `[tick, turn, crouch]` each time the intent changes. Together with the initial state and the config, this must be enough to **replay the run exactly** (we rely on determinism).
- **Sampled state** at 10 Hz: time, x, z, height, speed (m/s), heading, velocity direction, angle to fall line, slip angle, carve quality, turn rate, airborne, crouch.
- **Events** with tick and payload: edgeChange, pump, carveStart, skidStart, takeoff, landed{impact}, crash{cause}, gatePassed, and a new **gateMissed{index, offset, side}** event (emitted when the skier passes a gate's line without going between the flags).

Also include `version`, map id, the full config used, and the physics tick rate.

Format: JSON, with the summary first. Round to 2 decimals. A 60-second run should be roughly under 100 KB. If it gets much bigger, lower the sample rate but keep the inputs complete.

## 3. Replay check
Add a panel button **"Replay last run"** that replays the logged inputs from the logged initial state and config, and shows whether the final state hash matches the original run. Add this to the built-in checks too. If the replay doesn't match, the log isn't trustworthy, so this must pass.

## Out of scope
A bot, ghosts, changing the map, changing physics values.

## Done when
I can ski the sandbox, press `L`, paste the run into a chat, and it contains which gates I missed and by how much, my inputs, and my speed along the way. I can copy the map with the gates and course profile the same way. The last run replays to the same final state hash.
