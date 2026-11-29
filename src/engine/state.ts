import { gachaConfig, newGameConfig, type GachaConfig } from '../data/gachaConfig';
import { emptyFormation, place, remove, sanitizeFormation, type Formation } from './formation';
import { applyPulls, pull, type Pull, type PoolEntry, type PullOutcome } from './gacha';
import type { Rng } from './rng';
import { collect, finishWork, newCity, type City } from './city';
import type { ProductId } from '../data/buildings';
import { giftOrder, type GiftId } from '../data/bond';
import type { BondState } from './bond';
import type { Growth } from './growth';
import { newCampaign, type CampaignState } from './campaign';
import { blueprintBuildingOf } from '../data/buildings';
import { applyBlueprint } from './city';
import { getGeneral } from '../data/generals';

/** Everything that makes up a player's progress. Saved by src/save (step 7). */
export interface GameState {
  seals: number;
  /** Pulls since the last ★5. */
  pity: number;
  /** Owned generals: id → Breakthrough level (0–5). */
  roster: Record<string, number>;
  formation: Formation;
  city: City;
  /** Bond with each general, by id. */
  bond: Record<string, BondState>;
  /** Gift inventory. */
  gifts: Partial<Record<GiftId, number>>;
  /** Level, weapon tier and Stratagem level per general. */
  growth: Record<string, Growth>;
  campaign: CampaignState;
  /** Tutorial tips already shown. */
  tips: string[];
}

export function newGame(): GameState {
  const roster: Record<string, number> = {};
  for (const id of newGameConfig.roster) roster[id] = 0;
  let formation = emptyFormation();
  if (newGameConfig.roster[0]) formation = place(formation, newGameConfig.roster[0], { row: 'front', slot: 1 });
  return { seals: newGameConfig.seals, pity: 0, roster, formation, city: newCity(), bond: {}, gifts: {}, growth: {}, campaign: newCampaign(Date.now()), tips: [] };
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
  // Duplicates beyond max Breakthrough become blueprints for the general's building.
  let city = state.city;
  const now = Date.now();
  for (const o of applied.outcomes) {
    if (o.type !== 'blueprint') continue;
    const building = blueprintBuildingOf(o.id);
    if (building) city = applyBlueprint(city, building, getGeneral(o.id).stars, now).city;
  }
  return {
    state: {
      ...state,
      seals: state.seals - cost,
      pity: result.pity,
      roster: applied.roster,
      city,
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

/** Applies finished construction; returns the same object when nothing changed. */
export function tick(state: GameState, now: number): GameState {
  const city = finishWork(state.city, now);
  return city === state.city ? state : { ...state, city };
}

/** Collects a building. Banner Seals go to the player's seals, the rest to the city stores. */
export function collectBuilding(
  state: GameState,
  uid: string,
  now: number,
  rng?: Rng,
): { state: GameState; product: ProductId; amount: number; gifts: GiftId[] } {
  const r = collect(state.city, uid, now);
  const seals = r.product === 'seals' ? state.seals + r.amount : state.seals;
  const found: GiftId[] = [];
  const inventory = { ...state.gifts };
  if (r.product === 'gifts') {
    for (let i = 0; i < r.amount; i++) {
      const roll = rng ? rng.next() : ((now / 1000 + i * 7919) % 1000) / 1000;
      const gift = giftOrder[Math.floor(roll * giftOrder.length)]!;
      inventory[gift] = (inventory[gift] ?? 0) + 1;
      found.push(gift);
    }
  }
  return { state: { ...state, city: r.city, seals, gifts: inventory }, product: r.product, amount: r.amount, gifts: found };
}
