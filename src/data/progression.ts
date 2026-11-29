// Growth of generals (CLAUDE.md section 6): levels with Rice, weapons with
// Iron in the Forge, Stratagem levels with Gold. Start values; tune later.

export const growthConfig = {
  /** Max level is baseMaxLevel + perBreakthrough × Breakthrough. */
  baseMaxLevel: 20,
  maxLevelPerBreakthrough: 4,
  /** XP to go from level n to n+1 is xpPerLevel × n. */
  xpPerLevel: 50,
  /** HP, Attack and Defense per level above 1. */
  statPerLevel: 0.04,
  /** Training: Rice spent → XP gained. */
  trainRice: 100,
  trainXp: 100,
  /** XP for every general in the team when a battle is won. */
  battleXp: 40,

  /** Forge: weapon tiers 0–5, each +6% Attack. A tier can't exceed the Forge level. */
  maxWeaponTier: 5,
  weaponAttackPerTier: 0.06,
  weaponIronCost: [40, 80, 160, 320, 640],

  /** Stratagem level 1–5, each level above 1 adds +10% to her Stratagem. */
  maxSkillLevel: 5,
  skillPowerPerLevel: 0.1,
  skillGoldCost: [100, 200, 400, 800],
};
