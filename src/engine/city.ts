import { buildings, cityConfig, type BuildingId, type Cost, type ProductId, type ResourceId } from '../data/buildings';
import { bondConfig } from '../data/bond';
import type { Phase, WeaponType } from './types';

const HOUR = 3_600_000;

export interface Building {
  uid: string;
  type: BuildingId;
  x: number;
  y: number;
  /** 0 while it is first being built. */
  level: number;
  /** Production counted from this moment. */
  since: number;
  /** Production banked before `since` (e.g. when an upgrade finished). */
  stored: number;
  /** Construction or upgrade in progress. */
  work?: { toLevel: number; endsAt: number };
  /** Blueprint buildings: progress toward the next level (0–1). */
  exp?: number;
}

export interface City {
  buildings: Building[];
  resources: Record<ResourceId, number>;
  nextUid: number;
}

export function newCity(): City {
  return { buildings: [], resources: { ...cityConfig.startingResources }, nextUid: 1 };
}

export function ratePerHour(type: BuildingId, level: number): number {
  if (level <= 0 || !buildings[type].produces) return 0;
  const def = buildings[type];
  return def.baseRate * def.rateGrowth ** (level - 1);
}

/** Maximum that can pile up: the offline cap's worth of production. */
export function capacity(type: BuildingId, level: number): number {
  return ratePerHour(type, level) * cityConfig.offlineCapHours;
}

/** Produced and not yet collected (fractional). */
export function pending(b: Building, now: number): number {
  if (b.level <= 0) return b.stored;
  const elapsed = Math.max(0, now - b.since);
  const produced = b.stored + (ratePerHour(b.type, b.level) * elapsed) / HOUR;
  return Math.min(produced, capacity(b.type, b.level));
}

export function upgradeCost(type: BuildingId, toLevel: number): Cost {
  const def = buildings[type];
  const factor = cityConfig.costGrowth ** (toLevel - 1);
  const cost: Cost = {};
  for (const [k, v] of Object.entries(def.buildCost) as [ResourceId, number][]) cost[k] = Math.round(v * factor);
  return cost;
}

export function upgradeSeconds(type: BuildingId, toLevel: number): number {
  return Math.round(buildings[type].buildSeconds * cityConfig.timeGrowth ** (toLevel - 1));
}

export function canAfford(resources: Record<ResourceId, number>, cost: Cost): boolean {
  return (Object.entries(cost) as [ResourceId, number][]).every(([k, v]) => resources[k] >= v);
}

function pay(resources: Record<ResourceId, number>, cost: Cost): Record<ResourceId, number> {
  const next = { ...resources };
  for (const [k, v] of Object.entries(cost) as [ResourceId, number][]) next[k] -= v;
  return next;
}

/** Blueprint buildings come only from generals' blueprints, never from the build menu. */
export function isBuildable(type: BuildingId): boolean {
  return !buildings[type].blueprint;
}

export function countOf(city: City, type: BuildingId): number {
  return city.buildings.filter((b) => b.type === type).length;
}

export function tileFree(city: City, x: number, y: number): boolean {
  return (
    x >= 0 && y >= 0 && x < cityConfig.gridCols && y < cityConfig.gridRows && !city.buildings.some((b) => b.x === x && b.y === y)
  );
}

export type BuildError = 'locked' | 'limit' | 'tile' | 'cost' | 'busy' | 'maxLevel';

/** Applies finished construction and upgrades. Call before reading the city. */
export function finishWork(city: City, now: number): City {
  let changed = false;
  const list = city.buildings.map((b) => {
    if (!b.work || b.work.endsAt > now) return b;
    changed = true;
    // Bank what the old level produced until the work finished.
    const stored = b.level > 0 ? pending(b, b.work.endsAt) : 0;
    return { ...b, level: b.work.toLevel, stored, since: b.work.endsAt, work: undefined };
  });
  return changed ? { ...city, buildings: list } : city;
}

export function build(
  city: City,
  type: BuildingId,
  x: number,
  y: number,
  now: number,
): { city: City } | { error: BuildError } {
  if (!isBuildable(type)) return { error: 'locked' };
  if (countOf(city, type) >= buildings[type].maxCount) return { error: 'limit' };
  if (!tileFree(city, x, y)) return { error: 'tile' };
  const cost = buildings[type].buildCost;
  if (!canAfford(city.resources, cost)) return { error: 'cost' };
  const b: Building = {
    uid: `b${city.nextUid}`,
    type,
    x,
    y,
    level: 0,
    since: now,
    stored: 0,
    work: { toLevel: 1, endsAt: now + buildings[type].buildSeconds * 1000 },
  };
  return { city: { ...city, resources: pay(city.resources, cost), buildings: [...city.buildings, b], nextUid: city.nextUid + 1 } };
}

