import type { ReactNode } from 'react';
import { buildings, cityConfig, type ProductId } from '../../data/buildings';
import { strings } from '../../data/strings';
import { pending, upgradeSeconds, type Building, type City } from '../../engine/city';
import { formatDuration } from './format';
import { areaDiamond, diamond, H, hash, toScreen, W } from './iso';
import { IsoBuilding, IsoScaffold } from './IsoBuilding';
import { IsoBox, IsoRoof, Tree } from './IsoParts';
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

/** Trees scattered around the town, stable between renders. */
const trees: Item[] = (() => {
  const list: Item[] = [];
  for (let x = -11; x <= COLS + 9; x++) {
    for (let y = -10; y <= ROWS + 9; y++) {
      const fx = x + (hash(x, y) - 0.5) * 0.7;
      const fy = y + (hash(y, x) - 0.5) * 0.7;
      if (inTown(fx, fy) || inPalace(fx, fy) || onRiverOrRoad(fx, fy)) continue;
      if (hash(x * 3, y * 7) > 0.62) continue;
      const p = toScreen(fx, fy);
      list.push({
        depth: p.sy,
        node: <Tree key={`t${x},${y}`} x={p.sx} y={p.sy} size={0.8 + hash(x, y * 5) * 0.5} tone={(x * 7 + y) & 3} />,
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
    }
  }

  const items: Item[] = [...trees];
  items.push({ depth: toScreen(-3.5, -3.5).sy + 40, node: <PalaceRuin key="palace" /> });

  const overlays: ReactNode[] = [];
  for (const b of city.buildings) {
    const p = toScreen(b.x, b.y);
    items.push({
      depth: p.sy,
      node: (
        <g key={b.uid} transform={`translate(${p.sx} ${p.sy})`} className="town-building" onClick={() => onBuilding(b)}>
          {b.level > 0 || b.work ? <IsoBuilding type={b.type} /> : null}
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
      </defs>
      <rect x={VIEW_X - 400} y={VIEW_Y - 400} width={VIEW_W + 800} height={VIEW_H + 800} fill="url(#town-grass)" />
      <polygon points={areaDiamond(-0.75, -0.75, COLS - 0.25, ROWS - 0.25)} fill="#d9b77c" stroke="#b8945a" strokeWidth="2" />
      <polygon points={road} fill="#d9b77c" />
      <polygon points={areaDiamond(RIVER_X0, -14, RIVER_X1, ROWS + 14)} fill="#4f9fd6" />
      <polygon points={areaDiamond(RIVER_X0 + 0.15, -14, RIVER_X0 + 0.3, ROWS + 14)} fill="#8fd0f2" opacity="0.7" />
      <g transform={`translate(${bridge.sx} ${bridge.sy})`}>
        <IsoBox s={0.95} h={6} color="#8a5a32" dx={0} dy={0} />
        <IsoBox s={0.5} h={6} color="#8a5a32" dx={0.6} dy={0} />
        <IsoBox s={0.5} h={6} color="#8a5a32" dx={-0.6} dy={0} />
      </g>
      {lots}
      {items.map((i) => i.node)}
      {overlays}
      <text x={toScreen(-3.5, -3.5).sx} y={toScreen(-3.5, -3.5).sy + 70} textAnchor="middle" className="town-landmark">
        {strings.city.palace}
      </text>
    </svg>
  );
}

export { W, H };
