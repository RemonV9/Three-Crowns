import type { ReactNode } from 'react';
import { buildings, cityConfig, type ProductId } from '../../data/buildings';
import { strings } from '../../data/strings';
import { pending, upgradeSeconds, type Building, type City } from '../../engine/city';
import { formatDuration } from './format';
import { areaDiamond, diamond, H, hash, toScreen, W } from './iso';
import { IsoBuilding, IsoScaffold } from './IsoBuilding';
import { IsoBox, IsoRoof, Tree } from './IsoParts';
import {
  Boat,
  Cart,
  Fence,
  Flowers,
  Gate,
  GrassTuft,
  RoundTree,
  StoneLantern,
  Villager,
  VillageHouse,
  Well,
  routeKeyframes,
  type HouseKind,
  type VillagerRoute,
} from './TownDecor';
import { ResourceIcon } from './ResourceIcon';
import { GeneralArt } from '../art/GeneralArt';

const COLS = cityConfig.gridCols;
const ROWS = cityConfig.gridRows;
const RIVER_X0 = COLS + 0.7;
const RIVER_X1 = COLS + 1.6;
const ROAD_Y = 3;

// The view is centred on the middle of the town.
const centre = toScreen((COLS - 1) / 2, (ROWS - 1) / 2);
const VIEW_W = 1600;
const VIEW_H = 900;
const VIEW_X = centre.sx - VIEW_W / 2;
const VIEW_Y = centre.sy - VIEW_H / 2 - 40;

export interface Plop {
  id: number;
  x: number;
  y: number;
  product: ProductId;
  amount: number;
}

export interface Walker {
  id: string;
  x: number;
  y: number;
  /** What she has for you: a story scene, a building proposal, a chat, or nothing. */
  badge: 'scene' | 'proposal' | 'talk' | null;
}

interface Props {
  walkers: Walker[];
  onWalker: (id: string) => void;
  city: City;
  now: number;
  selected: { x: number; y: number } | null;
  plops: Plop[];
  onTile: (x: number, y: number) => void;
  onBuilding: (b: Building) => void;
}

interface Item {
  depth: number;
  node: ReactNode;
}

function inTown(x: number, y: number) {
  return x >= -1.5 && y >= -1.5 && x <= COLS + 0.5 && y <= ROWS + 0.5;
}
function inPalace(x: number, y: number) {
  return x >= -6 && x <= -1 && y >= -6 && y <= -1;
}
function onRiverOrRoad(x: number, y: number) {
  return (x >= RIVER_X0 - 0.6 && x <= RIVER_X1 + 0.6) || (x > COLS - 1 && Math.abs(y - ROAD_Y) < 1.2);
}

const E = -0.95; // the sand path just outside the lots
const houses: { x: number; y: number; kind: HouseKind; flip?: boolean }[] = [
  { x: 1.2, y: -2.5, kind: 0 },
  { x: 3.1, y: -2.4, kind: 1 },
  { x: 5.2, y: -2.6, kind: 2 },
  { x: 7.1, y: -2.4, kind: 3 },
  { x: 8.9, y: -2.5, kind: 0 },
  { x: -2.5, y: 1.0, kind: 1, flip: true },
  { x: -2.4, y: 3.0, kind: 0, flip: true },
  { x: -2.6, y: 5.1, kind: 2, flip: true },
  { x: -2.4, y: 7.1, kind: 3, flip: true },
  { x: 0.5, y: ROWS + 1.3, kind: 0 },
  { x: 2.5, y: ROWS + 1.5, kind: 1 },
  { x: 4.7, y: ROWS + 1.3, kind: 3 },
  { x: 6.8, y: ROWS + 1.5, kind: 0 },
  { x: 8.8, y: ROWS + 1.3, kind: 2 },
  { x: RIVER_X1 + 1.6, y: ROAD_Y - 1.7, kind: 1 },
  { x: RIVER_X1 + 3.4, y: ROAD_Y - 1.5, kind: 0 },
  { x: RIVER_X1 + 5.3, y: ROAD_Y - 1.7, kind: 2 },
  { x: RIVER_X1 + 1.8, y: ROAD_Y + 1.9, kind: 3 },
  { x: RIVER_X1 + 3.6, y: ROAD_Y + 1.8, kind: 0 },
  { x: RIVER_X1 + 5.4, y: ROAD_Y + 2.0, kind: 1 },
];

