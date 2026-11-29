import { useEffect, useState, type CSSProperties } from 'react';
import { buildingOrder, buildings, cityConfig, type BuildingId, type Cost, type ProductId, type ResourceId } from '../../data/buildings';
import { strings } from '../../data/strings';
import {
  build,
  canAfford,
  capacity,
  countOf,
  isUnlocked,
  pending,
  ratePerHour,
  upgrade,
  upgradeCost,
  upgradeSeconds,
  type Building,
} from '../../engine/city';
import { collectBuilding, type GameState } from '../../engine/state';
import { BuildingArt, Scaffolding } from './BuildingArt';
import { formatDuration, formatRate } from './format';
import { ResourceIcon } from './ResourceIcon';
import './city.css';

const t = strings.city;
const RESOURCES: ResourceId[] = ['rice', 'timber', 'iron', 'gold'];

interface Props {
  game: GameState;
  onChange: (update: (g: GameState) => GameState) => void;
}

type Selection = { kind: 'tile'; x: number; y: number } | { kind: 'building'; uid: string } | null;

interface Plop {
  id: number;
  x: number;
  y: number;
  product: ProductId;
  amount: number;
}

function CostList({ cost, have }: { cost: Cost; have: Record<ResourceId, number> }) {
  return (
    <span className="cost-list">
      {(Object.entries(cost) as [ResourceId, number][]).map(([k, v]) => (
        <span key={k} className={have[k] >= v ? '' : 'is-short'}>
          <ResourceIcon id={k} size={14} /> {v}
        </span>
      ))}
    </span>
  );
}

export function HeartsteadScreen({ game, onChange }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [selection, setSelection] = useState<Selection>(null);
  const [plops, setPlops] = useState<Plop[]>([]);
  const city = game.city;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const byTile = new Map(city.buildings.map((b) => [`${b.x},${b.y}`, b]));
  const selected = selection?.kind === 'building' ? city.buildings.find((b) => b.uid === selection.uid) : undefined;

  const tapBuilding = (b: Building) => {
    const at = Date.now();
    setNow(at);
    setSelection({ kind: 'building', uid: b.uid });
    if (b.level > 0 && pending(b, at) >= 1) collectFrom(b, at);
  };

  const collectFrom = (b: Building, at: number) => {
    // What this tap yields, from the state on screen; the update itself is applied to the latest state.
    const preview = collectBuilding(game, b.uid, at);
    if (preview.amount <= 0) return;
    onChange((g) => collectBuilding(g, b.uid, at).state);
    const id = at + Math.random();
    setPlops((p) => [...p, { id, x: b.x, y: b.y, product: preview.product, amount: preview.amount }]);
    setTimeout(() => setPlops((p) => p.filter((x) => x.id !== id)), 1100);
  };

  const doBuild = (type: BuildingId, x: number, y: number) => {
    const at = Date.now();
    onChange((g) => {
      const r = build(g.city, type, x, y, at);
      return 'city' in r ? { ...g, city: r.city } : g;
    });
    setSelection(null);
  };

  const doUpgrade = (uid: string) => {
    const at = Date.now();
    onChange((g) => {
      const r = upgrade(g.city, uid, at);
      return 'city' in r ? { ...g, city: r.city } : g;
    });
  };

  const tiles = [];
  for (let y = 0; y < cityConfig.gridRows; y++) {
    for (let x = 0; x < cityConfig.gridCols; x++) {
      const b = byTile.get(`${x},${y}`);
      const isSel =
        (selection?.kind === 'tile' && selection.x === x && selection.y === y) ||
        (b && selection?.kind === 'building' && selection.uid === b.uid);
      const ready = b && b.level > 0 && pending(b, now) >= 1;
      const rubble = !b && (x * 7 + y * 13) % 5 === 0;
      tiles.push(
        <button
          key={`${x},${y}`}
          type="button"
          className={`city-tile${b ? ' has-building' : ''}${isSel ? ' is-selected' : ''}${rubble ? ' is-rubble' : ''}`}
          onClick={() => (b ? tapBuilding(b) : setSelection({ kind: 'tile', x, y }))}
        >
          {b && (
            <>
              <BuildingArt type={b.type} />
              {b.work && <Scaffolding />}
              {b.level > 0 && <span className="tile-level">{t.level(b.level)}</span>}
              {b.work && (
                <span className="tile-timer">
                  <span className="bar bar-meter">
                    <span
                      style={{
                        width: `${Math.min(100, (1 - (b.work.endsAt - now) / (upgradeSeconds(b.type, b.work.toLevel) * 1000)) * 100)}%`,
                      }}
                    />
                  </span>
                  {formatDuration((b.work.endsAt - now) / 1000)}
                </span>
              )}
              {ready && (
                <span className="tile-bubble">
                  <ResourceIcon id={buildings[b.type].produces} size={18} />
                </span>
              )}
            </>
          )}
          {plops
            .filter((p) => p.x === x && p.y === y)
            .map((p) => (
              <span key={p.id} className="plop">
                <ResourceIcon id={p.product} size={18} />+{p.amount}
              </span>
            ))}
        </button>,
      );
    }
  }

  return (
    <section className="heartstead">
      <div className="res-bar">
        {RESOURCES.map((r) => (
          <span key={r} className="res-item" title={t.resources[r]}>
            <ResourceIcon id={r} />
            <strong>{Math.floor(city.resources[r])}</strong>
          </span>
        ))}
        <span className="res-item" title={t.resources.seals}>
          <ResourceIcon id="seals" />
          <strong>{game.seals}</strong>
        </span>
      </div>
      <div className="city-layout">
        <div className="city-board">
          <div className="city-grid" style={{ '--cols': cityConfig.gridCols, '--rows': cityConfig.gridRows } as CSSProperties}>
            {tiles}
          </div>
        </div>
        <aside className="city-panel panel">
          {selected ? (
            <BuildingPanel b={selected} now={now} game={game} onCollect={() => collectFrom(selected, Date.now())} onUpgrade={() => doUpgrade(selected.uid)} />
          ) : selection?.kind === 'tile' ? (
            <BuildMenu game={game} onBuild={(type) => doBuild(type, selection.x, selection.y)} />
          ) : (
            <p className="city-hint">{t.hint}</p>
          )}
        </aside>
      </div>
    </section>
  );
}

