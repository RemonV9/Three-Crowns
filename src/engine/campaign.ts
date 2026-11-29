import { giftOrder, type GiftId } from '../data/bond';
import type { ResourceId } from '../data/buildings';
import { enemies, guests, scaledSpec } from '../data/enemies';
import { campaignConfig as C, chapter1, type MissionDef, type Reward } from '../data/missions';
import { battleUnlocked } from './city';
import type { Rng } from './rng';
import type { GameState } from './state';
import type { UnitSpec } from './types';

export interface CampaignState {
  /** Best stars (1–3) per cleared mission. */
  cleared: Record<string, number>;
  stamina: number;
  /** Time the stamina value was last brought up to date. */
  staminaAt: number;
  chapterRewarded: string[];
}

export function newCampaign(now: number): CampaignState {
  return { cleared: {}, stamina: C.staminaMax, staminaAt: now, chapterRewarded: [] };
}

/** Stamina right now, including regeneration since the last update. */
export function staminaNow(c: CampaignState, now: number): number {
  if (c.stamina >= C.staminaMax) return c.stamina;
  const gained = Math.floor(Math.max(0, now - c.staminaAt) / C.staminaRegenMs);
  return Math.min(C.staminaMax, c.stamina + gained);
}

/** Milliseconds until the next stamina point (0 when full). */
export function nextStaminaIn(c: CampaignState, now: number): number {
  if (staminaNow(c, now) >= C.staminaMax) return 0;
  return C.staminaRegenMs - (Math.max(0, now - c.staminaAt) % C.staminaRegenMs);
}

function normalize(c: CampaignState, now: number): CampaignState {
  const value = staminaNow(c, now);
  if (value >= C.staminaMax) return { ...c, stamina: value, staminaAt: now };
  // Keep the partial progress toward the next point.
  const steps = Math.floor(Math.max(0, now - c.staminaAt) / C.staminaRegenMs);
  return { ...c, stamina: value, staminaAt: c.staminaAt + steps * C.staminaRegenMs };
}

export type MissionLock = 'previous' | 'watchtower' | 'stamina' | 'team';

/** Why a mission cannot start right now, or null. */
export function missionLock(state: GameState, m: MissionDef, now: number, teamSize: number): MissionLock | null {
  const i = chapter1.missions.findIndex((x) => x.id === m.id);
  const prev = chapter1.missions[i - 1];
  if (prev && !state.campaign.cleared[prev.id]) return 'previous';
  if (m.needsWatchtower && !battleUnlocked(state.city)) return 'watchtower';
  if (teamSize + (m.guests?.length ?? 0) === 0) return 'team';
  if (staminaNow(state.campaign, now) < m.stamina) return 'stamina';
  return null;
}

/** Pays the stamina for a mission (done when the player sets out). */
export function spendStamina(state: GameState, m: MissionDef, now: number): GameState | null {
  const c = normalize(state.campaign, now);
  if (c.stamina < m.stamina) return null;
  const wasFull = c.stamina >= C.staminaMax;
  return { ...state, campaign: { ...c, stamina: c.stamina - m.stamina, staminaAt: wasFull ? now : c.staminaAt } };
}

/** Enemy units for each wave, with less HP when a mission has several waves. */
export function waveSpecs(m: MissionDef): UnitSpec[][] {
  const hp = C.waveHp[m.waves.length] ?? 0.5;
  return m.waves.map((wave) => wave.map((e) => scaledSpec(enemies[e.id]!, e.level, e.row, e.slot, hp)));
}

/** Helpers placed in empty formation slots (front row first). */
export function guestSpecs(m: MissionDef, team: readonly UnitSpec[]): UnitSpec[] {
  const taken = new Set(team.map((u) => `${u.row}${u.slot}`));
  const free = [
    ...[0, 1, 2].map((slot) => ({ row: 'front' as const, slot })),
    ...[0, 1].map((slot) => ({ row: 'back' as const, slot })),
  ].filter((p) => !taken.has(`${p.row}${p.slot}`));
  const out: UnitSpec[] = [];
  for (const id of m.guests ?? []) {
    const def = guests[id];
    const g = def?.weapon === 'crossbow' ? free.find((p) => p.row === 'back') ?? free[0] : free[0];
    if (!def || !g) continue;
    free.splice(free.indexOf(g), 1);
    out.push({ ...scaledSpec(def, 1, g.row, g.slot), id: `guest_${id}_${out.length}` });
  }
  return out;
}

/** ★ win, ★★ nobody fell, ★★★ also within the round limit. */
export function starsFor(won: boolean, anyFell: boolean, rounds: number, waves: number): number {
  if (!won) return 0;
  if (anyFell) return 1;
  return rounds <= C.starRoundsBase + C.starRoundsPerWave * waves ? 3 : 2;
}

export interface RewardSummary {
  seals: number;
  resources: Partial<Record<ResourceId, number>>;
  gifts: GiftId[];
  firstClear: boolean;
  chapterComplete: boolean;
}

function applyReward(state: GameState, r: Reward, scale: number): { state: GameState; seals: number; resources: Partial<Record<ResourceId, number>> } {
  const resources = { ...state.city.resources };
  const gained: Partial<Record<ResourceId, number>> = {};
  for (const [k, v] of Object.entries(r.resources ?? {}) as [ResourceId, number][]) {
    const amount = Math.round(v * scale);
    if (amount <= 0) continue;
    resources[k] += amount;
    gained[k] = amount;
  }
  const seals = scale === 1 ? (r.seals ?? 0) : 0;
  return { state: { ...state, seals: state.seals + seals, city: { ...state.city, resources } }, seals, resources: gained };
}

function addGifts(state: GameState, gifts: GiftId[]): GameState {
  const inv = { ...state.gifts };
  for (const g of gifts) inv[g] = (inv[g] ?? 0) + 1;
  return { ...state, gifts: inv };
}

/** Records a won mission and hands out its rewards (full the first time, a share on repeats). */
export function completeMission(state: GameState, m: MissionDef, stars: number, rng: Rng): { state: GameState; summary: RewardSummary } {
  const firstClear = !state.campaign.cleared[m.id];
  const applied = applyReward(state, m.firstClear, firstClear ? 1 : C.repeatShare);
  let s = applied.state;
  let gifts: GiftId[] = [];
  if (firstClear) gifts = m.firstClear.gifts ?? [];
  else if (rng.chance(C.repeatGiftChance)) gifts = [giftOrder[Math.floor(rng.next() * giftOrder.length)]!];
  s = addGifts(s, gifts);
  const best = Math.max(stars, s.campaign.cleared[m.id] ?? 0);
  s = { ...s, campaign: { ...s.campaign, cleared: { ...s.campaign.cleared, [m.id]: best } } };

  let seals = applied.seals;
  let chapterComplete = false;
  const allCleared = chapter1.missions.every((x) => s.campaign.cleared[x.id]);
  if (allCleared && !s.campaign.chapterRewarded.includes(chapter1.id)) {
    chapterComplete = true;
    const extra = applyReward(s, chapter1.reward, 1);
    s = { ...extra.state, campaign: { ...extra.state.campaign, chapterRewarded: [...s.campaign.chapterRewarded, chapter1.id] } };
    seals += extra.seals;
  }
  return { state: s, summary: { seals, resources: applied.resources, gifts, firstClear, chapterComplete } };
}

/** The first mission not yet cleared (where the leader stands on the map). */
export function currentMission(state: GameState): MissionDef {
  return chapter1.missions.find((m) => !state.campaign.cleared[m.id]) ?? chapter1.missions[chapter1.missions.length - 1]!;
}
