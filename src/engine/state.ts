import { gachaConfig, newGameConfig, type GachaConfig } from '../data/gachaConfig';
import { emptyFormation, place, remove, sanitizeFormation, type Formation } from './formation';
import { applyPulls, pull, type Pull, type PoolEntry, type PullOutcome } from './gacha';
import type { Rng } from './rng';

/** Everything that makes up a player's progress. Saved by src/save (step 7). */
export interface GameState {
  seals: number;
  /** Pulls since the last ★5. */
  pity: number;
  /** Owned generals: id → Breakthrough level (0–5). */
  roster: Record<string, number>;
  formation: Formation;
}

export function newGame(): GameState {
  const roster: Record<string, number> = {};
  for (const id of newGameConfig.roster) roster[id] = 0;
  let formation = emptyFormation();
  if (newGameConfig.roster[0]) formation = place(formation, newGameConfig.roster[0], { row: 'front', slot: 1 });
  return { seals: newGameConfig.seals, pity: 0, roster, formation };
}

export function addSeals(state: GameState, amount: number): GameState {
  return { ...state, seals: state.seals + amount };
}

export function pullCost(count: 1 | 10, config: GachaConfig = gachaConfig): number {
  return count === 10 ? config.tenCost : config.singleCost * count;
}

export interface BannerResult {
  state: GameState;
  pulls: Pull[];
  outcomes: PullOutcome[];
}

/** Raises the Banner once or ten times. Returns null when the player cannot afford it. */
export function raiseBanner(
  state: GameState,
  count: 1 | 10,
  rng: Rng,
  pool: readonly PoolEntry[],
  config: GachaConfig = gachaConfig,
): BannerResult | null {
  const cost = pullCost(count, config);
  if (state.seals < cost) return null;
  const result = pull(rng, pool, count, state.pity, config);
  const applied = applyPulls(state.roster, result.pulls, config);
  return {
    state: {
      ...state,
      seals: state.seals - cost + applied.refund,
      pity: result.pity,
      roster: applied.roster,
    },
    pulls: result.pulls,
    outcomes: applied.outcomes,
  };
}

/** Keeps the formation consistent with the roster (only owned generals). */
export function withFormation(state: GameState, formation: Formation): GameState {
  let f = sanitizeFormation(formation, new Set(Object.keys(state.roster)));
  for (const id of [...f.front, ...f.back]) if (id && !(id in state.roster)) f = remove(f, id);
  return { ...state, formation: f };
}
