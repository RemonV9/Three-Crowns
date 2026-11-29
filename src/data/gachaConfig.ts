// Raise the Banner: start values from CLAUDE.md section 7. Banner Seals are
// earned in the game only; there is never any real-money purchase.

export const gachaConfig = {
  singleCost: 1,
  tenCost: 10,
  /** Chance per pull for each star tier. Must add up to 1. */
  rates: { 3: 0.79, 4: 0.18, 5: 0.03 } as Record<3 | 4 | 5, number>,
  /** The 60th pull without a ★5 is always a ★5. */
  pity: 60,
  /** A ten-pull always contains at least one general of this many stars. */
  tenPullMinStars: 4 as const,
  maxBreakthrough: 5,
  /** A duplicate beyond max Breakthrough returns this many Banner Seals. */
  excessRefund: 1,
};

export type GachaConfig = typeof gachaConfig;

export const progressionConfig = {
  /** Each Breakthrough adds this share to HP, Attack and Defense. */
  breakthroughStatBonus: 0.05,
};

/** What a new game starts with (until the Chapter 1 story hands these out). */
export const newGameConfig = {
  seals: 20,
  roster: ['xu_lan'],
  /** Banner Seals for winning the test skirmish (missions replace this in step 10). */
  skirmishReward: 3,
};

/** Weights for the single 'Power' number shown on cards and the sortie panel. */
export const powerWeights = { hp: 0.1, attack: 2, defense: 1.5, speed: 1 };
