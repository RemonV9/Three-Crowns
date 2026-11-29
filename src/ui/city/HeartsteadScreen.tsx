import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { buildingOrder, buildings, cityConfig, type BuildingId, type Cost, type ResourceId } from '../../data/buildings';
import { strings } from '../../data/strings';
import {
  build,
  canAfford,
  capacity,
  countOf,
  pending,
  ratePerHour,
  upgrade,
  upgradeCost,
  upgradeSeconds,
  type Building,
} from '../../engine/city';
import { collectBuilding, type GameState } from '../../engine/state';
import { IsoBuilding } from './IsoBuilding';
import { bondConfig } from '../../data/bond';
import { getGeneral } from '../../data/generals';
import { formatDuration, formatRate } from './format';
import { ResourceIcon } from './ResourceIcon';
import { TownScene, type Plop, type Walker } from './TownScene';
import { GeneralTownPanel } from './GeneralTownPanel';
import { bondLines, SceneView } from '../story/SceneView';
import { dialogue } from '../../data/dialogue';
import { canTalk, markSceneSeen, pendingBlueprints, pendingScene } from '../../engine/bond';
import { createRng } from '../../engine/rng';
import { generals } from '../../data/generals';
import { play as playSfx } from '../audio/audio';
import './city.css';

const t = strings.city;
const RESOURCES: ResourceId[] = ['rice', 'timber', 'iron', 'gold'];

export interface HubButton {
  id: string;
  label: string;
  icon: ReactNode;
  big?: boolean;
  badge?: boolean;
  locked?: boolean;
  onClick: () => void;
}

interface Props {
  game: GameState;
  onChange: (update: (g: GameState) => GameState) => void;
  /** A nudge shown at the bottom of the town (e.g. where to go next). */
  hint?: string | null;
  onSettings: () => void;
  left: HubButton[];
  right: HubButton[];
}

type Selection =
  | { kind: 'tile'; x: number; y: number }
  | { kind: 'building'; uid: string }
  | { kind: 'general'; id: string }
  | null;

const COLS = cityConfig.gridCols;
const ROWS = cityConfig.gridRows;

/** Positions of the generals walking around town; each takes a step every few seconds. */
function useWalkers(ids: string[], blocked: Set<string>, frozen: string | null) {
  const [pos, setPos] = useState<Record<string, { x: number; y: number }>>({});
  useEffect(() => {
    setPos((prev) => {
      const next: Record<string, { x: number; y: number }> = {};
      ids.forEach((id, i) => {
        next[id] = prev[id] ?? { x: (i * 3 + 1) % COLS, y: (i * 5 + 2) % ROWS };
      });
      return next;
    });
  }, [ids.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const timer = setInterval(() => {
      setPos((prev) => {
        const next = { ...prev };
        for (const id of Object.keys(prev)) {
          if (id === frozen || Math.random() < 0.3) continue;
          const p = prev[id]!;
          const options = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]
            .map(([dx, dy]) => ({ x: p.x + dx!, y: p.y + dy! }))
            .filter((q) => q.x >= 0 && q.y >= 0 && q.x < COLS && q.y < ROWS && !blocked.has(`${q.x},${q.y}`));
          if (options.length) next[id] = options[Math.floor(Math.random() * options.length)]!;
        }
        return next;
      });
    }, 2800);
    return () => clearInterval(timer);
  }, [blocked, frozen]);
  return pos;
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

function RoundButton({ b }: { b: HubButton }) {
  return (
    <button type="button" className={`hub-btn${b.big ? ' is-big' : ''}${b.locked ? ' is-locked' : ''}`} onClick={b.onClick}>
      <span className="hub-btn-face">{b.icon}</span>
      <span className="hub-btn-label">{b.label}</span>
      {b.badge && <span className="hub-badge">!</span>}
    </button>
  );
}

