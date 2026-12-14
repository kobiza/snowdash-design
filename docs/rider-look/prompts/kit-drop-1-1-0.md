# Swish Run — Rider Kit Drop 1.1.0

## Why
The posable rider rig from our Character Studio. Until now the kit built new geometry for each pose (`buildRider(look, pose)`), which fits the Locker but not the race. Kit 1.1.0 adds `riderkit/rig.js`: the rider is built once, then `setPose` moves its parts from the race's pose channels every frame, with no allocations. This drop puts the rig in the **Locker only**: the Locker builds its riders with the rig, shows them **Standing** by default, and can play a pose recording (dev). The race skier stays exactly as it is; the next prompt puts the rig in the race. It also adds slot labels to the kit API, so the game no longer needs to import `GEAR` from `catalog.js`. Build on the latest published build, and don't undo anything other prompts changed. The game runs kit 1.0.1; this drop brings it to 1.1.0. It follows the rider kit protocol (3.2a): copy the changed files verbatim, check every file against the new manifest, make only the game-side changes in §2, no redesign.

## What's new
- New kit files: `riderkit/rig.d.ts`, `riderkit/rig.js`
- Game-side changes: §2

## Rules
- **Copy the kit files verbatim.** No TypeScript conversion, no added or removed comments, no formatting, no renames, no reordering, no "fixes" (unused variables, `==`, lint), no splitting or merging files. Each file uses LF line endings and has **no final newline** (your file tools trim it, so the bytes and SHA-256 in the tables are of each file without it).
- After writing them, compute the **SHA-256 of each file** in the workspace and compare it with the table. If one differs, find the differing lines and fix only those, until all match. Report the hashes and how many fix rounds the copy needed.
- If something in the kit truly can't work in the game as written, **stop and ask me** before changing it.
- **`riderkit/` changes only by the copy; the game-side changes are the ones §2 lists**, in your own files outside `riderkit/`. New items still show up by themselves: never name a kit item in your code.
- No changes to the simulation, physics, gates, bots, checks, config defaults or the race skier.

## 1. Add or replace these files in `riderkit/`

| File | Bytes | SHA-256 |
|---|---|---|
| `riderkit/rider.d.ts` | 2,296 | `89e236f3cc08db16be47954b74543f6e9c10f06f0f70f673a78687c723419515` |
| `riderkit/rider.js` | 16,724 | `3e47d166ab8859d7a02e5dbd856397d6e4ebbae4b0cc981eaf6d7642e0164bfb` |
| `riderkit/rig.d.ts` | 1,903 | `b50900d98f67b886507f2e8adc24a2215b691b239d83d82b8227415793e4c80c` |
| `riderkit/rig.js` | 21,756 | `d1ba40710c08dd9c5b86700cc59f52822ac1b01cd5130a6e41de9bd00001ee2a` |
| `riderkit/MANIFEST.json` | 1,113 | `eb6ef6e04a58bcd618c98672cad2237130e3cd100a781311c4c872bfc8e2d0d1` |

The other kit files stay as they are; after the copy, every file must match the new `MANIFEST.json`.

## 2. Game-side changes (your own files, outside `riderkit/`)

### 2.1 The rig API
`riderkit/rig.js` is a second kit entry point next to `riderkit/rider.js` (types in `riderkit/rig.d.ts`). Import from it only what's listed here.
- `buildRig(look)` builds the rider once and returns a `Rig`: `root` (a `Group` standing on y = 0, facing +Z, the same meshes in the same order as `buildRider`), `head` (a `Vector3`, the head centre in `root` space, updated by every `setPose`), plus fields you don't need. Build it in its default pose: don't pass `opts`.
- `setPose(rig, input)` moves and turns the parts. It allocates nothing and doesn't move `root` unless `input.px` is a number. `input` holds the pose channels `crouch, tuck, lean, angulation, brace, twist, air, extend, absorb, surge, crashed, chatter, load` (the same names and meanings as your pose driver and `swish-run.pose-recording/v1`; a missing channel is 0, a missing `angulation` is 0.45), plus `stand` (Locker only) and `t` (seconds; it drives the chatter judder). The skis stay on the snow plane y = 0 and the legs follow by IK; you place nothing yourself.
- `PRESETS` holds the three Locker poses as channel sets: `"Standing"`, `"Ski stance"`, `"Crouch"`, the same names as `POSE_NAMES`.
- When a rig is replaced, dispose of its geometries, as you do now.

### 2.2 The Locker on the rig
- The Locker adapter builds every rider (the selected one and the line-up of 8) with `buildRig(look)` instead of `buildRider(look, pose)`. It rebuilds **only when the look changes**. A pose change is `setPose(rig, PRESETS[name])`, with no rebuild. `RiderBuild.headCenter` is `rig.head`. `itemTriangles` stays `riderStats(rig.root).bySlot`. The Locker no longer calls `buildRider`; the kit keeps it.
- **Default pose: Standing** (user decision). The Locker opens in Standing, and a new rider (rider change, Create rider, Reset rider) shows Standing too, unless the player has picked another pose since the Locker opened. The pose chips stay as they are: Standing, Ski stance, Crouch.
- The portraits (128/64 px) follow `rig.head`. Views, lights, the turntable, the line-up spacing and the Create rider cameras stay as they are.
- What the player sees is the same rider as before, in the same three poses. The only visible change: in Standing and Crouch the skis sit 1–3 cm further forward under the boots, because the boot is now fixed on the ski.

