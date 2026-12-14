/* Types for rig.js (swish-run.rider-kit/v1, R1). Declares only the public API. */
import type { Group, Vector3 } from 'three';
import type { Look } from './rider';

// The race pose driver's channels (swish-run.pose-recording/v1), plus `stand` (Locker and studio only), and the two
// inputs the race view sets (1.1.1): `race` (1 = the race stance and poles held back) and `ground` (1 = on the snow).
export type Channel = 'crouch' | 'tuck' | 'lean' | 'angulation' | 'brace' | 'twist' | 'air' | 'extend' | 'absorb' | 'surge' | 'crashed' | 'chatter' | 'load' | 'stand' | 'race' | 'ground';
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
// The race stance offsets (per unit of race; crouch and tuck scaled by those channels) and its limits.
export interface RaceStance { base: Record<string, number>; crouch: Record<string, number>; tuck: Record<string, number>; py: number; lean: number }
export const RACE: RaceStance;
export function setRace(o: Partial<RaceStance>): RaceStance;
export function channelsToBody(input: PoseInput, out?: Float64Array): Float64Array;
