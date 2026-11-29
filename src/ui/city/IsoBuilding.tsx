import { buildings, type BuildingId } from '../../data/buildings';
import { PHASE_COLORS } from '../theme';
import { H, W } from './iso';
import { IsoBox, IsoRoof } from './IsoParts';

const WOOD = '#9a6a3e';
const PLASTER = '#efe6d2';
const ROOF_RED = '#b0342c';
const ROOF_SLATE = '#4a5a72';
const STONE = '#9a9286';

const WEAPON_COLORS: Record<string, string> = {
  halberd: '#c0392b',
  cavalry: '#2f4f9a',
  crossbow: '#2f8a5a',
  strategist: '#7a3a9a',
  shield: '#b5803a',
};

function hallColor(type: BuildingId): string {
  const buff = buildings[type].blueprint?.buff;
  if (buff?.weapon) return WEAPON_COLORS[buff.weapon] ?? ROOF_RED;
  if (buff?.phase) return PHASE_COLORS[buff.phase].main === '#cfe3f2' ? '#7f97ab' : PHASE_COLORS[buff.phase].main;
  return ROOF_RED;
}

/** Hall used for blueprint buildings: plaster walls, coloured roof, a banner and a small detail. */
function Hall({ type }: { type: BuildingId }) {
  const color = hallColor(type);
  return (
    <g>
      <IsoBox s={0.7} h={8} color={STONE} />
      <IsoBox s={0.56} h={26} z={8} color={PLASTER} />
      <IsoRoof s={0.74} base={34} rise={24} color={color} />
      <IsoBox s={0.3} h={10} z={50} color={PLASTER} />
      <IsoRoof s={0.4} base={60} rise={14} color={color} />
      <line x1="30" y1="-4" x2="30" y2="-56" stroke="#4a2e18" strokeWidth="2" />
      <path d="M30 -56 h14 v22 l-7 -5 l-7 5 z" fill={color} stroke="#2a1a10" strokeWidth="1" />
      {type === 'stables' && <path d="M-46 6 q6 -14 16 -10 l4 -6 l3 6 l-2 8 h-6 l-2 10 h-3 l-1 -8 h-6 l-1 8 h-3 z" fill="#6a4a2a" />}
      {type === 'archeryRange' && (
        <g transform="translate(-40 2)">
          <circle r="9" fill="#fff" stroke="#c0392b" strokeWidth="3" />
          <circle r="3" fill="#c0392b" />
        </g>
      )}
      {type === 'trainingGround' && <path d="M-48 8 l14 -18 M-34 8 l-14 -18" stroke="#7a5232" strokeWidth="3" />}
      {type === 'riverHarbour' && <path d="M-56 10 q14 8 28 0 l-4 -6 h-20 z M-42 4 v-18 l10 12 z" fill="#8a5a32" stroke="#2a1a10" strokeWidth="0.8" />}
      {type === 'granaryShrine' && <circle cx="-40" cy="0" r="7" fill="#f2a3b8" stroke="#d9748f" />}
      {type === 'hallOfRecords' && <rect x="-48" y="-8" width="14" height="12" fill="#efe6d2" stroke="#6b4a2b" />}
      {type === 'windPavilion' && <path d="M-46 4 l10 -16 a18 18 0 0 1 10 14 z" fill="#fbf5e8" stroke="#9c7f3c" />}
      {type === 'bulwarkHall' && <circle cx="-40" cy="0" r="8" fill="#9a6a2c" stroke="#5a3a14" strokeWidth="2" />}
    </g>
  );
}

