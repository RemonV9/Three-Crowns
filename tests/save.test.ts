import { describe, expect, it } from 'vitest';
import { newGame, raiseBanner } from '../src/engine/state';
import { createRng } from '../src/engine/rng';
import { bannerPool } from '../src/data/generals';
import { deserialize, sanitizeState, SAVE_VERSION, serialize, type Migrations } from '../src/save/save';
import { BACKUP_KEY, deleteSave, loadGame, memoryStorage, SAVE_KEY, saveGame } from '../src/save/storage';

describe('save files', () => {
  it('round-trips a game state', () => {
    const played = raiseBanner({ ...newGame(), seals: 30 }, 10, createRng(5), bannerPool)!.state;
    const result = deserialize(serialize(played, 1234));
    expect(result).toEqual({ ok: true, state: played, savedAt: 1234 });
  });

  it('stores the version number', () => {
    expect(JSON.parse(serialize(newGame(), 0)).version).toBe(SAVE_VERSION);
  });

  it('reports empty, corrupt and too-new saves', () => {
    expect(deserialize(null)).toEqual({ ok: false, reason: 'empty' });
    expect(deserialize('{not json')).toEqual({ ok: false, reason: 'corrupt' });
    expect(deserialize('{"version":1}')).toEqual({ ok: false, reason: 'corrupt' });
    expect(deserialize(JSON.stringify({ version: SAVE_VERSION + 1, state: {} }))).toEqual({ ok: false, reason: 'tooNew' });
  });

  it('runs migrations from older versions', () => {
    // Pretend version 0 stored seals as "bannerSeals".
    const table: Migrations = { 0: (s) => ({ ...s, seals: s.bannerSeals }) };
    const old = JSON.stringify({ version: 0, savedAt: 5, state: { bannerSeals: 42, roster: { xu_lan: 0 } } });
    const result = deserialize(old, table);
    expect(result.ok && result.state.seals).toBe(42);
    expect(result.ok && result.migratedFrom).toBe(0);
  });

  it('rejects an old save with no migration path', () => {
    const old = JSON.stringify({ version: 0, state: {} });
    expect(deserialize(old, {})).toEqual({ ok: false, reason: 'corrupt' });
  });

  it('repairs out-of-range values and unknown generals', () => {
    const s = sanitizeState({
      seals: -5,
      pity: 999,
      roster: { xu_lan: 9, nobody: 1, tie_wuya: 'x' },
      formation: { front: ['xu_lan', 'shen_tiehua', null], back: [null, null] },
    });
    expect(s.seals).toBe(0);
    expect(s.pity).toBe(59);
    expect(s.roster).toEqual({ xu_lan: 5, tie_wuya: 0 });
    expect(s.formation.front).toEqual(['xu_lan', null, null]); // not owned → removed
  });
});

describe('save storage', () => {
  it('saves, loads and deletes', () => {
    const store = memoryStorage();
    expect(loadGame(store)).toEqual({ ok: false, reason: 'empty' });
    const game = { ...newGame(), seals: 7 };
    saveGame(store, game, 99);
    expect(loadGame(store)).toEqual({ ok: true, state: game, savedAt: 99 });
    deleteSave(store);
    expect(store.get(SAVE_KEY)).toBeNull();
  });

  it('backs up a broken save instead of losing it', () => {
    const store = memoryStorage({ [SAVE_KEY]: '{broken' });
    expect(loadGame(store).ok).toBe(false);
    expect(store.get(BACKUP_KEY)).toBe('{broken');
  });
});