/** Props placed by tile position. */
const props: { x: number; y: number; node: (sx: number, sy: number, key: string) => ReactNode }[] = [
  { x: -2.0, y: -0.6, node: (sx, sy, k) => <RoundTree key={k} x={sx} y={sy} size={1.1} blossom /> },
  { x: 0.1, y: -3.4, node: (sx, sy, k) => <RoundTree key={k} x={sx} y={sy} blossom /> },
  { x: 9.7, y: -3.2, node: (sx, sy, k) => <RoundTree key={k} x={sx} y={sy} size={1.15} blossom /> },
  { x: -3.2, y: ROWS + 0.6, node: (sx, sy, k) => <RoundTree key={k} x={sx} y={sy} blossom /> },
  { x: 3.6, y: ROWS + 2.4, node: (sx, sy, k) => <RoundTree key={k} x={sx} y={sy} size={1.1} blossom /> },
  { x: RIVER_X1 + 2.6, y: ROAD_Y - 3.0, node: (sx, sy, k) => <RoundTree key={k} x={sx} y={sy} blossom /> },
  { x: -1.9, y: 2.0, node: (sx, sy, k) => <Well key={k} x={sx} y={sy} /> },
  { x: COLS - 0.1, y: ROAD_Y, node: (sx, sy, k) => <Gate key={k} x={sx} y={sy} /> },
  { x: 5.8, y: ROWS + 1.0, node: (sx, sy, k) => <Cart key={k} x={sx} y={sy} /> },
  { x: 7.9, y: -1.9, node: (sx, sy, k) => <Fence key={k} x={sx} y={sy} len={4} /> },
  { x: -1.9, y: 6.2, node: (sx, sy, k) => <Fence key={k} x={sx} y={sy} len={3} dir={-1} /> },
  { x: RIVER_X1 + 4.4, y: ROAD_Y + 1.0, node: (sx, sy, k) => <Fence key={k} x={sx} y={sy} len={5} /> },
  ...[
    [-1.15, -1.15],
    [COLS + 0.15, -1.15],
    [-1.15, ROWS + 0.15],
    [COLS + 0.15, ROWS + 0.15],
    [RIVER_X1 + 1.0, ROAD_Y - 0.75],
    [RIVER_X1 + 1.0, ROAD_Y + 0.75],
    [RIVER_X1 + 4.5, ROAD_Y - 0.75],
    [RIVER_X1 + 4.5, ROAD_Y + 0.75],
  ].map(([x, y]) => ({ x: x!, y: y!, node: (sx: number, sy: number, k: string) => <StoneLantern key={k} x={sx} y={sy} /> })),
];

