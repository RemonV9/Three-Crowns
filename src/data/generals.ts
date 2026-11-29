import type { Formation } from '../engine/formation';
import type { Phase, Row, Stats, StratagemDef, UnitSpec, WeaponType } from '../engine/types';
import { generalStratagems as S } from './stratagems';
import { progressionConfig } from './gachaConfig';
import type { PoolEntry } from '../engine/gacha';

export type Kingdom = 'heartstead' | 'jade' | 'river' | 'mountain';

export interface General {
  id: string;
  name: string;
  title: string;
  kingdom: Kingdom;
  stars: 3 | 4 | 5;
  phase: Phase;
  weapon: WeaponType;
  /** Base stats at level 1. */
  stats: Stats;
  stratagem: StratagemDef;
  /** Player-facing description of the Stratagem. */
  stratagemText: string;
  bio: string;
  /** What she says when she joins through the Banner. */
  intro: string;
  /** The building she suggests for Heartstead (step 9). Only the Marketplace is a v1 building. */
  cityProposal: { building: string; pitch: string };
  /** How she might be persuaded to defect (later update, not v1). */
  persuasion: string;
  /** False for generals obtained through the story instead of the Banner. */
  inGacha: boolean;
}

export const generals: General[] = [
  {
    id: 'xu_lan',
    name: 'Xu Lan',
    title: 'The Last Guard',
    kingdom: 'heartstead',
    stars: 3,
    phase: 'earth',
    weapon: 'shield',
    stats: { hp: 1500, attack: 100, defense: 120, speed: 85, chargeRate: 1 },
    stratagem: S.wallOfClay,
    stratagemText: 'Shields the whole team. Every enemy must attack Xu Lan on its next turn.',
    bio: 'A broad-shouldered veteran in her forties who never left her post when the capital burned. Gruff, dry-humoured, and the first to put a blanket over someone sleeping on watch.',
    intro: 'Xu Lan, last of the palace guard. Still standing, still on duty. Point me at the problem.',
    cityProposal: {
      building: 'Watchtower',
      pitch: '"A city that cannot see its enemies coming is just a larger graveyard. Start with a tower."',
    },
    persuasion: 'Already loyal to Heartstead.',
    inGacha: true,
  },
  {
    id: 'qian_morong',
    name: 'Qian Morong',
    title: 'The Iron Chancellor',
    kingdom: 'jade',
    stars: 5,
    phase: 'metal',
    weapon: 'strategist',
    stats: { hp: 1050, attack: 165, defense: 75, speed: 108, chargeRate: 1.35 },
    stratagem: S.decreeOfAThousandSeals,
    stratagemText: 'Strikes all enemies lightly and Seals them: they cannot use a Stratagem on their next turn.',
    bio: 'Tall, silver-streaked and immaculate, she wrote half the laws of the Jade Kingdom and remembers every one. She smiles rarely and only at a well-kept ledger.',
    intro: 'Qian Morong, Chancellor of Jade. I have read your treasury reports, Governor. We will need to talk.',
    cityProposal: {
      building: 'Hall of Records',
      pitch: '"Rule without records is rumour. Give me a hall, ink, and three clerks who can count."',
    },
    persuasion: 'Prove that Heartstead governs more justly than the Jade court.',
    inGacha: true,
  },
  {
    id: 'tie_wuya',
    name: 'Tie Wuya',
    title: 'Black Crow of the North Wall',
    kingdom: 'jade',
    stars: 4,
    phase: 'water',
    weapon: 'cavalry',
    stats: { hp: 1100, attack: 158, defense: 78, speed: 132, chargeRate: 1 },
    stratagem: S.crowsFlight,
    stratagemText: 'Rides past the front line and strikes the rearmost enemy for heavy damage.',
    bio: 'A wiry rider in her twenties wrapped in a crow-feather cloak, who patrolled the north wall alone for six winters. Sardonic, restless, and secretly sentimental about her horse.',
    intro: 'They call me the Black Crow. I go where I\'m sent and come back when I feel like it. Usually.',
    cityProposal: {
      building: 'Stables',
      pitch: '"Your messengers walk. Walk! Give me stables and I will give you a city that hears news before it happens."',
    },
    persuasion: 'Show her the north wall was abandoned by those she served.',
    inGacha: true,
  },
  {
    id: 'bai_lingzhu',
    name: 'Bai Lingzhu',
    title: 'The Arrow Girl',
    kingdom: 'jade',
    stars: 3,
    phase: 'wood',
    weapon: 'crossbow',
    stats: { hp: 820, attack: 170, defense: 52, speed: 108, chargeRate: 1 },
    stratagem: S.fiveHundredArrows,
    stratagemText: 'A storm of bolts on one enemy. Deals more damage for every other Wood ally.',
    bio: 'The youngest archer ever to earn a Jade commission: small, freckled, and fearless. She names her bolts, talks to them, and claims they listen.',
    intro: 'Bai Lingzhu, archer! I brought four hundred and ninety-eight bolts. Two of them are lucky.',
    cityProposal: {
      building: 'Archery Range',
      pitch: '"If everyone here could shoot straight, we would need fewer walls. I can teach! Probably!"',
    },
    persuasion: 'Win an archery contest against her.',
    inGacha: true,
  },
  {
    id: 'ning_yanbo',
    name: 'Ning Yanbo',
    title: 'Admiral of a Thousand Sails',
    kingdom: 'river',
    stars: 5,
    phase: 'water',
    weapon: 'halberd',
    stats: { hp: 1350, attack: 182, defense: 88, speed: 100, chargeRate: 1 },
    stratagem: S.tidalSurge,
    stratagemText: 'A wave crashes into the enemy front row. Everyone it hits is Stunned for a turn.',
    bio: 'A towering admiral in her thirties whose laugh carries across a harbour. She commands the River fleet the way she drinks: boldly, loudly, and never alone.',
    intro: 'Ning Yanbo, Admiral of a Thousand Sails! Ha! Your river is tiny. I love it already.',
    cityProposal: {
      building: 'River Harbour',
      pitch: '"A city on a river with no harbour? That is a crime against boats. Let me fix it."',
    },
    persuasion: 'Outmanoeuvre her fleet, then offer her a better sea.',
    inGacha: true,
  },
  {
    id: 'fei_xiaolan',
    name: 'Fei Xiaolan',
    title: 'The Fire Fan',
    kingdom: 'river',
    stars: 5,
    phase: 'fire',
    weapon: 'strategist',
    stats: { hp: 980, attack: 178, defense: 65, speed: 104, chargeRate: 1.3 },
    stratagem: S.eastWind,
    stratagemText: 'Calls the east wind to burn every enemy. Each one has a 50% chance to start Burning.',
    bio: 'An elegant tactician in her late twenties who plans battles like stage plays, fan in hand. Theatrical and teasing, until the moment the plan turns serious.',
    intro: 'Fei Xiaolan. Every great story needs a strategist, and every strategist needs a stage. This will do.',
    cityProposal: {
      building: 'Wind Pavilion',
      pitch: '"Strategists need somewhere to think, preferably with tea and a dramatic view."',
    },
    persuasion: 'Find the one move in her plan she did not foresee.',
    inGacha: true,
  },
  {
    id: 'meng_qiao',
    name: 'Meng Qiao',
    title: 'Merchant of a Thousand Bridges',
    kingdom: 'river',
    stars: 4,
    phase: 'metal',
    weapon: 'crossbow',
    stats: { hp: 900, attack: 185, defense: 60, speed: 106, chargeRate: 1 },
    stratagem: S.goldenBolt,
    stratagemText: 'A gilded bolt at one enemy. Deals more damage the more Gold is in the treasury (up to double).',
    bio: 'A round-faced, warm-voiced trader in her thirties who owns a stake in most bridges south of the river. She counts on an abacus she wears as a bracelet, and she is never wrong.',
    intro: 'Meng Qiao, at your service. My rates are fair, my bridges are sturdy, and my abacus never lies.',
    cityProposal: {
      building: 'Marketplace',
      pitch: '"Rice feeds soldiers. Gold feeds everything else. Give me a square and three weeks."',
    },
    persuasion: 'Make her an offer she can calculate is better.',
    inGacha: true,
  },
  {
    id: 'rong_anyi',
    name: 'Rong Anyi',
    title: 'The Uncrowned Queen',
    kingdom: 'mountain',
    stars: 5,
    phase: 'wood',
    weapon: 'shield',
    stats: { hp: 1800, attack: 120, defense: 135, speed: 90, chargeRate: 1.1 },
    stratagem: S.thePeopleRise,
    stratagemText: 'Heals the whole team for 22% of their HP, plus 8% for each Sworn Oath sister at her side.',
    bio: 'Once a village headwoman, now the heart of the Mountain Kingdom though she refuses its throne. Calm, steady, and impossible to provoke, she remembers every soldier\'s name.',
    intro: 'Rong Anyi. I am no queen, whatever they say. But if your people need a shield, I am here.',
    cityProposal: {
      building: 'Granary',
      pitch: '"No one should go hungry in a city that calls itself a heart. Build a granary, and open it."',
    },
    persuasion: 'Show her the common people are safer under your banner.',
    inGacha: true,
  },
  {
    id: 'shen_tiehua',
    name: 'Shen Tiehua',
    title: 'The Red Storm',
    kingdom: 'mountain',
    stars: 4,
    phase: 'fire',
    weapon: 'halberd',
    stats: { hp: 1220, attack: 172, defense: 72, speed: 104, chargeRate: 1 },
    stratagem: S.oneAgainstAThousand,
    stratagemText: 'Sweeps the enemy front row and breaks their armour. Hits harder the lower her own HP.',
    bio: 'A muscular, red-scarfed brawler in her twenties who charges first and asks questions never. Hot-headed and loud, but she would walk through fire for her sworn sisters.',
    intro: 'Shen Tiehua! Who do I hit first? ...What do you mean, \'paperwork\'?',
    cityProposal: {
      building: 'Training Ground',
      pitch: '"Your recruits are soft. I can fix soft. Give me a yard and a lot of sand."',
    },
    persuasion: 'Beat her in single combat. Then share a drink.',
    inGacha: true,
  },
  {
    id: 'wen_qingyu',
    name: 'Wen Qingyu',
    title: 'The Sleeping Crane',
    kingdom: 'mountain',
    stars: 5,
    phase: 'earth',
    weapon: 'strategist',
    stats: { hp: 1000, attack: 170, defense: 70, speed: 112, chargeRate: 1.4 },
    stratagem: S.emptyFort,
    stratagemText: 'The whole team becomes Untouchable for a turn. Anyone who attacks them hits themselves.',
    bio: 'A slender, white-haired hermit in her sixties who naps through most visits and wins most wars. She speaks in riddles, mostly to see who is listening.',
    intro: 'Mm? Oh. You found the cottage. Sit, the kettle is nearly ready. Then we shall see.',
    cityProposal: {
      building: 'Thatched Cottage',
      pitch: '"Build nothing grand. A quiet cottage, a kettle, and no visitors before noon."',
    },
    persuasion: 'Not through the Banner: visit her three times and answer her riddles (later update).',
    inGacha: false,
  },
];