### 2.3 Pose recording playback in the Locker (behind `?dev`)
A dev check for the rig, before it goes into the race.
- Two dev buttons in the Locker panel, under the pose chips: **Play pose recording** and **Paste pose recording**. Add both to the UI glossary.
- **Play pose recording** plays `swish.pose.last()` on the selected rider (the line-up doesn't move); if there's no recording, it says "No pose recording yet: ride a run first". While it plays, the button reads **Stop** and the pose chips are inactive. Stop returns to the pose picked before.
- **Paste pose recording** reads a `swish-run.pose-recording/v1` JSON from the clipboard (or from a text box if clipboard reading is blocked) and plays it.
- Playback: in real time, looping. For each frame, take the sample at the current time (find the sample by `t`; no blending needed), and pass its 13 channels plus `t` to `setPose`, reusing one input object. Read the channels by name through the recording's `fields`. **Don't pass the root placement** (`px, py, pz, yaw, pitch, roll`): the rider stays in place on the Locker's snow. `crashed` is a step in the recordings, so ease it toward the sample's value at 13.4 per second.

### 2.4 Agent API (`swish.locker`, behind `?dev`)
- `hash({ rider, pose })`: `pose` is a Locker pose name **or** a channel set (`{ crouch: 1, lean: 0.4, … }`). It returns `riderHash(rig.root)` for a rig built off screen with `buildRig(RIDERS[rider].look)`, after `setPose(rig, PRESETS[pose])` (for a name) or `setPose(rig, pose)` (for a channel set), then disposed.
- `hashes()`: as now, but from `hash()` above, so it's the rig in the three presets.
- New: `pose(input)`: sets the selected rider to a Locker pose name or a channel set, like a pose chip (`null` returns to the picked chip).
- New: `play(recording?)`, `stop()`: play `swish.pose.last()` or the given recording, as in §2.3. `playing()` returns `{ t, duration }` while it plays, else `null`.
- `kit()`: as now; `version` is `1.1.0`.
- Add the new ones to `swish.help()`.

### 2.5 Slot labels from the kit
3.2b allowed one exception: your Locker imports `GEAR` from `riderkit/catalog.js` for each slot's `label` and `group`. Kit 1.1.0 exports them from `riderkit/rider.js`:
- `slotInfo()` returns the slots in Locker order: `[{ slot, label, group }]`, with `group` either `'character'` or `'gear'`.
- Every `catalogItems()` entry now also has `slotLabel`.
- Switch the Locker rows and the glossary to these, and remove the `GEAR` import and its type declaration file. After this drop, the game imports from `riderkit/rider.js` and `riderkit/rig.js` only.

### 2.6 Out of scope
- The race skier, its pose driver, its camera, and anything else in the race. The next prompt puts the rig in the race.
- New gear, new poses, the crash tumble, the finish gesture and ghosts.

### 2.7 Done when (game-side)
- The Locker builds every rider with `buildRig` and changes pose with `setPose`, with no rebuild. It opens in Standing.
- The Locker looks as before in all three poses, both bodies, every view (apart from the 1–3 cm ski shift).
- `swish.locker.hashes()` returns the rig hashes. Triangles and meshes are unchanged from 1.0.1 (the table below).
- **Play pose recording** plays the last run on the selected rider, in place, looping, and **Stop** returns to the picked pose. **Paste pose recording** plays a pasted recording. `swish.locker.play`, `stop`, `playing` and `pose` work behind `?dev`.
- No game file imports `riderkit/catalog.js`. The Locker rows and the glossary read their labels from `slotInfo()` or `slotLabel`.
- Report the FPS of the Locker on high and low: with the line-up of 8 standing, and with a recording playing.

## Done when
- Every kit file matches `MANIFEST.json`, and `swish.locker.kit().version` is `1.1.0`.
- Everything in §2's own "Done when" list.
- Triangles and meshes per rider match this table, in every pose:

| Rider | Triangles | Meshes |
|---|---|---|
| Kai | 2,568 | 58 |
| Nova | 2,612 | 59 |
| Blaze | 2,632 | 60 |
| Zee | 2,732 | 69 |
| Roar | 2,616 | 60 |
| Pix | 2,652 | 63 |
| Rad | 2,580 | 59 |
| Luna | 2,636 | 58 |

- The race is unchanged: same hashes as the build before this drop, in Node.
- Report back: the SHA-256 values and fix rounds; any file outside `riderkit/` you had to touch, and why.

## How to verify
- This section replaces any verification habit carried over from earlier prompts: run only what it lists, plus what this prompt asks for by name.
- Verify on your own machine only. Don't try to produce or match `6d935606` hashes: after publish, Claude runs `swish.checks()`, the bot baseline and a fixed set of 74 regression rides on `6d935606`. Absolute hashes in this prompt are for Claude. Claude also compares `swish.locker.hashes()` with the studio in the same browser, so don't try to match geometry hash values yourself (only the SHA-256 of the files and the triangle and mesh counts).
- Prove each acceptance item as a relative check on your machine ("A gives the same final hash as B"), with only the rides this prompt lists. Don't compare whole check groups between the old and new build unless the prompt asks.
- Before fixing any checks, try the change quickly. If something doesn't match this prompt's expectations, ask all your questions at once, then fix.
- If a spec can't be built as written, stop and ask in one short message before working around it.
- While fixing, re-run only the checks that failed. At the end, once: `npm run check`, then the core Node check suite. No extra type check.
- Your sandbox's bot baseline (eb8640f0): re-record once at the very end, only if this change moves it, and report how many entries stayed the same or changed. Never re-record `6d935606` references.
- `verify_game_runtime`: only for menus, layout and input, in one planned pass of scripts under 8 s each (the preview cuts scripts at ~10 s). Never for rides or sim hashes: Node covers those, and Claude checks on-screen ride results after publish. For a picture of a ride, use shot mode at a given tick.
- Tables, sweeps and bot runs: only the ones this prompt asks you to produce. Claude produces the rest after publish.
- Report: one line per acceptance item, and anything not confirmed.

## The kit files (copy verbatim)

### `riderkit/rider.d.ts`

```ts
/* Types for rider.js (swish-run.rider-kit/v1). Declares only the public API. */
import type { Group, Vector3 } from 'three';

export type Slot = 'body' | 'skin' | 'hair' | 'face' | 'head' | 'goggles' | 'neck' | 'top' | 'bottom' | 'gloves' | 'boots' | 'skis' | 'poles';
export type Body = 'man' | 'woman';
export type Rarity = 'standard' | 'rare' | 'legendary';
export type Look = Record<Slot, { id: string; cw: number }>;
export interface Loadout { format: 'swish-run.loadout/v1'; body: Body; items: Record<string, { id: string; colorway: number }> }
export interface RiderModel { root: Group; head: Vector3; look: Look; pose: string }
export interface RiderStats { triangles: number; meshes: number; bySlot: Record<string, number> }
export interface RiderHash { format: 'swish-run.rider-hash/v1'; hash: string; triangles: number; meshes: number }
export interface CatalogItem { slot: Slot; slotLabel: string; group: 'character' | 'gear'; id: string; label: string; bodies?: Body[]; colorways: { name: string; rarity: Rarity; swatch: string }[] }

export const KIT: 'swish-run.rider-kit/v1';
export const KIT_VERSION: string;
export const SLOTS: Slot[];
export const POSE_NAMES: string[];
export const POSES: Record<string, unknown>;
export const RIDERS: { name: string; look: Look }[];
export interface Suit { name: string; top: [string, string]; bottom: [string, string]; rarity?: Rarity }
export const SUITS: Suit[];
export const STARTER: Record<Body, Look>;
export function newRider(body?: Body, character?: Partial<Pick<Look, 'skin' | 'hair' | 'face'>>): Look;
export function fitBody(look: Look): Look;
export function suitOf(look: Look): string | null;
export function wearSuit(look: Look, name: string): Look;
export function allowed(look: Look, slot: Slot, id: string): boolean;
export function buildRider(look: Look, pose?: string): RiderModel;
export function riderStats(root: Group): RiderStats;
export function riderHash(root: Group): RiderHash;
export function toLoadout(look: Look): Loadout;
export function fromLoadout(loadout: unknown, fallback?: Look): Look;
export function catalogItems(): CatalogItem[];
export function slotInfo(): { slot: Slot; label: string; group: 'character' | 'gear' }[];
export function swatchCss(slot: Slot, colorway: Record<string, unknown>): string;
```

### `riderkit/rider.js`

```js
/* Swish Run rider kit (rider): poses, assembly, public API
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up, units are metres. */
import * as THREE from 'three';
import { V, limb, box, ico, place, ik, col, shade } from './math.js';
import { PC, PATS, mesh, bakePat, patSpec } from './paint.js';
import { GEAR, RIDERS, SUITS, STARTER, cw, cwList, pick, allowed, firstAllowed } from './catalog.js';
import { BP, bl, zones, vFront, pantsPaint, bTorso, bHead, bGlove, bBoot, ski, pole, bodyOf, scaleRings } from './parts.js';

export const POSES = {
  'Standing': { lean: 0.04, pelvis: [0, 0.985, -0.02], ax: 0.12, az: 0.02, hand: [0.27, 1.0, 0.17], elbow: s => V(s * 0.45, -0.6, -0.65), tip: [0.32, 0.21], head: 0.03, headOff: [0, 0.108, 0.03], hairSwing: 0.12 },
  'Ski stance': { lean: 0.2, pelvis: [0, 0.86, -0.07], ax: 0.125, az: 0.05, hand: [0.32, 0.93, 0.3], elbow: s => V(s, -0.15, -0.55), tip: [0.43, null], head: -0.02, headOff: [0, 0.118, 0.055], hairSwing: 0.55 },
  // Crouch: a ski crouch, not a squat: the shins lean ~40° forward into the boots, the knees go ahead of the toes,
  // the hips stay over the feet, the back leans forward, the hands reach ahead and the poles point back.
  'Crouch': { lean: 0.75, pelvis: [0, 0.73, 0.0], ax: 0.13, az: 0.06, hand: [0.24, 0.86, 0.44], elbow: s => V(s * 0.6, -0.5, -0.4), tip: [0.34, -0.45], head: -0.1, headOff: [0, 0.085, 0.095], hairSwing: 0.95 },
};
function assemble(look, poseName = 'Standing') {
  PATS.on = true;
  const P = POSES[poseName], B = bodyOf(look);
  const root = new THREE.Group();
  const lean = P.lean, pelvis = V(...P.pelvis);
  const pc = cw(look, 'bottom'), skiPants = look.bottom.id === 'ski', onesie = look.bottom.id === 'onesie', jacket = look.top.id === 'jacket', tc = cw(look, 'top');
  PATS.top = patSpec(look, 'top', pelvis.y + (jacket ? -0.075 : -0.13));
  PATS.bottom = patSpec(look, 'bottom', 0.12);
  PATS.gloves = patSpec(look, 'gloves', 0);
  PATS.boots = patSpec(look, 'boots', 0.04);
  const TF = k => (PATS.top ? PC(PATS.top) : col(tc[k]));
  const chest = new THREE.Group(); chest.position.copy(pelvis); chest.rotation.x = lean; root.add(chest);
  PATS.slot = 'top'; chest.add(bTorso(look));
  PATS.slot = 'bottom';
  const pp = pantsPaint(look, 3);
  // pelvis: one wide block as broad as the jacket, legs come out below the crotch line; belt at the jacket hem
  const hips = new THREE.Group(); hips.position.copy(pelvis); hips.rotation.x = lean * 0.55; root.add(hips);
  const hipW = rs => rs.map(r => ({ ...r, rx: r.rx * B.hip }));
  hips.add(mesh(bl(hipW([
    { y: -0.215, rx: 0.17, rz: 0.118, z: -0.006 },
    { y: -0.15, rx: 0.186, rz: 0.13, z: -0.008 },
    { y: -0.06, rx: 0.188, rz: 0.132, z: -0.008 },
    { y: 0.06, rx: 0.18, rz: 0.12, z: -0.006 }])), onesie ? pc.hip : pp));
  if (onesie) {
    // costume pants: no belt (the onesie runs on), cream hips and a short round tail at the back
    const tail = mesh(ico(0.044, 0.042, 0.036, 0), pc.tail); tail.position.set(0, -0.12, -0.15); hips.add(tail);
  } else {
    const beltC = skiPants && pc.band ? (look.bottom.cw === 0 ? '#e3a72f' : pc.band) : '#2a2d33';
    hips.add(mesh(bl(hipW([{ y: -0.112, rx: 0.194, rz: 0.137, z: -0.008 }, { y: -0.072, rx: 0.194, rz: 0.137, z: -0.008 }]), { capTop: false, capBot: false }), beltC, 'hard'));
    hips.add(mesh(box(0.06, 0.05, 0.014, 0, -0.092, 0.132), shade(beltC, 0.8), 'hard'));
  }
  root.updateMatrixWorld(true);
  const toW = v => v.clone().applyMatrix4(chest.matrixWorld);
  for (const side of [-1, 1]) {
    const hip = V(side * 0.09 * B.hipX, pelvis.y - 0.1, pelvis.z), ankle = V(side * P.ax, 0.155, P.az);
    const knee = ik(hip, ankle, 0.37, 0.45, V(side * 0.15, 0, 1));
    const thighL = hip.distanceTo(knee), shinL = knee.distanceTo(ankle);
    PATS.slot = 'bottom';
    const thigh = new THREE.Group();
    thigh.add(mesh(limb(thighL, scaleRings(skiPants ? [{ t: -0.04, rx: 0.084, rz: 0.09 }, { t: 0.35, rx: 0.09, rz: 0.094 }, { t: 1.1, rx: 0.084, rz: 0.088 }] : [{ t: -0.04, rx: 0.09, rz: 0.096 }, { t: 0.35, rx: 0.098, rz: 0.102 }, { t: 1.1, rx: 0.092, rz: 0.096 }], B.leg), 8, { phase: BP, n: 6, capTop: false, capBot: true }), pantsPaint(look, side * 5)));
    if (!skiPants && !onesie) { thigh.add(mesh(box(0.032, 0.11, 0.09, side * 0.094 * B.leg, -0.55 * thighL, 0), pc.pocket)); thigh.add(mesh(box(0.038, 0.024, 0.096, side * 0.097 * B.leg, -0.55 * thighL + 0.055, 0), shade(pc.pocket, 0.88))); }
    place(thigh, hip, knee); root.add(thigh);
    const ch = vFront(0.032);
    const shin = new THREE.Group();
    const shinRings = skiPants
      ? [{ t: -0.1, rx: 0.084, rz: 0.088 }, { t: 0.3, rx: 0.085, rz: 0.09, dy: ch }, { t: 0.4, rx: 0.086, rz: 0.091, dy: ch }, { t: 0.84, rx: 0.088, rz: 0.093 }]
      : [{ t: -0.1, rx: 0.09, rz: 0.094 }, { t: 0.75, rx: 0.11, rz: 0.115 }, { t: 1.12, rx: 0.122, rz: 0.127 }];
    const shinPaint = skiPants && pc.lower ? zones([col(pc.lower), col(pc.band), col(pc.base)], col(pc.base)) : pantsPaint(look, side * 7 + 2);
    shin.add(mesh(limb(shinL, scaleRings(shinRings, B.leg), 8, { phase: BP, n: 6, capTop: true, capBot: false }), shinPaint));
    place(shin, knee, ankle); root.add(shin);
    PATS.slot = 'boots'; root.add(bBoot(look, ankle, Math.atan2(knee.z - ankle.z, knee.y - ankle.y)));
    PATS.slot = 'skis'; root.add(ski(look, side * P.ax, 0.06));
    PATS.slot = 'top';
    const shoulder = toW(V(side * 0.168 * B.shoulder, 0.41, -0.005)), hand = V(side * P.hand[0], P.hand[1], P.hand[2]);
    const elbow = ik(shoulder, hand, 0.29, 0.27, P.elbow(side));
    // elbow: both sleeve parts run into the joint and a rounded puff (same block style, no wider than the
    // sleeve) sits on it along the bend, so from any side the bend reads as one padded sleeve with no step or gap.
    const du = elbow.clone().sub(shoulder).normalize(), df = hand.clone().sub(elbow).normalize();
    const uL = shoulder.distanceTo(elbow), fL = elbow.distanceTo(hand);
    const upper = new THREE.Group();
    upper.add(mesh(limb(uL, scaleRings([{ t: -0.24, rx: 0.07, rz: 0.08 }, { t: 0.25, rx: 0.077, rz: 0.074 }, { t: 1.0, rx: 0.063, rz: 0.06 }], B.arm), 8, { phase: BP, n: 6, capBot: true }), TF('sleeve')));
    place(upper, shoulder, elbow, toW(V(0, 0, 1)).sub(toW(V(0, 0, 0)))); root.add(upper);
    const chord = du.clone().add(df).normalize(), puff = new THREE.Group();
    puff.add(mesh(bl(scaleRings([{ y: -0.05, rx: 0.05, rz: 0.047 }, { y: -0.022, rx: 0.061, rz: 0.058 }, { y: 0.022, rx: 0.061, rz: 0.058 }, { y: 0.05, rx: 0.05, rz: 0.047 }], B.arm)), TF('sleeve')));
    place(puff, elbow, elbow.clone().sub(chord), du.clone().sub(df).add(V(0, 0, 1e-3))); root.add(puff);
    const fore = new THREE.Group();
    const cuffC = jacket ? col(tc.trim) : shade(tc.sleeve, 0.82);
    fore.add(mesh(limb(fL, scaleRings([{ t: 0, rx: 0.063, rz: 0.06 }, { t: 0.8, rx: 0.061, rz: 0.058 }, { t: 1.0, rx: 0.061, rz: 0.058 }], B.arm), 8, { phase: BP, n: 6, capTop: true }), zones([cuffC, TF('sleeve')], cuffC)));
    place(fore, elbow, hand); root.add(fore);
    const dir = hand.clone().sub(elbow).normalize();
    PATS.slot = 'gloves'; const gl = bGlove(look, side); place(gl, hand.clone().sub(dir.clone().multiplyScalar(0.02)), hand.clone().add(dir), V(side * 0.2, 0.3, 1)); if (B.hand !== 1) gl.scale.setScalar(B.hand); root.add(gl);
    PATS.slot = 'poles'; root.add(pole(look, hand.clone().add(dir.clone().multiplyScalar(0.06)), V(side * P.tip[0], 0, P.tip[1] ?? hand.z - 0.5), 4));
  }
  const neck = toW(V(0, 0.545, 0.012));
  const hpos = neck.clone().add(V(...P.headOff));
  PATS.head = patSpec(look, 'head', hpos.y - 0.07);
  // the hair swings back with the pose, and further over a hoodie's hood
  const head = bHead(look); head.position.copy(hpos); head.rotation.x = P.head; if (head.userData.hairPivot) head.userData.hairPivot.rotation.x = P.hairSwing + (look.top.id === 'hoodie' ? 0.35 : 0); root.add(head); root.userData.head = head.position.clone();
  // neck: runs from inside the collar to inside the head, so it follows the lean and never sticks out in front of the collar.
  // Its open top end sits 6 cm below the head centre: when the neck leans back (head forward in Ski stance and Crouch),
  // the tilted rim stays inside the head instead of dropping below the chin and leaving a see-through gap (1.0.1).
  const nTop = hpos.clone().add(V(0, -0.06, 0).applyAxisAngle(V(1, 0, 0), P.head)), nBot = toW(V(0, 0.47, -0.004));
  PATS.slot = head.userData.neckSlot; const neckG = new THREE.Group();
  neckG.add(mesh(limb(nTop.distanceTo(nBot), [{ t: -0.15, rx: 0.064, rz: 0.066 }, { t: 1.0, rx: 0.062, rz: 0.064 }], 8, { phase: BP, n: 6, capTop: false, capBot: false }), head.userData.neckCol));
  place(neckG, nTop, nBot); root.add(neckG);
  bakePat(root);
  PATS.slot = '';
  return root;
}

/* ---------------- public API ---------------- */
export const KIT = 'swish-run.rider-kit/v1';
// Kit release. Every kit drop sent to the game bumps it; riderkit/MANIFEST.json carries the same value.
export const KIT_VERSION = '1.1.0';
export { RIDERS, SUITS, STARTER };
// A new player's look: the starter outfit for that body, with any character slots given (skin, hair, face) on top.
export function newRider(body = 'man', character = {}) {
  const look = structuredClone(STARTER[body] || STARTER.man);
  for (const s of ['skin', 'hair', 'face']) if (character[s] && GEAR[s].options.some(o => o.id === character[s].id)) look[s] = { id: character[s].id, cw: character[s].cw | 0 };
  return fitBody(look);
}
// After a body change: any character option the body can't have (short hair on a woman, a beard on a woman)
// becomes the body's first allowed option; the colour stays.
export function fitBody(look) {
  for (const s of ['hair', 'face']) if (!allowed(look, s, look[s].id)) look[s] = { id: firstAllowed(look, s), cw: s === 'hair' ? look.hair.cw : 0 };
  return look;
}
// The suit the look wears (its top and pants match one of SUITS), or null.
export function suitOf(look) {
  const f = (slot, [id, n]) => look[slot].id === id && cw(look, slot).name === n;
  const s = SUITS.find(x => f('top', x.top) && f('bottom', x.bottom)); return s ? s.name : null;
}
// Put a suit on: sets the top and the pants together. Returns the same look.
export function wearSuit(look, name) {
  const s = SUITS.find(x => x.name === name); if (!s) return look;
  look.top = pick('top', ...s.top); look.bottom = pick('bottom', ...s.bottom); return look;
}
export const POSE_NAMES = Object.keys(POSES);
export const SLOTS = Object.keys(GEAR);
// Build one rider. look = { slot: { id, cw } } for every slot in GEAR. Returns the root group (rider space,
// feet on y = 0, facing +Z) and the head centre (for portrait cameras). Every mesh has userData.slot.
export function buildRider(look, pose = 'Standing') {
  const root = assemble(look, POSES[pose] ? pose : 'Standing');
  return { root, head: root.userData.head.clone(), look, pose };
}
// Triangles and meshes in total and per slot (slots: the GEAR slots plus 'poles').
export function riderStats(root) {
  const bySlot = {}; let triangles = 0, meshes = 0;
  root.traverse(m => { if (!m.isMesh) return; const t = m.geometry.attributes.position.count / 3; meshes++; triangles += t; const s = m.userData.slot || 'other'; bySlot[s] = (bySlot[s] || 0) + t; });
  return { triangles, meshes, bySlot };
}
// Geometry fingerprint: rider-space positions and colours of every mesh in build order, rounded to 1e-5,
// plus each mesh's slot and print spec. Same code -> same hash; any change in shape or colour changes it.
export function riderHash(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), v = new THREE.Vector3();
  let h = 0x811c9dc5, triangles = 0, meshes = 0;
  const mixI = n => { h ^= n & 0xffff; h = Math.imul(h, 16777619); h ^= (n >>> 16) & 0xffff; h = Math.imul(h, 16777619); };
  const mixS = s => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } };
  const r5 = (k, x) => (typeof x === 'number' ? Math.round(x * 1e5) / 1e5 : x);
  root.traverse(m => {
    if (!m.isMesh) return;
    meshes++;
    M.multiplyMatrices(inv, m.matrixWorld);
    const p = m.geometry.attributes.position, c = m.geometry.attributes.color;
    triangles += p.count / 3;
    mixS(m.userData.slot || ''); mixS(JSON.stringify(m.geometry.userData.patSpec || null, r5));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(M);
      mixI(Math.round(v.x * 1e5)); mixI(Math.round(v.y * 1e5)); mixI(Math.round(v.z * 1e5));
      if (c) { mixI(Math.round(c.getX(i) * 1e5)); mixI(Math.round(c.getY(i) * 1e5)); mixI(Math.round(c.getZ(i) * 1e5)); }
    }
  });
  return { format: 'swish-run.rider-hash/v1', hash: (h >>> 0).toString(16).padStart(8, '0'), triangles, meshes };
}
// Loadout JSON (swish-run.loadout/v1) <-> look. body is 'man' or 'woman' (an old 'average' reads as 'man');
// items holds every other slot, the character slots (skin, hair, face) included.
export function toLoadout(look) {
  return { format: 'swish-run.loadout/v1', body: look.body.id, items: Object.fromEntries(SLOTS.filter(s => s !== 'body').map(s => [s, { id: look[s].id, colorway: look[s].cw }])) };
}
export function fromLoadout(loadout, fallback = RIDERS[0].look) {
  const look = structuredClone(fallback);
  if (loadout && GEAR.body.options.some(o => o.id === loadout.body)) look.body = { id: loadout.body, cw: 0 };
  else if (loadout && loadout.body === 'average') look.body = { id: 'man', cw: 0 };
  for (const s of SLOTS) {
    if (s === 'body') continue;
    const it = loadout && loadout.items && loadout.items[s];
    if (!it || !GEAR[s].options.some(o => o.id === it.id)) continue;
    look[s] = { id: it.id, cw: Math.max(0, Math.min(it.colorway | 0, cwList(s, it.id).length - 1)) };
  }
  return fitBody(look);
}
// Every option and colourway, for gear rows and items(): [{ slot, group, id, label, bodies?, colorways: [{ name, rarity, swatch }] }]
// group 'character' = picked at the start (body, skin, hair, facial hair); 'gear' = worn and won. bodies limits an option.
export { allowed };
// Slots in Locker order, with their label and group (Character or Gear), for the Locker rows and the glossary.
export function slotInfo() {
  return SLOTS.map(slot => ({ slot, label: GEAR[slot].label, group: GEAR[slot].group || 'gear' }));
}
export function catalogItems() {
  const out = [];
  for (const [slot, d] of Object.entries(GEAR)) for (const o of d.options) out.push({ slot, slotLabel: d.label, group: d.group || 'gear', id: o.id, label: o.label, ...(o.bodies ? { bodies: o.bodies } : {}), colorways: cwList(slot, o.id).map(c => ({ name: c.name, rarity: c.rarity || 'standard', swatch: swatchCss(slot, c) })) });
  return out;
}

function patSwatch(p) {
  const a = p.c0, b = p.c1, d = p.c2 || p.c1;
  switch (p.type) {
    case 'zebra': case 'tiger': return `repeating-linear-gradient(160deg, ${a} 0 4px, ${b} 4px 7px)`;
    case 'flames': return `radial-gradient(circle at 50% 125%, ${d} 0 32%, ${b} 32% 58%, ${a} 58%)`;
    case 'leopard': case 'dots': return `radial-gradient(circle, ${b} 0 2px, transparent 2.5px) 0 0/8px 8px, radial-gradient(circle, ${d} 0 2px, transparent 2.5px) 4px 4px/8px 8px, ${a}`;
    case 'checker': return `conic-gradient(${a} 0 25%, ${b} 0 50%, ${a} 0 75%, ${b} 0) 0 0/10px 10px`;
    case 'chevron': return `repeating-linear-gradient(45deg, ${a} 0 4px, ${b} 4px 7px, ${a} 7px 11px, ${d} 11px 14px)`;
    case 'retro': return `linear-gradient(160deg, ${a} 0 40%, ${b} 40% 52%, ${d} 52% 62%, ${p.c3} 62% 70%, ${a} 70%)`;
    case 'fade': return `linear-gradient(0deg, ${a}, ${b}${p.c2 ? ', ' + p.c2 : ''})`;
    case 'galaxy': return `radial-gradient(circle at 30% 30%, #fff 0 1px, transparent 1.5px), radial-gradient(circle at 68% 62%, #fff 0 1px, transparent 1.5px), radial-gradient(circle at 40% 70%, ${d}, transparent 60%), radial-gradient(circle at 60% 30%, ${b}, ${a} 70%)`;
    case 'wood': return `repeating-linear-gradient(90deg, ${a} 0 3px, ${b} 3px 4px)`;
    default: return `conic-gradient(${a} 0 30%, ${b} 30% 55%, ${d} 55% 80%, ${p.c3 || a} 80%)`;
  }
}
// CSS background for a colourway swatch (gear rows, shop). c = the colourway object from GEAR.
export function swatchCss(slot, c) {
  if (c.pat) return patSwatch(c.pat);
  if (slot === 'goggles') return `radial-gradient(circle, transparent 52%, ${c.frame} 54%), linear-gradient(0deg, ${c.bot}, ${c.mid ? c.mid + ', ' : ''}${c.top})`;
  const vals = Object.entries(c).filter(([k, v]) => typeof v === 'string' && v.startsWith('#')).map(([, v]) => v);
  const a = vals[0], b = vals[1] || vals[0], d = vals[2] || b;
  return `conic-gradient(${a} 0 50%, ${b} 50% 80%, ${d} 80% 100%)`;
}
```

### `riderkit/rig.d.ts`

```ts
/* Types for rig.js (swish-run.rider-kit/v1, R1). Declares only the public API. */
import type { Group, Vector3 } from 'three';
import type { Look } from './rider';

