import { describe, expect, it } from 'vitest';
import { campaignConfig as C, chapter1, getMission } from '../src/data/missions';
import { oaths } from '../src/data/oaths';
import { Battle } from '../src/engine/battle';
import {
  completeMission,
  currentMission,
  guestSpecs,
  missionLock,
  nextStaminaIn,
  spendStamina,
  staminaNow,
  starsFor,
  waveSpecs,
} from '../src/engine/campaign';
import { teamSpecs } from '../src/engine/progression';
import { createRng } from '../src/engine/rng';
import { newGame, type GameState } from '../src/engine/state';
import { spec } from './helpers';

const T0 = 1_700_000_000_000;
const MIN = 60_000;

function game(extra: Partial<GameState> = {}): GameState {
  const g = newGame();
  return { ...g, campaign: { ...g.campaign, staminaAt: T0 }, ...extra };
}

describe('stamina', () => {
  it('starts full and regenerates one point every 5 minutes', () => {
    let g = game();
    expect(staminaNow(g.campaign, T0)).toBe(C.staminaMax);
    g = spendStamina(g, { ...getMission('c1m2'), stamina: 10 }, T0)!;
    expect(staminaNow(g.campaign, T0)).toBe(C.staminaMax - 10);
    expect(staminaNow(g.campaign, T0 + 4 * MIN)).toBe(C.staminaMax - 10);
    expect(staminaNow(g.campaign, T0 + 5 * MIN)).toBe(C.staminaMax - 9);
    expect(nextStaminaIn(g.campaign, T0 + 6 * MIN)).toBe(4 * MIN);
    expect(staminaNow(g.campaign, T0 + 999 * MIN)).toBe(C.staminaMax);
  });

  it('cannot go below zero', () => {
    const g = { ...game(), campaign: { ...game().campaign, stamina: 3 } };
    expect(spendStamina(g, getMission('c1m2'), T0)).toBeNull();
  });
});

describe('missions', () => {
  it('Chapter 1 has 8–10 missions of 1–3 waves', () => {
    expect(chapter1.missions.length).toBeGreaterThanOrEqual(8);
    expect(chapter1.missions.length).toBeLessThanOrEqual(10);
    for (const m of chapter1.missions) {
      expect(m.waves.length).toBeGreaterThanOrEqual(1);
      expect(m.waves.length).toBeLessThanOrEqual(3);
    }
  });

  it('missions unlock in order; mission 2 needs the Watchtower', () => {
    const g = game();
    expect(missionLock(g, getMission('c1m1'), T0, 1)).toBeNull();
    expect(missionLock(g, getMission('c1m2'), T0, 1)).toBe('previous');
    const after1 = { ...g, campaign: { ...g.campaign, cleared: { c1m1: 1 } } };
    expect(missionLock(after1, getMission('c1m2'), T0, 1)).toBe('watchtower');
  });

  it('multi-wave missions get less enemy HP per wave', () => {
    const one = waveSpecs(getMission('c1m1'))[0]![0]!;
    const two = waveSpecs(getMission('c1m2'));
    const three = waveSpecs(getMission('c1m5'));
    expect(two).toHaveLength(2);
    expect(three).toHaveLength(3);
    // Same enemy type at the same level would have 0.7× / 0.55× HP.
    expect(three[0]![0]!.stats.hp).toBeLessThan(two[0]![0]!.stats.hp * 2);
    expect(one.stats.hp).toBeGreaterThan(0);
  });

  it('guests fill empty slots', () => {
    const team = teamSpecs(game()); // Xu Lan in front slot 1
    const g = guestSpecs(getMission('c1m1'), team);
    expect(g).toHaveLength(2);
    expect(g.map((u) => `${u.row}${u.slot}`)).toEqual(['front0', 'front2']);
  });
});

