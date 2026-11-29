import type { Rng } from '../src/engine/rng';
import type { Side, Unit, UnitSpec } from '../src/engine/types';

let counter = 0;

export function spec(overrides: Partial<UnitSpec> = {}): UnitSpec {
  counter += 1;
  return {
    id: `u${counter}`,
    name: `Unit ${counter}`,
    phase: 'earth',
    weapon: 'halberd',
    stats: { hp: 1000, attack: 100, defense: 100, speed: 100, chargeRate: 1 },
    row: 'front',
    slot: 0,
    ...overrides,
  };
}

export function unit(overrides: Partial<Unit> = {}, side: Side = 'player'): Unit {
  counter += 1;
  return {
    uid: `x${counter}`,
    side,
    id: `u${counter}`,
    name: `Unit ${counter}`,
    phase: 'earth',
    weapon: 'halberd',
    stats: { hp: 1000, attack: 100, defense: 100, speed: 100, chargeRate: 1 },
    row: 'front',
    slot: 0,
    hp: 1000,
    maxHp: 1000,
    meter: 0,
    statuses: [],
    fed: false,
    stratagemPower: 1,
    ...overrides,
  };
}

/** Rng that returns the given values in order, then repeats the last one. */
export function fixedRng(...values: number[]): Rng {
  let i = 0;
  const next = () => values[Math.min(i++, values.length - 1)]!;
  return {
    next,
    range: (min, max) => min + next() * (max - min),
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    chance: (p) => next() < p,
    state: () => i,
  };
}
