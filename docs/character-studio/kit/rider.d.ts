/* Types for rider.js (swish-run.rider-kit/v1). Declares only the public API. */
import type { Group, Vector3 } from 'three';

export type Slot = 'head' | 'goggles' | 'skin' | 'face' | 'neck' | 'top' | 'bottom' | 'gloves' | 'boots' | 'skis';
export type Rarity = 'standard' | 'rare' | 'legendary';
export type Look = Record<Slot, { id: string; cw: number }>;
export interface Loadout { format: 'swish-run.loadout/v1'; body: string; items: Record<string, { id: string; colorway: number }> }
export interface RiderModel { root: Group; head: Vector3; look: Look; pose: string }
export interface RiderStats { triangles: number; meshes: number; bySlot: Record<string, number> }
export interface RiderHash { format: 'swish-run.rider-hash/v1'; hash: string; triangles: number; meshes: number }
export interface CatalogItem { slot: Slot; id: string; label: string; colorways: { name: string; rarity: Rarity; swatch: string }[] }

export const KIT: 'swish-run.rider-kit/v1';
export const SLOTS: Slot[];
export const POSE_NAMES: string[];
export const POSES: Record<string, unknown>;
export const RIDERS: { name: string; look: Look }[];
export function buildRider(look: Look, pose?: string): RiderModel;
export function riderStats(root: Group): RiderStats;
export function riderHash(root: Group): RiderHash;
export function toLoadout(look: Look): Loadout;
export function fromLoadout(loadout: unknown, fallback?: Look): Look;
export function catalogItems(): CatalogItem[];
export function swatchCss(slot: Slot, colorway: Record<string, unknown>): string;
