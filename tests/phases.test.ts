import { describe, expect, it } from 'vitest';
import { FEEDS, OVERCOMES, PHASES, feeds, isFed, overcomes, phaseMultiplier } from '../src/engine/phases';
import { unit } from './helpers';

describe('Five Phases: overcomes', () => {
  it('follows Wood → Earth → Water → Fire → Metal → Wood', () => {
    expect(overcomes('wood', 'earth')).toBe(true);
    expect(overcomes('earth', 'water')).toBe(true);
    expect(overcomes('water', 'fire')).toBe(true);
    expect(overcomes('fire', 'metal')).toBe(true);
    expect(overcomes('metal', 'wood')).toBe(true);
    expect(overcomes('earth', 'wood')).toBe(false);
  });

  it('forms a single cycle through all five Phases', () => {
    let p = PHASES[0]!;
    const seen = new Set([p]);
    for (let i = 0; i < 4; i++) seen.add((p = OVERCOMES[p]));
    expect(seen.size).toBe(5);
    expect(OVERCOMES[p]).toBe(PHASES[0]);
  });

  it('gives ×1.5 with advantage, ×0.75 with disadvantage, ×1 otherwise', () => {
    expect(phaseMultiplier('water', 'fire')).toBe(1.5);
    expect(phaseMultiplier('fire', 'water')).toBe(0.75);
    expect(phaseMultiplier('wood', 'fire')).toBe(1);
    expect(phaseMultiplier('metal', 'metal')).toBe(1);
  });
});

describe('Five Phases: feeds', () => {
  it('follows Wood → Fire → Earth → Metal → Water → Wood', () => {
    expect(FEEDS).toEqual({ wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' });
    expect(feeds('wood', 'fire')).toBe(true);
    expect(feeds('fire', 'wood')).toBe(false);
  });

  it('a directly adjacent ally in the same row that feeds you gives the bonus', () => {
    const fire = unit({ phase: 'fire', row: 'front', slot: 1 });
    const wood = unit({ phase: 'wood', row: 'front', slot: 0 });
    expect(isFed(fire, [fire, wood])).toBe(true);
    expect(isFed(wood, [fire, wood])).toBe(false); // fire does not feed wood
  });

  it('does not apply across rows or with a gap', () => {
    const fire = unit({ phase: 'fire', row: 'front', slot: 0 });
    const woodFar = unit({ phase: 'wood', row: 'front', slot: 2 });
    const woodBack = unit({ phase: 'wood', row: 'back', slot: 0 });
    expect(isFed(fire, [fire, woodFar, woodBack])).toBe(false);
  });

  it('is applied at battle start and raises attack by 10%', async () => {
    const { Battle } = await import('../src/engine/battle');
    const { effectiveAttack } = await import('../src/engine/status');
    const { spec } = await import('./helpers');
    const b = new Battle(
      [spec({ phase: 'wood', slot: 0 }), spec({ phase: 'fire', slot: 1 }), spec({ phase: 'metal', slot: 2 })],
      [spec()],
      { seed: 1 },
    );
    const [wood, fire, metal] = b.side('player');
    expect(wood!.fed).toBe(false);
    expect(fire!.fed).toBe(true);
    expect(metal!.fed).toBe(false);
    expect(effectiveAttack(fire!)).toBeCloseTo(110);
  });
});