/** Villagers walk back and forth along the sand paths. Back routes are drawn behind the buildings. */
const villagerRoutes: { back: boolean; route: VillagerRoute }[] = [
  { back: true, route: { seed: 1, hat: true, carry: 'yoke', speed: 0.45, delay: 0, points: [{ x: E, y: E }, { x: 4, y: E, wait: 2 }, { x: COLS - 0.05, y: E }] } },
  { back: true, route: { seed: 2, hat: false, carry: 'basket', speed: 0.4, delay: -9, points: [{ x: E, y: ROWS - 0.3 }, { x: E, y: 3, wait: 3 }, { x: E, y: E }] } },
  { back: false, route: { seed: 3, hat: false, carry: 'bundle', speed: 0.5, delay: -4, points: [{ x: 0, y: ROWS - 0.05 }, { x: 5, y: ROWS - 0.05, wait: 2 }, { x: COLS - 0.05, y: ROWS - 0.05 }] } },
  { back: false, route: { seed: 4, hat: true, carry: 'basket', speed: 0.42, delay: -15, points: [{ x: COLS - 0.05, y: 0 }, { x: COLS - 0.05, y: ROWS - 0.05, wait: 2 }] } },
  { back: false, route: { seed: 5, hat: true, carry: 'none', speed: 0.55, delay: -2, points: [{ x: COLS - 0.05, y: ROAD_Y + 0.15 }, { x: COLS + 0.15, y: ROAD_Y + 0.15, wait: 2 }, { x: RIVER_X1 + 6, y: ROAD_Y + 0.15 }] } },
  { back: false, route: { seed: 6, hat: false, carry: 'yoke', speed: 0.38, delay: -20, points: [{ x: RIVER_X1 + 6.5, y: ROAD_Y - 0.15 }, { x: RIVER_X1 + 2.5, y: ROAD_Y - 0.15, wait: 3 }, { x: COLS - 0.05, y: ROAD_Y - 0.15 }] } },
];

const villagerCss = villagerRoutes
  .map(({ route }, i) => {
    const { css, duration } = routeKeyframes(`vil-${i}`, route);
    return `${css}\n.vil-${i} { animation: vil-${i} ${duration.toFixed(1)}s linear ${route.delay}s infinite; }`;
  })
  .join('\n');

function Villagers({ back }: { back: boolean }) {
  return (
    <g pointerEvents="none">
      {villagerRoutes.map(({ back: b, route }, i) =>
        b === back ? (
          <g key={i} className={`villager vil-${i}`}>
            <Villager seed={route.seed} hat={route.hat} carry={route.carry} />
          </g>
        ) : null,
      )}
    </g>
  );
}

const decorSpots = [...houses, ...props.filter((_, i) => i < 6)];
function nearDecor(x: number, y: number) {
  return decorSpots.some((d) => Math.abs(d.x - x) < 1.1 && Math.abs(d.y - y) < 1.1);
}

const decor: Item[] = [
  ...houses.map((h, i) => {
    const p = toScreen(h.x, h.y);
    return { depth: p.sy, node: <g key={`h${i}`} transform={`translate(${p.sx} ${p.sy})`}><VillageHouse kind={h.kind} flip={h.flip} /></g> };
  }),
  ...props.map((pr, i) => {
    const p = toScreen(pr.x, pr.y);
    return { depth: p.sy, node: pr.node(p.sx, p.sy, `p${i}`) };
  }),
];

/** Trees scattered around the town, stable between renders. */
const trees: Item[] = (() => {
  const list: Item[] = [];
  for (let x = -11; x <= COLS + 9; x++) {
    for (let y = -10; y <= ROWS + 9; y++) {
      const fx = x + (hash(x, y) - 0.5) * 0.7;
      const fy = y + (hash(y, x) - 0.5) * 0.7;
      if (inTown(fx, fy) || inPalace(fx, fy) || onRiverOrRoad(fx, fy) || nearDecor(fx, fy)) continue;
      if (hash(x * 3, y * 7) > 0.62) continue;
      const p = toScreen(fx, fy);
      const kind = hash(x * 11, y * 13);
      const size = 0.8 + hash(x, y * 5) * 0.5;
      list.push({
        depth: p.sy,
        node:
          kind < 0.25 ? (
            <RoundTree key={`t${x},${y}`} x={p.sx} y={p.sy} size={size * 0.9} blossom={kind < 0.04} />
          ) : (
            <Tree key={`t${x},${y}`} x={p.sx} y={p.sy} size={size} tone={(x * 7 + y) & 3} />
          ),
      });
    }
  }
  return list;
})();

