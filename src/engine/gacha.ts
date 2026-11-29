import { gachaConfig, type GachaConfig } from '../data/gachaConfig';
import type { Rng } from './rng';

export type Stars = 3 | 4 | 5;

export interface PoolEntry {
  id: string;
  stars: Stars;
}

export interface Pull {
  id: string;
  stars: Stars;
}

export interface PullResult {
  pulls: Pull[];
  /** Pulls since the last ★5, after these pulls. */
  pity: number;
}

/** Rolls a star tier. The pull that would be the `pity`th without a ★5 is always a ★5. */
export function rollStars(rng: Rng, pity: number, config: GachaConfig = gachaConfig): Stars {
  if (pity + 1 >= config.pity) return 5;
  const r = rng.next();
  if (r < config.rates[5]) return 5;
  if (r < config.rates[5] + config.rates[4]) return 4;
  return 3;
}

function pickFromTier(rng: Rng, pool: readonly PoolEntry[], stars: Stars): Pull {
  const tier = pool.filter((p) => p.stars === stars);
  if (tier.length === 0) throw new Error(`Banner pool has no ★${stars} generals`);
  const entry = tier[Math.floor(rng.next() * tier.length)]!;
  return { id: entry.id, stars };
}

/** One or more pulls in a row. A ten-pull guarantees at least one ★4 or better. */
export function pull(
  rng: Rng,
  pool: readonly PoolEntry[],
  count: number,
  pity: number,
  config: GachaConfig = gachaConfig,
): PullResult {
  const pulls: Pull[] = [];
  let counter = pity;
  for (let i = 0; i < count; i++) {
    let stars = rollStars(rng, counter, config);
    const isLast = i === count - 1;
    if (count >= 10 && isLast && stars < config.tenPullMinStars && pulls.every((p) => p.stars < config.tenPullMinStars)) {
      // Upgrade the last pull to the guaranteed tier, keeping the ★4 : ★5 odds.
      const r5 = config.rates[5] / (config.rates[4] + config.rates[5]);
      stars = rng.chance(r5) ? 5 : 4;
    }
    counter = stars === 5 ? 0 : counter + 1;
    pulls.push(pickFromTier(rng, pool, stars));
  }
  return { pulls, pity: counter };
}

export type PullOutcome =
  | { type: 'new'; id: string; stars: Stars }
  | { type: 'breakthrough'; id: string; stars: Stars; level: number }
  /** Duplicate beyond max Breakthrough: a blueprint for her building. */
  | { type: 'blueprint'; id: string; stars: Stars };

/**
 * Applies pulls to a roster (general id → Breakthrough level). New generals
 * join; duplicates raise Breakthrough up to the max; beyond that they become
 * blueprints (applied to the city by the game state).
 */
export function applyPulls(
  roster: Readonly<Record<string, number>>,
  pulls: readonly Pull[],
  config: GachaConfig = gachaConfig,
): { roster: Record<string, number>; outcomes: PullOutcome[] } {
  const next = { ...roster };
  const outcomes: PullOutcome[] = [];
  for (const p of pulls) {
    const level = next[p.id];
    if (level === undefined) {
      next[p.id] = 0;
      outcomes.push({ type: 'new', id: p.id, stars: p.stars });
    } else if (level < config.maxBreakthrough) {
      next[p.id] = level + 1;
      outcomes.push({ type: 'breakthrough', id: p.id, stars: p.stars, level: level + 1 });
    } else {
      outcomes.push({ type: 'blueprint', id: p.id, stars: p.stars });
    }
  }
  return { roster: next, outcomes };
}
