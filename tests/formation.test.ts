import { describe, expect, it } from 'vitest';
import {
  autoPlace,
  emptyFormation,
  feedLinks,
  findSlot,
  members,
  place,
  remove,
  sanitizeFormation,
  swap,
  type Formation,
} from '../src/engine/formation';
import type { Phase } from '../src/engine/types';

const PHASE: Record<string, Phase> = { wood: 'wood', fire: 'fire', earth: 'earth', metal: 'metal', water: 'water', fire2: 'fire' };
const phaseOf = (id: string) => PHASE[id]!;

describe('formation editing', () => {
  it('places, finds and removes generals', () => {
    let f = place(emptyFormation(), 'wood', { row: 'front', slot: 1 });
    expect(findSlot(f, 'wood')).toEqual({ row: 'front', slot: 1 });
    expect(members(f)).toEqual(['wood']);
    f = remove(f, 'wood');
    expect(members(f)).toEqual([]);
  });

  it('placing a general who is already in the team swaps the two slots', () => {
    let f = place(emptyFormation(), 'wood', { row: 'front', slot: 0 });
    f = place(f, 'fire', { row: 'back', slot: 1 });
    f = place(f, 'wood', { row: 'back', slot: 1 });
    expect(f).toEqual({ front: ['fire', null, null], back: [null, 'wood'] });
  });

  it('placing a new general on an occupied slot replaces the occupant', () => {
    let f = place(emptyFormation(), 'wood', { row: 'front', slot: 0 });
    f = place(f, 'fire', { row: 'front', slot: 0 });
    expect(members(f)).toEqual(['fire']);
  });

  it('swaps two slots, including with an empty one', () => {
    const f: Formation = { front: ['wood', null, 'fire'], back: [null, null] };
    expect(swap(f, { row: 'front', slot: 0 }, { row: 'back', slot: 1 })).toEqual({
      front: [null, null, 'fire'],
      back: [null, 'wood'],
    });
  });

  it('auto-placement prefers the row that suits the weapon', () => {
    let f = autoPlace(emptyFormation(), 'a', 'crossbow');
    expect(findSlot(f, 'a')).toEqual({ row: 'back', slot: 0 });
    f = autoPlace(f, 'b', 'shield');
    expect(findSlot(f, 'b')).toEqual({ row: 'front', slot: 0 });
    f = autoPlace(f, 'c', 'strategist');
    f = autoPlace(f, 'd', 'strategist'); // back row full → front
    expect(findSlot(f, 'd')).toEqual({ row: 'front', slot: 1 });
  });

  it('auto-placement does nothing when the team is full', () => {
    const full: Formation = { front: ['a', 'b', 'c'], back: ['d', 'e'] };
    expect(autoPlace(full, 'z', 'halberd')).toBe(full);
  });
});

describe('feed links', () => {
  it('links adjacent generals in the same row where one feeds the other', () => {
    // wood feeds fire, fire feeds earth
    const f: Formation = { front: ['wood', 'fire', 'earth'], back: [null, null] };
    expect(feedLinks(f, phaseOf)).toEqual([
      { row: 'front', from: 0, to: 1, phase: 'wood' },
      { row: 'front', from: 1, to: 2, phase: 'fire' },
    ]);
  });

  it('works in either direction', () => {
    const f: Formation = { front: ['fire', 'wood', null], back: [null, null] };
    expect(feedLinks(f, phaseOf)).toEqual([{ row: 'front', from: 1, to: 0, phase: 'wood' }]);
  });

  it('ignores gaps, other rows and non-feeding pairs', () => {
    const f: Formation = { front: ['wood', null, 'fire'], back: ['fire2', 'metal'] };
    expect(feedLinks(f, phaseOf)).toEqual([]);
  });
});

describe('sanitizeFormation', () => {
  const valid = new Set(['a', 'b', 'c']);
  it('keeps valid data', () => {
    expect(sanitizeFormation({ front: ['a', null, 'b'], back: ['c', null] }, valid)).toEqual({
      front: ['a', null, 'b'],
      back: ['c', null],
    });
  });
  it('drops unknown ids, duplicates and junk', () => {
    expect(sanitizeFormation({ front: ['a', 'x', 'a', 'b'], back: 7 }, valid)).toEqual({
      front: ['a', null, null],
      back: [null, null],
    });
    expect(sanitizeFormation(null, valid)).toEqual(emptyFormation());
  });
});
