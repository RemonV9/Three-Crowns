import { describe, expect, it } from 'vitest';
import { battleConfig } from '../src/data/battleConfig';
import { computeDamage } from '../src/engine/damage';
import { fixedRng } from './helpers';

// fixedRng values: first call decides crit (< 0.1 = crit), second the variance.
const NO_CRIT_MID = () => fixedRng(0.5, 0.5); // variance exactly 1.0
const CRIT_MID = () => fixedRng(0.05, 0.5);

describe('computeDamage', () => {
  it('follows the formula from the design', () => {
    // 200 × 1 × 100/(100+100) × 1 × 1 = 100
    const r = computeDamage({ attack: 200, defense: 100, skillMultiplier: 1, phaseMultiplier: 1 }, NO_CRIT_MID());
    expect(r).toEqual({ amount: 100, crit: false });
  });

  it('applies skill and phase multipliers', () => {
    // 200 × 2 × 0.5 × 1.5 = 300
    const r = computeDamage({ attack: 200, defense: 100, skillMultiplier: 2, phaseMultiplier: 1.5 }, NO_CRIT_MID());
    expect(r.amount).toBe(300);
  });

  it('higher defense means less damage', () => {
    const low = computeDamage({ attack: 200, defense: 0, skillMultiplier: 1, phaseMultiplier: 1 }, NO_CRIT_MID());
    const high = computeDamage({ attack: 200, defense: 300, skillMultiplier: 1, phaseMultiplier: 1 }, NO_CRIT_MID());
    expect(low.amount).toBe(200);
    expect(high.amount).toBe(50);
  });

  it('crits multiply by 1.5', () => {
    const r = computeDamage({ attack: 200, defense: 100, skillMultiplier: 1, phaseMultiplier: 1 }, CRIT_MID());
    expect(r).toEqual({ amount: 150, crit: true });
  });

  it('variance stays within 0.95–1.05', () => {
    const lo = computeDamage({ attack: 1000, defense: 0, skillMultiplier: 1, phaseMultiplier: 1 }, fixedRng(0.5, 0));
    const hi = computeDamage({ attack: 1000, defense: 0, skillMultiplier: 1, phaseMultiplier: 1 }, fixedRng(0.5, 0.9999));
    expect(lo.amount).toBe(950);
    expect(hi.amount).toBeLessThanOrEqual(1050);
    expect(hi.amount).toBeGreaterThan(1040);
  });

  it('always deals at least 1', () => {
    const r = computeDamage({ attack: 0, defense: 100, skillMultiplier: 1, phaseMultiplier: 1 }, NO_CRIT_MID());
    expect(r.amount).toBe(1);
  });

  it('crit rate is about 10% over many rolls', async () => {
    const { createRng } = await import('../src/engine/rng');
    const rng = createRng(2024);
    let crits = 0;
    const n = 20_000;
    for (let i = 0; i < n; i++)
      if (computeDamage({ attack: 100, defense: 0, skillMultiplier: 1, phaseMultiplier: 1 }, rng).crit) crits++;
    expect(crits / n).toBeCloseTo(battleConfig.critChance, 1);
  });
});
