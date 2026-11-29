import { describe, expect, it } from 'vitest';
import {
  absorbWithShield,
  applyStatus,
  effectiveAttack,
  effectiveDefense,
  hasStatus,
  tickStatuses,
} from '../src/engine/status';
import { unit } from './helpers';

describe('status effects', () => {
  it('expire after their number of turns', () => {
    const u = unit();
    applyStatus(u, { type: 'weakened', turns: 2 });
    expect(tickStatuses(u)).toEqual([]);
    expect(hasStatus(u, 'weakened')).toBe(true);
    expect(tickStatuses(u)).toEqual(['weakened']);
    expect(hasStatus(u, 'weakened')).toBe(false);
  });

  it('re-applying refreshes instead of stacking', () => {
    const u = unit();
    applyStatus(u, { type: 'burning', turns: 1 });
    applyStatus(u, { type: 'burning', turns: 2 });
    expect(u.statuses).toEqual([{ type: 'burning', turns: 2 }]);
  });

  it('Weakened lowers attack by 20%', () => {
    const u = unit();
    applyStatus(u, { type: 'weakened', turns: 2 });
    expect(effectiveAttack(u)).toBeCloseTo(80);
  });

  it('Armor Break lowers defense by 30%', () => {
    const u = unit();
    applyStatus(u, { type: 'armorBreak', turns: 2 });
    expect(effectiveDefense(u)).toBeCloseTo(70);
  });

  it('Shielded absorbs damage until used up', () => {
    const u = unit();
    applyStatus(u, { type: 'shielded', turns: 2, amount: 150 });
    expect(absorbWithShield(u, 100)).toBe(100);
    expect(absorbWithShield(u, 100)).toBe(50);
    expect(hasStatus(u, 'shielded')).toBe(false);
    expect(absorbWithShield(u, 100)).toBe(0);
  });
});
