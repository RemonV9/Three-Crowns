// Heartstead buildings (CLAUDE.md section 8). All numbers are start values.

export type ResourceId = 'rice' | 'timber' | 'iron' | 'gold';
export type ProductId = ResourceId | 'seals';
export type BuildingId = 'watchtower' | 'ricePaddies' | 'lumberMill' | 'forge' | 'marketplace';

export type Cost = Partial<Record<ResourceId, number>>;

export interface BuildingDef {
  id: BuildingId;
  name: string;
  description: string;
  produces: ProductId;
  /** Units per hour at level 1. */
  baseRate: number;
  /** Rate multiplier per level above 1. */
  rateGrowth: number;
  /** Cost and time to build (level 0 → 1). */
  buildCost: Cost;
  buildSeconds: number;
  maxLevel: number;
  /** How many of this building the city may have. */
  maxCount: number;
  /** Locked until a general proposes it (step 9). */
  startsLocked?: boolean;
  unlockHint?: string;
}

export const cityConfig = {
  gridCols: 10,
  gridRows: 8,
  /** Production stops after this many hours without collecting (also while offline). */
  offlineCapHours: 8,
  /** Upgrade to level n+1 costs buildCost × costGrowth^n and takes buildSeconds × timeGrowth^n. */
  costGrowth: 1.6,
  timeGrowth: 1.8,
  startingResources: { rice: 150, timber: 200, iron: 30, gold: 0 } as Record<ResourceId, number>,
};

export const buildings: Record<BuildingId, BuildingDef> = {
  watchtower: {
    id: 'watchtower',
    name: 'Watchtower',
    description: 'The first building of the new Heartstead. Opens the Battle menu, and lookouts sometimes bring back Banner Seals.',
    produces: 'seals',
    baseRate: 0.25,
    rateGrowth: 1.15,
    buildCost: { timber: 80, rice: 40 },
    buildSeconds: 20,
    maxLevel: 5,
    maxCount: 1,
  },
  ricePaddies: {
    id: 'ricePaddies',
    name: 'Rice Paddies',
    description: 'Terraced fields that feed the city and its soldiers.',
    produces: 'rice',
    baseRate: 60,
    rateGrowth: 1.3,
    buildCost: { timber: 50 },
    buildSeconds: 60,
    maxLevel: 10,
    maxCount: 1,
  },
  lumberMill: {
    id: 'lumberMill',
    name: 'Lumber Mill',
    description: 'Saws timber from the old forest for walls, roofs and upgrades.',
    produces: 'timber',
    baseRate: 50,
    rateGrowth: 1.3,
    buildCost: { rice: 50 },
    buildSeconds: 60,
    maxLevel: 10,
    maxCount: 1,
  },
  forge: {
    id: 'forge',
    name: 'Forge',
    description: 'Smelts iron. Later it will forge personal weapons for your generals.',
    produces: 'iron',
    baseRate: 20,
    rateGrowth: 1.3,
    buildCost: { timber: 120, rice: 80 },
    buildSeconds: 120,
    maxLevel: 10,
    maxCount: 1,
  },
  marketplace: {
    id: 'marketplace',
    name: 'Marketplace',
    description: 'Trade brings gold to the treasury.',
    produces: 'gold',
    baseRate: 30,
    rateGrowth: 1.3,
    buildCost: { timber: 150, iron: 40 },
    buildSeconds: 180,
    maxLevel: 10,
    maxCount: 1,
    startsLocked: true,
    unlockHint: 'Proposed by Meng Qiao once you have earned her trust.',
  },
};

export const buildingOrder: BuildingId[] = ['watchtower', 'ricePaddies', 'lumberMill', 'forge', 'marketplace'];
