import { describe, expect, it } from 'vitest';
import { battleConfig } from '../src/data/battleConfig';
import { sampleEnemyTeam, samplePlayerTeam } from '../src/data/sampleBattle';
import { generalStratagems as stratagems } from '../src/data/stratagems';
import { Battle } from '../src/engine/battle';
import { applyStatus } from '../src/engine/status';
import type { BattleEvent, StratagemDef } from '../src/engine/types';
import { spec } from './helpers';

const strong = (extra = {}) =>
  spec({ stats: { hp: 5000, attack: 500, defense: 100, speed: 150, chargeRate: 1 }, ...extra });
const weak = (extra = {}) =>
  spec({ stats: { hp: 100, attack: 10, defense: 0, speed: 50, chargeRate: 1 }, ...extra });
const ofType = <T extends BattleEvent['type']>(events: BattleEvent[], type: T) =>
  events.filter((e): e is Extract<BattleEvent, { type: T }> => e.type === type);

describe('Battle: flow', () => {
  it('the same seed gives exactly the same battle', () => {
    const a = new Battle(samplePlayerTeam, sampleEnemyTeam, { seed: 77, auto: true }).runToEnd();
    const b = new Battle(samplePlayerTeam, sampleEnemyTeam, { seed: 77, auto: true }).runToEnd();
    expect(a).toEqual(b);
  });

  it('different seeds give different battles', () => {
    const a = new Battle(samplePlayerTeam, sampleEnemyTeam, { seed: 1, auto: true }).runToEnd();
    const b = new Battle(samplePlayerTeam, sampleEnemyTeam, { seed: 2, auto: true }).runToEnd();
    expect(a).not.toEqual(b);
  });

  it('a much stronger team wins', () => {
    const b = new Battle([strong()], [weak(), weak({ slot: 1 })], { seed: 3 });
    const events = b.runToEnd();
    expect(b.outcome).toBe('victory');
    expect(events.at(-1)).toEqual({ type: 'battleEnd', outcome: 'victory' });
  });

  it('a much weaker team loses', () => {
    const b = new Battle([weak()], [strong()], { seed: 3 });
    b.runToEnd();
    expect(b.outcome).toBe('defeat');
  });

  it('each round, units act in Speed order', () => {
    const b = new Battle(
      [spec({ stats: { hp: 99999, attack: 1, defense: 0, speed: 90, chargeRate: 1 } })],
      [spec({ stats: { hp: 99999, attack: 1, defense: 0, speed: 120, chargeRate: 1 } })],
      { seed: 4 },
    );
    const events = [...b.step(), ...b.step(), ...b.step(), ...b.step()];
    const turns = ofType(events, 'turnStart').map((e) => e.unit);
    expect(turns).toEqual(['e0', 'p0', 'e0', 'p0']);
    expect(ofType(events, 'roundStart').map((e) => e.round)).toEqual([1, 2]);
  });

  it('a battle that runs too long counts as a defeat', () => {
    const tank = () => spec({ stats: { hp: 1e9, attack: 1, defense: 1000, speed: 100, chargeRate: 1 } });
    const b = new Battle([tank()], [tank()], { seed: 5 });
    b.runToEnd();
    expect(b.outcome).toBe('defeat');
    expect(b.round).toBe(battleConfig.maxRounds + 1);
  });

  it('the sample battle always finishes well before the round limit', () => {
    for (let seed = 0; seed < 50; seed++) {
      const b = new Battle(samplePlayerTeam, sampleEnemyTeam, { seed, auto: true });
      b.runToEnd();
      expect(b.outcome).not.toBe('ongoing');
      expect(b.round).toBeLessThan(20);
    }
  });
});

