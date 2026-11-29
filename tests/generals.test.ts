import { describe, expect, it } from 'vitest';
import { generals, getGeneral, toUnitSpec } from '../src/data/generals';

describe('generals data', () => {
  it('has all ten v1 generals with the names from the design', () => {
    expect(generals.map((g) => g.name)).toEqual([
      'Xu Lan',
      'Qian Morong',
      'Tie Wuya',
      'Bai Lingzhu',
      'Ning Yanbo',
      'Fei Xiaolan',
      'Meng Qiao',
      'Rong Anyi',
      'Shen Tiehua',
      'Wen Qingyu',
    ]);
  });

  it('has unique ids and valid fields', () => {
    expect(new Set(generals.map((g) => g.id)).size).toBe(generals.length);
    for (const g of generals) {
      expect([3, 4, 5]).toContain(g.stars);
      expect(g.title.length).toBeGreaterThan(0);
      expect(g.bio.length).toBeGreaterThan(20);
      expect(g.stratagemText.length).toBeGreaterThan(10);
      expect(g.stratagem.actions.length).toBeGreaterThan(0);
      for (const v of Object.values(g.stats)) expect(v).toBeGreaterThan(0);
    }
  });

  it('matches the design table (stars, Phase, weapon, Stratagem)', () => {
    const row = (id: string) => {
      const g = getGeneral(id);
      return [g.kingdom, g.stars, g.phase, g.weapon, g.stratagem.name];
    };
    expect(row('xu_lan')).toEqual(['heartstead', 3, 'earth', 'shield', 'Wall of Clay']);
    expect(row('qian_morong')).toEqual(['jade', 5, 'metal', 'strategist', 'Decree of a Thousand Seals']);
    expect(row('tie_wuya')).toEqual(['jade', 4, 'water', 'cavalry', "Crow's Flight"]);
    expect(row('bai_lingzhu')).toEqual(['jade', 3, 'wood', 'crossbow', 'Five Hundred Arrows']);
    expect(row('ning_yanbo')).toEqual(['river', 5, 'water', 'halberd', 'Tidal Surge']);
    expect(row('fei_xiaolan')).toEqual(['river', 5, 'fire', 'strategist', 'East Wind']);
    expect(row('meng_qiao')).toEqual(['river', 4, 'metal', 'crossbow', 'Golden Bolt']);
    expect(row('rong_anyi')).toEqual(['mountain', 5, 'wood', 'shield', 'The People Rise']);
    expect(row('shen_tiehua')).toEqual(['mountain', 4, 'fire', 'halberd', 'One Against a Thousand']);
    expect(row('wen_qingyu')).toEqual(['mountain', 5, 'earth', 'strategist', 'Empty Fort']);
  });

  it('Wen Qingyu is not in the Banner; everyone else is', () => {
    expect(generals.filter((g) => !g.inGacha).map((g) => g.id)).toEqual(['wen_qingyu']);
  });

  it('Meng Qiao proposes the Marketplace', () => {
    expect(getGeneral('meng_qiao').cityProposal.building).toBe('Marketplace');
  });

  it('strategists charge their Stratagem faster than the rest', () => {
    const strategists = generals.filter((g) => g.weapon === 'strategist');
    const others = generals.filter((g) => g.weapon !== 'strategist');
    const minStrategist = Math.min(...strategists.map((g) => g.stats.chargeRate));
    const maxOther = Math.max(...others.map((g) => g.stats.chargeRate));
    expect(minStrategist).toBeGreaterThan(maxOther);
  });

  it('cavalry is the fastest weapon type', () => {
    const fastest = generals.reduce((a, b) => (b.stats.speed > a.stats.speed ? b : a));
    expect(fastest.weapon).toBe('cavalry');
  });

  it('toUnitSpec places a general in the formation', () => {
    const spec = toUnitSpec(getGeneral('xu_lan'), 'front', 1, 'plum');
    expect(spec).toMatchObject({ id: 'xu_lan', name: 'Xu Lan', row: 'front', slot: 1, oath: 'plum' });
    expect(spec.stats).not.toBe(getGeneral('xu_lan').stats);
  });
});
