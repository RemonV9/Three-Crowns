import { describe, expect, it } from 'vitest';
import { createRng } from '../src/engine/rng';

describe('createRng', () => {
  it('produces the same sequence for the same seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    const seqA = Array.from({ length: 20 }, () => a.next());
    const seqB = Array.from({ length: 20 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  it('produces different sequences for different seeds', () => {
    const a = createRng(1);
    const b = createRng(2);
    expect(a.next()).not.toEqual(b.next());
  });

  it('stays within bounds', () => {
    const rng = createRng(7);
    for (let i = 0; i < 10_000; i++) {
      const f = rng.next();
      expect(f).toBeGreaterThanOrEqual(0);
      expect(f).toBeLessThan(1);
      const r = rng.range(0.95, 1.05);
      expect(r).toBeGreaterThanOrEqual(0.95);
      expect(r).toBeLessThan(1.05);
      const n = rng.int(1, 6);
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(6);
    }
  });

  it('is roughly uniform', () => {
    const rng = createRng(123);
    const buckets = new Array(10).fill(0);
    const n = 100_000;
    for (let i = 0; i < n; i++) buckets[Math.floor(rng.next() * 10)]++;
    for (const count of buckets) expect(count / n).toBeCloseTo(0.1, 1);
  });

  it('chance() respects the probability', () => {
    const rng = createRng(99);
    let hits = 0;
    const n = 100_000;
    for (let i = 0; i < n; i++) if (rng.chance(0.1)) hits++;
    expect(hits / n).toBeGreaterThan(0.09);
    expect(hits / n).toBeLessThan(0.11);
  });

  it('can resume from a saved state', () => {
    const a = createRng(5);
    a.next();
    a.next();
    const resumed = createRng(a.state());
    expect(resumed.next()).toEqual(a.next());
  });
});
