import type { Phase, Row, Stats, StratagemDef, UnitSpec, WeaponType } from '../engine/types';
import { ashenStratagems as A } from './stratagems';

// Enemy templates. Stats are at level 1; missions set the level.

export interface EnemyDef {
  id: string;
  name: string;
  phase: Phase;
  weapon: WeaponType;
  stats: Stats;
  stratagem?: StratagemDef;
}

const S = (hp: number, attack: number, defense: number, speed: number, chargeRate = 1): Stats => ({
  hp,
  attack,
  defense,
  speed,
  chargeRate,
});

const ashfall: StratagemDef = {
  id: 'ashfall',
  name: 'Ashfall',
  actions: [
    { kind: 'damage', target: 'allEnemies', multiplier: 1.0 },
    { kind: 'status', target: 'lastTargets', status: 'weakened', turns: 2, chance: 0.5 },
  ],
};

const tideRaid: StratagemDef = {
  id: 'tide_raid',
  name: 'Tide Raid',
  actions: [{ kind: 'damage', target: 'enemyRearmost', multiplier: 2.0 }],
};

const honourGuard: StratagemDef = {
  id: 'honour_guard',
  name: 'Honour Guard',
  actions: [
    { kind: 'shield', target: 'allAllies', ratio: 0.1, turns: 2 },
    { kind: 'status', target: 'allEnemies', status: 'taunted', turns: 1 },
  ],
};

export const enemies: Record<string, EnemyDef> = {
  ashen_scout: { id: 'ashen_scout', name: 'Ashen Scout', phase: 'water', weapon: 'cavalry', stats: S(480, 80, 30, 115) },
  ashen_raider: { id: 'ashen_raider', name: 'Ashen Raider', phase: 'wood', weapon: 'cavalry', stats: S(600, 92, 38, 110) },
  ashen_zealot: {
    id: 'ashen_zealot',
    name: 'Ashen Zealot',
    phase: 'fire',
    weapon: 'halberd',
    stats: S(660, 98, 40, 95),
    stratagem: A.ashenHowl,
  },
  ashen_brute: {
    id: 'ashen_brute',
    name: 'Ashen Brute',
    phase: 'earth',
    weapon: 'shield',
    stats: S(900, 70, 62, 75),
    stratagem: A.stubbornClay,
  },
  ashen_archer: { id: 'ashen_archer', name: 'Ashen Archer', phase: 'metal', weapon: 'crossbow', stats: S(520, 108, 30, 100) },
  ashen_firebrand: {
    id: 'ashen_firebrand',
    name: 'Ashen Firebrand',
    phase: 'water',
    weapon: 'strategist',
    stats: S(560, 96, 34, 98, 1.3),
    stratagem: A.emberRain,
  },
  grey_prophet: {
    id: 'grey_prophet',
    name: 'The Grey Prophet',
    phase: 'earth',
    weapon: 'strategist',
    stats: S(2600, 120, 60, 90, 1.4),
    stratagem: ashfall,
  },
  jade_guard: {
    id: 'jade_guard',
    name: 'Jade Honour Guard',
    phase: 'metal',
    weapon: 'shield',
    stats: S(880, 78, 66, 80),
    stratagem: honourGuard,
  },
  jade_bowman: { id: 'jade_bowman', name: 'Jade Bowman', phase: 'wood', weapon: 'crossbow', stats: S(520, 104, 32, 102) },
  river_pirate: { id: 'river_pirate', name: 'River Pirate', phase: 'water', weapon: 'halberd', stats: S(640, 96, 38, 100) },
  pirate_captain: {
    id: 'pirate_captain',
    name: 'Pirate Captain',
    phase: 'water',
    weapon: 'cavalry',
    stats: S(1100, 110, 48, 112),
    stratagem: tideRaid,
  },
};

/** Temporary helpers who fight beside you in the first missions. */
export const guests: Record<string, EnemyDef> = {
  militia: { id: 'militia', name: 'Heartstead Militia', phase: 'earth', weapon: 'halberd', stats: S(720, 82, 46, 88) },
  militia_archer: { id: 'militia_archer', name: 'Militia Archer', phase: 'wood', weapon: 'crossbow', stats: S(520, 90, 30, 96) },
};

export const enemyScaling = {
  /** Each enemy level above 1 adds this share to HP, Attack and Defense. */
  perLevel: 0.12,
};

export function scaledSpec(def: EnemyDef, level: number, row: Row, slot: number, hpMultiplier = 1): UnitSpec {
  const f = 1 + (level - 1) * enemyScaling.perLevel;
  const s = def.stats;
  return {
    id: def.id,
    name: def.name,
    phase: def.phase,
    weapon: def.weapon,
    stats: {
      ...s,
      hp: Math.round(s.hp * f * hpMultiplier),
      attack: Math.round(s.attack * f),
      defense: Math.round(s.defense * f),
    },
    stratagem: def.stratagem,
    row,
    slot,
  };
}
