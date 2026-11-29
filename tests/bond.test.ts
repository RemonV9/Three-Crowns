import { describe, expect, it } from 'vitest';
import { bondConfig } from '../src/data/bond';
import { applyBlueprint, cityBuffs, newCity } from '../src/engine/city';
import {
  addBondXp,
  bondLevel,
  bondOf,
  bondProgress,
  canTalk,
  claimBlueprint,
  giveGift,
  markSceneSeen,
  pendingBlueprints,
  pendingScene,
  rewardBattleBond,
  talk,
} from '../src/engine/bond';
import { createRng } from '../src/engine/rng';
import { collectBuilding, newGame, raiseBanner, type GameState } from '../src/engine/state';
import { statsFor, teamSpecs } from '../src/engine/progression';
import { getGeneral } from '../src/data/generals';
import { fixedRng } from './helpers';

const T0 = 1_700_000_000_000;
const H = 3_600_000;

function withGeneral(id: string, extra: Partial<GameState> = {}): GameState {
  const g = newGame();
  return { ...g, roster: { ...g.roster, [id]: 0 }, ...extra };
}

const xpFor = (level: number) => bondConfig.xpToNext.slice(1, level).reduce((a, b) => a + b, 0);

describe('Bond levels', () => {
  it('starts at 1 and reaches 10', () => {
    expect(bondLevel(0)).toBe(1);
    expect(bondLevel(xpFor(2))).toBe(2);
    expect(bondLevel(xpFor(2) - 1)).toBe(1);
    expect(bondLevel(xpFor(10))).toBe(10);
    expect(bondLevel(1e9)).toBe(10);
  });

  it('reports progress within a level', () => {
    expect(bondProgress(xpFor(3) + 7)).toEqual({ level: 3, into: 7, needed: bondConfig.xpToNext[3] });
    expect(bondProgress(1e9).needed).toBe(0);
  });

  it('Bond 10 takes about a week of normal play', () => {
    const total = xpFor(10);
    // ~6 chats, ~5 won battles and ~2 gifts per general per day
    const perDay = 6 * bondConfig.talkXp + 5 * bondConfig.battleXp + 2 * bondConfig.giftXp;
    expect(total / perDay).toBeGreaterThan(5);
    expect(total / perDay).toBeLessThan(14);
  });
});

describe('earning Bond', () => {
  it('chats give XP once per hour', () => {
    let s = withGeneral('xu_lan');
    const first = talk(s, 'xu_lan', T0)!;
    expect(first.gained).toBe(bondConfig.talkXp);
    s = first.state;
    expect(canTalk(s, 'xu_lan', T0 + H / 2)).toBe(false);
    expect(talk(s, 'xu_lan', T0 + H / 2)).toBeNull();
    expect(canTalk(s, 'xu_lan', T0 + H)).toBe(true);
  });

  it('cannot chat with someone not recruited', () => {
    expect(talk(newGame(), 'fei_xiaolan', T0)).toBeNull();
  });

  it('gifts use the inventory; favourites give double', () => {
    const s = withGeneral('shen_tiehua', { gifts: { whetstone: 1, poetryScroll: 1 } });
    const fav = giveGift(s, 'shen_tiehua', 'whetstone')!;
    expect(fav.favorite).toBe(true);
    expect(fav.gained).toBe(bondConfig.giftXp * bondConfig.favoriteMultiplier);
    expect(fav.state.gifts.whetstone).toBe(0);
    expect(giveGift(fav.state, 'shen_tiehua', 'whetstone')).toBeNull();
    const plain = giveGift(fav.state, 'shen_tiehua', 'poetryScroll')!;
    expect(plain.gained).toBe(bondConfig.giftXp);
  });

  it('winning a battle gives Bond to the whole team', () => {
    const s = rewardBattleBond(withGeneral('tie_wuya'), ['xu_lan', 'tie_wuya']);
    expect(bondOf(s, 'xu_lan').xp).toBe(bondConfig.battleXp);
    expect(bondOf(s, 'tie_wuya').xp).toBe(bondConfig.battleXp);
  });

  it('the Teahouse makes gifts', () => {
    let g = newGame();
    g = {
      ...g,
      city: { ...g.city, buildings: [{ uid: 'b1', type: 'teahouse', x: 0, y: 0, level: 1, since: T0, stored: 0 }] },
    };
    const r = collectBuilding(g, 'b1', T0 + 4 * H, createRng(1));
    expect(r.product).toBe('gifts');
    expect(r.amount).toBe(2);
    expect(Object.values(r.state.gifts).reduce((a, b) => a + (b ?? 0), 0)).toBe(2);
  });
});

