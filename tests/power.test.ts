import { describe, expect, it } from 'vitest';
import { powerOf, teamPower } from '../src/engine/power';

describe('power', () => {
  const s = { hp: 1000, attack: 100, defense: 100, speed: 100, chargeRate: 1 };
  it('weights the stats into one number', () => {
    expect(powerOf(s)).toBe(100 + 200 + 150 + 100);
  });
  it('grows with stats and sums over a team', () => {
    expect(powerOf({ ...s, attack: 150 })).toBeGreaterThan(powerOf(s));
    expect(teamPower([s, s])).toBe(2 * powerOf(s));
  });
});
