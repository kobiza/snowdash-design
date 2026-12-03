# Swish Run — Phase 1g.1: Test Runner Screen, Variants, Bot Settings in Config

## Why
Thanks for the 1g report. The level 3 bot work is useful: Purple is a real finding, and many S cells carve cleanly. Before any more bot runs, **I want to run them myself from the game.** I have no code access, so every test must start from a screen, and its results must be copyable. Then the loop is: I change something, run the tests, copy the report, and share it. You're only needed for code changes. This prompt is self-contained.

Keep the architecture rules: headless, deterministic, same sim step and config as the game, bots act only through player input.

## 1. Test runner screen
Confirm that the 1g screen exists in the dev tools, next to "Run checks", with everything below. Build whatever is missing:
- Choose **maps** (all test maps / one map / one segment), **characters** (all / one), **environment** (map default / an override / all), a **config overlay** (partial JSON, same format as Paste config, this run only), and **bot levels** (1, 2, 3, any mix).
- **Run** in the background with a progress bar and **Cancel**; the game stays usable.
- Results as a **matrix** (rows = characters, columns = map segments), each cell coloured pass / fail / report with its margin, opening the cell's run log with **Replay**.
- **Copy report** / **Download report** (`swish-run.botreport/v1`).

## 2. Variants
Let me enter a **list of named overlays** instead of a single one, for example:
```json
[
  {"name": "carry 0.06", "overlay": {"character": {"purple": {"steerCarry": {"set": 0.06}}}}},
  {"name": "carry 0",    "overlay": {"character": {"purple": {"steerCarry": {"set": 0}}}}}
]
```
- The overlay uses the same format as Paste config, including its `{"character": ...}` form from phase 1f. If that form looks different from the example above, keep yours and show me an example.
- Run every variant on the same maps, characters, environment and levels, plus the **current** values as the reference.
- Show the results **side by side** (one matrix per variant, or one column group per variant), each with a short **diff against the current values**.
- Copy report includes every variant, with its name and overlay.
- Variants apply for the run only. They never change the saved characters, environments or base config.
- Let me **save** a variant list by name and re-run it later (localStorage with try/catch, plus export/import as JSON).

## 3. Bot settings in the config
Move the bot's **technique set** (the "edge feel" 0.75 of the slip limit, and every other number that shapes how the bots ski) into the config schema, **Rules layer**, next to the human limits (`botReaction`, `botMinPress`, `botMaxSwitches`, `botInputStep`). Each one needs a default, range, unit and one-line description, like every other key. So I can see them in the panel and vary them through variants. The bot report lists the values it ran with.

## 4. Purple and the expectations
- **Don't change Purple's data.** I'll test these variants myself once the screen is ready, one knob at a time from today's Purple: `steerCarry` 0.06, `steerCarry` 0, `steerRamp` ×1 (instead of ×0.5), `steerRate` ×1.15 (instead of ×1.3).
- Keep **"every character passes its C cells at level 3"** as a required expectation. Purple failing it is the finding. The Slalom ladder stays "not accepted" until Purple is retuned.

## 5. Report additions
- For every Slalom ladder cell: **arrival speed per gate** and **min carve**, for every bot level. Many S cells carve cleanly at level 3. I want to see whether the skier slowed down in the first turn and then carved the rest.
- I suspect two causes for the S grade being too pessimistic. Tell me which one the data supports: (a) the grade uses a **sine** pole line, while a line of **constant-radius arcs** through the same poles needs only about 8/π² ≈ 0.81 of its peak curvature; (b) the grade uses the **row speed**, while a skier who slows down carves at a lower speed. Report only; don't change the grade yet.

## 6. Checks
- **Variants:** a variant list with one empty overlay gives exactly the same results as the reference (byte for byte, except the date). Running the same variant list twice gives identical reports.
- **Isolation:** after a variant run, the selected character, environment and base config are unchanged (compare hashes).
- **Bot settings:** each technique key at its default reproduces today's bot results exactly.
- Confirm that **level 2, the expectations and "Accept map"** from 1g are built, and send the 1g checks list with pass/fail: determinism, replay, input only, sanity, exploit guard, performance (time for the full matrix: all test maps × all characters × packed × levels 1 and 3, and level 2 per segment).

## Out of scope
Changing Purple or any character, changing the Slalom ladder grade, auto-tuning (the runner never picks a variant or changes config on its own), new maps.

## Done when
I open the Test runner, paste the four Purple variants, pick Slalom ladder × Purple × packed × levels 2 and 3, press Run, and see the four variants next to today's Purple. I copy the report and anyone reading it can tell which knob makes Purple rideable and whether it stays fast. Then I edit a bot technique value in the panel, re-run, and see the effect.