function PalaceRuin() {
  const c = toScreen(-3.5, -3.5);
  return (
    <g transform={`translate(${c.sx} ${c.sy})`}>
      <IsoBox s={2.6} h={18} color="#b5ab9a" />
      <g transform="translate(0 -18)">
        <IsoBox s={1.5} h={14} color="#a49a88" />
        <g transform="translate(0 -14)">
          <IsoBox s={1.05} h={46} color="#efe6d2" />
          <IsoRoof s={1.35} base={46} rise={44} color="#3e4a5e" />
          <polygon points="-60,-70 -24,-96 -10,-66 -40,-54" fill="#6d6458" stroke="rgba(0,0,0,0.4)" />
          <IsoBox s={0.6} h={24} z={78} color="#efe6d2" />
          <IsoRoof s={0.8} base={102} rise={30} color="#3e4a5e" />
          <path d="M30 -116 l14 -10 l6 14 z" fill="#2a2a30" />
        </g>
      </g>
      {[
        [-120, 40],
        [110, 30],
        [-60, 70],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse rx="16" ry="6" fill="#8c8378" />
          <ellipse cx="10" cy="-4" rx="9" ry="4" fill="#a49a8c" />
        </g>
      ))}
    </g>
  );
}

/** 0–3: how grand a building looks, from its level. */
function grandeur(b: Building): number {
  const max = buildings[b.type].maxLevel;
  if (b.level >= max) return 3;
  const f = b.level / max;
  return f >= 0.6 ? 2 : f >= 0.3 ? 1 : 0;
}

/** Extra dressing for upgraded buildings: pennants behind, lanterns in front, a golden glow at max level. */
function Dressing({ tier, front }: { tier: number; front: boolean }) {
  if (front) {
    return tier >= 1 ? (
      <g pointerEvents="none">
        <StoneLantern x={-54} y={6} size={0.8} lit={tier >= 2} />
        <StoneLantern x={54} y={6} size={0.8} lit={tier >= 2} />
      </g>
    ) : null;
  }
  return (
    <g pointerEvents="none">
      {tier >= 3 && <ellipse className="tier-glow" cx="0" cy="0" rx="62" ry="30" fill="#ffd45a" opacity="0.35" />}
      {tier >= 2 &&
        [-1, 1].map((side) => (
          <g key={side} transform={`translate(${side * 50} -8)`}>
            <line x1="0" y1="0" x2="0" y2="-62" stroke="#4a2e18" strokeWidth="2" />
            <path className="flag" d="M0 -62 L16 -58 L0 -50 Z" fill={tier >= 3 ? '#e8c26a' : '#c0392b'} />
          </g>
        ))}
    </g>
  );
}

