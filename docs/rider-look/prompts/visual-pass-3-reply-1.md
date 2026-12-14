# Visual Pass 3 (R3): reply to the first report

Thanks, that's the right track. Answers, one new check, then continue.

## 1. New check first: the rider looks like it's standing, not skiing
On the snow the race rider looks fairly upright, closer to the Locker's **Standing** than to **Ski stance**. The rig has one input the race must never set: `stand` (Locker only; `stand: 1` is the Standing pose). A likely cause: the reused input object for the race rig started as a copy of `PRESETS['Standing']` (or is shared with the Locker), so `stand` stays 1 while you write the 13 channels into it.
- Check the race rig's input object and make sure it has **no `stand` key** (or `stand: 0`), and that it isn't the Locker's object.
- Add the full input object, every key, to `swish.rider.probe()` (not only the 13 channels and the root), so this shows in one call.
- **The crouch shows the same thing:** with crouch held, the rider doesn't read as crouched. It looks more like the old skier's normal riding stance. That fits a leftover `stand: 1`: it lifts the body back up by about the depth of a crouch. In our studio, from `channelsToBody`:

| Input | Pelvis height | Forward lean |
|---|---|---|
| `{}` (Ski stance) | 0.860 m | 0.20 rad |
| `{ crouch: 1, tuck: 1 }` (Crouch) | 0.730 m | 0.75 rad |
| `{ crouch: 1, tuck: 1, stand: 1 }` | 0.855 m | 0.59 rad |
| `{ tuck: 0.5 }` (a glide at speed) | 0.834 m | 0.35 rad |
| `{ tuck: 0.5, stand: 1 }` | 0.959 m | 0.19 rad |

With `stand: 1`, a held crouch ends up about as high as Ski stance, and a glide almost as high as Standing (0.985 m). With crouch and tuck both at 1, the race rider should look like the Locker's **Crouch**.
- Report, for four moments on Skill Run (a straight glide, a carved turn, a tuck at speed, and crouch held before a jump): the probe's channels, and `swish.rider.hash(<that input without the root>)` next to `swish.locker.hash({ rider: 0, pose: <the same input> })`.
- Give me shot-mode pictures from the chase camera, kit and classic at the same tick (`swish.rider.model('kit')` and `'classic'`), for two of those moments: the straight glide and the crouch held.
- If `stand` was not the cause, don't change the stance or the crouch yourself. Report the numbers and the pictures, and I'll tune both in the kit.

## 2. Skis up to 12 cm above the snow for ~0.15 s after landing
None of the four options. This is the kit's job: we'll send kit drop 1.1.1, where `setPose` takes a new input **`ground`** (1 = on the snow, 0 = in the air). With `ground: 1` the kit keeps the skis on the snow, while the rest of the air pose still eases out as today.
- Already now, pass `ground: 1` whenever the sim mode is on the snow (ride, and anything that isn't air), and `ground: 0` in the air, in the same reused input object. Kit 1.1.1's `setPose` reads it. Today's `setPose` ignores unknown keys, so nothing changes until the drop.
- Show `ground` in `swish.rider.probe()`.
- Don't change the pose driver or the recordings.

## 3. Middle of the ski base up to 2.4 cm above the snow on edge
Accepted. The ski is tipped on its edge, so the middle of the base sits higher than the edge that touches the snow. In `probe()`, keep reporting the gap at the edge that touches the snow (the lower edge), as you did: that one must stay within 3 cm.

## 4. Then continue
Continue with what was left: the in-browser pass (switch riders, compare classic and kit, FPS on high and low on Skill Run) and the final report, with §1's results in it.
