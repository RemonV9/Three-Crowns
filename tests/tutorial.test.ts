import { describe, expect, it } from 'vitest';
import { nextTip, type TipContext } from '../src/data/tutorial';

const base: TipContext = {
  screen: 'heartstead',
  cleared: () => false,
  rosterSize: 1,
  teamSize: 1,
  hasWatchtower: false,
  seals: 0,
  anyBond: false,
};

describe('tips', () => {
  it('a new game starts with the welcome tip', () => {
    expect(nextTip([], base)?.id).toBe('welcome');
  });
  it('seen tips are skipped and tips follow progress', () => {
    const after1 = { ...base, cleared: (id: string) => id === 'c1m1' };
    expect(nextTip(['welcome'], after1)?.id).toBe('watchtower');
    expect(nextTip(['welcome', 'watchtower'], { ...after1, hasWatchtower: true })).toBeNull();
  });
  it('tips only show on their own screen', () => {
    expect(nextTip([], { ...base, screen: 'banner' })).toBeNull();
    expect(nextTip([], { ...base, screen: 'battle' })?.id).toBe('battleBasics');
  });
});
