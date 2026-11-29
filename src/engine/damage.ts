import { battleConfig, type BattleConfig } from '../data/battleConfig';
import type { Rng } from './rng';

export interface DamageInput {
  attack: number;
  defense: number;
  skillMultiplier: number;
  phaseMultiplier: number;
}

export interface DamageResult {
  amount: number;
  crit: boolean;
}

/**
 * damage = Attack × skillMultiplier × (100 / (100 + Defense)) × phaseMultiplier × variance(0.95–1.05)
 * Critical hits: 10% chance, ×1.5. Always at least 1.
 */
export function computeDamage(input: DamageInput, rng: Rng, config: BattleConfig = battleConfig): DamageResult {
  const crit = rng.chance(config.critChance);
  const variance = rng.range(config.varianceMin, config.varianceMax);
  const mitigation = config.defenseConstant / (config.defenseConstant + Math.max(0, input.defense));
  let amount = input.attack * input.skillMultiplier * mitigation * input.phaseMultiplier * variance;
  if (crit) amount *= config.critMultiplier;
  return { amount: Math.max(1, Math.round(amount)), crit };
}