describe('Battle: Stratagem meter', () => {
  const nuke: StratagemDef = { id: 'nuke', name: 'Nuke', actions: [{ kind: 'damage', target: 'enemy', multiplier: 3 }] };
  const sturdy = (extra = {}) =>
    spec({ stats: { hp: 99999, attack: 10, defense: 0, speed: 100, chargeRate: 1 }, stratagem: nuke, ...extra });

  it('fills by 20 per attack and 10 per hit taken', () => {
    const b = new Battle([sturdy({ stats: { hp: 99999, attack: 10, defense: 0, speed: 200, chargeRate: 1 } })], [sturdy()], {
      seed: 1,
    });
    b.step(); // player attacks
    expect(b.unit('p0').meter).toBe(20);
    expect(b.unit('e0').meter).toBe(10);
    b.step(); // enemy attacks
    expect(b.unit('p0').meter).toBe(30);
    expect(b.unit('e0').meter).toBe(30);
  });

  it('charge rate scales the gain', () => {
    const b = new Battle(
      [sturdy({ stats: { hp: 99999, attack: 10, defense: 0, speed: 200, chargeRate: 1.5 } })],
      [sturdy()],
      { seed: 1 },
    );
    b.step();
    expect(b.unit('p0').meter).toBe(30);
  });

  it('can only be activated when full, and resets to 0', () => {
    const b = new Battle([sturdy()], [sturdy()], { seed: 1 });
    expect(b.canActivate('p0')).toBe(false);
    expect(b.activateStratagem('p0')).toEqual([]);
    b.unit('p0').meter = 100;
    expect(b.canActivate('p0')).toBe(true);
    const events = b.activateStratagem('p0');
    expect(events[0]).toMatchObject({ type: 'stratagem', source: 'p0', stratagemId: 'nuke' });
    expect(ofType(events, 'damage')[0]!.target).toBe('e0');
    expect(b.unit('p0').meter).toBe(0);
  });

  it('player Stratagems wait for the player unless auto mode is on', () => {
    const manual = new Battle([sturdy()], [sturdy()], { seed: 1 });
    manual.unit('p0').meter = 100;
    expect(ofType(manual.step(), 'stratagem')).toHaveLength(0);
    expect(manual.unit('p0').meter).toBe(100);

    const auto = new Battle([sturdy()], [sturdy()], { seed: 1, auto: true });
    auto.unit('p0').meter = 100;
    expect(ofType(auto.step(), 'stratagem')).toHaveLength(1);
  });

  it('enemies always fire automatically, before the next normal action', () => {
    const b = new Battle([sturdy()], [sturdy()], { seed: 1 });
    b.unit('e0').meter = 100;
    const events = b.step();
    expect(events[0]).toMatchObject({ type: 'stratagem', source: 'e0' });
    expect(ofType(events, 'turnStart')).toHaveLength(0);
  });

  it('a stunned unit cannot activate', () => {
    const b = new Battle([sturdy()], [sturdy()], { seed: 1 });
    b.unit('p0').meter = 100;
    applyStatus(b.unit('p0'), { type: 'stunned', turns: 1 });
    expect(b.canActivate('p0')).toBe(false);
  });
});

describe('Battle: status effects in combat', () => {
  const dummy = (extra = {}) => spec({ stats: { hp: 1000, attack: 100, defense: 0, speed: 100, chargeRate: 1 }, ...extra });

  it('Stunned skips the turn, then wears off', () => {
    const b = new Battle([dummy({ stats: { hp: 1000, attack: 100, defense: 0, speed: 200, chargeRate: 1 } })], [dummy()], {
      seed: 1,
    });
    applyStatus(b.unit('p0'), { type: 'stunned', turns: 1 });
    const events = b.step();
    expect(ofType(events, 'stunned')).toEqual([{ type: 'stunned', unit: 'p0' }]);
    expect(ofType(events, 'attack')).toHaveLength(0);
    expect(ofType(events, 'statusExpired')).toEqual([{ type: 'statusExpired', target: 'p0', status: 'stunned' }]);
  });

  it('Burning deals 5% max HP at the start of the turn', () => {
    const b = new Battle([dummy({ stats: { hp: 1000, attack: 100, defense: 0, speed: 200, chargeRate: 1 } })], [dummy()], {
      seed: 1,
    });
    applyStatus(b.unit('p0'), { type: 'burning', turns: 2 });
    const events = b.step();
    expect(ofType(events, 'statusDamage')[0]).toMatchObject({ target: 'p0', amount: 50, hpAfter: 950 });
  });

  it('Wall of Clay shields the team and taunts all enemies', () => {
    const b = new Battle(
      [dummy({ stratagem: stratagems.wallOfClay }), dummy({ slot: 1 })],
      [dummy(), dummy({ slot: 1 }), dummy({ slot: 2 })],
      { seed: 1 },
    );
    b.unit('p0').meter = 100;
    const events = b.activateStratagem('p0');
    expect(ofType(events, 'shield')).toHaveLength(2);
    expect(ofType(events, 'statusApplied').filter((e) => e.status === 'taunted')).toHaveLength(3);
    // Every enemy's next attack goes to p0.
    const attacks: string[] = [];
    while (attacks.length < 3) {
      for (const e of ofType(b.step(), 'attack')) if (e.source.startsWith('e')) attacks.push(e.target);
    }
    expect(attacks).toEqual(['p0', 'p0', 'p0']);
  });

  it('damage to a shielded unit is absorbed first', () => {
    const b = new Battle([dummy({ stats: { hp: 1000, attack: 100, defense: 0, speed: 200, chargeRate: 1 } })], [dummy()], {
      seed: 1,
    });
    applyStatus(b.unit('e0'), { type: 'shielded', turns: 2, amount: 10_000 });
    const dmg = ofType(b.step(), 'damage')[0]!;
    expect(dmg.amount).toBe(0);
    expect(dmg.absorbed).toBeGreaterThan(0);
    expect(b.unit('e0').hp).toBe(1000);
  });
});
