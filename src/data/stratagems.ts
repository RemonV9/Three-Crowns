import type { StratagemDef } from '../engine/types';

// All Stratagems as data. Numbers are start values; tune after playtests.

/** The generals' Stratagems (see generals.ts). */
export const generalStratagems = {
  wallOfClay: {
    id: 'wall_of_clay',
    name: 'Wall of Clay',
    actions: [
      { kind: 'shield', target: 'allAllies', ratio: 0.12, turns: 2 },
      { kind: 'status', target: 'allEnemies', status: 'taunted', turns: 1 },
    ],
  },
  decreeOfAThousandSeals: {
    id: 'decree_of_a_thousand_seals',
    name: 'Decree of a Thousand Seals',
    actions: [
      { kind: 'damage', target: 'allEnemies', multiplier: 0.7 },
      { kind: 'status', target: 'lastTargets', status: 'sealed', turns: 1 },
    ],
  },
  crowsFlight: {
    id: 'crows_flight',
    name: "Crow's Flight",
    actions: [{ kind: 'damage', target: 'enemyRearmost', multiplier: 2.4 }],
  },
  fiveHundredArrows: {
    id: 'five_hundred_arrows',
    name: 'Five Hundred Arrows',
    actions: [{ kind: 'damage', target: 'enemy', multiplier: 2.0, bonusPerAllyPhase: { phase: 'wood', bonus: 0.4 } }],
  },
  tidalSurge: {
    id: 'tidal_surge',
    name: 'Tidal Surge',
    actions: [
      { kind: 'damage', target: 'enemyFrontRow', multiplier: 1.5 },
      { kind: 'status', target: 'lastTargets', status: 'stunned', turns: 1 },
    ],
  },
  eastWind: {
    id: 'east_wind',
    name: 'East Wind',
    actions: [
      { kind: 'damage', target: 'allEnemies', multiplier: 1.3 },
      { kind: 'status', target: 'lastTargets', status: 'burning', turns: 2, chance: 0.5 },
    ],
  },
  goldenBolt: {
    id: 'golden_bolt',
    name: 'Golden Bolt',
    actions: [
      { kind: 'damage', target: 'enemy', multiplier: 2.2, goldScaling: { per: 1000, bonus: 0.1, cap: 1.0 } },
    ],
  },
  thePeopleRise: {
    id: 'the_people_rise',
    name: 'The People Rise',
    actions: [{ kind: 'heal', target: 'allAllies', ratio: 0.22, bonusPerOathSibling: 0.08 }],
  },
  oneAgainstAThousand: {
    id: 'one_against_a_thousand',
    name: 'One Against a Thousand',
    actions: [
      { kind: 'damage', target: 'enemyFrontRow', multiplier: 1.2, lowHpBonus: 1.6 },
      { kind: 'status', target: 'lastTargets', status: 'armorBreak', turns: 2 },
    ],
  },
  emptyFort: {
    id: 'empty_fort',
    name: 'Empty Fort',
    actions: [{ kind: 'status', target: 'allAllies', status: 'untouchable', turns: 1 }],
  },
} satisfies Record<string, StratagemDef>;

/** Stratagems used by the Ashen. */
export const ashenStratagems = {
  ashenHowl: {
    id: 'ashen_howl',
    name: 'Ashen Howl',
    actions: [
      { kind: 'damage', target: 'enemyFrontRow', multiplier: 1.2 },
      { kind: 'status', target: 'lastTargets', status: 'weakened', turns: 2, chance: 0.6 },
    ],
  },
  emberRain: {
    id: 'ember_rain',
    name: 'Ember Rain',
    actions: [
      { kind: 'damage', target: 'enemyBackRow', multiplier: 1.5 },
      { kind: 'status', target: 'lastTargets', status: 'burning', turns: 2, chance: 0.7 },
    ],
  },
  stubbornClay: {
    id: 'stubborn_clay',
    name: 'Stubborn Clay',
    actions: [
      { kind: 'shield', target: 'self', ratio: 0.25, turns: 2 },
      { kind: 'status', target: 'enemy', status: 'stunned', turns: 1 },
    ],
  },
} satisfies Record<string, StratagemDef>;
