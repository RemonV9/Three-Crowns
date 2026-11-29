import type { UnitSpec } from '../engine/types';
import { getGeneral, toUnitSpec } from './generals';
import { ashenStratagems as stratagems } from './stratagems';

// Test skirmish until missions arrive in step 10. The player team uses the
// real generals; the Ashen stats are rough placeholders.

export const samplePlayerTeam: UnitSpec[] = [
  toUnitSpec(getGeneral('shen_tiehua'), 'front', 0),
  toUnitSpec(getGeneral('xu_lan'), 'front', 1),
  toUnitSpec(getGeneral('tie_wuya'), 'front', 2),
  toUnitSpec(getGeneral('bai_lingzhu'), 'back', 0),
  toUnitSpec(getGeneral('fei_xiaolan'), 'back', 1),
];

export const sampleEnemyTeam: UnitSpec[] = [
  {
    id: 'ashen_zealot', name: 'Ashen Zealot', phase: 'fire', weapon: 'halberd',
    stats: { hp: 1210, attack: 185, defense: 65, speed: 95, chargeRate: 1 },
    stratagem: stratagems.ashenHowl, row: 'front', slot: 0,
  },
  {
    id: 'ashen_brute', name: 'Ashen Brute', phase: 'earth', weapon: 'shield',
    stats: { hp: 1690, attack: 130, defense: 110, speed: 75, chargeRate: 1 },
    stratagem: stratagems.stubbornClay, row: 'front', slot: 1,
  },
  {
    id: 'ashen_raider', name: 'Ashen Raider', phase: 'wood', weapon: 'cavalry',
    stats: { hp: 1140, attack: 175, defense: 65, speed: 120, chargeRate: 1 },
    row: 'front', slot: 2,
  },
  {
    id: 'ashen_archer', name: 'Ashen Archer', phase: 'metal', weapon: 'crossbow',
    stats: { hp: 970, attack: 205, defense: 50, speed: 105, chargeRate: 1 },
    row: 'back', slot: 0,
  },
  {
    id: 'ashen_firebrand', name: 'Ashen Firebrand', phase: 'water', weapon: 'strategist',
    stats: { hp: 1030, attack: 175, defense: 55, speed: 98, chargeRate: 1.3 },
    stratagem: stratagems.emberRain, row: 'back', slot: 1,
  },
];
