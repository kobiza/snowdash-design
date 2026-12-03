# Swish Run — Phase 1c: Paste a Partial Config

## Why
We tune the sandbox by analyzing run logs outside the game. The analysis ends with a few suggested values to try, for example `{"pumpMinArc": 20, "pumpFullArc": 35}`. Today I have to find and change each value by hand in the panel. I want to paste a small JSON snippet and have it applied in one step.

This is a dev tool, gated like the rest of the debug panel. Do not change any default values or physics code.

## What to build
A **"Paste config"** section in the debug panel:

- A text area where I paste JSON, and an **Apply** button. Keyboard: `Ctrl/Cmd+Enter` in the text area applies.
- The JSON is a **partial** object of `{ key: value }` using the same keys as the config export. Keys that are not in the snippet keep their current values.
- Also accept a full config export (the object the "Export" button produces), and a run log or map export: if the pasted object has a `config` or `config.values` field, use that.

## Validation (before applying)
- Unknown keys: don't apply them, list them as warnings ("unknown key: pumpMinArch").
- Values outside the schema's `min`/`max`: apply, clamped to the range, and show a warning with the original and clamped value. If the schema range is too narrow for the value we want to test, that's useful to know.
- Wrong type or invalid JSON: apply nothing, show the error.

## After applying
- Show a short **diff** of what changed: `key: old → new`, grouped by panel group.
- The panel controls update to the new values, and the "differs from default" markers update too.
- An **Undo** button that restores the values from before the last paste.
- The current preset becomes "custom (unsaved)", with a one-click **"Save as preset…"** that asks for a name.
- Applying does not restart the run. A checkbox **"Restart after apply"** (default on) restarts at the top, so each test starts clean.

## Run log integration
- Every config change made through paste (and through the panel, if it isn't logged yet) appears in the run log's `configChanges` with the tick, key, old and new values.
- The run log `preset` field shows the preset name, or "custom", plus the list of keys that differ from default.

## Done when
I can paste `{"pumpMinArc": 20, "pumpFullArc": 35}`, press Apply, see the diff, ski a run that starts from the top with those values, undo back to the previous values, and save the result as a named preset. Pasting an unknown key or an out-of-range value shows a clear warning. The replay check still passes on a run made after a paste.
