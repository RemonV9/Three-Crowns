import { describe, expect, it } from 'vitest';
import { buildings, cityConfig } from '../src/data/buildings';
import {
  battleUnlocked,
  build,
  capacity,
  collect,
  finishWork,
  newCity,
  pending,
  ratePerHour,
  unlockBuilding,
  upgrade,
  upgradeCost,
  upgradeSeconds,
  type City,
} from '../src/engine/city';

const H = 3_600_000;
const T0 = 1_000_000_000_000;

function built(type: Parameters<typeof build>[1], at = T0, x = 0, y = 0, city = rich()): City {
  const r = build(city, type, x, y, at);
  if ('error' in r) throw new Error(r.error);
  return finishWork(r.city, at + buildings[type].buildSeconds * 1000);
}

function rich(): City {
  return { ...newCity(), resources: { rice: 1e6, timber: 1e6, iron: 1e6, gold: 1e6 } };
}

describe('production', () => {
  it('produces in real time at the building rate', () => {
    const city = built('ricePaddies');
    const b = city.buildings[0]!;
    const start = b.since;
    expect(pending(b, start)).toBe(0);
    expect(pending(b, start + H)).toBeCloseTo(60);
    expect(pending(b, start + 2.5 * H)).toBeCloseTo(150);
  });

  it('stops at the 8-hour offline cap', () => {
    const b = built('ricePaddies').buildings[0]!;
    expect(pending(b, b.since + 100 * H)).toBeCloseTo(60 * cityConfig.offlineCapHours);
    expect(capacity('ricePaddies', 1)).toBeCloseTo(480);
  });

  it('does nothing if the clock goes backwards', () => {
    const b = built('ricePaddies').buildings[0]!;
    expect(pending(b, b.since - H)).toBe(0);
  });

  it('produces nothing while first being built', () => {
    const r = build(rich(), 'ricePaddies', 0, 0, T0);
    if ('error' in r) throw new Error();
    expect(pending(r.city.buildings[0]!, T0 + 30_000)).toBe(0);
  });

  it('higher levels produce more', () => {
    expect(ratePerHour('ricePaddies', 2)).toBeCloseTo(60 * 1.3);
    expect(ratePerHour('ricePaddies', 0)).toBe(0);
  });
});

describe('collecting', () => {
  it('collects whole units and keeps the fraction', () => {
    let city = built('ricePaddies');
    const b = city.buildings[0]!;
    const before = city.resources.rice;
    const r = collect(city, b.uid, b.since + 1.01 * H); // 60.6 rice
    expect(r).toMatchObject({ product: 'rice', amount: 60 });
    city = r.city;
    expect(city.resources.rice).toBe(before + 60);
    expect(pending(city.buildings[0]!, b.since + 1.01 * H)).toBeCloseTo(0.6);
  });

  it('Banner Seals from the Watchtower are reported, not added to city resources', () => {
    const city = built('watchtower');
    const b = city.buildings[0]!;
    const r = collect(city, b.uid, b.since + 4 * H);
    expect(r).toMatchObject({ product: 'seals', amount: 1 });
    expect(r.city.resources).toEqual(city.resources);
  });

  it('collecting an empty building gives nothing', () => {
    const city = built('lumberMill');
    const b = city.buildings[0]!;
    expect(collect(city, b.uid, b.since + 1000).amount).toBe(0);
  });
});

describe('building and upgrading', () => {
  it('building costs resources and takes time', () => {
    const city = newCity();
    const r = build(city, 'ricePaddies', 2, 1, T0);
    if ('error' in r) throw new Error(r.error);
    expect(r.city.resources.timber).toBe(city.resources.timber - 50);
    expect(r.city.buildings[0]).toMatchObject({ type: 'ricePaddies', x: 2, y: 1, level: 0 });
    expect(finishWork(r.city, T0 + 59_000).buildings[0]!.level).toBe(0);
    expect(finishWork(r.city, T0 + 60_000).buildings[0]!.level).toBe(1);
  });

  it('refuses occupied or off-grid tiles, missing resources and duplicates', () => {
    const city = built('ricePaddies', T0, 0, 0);
    expect(build(city, 'lumberMill', 0, 0, T0)).toEqual({ error: 'tile' });
    expect(build(city, 'lumberMill', cityConfig.gridCols, 0, T0)).toEqual({ error: 'tile' });
    expect(build(city, 'ricePaddies', 1, 0, T0)).toEqual({ error: 'limit' });
    expect(build({ ...newCity(), resources: { rice: 0, timber: 0, iron: 0, gold: 0 } }, 'ricePaddies', 0, 0, T0)).toEqual({
      error: 'cost',
    });
  });

  it('the Marketplace is locked until proposed', () => {
    expect(build(rich(), 'marketplace', 0, 0, T0)).toEqual({ error: 'locked' });
    expect('city' in build(unlockBuilding(rich(), 'marketplace'), 'marketplace', 0, 0, T0)).toBe(true);
  });

  it('upgrades cost more and take longer each level, starting at a few minutes', () => {
    expect(upgradeSeconds('ricePaddies', 2)).toBeGreaterThan(60);
    expect(upgradeSeconds('ricePaddies', 2)).toBeLessThan(5 * 60);
    expect(upgradeSeconds('ricePaddies', 3)).toBeGreaterThan(upgradeSeconds('ricePaddies', 2));
    expect(upgradeCost('ricePaddies', 3).timber!).toBeGreaterThan(upgradeCost('ricePaddies', 2).timber!);
  });

  it('keeps producing during an upgrade, then switches to the new rate', () => {
    let city = built('ricePaddies');
    const b = city.buildings[0]!;
    const start = b.since;
    const r = upgrade(city, b.uid, start);
    if ('error' in r) throw new Error(r.error);
    city = r.city;
    expect(upgrade(city, b.uid, start)).toEqual({ error: 'busy' });
    const done = start + upgradeSeconds('ricePaddies', 2) * 1000;
    city = finishWork(city, done + H);
    const after = city.buildings[0]!;
    expect(after.level).toBe(2);
    const expected = (60 * (done - start)) / H + 60 * 1.3;
    expect(pending(after, done + H)).toBeCloseTo(expected);
  });

  it('stops at the max level', () => {
    let city = built('watchtower');
    const uid = city.buildings[0]!.uid;
    let now = T0 + 1e6;
    for (let i = 0; i < 10; i++) {
      const r = upgrade(city, uid, now);
      if ('error' in r) break;
      now += 1e9;
      city = finishWork(r.city, now);
    }
    expect(city.buildings[0]!.level).toBe(buildings.watchtower.maxLevel);
    expect(upgrade(city, uid, now)).toEqual({ error: 'maxLevel' });
  });

  it('the Watchtower opens the Battle menu once finished', () => {
    const r = build(rich(), 'watchtower', 0, 0, T0);
    if ('error' in r) throw new Error();
    expect(battleUnlocked(r.city)).toBe(false);
    expect(battleUnlocked(finishWork(r.city, T0 + 1e6))).toBe(true);
  });
});
