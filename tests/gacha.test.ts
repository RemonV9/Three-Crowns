import { describe, expect, it } from 'vitest';
import { gachaConfig } from '../src/data/gachaConfig';
import { applyPulls, pull, rollStars, type PoolEntry } from '../src/engine/gacha';
import { createRng } from '../src/engine/rng';
import { fixedRng } from './helpers';

const pool: PoolEntry[] = [
  { id: 'a3', stars: 3 },
  { id: 'b3', stars: 3 },
  { id: 'a4', stars: 4 },
  { id: 'a5', stars: 5 },
  { id: 'b5', stars: 5 },
];

describe('gacha rates', () => {
  it('rolls ★3 79%, ★4 18%, ★5 3% (without pity)', () => {
    const rng = createRng(42);
    const counts = { 3: 0, 4: 0, 5: 0 };
    const n = 200_000;
    for (let i = 0; i < n; i++) counts[rollStars(rng, 0)]++;
    expect(counts[3] / n).toBeCloseTo(0.79, 2);
    expect(counts[4] / n).toBeCloseTo(0.18, 2);
    expect(counts[5] / n).toBeCloseTo(0.03, 2);
  });

  it('rates add up to 1', () => {
    const { rates } = gachaConfig;
    expect(rates[3] + rates[4] + rates[5]).toBeCloseTo(1);
  });

  it('picks evenly within a tier', () => {
    const rng = createRng(9);
    let a = 0;
    const n = 20_000;
    for (let i = 0; i < n; i++) {
      const { pulls } = pull(rng, pool, 1, 0);
      if (pulls[0]!.id === 'a3') a++;
      if (pulls[0]!.id === 'b3') a--;
    }
    expect(Math.abs(a) / n).toBeLessThan(0.02);
  });
});

describe('pity', () => {
  it('the 60th pull without a ★5 is always a ★5', () => {
    const neverFive = fixedRng(0.99); // every roll would be ★3
    const { pulls, pity } = pull(neverFive, pool, 60, 0);
    expect(pulls.slice(0, 59).every((p) => p.stars === 3)).toBe(true);
    expect(pulls[59]!.stars).toBe(5);
    expect(pity).toBe(0);
  });

  it('carries over between sessions of pulling', () => {
    const neverFive = fixedRng(0.99);
    const first = pull(neverFive, pool, 50, 0);
    expect(first.pity).toBe(50);
    const second = pull(neverFive, pool, 10, first.pity);
    expect(second.pulls[9]!.stars).toBe(5);
  });

  it('resets after a natural ★5', () => {
    const rng = fixedRng(0.99, 0.99, 0.01, 0.5); // ★3, (tier pick), ★5, (tier pick)
    const { pity } = pull(rng, pool, 2, 30);
    expect(pity).toBe(0);
  });

  it('nobody goes more than 60 pulls without a ★5', () => {
    const rng = createRng(123);
    let pity = 0;
    let longest = 0;
    let streak = 0;
    for (let i = 0; i < 5000; i++) {
      const r = pull(rng, pool, 1, pity);
      pity = r.pity;
      streak = r.pulls[0]!.stars === 5 ? 0 : streak + 1;
      longest = Math.max(longest, streak);
    }
    expect(longest).toBeLessThan(60);
  });
});

describe('ten-pull', () => {
  it('always contains at least one ★4 or better', () => {
    const rng = createRng(7);
    for (let i = 0; i < 2000; i++) {
      const { pulls } = pull(rng, pool, 10, 0);
      expect(pulls).toHaveLength(10);
      expect(pulls.some((p) => p.stars >= 4)).toBe(true);
    }
  });

  it('upgrades only the last pull when nothing better came', () => {
    const allThrees = fixedRng(0.99);
    const { pulls } = pull(allThrees, pool, 10, 0);
    expect(pulls.slice(0, 9).every((p) => p.stars === 3)).toBe(true);
    expect(pulls[9]!.stars).toBeGreaterThanOrEqual(4);
  });
});

describe('duplicates and Breakthrough', () => {
  it('new generals join, duplicates break through', () => {
    const r = applyPulls({}, [
      { id: 'a5', stars: 5 },
      { id: 'a5', stars: 5 },
      { id: 'a3', stars: 3 },
    ]);
    expect(r.roster).toEqual({ a5: 1, a3: 0 });
    expect(r.outcomes.map((o) => o.type)).toEqual(['new', 'breakthrough', 'new']);
  });

  it('Breakthrough stops at 5; further duplicates refund seals', () => {
    const r = applyPulls({ a3: 4 }, [
      { id: 'a3', stars: 3 },
      { id: 'a3', stars: 3 },
      { id: 'a3', stars: 3 },
    ]);
    expect(r.roster.a3).toBe(gachaConfig.maxBreakthrough);
    expect(r.refund).toBe(2 * gachaConfig.excessRefund);
    expect(r.outcomes.map((o) => o.type)).toEqual(['breakthrough', 'refund', 'refund']);
  });
});

describe('game state: raising the Banner', async () => {
  const { newGame, raiseBanner, addSeals } = await import('../src/engine/state');
  const { newGameConfig } = await import('../src/data/gachaConfig');

  it('a new game starts with Xu Lan and some seals', () => {
    const s = newGame();
    expect(Object.keys(s.roster)).toEqual(newGameConfig.roster);
    expect(s.seals).toBe(newGameConfig.seals);
    expect(s.formation.front[1]).toBe('xu_lan');
  });

  it('costs 1 seal per pull and 10 for ten', () => {
    const s = { ...newGame(), seals: 11 };
    const one = raiseBanner(s, 1, createRng(1), pool)!;
    expect(one.state.seals).toBe(10);
    const ten = raiseBanner(one.state, 10, createRng(2), pool)!;
    expect(ten.state.seals).toBe(ten.outcomes.filter((o) => o.type === 'refund').length);
    expect(ten.pulls).toHaveLength(10);
  });

  it('refuses when there are not enough seals', () => {
    const s = { ...newGame(), seals: 9 };
    expect(raiseBanner(s, 10, createRng(1), pool)).toBeNull();
    expect(raiseBanner(addSeals(s, 1), 10, createRng(1), pool)).not.toBeNull();
  });

  it('pulled generals join the roster and pity is tracked', () => {
    const s = { ...newGame(), seals: 100 };
    const r = raiseBanner(s, 10, createRng(3), pool)!;
    for (const p of r.pulls) expect(r.state.roster[p.id]).toBeDefined();
    const fives = r.pulls.filter((p) => p.stars === 5).length;
    if (fives === 0) expect(r.state.pity).toBe(10);
  });
});
