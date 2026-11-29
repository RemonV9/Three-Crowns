import { getGeneral, toUnitSpec } from '../data/generals';
import { bondLevel, bondOf, bondStatMultiplier } from './bond';
import { cityBuffs } from './city';
import { growthOf, levelMultiplier, skillMultiplier, weaponMultiplier } from './growth';
import type { GameState } from './state';
import type { Row, Stats, UnitSpec } from './types';

/**
 * A general's stats with everything applied: level and Breakthrough,
 * Bond (HP/Attack/Defense), blueprint buildings (Attack/HP), Forge weapon
 * (Attack) and Stratagem level (Stratagem power).
 */
export function unitSpecFor(state: GameState, id: string, row: Row, slot: number): UnitSpec {
  const g = getGeneral(id);
  const spec = toUnitSpec(g, row, slot, undefined, state.roster[id] ?? 0);
  const bond = bondStatMultiplier(bondLevel(bondOf(state, id).xp));
  const buffs = cityBuffs(state.city);
  const building = 1 + (buffs.weapon[g.weapon] ?? 0) + (buffs.phase[g.phase] ?? 0);
  const growth = growthOf(state, id);
  const level = levelMultiplier(growth.level);
  const s = spec.stats;
  spec.stats = {
    ...s,
    hp: Math.round(s.hp * level * bond * building),
    attack: Math.round(s.attack * level * bond * building * weaponMultiplier(growth.weapon)),
    defense: Math.round(s.defense * level * bond),
  };
  spec.stratagemPower = skillMultiplier(growth.skill);
  return spec;
}

export function statsFor(state: GameState, id: string): Stats {
  return unitSpecFor(state, id, 'front', 0).stats;
}

/** The current formation as battle units. */
export function teamSpecs(state: GameState): UnitSpec[] {
  const specs: UnitSpec[] = [];
  for (const row of ['front', 'back'] as const) {
    state.formation[row].forEach((id, slot) => {
      if (id && id in state.roster) specs.push(unitSpecFor(state, id, row, slot));
    });
  }
  return specs;
}
