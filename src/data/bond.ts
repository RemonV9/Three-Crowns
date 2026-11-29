// Bond, gifts and blueprints (CLAUDE.md section 8). Start values; tune after playtests.

export const bondConfig = {
  maxLevel: 10,
  /** XP needed to go from level n to n+1 (index n). Bond 10 takes about a week of normal play. */
  xpToNext: [0, 60, 100, 150, 200, 260, 330, 410, 500, 600],
  talkXp: 20,
  /** One chat per general per hour ("fast" pace). */
  talkCooldownMs: 60 * 60 * 1000,
  /** For every general in the team when a battle is won. */
  battleXp: 10,
  giftXp: 30,
  favoriteMultiplier: 2,
  /** +1% HP, Attack and Defense per Bond level above 1. */
  statBonusPerLevel: 0.01,
  sceneLevels: [3, 6, 10],
  blueprintLevels: [2, 4, 6, 8, 10],
  /** Share of a building level one blueprint gives, by the general's stars. */
  blueprintExp: { 3: 0.33, 4: 0.5, 5: 0.75 } as Record<3 | 4 | 5, number>,
  /** Attack and HP bonus per level of a blueprint building. */
  buildingBuffPerLevel: 0.02,
};

export type GiftId = 'jasmineTea' | 'plumWine' | 'silkRibbon' | 'inkBrush' | 'honeyCakes' | 'whetstone' | 'poetryScroll' | 'jadeHairpin';

export interface GiftDef {
  id: GiftId;
  name: string;
  description: string;
}

export const gifts: Record<GiftId, GiftDef> = {
  jasmineTea: { id: 'jasmineTea', name: 'Jasmine Tea', description: 'Fragrant leaves from the southern hills.' },
  plumWine: { id: 'plumWine', name: 'Plum Wine', description: 'Sweet, strong, and best shared.' },
  silkRibbon: { id: 'silkRibbon', name: 'Silk Ribbon', description: 'Dyed in a colour nobody can name.' },
  inkBrush: { id: 'inkBrush', name: 'Ink Brush', description: 'Wolf hair, bamboo handle, perfectly balanced.' },
  honeyCakes: { id: 'honeyCakes', name: 'Honey Cakes', description: 'Still warm. Mostly.' },
  whetstone: { id: 'whetstone', name: 'Whetstone', description: 'For an edge that never disappoints.' },
  poetryScroll: { id: 'poetryScroll', name: 'Poetry Scroll', description: 'Verses by a poet long gone.' },
  jadeHairpin: { id: 'jadeHairpin', name: 'Jade Hairpin', description: 'Cool green stone, carved like a leaf.' },
};

export const giftOrder = Object.keys(gifts) as GiftId[];

/** Each general's two favourite gifts (double Bond). */
export const favoriteGifts: Record<string, [GiftId, GiftId]> = {
  xu_lan: ['plumWine', 'whetstone'],
  qian_morong: ['inkBrush', 'jasmineTea'],
  tie_wuya: ['plumWine', 'silkRibbon'],
  bai_lingzhu: ['honeyCakes', 'silkRibbon'],
  ning_yanbo: ['plumWine', 'honeyCakes'],
  fei_xiaolan: ['poetryScroll', 'jasmineTea'],
  meng_qiao: ['jadeHairpin', 'honeyCakes'],
  rong_anyi: ['jasmineTea', 'poetryScroll'],
  shen_tiehua: ['whetstone', 'honeyCakes'],
  wen_qingyu: ['jasmineTea', 'poetryScroll'],
};
