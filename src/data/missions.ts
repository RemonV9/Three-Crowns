import type { Phase, Row } from '../engine/types';
import type { GiftId } from './bond';
import type { ResourceId } from './buildings';

// Chapter 1 (CLAUDE.md section 9). Numbers are start values; tune after playtests.

export const campaignConfig = {
  staminaMax: 60,
  /** One stamina point every 5 minutes, also while the game is closed. */
  staminaRegenMs: 5 * 60 * 1000,
  /** Enemy HP multiplier per number of waves, so long missions stay short (CLAUDE.md §4). */
  waveHp: { 1: 1, 2: 0.7, 3: 0.55 } as Record<number, number>,
  /** ★★★ when the mission is won within starRoundsBase + starRoundsPerWave × waves rounds. */
  starRoundsBase: 4,
  starRoundsPerWave: 8,
  /** Repeating a cleared mission gives this share of its first-clear resources. */
  repeatShare: 0.3,
  /** Chance per repeat to find a gift. */
  repeatGiftChance: 0.35,
};

export interface WaveEnemy {
  id: string;
  level: number;
  row: Row;
  slot: number;
}

export interface Reward {
  seals?: number;
  resources?: Partial<Record<ResourceId, number>>;
  gifts?: GiftId[];
}

export type MapIcon = 'gate' | 'tower' | 'banner' | 'road' | 'village' | 'jade' | 'river' | 'mountain' | 'temple' | 'ash';

export interface MissionDef {
  id: string;
  number: number;
  name: string;
  description: string;
  icon: MapIcon;
  /** Position on the chapter map, in % of its width and height. */
  map: { x: number; y: number };
  recommended: Phase;
  stamina: number;
  waves: WaveEnemy[][];
  /** Temporary helpers that fill empty formation slots. */
  guests?: string[];
  /** Needs the Watchtower in Heartstead. */
  needsWatchtower?: boolean;
  firstClear: Reward;
  /** Story scene ids (src/data/story.ts). */
  storyBefore?: string;
  storyAfter?: string;
}

const F = (id: string, level: number, slot: number): WaveEnemy => ({ id, level, row: 'front', slot });
const B = (id: string, level: number, slot: number): WaveEnemy => ({ id, level, row: 'back', slot });

