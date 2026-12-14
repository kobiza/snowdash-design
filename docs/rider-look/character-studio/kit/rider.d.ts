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
