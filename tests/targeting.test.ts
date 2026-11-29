import { describe, expect, it } from 'vitest';
import { createRng } from '../src/engine/rng';
import { pickNormalTarget, resolveTargets, targetableRow } from '../src/engine/targeting';
import { unit } from './helpers';

const enemyTeam = () => [
  unit({ row: 'front', slot: 0 }, 'enemy'),
  unit({ row: 'front', slot: 1 }, 'enemy'),
  unit({ row: 'front', slot: 2 }, 'enemy'),
  unit({ row: 'back', slot: 0 }, 'enemy'),
  unit({ row: 'back', slot: 1 }, 'enemy'),
];

describe('targeting', () => {
  it('normal attacks hit the front row while it stands', () => {
    const enemies = enemyTeam();
    const attacker = unit();
    const rng = createRng(3);
    for (let i = 0; i < 200; i++) expect(pickNormalTarget(attacker, enemies, rng)!.row).toBe('front');
  });

  it('the back row becomes targetable once the front row is empty', () => {
    const enemies = enemyTeam();
    for (const e of enemies.filter((e) => e.row === 'front')) e.hp = 0;
    expect(targetableRow(enemies).map((u) => u.row)).toEqual(['back', 'back']);
    expect(pickNormalTarget(unit(), enemies, createRng(1))!.row).toBe('back');
  });

  it('returns nothing when all enemies are defeated', () => {
    const enemies = enemyTeam();
    for (const e of enemies) e.hp = 0;
    expect(pickNormalTarget(unit(), enemies, createRng(1))).toBeUndefined();
  });

  it('Shield generals draw attacks', () => {
    const enemies = enemyTeam();
    enemies[1]!.weapon = 'shield';
    const rng = createRng(11);
    let hitsOnShield = 0;
    const n = 6000;
    for (let i = 0; i < n; i++) if (pickNormalTarget(unit(), enemies, rng) === enemies[1]) hitsOnShield++;
    // weight 3 of total 5 → 60%
    expect(hitsOnShield / n).toBeCloseTo(0.6, 1);
  });

  it('a taunted attacker must hit the taunting unit while it lives', () => {
    const enemies = enemyTeam();
    const taunter = enemies[3]!; // even in the back row
    const attacker = unit({ statuses: [{ type: 'taunted', turns: 1, sourceId: taunter.uid }] });
    expect(pickNormalTarget(attacker, enemies, createRng(1))).toBe(taunter);
    taunter.hp = 0;
    expect(pickNormalTarget(attacker, enemies, createRng(1))!.row).toBe('front');
  });

  it('Stratagem target kinds', () => {
    const enemies = enemyTeam();
    const caster = unit({ row: 'front', slot: 0 });
    const ally = unit({ row: 'back', slot: 0, hp: 200 });
    const allies = [caster, ally];
    const rng = createRng(1);
    expect(resolveTargets('enemyFrontRow', caster, allies, enemies, rng)).toHaveLength(3);
    expect(resolveTargets('enemyBackRow', caster, allies, enemies, rng).every((u) => u.row === 'back')).toBe(true);
    expect(resolveTargets('enemyRearmost', caster, allies, enemies, rng)[0]!.row).toBe('back');
    expect(resolveTargets('allEnemies', caster, allies, enemies, rng)).toHaveLength(5);
    expect(resolveTargets('self', caster, allies, enemies, rng)).toEqual([caster]);
    expect(resolveTargets('allAllies', caster, allies, enemies, rng)).toHaveLength(2);
    expect(resolveTargets('lowestHpAlly', caster, allies, enemies, rng)).toEqual([ally]);
  });
});
