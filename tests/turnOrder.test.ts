import { describe, expect, it } from 'vitest';
import { createRng } from '../src/engine/rng';
import { turnOrder } from '../src/engine/turnOrder';
import { unit } from './helpers';

const withSpeed = (speed: number, hp = 1000) =>
  unit({ stats: { hp: 1000, attack: 100, defense: 100, speed, chargeRate: 1 }, hp });

describe('turnOrder', () => {
  it('sorts by Speed, highest first', () => {
    const a = withSpeed(80);
    const b = withSpeed(120);
    const c = withSpeed(100);
    expect(turnOrder([a, b, c], createRng(1))).toEqual([b, c, a]);
  });

  it('skips defeated units', () => {
    const a = withSpeed(80);
    const dead = withSpeed(200, 0);
    expect(turnOrder([a, dead], createRng(1))).toEqual([a]);
  });

  it('breaks ties reproducibly with the seed, and both orders occur', () => {
    const a = withSpeed(100);
    const b = withSpeed(100);
    expect(turnOrder([a, b], createRng(5))).toEqual(turnOrder([a, b], createRng(5)));
    const firsts = new Set<string>();
    for (let seed = 0; seed < 50; seed++) firsts.add(turnOrder([a, b], createRng(seed))[0]!.uid);
    expect(firsts.size).toBe(2);
  });
});
