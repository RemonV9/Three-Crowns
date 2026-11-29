import type { Phase, Side, WeaponType } from '../../engine/types';
import { PHASE_COLORS } from '../theme';

// Placeholder chibi figure built from simple shapes. Replaced by the
// paper-doll GeneralArt component in steps 4–5.

export function Weapon({ type }: { type: WeaponType }) {
  switch (type) {
    case 'halberd':
      return (
        <g>
          <line x1="52" y1="78" x2="55" y2="10" stroke="#7a5a32" strokeWidth="3" strokeLinecap="round" />
          <path d="M55 12 Q66 18 58 30 Q60 20 54 18 Z" fill="#dfe5ea" stroke="#8b98a3" strokeWidth="0.8" />
          <path d="M55 6 L57 14 L53 14 Z" fill="#dfe5ea" />
        </g>
      );
    case 'cavalry':
      return (
        <g>
          <line x1="44" y1="74" x2="60" y2="14" stroke="#4a3426" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M60 14 L63 4 L57 12 Z" fill="#e8eef2" />
          <path d="M58 20 q4 4 1 9 q-2 -4 -4 -5 z" fill="#c0392b" />
        </g>
      );
    case 'shield':
      return (
        <g>
          <rect x="40" y="38" width="20" height="28" rx="6" fill="#b5803a" stroke="#6b4513" strokeWidth="1.5" />
          <circle cx="50" cy="52" r="4" fill="#e8c26a" stroke="#6b4513" strokeWidth="1" />
        </g>
      );
    case 'crossbow':
      return (
        <g>
          <rect x="38" y="49" width="22" height="4" rx="1.5" fill="#6b4a2e" />
          <path d="M56 40 Q62 51 56 62" fill="none" stroke="#3a2a1e" strokeWidth="2.4" />
          <line x1="56" y1="40" x2="56" y2="62" stroke="#ddd" strokeWidth="0.7" />
        </g>
      );
    case 'strategist':
      return (
        <g>
          <path d="M44 54 L60 38 A22 22 0 0 1 62 60 Z" fill="#f1e6cc" stroke="#9c7f3c" strokeWidth="1" />
          <path d="M44 54 L60 44 M44 54 L62 50 M44 54 L61 56" stroke="#c0392b" strokeWidth="0.8" />
        </g>
      );
  }
}

interface Props {
  phase: Phase;
  weapon: WeaponType;
  side: Side;
}

export function UnitFigure({ phase, weapon, side }: Props) {
  const c = PHASE_COLORS[phase];
  const isEnemy = side === 'enemy';
  return (
    <svg viewBox="0 0 64 80" className="unit-figure" style={{ transform: isEnemy ? 'scaleX(-1)' : undefined }}>
      <ellipse cx="32" cy="77" rx="19" ry="3.5" fill="rgba(0,0,0,0.4)" />
      {!isEnemy && <ellipse cx="22" cy="34" rx="9" ry="14" fill="#2b1d1a" />}
      <path
        d="M17 76 Q18 48 32 45 Q46 48 47 76 Z"
        fill={isEnemy ? '#58525c' : c.main}
        stroke={isEnemy ? '#2a262d' : c.dark}
        strokeWidth="1.5"
      />
      <path d="M24 56 L40 56" stroke={isEnemy ? c.main : '#e8c26a'} strokeWidth="3" />
      {isEnemy ? (
        <g>
          <path d="M14 34 Q14 10 32 9 Q50 10 50 34 Q50 46 32 46 Q14 46 14 34 Z" fill="#46414a" stroke="#2a262d" strokeWidth="1.5" />
          <ellipse cx="33" cy="31" rx="12" ry="10" fill="#1b181d" />
          <circle cx="29" cy="31" r="2" fill={c.light} />
          <circle cx="38" cy="31" r="2" fill={c.light} />
        </g>
      ) : (
        <g>
          <circle cx="32" cy="28" r="16" fill="#f6dcc6" stroke="#c9a68c" strokeWidth="1" />
          <path d="M16 28 Q15 10 32 10 Q49 10 48 28 Q44 18 36 17 Q30 22 22 20 Q18 23 16 28 Z" fill="#2b1d1a" />
          <ellipse cx="36" cy="30" rx="2" ry="3" fill="#2b1d1a" />
          <ellipse cx="43" cy="30" rx="1.8" ry="2.8" fill="#2b1d1a" />
          <path d="M37 37 q3 2 5 0" stroke="#a5534b" strokeWidth="1" fill="none" />
          <circle cx="24" cy="16" r="3" fill={c.main} />
        </g>
      )}
      <Weapon type={weapon} />
    </svg>
  );
}