// The race pose driver's channels (swish-run.pose-recording/v1), plus `stand` (Locker and studio only).
export type Channel = 'crouch' | 'tuck' | 'lean' | 'angulation' | 'brace' | 'twist' | 'air' | 'extend' | 'absorb' | 'surge' | 'crashed' | 'chatter' | 'load' | 'stand';
// Channels (missing = 0, angulation = 0.45), optional root placement (Euler YXZ, as the race view sets it),
// and t in seconds (drives the chatter judder).
export type PoseInput = Partial<Record<Channel, number>> & { px?: number; py?: number; pz?: number; yaw?: number; pitch?: number; roll?: number; t?: number };
export interface RigSide { side: -1 | 1; hip: Vector3; knee: Vector3; ankle: Vector3; skiPos: Vector3; shoulder: Vector3; elbow: Vector3; hand: Vector3; tip: Vector3 }
export interface Rig {
  root: Group; look: Look; head: Vector3; pelvis: Vector3; sides: [RigSide, RigSide];
  // legReach / armReach: how far a shin or forearm ends short of its target (m, 0 = reached);
  // pelvisDrop: how far the hips were lowered so both boots stay on the skis (m).
  report: { legReach: number; armReach: number; pelvisDrop: number };
}

export const CHANNELS: Record<Channel, [number, number]>;
export const ROOT_KEYS: ['px', 'py', 'pz', 'yaw', 'pitch', 'roll'];
export const PRESETS: { 'Standing': PoseInput; 'Ski stance': PoseInput; 'Crouch': PoseInput };
// Build once. opts.pose: the Locker pose (or a channel set) the parts and prints are made in; default 'Ski stance'.
export function buildRig(look: Look, opts?: { pose?: string | PoseInput }): Rig;
// Pose every frame; no allocations. Returns the same rig.
export function setPose(rig: Rig, input: PoseInput): Rig;
export function channelsToBody(input: PoseInput, out?: Float64Array): Float64Array;
```

### `riderkit/rig.js`

```js
/* Swish Run rider kit (rig): the posable rider for the race (R1)
   Part of swish-run.rider-kit/v1. The rider faces +Z, Y is up (the snow normal), units are metres.
   buildRig(look) builds every part once as a rigid segment; setPose(rig, channels) then moves and turns
   the segments every frame from the race's pose channels, with no allocations. */
