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
    table[1] = (s) => s;
    table[2] = (s) => s;
    table[3] = (s) => s;
    table[4] = (s) => s;
    table[5] = (s) => s;
    const result = deserialize(old, table);
    expect(result.ok && result.state.seals).toBe(42);
    expect(result.ok && result.migratedFrom).toBe(0);
  });

  it('migrates a real version-1 save (before Heartstead)', () => {
    const v1 = JSON.stringify({ version: 1, savedAt: 1, state: { seals: 5, pity: 3, roster: { xu_lan: 0 }, formation: {} } });
    const result = deserialize(v1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.migratedFrom).toBe(1);
      expect(result.state.seals).toBe(5);
      expect(result.state.city.buildings).toEqual([]);
    }
  });

  it('repairs a damaged city', () => {
    const s = sanitizeState({
      roster: {},
      city: {
        resources: { rice: -3, timber: 'x', iron: 10 },
        buildings: [
          { uid: 'b1', type: 'forge', x: 1, y: 1, level: 99, since: 5, stored: 2 },
          { uid: 'b2', type: 'castle', x: 2, y: 1, level: 1 },
          { uid: 'b3', type: 'lumberMill', x: 1, y: 1, level: 1 },
        ],
      },
    });
    expect(s.city.resources.rice).toBe(0);
    expect(s.city.resources.iron).toBe(10);
    expect(s.city.buildings.map((b) => [b.type, b.level])).toEqual([['forge', 10]]);
    expect(s.city.nextUid).toBe(2);
  });

  it('migrates a version-2 save (before Bond)', () => {
    const v2 = JSON.stringify({ version: 2, savedAt: 1, state: { seals: 3, roster: { xu_lan: 0 }, city: { buildings: [] } } });
    const r = deserialize(v2);
    expect(r.ok && r.state.bond).toEqual({});
    expect(r.ok && r.state.gifts).toEqual({});
  });

  it('repairs bond and gifts', () => {
    const s = sanitizeState({
      roster: { xu_lan: 0 },
      bond: { xu_lan: { xp: -5, lastTalk: 'x', scenesSeen: [3, 'a'], blueprintsClaimed: [2] }, nobody: { xp: 9 } },
      gifts: { plumWine: 2.7, gold: 5 },
    });
    expect(s.bond).toEqual({ xu_lan: { xp: 0, lastTalk: 0, scenesSeen: [3], blueprintsClaimed: [2] } });
    expect(s.gifts).toEqual({ plumWine: 2 });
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
