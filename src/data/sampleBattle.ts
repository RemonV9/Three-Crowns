import type { UnitSpec } from '../engine/types';
import { stratagems } from './stratagems';

// Temporary teams for the battle simulator until the generals data (step 4)
// and missions (step 10) exist. Stats are rough placeholders.

export const samplePlayerTeam: UnitSpec[] = [
  {
    id: 'shen_tiehua', name: 'Shen Tiehua', phase: 'fire', weapon: 'halberd',
    stats: { hp: 1150, attack: 165, defense: 70, speed: 105, chargeRate: 1 },
    stratagem: stratagems.oneAgainstAThousand, row: 'front', slot: 0,
  },
  {
    id: 'xu_lan', name: 'Xu Lan', phase: 'earth', weapon: 'shield',
    stats: { hp: 1500, attack: 105, defense: 120, speed: 85, chargeRate: 1 },
    stratagem: stratagems.wallOfClay, row: 'front', slot: 1,
  },
  {
    id: 'tie_wuya', name: 'Tie Wuya', phase: 'water', weapon: 'cavalry',
    stats: { hp: 1050, attack: 150, defense: 75, speed: 130, chargeRate: 1 },
    stratagem: stratagems.crowsFlight, row: 'front', slot: 2,
  },
  {
    id: 'bai_lingzhu', name: 'Bai Lingzhu', phase: 'wood', weapon: 'crossbow',
    stats: { hp: 850, attack: 175, defense: 55, speed: 110, chargeRate: 1 },
    stratagem: stratagems.fiveHundredArrows, row: 'back', slot: 0,
  },
  {
    id: 'fei_xiaolan', name: 'Fei Xiaolan', phase: 'fire', weapon: 'strategist',
    stats: { hp: 900, attack: 150, defense: 60, speed: 100, chargeRate: 1.3 },
    stratagem: stratagems.eastWind, row: 'back', slot: 1,
  },
];

export const sampleEnemyTeam: UnitSpec[] = [
  {
    id: 'ashen_zealot', name: 'Ashen Zealot', phase: 'fire', weapon: 'halberd',
    stats: { hp: 1150, attack: 170, defense: 65, speed: 95, chargeRate: 1 },
    stratagem: stratagems.ashenHowl, row: 'front', slot: 0,
  },
  {
    id: 'ashen_brute', name: 'Ashen Brute', phase: 'earth', weapon: 'shield',
    stats: { hp: 1610, attack: 120, defense: 110, speed: 75, chargeRate: 1 },
    stratagem: stratagems.stubbornClay, row: 'front', slot: 1,
  },
  {
    id: 'ashen_raider', name: 'Ashen Raider', phase: 'wood', weapon: 'cavalry',
    stats: { hp: 1090, attack: 160, defense: 65, speed: 120, chargeRate: 1 },
    row: 'front', slot: 2,
  },
  {
    id: 'ashen_archer', name: 'Ashen Archer', phase: 'metal', weapon: 'crossbow',
    stats: { hp: 920, attack: 185, defense: 50, speed: 105, chargeRate: 1 },
    row: 'back', slot: 0,
  },
  {
    id: 'ashen_firebrand', name: 'Ashen Firebrand', phase: 'water', weapon: 'strategist',
    stats: { hp: 980, attack: 160, defense: 55, speed: 98, chargeRate: 1.3 },
    stratagem: stratagems.emberRain, row: 'back', slot: 1,
  },
];
