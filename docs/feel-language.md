# Swish Run: A Language for Feel Gaps

"It's nice, but not what I expected" can't be fixed directly. This document gives us a shared vocabulary for turning that sentence into specific, fixable statements, and a template for handing them to the platform AI.

The core idea: **every feel gap is a gap on a specific axis, in a specific layer, in a specific moment.**

---

## 1. The moment report (the basic unit)

Never report a general impression. Report a moment:

| Field | Example |
|---|---|
| **Situation** | Medium slope, ~60 km/h, going into the 2nd slalom gate |
| **I did** | Released right, held left for about half a second |
| **I expected** | The skis bite and I swing around the gate in a tight arc, like GMA2 |
| **I got** | The skis turned, but the skier kept sliding toward the old direction for ~1 s |
| **It felt** | Icy, no control, like the game was driving and not me |
| **Axis / layer** | Grip: −2 (too slidey) / Simulation |

The "I expected" line is the most important one. If you can't write it, the gap isn't a bug yet, it's an open design question (see §5).

---

## 2. The feel axes

Each axis has two failure ends and a sweet spot in the middle. Score a gap from **−3 to +3**, where 0 is "right". This lets us say "Weight: +2" instead of "it feels weird".

| Axis | −3 end | +3 end | Question to ask yourself |
|---|---|---|---|
| **Responsiveness** | Sluggish, laggy, mushy | Twitchy, nervous, jittery | When I press, does the skier *start* reacting when I expect? |
| **Turn authority** | Turns too wide, can't get around things | Turns too tight, spins too easily | Can I make the turn I'm aiming for? |
| **Grip** | Icy, slidey, drifting | Glued, on rails, no slide at all | Do the skis follow where they point? |
| **Weight / momentum** | Floaty, light, a cardboard cutout | Heavy, a truck, hard to redirect | Does the skier feel like a body with mass? |
| **Acceleration** | Slow to pick up speed, flat | Rockets downhill, uncontrollable | Does pointing downhill pay off at the rate I expect? |
| **Speed sensation** | Feels slow even when fast | Feels chaotic, can't process | Do I *feel* fast? (separate from actual speed) |
| **Skill payoff** | Carve/pump/tuck don't seem to matter | Too punishing for small mistakes | When I do it right, do I feel it and see it? |
| **Air** | Floaty, moon jump, hangs | Brick, drops, no air at all | Do jumps have the arc and hang time I expect? |
| **Landing / impact** | No consequence, weightless | Harsh, random-feeling crashes | Does a bad landing feel like *my* fault? |
| **Camera** | Swingy, seasick, lagging | Stiff, glued, no sense of motion | Does the camera help me read ahead? |
| **Readability** | Can't tell what's happening or why | — | Do I understand what caused what? |
| **Agency** | The game plays me | — | Do I feel I'm the one choosing the line? |

Readability and Agency only have one failure end: more is always better.

### Words that often hide a different axis

| You say | Usually means |
|---|---|
| "Slippery" | Grip too low, **or** Responsiveness too low (the turn starts late, so it feels like sliding) |
| "Floaty" | Weight too low, **or** Air hang too long, **or** camera smoothing too high |
| "Boring" | Skill payoff too low, **or** Speed sensation too low, **or** no goal (see §3, layer 5) |
| "Hard to control" | Responsiveness, Turn authority, or Grip. Ask: is it the *start* of the turn, the *radius*, or the *slide*? |
| "Feels fake" | Weight, or Feedback missing (no sound/trail/lean reacting to what physics does) |

---

## 3. The layers: where the gap lives

The same complaint can come from different layers. "Feels slow" might be actual speed (simulation) or a camera that's too far and an FOV that's too narrow (feedback). Always ask which layer before changing anything.

| # | Layer | What it is | Phase 1 config groups |
|---|---|---|---|
| 1 | **Input** | Press → intent. Ramp, chords, taps | Steering |
| 2 | **Simulation** | What actually happens physically | Gravity & Drag, Grip/Carve, Pump, Crouch & Air, Landing & Crash |
| 3 | **Feedback** | How the body tells you: camera, lean, trail, spray, sound | Camera, Visuals, Audio |
| 4 | **Space** | The terrain you're on: slope, rollers, ramp shape | Sandbox scene |
| 5 | **Goal** | Why you're doing it | (none in phase 1; on purpose) |

**How to tell layers 2 and 3 apart:** turn on the numeric HUD and the debug arrows. If the numbers match your expectation but it still feels wrong, the gap is in Feedback. If the numbers are wrong too, it's Simulation.

**About layer 5:** some of "not what I expected" in a sandbox is simply that there's nothing to aim for. Before blaming the physics, try giving yourself a goal (go through every gate, stay in a carve the whole slope, land the ramp clean) and see if the gap remains.

---

## 4. Reference moments (the target)

Expectations are usually built on a memory of another game. Write them down as **reference moments**, short descriptions of a specific feeling we want to recreate:

- **R1, The bite:** GMA2, mid-speed carve. You lean in and the skis lock into an arc; the turn feels earned and clean, the sound sharpens.
- **R2, The kill:** you skid hard, hear the scrape, and feel the speed die. Clearly worse than carving, but a valid tool.
- **R3, The pop:** release the crouch right at the lip, get extra air, and know it was the timing.
- **R4, Rhythm:** a slalom where left-right-left falls into a beat and the pump makes you faster each switch.

Then each moment report can say "expected R1, got something closer to an icy R2". These are starting examples; replace them with your own.

---

## 5. Gap types

Not every gap is a tuning problem. Classify it first, because each type gets a different fix:

| Type | Meaning | What to do |
|---|---|---|
| **Tuning** | The mechanic is right, the numbers are wrong | Adjust parameters in the panel; save a preset |
| **Feedback** | Physics is right, but you can't feel or see it | Add/strengthen camera, sound, trail or lean response |
| **Mechanic** | The rule itself doesn't produce the feeling | Change the model (the goal stays, the tactic changes; principle 1) |
| **Missing** | Something you expected isn't there at all | Decide if it's in scope; add to open questions |
| **Expectation** | What you expected doesn't actually serve the goal | Update the expectation, not the game |

---

## 6. Workflow

1. **Play 3–5 minutes** with no goal, then with a self-set goal.
2. **Write moment reports** right after (not during). Aim for 5–10.
3. **Score the axes** once for the whole session (a "feel snapshot"). Repeat after every change, so we can see the trend.
4. **Cluster** reports with the same axis + layer. Usually 2–3 root gaps explain most reports.
5. **Try in the panel first.** If a panel change fixes it, save the preset and record the values. Only if it doesn't, it's a Mechanic or Feedback gap and goes to the AI as a change request.
6. **Send the AI the template below**, not a free-form paragraph.

### Feel snapshot template

```
Session: <date>, <device>, preset: <name>
Responsiveness:   0
Turn authority:   0
Grip:             0
Weight:           0
Acceleration:     0
Speed sensation:  0
Skill payoff:     0
Air:              0
Landing:          0
Camera:           0
Readability:      0  (0 = clear, -3 = confusing)
Agency:           0  (0 = in control, -3 = the game plays me)
Biggest gap in one sentence:
```

### Change request template (for the platform AI)

```
Gap: <axis> <score>, layer: <layer>, type: <tuning/feedback/mechanic/missing>
Moment: <situation> → I did <input> → expected <what / reference moment> → got <what>
Already tried in panel: <params and values>, result: <what changed>
Desired outcome: <the feeling, not the implementation>
Constraints: keep determinism, keep every value in the config schema.
```

The "Desired outcome" line describes the feeling, not the code. Let the AI propose the tactic.