import * as THREE from 'three';
import { V, limb, box, ico, col, shade } from './math.js';
import { PATS, mesh, bakePat, patSpec, PC } from './paint.js';
import { cw } from './catalog.js';
import { BP, bl, zones, vFront, pantsPaint, bTorso, bHead, bGlove, bBoot, ski, pole, bodyOf, scaleRings, SKI } from './parts.js';
import { POSES } from './rider.js';

/* ---------------- channels ---------------- */
// The race pose driver's channels, plus `stand` (Locker and studio only; the race never sets it).
export const CHANNELS = {
  crouch: [0, 1], tuck: [0, 1], lean: [-0.75, 0.75], angulation: [0, 1], brace: [0, 1], twist: [-0.9, 0.9],
  air: [0, 1], extend: [0, 0.9], absorb: [0, 1], surge: [0, 1], crashed: [0, 1], chatter: [0, 1.5], load: [0, 2], stand: [0, 1],
};
const CH_KEYS = Object.keys(CHANNELS);
export const ROOT_KEYS = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll'];
// The Locker poses as channel presets (the rig gives the same look as buildRider in these poses).
export const PRESETS = {
  'Standing': { stand: 1 },
  'Ski stance': {},
  'Crouch': { crouch: 1, tuck: 1 },
};

