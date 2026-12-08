# Swish Run — Visual Pass 3: Character System

## Context
The current skier is built from smooth spheres and ellipsoids: an egg-shaped white torso, a round head and sausage limbs. It looks like several ellipses glued together, it doesn't match the faceted low-poly world, and white disappears against the snow. The skis almost vanish when going straight, and in a turn they look like a hollow dark rectangle.

We will have several selectable characters. Six already exist in the config layers (`base`, `green`, `orange`, `purple`, `yellow`, `teal`), each with different physics multipliers. This pass builds **one character system** (one skeleton, one pose system, shared parts and colour slots) and uses it to give each of the six its own look.

**Target style** (references: *Lonely Mountains: Downhill* and *Grand Mountain Adventure*. Take the approach only, never their assets or exact look):
- Faceted low-poly with **flat shading and flat colours per face, no textures**. Same facet scale and the same lighting as the world. No outlines.
- **Small and simple:** few polygons, clear colour blocks, **no face** (helmet and goggles cover the head). Detail goes into the **silhouette and the motion**, not the model.
- **Slightly stylized proportions:** slightly bigger gloves, boots and helmet, so the pose reads at a distance. Not chibi.
- Tone: for teens, flowing and fun, not childish. Personality comes from build, outfit and motion.

Rules: **rendering only.** Nothing here changes the simulation, physics, the hitbox (`skierRadius` stays equal for all characters), the camera target (it follows the physics position, never a bone), bots or checks. Determinism and replay must stay identical, with identical hashes. The bots and headless checks must not need the model. Every new visual parameter goes into the config schema as `kind: cosmetic` in the **Visuals** group (character-specific look values go in the character's cosmetic data), with range, unit and description.

## 1. Build approach
- Build the character **in code from faceted segments**: each body part is its own low-poly mesh (tapered prisms with 5–8 sides, bevelled boxes, faceted domes) with flat shading, parented in a joint hierarchy. No skinning needed. Small gaps at the joints are fine in this style.
- **Joint hierarchy:** pelvis → spine → chest → neck → head; chest → shoulder → upper arm → forearm → hand (L/R); pelvis → thigh → shin → foot (L/R).
- **No smooth spheres or ellipsoids** anywhere.

## 2. Proportions (reference height 1.75 m, `average` build)
Use these as a starting point and expose the main ones as parameters:
- The head with helmet is about 1/6.5 of the height, slightly larger than real.
- Shoulders about 0.46 m wide, waist narrower than the chest, hips about 0.36 m.
- Thighs thicker than shins and tapering toward the knee. Forearms taper toward the wrist.
- Gloves are about 1.3× a realistic hand size. Boots are chunky blocks, about 1.2× real.
- **Skis:** 1.65 m long, about 7 cm wide, solid (never hollow), with a slightly raised tip, in the character's ski colour, with a lighter top sheet so they read from behind.
- **Poles:** thin, with small baskets and a grip at the glove.

**Builds** on the same skeleton (scale and shape changes only, about the same height; the hitbox is unchanged):
- `average`: the default.
- `broad`: wider shoulders and chest, thicker limbs, slightly lower stance.
- `slim`: narrower, longer-looking limbs.

## 3. Skis on the snow, legs follow (important)
- The skis are **not** children of the foot bones. Each ski is placed on the snow surface along the **physics ski direction**, at its edge angle, and stays there in a crouch, a lean or a skid. Stance width is a parameter.
- The legs reach the skis with **two-joint IK** (hip → knee → ankle). The pelvis height comes from the pose (crouch, tuck, extend). The knees bend forward and slightly into the turn. The feet never slide on the skis or sink into the snow.
- In the air, the skis follow the physics orientation and the legs tuck up to them.
- The poles attach to the hands. In a turn, the inside pole can plant briefly (cosmetic, optional).

## 4. Pose system on the new rig
Move the existing pose logic (from visual pass 1) onto this rig, driven only by the sim state:
- **Base stance:** knees and hips bent, chest slightly forward, hands forward and wide, elbows out.
- **Tuck:** low, chest near the thighs, poles under the arms.
- **Turn:** lean and **angulation**. The hips move into the turn, the upper body stays more upright and faces down the hill, and the outside hand moves forward. Scale with edge angle / lateral acceleration.
- **Crouch / extend:** follow the crouch input and charge; extend pops the body up.
- **Skid:** the skis turn across, the body braces more upright, and the arms go out for balance.
- **Air:** compact, absorbing on landing.
- **Finish:** a short gesture after crossing the finish line (a fist pump, or poles raised). One per character, from a small set.
- Smooth blending between poses, no snapping. Expose blend speeds, the lean amount and the angulation amount.
- Keep the existing cosmetic crash ragdoll / tumble working on the new rig.

## 5. Outfit parts and colour slots
Shared, swappable parts:
- Helmet (2–3 shapes), goggles (strap visible from behind), optional beanie over the helmet (with a pom-pom), optional hood.
- Jacket: fitted race suit or baggy jacket. Pants: fitted or baggy.
- Gloves, boots, skis, poles.

Colour slots per character: **primary** (jacket), **secondary** (pants), **accent** (helmet stripe, goggle strap, ski top sheet), **gear** (boots, gloves, usually dark), and an optional **stripe** colour for a band across the jacket.

Rules: the primary colour is never white, red or blue (red and blue are the gate colours, and white disappears in the snow). Every character must stay clearly readable against both sunlit snow and shaded snow.

## 6. The six characters
Each one's look hints at how it skis:

| Id | Build | Outfit | Colours (primary / secondary / accent) | Feel |
|---|---|---|---|---|
| `base` | average | fitted jacket, fitted pants, helmet | graphite / near-black / orange, with a white stripe | the all-rounder |
| `green` | average | fitted race suit, helmet | green / dark green / light yellow | steady, "on rails" |
| `orange` | broad | baggy jacket with hood, baggy pants | orange / charcoal / yellow | the heavy truck |
| `purple` | slim | fitted race suit, helmet | purple / near-black / pink | fast and nervous |
| `yellow` | average | baggy jacket, fitted pants, helmet | yellow / dark teal / white | the air specialist |
| `teal` | average, wider stance | baggy jacket, baggy pants, beanie over helmet | teal / cream / orange | board-like, laid back |

Pick exact colours that work under all three lighting presets (morning, midday, late afternoon).

## 7. Character preview screen (dev menu)
Add a **Characters** screen to the dev menu:
- All six characters side by side, standing on lit snow under the current lighting preset.
- A turntable toggle, plus a "view from behind" button that uses the in-game chase camera angle and distance.
- Pose buttons: stance, tuck, turn left, turn right, crouch, extend, skid, air, finish. Each one sets every character to that pose at once.
- I'll use this screen for screenshots to review the look, so it must not depend on running a map.

## Performance
One character on screen while racing. Keep it light: about 1–3k triangles per character and shared geometry for the parts. The skier casts and receives shadows on high; low quality keeps the shadow but can simplify it. Hold 60 FPS on a mid-range laptop.

## Out of scope
Character selection UI art, unlocks, new physics for characters, a snowboard model, sound, menus.

## Done when
- No smooth spheres or ellipsoids remain on the skier. It matches the faceted world, with flat shading and no outlines.
- From the chase camera, the silhouette reads clearly: knees, hips, elbows and long, solid skis. The jacket colour stands out against both sunlit and shaded snow.
- The skis stay on the snow along the physics direction in every pose, and the feet never slide or sink.
- Stance, tuck, turn (lean + angulation), crouch, extend, skid, air and finish all read clearly and blend smoothly.
- The six characters look clearly different (build, outfit, colours) and none uses white, red or blue as its primary colour.
- The Characters preview screen works with all pose buttons.
- 60 FPS on high. All checks pass, including determinism and replay, with identical results to before this phase.
- Report back: the triangle count per character and FPS on high and low.
