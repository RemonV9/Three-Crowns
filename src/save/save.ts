import { gachaConfig } from '../data/gachaConfig';
import { generalsById } from '../data/generals';
import { sanitizeFormation } from '../engine/formation';
import type { GameState } from '../engine/state';
import { newCity, type Building, type City } from '../engine/city';
import { buildings as buildingDefs, cityConfig, type BuildingId, type ResourceId } from '../data/buildings';
import { gifts as giftDefs, type GiftId } from '../data/bond';
import type { BondState } from '../engine/bond';
import { maxLevel, type Growth } from '../engine/growth';
import { growthConfig } from '../data/progression';
import { newCampaign, type CampaignState } from '../engine/campaign';
import { campaignConfig, chapter1 } from '../data/missions';

/**
 * Versioned save file. When the shape of GameState changes, bump
 * SAVE_VERSION and add a migration from the previous version, so older
 * saves keep working.
 */
export const SAVE_VERSION = 6;

export interface SaveFile {
  version: number;
  savedAt: number;
  state: GameState;
}

/** Migrations: migrations[n] turns a version-n save's state into version n+1. */
export type Migrations = Record<number, (state: Record<string, unknown>) => Record<string, unknown>>;
export const migrations: Migrations = {
  // v2 added Heartstead.
  1: (s) => ({ ...s, city: newCity() }),
  // v3 added Bond and gifts; the Marketplace became a blueprint building.
  2: (s) => ({ ...s, bond: {}, gifts: {} }),
  // v4 added levels, Forge weapons and Stratagem levels.
  3: (s) => ({ ...s, growth: {} }),
  // v5 added the campaign (Chapter 1) and stamina.
  4: (s) => ({ ...s, campaign: undefined }),
  // v6 added tutorial tips.
  5: (s) => ({ ...s, tips: [] }),
};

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

const num = (v: unknown, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

function sanitizeCity(raw: unknown): City {
  const fresh = newCity();
  if (!isObj(raw)) return fresh;
  const resources = { ...fresh.resources };
  if (isObj(raw.resources)) {
    for (const k of Object.keys(resources) as ResourceId[]) resources[k] = Math.max(0, num(raw.resources[k], resources[k]));
  }
  const list: Building[] = [];
  const taken = new Set<string>();
  if (Array.isArray(raw.buildings)) {
    for (const b of raw.buildings) {
      if (!isObj(b) || typeof b.type !== 'string' || !(b.type in buildingDefs)) continue;
      const type = b.type as BuildingId;
      const x = clampInt(b.x, 0, cityConfig.gridCols - 1, -1);
      const y = clampInt(b.y, 0, cityConfig.gridRows - 1, -1);
      if (x < 0 || y < 0 || taken.has(`${x},${y}`)) continue;
      taken.add(`${x},${y}`);
      const level = clampInt(b.level, 0, buildingDefs[type].maxLevel, 0);
      const work =
        isObj(b.work) && typeof b.work.endsAt === 'number'
          ? { toLevel: clampInt(b.work.toLevel, 1, buildingDefs[type].maxLevel, level + 1), endsAt: b.work.endsAt }
          : undefined;
      list.push({
        uid: typeof b.uid === 'string' ? b.uid : `b${list.length + 1}`,
        type,
        x,
        y,
        level: level === 0 && !work ? 1 : level,
        since: num(b.since),
        stored: Math.max(0, num(b.stored)),
        ...(work && !buildingDefs[type].blueprint ? { work } : {}),
        ...(buildingDefs[type].blueprint ? { exp: Math.min(0.999, Math.max(0, num(b.exp))) } : {}),
      });
    }
  }
  const maxUid = list.reduce((m, b) => Math.max(m, Number(b.uid.slice(1)) || 0), 0);
  return { buildings: list, resources, nextUid: Math.max(num(raw.nextUid, 1), maxUid + 1) };
}

const intList = (v: unknown) => (Array.isArray(v) ? v.filter((n): n is number => Number.isInteger(n)) : []);

function sanitizeBond(raw: unknown): Record<string, BondState> {
  const out: Record<string, BondState> = {};
  if (!isObj(raw)) return out;
  for (const [id, b] of Object.entries(raw)) {
    if (!generalsById[id] || !isObj(b)) continue;
    out[id] = {
      xp: Math.max(0, num(b.xp)),
      lastTalk: num(b.lastTalk),
      scenesSeen: intList(b.scenesSeen),
      blueprintsClaimed: intList(b.blueprintsClaimed),
    };
  }
  return out;
}

function sanitizeGifts(raw: unknown): Partial<Record<GiftId, number>> {
  const out: Partial<Record<GiftId, number>> = {};
  if (!isObj(raw)) return out;
  for (const [k, v] of Object.entries(raw)) if (k in giftDefs) out[k as GiftId] = clampInt(v, 0, 1e6, 0);
  return out;
}

function sanitizeGrowth(raw: unknown, roster: Record<string, number>): Record<string, Growth> {
  const out: Record<string, Growth> = {};
  if (!isObj(raw)) return out;
  for (const [id, g] of Object.entries(raw)) {
    if (!(id in roster) || !isObj(g)) continue;
    out[id] = {
      level: clampInt(g.level, 1, maxLevel(roster[id]!), 1),
      xp: clampInt(g.xp, 0, 1e9, 0),
      weapon: clampInt(g.weapon, 0, growthConfig.maxWeaponTier, 0),
      skill: clampInt(g.skill, 1, growthConfig.maxSkillLevel, 1),
    };
  }
  return out;
}

function sanitizeCampaign(raw: unknown): CampaignState {
  const fresh = newCampaign(Date.now());
  if (!isObj(raw)) return fresh;
  const ids = new Set(chapter1.missions.map((m) => m.id));
  const cleared: Record<string, number> = {};
  if (isObj(raw.cleared)) for (const [id, v] of Object.entries(raw.cleared)) if (ids.has(id)) cleared[id] = clampInt(v, 1, 3, 1);
  return {
    cleared,
    stamina: clampInt(raw.stamina, 0, campaignConfig.staminaMax, fresh.stamina),
    staminaAt: num(raw.staminaAt, fresh.staminaAt),
    chapterRewarded: Array.isArray(raw.chapterRewarded) ? raw.chapterRewarded.filter((x): x is string => typeof x === 'string') : [],
  };
}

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
    city: sanitizeCity(raw.city),
    bond: sanitizeBond(raw.bond),
    gifts: sanitizeGifts(raw.gifts),
    growth: sanitizeGrowth(raw.growth, roster),
    campaign: sanitizeCampaign(raw.campaign),
    tips: Array.isArray(raw.tips) ? raw.tips.filter((x): x is string => typeof x === 'string') : [],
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
