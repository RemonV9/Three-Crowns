import type { BuildingId } from '../../data/buildings';

const ROOF = '#a3242c';
const ROOF_DARK = '#6b1218';
const WOOD = '#7a5232';
const WOOD_DARK = '#4a2e18';
const STONE = '#8c8378';

/** Buildings drawn on a 100×100 canvas, standing on the bottom edge. */
export function BuildingArt({ type }: { type: BuildingId }) {
  return (
    <svg viewBox="0 0 100 100" className="building-art" aria-hidden>
      <ellipse cx="50" cy="92" rx="40" ry="6" fill="rgba(0,0,0,0.35)" />
      {type === 'watchtower' && (
        <g>
          <path d="M32 92 L38 34 H62 L68 92 Z" fill={WOOD} stroke={WOOD_DARK} strokeWidth="1.5" />
          <path d="M38 50 L62 72 M62 50 L38 72" stroke={WOOD_DARK} strokeWidth="1.5" />
          <rect x="34" y="30" width="32" height="8" fill="#5a3a22" />
          <path d="M26 32 Q50 12 74 32 L68 30 Q50 18 32 30 Z" fill={ROOF} stroke={ROOF_DARK} strokeWidth="1.5" />
          <path d="M40 24 Q50 8 60 24 Z" fill={ROOF} stroke={ROOF_DARK} strokeWidth="1.2" />
          <line x1="50" y1="12" x2="50" y2="0" stroke={WOOD_DARK} strokeWidth="1.5" />
          <path className="flag" d="M50 1 L64 4 L50 8 Z" fill="#e8c26a" />
          <circle cx="50" cy="44" r="3" fill="#ffb347" opacity="0.9" />
        </g>
      )}
      {type === 'ricePaddies' && (
        <g>
          <path d="M6 90 L18 62 H82 L94 90 Z" fill="#5d8a3a" stroke="#3b5a22" strokeWidth="1.5" />
          <path d="M14 82 H86 M18 72 H82" stroke="#7fc0d8" strokeWidth="3" opacity="0.8" />
          <path d="M20 66 L80 66" stroke="#7fc0d8" strokeWidth="2" opacity="0.6" />
          {[22, 34, 46, 58, 70, 80].map((x) => (
            <g key={x} stroke="#b6e06a" strokeWidth="1.6" strokeLinecap="round">
              <path d={`M${x} 88 v-6 M${x - 2} 86 l2 -4 M${x + 2} 86 l-2 -4`} />
              <path d={`M${x - 4} 77 v-5 M${x + 4} 77 v-5`} />
            </g>
          ))}
          <path d="M70 50 L78 38 L86 50 Z" fill="#c9a24a" stroke="#7a5a22" strokeWidth="1" />
          <rect x="76" y="50" width="4" height="12" fill={WOOD} />
        </g>
      )}
      {type === 'lumberMill' && (
        <g>
          <rect x="22" y="52" width="46" height="38" fill={WOOD} stroke={WOOD_DARK} strokeWidth="1.5" />
          <path d="M16 54 L45 34 L74 54 Z" fill={ROOF} stroke={ROOF_DARK} strokeWidth="1.5" />
          <rect x="36" y="66" width="16" height="24" fill={WOOD_DARK} />
          <g className="saw">
            <circle cx="80" cy="62" r="11" fill="#cfd8e0" stroke="#6b7580" strokeWidth="1.2" />
            <circle cx="80" cy="62" r="3" fill="#6b7580" />
          </g>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={68 + i * 2} y={80 - i * 6} width="26" height="6" rx="3" fill="#9a6a3a" stroke={WOOD_DARK} strokeWidth="0.8" />
              <ellipse cx={94 + i * 2} cy={83 - i * 6} rx="2" ry="3" fill="#e3b77a" />
            </g>
          ))}
        </g>
      )}
      {type === 'forge' && (
        <g>
          <rect x="18" y="50" width="56" height="40" fill={STONE} stroke="#4d463e" strokeWidth="1.5" />
          <path d="M18 60 H74 M18 72 H74 M30 50 V60 M50 60 V72 M38 72 V90 M62 72 V90" stroke="#4d463e" strokeWidth="0.8" opacity="0.6" />
          <path d="M12 52 L46 32 L80 52 Z" fill="#3a3a44" stroke="#1d1d24" strokeWidth="1.5" />
          <rect x="62" y="18" width="10" height="26" fill={STONE} stroke="#4d463e" strokeWidth="1.2" />
          <path d="M36 90 V74 Q46 64 56 74 V90 Z" fill="#2a1410" />
          <path className="forge-glow" d="M38 90 V76 Q46 68 54 76 V90 Z" fill="#ff8a2a" />
          <g className="smoke">
            <circle cx="67" cy="12" r="5" fill="#bbb" opacity="0.5" />
            <circle cx="72" cy="4" r="4" fill="#bbb" opacity="0.35" />
          </g>
        </g>
      )}
      {type === 'marketplace' && (
        <g>
          {[
            { x: 10, c1: '#c0392b', c2: '#f4ead8' },
            { x: 52, c1: '#e8c26a', c2: '#7a2a8a' },
          ].map(({ x, c1, c2 }) => (
            <g key={x}>
              <rect x={x + 2} y="62" width="34" height="28" fill={WOOD} stroke={WOOD_DARK} strokeWidth="1.2" />
              <rect x={x + 2} y="62" width="34" height="6" fill="#5a3a22" />
              <line x1={x + 3} y1="46" x2={x + 3} y2="90" stroke={WOOD_DARK} strokeWidth="2" />
              <line x1={x + 35} y1="46" x2={x + 35} y2="90" stroke={WOOD_DARK} strokeWidth="2" />
              {[0, 1, 2, 3].map((i) => (
                <path key={i} d={`M${x + i * 9.5} 46 h9.5 l-1 10 a4 4 0 0 1 -7.5 0 z`} fill={i % 2 ? c2 : c1} />
              ))}
              <circle cx={x + 12} cy="60" r="3" fill="#f2c94c" />
              <circle cx={x + 20} cy="59" r="3" fill="#e0323c" />
              <circle cx={x + 27} cy="60" r="3" fill="#3fb68b" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

/** Scaffolding drawn over a building under construction or upgrade. */
export function Scaffolding() {
  return (
    <svg viewBox="0 0 100 100" className="scaffolding" aria-hidden>
      <g stroke="#c9a46a" strokeWidth="2" opacity="0.9">
        <line x1="20" y1="92" x2="20" y2="30" />
        <line x1="80" y1="92" x2="80" y2="30" />
        <line x1="20" y1="45" x2="80" y2="45" />
        <line x1="20" y1="68" x2="80" y2="68" />
        <line x1="20" y1="68" x2="80" y2="45" />
        <line x1="20" y1="92" x2="80" y2="68" />
      </g>
    </svg>
  );
}
