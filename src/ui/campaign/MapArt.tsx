import type { MapIcon } from '../../data/missions';

/** Painted chapter map (16:9). */
export function MapBackground() {
  return (
    <svg className="map-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id="map-land" cx="45%" cy="55%" r="75%">
          <stop offset="0" stopColor="#9fd06a" />
          <stop offset="1" stopColor="#5f9a3e" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#map-land)" />
      {[
        [1150, 40, 1.3],
        [1360, 80, 1],
        [1480, 180, 1.2],
        [80, 60, 1],
        [260, 20, 0.8],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M0 220 L110 40 L220 220 Z" fill="#7a8a6a" />
          <path d="M110 40 L150 105 L120 95 L95 110 L75 90 Z" fill="#f4f4f0" />
          <path d="M110 40 L220 220 L150 220 Z" fill="#5d6a52" />
        </g>
      ))}
      <path
        d="M-20 380 C200 420 300 300 520 360 S820 520 980 470 S1300 360 1620 430"
        fill="none"
        stroke="#4f9fd6"
        strokeWidth="34"
        strokeLinecap="round"
      />
      <path d="M-20 380 C200 420 300 300 520 360 S820 520 980 470 S1300 360 1620 430" fill="none" stroke="#8fd0f2" strokeWidth="8" opacity="0.6" />
      {Array.from({ length: 70 }, (_, i) => {
        const x = (i * 263) % 1600;
        const y = 560 + ((i * 131) % 330);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={14 + (i % 3) * 4} fill={i % 2 ? '#3f8a3f' : '#4a9a46'} />
            <circle cx="-8" cy="-6" r={8} fill="#6ab45a" opacity="0.7" />
          </g>
        );
      })}
    </svg>
  );
}

/** Small diorama for a mission node. */
export function NodeIcon({ icon }: { icon: MapIcon }) {
  const roof = '#b0342c';
  return (
    <svg viewBox="0 0 80 70" className="node-icon" aria-hidden>
      <ellipse cx="40" cy="58" rx="34" ry="12" fill="#c9a46a" stroke="#7a5a32" strokeWidth="2" />
      {icon === 'gate' && (
        <g>
          <rect x="18" y="26" width="44" height="30" fill="#9a9286" stroke="#4d463e" />
          <path d="M33 56 V40 Q40 33 47 40 V56 Z" fill="#3a2a1e" />
          <path d="M12 28 Q40 8 68 28 Z" fill={roof} />
        </g>
      )}
      {icon === 'tower' && (
        <g>
          <rect x="32" y="14" width="16" height="42" fill="#9a6a3e" stroke="#4a2e18" />
          <path d="M24 16 Q40 0 56 16 Z" fill={roof} />
        </g>
      )}
      {icon === 'banner' && (
        <g>
          <line x1="30" y1="56" x2="30" y2="6" stroke="#4a2e18" strokeWidth="3" />
          <path d="M30 8 H58 L52 20 L58 32 H30 Z" fill="#b8322a" stroke="#e8c26a" strokeWidth="1.5" />
        </g>
      )}
      {icon === 'road' && (
        <g>
          <path d="M14 56 Q40 30 66 50" stroke="#e3c48a" strokeWidth="8" fill="none" />
          <path d="M44 30 q4 -10 8 0 q4 -12 8 0" stroke="#7a7a7a" strokeWidth="3" fill="none" />
        </g>
      )}
      {icon === 'village' && (
        <g>
          {[20, 44].map((x) => (
            <g key={x}>
              <rect x={x} y="36" width="18" height="18" fill="#efe6d2" stroke="#6b4a2b" />
              <path d={`M${x - 4} 38 L${x + 9} 26 L${x + 22} 38 Z`} fill="#c9a24a" />
            </g>
          ))}
        </g>
      )}
      {icon === 'jade' && (
        <g>
          <rect x="20" y="28" width="40" height="28" fill="#efe6d2" stroke="#2f6a4a" />
          <path d="M12 30 Q40 10 68 30 Z" fill="#3fb68b" />
          <circle cx="40" cy="42" r="6" fill="none" stroke="#3fb68b" strokeWidth="3" />
        </g>
      )}
      {icon === 'river' && (
        <g>
          <path d="M8 50 Q40 40 72 50" stroke="#4f9fd6" strokeWidth="10" fill="none" />
          <path d="M30 44 l10 -26 l10 26 z" fill="#f4ead8" stroke="#6b4a2b" />
        </g>
      )}
      {icon === 'mountain' && (
        <g>
          <path d="M10 56 L34 16 L50 40 L58 30 L72 56 Z" fill="#9a5a40" />
          <path d="M34 16 L40 26 L30 26 Z" fill="#fff" />
        </g>
      )}
      {icon === 'temple' && (
        <g>
          <rect x="22" y="34" width="36" height="22" fill="#9a9aa4" stroke="#4a4a52" />
          <path d="M14 36 Q40 16 66 36 Z" fill="#5a5a64" />
          <path d="M28 26 Q40 14 52 26 Z" fill="#5a5a64" />
        </g>
      )}
      {icon === 'ash' && (
        <g>
          <rect x="20" y="30" width="40" height="26" fill="#b5ab9a" stroke="#5a5248" />
          <path d="M12 32 Q40 8 68 32 Z" fill="#3e4a5e" />
          {[18, 32, 50, 62].map((x, i) => (
            <circle key={x} cx={x} cy={10 + i * 4} r="2.5" fill="#d8d2c8" />
          ))}
        </g>
      )}
    </svg>
  );
}