export const generalsById: Readonly<Record<string, General>> = Object.fromEntries(generals.map((g) => [g.id, g]));

export function getGeneral(id: string): General {
  const g = generalsById[id];
  if (!g) throw new Error(`Unknown general ${id}`);
  return g;
}

/** Builds a battle unit from a general at a formation position. */
export function toUnitSpec(general: General, row: Row, slot: number, oath?: string, breakthrough = 0): UnitSpec {
  const bonus = 1 + breakthrough * progressionConfig.breakthroughStatBonus;
  const s = general.stats;
  return {
    id: general.id,
    name: general.name,
    phase: general.phase,
    weapon: general.weapon,
    stats: {
      ...s,
      hp: Math.round(s.hp * bonus),
      attack: Math.round(s.attack * bonus),
      defense: Math.round(s.defense * bonus),
    },
    stratagem: general.stratagem,
    row,
    slot,
    ...(oath ? { oath } : {}),
  };
}

/** Everyone who can come out of the Banner. */
export const bannerPool: PoolEntry[] = generals.filter((g) => g.inGacha).map((g) => ({ id: g.id, stars: g.stars }));

/** Turns a formation into battle units, applying each general's Breakthrough. */
export function formationToSpecs(f: Formation, roster: Readonly<Record<string, number>> = {}): UnitSpec[] {
  const specs: UnitSpec[] = [];
  for (const row of ['front', 'back'] as const) {
    f[row].forEach((id, slot) => {
      if (id) specs.push(toUnitSpec(getGeneral(id), row, slot, undefined, roster[id] ?? 0));
    });
  }
  return specs;
}
