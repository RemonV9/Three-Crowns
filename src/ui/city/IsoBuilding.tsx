import type { BuildingId } from '../../data/buildings';
import { H, W } from './iso';
import { IsoBox, IsoRoof } from './IsoParts';

const WOOD = '#9a6a3e';
const PLASTER = '#efe6d2';
const ROOF_RED = '#b0342c';
const ROOF_SLATE = '#4a5a72';
const STONE = '#9a9286';

/** A building drawn at a tile centre (0, 0). */
export function IsoBuilding({ type }: { type: BuildingId }) {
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