function BuildingPanel({
  b,
  now,
  game,
  onCollect,
  onUpgrade,
}: {
  b: Building;
  now: number;
  game: GameState;
  onCollect: () => void;
  onUpgrade: () => void;
}) {
  const def = buildings[b.type];
  const have = game.city.resources;
  const next = b.level + 1;
  const cost = upgradeCost(b.type, next);
  const amount = pending(b, now);
  const cap = capacity(b.type, Math.max(1, b.level));
  return (
    <div className="bp">
      <div className="bp-head">
        <span className="bp-art">
          <BuildingArt type={b.type} />
        </span>
        <div>
          <h3>{def.name}</h3>
          <p className="bp-level">{b.level > 0 ? t.level(b.level) : t.constructing}</p>
        </div>
      </div>
      <p className="bp-desc">{def.description}</p>
      {b.level > 0 && (
        <>
          <p className="bp-rate">
            <ResourceIcon id={def.produces} size={16} /> {t.perHour(formatRate(ratePerHour(b.type, b.level)))}
          </p>
          <div className="bp-stored">
            <span>
              {t.stored}: {Math.floor(amount)}
            </span>
            <span className="bar bar-meter">
              <span style={{ width: `${(amount / cap) * 100}%` }} />
            </span>
            <small>{t.capNote(cityConfig.offlineCapHours)}</small>
          </div>
          <button type="button" className="btn-small" disabled={amount < 1} onClick={onCollect}>
            {t.collect}
          </button>
        </>
      )}
      <div className="bp-upgrade">
        {b.work ? (
          <p>
            {b.level > 0 ? t.upgrading(b.work.toLevel) : t.constructing} · {formatDuration((b.work.endsAt - now) / 1000)}
          </p>
        ) : b.level >= def.maxLevel ? (
          <p>{t.maxLevel}</p>
        ) : (
          <>
            <button
              type="button"
              className={`btn-seal bp-upgrade-btn${canAfford(have, cost) ? '' : ' is-disabled'}`}
              onClick={onUpgrade}
              disabled={!canAfford(have, cost)}
            >
              {t.upgradeTo(next)}
            </button>
            <div className="bp-cost">
              <CostList cost={cost} have={have} /> · {formatDuration(upgradeSeconds(b.type, next))}
            </div>
            <p className="bp-next">
              <ResourceIcon id={def.produces} size={14} /> {t.perHour(formatRate(ratePerHour(b.type, next)))}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function BuildMenu({ game, onBuild }: { game: GameState; onBuild: (type: BuildingId) => void }) {
  const city = game.city;
  return (
    <div className="build-menu">
      <h3>{t.buildHere}</h3>
      {buildingOrder.map((type) => {
        const def = buildings[type];
        const unlocked = isUnlocked(city, type);
        const atLimit = countOf(city, type) >= def.maxCount;
        const affordable = canAfford(city.resources, def.buildCost);
        const disabled = !unlocked || atLimit || !affordable;
        return (
          <button key={type} type="button" className={`bm-item${disabled ? ' is-disabled' : ''}`} disabled={disabled} onClick={() => onBuild(type)}>
            <span className="bm-art">
              <BuildingArt type={type} />
            </span>
            <span className="bm-info">
              <strong>{def.name}</strong>
              {!unlocked ? (
                <small>{def.unlockHint ?? t.locked}</small>
              ) : atLimit ? (
                <small>{t.built}</small>
              ) : (
                <small>
                  <CostList cost={def.buildCost} have={city.resources} /> · {formatDuration(def.buildSeconds)}
                </small>
              )}
              <small className="bm-prod">
                <ResourceIcon id={def.produces} size={12} /> {t.perHour(formatRate(def.baseRate))}
              </small>
            </span>
          </button>
        );
      })}
    </div>
  );
}
