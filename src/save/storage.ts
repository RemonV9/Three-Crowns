import type { GameState } from '../engine/state';
import { deserialize, serialize, type LoadResult } from './save';

/** Where saves live. localStorage in the browser; Capacitor can provide its own later. */
export interface SaveStorage {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export const SAVE_KEY = 'three-crowns.save';
export const BACKUP_KEY = 'three-crowns.save.backup';

export function localStorageAdapter(): SaveStorage {
  return {
    get: (k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    set: (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch {
        // full or unavailable: the game keeps running, the save is skipped
      }
    },
    remove: (k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore
      }
    },
  };
}

export function memoryStorage(initial: Record<string, string> = {}): SaveStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    get: (k) => data[k] ?? null,
    set: (k, v) => {
      data[k] = v;
    },
    remove: (k) => {
      delete data[k];
    },
  };
}

/**
 * Loads the save. A corrupt or too-new save is copied to a backup key so it
 * is never lost when the game starts fresh.
 */
export function loadGame(storage: SaveStorage): LoadResult {
  const raw = storage.get(SAVE_KEY);
  const result = deserialize(raw);
  if (!result.ok && result.reason !== 'empty' && raw) storage.set(BACKUP_KEY, raw);
  return result;
}

export function saveGame(storage: SaveStorage, state: GameState, now = Date.now()): void {
  storage.set(SAVE_KEY, serialize(state, now));
}

export function deleteSave(storage: SaveStorage): void {
  storage.remove(SAVE_KEY);
}
