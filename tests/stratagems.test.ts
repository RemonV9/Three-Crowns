import { describe, expect, it } from 'vitest';
import { getGeneral, toUnitSpec } from '../src/data/generals';
import { Battle } from '../src/engine/battle';
import { hasStatus } from '../src/engine/status';
import type { BattleEvent, Phase, UnitSpec } from '../src/engine/types';
import { spec } from './helpers';

const ofType = <T extends BattleEvent['type']>(events: BattleEvent[], type: T) =>
  events.filter((e): e is Extract<BattleEvent, { type: T }> => e.type === type);

const G = (id: string, row: 'front' | 'back' = 'front', slot = 0, oath?: string) =>
  toUnitSpec(getGeneral(id), row, slot, oath);

/** Sturdy enemies that never die during a test. */
const dummies = (n = 3, phase: Phase = 'earth'): UnitSpec[] =>
  Array.from({ length: n }, (_, i) =>
    spec({
      phase,
      row: i < 3 ? 'front' : 'back',
      slot: i < 3 ? i : i - 3,
      stats: { hp: 1e6, attack: 50, defense: 50, speed: 10, chargeRate: 1 },
    }),
  );

function fire(battle: Battle, uid: string): BattleEvent[] {
  battle.unit(uid).meter = battle.config.meterMax;
  return battle.activateStratagem(uid);
}

describe('generals\' Stratagems', () => {
  it('Wall of Clay: shields the team and taunts every enemy', () => {
    const b = new Battle([G('xu_lan'), G('bai_lingzhu', 'back')], dummies(), { seed: 1 });
    const ev = fire(b, 'p0');
    expect(ofType(ev, 'shield')).toHaveLength(2);
    for (const e of b.side('enemy')) expect(e.statuses.find((s) => s.type === 'taunted')?.sourceId).toBe('p0');
  });

  it('Decree of a Thousand Seals: sealed enemies cannot use their Stratagem', () => {
    const enemies = dummies(2).map((d) => ({ ...d, stratagem: getGeneral('tie_wuya').stratagem }));
    const b = new Battle([G('qian_morong', 'back')], enemies, { seed: 1 });
    fire(b, 'p0');
    expect(b.side('enemy').every((e) => hasStatus(e, 'sealed'))).toBe(true);
    b.unit('e0').meter = 100;
    expect(ofType(b.step(), 'stratagem')).toHaveLength(0);
  });

  it("Crow's Flight: hits the back row even when the front row stands", () => {
    const b = new Battle([G('tie_wuya')], dummies(5), { seed: 1 });
    const hit = ofType(fire(b, 'p0'), 'damage');
    expect(hit).toHaveLength(1);
    expect(b.unit(hit[0]!.target).row).toBe('back');
  });

  it('Five Hundred Arrows: more damage for every other Wood ally', () => {
    const avgDamage = (team: UnitSpec[]) => {
      let total = 0;
      for (let seed = 0; seed < 40; seed++) {
        const b = new Battle(team, dummies(1), { seed });
        total += ofType(fire(b, 'p0'), 'damage')[0]!.amount;
      }
      return total / 40;
    };
    const alone = avgDamage([G('bai_lingzhu', 'back')]);
    const withWood = avgDamage([G('bai_lingzhu', 'back'), G('rong_anyi')]);
    // 2.0 → 2.4 multiplier
    expect(withWood / alone).toBeCloseTo(1.2, 1);
  });

  it('Tidal Surge: hits the front row and stuns everyone it hits', () => {
    const b = new Battle([G('ning_yanbo')], dummies(5), { seed: 1 });
    const ev = fire(b, 'p0');
    const hitIds = ofType(ev, 'damage').map((d) => d.target);
    expect(hitIds.map((id) => b.unit(id).row)).toEqual(['front', 'front', 'front']);
    for (const id of hitIds) expect(hasStatus(b.unit(id), 'stunned')).toBe(true);
    expect(b.side('enemy').filter((e) => e.row === 'back').some((e) => hasStatus(e, 'stunned'))).toBe(false);
  });

  it('East Wind: hits all enemies, some start Burning', () => {
    const b = new Battle([G('fei_xiaolan', 'back')], dummies(5), { seed: 3 });
    const ev = fire(b, 'p0');
    expect(ofType(ev, 'damage')).toHaveLength(5);
    const burning = ofType(ev, 'statusApplied').length;
    const resisted = ofType(ev, 'statusResisted').length;
    expect(burning + resisted).toBe(5);
  });

  it('Golden Bolt: scales with gold, capped at +1.0 multiplier', () => {
    const b = new Battle([G('meng_qiao', 'back')], dummies(1), { seed: 1 });
    const action = getGeneral('meng_qiao').stratagem.actions[0]!;
    if (action.kind !== 'damage') throw new Error('expected damage');
    const caster = b.unit('p0');
    b.gold = 0;
    expect(b.damageMultiplier(caster, action)).toBeCloseTo(2.2);
    b.gold = 4500;
    expect(b.damageMultiplier(caster, action)).toBeCloseTo(2.6);
    b.gold = 1e9;
    expect(b.damageMultiplier(caster, action)).toBeCloseTo(3.2);
  });

  it('The People Rise: heals the team, more per Sworn Oath sister', () => {
    const team = (oath?: string) => [
      G('rong_anyi', 'front', 0, oath),
      G('shen_tiehua', 'front', 1, oath),
      G('tie_wuya', 'front', 2, oath),
    ];
    const healOf = (oath?: string) => {
      const b = new Battle(team(oath), dummies(1), { seed: 1 });
      for (const u of b.side('player')) u.hp = 1;
      return ofType(fire(b, 'p0'), 'heal').find((h) => h.target === 'p0')!.amount;
    };
    const maxHp = getGeneral('rong_anyi').stats.hp;
    expect(healOf()).toBe(Math.round(maxHp * 0.22));
    expect(healOf('plum')).toBe(Math.round(maxHp * (0.22 + 2 * 0.08)));
  });

  it('One Against a Thousand: hits harder at low HP and breaks armour', () => {
    const b = new Battle([G('shen_tiehua')], dummies(3), { seed: 1 });
    const action = getGeneral('shen_tiehua').stratagem.actions[0]!;
    if (action.kind !== 'damage') throw new Error('expected damage');
    const caster = b.unit('p0');
    expect(b.damageMultiplier(caster, action)).toBeCloseTo(1.2);
    caster.hp = caster.maxHp / 4;
    expect(b.damageMultiplier(caster, action)).toBeCloseTo(1.2 + 1.6 * 0.75);
    fire(b, 'p0');
    expect(b.side('enemy').every((e) => hasStatus(e, 'armorBreak'))).toBe(true);
  });

  it('Empty Fort: attackers hit themselves, statuses are blocked', () => {
    const attacker = spec({ stats: { hp: 5000, attack: 300, defense: 0, speed: 500, chargeRate: 1 } });
    const b = new Battle([G('wen_qingyu', 'back')], [attacker], { seed: 1 });
    fire(b, 'p0');
    expect(hasStatus(b.unit('p0'), 'untouchable')).toBe(true);
    const wenHp = b.unit('p0').hp;
    const ev = b.step(); // enemy is faster and attacks
    const dmg = ofType(ev, 'damage')[0]!;
    expect(dmg).toMatchObject({ source: 'e0', target: 'e0', reflectedFrom: 'p0' });
    expect(b.unit('p0').hp).toBe(wenHp);
    expect(b.unit('e0').hp).toBeLessThan(5000);
  });
});
