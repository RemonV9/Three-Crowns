import { battleConfig, type BattleConfig } from '../data/battleConfig';
import type { Phase, Unit } from './types';

export const PHASES: readonly Phase[] = ['wood', 'fire', 'earth', 'metal', 'water'];

/** Overcomes cycle: Wood → Earth → Water → Fire → Metal → Wood. */
export const OVERCOMES: Readonly<Record<Phase, Phase>> = {
  wood: 'earth',
  earth: 'water',
  water: 'fire',
  fire: 'metal',
  metal: 'wood',
};

/** Feeds cycle: Wood → Fire → Earth → Metal → Water → Wood. */
export const FEEDS: Readonly<Record<Phase, Phase>> = {
  wood: 'fire',
  fire: 'earth',
  earth: 'metal',
  metal: 'water',
  water: 'wood',
};

export function overcomes(attacker: Phase, defender: Phase): boolean {
  return OVERCOMES[attacker] === defender;
}

export function feeds(giver: Phase, receiver: Phase): boolean {
  return FEEDS[giver] === receiver;
}

/** ×1.5 when the attacker overcomes the defender, ×0.75 the other way round, else ×1. */
export function phaseMultiplier(attacker: Phase, defender: Phase, config: BattleConfig = battleConfig): number {
  if (overcomes(attacker, defender)) return config.phaseAdvantage;
  if (overcomes(defender, attacker)) return config.phaseDisadvantage;
  return 1;
}

export function areAdjacent(a: Pick<Unit, 'row' | 'slot'>, b: Pick<Unit, 'row' | 'slot'>): boolean {
  return a.row === b.row && Math.abs(a.slot - b.slot) === 1;
}

/** True when a directly adjacent ally in the same row feeds this unit's Phase. */
export function isFed(unit: Unit, allies: readonly Unit[]): boolean {
  return allies.some((ally) => ally !== unit && areAdjacent(unit, ally) && feeds(ally.phase, unit.phase));
}