/* ---------------- body pose: a flat vector, blended from the channels ---------------- */
// lean: upper-body pitch forward; p*: pelvis (x always 0); ax/az: ankle x and z (the ski sits 1 cm ahead of the ankle);
// h*: hand in the upper body's frame, from the pelvis (hx is outward), so the arms go where the chest goes; e*: elbow pole (ex outward); tx: pole tip x (outward), tz: pole tip z
// relative to the pelvis; head: head pitch; o*: head offset from the neck top; hair: hair swing; lift: skis drawn up (air).
const F = { lean: 0, px: 1, py: 2, pz: 3, ax: 4, az: 5, hx: 6, hy: 7, hz: 8, ex: 9, ey: 10, ez: 11, tx: 12, tz: 13, head: 14, ox: 15, oy: 16, oz: 17, hair: 18, lift: 19 };
const NF = 20;
function fromPose(P) {
  const b = new Float64Array(NF), e = P.elbow(1);
  b[F.lean] = P.lean; b[F.px] = P.pelvis[0]; b[F.py] = P.pelvis[1]; b[F.pz] = P.pelvis[2];
  b[F.ax] = P.ax; b[F.az] = P.az;
  const hy = P.hand[1] - P.pelvis[1], hz = P.hand[2] - P.pelvis[2], c = Math.cos(P.lean), s = Math.sin(P.lean);
  b[F.hx] = P.hand[0]; b[F.hy] = hy * c + hz * s; b[F.hz] = -hy * s + hz * c;
  b[F.ex] = e.x; b[F.ey] = e.y; b[F.ez] = e.z;
  b[F.tx] = P.tip[0]; b[F.tz] = (P.tip[1] ?? P.hand[2] - 0.5) - P.pelvis[2];
  b[F.head] = P.head; b[F.ox] = P.headOff[0]; b[F.oy] = P.headOff[1]; b[F.oz] = P.headOff[2]; b[F.hair] = P.hairSwing;
  return b;
}
const B_SKI = fromPose(POSES['Ski stance']), B_STAND = fromPose(POSES['Standing']), B_CROUCH = fromPose(POSES['Crouch']);
// Leaning the upper body forward also brings the head forward and down, the head looks up and the hair swings back
// (the slopes of the Ski stance -> Crouch change).
const LS = { head: (B_CROUCH[F.head] - B_SKI[F.head]) / (B_CROUCH[F.lean] - B_SKI[F.lean]), oy: (B_CROUCH[F.oy] - B_SKI[F.oy]) / (B_CROUCH[F.lean] - B_SKI[F.lean]), oz: (B_CROUCH[F.oz] - B_SKI[F.oz]) / (B_CROUCH[F.lean] - B_SKI[F.lean]), hair: (B_CROUCH[F.hair] - B_SKI[F.hair]) / (B_CROUCH[F.lean] - B_SKI[F.lean]) };
const delta = (o) => { const d = new Float64Array(NF); for (const k in o) d[F[k]] += o[k]; if (o.lean) { d[F.head] += o.lean * LS.head; d[F.oy] += o.lean * LS.oy; d[F.oz] += o.lean * LS.oz; d[F.hair] += o.lean * LS.hair; } return d; };
// Ski stance -> Crouch is split between the two channels the race sets together when crouch is held:
// crouch takes the knee bend (most of the hip drop, the stance) and part of the forward lean; tuck takes the arms,
// the poles and the rest (so the auto tuck at speed alone gives arms forward, poles back, hips a little lower).
const CROUCH_SHARE = [0.45, 0.6, 0.6, 0.6, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0.45, 0.45, 0.45, 0.45, 0.45, 0];
const D_CROUCH = new Float64Array(NF), D_TUCK = new Float64Array(NF), D_STAND = new Float64Array(NF);
for (let i = 0; i < NF; i++) { const d = B_CROUCH[i] - B_SKI[i]; D_CROUCH[i] = d * CROUCH_SHARE[i]; D_TUCK[i] = d * (1 - CROUCH_SHARE[i]); D_STAND[i] = B_STAND[i] - B_SKI[i]; }
// The other channels, per unit (see the channel meanings in docs/rider-look/pose-recordings/README.md).
// When the hips drop they also come forward over the feet (shins lean into the boots, knees ahead of the toes), as in
// the Crouch pose: a ski crouch, never a "chair sitting" one. Hand deltas are in the upper body's frame.
const D_EXTEND = delta({ py: 0.1, pz: -0.03, lean: -0.14, hz: -0.03 }); // hips up, upper body back
const D_ABSORB = delta({ py: -0.15, pz: 0.08, lean: 0.36, hy: 0.06, hz: 0.06 }); // hips drop and forward, upper body forward, hands ahead
const D_LOAD = delta({ py: -0.04, pz: 0.02, lean: 0.06, hy: 0.015 }); // pressed into the snow, upper body level (load runs 0..2)
const D_BRACE = delta({ py: 0.03, lean: -0.1, hx: 0.12, hy: 0.02, hz: -0.06, ex: 0.3, ax: 0.02 }); // skid: up a little, upright, arms wide
const D_AIR = delta({ pz: 0.05, lean: 0.24, hx: 0.06, hy: 0.06, hz: 0.06, tz: -0.1, lift: 0.14 }); // arms forward and out, knees drawn up
const D_SURGE = delta({ pz: 0.05, lean: -0.08 }); // pump: hips forward, upper body back a little
const D_CRASH = delta({ py: -0.16, pz: 0.08, lean: 0.35, hx: 0.16, hz: -0.05, ex: 0.3 }); // placeholder until the R4 tumble
const DRIVE = [['crouch', D_CROUCH], ['tuck', D_TUCK], ['stand', D_STAND], ['extend', D_EXTEND], ['absorb', D_ABSORB], ['load', D_LOAD], ['brace', D_BRACE], ['air', D_AIR], ['surge', D_SURGE], ['crashed', D_CRASH]];
// Limits that keep the knees out of the jacket when channels stack up (a tuck landing: crouch + tuck + absorb + air):
// the hips go no lower than 0.66 m, the upper body leans forward at most 0.85 rad, and in the air the skis come up
// only while the hips stay at least 0.42 m above the ankles (the Crouch pose has 0.475 m).
const LIM = { py: [0.66, 1.0], lean: [-0.15, 0.85], hipToAnkle: 0.42 };
const num = (v, d = 0) => (typeof v === 'number' && v === v ? v : d);
// channels -> body pose vector (out: Float64Array(NF)); returns out.
export function channelsToBody(ch, out = new Float64Array(NF)) {
  out.set(B_SKI);
  for (let k = 0; k < DRIVE.length; k++) { const w = num(ch[DRIVE[k][0]]); if (w) { const d = DRIVE[k][1]; for (let i = 0; i < NF; i++) out[i] += w * d[i]; } }
  out[F.py] = Math.min(LIM.py[1], Math.max(LIM.py[0], out[F.py]));
  out[F.lean] = Math.min(LIM.lean[1], Math.max(LIM.lean[0], out[F.lean]));
  out[F.lift] = Math.max(0, Math.min(out[F.lift], out[F.py] - 0.1 - ANKLE_ON_SKI.y - LIM.hipToAnkle));
  return out;
}

