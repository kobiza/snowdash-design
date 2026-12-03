Snow Dash — knowledge extraction
This covers everything except the camera (section 3, which you said is already covered). Nothing in the project was changed. Paths are relative to src/engine/threejs/ unless marked otherwise.

1. Platform and tech stack
Engine	three.js ^0.184 in plain imperative code (no React Three Fiber). Post effects come from three's built-in example modules (three/examples/jsm)
UI	React 18, used only for the HUD, menus and modals. It sits as an overlay on top of the canvas
Language	TypeScript (.ts/.tsx) for the game; the platform shell is JSX
Build	Vite 8. npm run check runs lint, typecheck and build in one go
Dev tooling	leva debug panel (dev preview only), canvas-confetti
What the platform supports, and what this game uses
Capability	Status here
3D, custom meshes	✅ Everything is procedural geometry (no model files)
Custom shaders	✅ Hand-written GLSL ShaderMaterial for the frost-vapor aura (vapor-aura.ts)
Post-processing	✅ Bloom, vignette and image-based ambient light (postfx.ts)
Terrain or heightmaps	❌ Not used. The slope is a flat plane
Web Audio	Only partly. Sound effects are pooled HTMLAudioElements. The runtime suspends three's shared AudioContext when the tab is hidden
Multi-touch	✅ Pointer Events, tracked per finger. Steering only uses the first finger
Fullscreen or orientation lock	❌ Not implemented anywhere
Gamepad	❌ Not implemented
localStorage	✅ Best score, mute setting, guest stats, cached profile, leaderboard version
Backend, accounts, leaderboard	✅ Platform sign-in plus a PlayerProfile data table (details below). No backend functions
Asset uploads	Sounds are hosted on the platform's media CDN. No images or models are loaded
Verification API	window.__gameix.verification, only in dev builds (gameix/verification.ts, runtime.ts:160)
PlayerProfile table:

Fields: userId, nickname (3–15 characters), nicknameLower (for uniqueness checks), countryCode, countryFlag, highScore, runsPlayed, bestLevel.
Access rules: everyone can read. Only the owner can create, update or delete their own profile.
Leaderboard query: filter({highScore:{$gt:0}}, "-highScore", 20).
Rank: counts the profiles with a higher score (up to 5,000).
Performance constraints that came up
Mobile frame rate was sluggish. Fixes, in device.ts and Game.tsx:
Touch devices are detected with matchMedia("(pointer: coarse)").
Pixel ratio is capped at 1.5 on touch devices and 2 on desktop.
Sun shadow map is 1024 on touch and 2048 on desktop.
Canvas antialiasing is off, because the bloom composer renders into its own buffers and the antialiasing was pure cost.
powerPreference: "high-performance".
Expensive lights removed: the old Flame Surge PointLight was replaced with emissive meshes.
Particles: all of them go through one InstancedMesh per effect (particle-batch.ts). Spray is 56 puffs.
Obstacles are not instanced. They are pre-built pools of Groups that share geometry and materials: 100 trees, 60 rocks and 6 ramps in slope-world.ts, plus 16 scenery tree patches and 24 drifts. Reusing the objects keeps memory allocation flat, but every visible tree is still several draw calls.
⚠️ An earlier "use InstancedMesh for obstacles" preference was never applied to obstacles, only to particles.
No memory allocation in the frame loop: scratch vectors are reused, picking a free hazard avoids temporary arrays, and lane-check functions are defined once outside the loop (powderloop.ts near inPortalLane).
React re-renders were the hidden cost. Distance, XP and skill meters are written straight to the DOM every frame (hud/live-meters.ts, hud/LiveHud.tsx). React state only syncs those numbers about once per second.
2. Game loop and timing
The loop: renderer.setAnimationLoop (built on requestAnimationFrame) with a variable timestep clamped to 50 ms:

// runtime.ts:165
const frame = (time: number) => {
  if (disposed || doc.hidden) { lastTime = undefined; return; }
  if (isPaused()) { lastTime = undefined; draw(); return; }   // keep drawing while paused
  const delta = lastTime === undefined ? 0 : Math.min(Math.max((time - lastTime) / 1000, 0), 0.05);
  lastTime = time;
  options.update?.(delta, runtime);
  input.endUpdate();          // drop key presses nobody took this frame
  draw();
};
renderer.setAnimationLoop(frame);
Game-side time scaling happens inside powderloop.update:

delta *= zone.timeScale (the 20% slow-down from the zone effect).
During the level-up shockwave, time eases from 1.0 down to 0.25 over 0.5 s. The countdown for that shockwave uses the real, unscaled delta.
Clock reset on blur, tab hidden and pause. It also clears held input:

const resetClock = () => { lastTime = undefined; input.clear(); };
target.addEventListener("blur", resetClock);
doc.addEventListener("visibilitychange", resetClock);
runtime.onDispose(registerPause({ pause: resetClock, resume: resetClock }));
runtime.onDispose(() => resumeGame("player"));   // release the player's pause, keep the editor's
One shared pause for everything (gameix/pause.ts). Each source holds the pause, and the game only resumes when the last one lets go:

export type PauseSource = "studio" | "hidden" | "player";
const holders = new Set<PauseSource>();
export const isPaused = () => holders.size > 0;
export function pauseGame(s: PauseSource) { if (holders.has(s)) return; holders.add(s); if (holders.size === 1) changed(true); }
export function resumeGame(s: PauseSource) { if (!holders.delete(s)) return; if (holders.size === 0) changed(false); }
export function registerPause(h: { pause(): void; resume(): void }) { handlers.add(h); if (isPaused()) h.pause(); return () => handlers.delete(h); }
// editor events: gameix:studio-pause / -resume / -hide / -show (hide/show are confirmed with -hidden / -shown)
Hidden tab (runtime.ts:184):

Stops the animation loop entirely.
Suspends three's shared AudioContext.
When shown again, it resumes only the audio that hiding had suspended.
Player pause (Game.tsx):

Esc, P or the ❚❚ button calls pauseGame("player").
Pause is blocked during card selection, the Prize Wheel and the countdown.
Resuming shows a 3-2-1 countdown, 650 ms per step. The game only unfreezes on the last step.
Restart, mode switch and main menu use resumeNow(), which skips the countdown.
Audio follows pause: registerPause stops all sound pools and the music.

