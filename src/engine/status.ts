import { battleConfig, type BattleConfig } from '../data/battleConfig';
import type { StatusEffect, StatusType, Unit } from './types';

export function getStatus(unit: Unit, type: StatusType): StatusEffect | undefined {
  return unit.statuses.find((s) => s.type === type);
}

export function hasStatus(unit: Unit, type: StatusType): boolean {
  return getStatus(unit, type) !== undefined;
}

/**
 * Applies a status. Re-applying refreshes it: the longer duration and the
 * larger amount win, and a new taunt source replaces the old one.
 */
export function applyStatus(unit: Unit, effect: StatusEffect): void {
  const existing = getStatus(unit, effect.type);
  if (!existing) {
    unit.statuses.push({ ...effect });
    return;
  }
  existing.turns = Math.max(existing.turns, effect.turns);
  if (effect.amount !== undefined) existing.amount = Math.max(existing.amount ?? 0, effect.amount);
  if (effect.sourceId !== undefined) existing.sourceId = effect.sourceId;
}

export function removeStatus(unit: Unit, type: StatusType): void {
  unit.statuses = unit.statuses.filter((s) => s.type !== type);
}

/** Counts down all statuses at the end of the unit's turn. Returns the ones that expired. */
export function tickStatuses(unit: Unit): StatusType[] {
  const expired: StatusType[] = [];
  for (const s of unit.statuses) {
    s.turns -= 1;
    if (s.turns <= 0) expired.push(s.type);
  }
  unit.statuses = unit.statuses.filter((s) => s.turns > 0);
  return expired;
}

/** Absorbs damage with a shield. Returns how much was absorbed. */
export function absorbWithShield(unit: Unit, damage: number): number {
  const shield = getStatus(unit, 'shielded');
  if (!shield || !shield.amount) return 0;
  const absorbed = Math.min(shield.amount, damage);
  shield.amount -= absorbed;
  if (shield.amount <= 0) removeStatus(unit, 'shielded');
  return absorbed;
}

/** Attack after Feeds bonus and Weakened. */
export function effectiveAttack(unit: Unit, config: BattleConfig = battleConfig): number {
  let attack = unit.stats.attack;
  if (unit.fed) attack *= 1 + config.feedBonus;
  const weakened = getStatus(unit, 'weakened');
  if (weakened) attack *= 1 - (weakened.amount ?? config.status.weakenedAttack);
  return attack;
}

/** Defense after Armor Break. */
export function effectiveDefense(unit: Unit, config: BattleConfig = battleConfig): number {
  let defense = unit.stats.defense;
  const broken = getStatus(unit, 'armorBreak');
  if (broken) defense *= 1 - (broken.amount ?? config.status.armorBreakDefense);
  return defense;
}

export function burningDamage(unit: Unit, config: BattleConfig = battleConfig): number {
  return Math.max(1, Math.round(unit.maxHp * config.status.burningRatio));
}
