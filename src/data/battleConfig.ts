// Tunable numbers for the battle engine. Start values from CLAUDE.md;
// adjust after playtests.

export const battleConfig = {
  /** Stratagem meter. */
  meterMax: 100,
  meterGainOnAction: 20,
  meterGainOnHit: 10,

  /** Damage formula. */
  normalAttackMultiplier: 1.0,
  defenseConstant: 100,
  critChance: 0.1,
  critMultiplier: 1.5,
  varianceMin: 0.95,
  varianceMax: 1.05,

  /** Five Phases. */
  phaseAdvantage: 1.5,
  phaseDisadvantage: 0.75,
  feedBonus: 0.1,

  /** Targeting: Shield generals are this many times more likely to be picked by normal attacks. */
  shieldTargetWeight: 3,

  /** A battle that lasts longer than this counts as a defeat. */
  maxRounds: 30,

  status: {
    /** Default duration, in turns of the affected unit. */
    defaultTurns: 2,
    /** Burning: share of max HP lost at the start of each turn. */
    burningRatio: 0.05,
    /** Weakened: attack reduction. */
    weakenedAttack: 0.2,
    /** Armor Break: defense reduction. */
    armorBreakDefense: 0.3,
  },
};

export type BattleConfig = typeof battleConfig;
