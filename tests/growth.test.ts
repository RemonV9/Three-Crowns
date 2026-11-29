import { describe, expect, it } from 'vitest';
import { growthConfig as G } from '../src/data/progression';
import {
  addXp,
  canForge,
  canRaiseSkill,
  canTrain,
  forgeWeapon,
  growthOf,
  maxLevel,
  raiseSkill,
  rewardBattleXp,
  train,
  xpToNext,
} from '../src/engine/growth';
import { statsFor, unitSpecFor } from '../src/engine/progression';
import { newGame, type GameState } from '../src/engine/state';
import { getGeneral } from '../src/data/generals';
import { Battle } from '../src/engine/battle';
import { spec } from './helpers';

function rich(extra: Partial<GameState> = {}): GameState {
  const g = newGame();
  return { ...g, city: { ...g.city, resources: { rice: 1e6, timber: 1e6, iron: 1e6, gold: 1e6 } }, ...extra };
}

describe('levels', () => {
  it('max level grows with Breakthrough', () => {
    expect(maxLevel(0)).toBe(G.baseMaxLevel);
    expect(maxLevel(5)).toBe(G.baseMaxLevel + 5 * G.maxLevelPerBreakthrough);
  });

  it('XP levels up and carries over', () => {
    const r = addXp(newGame(), 'xu_lan', xpToNext(1) + xpToNext(2) + 7);
    expect(r.to).toBe(3);
    expect(growthOf(r.state, 'xu_lan')).toMatchObject({ level: 3, xp: 7 });
  });

  it('stops at the max level', () => {
    const r = addXp(newGame(), 'xu_lan', 1e9);
    expect(growthOf(r.state, 'xu_lan')).toMatchObject({ level: G.baseMaxLevel, xp: 0 });
  });

  it('training spends Rice for XP', () => {
    const s = rich();
    const r = train(s, 'xu_lan')!;
    expect(r.state.city.resources.rice).toBe(s.city.resources.rice - G.trainRice);
    expect(growthOf(r.state, 'xu_lan').level).toBe(2);
    const poor = { ...s, city: { ...s.city, resources: { ...s.city.resources, rice: 10 } } };
    expect(canTrain(poor, 'xu_lan')).toBe('cost');
    expect(train(poor, 'xu_lan')).toBeNull();
    expect(canTrain(s, 'fei_xiaolan')).toBe('notOwned');
  });

  it('winning gives XP to the team', () => {
    const s = rewardBattleXp(newGame(), ['xu_lan']);
    expect(growthOf(s, 'xu_lan').xp).toBe(G.battleXp);
  });

  it('levels raise HP, Attack and Defense by 4% each', () => {
    const base = statsFor(newGame(), 'xu_lan');
    const s = addXp(newGame(), 'xu_lan', xpToNext(1)).state;
    expect(statsFor(s, 'xu_lan').hp).toBe(Math.round(base.hp * 1.04));
    expect(statsFor(s, 'xu_lan').speed).toBe(base.speed);
  });
});

describe('Forge', () => {
  const withForge = (level: number) => {
    const s = rich();
    return { ...s, city: { ...s.city, buildings: [{ uid: 'b1', type: 'forge' as const, x: 0, y: 0, level, since: 0, stored: 0 }] } };
  };

  it('needs a Forge, and the tier cannot exceed its level', () => {
    expect(canForge(rich(), 'xu_lan')).toBe('noForge');
    const s = withForge(1);
    const once = forgeWeapon(s, 'xu_lan')!;
    expect(growthOf(once, 'xu_lan').weapon).toBe(1);
    expect(once.city.resources.iron).toBe(s.city.resources.iron - G.weaponIronCost[0]!);
    expect(canForge(once, 'xu_lan')).toBe('forgeLevel');
  });

  it('each tier adds 6% Attack', () => {
    const s = withForge(5);
    const base = statsFor(s, 'xu_lan').attack;
    const up = forgeWeapon(forgeWeapon(s, 'xu_lan')!, 'xu_lan')!;
    expect(statsFor(up, 'xu_lan').attack).toBe(Math.round(getGeneral('xu_lan').stats.attack * 1.12));
    expect(base).toBe(getGeneral('xu_lan').stats.attack);
  });
});

describe('Stratagem level', () => {
  it('costs Gold and caps at 5', () => {
    let s: GameState = rich();
    for (let i = 0; i < 4; i++) s = raiseSkill(s, 'xu_lan')!;
    expect(growthOf(s, 'xu_lan').skill).toBe(5);
    expect(canRaiseSkill(s, 'xu_lan')).toBe('max');
    expect(s.city.resources.gold).toBe(1e6 - G.skillGoldCost.reduce((a, b) => a + b, 0));
  });

  it('makes the Stratagem stronger in battle', () => {
    let s: GameState = rich({ roster: { xu_lan: 0, shen_tiehua: 0 } });
    const before = unitSpecFor(s, 'shen_tiehua', 'front', 0);
    s = raiseSkill(raiseSkill(s, 'shen_tiehua')!, 'shen_tiehua')!;
    const after = unitSpecFor(s, 'shen_tiehua', 'front', 0);
    expect(after.stratagemPower).toBeCloseTo(1.2);
    const dummy = () => spec({ stats: { hp: 1e6, attack: 1, defense: 0, speed: 1, chargeRate: 1 } });
    const hit = (u: typeof before) => {
      const b = new Battle([u], [dummy()], { seed: 1 });
      b.unit('p0').meter = 100;
      return b.activateStratagem('p0').find((e) => e.type === 'damage');
    };
    const d0 = hit(before)!;
    const d1 = hit(after)!;
    if (d0.type !== 'damage' || d1.type !== 'damage') throw new Error();
    expect(d1.amount / d0.amount).toBeCloseTo(1.2, 1);
  });
});