4. Player movement and physics
Model
The skier never moves forward. They stay at z = 0, and the world scrolls toward them at speed × dt.
Steering: the skier only moves sideways (x). Steering input from −1 to 1 sets a target sideways speed, and the actual speed eases toward it:
// carving.ts carveStep (also used by the headless simulator)
const desired = steerInput * maxV;
let response = (steerInput !== 0 ? Math.max(base, S.response) : base) * responseMult;
if (response > base && desired * state.vx < 0) response *= S.counterSteer;   // snappy reversals
state.vx = damp(state.vx, desired, response, dt);
state.x += state.vx * dt;
Constants
Constant	Value	Where
Max sideways speed (maxV)	maxLateralSpeed 11.8 × lateralSpeedScale 1.25 = 14.75 m/s, × skill multiplier. Capped at 25 (32 with Time Carve). Powder Surge multiplies by ×1.25 after the cap	speed.ts, steering.ts, gameConfig.CARVE_CAP
Response while steering	22. Doubled (×2) when steering against the current slide	steering.ts
Response when released (damping)	3.2, × grip skill	tuning.ts
High-speed turn boost	Up to +12.5%, fading in from 26 m/s to peak speed (39.5 m/s)	director.turnResponseAt
Lean	-turn × 0.33 × 1.25, smoothing rate 8	carving.ts
Heading (yaw)	-turn × 0.7 × 1.25, smoothing rate 3.5. It lags on purpose to give a drift feel	carving.ts
Forward speed	23.5 → 26 (2 km) → 32.5 (4 km) → 39.5 (6 km), held until 8 km, then +2.8 per 1,000 m, 47.9 at 10 km, then ×1.025 per 2 km with no cap	director.ts
Crouch and bob	`-	turn
Collision
Everything is a 2D circle check on the ground plane (x and z): (dx² + dz²) < (r + hitbox)².
Skier hitbox: 0.42 m. Skills never change it.
Obstacle radii: trees 0.62, rocks 0.95 × scale (scale 0.7 / 0.82 / 0.94), scenery trees use their own radius.
Only obstacles near the skier are checked (|z| ≤ 3) each frame.
Ramps use a box footprint instead: |dx| < r + hitbox×0.5 && |dz| < 1.6.
After a hit: 1.2 s of invulnerability and a 5 m/s sideways knock.
While airborne, nothing collides.
Ramps and jumps
The jump is scripted, not physics. Touching the ramp's footprint calls jump.launch(), which plays a sine arc:
Height: y = sin(π·t/air) × 6 m, with air = 1.5 s.
The body tucks forward by -arc × 0.3, and the shadow stays on the snow.
The ramp mesh is decoration only: an extruded quadratic profile with glowing chevrons (ramp-model.ts).
Clearance zone (ramps.ts): nothing spawns on the 22 m run-up, the ramp itself (4 m), or the landing area. The landing sits at speed × airTime downhill, kept clear from 8 m before to 14 m after, with 1.8 m of side margin.
What felt good and what felt bad (from the tuning history)
Bad:

Relative drag steering: the finger ran into dead zones once it reached the screen edge.
Mushy, slow-responding sideways velocity.
Hard on/off key input.
Sudden difficulty jumps.
Rock walls with no way through.
Crashing straight after picking a card.
Scenery trees the skier passed through like ghosts.
Good, and kept:

Absolute screen-position steering with a ^1.3 response curve.
Fast response (22) with a ×2 counter-steer, so reversals feel instant.
A 100 ms ramp on keys, which allows small corrections.
A heading that lags behind the lean, which reads as a drift.
Graduated difficulty curves.
An extra 1 m of side clearance around rocks.
A level-up shockwave and grace distance.
Solid scenery trees.
5. Input
Keyboard (input.ts)
Focus: only listens while the game container has focus (tabIndex = 0).
No page scroll: arrow keys and Space call preventDefault, so the page never scrolls.
Key repeat ignored: a press is only recorded when the key wasn't already down.
const hold = (code) => { if (!down.has(code)) presses.add(code); down.add(code); };
const keydown = (e) => {
  if (doc.activeElement !== host || e.ctrlKey || e.metaKey || e.altKey) return;
  if (movementCodes.has(e.code)) e.preventDefault();
  hold(e.code);
};
take(code) { return presses.delete(code); }   // true once per press
press(code) { presses.add(code); }            // one-shot presses such as the swipe
endUpdate() { presses.clear(); }              // a key pressed on a menu doesn't act later
Steering keys: ←/→ or A/D give an axis of −1, 0 or 1. It eases toward the target over 100 ms (keyRampMs).
Surge: Space or ↑ fires Powder Surge.
Pause: Esc or P.
Menus: Enter or Space starts a run. On the cards, 1/2/3 picks and R rerolls.
Mouse: doesn't steer in the current steering mode.
Touch steering (carving.ts)
Steering is set by where the finger is on the screen, not by how far it moved.
The first finger that touches down is the one that steers.
Swipe up: moving that finger 35 px up fires the surge, once per touch.
const screenSteer = (clientX) => {
  const n = clamp((clientX / innerWidth) * 2 - 1, -1, 1);
  const m = clamp((Math.abs(n) - 0.06) / (0.8 - 0.06), 0, 1);  // 6% dead zone, full turn at 80%
  return Math.sign(n) * Math.pow(m, 1.3);
};
// pointermove: if (startY - y > 35) { swipe.onUp(); swipeFrom = null }
// release: stickOut = damp(stickOut, 0, 8, dt)   // eases back to straight
Browser issues solved
No scrolling, zooming or text selection while playing: touch-action: none and user-select: none on the game container (touch.ts:204).
No long-press menu: contextmenu is blocked.
Fingers don't get lost: pointer capture keeps a finger tracked when it slides off the element. Synthetic pointers throw on capture, so that call is wrapped in try/catch.
Clean input on focus loss: blur, tab hidden, pause and restart clear all keys and fingers (input.clear(), releaseAll()).
Multi-touch: each finger is tracked by its pointer ID. On-screen buttons stay held as long as any finger is on them. Steering ignores the second finger.
Focus returns to the game after every menu, card pick and wheel (runtime.input.focus()), so the keyboard keeps working.
Touch and desktop hints swap automatically: a keypress switches to desktop mode, and touch is detected early on the window's pointerdown.
Gamepad: none.

6. Visuals and assets
Everything is procedural: there are no model or texture files.

Palette (models.ts): sky #e0f2fe, snow #fbf6ea, coral #f2806b, mint #8fe0bf, butter #ffd95c, helmet #7fa6d9, teal #2fa392.

Skier (createSkier, about 200 lines)
Style: chibi proportions built from RoundedBoxGeometry, capsules and spheres, all MeshStandardMaterial.
Parts: long teal skis, chunky boots with bent shins, a three-row quilted coral jacket, a mint backpack, a scarf collar plus a 4-segment trailing tail, arms with poles, an oversized head with a dome helmet and wrap goggles. The upper body tips 0.24 rad forward into a crouch.
Scale and animation: scaled ×1.7. userData.body leans and bobs, and userData.scarf flutters (skier-fx.animateScarf).
Skis: a thin rectangle swept along a curve, which gives them an upturned tip and tail:
for (let i = 0; i <= 24; i++) { const t = i/24; const z = len*0.42 - t*len;
  let y = 0; if (t > 0.8) y = ((t-0.8)/0.2)**2 * 0.16; if (t < 0.1) y = ((0.1-t)/0.1)**2 * 0.06;
  pts.push(new THREE.Vector3(0, y, z)); }
new THREE.ExtrudeGeometry(shape, { steps: 40, bevelEnabled: false, extrudePath: new THREE.CatmullRomCurve3(pts) });
Trees
Stacked cones are merged into one crown mesh, with optional snow caps, and the result is cached per variant:

for (let i = 0; i < tiers; i++) { const t = i/(tiers-1); const r = 0.95 - t*0.55, h = 0.85 - t*0.2;
  const y = 0.6 + i*0.42 + h/2; crowns.push(new THREE.ConeGeometry(r, h, 14).translate(0, y, 0)); }
trunk = new THREE.CylinderGeometry(0.12, 0.16, 0.5, 10).translate(0, 0.25, 0); crown = mergeGeometries(crowns);
Obstacle trees: 4 tiers, with snow caps.
Scenery trees: 3–4 tiers, no snow, no shadows, in patches of 1–5 trees.
Rocks
A sphere warped with sine waves, then flattened. There's also a half-sphere snow cap:

const geo = new THREE.IcosahedronGeometry(1, 4);
for (each vertex v) { const n = sin(v.x*2.1+seed)*0.07 + sin(v.y*2.7+seed*1.7)*0.06 + sin(v.z*1.9+seed*0.6)*0.07;
  v.multiplyScalar(1+n); v.y = v.y < 0 ? v.y*0.35 : v.y*0.85; pos.setXYZ(i, v.x*1.1, v.y, v.z); }
geo.computeVertexNormals();
Gates, ground and backdrop
Gates: two flags (pole cylinder plus a 6-segment cloth plane, which waves), scaled ×1.7, placed 2.4 m from centre. Colours alternate red #ff4f5e and blue #3f7cff. A faint line on the snow marks the gate, and the flags glow when passed. The pool holds 6 gates.
Snow: a 512 px canvas texture with soft radial blobs drawn at every wrapped copy so it tiles without seams, 6 icy patches and 160 sparkle flecks. It repeats across the ground and scrolls by moving its texture offset.
Ground and backdrop: a 160 m plane that follows the camera sideways, low flattened-sphere snow drifts, and four cone mountains at z = −120 that ignore fog.
Shadows: real shadow maps, plus a cheap translucent disc under every object.
Effects
Ski tracks: 60 pooled planes, one every 0.32 m, fading out over 7 m.
Snow spray: 56 instanced puffs with gravity of 6 m/s². Hard carves throw snow to the outside of the turn.
Skill effects (skill-fx.ts): instanced particle bursts, shockwave rings, XP sparks flying from the gate flags, the level-up wave, shatter debris, a frost-shield shell, Sky Rush streaks and the golden chest.
Powder Surge aura: a custom GLSL shader with a swirl displacement that streams back into a vapor cone, rim lighting and normal blending.
Screen effects: bloom (threshold 3.6, so only emissive objects bloom), vignette, camera shake, a brief zoom punch, FOV widening at speed, CSS speed streaks, a red adrenaline vignette, damage and heal flashes, and confetti on a new best.
7. Audio
Sound effects: 15, in audio.ts. Most are Kenney CC0 library clips; whoosh, run-over and sizzle are generated clips. All are hosted on the platform's media CDN.
Playback: a pool of 3 HTMLAudioElements per sound, with per-sound volume. play(name, rate, gain) changes playbackRate with preservesPitch = false, which makes the rising chime on Perfect Center chains.
Unlock: audio only starts after a player gesture (unlock()).
Mute: saved in localStorage (powderloop-muted).
Pause: registered with the shared pause, so sounds and music stop.
Music: none. MUSIC_URL = null. The playback code is ready (looping, volume 0.28), but a track was never added. This is still an open to-do.
8. World generation
Every spawn rule is shared with the simulators (slope-rules.ts).

Spawn band:

Obstacles appear at z = −100 ±4.
They're centred on x + clamp(driftVx × 2.5 s, ±30), so the band leads toward wherever sustained sideways drift is taking the skier.
The band spans ±20 m.
Hazard rows:

A row spawns every 10.5 m ÷ density × spacingScale.
Density grows from 0.8 to 1.48 between 0 and 6 km.
spacingScale = max(1, speed/28) from 2.5 km on, which keeps reaction time constant as speed rises.
Each row has 2–4 obstacles, with more as distance grows.
What each slot holds:

The first slot may be a ramp: 0.2 × rampDensity chance, from 3 km.
Other slots are rocks at a share of 26% → 35% (from 6 to 8 km) → 45% (by 24 km), and trees otherwise.
Fair placement:

export function findRowSpot(center, spawnWidth, r, placed, gap) {
  for (let tries = 0; tries < 8; tries++) {
    const hx = center + rnd(-spawnWidth, spawnWidth);
    if (placed.every(o => Math.abs(o.x - hx) > o.r + r + gap)) return hx;   // gap = 1.8 × spacingScale
  }
  return null;   // leave it out rather than squeeze it in
}
// rocks use r + 1 m as their spacing radius
Spots that are rejected:

The checkpoint buffer: 60 m before to 80 m after the line.
A gate's clear lane: 22 m approach, 8 m exit, 2.4 + 1.2 m sideways.
In front of the Secret Portal.
A ramp's clearance zone.
A newly spawned ramp also removes any trees or rocks already in its zone.

Gates:

One every 150 m (the first at about 60 m).
Up to 10 tries for a spot whose lane is clear. If none is found, it tries again next frame.
Scenery trees drifting into an active gate lane, a ramp zone, the portal lane or a checkpoint buffer are cleared out every frame.
Freezes:

The level-up shockwave clears the slope from 15 m behind the skier to the horizon.
Nothing spawns from the shockwave until 35 m after the card is picked.
Despawn:

When an obstacle passes z > 8, or drifts more than 60 m sideways from the skier.
Scenery recycles ahead, and wraps sideways within ±42 m of the camera.
Pickups: a roll every 320 m: heart 7%, XP orb 9% (× the Lucky Socks multiplier). They only spawn where there's 3 × 6 m of clear space.

9. UI and HUD
React overlay built from Hud.tsx, powderloop.css and hud/*, using useSyncExternalStore on a small external store (state.ts).

Screens
Screen	Contents
Title	Snow Dash title, Start run, Leaderboard, Share Game, a controls hint that switches between touch and desktop, best score, account chip in the corner (guest / player / signed in without a profile / offline)
Playing	HP bar and XP bar with level and skill meters (StatusBars); distance below them, centred, with pause and mute; "To beat" target during a friend's challenge; callouts; checkpoint banner; "SWIPE UP" / "SPACE" prompt when the surge is ready; tags for playground and test runs
Overlays	Skill cards (3 offers with rarity frames, reroll) and the Prize Wheel
Pause menu	Resume, restart, mode switch (preview only), main menu, current build
Countdown	Large 3-2-1
Wipeout	Distance, gates and level; personal-best celebration card with confetti; guest sign-in prompt; Ski again, Share or Share Your Comeback, Leaderboard
Modals	Profile setup (2 steps: nickname, then country), leaderboard (paged, your rank pinned, "would rank #X" for guests), challenge invite, toasts
Layout:

Portrait-first, built with a flexible top bar.
There are no orientation-specific layouts.
On desktop it's the same layout, with the controls hint switched to keys.
user-select: none across the HUD.
Dev tools (dev preview or ?dev=1 only):

Leva tuning panel.
Speed slider.
Summit sliders.
Dev Run setup: start at a chosen checkpoint with a preset build.
Balance Test and Build Simulator buttons.
Sharing:

Uses navigator.share, falling back to the clipboard.
If the player cancels the share sheet, nothing happens (no error toast).
Challenge links: ?challenge=<m>&name=…&country=…, with values URL-encoded. Malformed links are ignored, and the legacy ?challenge=true&score= format still works.
10. Testing tools
Balance Test (balance/balanceSim.ts)
Runs: 50 headless runs from 0 to 8,000 m with no skills.
Real game logic: it uses the actual director, row spawner, scenery patches, carveStep physics and hitbox, simulated in 1/45 s steps.
The bot:
Only sees obstacles inside a reaction window of 350–550 device pixels on a 390×844 phone at 2× pixel density, which is about 16–42 m ahead.
An obstacle must have been visible for 0.2 s before the bot reacts.
It decides every 0.1 s, planning 2 s ahead in 1/20 s steps and scoring candidate lines by cost.
It steers through the real physics with ±0.08 random wobble.
Measures per 2,000 m stage:
Share of runs with no hits, and average hits.
Tight squeezes (passing with less than 0.4 m of clearance).
Unavoidable hits.
Share of runs reaching 8,000 m, and average wipeout distance.
Verdict: Easy (70% or more of runs with no hits), Balanced (40% or more, the target), Hard (15% or more, or 1.5 average hits or fewer), Too Punishing.
Not simulated: gates.
Build Simulator (balance/buildSim.ts)
Runs: 200 seeded runs per bot style, up to 30,000 m, in 10 m steps.
Statistical, not physics: hits per metre = 2.3e-5, scaled by speed^3.4 and carve^1.3, and cut 36% per Pro-Evolution owned. It also counts gates, checkpoints, the wheel, pickups and clean-segment HP gains.
Bot styles: Random (passes 45% of gates), Balanced and Synergy (80% each). They differ in how they pick cards.
Measures:
Average wipeout distance and share of runs past 16,000 m.
Average level at wipeout and at 16,000 m.
Levels gained per checkpoint and Pro-Evolutions owned.
The median run's final build.
Overpowered combos: flagged OP if average distance is 1.35× the overall average or more, or if 60% or more of runs pass 16,000 m.
Play This Build loads a result into a Dev Run.
11. Lessons learned
Hard bugs and their fixes
Steering dead zones on mobile: relative drag ran out at the screen edge. A clamped drag origin helped, but the real fix was absolute screen-position steering.
Unfair difficulty: sudden difficulty jumps and rock walls with no way through. Fixed with continuous curves, rocks replacing tree slots instead of being added, an extra 1 m around rocks, findRowSpot returning nothing instead of forcing a spot, and spacing that grows with speed.
Crashing right after a card or the wheel: fixed with the shockwave that wipes the slope, a no-spawn grace distance, 2 s of invulnerability, and slow-motion before the cards.
Ghost scenery trees, and trees inside gates or ramps: scenery became solid, and every frame it gets cleared out of gate, ramp, portal and checkpoint zones.
Mobile frame rate: pixel-ratio cap, smaller shadow map, canvas antialiasing off, PointLight removed, instanced particles, no allocations in the frame loop, and direct DOM writes for the live HUD instead of React state.
Guest-to-account merge: on sign-in the scores merge with max(guest, cloud). Guest data stays on the device until the save succeeds, so a failed save can be retried. The run count is only added once. If the player skips profile creation, the merge still runs when they create it later.
Stale cached data after rebalancing: fixed by stamping a version on the leaderboard save (saveVersion.ts), which clears old local data and scores.
Key presses leaking across menus: a press made on a menu acted once the run started. Fixed by dropping untaken presses at the end of every frame (endUpdate) and clearing input on blur.
What I'd do differently
Real instancing for obstacles from day one (one InstancedMesh per part, using instance colour for variants), not pooled Groups.
Design the camera, view distance and spawn horizon together, and scale them with speed. Here the fog sits at 50–115 m and spawns at a fixed 100 m, so the warning time halves at high speed.
Decide orientation early (landscape-first, or both) and test the touch layout for it.
Make sure the speed curve can't contradict itself. The 58 m/s ceiling is never reached because the Summit formula takes over at 47.9 m/s and has no cap.
Use Web Audio buffers for sound effects instead of HTMLAudioElement pools, for lower latency, pitch control and a mixer. Add music in the first build.
Keep every gameplay number in one config file from the start, the way gameConfig.ts, slope-rules.ts and director.ts ended up, so the simulators always play the same rules as the game.
Treat a miss as a real event. A missed gate currently has no effect outside the bonus track.
Platform quirks to know from day one
The editor pauses and hides your game. Use the shared pauseGame/registerPause module for every pause, and keep drawing while paused so the editor can still show the game.
Dev-only code must be gated: import.meta.env.DEV is the preview build. The verification API and playground only exist there; production gets them only with ?dev=1. ⚠️ The comment in env.ts still says production requires a profile to play, which is out of date since the guest-first change.
Data records are shared live across branches, but table schemas and frontend code are branched. Backend functions can't be created or edited on a branch.
Assets: load audio from the platform's CDN links returned by its asset tools. Never make up URLs.
Audio must be unlocked by a gesture. Call audio.unlock() on Start.
Checks: run npm run check (lint, typecheck and build) once, at the end of a batch of changes.
Sharing and link previews: the published game's title, description and preview tags come from the game's details, not from index.html.
