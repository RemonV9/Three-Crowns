import { blueprintBuildingOf, type BuildingId } from '../data/buildings';
import { bondConfig, favoriteGifts, type GiftId } from '../data/bond';
import { getGeneral } from '../data/generals';
import { applyBlueprint, type BlueprintResult } from './city';
import type { GameState } from './state';

export interface BondState {
  xp: number;
  /** Time of the last chat in town. */
  lastTalk: number;
  scenesSeen: number[];
  /** Bond levels whose blueprint has been handed over. */
  blueprintsClaimed: number[];
}

export function emptyBond(): BondState {
  return { xp: 0, lastTalk: 0, scenesSeen: [], blueprintsClaimed: [] };
}

export function bondOf(state: GameState, id: string): BondState {
  return state.bond[id] ?? emptyBond();
}

/** Level 1–10 for a total amount of Bond XP. */
export function bondLevel(xp: number): number {
  let level = 1;
  let rest = xp;
  while (level < bondConfig.maxLevel && rest >= bondConfig.xpToNext[level]!) {
    rest -= bondConfig.xpToNext[level]!;
    level += 1;
  }
  return level;
}

/** XP into the current level and XP needed for the next (0 at max). */
export function bondProgress(xp: number): { level: number; into: number; needed: number } {
  const level = bondLevel(xp);
  let spent = 0;
  for (let l = 1; l < level; l++) spent += bondConfig.xpToNext[l]!;
  const needed = level >= bondConfig.maxLevel ? 0 : bondConfig.xpToNext[level]!;
  return { level, into: xp - spent, needed };
}

/** HP / Attack / Defense multiplier from Bond. */
export function bondStatMultiplier(level: number): number {
  return 1 + (level - 1) * bondConfig.statBonusPerLevel;
}

function setBond(state: GameState, id: string, bond: BondState): GameState {
  return { ...state, bond: { ...state.bond, [id]: bond } };
}

export interface BondGain {
  state: GameState;
  gained: number;
  from: number;
  to: number;
}

export function addBondXp(state: GameState, id: string, amount: number): BondGain {
  const bond = bondOf(state, id);
  const from = bondLevel(bond.xp);
  const next = { ...bond, xp: bond.xp + amount };
  return { state: setBond(state, id, next), gained: amount, from, to: bondLevel(next.xp) };
}

export function canTalk(state: GameState, id: string, now: number): boolean {
  if (!(id in state.roster)) return false;
  const last = bondOf(state, id).lastTalk;
  return now - last >= bondConfig.talkCooldownMs || now < last;
}

/** A chat in town: Bond XP once per cooldown. */
export function talk(state: GameState, id: string, now: number): BondGain | null {
  if (!canTalk(state, id, now)) return null;
  const withTime = setBond(state, id, { ...bondOf(state, id), lastTalk: now });
  return addBondXp(withTime, id, bondConfig.talkXp);
}

export function isFavorite(id: string, gift: GiftId): boolean {
  return favoriteGifts[id]?.includes(gift) ?? false;
}

export function giveGift(state: GameState, id: string, gift: GiftId): (BondGain & { favorite: boolean }) | null {
  if (!(id in state.roster) || (state.gifts[gift] ?? 0) <= 0) return null;
  const favorite = isFavorite(id, gift);
  const spent = { ...state, gifts: { ...state.gifts, [gift]: (state.gifts[gift] ?? 0) - 1 } };
  const xp = bondConfig.giftXp * (favorite ? bondConfig.favoriteMultiplier : 1);
  return { ...addBondXp(spent, id, xp), favorite };
}

/** Bond XP for everyone in the team after a won battle. */
export function rewardBattleBond(state: GameState, ids: readonly string[]): GameState {
  let s = state;
  for (const id of ids) s = addBondXp(s, id, bondConfig.battleXp).state;
  return s;
}

/** Bond levels whose blueprint the general is ready to hand over. */
export function pendingBlueprints(state: GameState, id: string): number[] {
  const bond = bondOf(state, id);
  const level = bondLevel(bond.xp);
  return bondConfig.blueprintLevels.filter((l) => l <= level && !bond.blueprintsClaimed.includes(l));
}

/** Gives one blueprint for a general's building (from Bond or a duplicate pull). */
export function grantBlueprint(
  state: GameState,
  id: string,
  now: number,
): { state: GameState; building: BuildingId; result: BlueprintResult } | null {
  const building = blueprintBuildingOf(id);
  if (!building) return null;
  const r = applyBlueprint(state.city, building, getGeneral(id).stars, now);
  return { state: { ...state, city: r.city }, building, result: r.result };
}

/** Accepts the general's proposal: marks the lowest pending Bond level as claimed and applies its blueprint. */
export function claimBlueprint(state: GameState, id: string, now: number) {
  const level = pendingBlueprints(state, id)[0];
  if (level === undefined) return null;
  const bond = bondOf(state, id);
  const marked = setBond(state, id, { ...bond, blueprintsClaimed: [...bond.blueprintsClaimed, level] });
  return grantBlueprint(marked, id, now);
}

/** First Bond scene the player has unlocked but not yet seen. */
export function pendingScene(state: GameState, id: string): number | null {
  const bond = bondOf(state, id);
  const level = bondLevel(bond.xp);
  return bondConfig.sceneLevels.find((l) => l <= level && !bond.scenesSeen.includes(l)) ?? null;
}

export function markSceneSeen(state: GameState, id: string, sceneLevel: number): GameState {
  const bond = bondOf(state, id);
  if (bond.scenesSeen.includes(sceneLevel)) return state;
  return setBond(state, id, { ...bond, scenesSeen: [...bond.scenesSeen, sceneLevel] });
}
