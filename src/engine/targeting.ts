import { battleConfig, type BattleConfig } from '../data/battleConfig';
import type { Rng } from './rng';
import { getStatus } from './status';
import type { TargetKind, Unit } from './types';

const alive = (units: readonly Unit[]) => units.filter((u) => u.hp > 0);
const bySlot = (a: Unit, b: Unit) => a.slot - b.slot;

/** The row normal attacks can reach: the front row, or the back row once the front is empty. */
export function targetableRow(enemies: readonly Unit[]): Unit[] {
  const living = alive(enemies);
  const front = living.filter((u) => u.row === 'front');
  return (front.length > 0 ? front : living.filter((u) => u.row === 'back')).sort(bySlot);
}

function weightedPick(candidates: Unit[], rng: Rng, config: BattleConfig): Unit | undefined {
  if (candidates.length === 0) return undefined;
  const weights = candidates.map((u) => (u.weapon === 'shield' ? config.shieldTargetWeight : 1));
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng.next() * total;
  for (let i = 0; i < candidates.length; i++) {
    roll -= weights[i]!;
    if (roll < 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

/**
 * Target for a normal attack. A taunted attacker must hit the taunting unit
 * while it lives. Otherwise a random unit in the targetable row; Shield
 * generals draw attacks (higher weight).
 */
export function pickNormalTarget(
  attacker: Unit,
  enemies: readonly Unit[],
  rng: Rng,
  config: BattleConfig = battleConfig,
): Unit | undefined {
  const taunt = getStatus(attacker, 'taunted');
  if (taunt?.sourceId) {
    const source = enemies.find((u) => u.uid === taunt.sourceId && u.hp > 0);
    if (source) return source;
  }
  return weightedPick(targetableRow(enemies), rng, config);
}

/** Resolves a Stratagem target kind into the units it affects. */
export function resolveTargets(
  kind: TargetKind,
  caster: Unit,
  allies: readonly Unit[],
  enemies: readonly Unit[],
  rng: Rng,
  config: BattleConfig = battleConfig,
): Unit[] {
  switch (kind) {
    case 'enemy': {
      const t = pickNormalTarget(caster, enemies, rng, config);
      return t ? [t] : [];
    }
    case 'enemyFrontRow':
      return targetableRow(enemies);
    case 'enemyBackRow': {
      const back = alive(enemies).filter((u) => u.row === 'back');
      return (back.length > 0 ? back : targetableRow(enemies)).sort(bySlot);
    }
    case 'enemyRearmost': {
      const back = alive(enemies).filter((u) => u.row === 'back');
      const pool = back.length > 0 ? back : targetableRow(enemies);
      if (pool.length === 0) return [];
      return [pool[Math.floor(rng.next() * pool.length)]!];
    }
    case 'allEnemies':
      return alive(enemies);
    case 'self':
      return caster.hp > 0 ? [caster] : [];
    case 'allAllies':
      return alive(allies);
    case 'lastTargets':
      return []; // resolved by the battle, which remembers the previous action's targets
    case 'lowestHpAlly': {
      const living = alive(allies);
      if (living.length === 0) return [];
      return [living.reduce((low, u) => (u.hp / u.maxHp < low.hp / low.maxHp ? u : low))];
    }
  }
}
