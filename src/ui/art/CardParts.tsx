import type { Kingdom } from '../../data/generals';
import type { Phase } from '../../engine/types';
import { PHASE_COLORS } from '../theme';

/** Phase symbol in a coloured disc (cards, HUD, lists). */
export function PhaseIcon({ phase, size = 24, x, y }: { phase: Phase; size?: number; x?: number; y?: number }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 24 24" className="phase-icon" aria-hidden>
      <PhaseGlyph phase={phase} />
    </svg>
  );
}

/** The Phase icon as a group in a 24×24 box, for use inside another SVG. */
export function PhaseGlyph({ phase }: { phase: Phase }) {
  const c = PHASE_COLORS[phase];
  const glyph: Record<Phase, string> = {
    wood: 'M12 4 C18 8 18 15 12 20 C6 15 6 8 12 4 Z M12 7 V19',
    fire: 'M12 3 C15 8 18 10 17 15 A5 5 0 0 1 7 15 C7 12 9 11 9 8 C10.5 10 11.5 10.5 12 3 Z',
    earth: 'M3 18 L9 9 L12 13 L15 8 L21 18 Z',
    metal: 'M12 3 L19 12 L12 21 L5 12 Z M12 7 L16 12 L12 17 L8 12 Z',
    water: 'M12 3 C16 9 18 12 18 15 A6 6 0 0 1 6 15 C6 12 8 9 12 3 Z',
  };
  return (
    <g>
      <circle cx="12" cy="12" r="11" fill={c.dark} stroke="#f4e3a6" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="8.6" fill={c.main} />
      <path d={glyph[phase]} fill="#fff" fillRule="evenodd" stroke="#fff" strokeWidth="0.6" strokeLinejoin="round" opacity="0.95" />
    </g>
  );
}

/** Small kingdom emblem for card corners. */
export function KingdomEmblem({ kingdom, x, y, size = 30 }: { kingdom: Kingdom; x: number; y: number; size?: number }) {
  const colors: Record<Kingdom, string> = { heartstead: '#e8c26a', jade: '#3fb68b', river: '#2f6fd6', mountain: '#b5542f' };
  const c = colors[kingdom];
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 24})`} aria-hidden>
      <circle cx="12" cy="12" r="11" fill="#1a1210" stroke={c} strokeWidth="1.8" />
      {kingdom === 'jade' && <circle cx="12" cy="12" r="6" fill="none" stroke={c} strokeWidth="3" />}
      {kingdom === 'river' && <path d="M5 10 q3.5 -3 7 0 t7 0 M5 15 q3.5 -3 7 0 t7 0" stroke={c} strokeWidth="2" fill="none" />}
      {kingdom === 'mountain' && <path d="M4 17 L10 7 L13 12 L15 9 L20 17 Z" fill={c} />}
      {kingdom === 'heartstead' && <path d="M12 18 C4 12 6 6 12 9 C18 6 20 12 12 18 Z" fill={c} />}
    </g>
  );
}

/** Light landscape behind the general on her card. */
export function CardBackdrop({ kingdom, phase, uid }: { kingdom: Kingdom; phase: Phase; uid: string }) {
  const c = PHASE_COLORS[phase];
  const sky: Record<Kingdom, [string, string]> = {
    heartstead: ['#ffe3a8', '#f39a5a'],
    jade: ['#d8f3e4', '#7fc9a4'],
    river: ['#d6ecff', '#6aa8e8'],
    mountain: ['#ffe0c8', '#d88a64'],
  };
  const [top, bottom] = sky[kingdom];
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="40%" r="50%">
          <stop offset="0" stopColor={c.light} stopOpacity="0.75" />
          <stop offset="1" stopColor={c.light} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="320" fill={`url(#${uid}-sky)`} />
      {kingdom === 'mountain' && <path d="M0 200 L50 110 L90 170 L140 80 L190 160 L240 100 V320 H0 Z" fill="#9a5a40" opacity="0.55" />}
      {kingdom === 'jade' && (
        <g opacity="0.5" fill="#2f7a5a">
          <path d="M0 210 Q60 150 120 200 T240 180 V320 H0 Z" />
          <path d="M150 140 h50 v-8 l-25 -14 l-25 14 z M156 140 h38 v40 h-38 z" />
        </g>
      )}
      {kingdom === 'river' && (
        <g opacity="0.55">
          <rect y="200" width="240" height="120" fill="#3a78c8" />
          <path d="M40 200 l10 -40 l10 40 z M170 200 l12 -50 l12 50 z" fill="#f4ead8" />
        </g>
      )}
      {kingdom === 'heartstead' && (
        <path d="M0 210 H40 V190 H52 V210 H120 V180 H136 V210 H200 V196 H212 V210 H240 V320 H0 Z" fill="#7a4a2a" opacity="0.5" />
      )}
      <rect width="240" height="320" fill={`url(#${uid}-glow)`} />
    </g>
  );
}

/** Ornate gold frame with name ribbon and stars. */
export function CardFrame({ name, stars, uid }: { name: string; stars: number; uid: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0b8" />
          <stop offset="0.5" stopColor="#d9a93e" />
          <stop offset="1" stopColor="#8a6420" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="234" height="314" rx="10" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="6" />
      <rect x="10" y="10" width="220" height="300" rx="6" fill="none" stroke="#fff4cc" strokeWidth="1" opacity="0.8" />
      {[
        [10, 10, 0],
        [230, 10, 90],
        [230, 310, 180],
        [10, 310, 270],
      ].map(([x, y, r]) => (
        <path key={r} d="M0 0 h18 l-4 4 h-10 v10 l-4 4 z" fill={`url(#${uid}-gold)`} transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      <g transform="translate(22 300) rotate(-90)">
        <rect x="0" y="-13" width={name.length * 9.5 + 22} height="22" rx="3" fill="rgba(20,10,8,0.78)" stroke={`url(#${uid}-gold)`} strokeWidth="1.2" />
        <text x="11" y="3" className="card-name" fill="#fff6e0" fontSize="15" fontFamily="var(--font-display)" letterSpacing="1.5">
          {name}
        </text>
      </g>
      <g transform={`translate(${120 - (stars * 16) / 2 + 8} 300)`}>
        {Array.from({ length: stars }, (_, i) => (
          <path
            key={i}
            transform={`translate(${i * 16} 0)`}
            d="M0 -8 L2.4 -2.5 L8 -2.5 L3.5 1 L5.2 7 L0 3.4 L-5.2 7 L-3.5 1 L-8 -2.5 L-2.4 -2.5 Z"
            fill="#ffd45a"
            stroke="#6b4a10"
            strokeWidth="1"
          />
        ))}
      </g>
    </g>
  );
}