describe('Bond scenes and proposals', () => {
  it('scenes unlock at Bond 3, 6 and 10', () => {
    let s = withGeneral('xu_lan');
    expect(pendingScene(s, 'xu_lan')).toBeNull();
    s = addBondXp(s, 'xu_lan', xpFor(6)).state;
    expect(pendingScene(s, 'xu_lan')).toBe(3);
    s = markSceneSeen(s, 'xu_lan', 3);
    expect(pendingScene(s, 'xu_lan')).toBe(6);
  });

  it('blueprints are offered at Bond 2, 4, 6, 8, 10', () => {
    let s = withGeneral('shen_tiehua');
    s = addBondXp(s, 'shen_tiehua', xpFor(5)).state;
    expect(pendingBlueprints(s, 'shen_tiehua')).toEqual([2, 4]);
  });

  it("the first blueprint builds the general's building", () => {
    let s = addBondXp(withGeneral('shen_tiehua'), 'shen_tiehua', xpFor(2)).state;
    const r = claimBlueprint(s, 'shen_tiehua', T0)!;
    expect(r.building).toBe('trainingGround');
    expect(r.result).toEqual({ kind: 'built', level: 1 });
    s = r.state;
    expect(s.city.buildings.find((b) => b.type === 'trainingGround')?.level).toBe(1);
    expect(pendingBlueprints(s, 'shen_tiehua')).toEqual([]);
  });

  it('Meng Qiao builds the Marketplace this way', () => {
    const s = addBondXp(withGeneral('meng_qiao'), 'meng_qiao', xpFor(2)).state;
    expect(claimBlueprint(s, 'meng_qiao', T0)!.building).toBe('marketplace');
  });
});

describe('blueprint EXP', () => {
  it('★3 gives 33%, ★4 50%, ★5 75% of a level', () => {
    let city = applyBlueprint(newCity(), 'stables', 4, T0).city; // built, level 1
    city = applyBlueprint(city, 'stables', 4, T0).city;
    expect(city.buildings[0]).toMatchObject({ level: 1, exp: 0.5 });
    city = applyBlueprint(city, 'stables', 4, T0).city;
    expect(city.buildings[0]).toMatchObject({ level: 2, exp: 0 });
    let c3 = applyBlueprint(newCity(), 'archeryRange', 3, T0).city;
    for (let i = 0; i < 3; i++) c3 = applyBlueprint(c3, 'archeryRange', 3, T0).city;
    expect(c3.buildings[0]!.level).toBe(1);
    expect(c3.buildings[0]!.exp).toBeCloseTo(0.99);
    let c5 = applyBlueprint(newCity(), 'windPavilion', 5, T0).city;
    for (let i = 0; i < 4; i++) c5 = applyBlueprint(c5, 'windPavilion', 5, T0).city;
    expect(c5.buildings[0]!.level).toBe(4);
  });

  it('stops at level 10', () => {
    let city = applyBlueprint(newCity(), 'stables', 5, T0).city;
    for (let i = 0; i < 30; i++) city = applyBlueprint(city, 'stables', 5, T0).city;
    expect(city.buildings[0]!.level).toBe(10);
    expect(applyBlueprint(city, 'stables', 5, T0).result).toEqual({ kind: 'max' });
  });

  it('buildings give +2% per level to matching generals', () => {
    let city = applyBlueprint(newCity(), 'trainingGround', 4, T0).city;
    city = applyBlueprint(city, 'riverHarbour', 5, T0).city;
    const buffs = cityBuffs(city);
    expect(buffs.weapon.halberd).toBeCloseTo(0.02);
    expect(buffs.phase.water).toBeCloseTo(0.02);
  });

  it('a duplicate beyond max Breakthrough becomes a blueprint', () => {
    const pool = [{ id: 'xu_lan', stars: 3 as const }, { id: 'bai_lingzhu', stars: 3 as const }];
    const s = { ...newGame(), seals: 2, roster: { xu_lan: 5, bai_lingzhu: 5 } };
    const first = raiseBanner(s, 1, fixedRng(0.5, 0.2), pool)!; // ★3, Xu Lan
    const second = raiseBanner(first.state, 1, fixedRng(0.5, 0.9), pool)!; // ★3, Bai Lingzhu
    expect([...first.outcomes, ...second.outcomes].map((o) => o.type)).toEqual(['blueprint', 'blueprint']);
    expect(second.state.city.buildings.map((b) => b.type).sort()).toEqual(['archeryRange', 'bulwarkHall']);
  });
});

describe('stats with progression', () => {
  it('Bond and buildings raise a general’s stats', () => {
    let s = withGeneral('shen_tiehua');
    const base = statsFor(s, 'shen_tiehua');
    expect(base.attack).toBe(getGeneral('shen_tiehua').stats.attack);
    s = addBondXp(s, 'shen_tiehua', xpFor(10)).state; // +9%
    s = { ...s, city: applyBlueprint(s.city, 'trainingGround', 4, T0).city }; // +2% halberd
    const up = statsFor(s, 'shen_tiehua');
    expect(up.attack).toBe(Math.round(base.attack * 1.09 * 1.02));
    expect(up.defense).toBe(Math.round(base.defense * 1.09));
  });

  it('teamSpecs follows the formation and skips unowned generals', () => {
    const s = { ...newGame(), formation: { front: ['xu_lan', 'fei_xiaolan', null], back: [null, null] } };
    expect(teamSpecs(s).map((u) => u.id)).toEqual(['xu_lan']);
  });
});