export function TownScene({ walkers, onWalker, city, now, selected, plops, onTile, onBuilding }: Props) {
  const byTile = new Map(city.buildings.map((b) => [`${b.x},${b.y}`, b]));

  const lots: ReactNode[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const p = toScreen(x, y);
      const isSel = selected?.x === x && selected?.y === y;
      const b = byTile.get(`${x},${y}`);
      lots.push(
        <polygon
          key={`l${x},${y}`}
          className={`lot${isSel ? ' is-selected' : ''}`}
          points={diamond(0.84)}
          transform={`translate(${p.sx} ${p.sy})`}
          fill={b ? '#8fbf5a' : (x + y) % 2 ? '#7fb24c' : '#86b852'}
          onClick={() => (b ? onBuilding(b) : onTile(x, y))}
        />,
      );
      if (!b) {
        const r = hash(x * 5 + 1, y * 3 + 2);
        const ox = (hash(x, y * 9) - 0.5) * 40;
        const oy = (hash(y, x * 9) - 0.5) * 16;
        if (r < 0.35) lots.push(<Flowers key={`f${x},${y}`} x={p.sx + ox} y={p.sy + oy} seed={x * 7 + y} />);
        else if (r < 0.7) lots.push(<GrassTuft key={`g${x},${y}`} x={p.sx + ox} y={p.sy + oy} />);
      }
    }
  }

  const items: Item[] = [...trees, ...decor];
  items.push({ depth: toScreen(-3.5, -3.5).sy + 40, node: <PalaceRuin key="palace" /> });

  const overlays: ReactNode[] = [];
  for (const b of city.buildings) {
    const p = toScreen(b.x, b.y);
    items.push({
      depth: p.sy,
      node: (
        <g key={b.uid} transform={`translate(${p.sx} ${p.sy})`} className="town-building" onClick={() => onBuilding(b)}>
          <Dressing tier={grandeur(b)} front={false} />
          {b.level > 0 || b.work ? (
            <g transform={`scale(${1.08 + grandeur(b) * 0.06})`}>
              <IsoBuilding type={b.type} />
            </g>
          ) : null}
          <Dressing tier={grandeur(b)} front />
          {b.work && <IsoScaffold />}
        </g>
      ),
    });
    if (b.level > 0) {
      overlays.push(
        <g key={`lv${b.uid}`} transform={`translate(${p.sx - 46} ${p.sy - 20})`} pointerEvents="none">
          <rect x="-2" y="-11" width="34" height="15" rx="4" fill="rgba(0,0,0,0.65)" />
          <text x="15" y="0" textAnchor="middle" className="town-label">
            {strings.city.level(b.level)}
          </text>
        </g>,
      );
    }
    if (b.work) {
      const total = upgradeSeconds(b.type, b.work.toLevel) * 1000;
      const frac = Math.max(0, Math.min(1, 1 - (b.work.endsAt - now) / total));
      overlays.push(
        <g key={`w${b.uid}`} transform={`translate(${p.sx} ${p.sy + 18})`} pointerEvents="none">
          <rect x="-36" y="-5" width="72" height="9" rx="4" fill="rgba(0,0,0,0.7)" />
          <rect x="-34" y="-3" width={68 * frac} height="5" rx="2.5" fill="#ffd45a" />
          <text x="0" y="18" textAnchor="middle" className="town-label">
            {formatDuration((b.work.endsAt - now) / 1000)}
          </text>
        </g>,
      );
    }
    const product = buildings[b.type].produces;
    if (product && b.level > 0 && pending(b, now) >= 1) {
      overlays.push(
        <g key={`r${b.uid}`} transform={`translate(${p.sx + 26} ${p.sy - 96})`} onClick={() => onBuilding(b)}>
          <g className="town-bubble">
            <path d="M0 18 L-6 10 L6 10 Z" fill="#fffaf0" />
            <circle r="16" fill="#fffaf0" stroke="#e8c26a" strokeWidth="3" />
            <ResourceIcon id={product} size={20} x={-10} y={-10} />
          </g>
        </g>,
      );
    }
  }
  for (const pl of plops) {
    const p = toScreen(pl.x, pl.y);
    overlays.push(
      <g key={pl.id} transform={`translate(${p.sx} ${p.sy - 70})`} pointerEvents="none">
        <g className="town-plop">
          <ResourceIcon id={pl.product} size={22} x={-34} y={-17} />
          <text x="-8" y="0" className="town-plop-text">
            +{pl.amount}
          </text>
        </g>
      </g>,
    );
  }

  for (const w of walkers) {
    const p = toScreen(w.x, w.y);
    items.push({
      depth: p.sy + 1,
      node: (
        <g
          key={`g-${w.id}`}
          className="walker"
          style={{ transform: `translate(${p.sx}px, ${p.sy}px)` }}
          onClick={(e) => {
            e.stopPropagation();
            onWalker(w.id);
          }}
        >
          <ellipse cx="0" cy="2" rx="16" ry="6" fill="rgba(0,0,0,0.25)" />
          <foreignObject x="-30" y="-82" width="60" height="84">
            <GeneralArt id={w.id} variant="chibi" />
          </foreignObject>
          {w.badge && (
            <g className="walker-badge" transform="translate(0 -96)">
              <circle r="13" fill={w.badge === 'talk' ? '#fffaf0' : '#e0323c'} stroke={w.badge === 'talk' ? '#9c7f3c' : '#fff'} strokeWidth="2.5" />
              <text y="5" textAnchor="middle" className={`walker-badge-text is-${w.badge}`}>
                {w.badge === 'talk' ? '…' : '!'}
              </text>
            </g>
          )}
        </g>
      ),
    });
  }

  items.sort((a, b) => a.depth - b.depth);

  const road = (() => {
    const a = toScreen(COLS - 0.5, ROAD_Y - 0.45);
    const b = toScreen(COLS + 9, ROAD_Y - 0.45);
    const c = toScreen(COLS + 9, ROAD_Y + 0.45);
    const d = toScreen(COLS - 0.5, ROAD_Y + 0.45);
    return `${a.sx},${a.sy} ${b.sx},${b.sy} ${c.sx},${c.sy} ${d.sx},${d.sy}`;
  })();
  const bridge = toScreen((RIVER_X0 + RIVER_X1) / 2, ROAD_Y);

  return (
    <svg
      className="town-scene"
      viewBox={`${VIEW_X} ${VIEW_Y} ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={strings.screens.heartstead.title}
    >
      <defs>
        <radialGradient id="town-grass" cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor="#8cc25a" />
          <stop offset="1" stopColor="#5f9a3e" />
        </radialGradient>
        <radialGradient id="cloud-shade">
          <stop offset="0" stopColor="#14283c" stopOpacity="0.13" />
          <stop offset="0.6" stopColor="#14283c" stopOpacity="0.08" />
          <stop offset="1" stopColor="#14283c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={VIEW_X - 400} y={VIEW_Y - 400} width={VIEW_W + 800} height={VIEW_H + 800} fill="url(#town-grass)" />
      <polygon points={areaDiamond(-0.75, -0.75, COLS - 0.25, ROWS - 0.25)} fill="#d9b77c" stroke="#b8945a" strokeWidth="2" />
      <polygon points={road} fill="#d9b77c" />
      <polygon points={areaDiamond(RIVER_X0, -14, RIVER_X1, ROWS + 14)} fill="#4f9fd6" />
      <polygon points={areaDiamond(RIVER_X0 + 0.15, -14, RIVER_X0 + 0.3, ROWS + 14)} fill="#8fd0f2" opacity="0.7" />
      {[0.35, 0.6, 0.8].map((f, i) => {
        const a = toScreen(RIVER_X0 + f * (RIVER_X1 - RIVER_X0 + 1) - 0.5, -14);
        const b = toScreen(RIVER_X0 + f * (RIVER_X1 - RIVER_X0 + 1) - 0.5, ROWS + 14);
        return <line key={i} className="river-flow" x1={a.sx} y1={a.sy} x2={b.sx} y2={b.sy} style={{ animationDelay: `${-i * 1.3}s` }} />;
      })}
      {(() => {
        const bt = toScreen((RIVER_X0 + RIVER_X1) / 2, ROWS - 1);
        return <Boat x={bt.sx} y={bt.sy} />;
      })()}
      <g transform={`translate(${bridge.sx} ${bridge.sy})`}>
        <IsoBox s={0.95} h={6} color="#8a5a32" dx={0} dy={0} />
        <IsoBox s={0.5} h={6} color="#8a5a32" dx={0.6} dy={0} />
        <IsoBox s={0.5} h={6} color="#8a5a32" dx={-0.6} dy={0} />
      </g>
      {lots}
      <style>{villagerCss}</style>
      <Villagers back />
      {items.map((i) => i.node)}
      <Villagers back={false} />
      <g pointerEvents="none">
        <ellipse className="cloud-shadow" cx={VIEW_X} cy={VIEW_Y + 260} rx="260" ry="90" />
        <ellipse className="cloud-shadow slow" cx={VIEW_X - 500} cy={VIEW_Y + 640} rx="320" ry="110" />
      </g>
      {overlays}
      <text x={toScreen(-3.5, -3.5).sx} y={toScreen(-3.5, -3.5).sy + 70} textAnchor="middle" className="town-landmark">
        {strings.city.palace}
      </text>
    </svg>
  );
}

export { W, H };
