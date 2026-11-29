import { gachaConfig } from '../data/gachaConfig';
import { generalsById } from '../data/generals';
import { sanitizeFormation } from '../engine/formation';
import type { GameState } from '../engine/state';

/**
 * Versioned save file. When the shape of GameState changes, bump
 * SAVE_VERSION and add a migration from the previous version, so older
 * saves keep working.
 */
export const SAVE_VERSION = 1;

export interface SaveFile {
  version: number;
  savedAt: number;
  state: GameState;
}

/** Migrations: migrations[n] turns a version-n save's state into version n+1. */
export type Migrations = Record<number, (state: Record<string, unknown>) => Record<string, unknown>>;
export const migrations: Migrations = {};

export type LoadResult =
  | { ok: true; state: GameState; savedAt: number; migratedFrom?: number }
  | { ok: false; reason: 'empty' | 'corrupt' | 'tooNew' };

export function serialize(state: GameState, now: number): string {
  const file: SaveFile = { version: SAVE_VERSION, savedAt: now, state };
  return JSON.stringify(file);
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const clampInt = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.floor(v))) : fallback;

/** Repairs anything out of range instead of rejecting the whole save. */
export function sanitizeState(raw: Record<string, unknown>): GameState {
  const roster: Record<string, number> = {};
  if (isObj(raw.roster)) {
    for (const [id, level] of Object.entries(raw.roster)) {
      if (generalsById[id]) roster[id] = clampInt(level, 0, gachaConfig.maxBreakthrough, 0);
    }
  }
  return {
    seals: clampInt(raw.seals, 0, 1e9, 0),
    pity: clampInt(raw.pity, 0, gachaConfig.pity - 1, 0),
    roster,
    formation: sanitizeFormation(raw.formation, new Set(Object.keys(roster))),
  };
}

export function deserialize(text: string | null, migrationTable: Migrations = migrations): LoadResult {
  if (!text) return { ok: false, reason: 'empty' };
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'corrupt' };
  }
  if (!isObj(file) || typeof file.version !== 'number' || !isObj(file.state)) return { ok: false, reason: 'corrupt' };
  if (file.version > SAVE_VERSION) return { ok: false, reason: 'tooNew' };

  let state = file.state;
  const from = file.version;
  for (let v = from; v < SAVE_VERSION; v++) {
    const migrate = migrationTable[v];
    if (!migrate) return { ok: false, reason: 'corrupt' };
    state = migrate(state);
  }
  return {
    ok: true,
    state: sanitizeState(state),
    savedAt: typeof file.savedAt === 'number' ? file.savedAt : 0,
    ...(from < SAVE_VERSION ? { migratedFrom: from } : {}),
  };
}
