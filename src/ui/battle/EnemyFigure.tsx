import type { Phase, WeaponType } from '../../engine/types';
import { PHASE_COLORS } from '../theme';
import { Weapon } from './UnitFigure';

// Chibi figures for enemies and helpers, on the same 64×80 canvas as the
// old placeholder. Each enemy type has its own look.

type Head = 'hood' | 'hoodMask' | 'hoodHorns' | 'helmet' | 'strawHat' | 'lantern' | 'prophet' | 'jadeHelm' | 'cap' | 'headscarf' | 'captainHat';

interface Look {
  head: Head;
  body: string;
  trim: string;
  scale?: number;
  /** Uncovered face (helpers, soldiers) instead of a shadowed hood. */
  face?: boolean;
}

const LOOKS: Record<string, Look> = {
  ashen_scout: { head: 'hoodMask', body: '#7a747e', trim: '#4f9fd6', scale: 0.92 },
  ashen_raider: { head: 'hood', body: '#6a5a4a', trim: '#3fb68b' },
  ashen_zealot: { head: 'hoodHorns', body: '#4a3a44', trim: '#e0323c' },
  ashen_brute: { head: 'helmet', body: '#5a5560', trim: '#e0a03a', scale: 1.14 },
  ashen_archer: { head: 'strawHat', body: '#6e6a62', trim: '#cfe3f2' },
  ashen_firebrand: { head: 'lantern', body: '#4a4050', trim: '#ff8a3c' },
  grey_prophet: { head: 'prophet', body: '#b9b4ac', trim: '#6d6458', scale: 1.3 },
  jade_guard: { head: 'jadeHelm', body: '#2f7a5a', trim: '#e8c26a', face: true },
  jade_bowman: { head: 'cap', body: '#3fb68b', trim: '#1f6e52', face: true },
  river_pirate: { head: 'headscarf', body: '#2f5f9a', trim: '#e8e2d6', face: true },
  pirate_captain: { head: 'captainHat', body: '#1e3f6f', trim: '#e8c26a', face: true, scale: 1.08 },
  militia: { head: 'strawHat', body: '#8a6a44', trim: '#c9a24a', face: true },
  militia_archer: { head: 'strawHat', body: '#6a8a44', trim: '#c9a24a', face: true },
};

/** Look id for a unit id ('guest_militia_0' → 'militia'). */
export function lookId(unitId: string): string {
  const m = /^guest_(.+)_\d+$/.exec(unitId);
  return m ? m[1]! : unitId;
}

