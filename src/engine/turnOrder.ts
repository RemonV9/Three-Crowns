import type { Rng } from './rng';
import type { Unit } from './types';

/**
 * Turn order for one round: living units, highest Speed first.
 * Ties are broken randomly (but reproducibly via the seeded rng).
 */
export function turnOrder(units: readonly Unit[], rng: Rng): Unit[] {
  return units
    .filter((u) => u.hp > 0)
    .map((unit) => ({ unit, tiebreak: rng.next() }))
    .sort((a, b) => b.unit.stats.speed - a.unit.stats.speed || a.tiebreak - b.tiebreak)
    .map((x) => x.unit);
}
