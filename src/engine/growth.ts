import { growthConfig as G } from '../data/progression';
import type { GameState } from './state';

export interface Growth {
  level: number;
  /** XP into the current level. */
  xp: number;
  /** Forge tier 0–5. */
  weapon: number;
  /** Stratagem level 1–5. */
  skill: number;
}

export function freshGrowth(): Growth {
  return { level: 1, xp: 0, weapon: 0, skill: 1 };
}

export function growthOf(state: GameState, id: string): Growth {
  return state.growth[id] ?? freshGrowth();
}

export function maxLevel(breakthrough: number): number {
  return G.baseMaxLevel + G.maxLevelPerBreakthrough * breakthrough;
}

export function xpToNext(level: number): number {
  return G.xpPerLevel * level;
}

/** Stat multiplier from level (HP / Attack / Defense). */
export function levelMultiplier(level: number): number {
  return 1 + (level - 1) * G.statPerLevel;
}

export function weaponMultiplier(tier: number): number {
  return 1 + tier * G.weaponAttackPerTier;
}

/** Multiplier on a Stratagem's power (damage, heal, shield). */
export function skillMultiplier(level: number): number {
  return 1 + (level - 1) * G.skillPowerPerLevel;
}

function setGrowth(state: GameState, id: string, g: Growth): GameState {
  return { ...state, growth: { ...state.growth, [id]: g } };
}

/** Adds XP, levelling up until the cap (XP beyond the cap is lost). */
export function addXp(state: GameState, id: string, amount: number): { state: GameState; from: number; to: number } {
  const g = growthOf(state, id);
  const cap = maxLevel(state.roster[id] ?? 0);
  let { level, xp } = g;
  xp += amount;
  while (level < cap && xp >= xpToNext(level)) {
    xp -= xpToNext(level);
    level += 1;
  }
  if (level >= cap) xp = 0;
  return { state: setGrowth(state, id, { ...g, level, xp }), from: g.level, to: level };
}

export function rewardBattleXp(state: GameState, ids: readonly string[]): GameState {
  let s = state;
  for (const id of ids) s = addXp(s, id, G.battleXp).state;
  return s;
}

export type GrowthError = 'notOwned' | 'cost' | 'max' | 'noForge' | 'forgeLevel';

export function canTrain(state: GameState, id: string): GrowthError | null {
  if (!(id in state.roster)) return 'notOwned';
  if (growthOf(state, id).level >= maxLevel(state.roster[id]!)) return 'max';
  if (state.city.resources.rice < G.trainRice) return 'cost';
  return null;
}

/** Spends Rice to train a general. */
export function train(state: GameState, id: string) {
  if (canTrain(state, id)) return null;
  const paid = { ...state, city: { ...state.city, resources: { ...state.city.resources, rice: state.city.resources.rice - G.trainRice } } };
  return addXp(paid, id, G.trainXp);
}

function forgeLevel(state: GameState): number {
  return state.city.buildings.find((b) => b.type === 'forge')?.level ?? 0;
}

export function nextWeaponCost(state: GameState, id: string): number | null {
  const tier = growthOf(state, id).weapon;
  return tier >= G.maxWeaponTier ? null : G.weaponIronCost[tier]!;
}

export function canForge(state: GameState, id: string): GrowthError | null {
  if (!(id in state.roster)) return 'notOwned';
  const g = growthOf(state, id);
  if (g.weapon >= G.maxWeaponTier) return 'max';
  const forge = forgeLevel(state);
  if (forge <= 0) return 'noForge';
  if (g.weapon + 1 > forge) return 'forgeLevel';
  if (state.city.resources.iron < G.weaponIronCost[g.weapon]!) return 'cost';
  return null;
}

/** Spends Iron in the Forge to raise a general's weapon one tier. */
export function forgeWeapon(state: GameState, id: string): GameState | null {
  if (canForge(state, id)) return null;
  const g = growthOf(state, id);
  const cost = G.weaponIronCost[g.weapon]!;
  const paid = { ...state, city: { ...state.city, resources: { ...state.city.resources, iron: state.city.resources.iron - cost } } };
  return setGrowth(paid, id, { ...g, weapon: g.weapon + 1 });
}

export function nextSkillCost(state: GameState, id: string): number | null {
  const level = growthOf(state, id).skill;
  return level >= G.maxSkillLevel ? null : G.skillGoldCost[level - 1]!;
}

export function canRaiseSkill(state: GameState, id: string): GrowthError | null {
  if (!(id in state.roster)) return 'notOwned';
  const g = growthOf(state, id);
  if (g.skill >= G.maxSkillLevel) return 'max';
  if (state.city.resources.gold < G.skillGoldCost[g.skill - 1]!) return 'cost';
  return null;
}

/** Spends Gold to raise a general's Stratagem level. */
export function raiseSkill(state: GameState, id: string): GameState | null {
  if (canRaiseSkill(state, id)) return null;
  const g = growthOf(state, id);
  const cost = G.skillGoldCost[g.skill - 1]!;
  const paid = { ...state, city: { ...state.city, resources: { ...state.city.resources, gold: state.city.resources.gold - cost } } };
  return setGrowth(paid, id, { ...g, skill: g.skill + 1 });
}