describe('stars and rewards', () => {
  it('★ win, ★★ nobody fell, ★★★ fast', () => {
    expect(starsFor(false, false, 5, 1)).toBe(0);
    expect(starsFor(true, true, 5, 1)).toBe(1);
    expect(starsFor(true, false, 13, 1)).toBe(2);
    expect(starsFor(true, false, 12, 1)).toBe(3);
    expect(starsFor(true, false, 20, 2)).toBe(3);
  });

  it('first clear gives the full reward, repeats a share', () => {
    const m = getMission('c1m1');
    const first = completeMission(game(), m, 2, createRng(1));
    expect(first.summary.firstClear).toBe(true);
    expect(first.state.seals).toBe(m.firstClear.seals);
    expect(first.state.campaign.cleared.c1m1).toBe(2);
    const again = completeMission(first.state, m, 3, createRng(1));
    expect(again.summary.firstClear).toBe(false);
    expect(again.summary.seals).toBe(0);
    expect(again.summary.resources.timber).toBe(Math.round(m.firstClear.resources!.timber! * C.repeatShare));
    expect(again.state.campaign.cleared.c1m1).toBe(3);
  });

  it('clearing the whole chapter gives the chapter reward once', () => {
    let g = game();
    let last;
    for (const m of chapter1.missions) {
      last = completeMission(g, m, 1, createRng(1));
      g = last.state;
    }
    expect(last!.summary.chapterComplete).toBe(true);
    expect(currentMission(g).id).toBe(chapter1.missions.at(-1)!.id);
    const again = completeMission(g, chapter1.missions[0]!, 1, createRng(1));
    expect(again.summary.chapterComplete).toBe(false);
  });
});

describe('waves in battle', () => {
  const strong = () => spec({ stats: { hp: 1e5, attack: 1000, defense: 100, speed: 200, chargeRate: 1 } });
  const weak = () => spec({ stats: { hp: 10, attack: 1, defense: 0, speed: 1, chargeRate: 1 } });

  it('the team keeps its HP into the next wave', () => {
    const b = new Battle([strong()], [weak()], { seed: 1 });
    b.runToEnd();
    expect(b.outcome).toBe('victory');
    b.unit('p0').hp = 500;
    const ev = b.nextWave([weak(), { ...weak(), slot: 1 }]);
    expect(ev).toEqual([{ type: 'waveStart', wave: 2 }]);
    expect(b.outcome).toBe('ongoing');
    expect(b.unit('p0').hp).toBe(500);
    expect(b.side('enemy').map((u) => u.uid)).toEqual(['e1', 'e2']);
    b.runToEnd();
    expect(b.outcome).toBe('victory');
  });
});

describe('Sworn Oath', () => {
  const plum = oaths[0]!;

  it('is active only with all three members, giving +15% Attack', () => {
    const base = newGame();
    const roster = { xu_lan: 0, rong_anyi: 0, shen_tiehua: 0, tie_wuya: 0 };
    const g = { ...base, roster, formation: { front: ['shen_tiehua', 'rong_anyi', 'tie_wuya'], back: ['xu_lan', null] } };
    const team = teamSpecs(g);
    const shen = team.find((u) => u.id === 'shen_tiehua')!;
    expect(shen.oath).toBe(plum.id);
    const without = teamSpecs({ ...g, formation: { front: ['shen_tiehua', 'rong_anyi', null], back: ['xu_lan', null] } });
    expect(without.find((u) => u.id === 'shen_tiehua')!.stats.attack).toBe(Math.round(shen.stats.attack / 1.15));
  });

  it('members fill the joint meter; the joint Stratagem hits and heals without using their meters', () => {
    const members = ['rong_anyi', 'shen_tiehua', 'tie_wuya'].map((id, i) =>
      spec({ id, slot: i, stats: { hp: 5000, attack: 200, defense: 50, speed: 300, chargeRate: 1 } }),
    );
    const foes = [0, 1, 2].map((i) => spec({ slot: i, stats: { hp: 1e6, attack: 1, defense: 0, speed: 1, chargeRate: 1 } }));
    foes.push(spec({ row: 'back', slot: 0, stats: { hp: 1e6, attack: 1, defense: 0, speed: 1, chargeRate: 1 } }));
    const b = new Battle(members, foes, { seed: 2, oath: plum });
    b.step();
    expect(b.oathMeter).toBe(plum.meterGain);
    b.oathMeter = 100;
    b.unit('p0').hp = 1000;
    const meters = b.side('player').map((u) => u.meter);
    const ev = b.activateOath();
    expect(ev[0]).toEqual({ type: 'oath', name: plum.jointName });
    const hitRows = ev.filter((e) => e.type === 'damage').map((e) => (e.type === 'damage' ? b.unit(e.target).row : ''));
    expect(hitRows).toContain('back');
    expect(hitRows).toContain('front');
    expect(ev.some((e) => e.type === 'heal')).toBe(true);
    expect(ev.filter((e) => e.type === 'shield')).toHaveLength(3);
    expect(b.oathMeter).toBe(0);
    expect(b.side('player').map((u) => u.meter)).toEqual(meters);
  });
});