export function upgrade(city: City, uid: string, now: number): { city: City } | { error: BuildError } {
  const b = city.buildings.find((x) => x.uid === uid);
  if (!b) return { error: 'tile' };
  if (b.work) return { error: 'busy' };
  if (buildings[b.type].blueprint) return { error: 'locked' };
  if (b.level >= buildings[b.type].maxLevel) return { error: 'maxLevel' };
  const toLevel = b.level + 1;
  const cost = upgradeCost(b.type, toLevel);
  if (!canAfford(city.resources, cost)) return { error: 'cost' };
  const updated: Building = { ...b, work: { toLevel, endsAt: now + upgradeSeconds(b.type, toLevel) * 1000 } };
  return {
    city: { ...city, resources: pay(city.resources, cost), buildings: city.buildings.map((x) => (x.uid === uid ? updated : x)) },
  };
}

/**
 * Collects whole units from a building. The fraction stays in the building
 * so nothing is lost. Production keeps running during upgrades.
 */
export function collect(city: City, uid: string, now: number): { city: City; product: ProductId; amount: number } {
  const b = city.buildings.find((x) => x.uid === uid);
  const product = b ? buildings[b.type].produces : undefined;
  if (!b || b.level <= 0 || !product) return { city, product: product ?? 'rice', amount: 0 };
  const total = pending(b, now);
  const amount = Math.floor(total);
  if (amount <= 0) return { city, product, amount: 0 };
  const updated: Building = { ...b, stored: total - amount, since: now };
  const resources = { ...city.resources };
  if (product !== 'seals' && product !== 'gifts') resources[product] += amount;
  return { city: { ...city, resources, buildings: city.buildings.map((x) => (x.uid === uid ? updated : x)) }, product, amount };
}

/** First free tile, searching outward from the middle of the town. */
export function firstFreeTile(city: City): { x: number; y: number } | null {
  const cx = (cityConfig.gridCols - 1) / 2;
  const cy = (cityConfig.gridRows - 1) / 2;
  const tiles: { x: number; y: number; d: number }[] = [];
  for (let y = 0; y < cityConfig.gridRows; y++)
    for (let x = 0; x < cityConfig.gridCols; x++) tiles.push({ x, y, d: Math.abs(x - cx) + Math.abs(y - cy) + x * 0.001 });
  tiles.sort((a, b) => a.d - b.d);
  return tiles.find((t) => tileFree(city, t.x, t.y)) ?? null;
}

export type BlueprintResult =
  | { kind: 'built'; level: number }
  | { kind: 'exp'; level: number; exp: number; levelsGained: number }
  | { kind: 'max' }
  | { kind: 'noSpace' };

/**
 * A blueprint for a building: builds it at a free tile if it does not exist
 * yet, otherwise adds EXP (★3 0.33, ★4 0.5, ★5 0.75 of a level).
 */
export function applyBlueprint(city: City, type: BuildingId, stars: 3 | 4 | 5, now: number): { city: City; result: BlueprintResult } {
  const def = buildings[type];
  const existing = city.buildings.find((b) => b.type === type);
  if (!existing) {
    const tile = firstFreeTile(city);
    if (!tile) return { city, result: { kind: 'noSpace' } };
    const b: Building = { uid: `b${city.nextUid}`, type, x: tile.x, y: tile.y, level: 1, since: now, stored: 0, exp: 0 };
    return { city: { ...city, buildings: [...city.buildings, b], nextUid: city.nextUid + 1 }, result: { kind: 'built', level: 1 } };
  }
  if (existing.level >= def.maxLevel) return { city, result: { kind: 'max' } };
  let level = existing.level;
  let exp = (existing.exp ?? 0) + bondConfig.blueprintExp[stars];
  let gained = 0;
  while (exp >= 1 - 1e-9 && level < def.maxLevel) {
    exp -= 1;
    level += 1;
    gained += 1;
  }
  if (level >= def.maxLevel) exp = 0;
  exp = Math.max(0, Math.round(exp * 1000) / 1000);
  // Bank production at the old level before the level changes.
  const stored = gained > 0 ? pending(existing, now) : existing.stored;
  const since = gained > 0 ? now : existing.since;
  const updated: Building = { ...existing, level, exp, stored, since };
  return {
    city: { ...city, buildings: city.buildings.map((b) => (b.uid === existing.uid ? updated : b)) },
    result: { kind: 'exp', level, exp, levelsGained: gained },
  };
}

export interface CityBuffs {
  weapon: Partial<Record<WeaponType, number>>;
  phase: Partial<Record<Phase, number>>;
}

/** Attack/HP bonus from blueprint buildings: +2% per level for matching generals. */
export function cityBuffs(city: City): CityBuffs {
  const buffs: CityBuffs = { weapon: {}, phase: {} };
  for (const b of city.buildings) {
    const bp = buildings[b.type].blueprint;
    if (!bp || b.level <= 0) continue;
    const value = b.level * bondConfig.buildingBuffPerLevel;
    if (bp.buff.weapon) buffs.weapon[bp.buff.weapon] = (buffs.weapon[bp.buff.weapon] ?? 0) + value;
    if (bp.buff.phase) buffs.phase[bp.buff.phase] = (buffs.phase[bp.buff.phase] ?? 0) + value;
  }
  return buffs;
}

/** True once the Watchtower stands (it opens the Battle menu). */
export function battleUnlocked(city: City): boolean {
  return city.buildings.some((b) => b.type === 'watchtower' && b.level >= 1);
}