/** Heartstead: the town is the home screen; everything else opens from its buttons. */
export function HeartsteadScreen({ game, onChange, hint, onSettings, left, right }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [selection, setSelection] = useState<Selection>(null);
  const [plops, setPlops] = useState<Plop[]>([]);
  const [scene, setScene] = useState<{ id: string; level: 3 | 6 | 10 } | null>(null);
  const city = game.city;

  const ownedIds = generals.filter((g) => g.id in game.roster).map((g) => g.id);
  const blocked = new Set(city.buildings.map((b) => `${b.x},${b.y}`));
  const blockedKey = [...blocked].sort().join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableBlocked = useMemo(() => blocked, [blockedKey]);
  const walkerPos = useWalkers(ownedIds, stableBlocked, selection?.kind === 'general' ? selection.id : null);
  const walkers: Walker[] = ownedIds
    .filter((id) => walkerPos[id])
    .map((id) => ({
      id,
      ...walkerPos[id]!,
      badge:
        pendingScene(game, id) !== null && dialogue[id]
          ? 'scene'
          : pendingBlueprints(game, id).length > 0
            ? 'proposal'
            : canTalk(game, id, now)
              ? 'talk'
              : null,
    }));

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const selected = selection?.kind === 'building' ? city.buildings.find((b) => b.uid === selection.uid) : undefined;
  const selectedTile =
    selection?.kind === 'tile' ? { x: selection.x, y: selection.y } : selected ? { x: selected.x, y: selected.y } : null;

  const collectFrom = (b: Building, at: number) => {
    // What this tap yields, from the state on screen; the update itself is applied to the latest state.
    const seed = Math.floor(at % 2_147_483_647);
    const preview = collectBuilding(game, b.uid, at, createRng(seed));
    if (preview.amount <= 0) return;
    onChange((g) => collectBuilding(g, b.uid, at, createRng(seed)).state);
    playSfx(preview.product === 'seals' ? 'coin' : 'plop');
    const id = at + Math.random();
    setPlops((p) => [...p, { id, x: b.x, y: b.y, product: preview.product, amount: preview.amount }]);
    setTimeout(() => setPlops((p) => p.filter((x) => x.id !== id)), 1100);
  };

  const tapBuilding = (b: Building) => {
    const at = Date.now();
    setNow(at);
    setSelection({ kind: 'building', uid: b.uid });
    if (b.level > 0 && pending(b, at) >= 1) collectFrom(b, at);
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

  return (
    <section className="town">
      <TownScene
        walkers={walkers}
        onWalker={(id) => setSelection({ kind: 'general', id })}
        city={city}
        now={now}
        selected={selectedTile}
        plops={plops}
        onTile={(x, y) => setSelection({ kind: 'tile', x, y })}
        onBuilding={tapBuilding}
      />
      <div className="town-plaque">
        <span>{strings.screens.heartstead.title}</span>
      </div>
      <button type="button" className="town-gear" onClick={onSettings} aria-label={strings.settings.title}>
        ⚙
      </button>
      <div className="town-resources">
        {RESOURCES.map((r) => (
          <span key={r} className="town-res" title={t.resources[r]}>
            <ResourceIcon id={r} size={22} />
            <strong>{Math.floor(city.resources[r])}</strong>
          </span>
        ))}
        <span className="town-res" title={t.resources.seals}>
          <ResourceIcon id="seals" size={22} />
          <strong>{game.seals}</strong>
        </span>
      </div>
      <div className="hub-corner hub-left">
        {left.map((b) => (
          <RoundButton key={b.id} b={b} />
        ))}
      </div>
      <div className="hub-corner hub-right">
        {right.map((b) => (
          <RoundButton key={b.id} b={b} />
        ))}
      </div>
      {selection && (
        <aside className="town-panel panel">
          <button type="button" className="town-panel-close" aria-label={t.close} onClick={() => setSelection(null)}>
            ×
          </button>
          {selection.kind === 'general' ? (
            <GeneralTownPanel
              key={selection.id}
              id={selection.id}
              game={game}
              onChange={onChange}
              onScene={(level) => setScene({ id: selection.id, level: level as 3 | 6 | 10 })}
            />
          ) : selected ? (
            <BuildingPanel
              b={selected}
              now={now}
              game={game}
              onCollect={() => collectFrom(selected, Date.now())}
              onUpgrade={() => doUpgrade(selected.uid)}
            />
          ) : selection.kind === 'tile' ? (
            <BuildMenu game={game} onBuild={(type) => doBuild(type, selection.x, selection.y)} />
          ) : null}
        </aside>
      )}
      {!selection && hint !== null && (hint || city.buildings.length === 0) && <p className="town-hint">{hint ?? t.hint}</p>}
      {scene && dialogue[scene.id] && (
        <SceneView
          place={dialogue[scene.id]!.scenes[scene.level].place}
          lines={bondLines(scene.id, dialogue[scene.id]!.scenes[scene.level].lines)}
          onDone={() => {
            onChange((g) => markSceneSeen(g, scene.id, scene.level));
            setScene(null);
          }}
        />
      )}
    </section>
  );
}

function IsoThumb({ type }: { type: BuildingId }) {
  return (
    <svg viewBox="-80 -150 160 190" className="iso-thumb" aria-hidden>
      <IsoBuilding type={type} />
    </svg>
  );
}

function buffText(type: BuildingId, level: number): string | null {
  const bp = buildings[type].blueprint;
  if (!bp) return null;
  const pct = Math.round(level * bondConfig.buildingBuffPerLevel * 100);
  const who = bp.buff.weapon ? strings.weaponNames[bp.buff.weapon] : strings.phaseNames[bp.buff.phase!];
  return t.buff(pct, who);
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
  const product = def.produces;
  return (
    <div className="bp">
      <div className="bp-head">
        <span className="bp-art">
          <IsoThumb type={b.type} />
        </span>
        <div>
          <h3>{def.name}</h3>
          <p className="bp-level">{b.level > 0 ? t.level(b.level) : t.constructing}</p>
        </div>
      </div>
      <p className="bp-desc">{def.description}</p>
      {def.blueprint && (
        <div className="bp-blueprint">
          <p className="bp-buff">{buffText(b.type, b.level)}</p>
          {b.level < def.maxLevel && (
            <div className="bp-stored">
              <span>{t.blueprintExp(Math.round((b.exp ?? 0) * 100))}</span>
              <span className="bar bar-meter">
                <span style={{ width: `${(b.exp ?? 0) * 100}%` }} />
              </span>
            </div>
          )}
          <small>{t.blueprintFrom(getGeneral(def.blueprint.generalId).name)}</small>
        </div>
      )}
      {product && b.level > 0 && (
        <>
          <p className="bp-rate">
            <ResourceIcon id={product} size={16} /> {t.perHour(formatRate(ratePerHour(b.type, b.level)))}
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
      {!def.blueprint && (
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
              {product && (
                <p className="bp-next">
                  <ResourceIcon id={product} size={14} /> {t.perHour(formatRate(ratePerHour(b.type, next)))}
                </p>
              )}
            </>
          )}
        </div>
      )}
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
        const atLimit = countOf(city, type) >= def.maxCount;
        const affordable = canAfford(city.resources, def.buildCost);
        const disabled = atLimit || !affordable;
        return (
          <button key={type} type="button" className={`bm-item${disabled ? ' is-disabled' : ''}`} disabled={disabled} onClick={() => onBuild(type)}>
            <span className="bm-art">
              <IsoThumb type={type} />
            </span>
            <span className="bm-info">
              <strong>{def.name}</strong>
              {atLimit ? (
                <small>{t.built}</small>
              ) : (
                <small>
                  <CostList cost={def.buildCost} have={city.resources} /> · {formatDuration(def.buildSeconds)}
                </small>
              )}
              {def.produces && (
                <small className="bm-prod">
                  <ResourceIcon id={def.produces} size={12} /> {t.perHour(formatRate(def.baseRate))}
                </small>
              )}
            </span>
          </button>
        );
      })}
      <p className="bm-note">{t.blueprintNote}</p>
    </div>
  );
}
