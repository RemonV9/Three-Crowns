// Heartstead buildings (CLAUDE.md section 8). All numbers are start values.
import type { Phase, WeaponType } from '../engine/types';

export type ResourceId = 'rice' | 'timber' | 'iron' | 'gold';
export type ProductId = ResourceId | 'seals' | 'gifts';
export type BuildingId =
  | 'watchtower'
  | 'ricePaddies'
  | 'lumberMill'
  | 'forge'
  | 'teahouse'
  | 'marketplace'
  | 'trainingGround'
  | 'stables'
  | 'archeryRange'
  | 'windPavilion'
  | 'bulwarkHall'
  | 'riverHarbour'
  | 'hallOfRecords'
  | 'granaryShrine'
  | 'thatchedCottage';

export type Cost = Partial<Record<ResourceId, number>>;

export interface BuildingDef {
  id: BuildingId;
  name: string;
  description: string;
  /** What it produces over time, if anything. */
  produces?: ProductId;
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
  /**
   * Blueprint buildings are never built or upgraded with resources: a general's
   * blueprint builds them and further blueprints give them EXP (CLAUDE.md §8).
   */
  blueprint?: { generalId: string; buff: { weapon?: WeaponType; phase?: Phase } };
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

export const buildings = {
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
    blueprint: { generalId: 'meng_qiao', buff: { phase: 'metal' } },
  },
  teahouse: {
    id: 'teahouse',
    name: 'Teahouse',
    description: 'A quiet place where travellers leave small treasures behind. Makes Gifts for your generals.',
    produces: 'gifts',
    baseRate: 0.5,
    rateGrowth: 1.15,
    buildCost: { timber: 90, rice: 60 },
    buildSeconds: 90,
    maxLevel: 10,
    maxCount: 1,
  },
  ...blueprintHalls(),
} as Record<BuildingId, BuildingDef>;

function hall(
  id: BuildingId,
  name: string,
  generalId: string,
  buff: { weapon?: WeaponType; phase?: Phase },
  description: string,
): BuildingDef {
  return {
    id,
    name,
    description,
    baseRate: 0,
    rateGrowth: 1,
    buildCost: {},
    buildSeconds: 0,
    maxLevel: 10,
    maxCount: 1,
    blueprint: { generalId, buff },
  };
}

function blueprintHalls(): Partial<Record<BuildingId, BuildingDef>> {
  return {
    trainingGround: hall('trainingGround', 'Training Ground', 'shen_tiehua', { weapon: 'halberd' }, 'Sand, sweat and shouting. Strengthens every Halberd general.'),
    stables: hall('stables', 'Stables', 'tie_wuya', { weapon: 'cavalry' }, 'Fast horses and faster riders. Strengthens every Cavalry general.'),
    archeryRange: hall('archeryRange', 'Archery Range', 'bai_lingzhu', { weapon: 'crossbow' }, 'Targets with names painted on them. Strengthens every Crossbow general.'),
    windPavilion: hall('windPavilion', 'Wind Pavilion', 'fei_xiaolan', { weapon: 'strategist' }, 'Tea, maps and a dramatic view. Strengthens every Strategist.'),
    bulwarkHall: hall('bulwarkHall', 'Bulwark Hall', 'xu_lan', { weapon: 'shield' }, 'Where shields are mended and nerves are steadied. Strengthens every Shield general.'),
    riverHarbour: hall('riverHarbour', 'River Harbour', 'ning_yanbo', { phase: 'water' }, 'Boats, nets and loud sailors. Strengthens every Water general.'),
    hallOfRecords: hall('hallOfRecords', 'Hall of Records', 'qian_morong', { phase: 'metal' }, 'Every law, every ledger, in perfect order. Strengthens every Metal general.'),
    granaryShrine: hall('granaryShrine', 'Granary Shrine', 'rong_anyi', { phase: 'wood' }, 'A granary open to all, with a shrine at its heart. Strengthens every Wood general.'),
    thatchedCottage: hall('thatchedCottage', 'Thatched Cottage', 'wen_qingyu', { phase: 'earth' }, 'A kettle, a quiet garden, no visitors before noon. Strengthens every Earth general.'),
  };
}

/** Buildings you can choose to build from the menu (blueprint buildings come from generals). */
export const buildingOrder: BuildingId[] = ['watchtower', 'ricePaddies', 'lumberMill', 'forge', 'teahouse'];

export function blueprintBuildingOf(generalId: string): BuildingId | undefined {
  return (Object.values(buildings) as BuildingDef[]).find((b) => b.blueprint?.generalId === generalId)?.id;
}