/* ---------------- allocation-free helpers ---------------- */
const _qT = new THREE.Quaternion(), _qI = new THREE.Quaternion();
const _a = V(), _b = V(), _c = V(), _d = V(), _p = V(), _X = V(), _Y = V(), _Z = V(), _M = new THREE.Matrix4();
const AX = V(1, 0, 0), AY = V(0, 1, 0), AZ = V(0, 0, 1), ONE = V(1, 1, 1);
// Orient o so its local +Y points from e to s and it sits at s (same maths as math.js place()).
function placeTo(o, s, e, fwd) {
  _Y.subVectors(s, e).normalize();
  _Z.copy(fwd).addScaledVector(_Y, -fwd.dot(_Y)).normalize();
  _X.crossVectors(_Y, _Z);
  o.quaternion.setFromRotationMatrix(_M.makeBasis(_X, _Y, _Z));
  o.position.copy(s);
}
// Two-bone IK into out (same maths as math.js ik()).
function ikTo(out, R, T, L1, L2, pole) {
  _d.subVectors(T, R); const len = Math.min(_d.length(), L1 + L2 - 1e-4); _d.normalize();
  const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + len * len - L2 * L2) / (2 * L1 * len), -1, 1));
  _p.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
  return out.copy(R).addScaledVector(_d, Math.cos(a) * L1).addScaledVector(_p, Math.sin(a) * L1);
}
const LEG = [0.37, 0.45], ARM = [0.29, 0.27], LEG_MAX = 0.37 + 0.45 - 0.004, ARM_MAX = 0.29 + 0.27 - 0.004;
const ANKLE_ON_SKI = V(0, 0.155, -0.01); // the ankle in the ski's frame: the boot is fixed to the ski