function HeadPart({ look, eye }: { look: Look; eye: string }) {
  const hoodPath = 'M12 34 Q12 6 32 5 Q52 6 52 34 Q52 48 32 48 Q12 48 12 34 Z';
  const shadowFace = (
    <g>
      <ellipse cx="33" cy="31" rx="13" ry="11" fill="#1b181d" />
      <circle cx="28" cy="31" r="2.3" fill={eye} />
      <circle cx="38.5" cy="31" r="2.3" fill={eye} />
    </g>
  );
  const face = (
    <g>
      <ellipse cx="32" cy="31" rx="14" ry="13" fill="#efcfb2" stroke="#b88c6c" strokeWidth="1" />
      <ellipse cx="27" cy="32" rx="2" ry="2.8" fill="#2a1712" />
      <ellipse cx="38" cy="32" rx="2" ry="2.8" fill="#2a1712" />
      <path d="M29 39 q3 1.5 6 0" stroke="#8c3f38" strokeWidth="1.2" fill="none" />
    </g>
  );
  switch (look.head) {
    case 'hood':
      return (
        <g>
          <path d={hoodPath} fill="#46414a" stroke="#2a262d" strokeWidth="1.5" />
          {shadowFace}
          <path d="M18 44 Q32 52 46 44 L44 50 Q32 56 20 50 Z" fill={look.trim} />
        </g>
      );
    case 'hoodMask':
      return (
        <g>
          <path d={hoodPath} fill="#8a858e" stroke="#4a454e" strokeWidth="1.5" />
          {shadowFace}
          <path d="M20 34 Q33 40 46 34 L45 41 Q33 46 21 41 Z" fill={look.trim} />
        </g>
      );
    case 'hoodHorns':
      return (
        <g>
          <path d="M16 14 L10 0 L22 10 Z M48 14 L54 0 L42 10 Z" fill="#d8d2c8" stroke="#6e6656" strokeWidth="1" />
          <path d={hoodPath} fill="#3a2e36" stroke="#1e161c" strokeWidth="1.5" />
          <ellipse cx="33" cy="31" rx="13" ry="11" fill="#e8e2d6" />
          <path d="M24 30 l6 2 M42 30 l-6 2" stroke="#e0323c" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M26 37 L40 37" stroke="#6e6656" strokeWidth="1.2" />
        </g>
      );
    case 'helmet':
      return (
        <g>
          {shadowFace}
          <path d="M12 30 Q12 6 32 6 Q52 6 52 30 L52 36 L44 36 L44 26 L20 26 L20 36 L12 36 Z" fill="#7d7882" stroke="#3a363e" strokeWidth="1.5" />
          <path d="M32 6 L32 26" stroke="#3a363e" strokeWidth="2" />
          <circle cx="32" cy="4" r="3" fill={look.trim} />
        </g>
      );
    case 'strawHat':
      return (
        <g>
          {look.face ? face : <g><path d={hoodPath} fill="#5a565e" />{shadowFace}</g>}
          <path d="M2 22 L32 2 L62 22 Q32 28 2 22 Z" fill="#d9b86a" stroke="#8a6a2a" strokeWidth="1.2" />
          <path d="M14 16 L50 16 M22 10 L42 10" stroke="#b8944a" strokeWidth="0.8" />
          <path d="M6 22 Q32 27 58 22" stroke={look.trim} strokeWidth="2" fill="none" />
        </g>
      );
    case 'lantern':
      return (
        <g>
          <path d={hoodPath} fill="#3e3446" stroke="#1e161c" strokeWidth="1.5" />
          <ellipse cx="33" cy="31" rx="13" ry="11" fill="#1b181d" />
          <circle cx="28" cy="31" r="2.3" fill="#ff8a3c" />
          <circle cx="38.5" cy="31" r="2.3" fill="#ff8a3c" />
          <line x1="50" y1="12" x2="58" y2="4" stroke="#4a2e18" strokeWidth="1.5" />
          <ellipse cx="58" cy="10" rx="4" ry="6" fill="#ff8a3c" stroke="#8a2a10" />
          <circle cx="58" cy="10" r="9" fill="#ffb347" opacity="0.25" />
        </g>
      );
    case 'prophet':
      return (
        <g>
          <path d="M10 36 Q8 4 32 2 Q56 4 54 36 Q54 50 32 50 Q10 50 10 36 Z" fill="#cfc9be" stroke="#7a7268" strokeWidth="1.5" />
          <ellipse cx="32" cy="30" rx="13" ry="15" fill="#f4f0e8" stroke="#9a9286" strokeWidth="1" />
          <path d="M24 28 Q28 26 30 29 M34 29 Q36 26 40 28" stroke="#3a3630" strokeWidth="1.6" fill="none" />
          <path d="M30 38 L34 38" stroke="#9a9286" strokeWidth="1" />
          <path d="M32 14 L32 20 M29 17 L35 17" stroke="#9a9286" strokeWidth="1" />
        </g>
      );
    case 'jadeHelm':
      return (
        <g>
          {face}
          <path d="M16 28 Q16 10 32 9 Q48 10 48 28 L44 28 Q42 18 32 18 Q22 18 20 28 Z" fill="#2f7a5a" stroke="#1f4a3a" strokeWidth="1.2" />
          <path d="M32 9 Q38 -2 46 2 Q38 4 34 10 Z" fill="#c0392b" />
          <rect x="26" y="15" width="12" height="4" rx="1" fill={look.trim} />
        </g>
      );
    case 'cap':
      return (
        <g>
          {face}
          <path d="M17 24 Q17 12 32 11 Q47 12 47 24 Z" fill={look.trim} stroke="#143a2a" strokeWidth="1" />
          <path d="M46 22 L54 24 L46 26 Z" fill={look.trim} />
        </g>
      );
    case 'headscarf':
      return (
        <g>
          {face}
          <path d="M17 26 Q16 11 32 11 Q48 11 47 26 Q40 20 32 20 Q24 20 17 26 Z" fill="#c0392b" stroke="#7a1a14" strokeWidth="1" />
          <path d="M46 22 L56 30 L52 32 L46 26 Z" fill="#c0392b" />
        </g>
      );
    case 'captainHat':
      return (
        <g>
          {face}
          <path d="M6 22 Q32 8 58 22 Q32 26 6 22 Z" fill="#1a1a24" stroke="#000" strokeWidth="1" />
          <path d="M18 20 Q32 2 46 20 Z" fill="#1a1a24" />
          <path d="M8 22 Q32 26 56 22" stroke={look.trim} strokeWidth="1.6" fill="none" />
          <path d="M28 6 C26 0 34 -2 38 4" stroke="#e8e2d6" strokeWidth="3" fill="none" />
        </g>
      );
  }
}

interface Props {
  look: string;
  phase: Phase;
  weapon: WeaponType;
  /** Enemies face left. */
  mirrored?: boolean;
}

export function EnemyFigure({ look: lookKey, phase, weapon, mirrored = true }: Props) {
  const look = LOOKS[lookId(lookKey)] ?? { head: 'hood', body: '#58525c', trim: PHASE_COLORS[phase].main };
  const s = look.scale ?? 1;
  const eye = PHASE_COLORS[phase].light;
  return (
    <svg viewBox="0 0 64 80" className="unit-figure art-chibi" style={{ transform: mirrored ? 'scaleX(-1)' : undefined, overflow: 'visible' }}>
      <ellipse cx="32" cy="77" rx={19 * s} ry="3.5" fill="rgba(0,0,0,0.4)" />
      <g transform={`translate(32 78) scale(${s}) translate(-32 -78)`}>
        <rect x="24" y="70" width="6" height="8" rx="2" fill="#2a1a14" />
        <rect x="34" y="70" width="6" height="8" rx="2" fill="#2a1a14" />
        <path d="M17 74 Q18 48 32 46 Q46 48 47 74 Z" fill={look.body} stroke="rgba(0,0,0,0.45)" strokeWidth="1.5" />
        <path d="M24 46 L32 58 L40 46" fill="none" stroke={look.trim} strokeWidth="2" />
        <path d="M21 60 L43 60" stroke={look.trim} strokeWidth="3" />
        <circle cx="47" cy="58" r="3.5" fill={look.face ? '#efcfb2' : '#3a363e'} />
        <HeadPart look={look} eye={eye} />
        {look.head === 'prophet' ? (
          <g>
            <line x1="50" y1="76" x2="54" y2="10" stroke="#5a4a3a" strokeWidth="2.5" />
            <circle cx="54" cy="8" r="5" fill="#d8d2c8" stroke="#7a7268" />
            <circle cx="54" cy="8" r="10" fill="#d8d2c8" opacity="0.3" />
          </g>
        ) : (
          <Weapon type={weapon} />
        )}
      </g>
    </svg>
  );
}
