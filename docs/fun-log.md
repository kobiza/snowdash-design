# Swish Run: Fun Log

What felt fun and what didn't, run by run. `feel-language.md` describes **gaps** (what's wrong). This log tracks **what to keep**: the moments that create excitement, so tuning and map design move toward them. One player's taste isn't a rule. Patterns that repeat across sessions (and later across players) are.

## How to add an entry
After a run (or a session), one line is enough:
- **Where:** map / segment, character, environment, config overlay if any.
- **Fun:** 1–5.
- **Why, in your words:** speed, rhythm, being near the limit, a jump, flow...
- A run log (`L`) is a bonus: it lets us find what the numbers looked like when it was fun.

## Entries

| # | Date | Where | Fun | Why (user's words, translated) | What the numbers say / hypotheses |
|---|---|---|---|---|---|
| 1 | 2026-12-02 | Slalom ladder, 20 m/s row (build phase-1e.1/1f), Base | Highest of the ladder | "I enjoyed the 20 m/s slalom slopes much more." Follow-up: "Mostly the **speed**, and that a good slalom is **a bit harder** to get. In the 14 and 17 rows there was a lot of **dead time between the flags**" | Three things together: (a) **speed** itself; (b) **challenge near the limit** (the 20 row is C/E/S, v20-r20 right at the limit); (c) **no dead time**: a gate every 1.6 s at 20 m/s vs. 1.9 s at 17 and 2.3 s at 14, and the player only turns 22–35% of the time (tuning log #10), so at low speed most of the run is a straight traverse with nothing to do |
| 2 | 2026-12-02 | Slalom ladder v17-r20 (build phase-1h), Purple | Low ("feels broken") | "At first it gained a bit of speed, then it braked too hard and was slow from there to the end. I tried some moves to build speed but it didn't help" | One overshoot → 1.6 s skid → 15.9 → 5.6 m/s, then 17 s of slow recovery on a 6° slope (tuning log #13). A mistake that costs everything, with no way to work back, isn't fun. Losing speed is fine; being stuck isn't |
| 3 | 2026-12-02 | Slalom ladder v17-r20, purple-b (Purple with `skidGrip` ×1) | Low-mid ("a bit better, but still not much fun") | "Feels a bit better but still not very fun" | Recovers faster, but any press over ~0.2–0.3 s still skids, and short taps don't pump (tuning log #14). The character has no moment where it feels *better* than Base |
| 4 | 2026-12-02 | Slalom ladder v17-r20, purple-d (purple-c + `steerCarveCap` =1.5) | Mid ("feels a bit better") | "Feels a bit better" | The numbers jumped (10.9 s instead of 17–22, speed held ~15, 1 short skid; tuning log #16), but the feel only moved a little. So removing the punishment isn't enough to make it fun; something positive is still missing (to ask: what) |
| 5 | 2026-12-02 | Slalom ladder v20-r20, purple-d | Mid ("not very easy") | "It wasn't very easy to get through, but maybe I need to get used to it" | Passed 5/5 at 16 m/s with 2 short warned skids (tuning log #17). Hard at speed is Purple's intended trade-off. Re-rate after a few more runs: if "getting used to it" turns into fun, that's a learning curve; if not, the edge fade is too strong |
| 6 | 2026-12-03 | Slalom ladder v20-r20, v17-r14, v14-r28, Base with base `steerCarveCap` 1.2 (A/B vs. 0 on v20-r20) | Positive ("a positive change") | "I think it's a positive change" | Holding the key became a clean carve: 0 skids in three cells, v20-r20 2.3 s faster than without the cap (tuning log #23, #24). Holding speed through wide courses still needs work (corner-plus-traverse). The user wants a held key to feel like a **natural ski radius** that pulls toward the press direction, and a hold that's too long turns the skier fully around (design wish below) |
| 7 | 2026-12-03 | Slalom ladder v17-r14, v14-r28 (re-calibrated map 11b3bf20), Base with `steerCarveCap` 1.2 + `steerRamp` 0.5 | Fun ("it was fun") | "I managed it, and it was fun"; "doesn't feel slow" | First run of the "natural ski radius" idea: press length sets how far you turn. Turn share doubled and dead time halved (tuning log #25). The slopes were also steeper (calibration moved), so part of the fun may be the speed. Keep: a held key that pulls like a ski on its edge |

## Patterns so far
- (none confirmed yet; need repeats)

## Candidate principles (to confirm with more entries)
- **Time between decisions:** dead time between gates kills the fun. Measure gate spacing in **seconds** at the expected speed, not in metres; ~1.6 s felt good, 2.3 s felt empty.
- **Speed is the reward:** the fun zone is fast; the default tuning and maps should live there, not at 14 m/s.
- **A little hard:** a good run should need effort; cells far from the limit felt flat.
- **Every character needs a felt upside:** a character that's only harder isn't fun (entries 2–3).
- **Recoverable mistakes:** a mistake may cost speed, but the player must have a way to work it back (entry 2).

## Design wish (user, 2026-12-02)
Maps should **mix** sections that demand big round arcs with sections of quick, light turns. Which mix creates the most excitement is an open question, to be answered by adding test cases and logging the fun here. First step: phase 1i (Tempo ladder: speed vs. rhythm; Arc track: round turns), with an in-game "Fun? 1–5" rating per segment that lands in the run log.


## Design wish (user, 2026-12-03): steering feel
A held key should **pull toward the press direction** like a ski on its edge: the longer the hold, the more the skier turns, and a hold that's too long turns them fully around. The user prefers the "natural ski radius" model over "a full press always turns at the grip limit". Open: whether an over-long hold at speed should end in a skid or stay a clean (capped) carve.