/* ---------------- build ---------------- */
// Build the rider once. opts.pose: the Locker pose (or a channel set) the geometry and prints are made in
// (default 'Ski stance'; the Locker builds in its own pose so the look matches buildRider exactly).
export function buildRig(look, opts = {}) {
  PATS.on = true;
  const B = bodyOf(look), pose = opts.pose ?? 'Ski stance';
  const ch0 = typeof pose === 'string' ? (PRESETS[pose] || PRESETS['Ski stance']) : pose;
  const rig = {
    look, B, root: new THREE.Group(), body: new Float64Array(NF), ch: {}, sides: [], hoodie: look.top.id === 'hoodie',
    pelvis: V(), head: V(), qC: new THREE.Quaternion(), qH: new THREE.Quaternion(), qRY: new THREE.Quaternion(), qHRY: new THREE.Quaternion(), qHead: new THREE.Quaternion(),
    mC: new THREE.Matrix4(), fwdC: V(), fwdRY: V(), fwdH: V(), neckTop: V(), neckBot: V(), report: { legReach: 0, armReach: 0, pelvisDrop: 0 },
  };
  const skiHalfW = (SKI[look.skis.id] || SKI.allmtn).w / 2;
  for (const side of [-1, 1]) rig.sides.push({ side, skiHalfW, hip: V(), knee: V(), ankle: V(), skiPos: V(), qS: new THREE.Quaternion(), shoulder: V(), elbow: V(), hand: V(), top: V(), tip: V(), dir: V(), pole: V() });
  for (const k of CH_KEYS) rig.ch[k] = num(ch0[k], k === 'angulation' ? 0.45 : 0);
  channelsToBody(rig.ch, rig.body);
  solve(rig, 0);
  const root = rig.root, bp = rig.body, P = rig.pelvis;
  const pc = cw(look, 'bottom'), skiPants = look.bottom.id === 'ski', onesie = look.bottom.id === 'onesie', jacket = look.top.id === 'jacket', tc = cw(look, 'top');
  PATS.top = patSpec(look, 'top', bp[F.py] + (jacket ? -0.075 : -0.13));
  PATS.bottom = patSpec(look, 'bottom', 0.12);
  PATS.gloves = patSpec(look, 'gloves', 0);
  PATS.boots = patSpec(look, 'boots', 0.04);
  const TF = k => (PATS.top ? PC(PATS.top) : col(tc[k]));
  const chest = new THREE.Group(); root.add(chest); rig.chest = chest;
  PATS.slot = 'top'; chest.add(bTorso(look));
  PATS.slot = 'bottom';
  const pp = pantsPaint(look, 3);
  const hips = new THREE.Group(); root.add(hips); rig.hips = hips;
  const hipW = rs => rs.map(r => ({ ...r, rx: r.rx * B.hip }));
  hips.add(mesh(bl(hipW([
    { y: -0.215, rx: 0.17, rz: 0.118, z: -0.006 },
    { y: -0.15, rx: 0.186, rz: 0.13, z: -0.008 },
    { y: -0.06, rx: 0.188, rz: 0.132, z: -0.008 },
    { y: 0.06, rx: 0.18, rz: 0.12, z: -0.006 }])), onesie ? pc.hip : pp));
  if (onesie) {
    const tail = mesh(ico(0.044, 0.042, 0.036, 0), pc.tail); tail.position.set(0, -0.12, -0.15); hips.add(tail);
  } else {
    const beltC = skiPants && pc.band ? (look.bottom.cw === 0 ? '#e3a72f' : pc.band) : '#2a2d33';
    hips.add(mesh(bl(hipW([{ y: -0.112, rx: 0.194, rz: 0.137, z: -0.008 }, { y: -0.072, rx: 0.194, rz: 0.137, z: -0.008 }]), { capTop: false, capBot: false }), beltC, 'hard'));
    hips.add(mesh(box(0.06, 0.05, 0.014, 0, -0.092, 0.132), shade(beltC, 0.8), 'hard'));
  }
  for (const S of rig.sides) {
    const side = S.side;
    const thighL = S.hip.distanceTo(S.knee), shinL = S.knee.distanceTo(S.ankle);
    PATS.slot = 'bottom';
    const thigh = new THREE.Group();
    thigh.add(mesh(limb(thighL, scaleRings(skiPants ? [{ t: -0.04, rx: 0.084, rz: 0.09 }, { t: 0.35, rx: 0.09, rz: 0.094 }, { t: 1.1, rx: 0.084, rz: 0.088 }] : [{ t: -0.04, rx: 0.09, rz: 0.096 }, { t: 0.35, rx: 0.098, rz: 0.102 }, { t: 1.1, rx: 0.092, rz: 0.096 }], B.leg), 8, { phase: BP, n: 6, capTop: false, capBot: true }), pantsPaint(look, side * 5)));
    if (!skiPants && !onesie) { thigh.add(mesh(box(0.032, 0.11, 0.09, side * 0.094 * B.leg, -0.55 * thighL, 0), pc.pocket)); thigh.add(mesh(box(0.038, 0.024, 0.096, side * 0.097 * B.leg, -0.55 * thighL + 0.055, 0), shade(pc.pocket, 0.88))); }
    root.add(thigh); S.thigh = thigh; S.thighL = thighL;
    const ch = vFront(0.032);
    const shin = new THREE.Group();
    const shinRings = skiPants
      ? [{ t: -0.1, rx: 0.084, rz: 0.088 }, { t: 0.3, rx: 0.085, rz: 0.09, dy: ch }, { t: 0.4, rx: 0.086, rz: 0.091, dy: ch }, { t: 0.84, rx: 0.088, rz: 0.093 }]
      : [{ t: -0.1, rx: 0.09, rz: 0.094 }, { t: 0.75, rx: 0.11, rz: 0.115 }, { t: 1.12, rx: 0.122, rz: 0.127 }];
    const shinPaint = skiPants && pc.lower ? zones([col(pc.lower), col(pc.band), col(pc.base)], col(pc.base)) : pantsPaint(look, side * 7 + 2);
    shin.add(mesh(limb(shinL, scaleRings(shinRings, B.leg), 8, { phase: BP, n: 6, capTop: true, capBot: false }), shinPaint));
    root.add(shin); S.shin = shin; S.shinL = shinL;
    // foot: the ski and the boot on it move together, so the boot can never slide on the ski
    const foot = new THREE.Group(); root.add(foot); S.foot = foot;
    PATS.slot = 'boots'; const boot = bBoot(look, ANKLE_ON_SKI, 0); foot.add(boot); S.cuff = boot.children[boot.children.length - 1];
    PATS.slot = 'skis'; const sk = ski(look, 0, 0); foot.add(sk); S.ski = sk;
    PATS.slot = 'top';
    const upper = new THREE.Group();
    upper.add(mesh(limb(S.shoulder.distanceTo(S.elbow), scaleRings([{ t: -0.24, rx: 0.07, rz: 0.08 }, { t: 0.25, rx: 0.077, rz: 0.074 }, { t: 1.0, rx: 0.063, rz: 0.06 }], B.arm), 8, { phase: BP, n: 6, capBot: true }), TF('sleeve')));
    root.add(upper); S.upper = upper;
    const puff = new THREE.Group();
    puff.add(mesh(bl(scaleRings([{ y: -0.05, rx: 0.05, rz: 0.047 }, { y: -0.022, rx: 0.061, rz: 0.058 }, { y: 0.022, rx: 0.061, rz: 0.058 }, { y: 0.05, rx: 0.05, rz: 0.047 }], B.arm)), TF('sleeve')));
    root.add(puff); S.puff = puff;
    const fore = new THREE.Group();
    const cuffC = jacket ? col(tc.trim) : shade(tc.sleeve, 0.82);
    fore.add(mesh(limb(S.elbow.distanceTo(S.hand), scaleRings([{ t: 0, rx: 0.063, rz: 0.06 }, { t: 0.8, rx: 0.061, rz: 0.058 }, { t: 1.0, rx: 0.061, rz: 0.058 }], B.arm), 8, { phase: BP, n: 6, capTop: true }), zones([cuffC, TF('sleeve')], cuffC)));
    root.add(fore); S.fore = fore;
    PATS.slot = 'gloves'; const gl = bGlove(look, side); if (B.hand !== 1) gl.scale.setScalar(B.hand); root.add(gl); S.glove = gl;
    // pole: built straight down from the grip; setPose aims it and stretches only the shaft to the tip
    PATS.slot = 'poles'; const pl = pole(look, V(0, -0.07, 0), V(0, -S.poleL, 0), 4); root.add(pl);
    S.poleG = pl.children[0]; S.poleShaft = S.poleG.children[0]; S.poleBasket = S.poleG.children[2]; S.poleL0 = S.poleL;
    S.poleG.position.set(0, 0, 0); S.poleG.quaternion.identity();
  }
  PATS.head = patSpec(look, 'head', rig.head.y - 0.07);
  const head = bHead(look); root.add(head); rig.headG = head; rig.hairPivot = head.userData.hairPivot || null;
  PATS.slot = head.userData.neckSlot; const neckG = new THREE.Group();
  rig.neckL0 = rig.neckTop.distanceTo(rig.neckBot);
  neckG.add(mesh(limb(rig.neckL0, [{ t: -0.15, rx: 0.064, rz: 0.066 }, { t: 1.0, rx: 0.062, rz: 0.064 }], 8, { phase: BP, n: 6, capTop: false, capBot: false }), head.userData.neckCol));
  root.add(neckG); rig.neckG = neckG; rig.neck = neckG.children[0];
  apply(rig);
  bakePat(root);
  PATS.slot = '';
  root.userData.head = rig.head;
  return rig;
}