/** A building drawn at a tile centre (0, 0). */
export function IsoBuilding({ type }: { type: BuildingId }) {
  if (buildings[type].blueprint && type !== 'marketplace') return <Hall type={type} />;
  switch (type) {
    case 'watchtower':
      return (
        <g>
          <IsoBox s={0.5} h={10} color={STONE} />
          <IsoBox s={0.34} h={60} z={10} color={WOOD} />
          <IsoBox s={0.46} h={14} z={70} color={PLASTER} />
          <IsoRoof s={0.62} base={84} rise={28} color={ROOF_RED} />
          <line x1="0" y1="-112" x2="0" y2="-138" stroke="#4a2e18" strokeWidth="2" />
          <path className="flag" d="M0 -138 L20 -133 L0 -127 Z" fill="#e8c26a" />
          <rect x="-4" y="-80" width="8" height="8" fill="#ffcf7a" opacity="0.9" />
        </g>
      );
    case 'ricePaddies':
      return (
        <g>
          <IsoBox s={0.9} h={5} color="#7a5a3a" topColor="#6fae4a" />
          <IsoBox s={0.62} h={6} z={5} color="#7a5a3a" topColor="#7fc0d8" dx={0.05} dy={0.05} />
          {[-0.3, -0.1, 0.1, 0.3].map((d) =>
            [-0.25, 0, 0.25].map((e) => {
              const sx = (d - e) * W;
              const sy = (d + e) * H - 11;
              return (
                <path key={`${d}${e}`} d={`M${sx} ${sy} l0 -6 M${sx - 2} ${sy - 1} l2 -5 l2 5`} stroke="#c6ec7a" strokeWidth="1.5" fill="none" />
              );
            }),
          )}
          <g transform="translate(40 -6)">
            <IsoBox s={0.14} h={14} color={WOOD} />
            <IsoRoof s={0.2} base={14} rise={10} color="#c9a24a" curved={false} />
          </g>
        </g>
      );
    case 'lumberMill':
      return (
        <g>
          <IsoBox s={0.58} h={30} color={WOOD} dx={-0.12} dy={-0.12} />
          <IsoRoof s={0.72} base={30} rise={26} color={ROOF_RED} dx={-0.12} dy={-0.12} />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${30 - i * 3} ${14 - i * 7})`}>
              <rect x="-14" y="-4" width="28" height="8" rx="4" fill="#9a6a3a" stroke="#4a2e18" />
              <ellipse cx="14" cy="0" rx="3" ry="4" fill="#e3b77a" stroke="#4a2e18" strokeWidth="0.8" />
            </g>
          ))}
          <g transform="translate(-34 4)">
            <g className="saw">
              <circle r="9" fill="#cfd8e0" stroke="#6b7580" strokeWidth="1.2" strokeDasharray="3 2" />
              <circle r="2.5" fill="#6b7580" />
            </g>
          </g>
        </g>
      );
    case 'forge':
      return (
        <g>
          <IsoBox s={0.62} h={28} color={STONE} />
          <IsoRoof s={0.74} base={28} rise={20} color={ROOF_SLATE} curved={false} />
          <IsoBox s={0.14} h={30} z={22} color="#7d756a" dx={0.28} dy={-0.18} />
          <path className="forge-glow" d="M-30 -2 l0 -16 q8 -8 16 4 l0 16 z" fill="#ff8a2a" />
          <g className="smoke">
            <circle cx="30" cy="-70" r="7" fill="#ddd" opacity="0.5" />
            <circle cx="36" cy="-84" r="5" fill="#ddd" opacity="0.35" />
          </g>
        </g>
      );
    case 'teahouse':
      return (
        <g>
          <IsoBox s={0.6} h={24} color={WOOD} />
          <IsoRoof s={0.72} base={24} rise={14} color="#2f6a4a" />
          <IsoBox s={0.42} h={18} z={34} color={PLASTER} />
          <IsoRoof s={0.56} base={52} rise={20} color="#2f6a4a" />
          {[-22, 22].map((x) => (
            <g key={x}>
              <line x1={x} y1={-30} x2={x} y2={-22} stroke="#2a1a10" />
              <ellipse cx={x} cy={-17} rx="5" ry="7" fill="#ff7a3a" stroke="#8a2a10" />
            </g>
          ))}
        </g>
      );
    case 'marketplace':
      return (
        <g>
          {[
            { dx: -0.28, dy: 0.1, c: '#c0392b' },
            { dx: 0.18, dy: -0.22, c: '#3b7bd6' },
          ].map(({ dx, dy, c }, i) => (
            <g key={i}>
              <IsoBox s={0.32} h={14} color={WOOD} dx={dx} dy={dy} />
              <IsoRoof s={0.4} base={26} rise={10} color={c} dx={dx} dy={dy} curved={false} />
            </g>
          ))}
          <circle cx="-6" cy="8" r="4" fill="#f2c94c" stroke="#9c7f3c" />
          <circle cx="4" cy="12" r="3.5" fill="#e0323c" />
        </g>
      );
    default:
      return <Hall type={type} />;
  }
}

/** Scaffolding around a building under construction or upgrade. */
export function IsoScaffold() {
  return (
    <g stroke="#d9b47a" strokeWidth="2.2" opacity="0.95">
      <line x1={-W * 0.6} y1="0" x2={-W * 0.6} y2="-60" />
      <line x1="0" y1={H * 0.6} x2="0" y2={H * 0.6 - 60} />
      <line x1={W * 0.6} y1="0" x2={W * 0.6} y2="-60" />
      <line x1={-W * 0.6} y1="-30" x2="0" y2={H * 0.6 - 30} />
      <line x1="0" y1={H * 0.6 - 30} x2={W * 0.6} y2="-30" />
      <line x1={-W * 0.6} y1="0" x2="0" y2={H * 0.6 - 30} />
      <line x1="0" y1={H * 0.6} x2={W * 0.6} y2="-30" />
    </g>
  );
}
