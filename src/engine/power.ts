import { powerWeights } from '../data/gachaConfig';
import type { Stats } from './types';

/** One number that summarises a general's strength (for display and team comparison). */
export function powerOf(stats: Stats): number {
  const w = powerWeights;
  return Math.round(stats.hp * w.hp + stats.attack * w.attack + stats.defense * w.defense + stats.speed * w.speed);
}

export function teamPower(team: readonly Stats[]): number {
  return team.reduce((sum, s) => sum + powerOf(s), 0);
}