/* ---------------- pose ---------------- */
// Solve the joints from rig.body and the lean/twist/edge channels (all into preallocated vectors).
function solve(rig, t) {
  const bp = rig.body, ch = rig.ch, B = rig.B;
  const lean = num(ch.lean), ang = num(ch.angulation, 0.45), brace = num(ch.brace), twist = num(ch.twist), chatter = num(ch.chatter);
  const judder = chatter ? Math.sin(t * 102) * chatter : 0; // ~16 Hz: the race's +1.7 rad per frame at 60 fps, per second here
  const legRoll = -lean, upRoll = -lean * (1 - ang), hipRoll = -lean * (1 - 0.5 * ang);
  const upYaw = -twist * brace, hipYaw = upYaw * 0.4;
  // orientations
  const qA = rig.qRY, qB = rig.qHRY;
  qA.setFromAxisAngle(AZ, upRoll); _qT.setFromAxisAngle(AY, upYaw); qA.multiply(_qT);
  qB.setFromAxisAngle(AZ, hipRoll); _qT.setFromAxisAngle(AY, hipYaw); qB.multiply(_qT);
  rig.qC.copy(qA); _qT.setFromAxisAngle(AX, bp[F.lean]); rig.qC.multiply(_qT);
  rig.qH.copy(qB); _qT.setFromAxisAngle(AX, bp[F.lean] * 0.55); rig.qH.multiply(_qT);
  rig.qHead.setFromAxisAngle(AZ, upRoll * 0.5); _qT.setFromAxisAngle(AY, upYaw * 0.7); rig.qHead.multiply(_qT); _qT.setFromAxisAngle(AX, bp[F.head]); rig.qHead.multiply(_qT);
  // pelvis: the body inclines into the turn about the line between the skis on the snow
  const P = rig.pelvis.set(bp[F.px], bp[F.py] + judder * 0.006, bp[F.pz]);
  if (legRoll) { _qT.setFromAxisAngle(AZ, legRoll); P.applyQuaternion(_qT); }
  // skis on the snow, along the root; tipped onto the edge on the lean side (the edge stays on the snow)
  const edge = lean + judder * 0.04, sgn = edge >= 0 ? 1 : -1;
  let drop = 0;
  for (const S of rig.sides) {
    const s = S.side, zs = bp[F.az] + 0.01, piv = s * bp[F.ax] + sgn * S.skiHalfW;
    S.qS.setFromAxisAngle(AZ, -edge);
    S.skiPos.set(s * bp[F.ax] - piv, 0, 0).applyQuaternion(S.qS); S.skiPos.x += piv; S.skiPos.y += bp[F.lift]; S.skiPos.z = zs;
    S.ankle.copy(ANKLE_ON_SKI).applyQuaternion(S.qS).add(S.skiPos);
    S.hip.set(s * 0.09 * B.hipX, -0.1, 0).applyQuaternion(qB).add(P);
    // keep the boots reachable: if a leg can't reach its ski, the hips come down (never the skis up)
    _a.subVectors(S.hip, S.ankle); const h2 = _a.x * _a.x + _a.z * _a.z;
    if (h2 + _a.y * _a.y > LEG_MAX * LEG_MAX) drop = Math.max(drop, h2 < LEG_MAX * LEG_MAX ? _a.y - Math.sqrt(LEG_MAX * LEG_MAX - h2) : _a.y);
  }
  rig.report.pelvisDrop = drop;
  if (drop) { P.y -= drop; for (const S of rig.sides) S.hip.y -= drop; }
  rig.mC.compose(P, rig.qC, ONE);
  rig.fwdC.copy(AZ).applyQuaternion(rig.qC); rig.fwdRY.copy(AZ).applyQuaternion(qA); rig.fwdH.copy(AZ).applyQuaternion(qB);
  let legErr = 0, armErr = 0;
  for (const S of rig.sides) {
    const s = S.side;
    _c.set(s * 0.15, 0, 1).applyQuaternion(S.qS);
    ikTo(S.knee, S.hip, S.ankle, LEG[0], LEG[1], _c);
    legErr = Math.max(legErr, S.knee.distanceTo(S.ankle) - LEG[1]);
    S.shoulder.set(s * 0.168 * B.shoulder, 0.41, -0.005).applyMatrix4(rig.mC);
    S.hand.set(s * bp[F.hx], bp[F.hy], bp[F.hz]).applyQuaternion(rig.qC).add(P);
    _a.subVectors(S.hand, S.shoulder); const ad = _a.length();
    if (ad > ARM_MAX) S.hand.copy(S.shoulder).addScaledVector(_a, ARM_MAX / ad);
    S.pole.set(s * bp[F.ex], bp[F.ey], bp[F.ez]).applyQuaternion(qA);
    ikTo(S.elbow, S.shoulder, S.hand, ARM[0], ARM[1], S.pole);
    armErr = Math.max(armErr, S.elbow.distanceTo(S.hand) - ARM[1]);
    S.dir.subVectors(S.hand, S.elbow).normalize();
    // pole: grip in the hand, tip toward its target; shortened only where the tip would go under the snow
    S.top.copy(S.hand).addScaledVector(S.dir, 0.06); _a.set(0, 0.07, 0).applyQuaternion(qA); S.top.add(_a);
    S.tip.set(s * bp[F.tx], -bp[F.py], bp[F.tz]).applyQuaternion(qA).add(P); // tip target, relative to the pelvis
    _a.subVectors(S.tip, S.top); let L = _a.length();
    if (S.tip.y < 0 && S.top.y > 0) { const k = S.top.y / (S.top.y - S.tip.y); L *= k; S.tip.copy(S.top).addScaledVector(_a, k); }
    S.poleL = L;
  }
  rig.report.legReach = legErr; rig.report.armReach = armErr;
  // head and neck
  rig.neckTop.set(0, 0.545, 0.012).applyMatrix4(rig.mC);
  rig.head.set(bp[F.ox], bp[F.oy], bp[F.oz]).applyQuaternion(qA).add(rig.neckTop);
  rig.neckTop.set(0, -0.06, 0).applyQuaternion(rig.qHead).add(rig.head);
  rig.neckBot.set(0, 0.47, -0.004).applyMatrix4(rig.mC);
}

// Move the built segments to the solved joints.
function apply(rig) {
  const bp = rig.body;
  rig.chest.position.copy(rig.pelvis); rig.chest.quaternion.copy(rig.qC);
  rig.hips.position.copy(rig.pelvis); rig.hips.quaternion.copy(rig.qH);
  for (const S of rig.sides) {
    placeTo(S.thigh, S.hip, S.knee, rig.fwdH);
    _b.copy(AZ).applyQuaternion(S.qS); placeTo(S.shin, S.knee, S.ankle, _b);
    S.foot.position.copy(S.skiPos); S.foot.quaternion.copy(S.qS);
    // boot cuff follows the shin (angle in the ski's frame)
    _a.subVectors(S.knee, S.skiPos); _qI.copy(S.qS).invert(); _a.applyQuaternion(_qI);
    S.cuff.rotation.x = Math.atan2(_a.z - ANKLE_ON_SKI.z, _a.y - ANKLE_ON_SKI.y);
    placeTo(S.upper, S.shoulder, S.elbow, rig.fwdC);
    _a.subVectors(S.elbow, S.shoulder).normalize(); _b.subVectors(S.hand, S.elbow).normalize();
    _c.copy(_a).add(_b).normalize(); _d.copy(S.elbow).sub(_c); _p.copy(_a).sub(_b); _p.z += 1e-3;
    placeTo(S.puff, S.elbow, _d, _p);
    placeTo(S.fore, S.elbow, S.hand, rig.fwdRY);
    _a.copy(S.hand).addScaledVector(S.dir, -0.02); _b.copy(S.hand).add(S.dir); _c.set(S.side * 0.2, 0.3, 1).applyQuaternion(rig.qRY);
    placeTo(S.glove, _a, _b, _c);
    placeTo(S.poleG, S.top, S.tip, AZ);
    S.poleShaft.scale.y = S.poleL / S.poleL0; S.poleBasket.position.y = -(S.poleL - 0.09);
  }
  rig.headG.position.copy(rig.head); rig.headG.quaternion.copy(rig.qHead);
  if (rig.hairPivot) rig.hairPivot.rotation.x = bp[F.hair] + (rig.hoodie ? 0.35 : 0);
  placeTo(rig.neckG, rig.neckTop, rig.neckBot, rig.fwdRY);
  rig.neck.scale.y = rig.neckTop.distanceTo(rig.neckBot) / rig.neckL0;
}

// Pose the rig from the race's channels (any missing channel is 0; angulation defaults to 0.45) and, if given,
// the root placement px, py, pz, yaw, pitch, roll (Euler YXZ, as the race view sets it). ch.t (seconds) drives the
// chatter judder. No allocations.
export function setPose(rig, ch) {
  const c = rig.ch;
  for (let i = 0; i < CH_KEYS.length; i++) { const k = CH_KEYS[i]; c[k] = num(ch[k], k === 'angulation' ? 0.45 : 0); }
  channelsToBody(c, rig.body);
  solve(rig, num(ch.t));
  apply(rig);
  if (typeof ch.px === 'number') {
    rig.root.position.set(ch.px, num(ch.py), num(ch.pz));
    rig.root.rotation.set(num(ch.pitch), num(ch.yaw), num(ch.roll), 'YXZ');
  }
  return rig;
}
```

### `riderkit/MANIFEST.json`

```json
{
  "kit": "swish-run.rider-kit/v1",
  "version": "1.1.0",
  "files": {
    "math.js": {
      "bytes": 6741,
      "sha256": "853e6146b4d1cc675b41dfdf5bee8b12209a7674bb05d82c540e4f27ccefef3c"
    },
    "paint.js": {
      "bytes": 8537,
      "sha256": "d49c7a8bb41a4f004483093709cbaf23b771839336eb8cc3eb645129f4f1382c"
    },
    "parts.js": {
      "bytes": 24443,
      "sha256": "ec94c4238528497b4d9b25b054bcc7b51699a110dfc345972429c219d9710cd1"
    },
    "rider.d.ts": {
      "bytes": 2296,
      "sha256": "89e236f3cc08db16be47954b74543f6e9c10f06f0f70f673a78687c723419515"
    },
    "catalog.js": {
      "bytes": 21607,
      "sha256": "30e569b81304ba57710f81fee6fd54072a56fc09f9cbb9e3e2f314fa53ed2ac8"
    },
    "rider.js": {
      "bytes": 16724,
      "sha256": "3e47d166ab8859d7a02e5dbd856397d6e4ebbae4b0cc981eaf6d7642e0164bfb"
    },
    "rig.d.ts": {
      "bytes": 1903,
      "sha256": "b50900d98f67b886507f2e8adc24a2215b691b239d83d82b8227415793e4c80c"
    },
    "rig.js": {
      "bytes": 21756,
      "sha256": "d1ba40710c08dd9c5b86700cc59f52822ac1b01cd5130a6e41de9bd00001ee2a"
    }
  }
}
```
