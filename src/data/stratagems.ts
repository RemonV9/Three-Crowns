import type { StratagemDef } from '../engine/types';

// Provisional Stratagems to exercise the engine. Step 4 adds all ten generals
// and their special rules (e.g. bonus per Wood ally, scaling with low HP).

export const stratagems = {
  wallOfClay: {
    id: 'wall_of_clay',
    name: 'Wall of Clay',
    actions: [
      { kind: 'shield', target: 'allAllies', ratio: 0.12, turns: 2 },
      { kind: 'status', target: 'allEnemies', status: 'taunted', turns: 1 },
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
    actions: [{ kind: 'damage', target: 'enemy', multiplier: 2.6 }],
  },
  eastWind: {
    id: 'east_wind',
    name: 'East Wind',
    actions: [
      { kind: 'damage', target: 'allEnemies', multiplier: 1.1 },
      { kind: 'status', target: 'allEnemies', status: 'burning', turns: 2, chance: 0.5 },
    ],
  },
  oneAgainstAThousand: {
    id: 'one_against_a_thousand',
    name: 'One Against a Thousand',
    actions: [
      { kind: 'damage', target: 'enemyFrontRow', multiplier: 1.4 },
      { kind: 'status', target: 'enemyFrontRow', status: 'armorBreak', turns: 2 },
    ],
  },

  // The Ashen
  ashenHowl: {
    id: 'ashen_howl',
    name: 'Ashen Howl',
    actions: [
      { kind: 'damage', target: 'enemyFrontRow', multiplier: 1.2 },
      { kind: 'status', target: 'enemyFrontRow', status: 'weakened', turns: 2, chance: 0.6 },
    ],
  },
  emberRain: {
    id: 'ember_rain',
    name: 'Ember Rain',
    actions: [
      { kind: 'damage', target: 'enemyBackRow', multiplier: 1.5 },
      { kind: 'status', target: 'enemyBackRow', status: 'burning', turns: 2, chance: 0.7 },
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
