import { buildings, cityConfig, type BuildingId, type Cost, type ProductId, type ResourceId } from '../data/buildings';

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
}

export interface City {
  buildings: Building[];
  resources: Record<ResourceId, number>;
  /** Buildings a general has proposed (unlocks `startsLocked` ones). */
  unlocked: BuildingId[];
  nextUid: number;
}

export function newCity(): City {
  return { buildings: [], resources: { ...cityConfig.startingResources }, unlocked: [], nextUid: 1 };
}

export function ratePerHour(type: BuildingId, level: number): number {
  if (level <= 0) return 0;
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

export function isUnlocked(city: City, type: BuildingId): boolean {
  return !buildings[type].startsLocked || city.unlocked.includes(type);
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
  if (!isUnlocked(city, type)) return { error: 'locked' };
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
  if (!b || b.level <= 0) return { city, product: 'rice', amount: 0 };
  const total = pending(b, now);
  const amount = Math.floor(total);
  const product = buildings[b.type].produces;
  if (amount <= 0) return { city, product, amount: 0 };
  const updated: Building = { ...b, stored: total - amount, since: now };
  const resources = { ...city.resources };
  if (product !== 'seals') resources[product] += amount;
  return { city: { ...city, resources, buildings: city.buildings.map((x) => (x.uid === uid ? updated : x)) }, product, amount };
}

export function unlockBuilding(city: City, type: BuildingId): City {
  return city.unlocked.includes(type) ? city : { ...city, unlocked: [...city.unlocked, type] };
}

/** True once the Watchtower stands (it opens the Battle menu). */
export function battleUnlocked(city: City): boolean {
  return city.buildings.some((b) => b.type === 'watchtower' && b.level >= 1);
}