export const chapter1 = {
  id: 'ch1',
  name: 'Chapter 1',
  title: 'Ashes at the Gate',
  /** Extra reward for clearing the whole chapter. */
  reward: { seals: 10 } as Reward,
  missions: [
    {
      id: 'c1m1',
      number: 1,
      name: 'Ashes at the Gate',
      description: 'Ashen raiders are looting what is left of Heartstead. Xu Lan will not let them.',
      icon: 'gate',
      map: { x: 12, y: 74 },
      recommended: 'water',
      stamina: 0,
      guests: ['militia', 'militia'],
      waves: [[F('ashen_raider', 3, 0), F('ashen_zealot', 3, 1), F('ashen_scout', 3, 2)]],
      firstClear: { seals: 2, resources: { timber: 120, rice: 80 } },
      storyBefore: 'c1m1_before',
      storyAfter: 'c1m1_after',
    },
    {
      id: 'c1m2',
      number: 2,
      name: 'A Tower on the Ruins',
      description: 'With the Watchtower up, the night watch spots torches on the hills.',
      icon: 'tower',
      map: { x: 22, y: 52 },
      recommended: 'earth',
      stamina: 5,
      needsWatchtower: true,
      guests: ['militia', 'militia_archer'],
      waves: [
        [F('ashen_scout', 4, 0), F('ashen_scout', 4, 2), B('ashen_archer', 4, 0)],
        [F('ashen_raider', 4, 0), F('ashen_zealot', 4, 1), B('ashen_firebrand', 4, 1)],
      ],
      firstClear: { seals: 10, resources: { timber: 150, iron: 30 } },
      storyBefore: 'c1m2_before',
      storyAfter: 'c1m2_after',
    },
    {
      id: 'c1m3',
      number: 3,
      name: 'Raise the Banner',
      description: 'The first generals answer the Banner. The Ashen answer it too.',
      icon: 'banner',
      map: { x: 34, y: 66 },
      recommended: 'fire',
      stamina: 5,
      guests: ['militia'],
      waves: [
        [F('ashen_raider', 11, 0), F('ashen_brute', 11, 1), F('ashen_zealot', 11, 2)],
        [F('ashen_zealot', 11, 0), F('ashen_raider', 11, 2), B('ashen_archer', 11, 0), B('ashen_firebrand', 11, 1)],
      ],
      firstClear: { seals: 5, resources: { rice: 150, timber: 100 }, gifts: ['honeyCakes'] },
      storyBefore: 'c1m3_before',
      storyAfter: 'c1m3_after',
    },
    {
      id: 'c1m4',
      number: 4,
      name: 'Smoke on the Roads',
      description: 'Merchants stop coming. Someone is burning the roads into Heartstead.',
      icon: 'road',
      map: { x: 44, y: 44 },
      recommended: 'water',
      stamina: 6,
      waves: [
        [F('ashen_raider', 12, 0), F('ashen_zealot', 12, 1), F('ashen_raider', 12, 2), B('ashen_archer', 12, 0)],
        [F('ashen_brute', 12, 1), F('ashen_zealot', 12, 0), B('ashen_firebrand', 12, 0), B('ashen_archer', 12, 1)],
      ],
      firstClear: { seals: 5, resources: { iron: 60, gold: 60 } },
      storyBefore: 'c1m4_before',
      storyAfter: 'c1m4_after',
    },
    {
      id: 'c1m5',
      number: 5,
      name: 'The Burning Fields',
      description: 'The rice terraces south of the river are on fire. The farmers will not leave without their seed.',
      icon: 'village',
      map: { x: 52, y: 70 },
      recommended: 'water',
      stamina: 7,
      waves: [
        [F('ashen_scout', 14, 0), F('ashen_raider', 14, 1), F('ashen_scout', 14, 2)],
        [F('ashen_zealot', 14, 0), F('ashen_brute', 14, 1), B('ashen_firebrand', 14, 0)],
        [F('ashen_zealot', 14, 0), F('ashen_zealot', 14, 2), B('ashen_firebrand', 14, 0), B('ashen_firebrand', 14, 1)],
      ],
      firstClear: { seals: 5, resources: { rice: 300 }, gifts: ['jasmineTea'] },
      storyBefore: 'c1m5_before',
      storyAfter: 'c1m5_after',
    },
    {
      id: 'c1m6',
      number: 6,
      name: 'The Jade Envoy',
      description: 'Qian Morong arrives to judge the new Governor, and her honour guard insists on a test.',
      icon: 'jade',
      map: { x: 60, y: 30 },
      recommended: 'fire',
      stamina: 7,
      waves: [[F('jade_bowman', 14, 0), F('jade_guard', 14, 1), F('jade_bowman', 14, 2), B('jade_bowman', 14, 0), B('jade_bowman', 14, 1)]],
      firstClear: { seals: 5, resources: { gold: 120, timber: 150 }, gifts: ['inkBrush'] },
      storyBefore: 'c1m6_before',
      storyAfter: 'c1m6_after',
    },
    {
      id: 'c1m7',
      number: 7,
      name: 'The River Envoy',
      description: 'Pirates flying Ashen colours block the river barges. The River Kingdom sends help, and an admiral.',
      icon: 'river',
      map: { x: 70, y: 56 },
      recommended: 'earth',
      stamina: 8,
      waves: [
        [F('river_pirate', 17, 0), F('river_pirate', 17, 1), F('river_pirate', 17, 2)],
        [F('river_pirate', 17, 0), F('pirate_captain', 17, 1), B('ashen_archer', 17, 0), B('ashen_firebrand', 17, 1)],
      ],
      firstClear: { seals: 5, resources: { gold: 150, iron: 80 }, gifts: ['plumWine'] },
      storyBefore: 'c1m7_before',
      storyAfter: 'c1m7_after',
    },
    {
      id: 'c1m8',
      number: 8,
      name: 'The Mountain Envoy',
      description: 'Rong Anyi brings refugees from the west, with the Ashen close behind.',
      icon: 'mountain',
      map: { x: 78, y: 32 },
      recommended: 'metal',
      stamina: 8,
      waves: [
        [F('ashen_raider', 16, 0), F('ashen_raider', 16, 2), B('ashen_archer', 16, 0), B('ashen_archer', 16, 1)],
        [F('ashen_brute', 16, 1), F('ashen_zealot', 16, 0), F('ashen_zealot', 16, 2), B('ashen_firebrand', 16, 0)],
      ],
      firstClear: { seals: 5, resources: { rice: 200, timber: 200, iron: 100 }, gifts: ['poetryScroll'] },
      storyBefore: 'c1m8_before',
      storyAfter: 'c1m8_after',
    },
    {
      id: 'c1m9',
      number: 9,
      name: 'The Grey Prophet',
      description: 'An Ashen prophet leads the largest war band yet against Heartstead.',
      icon: 'temple',
      map: { x: 86, y: 58 },
      recommended: 'wood',
      stamina: 10,
      waves: [
        [F('ashen_zealot', 14, 0), F('ashen_brute', 14, 1), F('ashen_raider', 14, 2), B('ashen_archer', 14, 0)],
        [F('ashen_raider', 14, 0), F('ashen_zealot', 14, 2), B('ashen_firebrand', 14, 0), B('ashen_archer', 14, 1)],
        [F('ashen_brute', 14, 0), F('ashen_brute', 14, 2), B('grey_prophet', 14, 0), B('ashen_firebrand', 14, 1)],
      ],
      firstClear: { seals: 10, resources: { gold: 200, iron: 120 }, gifts: ['jadeHairpin'] },
      storyBefore: 'c1m9_before',
      storyAfter: 'c1m9_after',
    },
    {
      id: 'c1m10',
      number: 10,
      name: 'Mother Ash',
      description: 'The last of the war band makes a stand in the palace ruins. Something else is waiting there.',
      icon: 'ash',
      map: { x: 92, y: 26 },
      recommended: 'water',
      stamina: 10,
      waves: [
        [F('ashen_zealot', 16, 0), F('ashen_zealot', 16, 1), F('ashen_zealot', 16, 2), B('ashen_firebrand', 16, 0)],
        [F('ashen_brute', 16, 1), F('ashen_raider', 16, 0), F('ashen_raider', 16, 2), B('ashen_archer', 16, 0), B('ashen_firebrand', 16, 1)],
      ],
      firstClear: { seals: 10, resources: { rice: 300, timber: 300, iron: 150, gold: 200 }, gifts: ['silkRibbon', 'whetstone'] },
      storyBefore: 'c1m10_before',
      storyAfter: 'c1m10_after',
    },
  ] as MissionDef[],
};

export function getMission(id: string): MissionDef {
  const m = chapter1.missions.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown mission ${id}`);
  return m;
}
