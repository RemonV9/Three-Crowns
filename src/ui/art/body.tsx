import type { Appearance } from '../../data/appearances';
import type { WeaponType } from '../../engine/types';
import { Weapon } from '../battle/UnitFigure';

const LEG = '#2a1a14';

/** Chibi body on a 100×130 canvas (head sits at 50,44). */
export function ChibiBody({ a }: { a: Appearance }) {
  const o = a.outfit;
  const sx = a.build === 'broad' ? 1.12 : a.build === 'petite' ? 0.9 : 0.95;
  const acc = a.accessories;
  return (
    <g transform={`translate(50 0) scale(${sx} 1) translate(-50 0)`}>
      {o.style === 'armor' ? (
        <g>
          <rect x="38" y="112" width="8" height="12" rx="2" fill={LEG} />
          <rect x="54" y="112" width="8" height="12" rx="2" fill={LEG} />
          <path d="M33 74 Q50 68 67 74 L68 100 L32 100 Z" fill={o.main} stroke={o.second} strokeWidth="1.2" />
          <path d="M44 72 L50 81 L56 72 Z" fill={o.inner} />
          <path d="M36 84 H64 M35 91 H65" stroke={o.second} strokeWidth="1" opacity="0.6" />
          <path d="M31 100 L69 100 L71 115 L29 115 Z" fill={o.second} />
          <path d="M38 101 V114 M50 101 V115 M62 101 V114" stroke={o.trim} strokeWidth="0.8" opacity="0.7" />
          <rect x="31" y="97" width="38" height="5" rx="1.5" fill={o.trim} />
          <ellipse cx="31" cy="78" rx="8" ry="6" fill={o.main} stroke={o.trim} strokeWidth="1.2" />
          <ellipse cx="69" cy="78" rx="8" ry="6" fill={o.main} stroke={o.trim} strokeWidth="1.2" />
          <circle cx="28" cy="98" r="4.2" fill={a.skin} stroke={a.skinShade} strokeWidth="0.8" />
          <circle cx="72" cy="97" r="4.2" fill={a.skin} stroke={a.skinShade} strokeWidth="0.8" />
        </g>
      ) : (
        <g>
          <ellipse cx="43" cy="123" rx="5" ry="2.6" fill={LEG} />
          <ellipse cx="57" cy="123" rx="5" ry="2.6" fill={LEG} />
          <path d="M38 73 Q50 69 62 73 L70 121 L30 121 Z" fill={o.main} stroke={o.second} strokeWidth="1.2" />
          <path d="M30 121 L70 121" stroke={o.trim} strokeWidth="2" />
          <path d="M44 72 L50 84 L56 72 Z" fill={o.inner} />
          <path d="M44 72 L51 86 M56 72 L48 84" stroke={o.trim} strokeWidth="1.6" />
          <rect x="37" y="89" width="26" height="6" rx="1.5" fill={o.second} />
          <path d="M37 89 H63 M37 95 H63" stroke={o.trim} strokeWidth="0.8" />
          <path d="M38 74 C27 78 21 96 25 110 L39 105 Z" fill={o.main} stroke={o.second} strokeWidth="1" />
          <path d="M62 74 C73 78 79 96 75 110 L61 105 Z" fill={o.main} stroke={o.second} strokeWidth="1" />
          <path d="M25 110 L39 105 M75 110 L61 105" stroke={o.trim} strokeWidth="1.6" />
          <circle cx="72" cy="100" r="3.8" fill={a.skin} stroke={a.skinShade} strokeWidth="0.8" />
        </g>
      )}
      {acc.includes('featherCollar') && (
        <path
          d="M30 76 L34 70 L37 77 L41 70 L44 77 L48 70 L50 77 L52 70 L56 77 L59 70 L63 77 L66 70 L70 76 L66 86 L58 80 L50 84 L42 80 L34 86 Z"
          fill="#0c0d12"
          stroke="#3f5288"
          strokeWidth="0.8"
        />
      )}
      {acc.includes('scarf') && (
        <g fill={a.accent}>
          <path d="M40 70 Q50 76 60 70 L61 76 Q50 82 39 76 Z" />
          <path d="M56 76 L64 92 L58 92 L53 79 Z" />
        </g>
      )}
    </g>
  );
}

/** Weapon held in the chibi's right hand. */
export function ChibiWeapon({ weapon }: { weapon: WeaponType }) {
  return (
    <g transform="translate(14.5 28) scale(1.25)">
      <Weapon type={weapon} />
    </g>
  );
}

/** Bust (shoulders and chest) on a 200×220 canvas (head sits at 100,96). */
export function Bust({ a }: { a: Appearance }) {
  return (
    <g>
      <defs>
        <linearGradient id="bust-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="0.3" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id="bust-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <BustOutfit a={a} />
      <path d="M36 220 C36 180 58 160 100 156 C142 160 164 180 164 220 Z" fill="url(#bust-shade)" pointerEvents="none" />
      <path d="M40 220 C40 182 62 162 100 158 C138 162 160 182 160 220 Z" fill="url(#bust-light)" pointerEvents="none" />
      <ellipse cx="100" cy="158" rx="24" ry="7" fill="#000" opacity="0.18" />
      {a.accessories.includes('featherCollar') && (
        <path
          d="M30 196 L40 172 L50 186 L58 160 L70 178 L80 152 L90 172 L100 150 L110 172 L120 152 L130 178 L142 160 L150 186 L160 172 L170 196 L150 190 L130 200 L100 192 L70 200 L50 190 Z"
          fill="#0c0d12"
          stroke="#3f5288"
          strokeWidth="1.4"
        />
      )}
      {a.accessories.includes('scarf') && (
        <g fill={a.accent} stroke="#7a1218" strokeWidth="1">
          <path d="M74 148 Q100 166 126 148 L130 162 Q100 182 70 162 Z" />
          <path d="M112 166 L132 214 L118 216 L104 172 Z" />
        </g>
      )}
    </g>
  );
}

function BustOutfit({ a }: { a: Appearance }) {
  const o = a.outfit;
  const w = a.build === 'petite' ? 0.88 : a.build === 'broad' ? 1.06 : 1;
  if (o.style === 'armor') {
    return (
      <g transform={`translate(100 0) scale(${w} 1) translate(-100 0)`}>
        <path d="M28 220 C28 178 50 158 100 154 C150 158 172 178 172 220 Z" fill={o.second} />
        <path d="M82 150 L100 178 L118 150 Z" fill={o.inner} />
        <path d="M56 178 C70 168 130 168 144 178 L148 220 L52 220 Z" fill={o.main} stroke={o.trim} strokeWidth="1.5" />
        {[188, 198, 208].map((y) => (
          <path key={y} d={`M54 ${y} C76 ${y - 6} 124 ${y - 6} 146 ${y}`} stroke={o.second} strokeWidth="1.2" fill="none" opacity="0.6" />
        ))}
        <path d="M24 200 C20 170 44 154 72 158 C68 176 54 194 24 200 Z" fill={o.main} stroke={o.trim} strokeWidth="2" />
        <path d="M176 200 C180 170 156 154 128 158 C132 176 146 194 176 200 Z" fill={o.main} stroke={o.trim} strokeWidth="2" />
        <circle cx="100" cy="186" r="6" fill={o.trim} stroke={o.second} strokeWidth="1.2" />
      </g>
    );
  }
  return (
    <g transform={`translate(100 0) scale(${w} 1) translate(-100 0)`}>
      <path d="M38 220 C38 182 62 160 100 156 C138 160 162 182 162 220 Z" fill={o.main} stroke={o.second} strokeWidth="1.2" />
      <path d="M84 152 L100 198 L116 152 Z" fill={o.inner} />
      <path d="M78 150 L87 150 L104 196 L98 206 Z" fill={o.second} stroke={o.trim} strokeWidth="1.4" />
      <path d="M122 150 L113 150 L96 200 L102 208 Z" fill={o.second} stroke={o.trim} strokeWidth="1.4" />
      <path d="M58 186 C64 196 66 208 64 220 M142 186 C136 196 134 208 136 220" stroke={o.second} strokeWidth="1.4" fill="none" opacity="0.7" />
    </g>
  );
}

/** Props behind the bust (shield on the back). */
export function BustPropBack({ weapon, a }: { weapon: WeaponType; a: Appearance }) {
  if (weapon === 'halberd' || weapon === 'cavalry') {
    return (
      <g>
        <line x1="150" y1="230" x2="182" y2="6" stroke={weapon === 'halberd' ? '#7a5a32' : '#4a3426'} strokeWidth="6" strokeLinecap="round" />
        {weapon === 'halberd' ? (
          <g>
            <path d="M181 14 Q210 30 192 62 Q194 38 178 32 Z" fill="#dfe5ea" stroke="#8b98a3" strokeWidth="1.2" />
            <path d="M182 0 L187 18 L177 17 Z" fill="#dfe5ea" />
          </g>
        ) : (
          <g>
            <path d="M182 -6 L190 20 L176 18 Z" fill="#e8eef2" stroke="#8b98a3" strokeWidth="1" />
            <path d="M178 26 q10 8 3 20 q-5 -8 -9 -10 z" fill={a.accent} />
          </g>
        )}
      </g>
    );
  }
  if (weapon === 'crossbow') {
    return (
      <g transform="translate(44 150) rotate(-35)">
        <rect x="-8" y="-60" width="10" height="90" rx="3" fill="#6b4a2e" stroke="#3a2a1e" strokeWidth="1.2" />
        <path d="M-44 -48 Q-3 -70 38 -48" fill="none" stroke="#3a2a1e" strokeWidth="5" strokeLinecap="round" />
        <line x1="-44" y1="-48" x2="38" y2="-48" stroke="#ddd" strokeWidth="1.2" />
      </g>
    );
  }
  if (weapon !== 'shield') return null;
  return (
    <g>
      <circle cx="166" cy="160" r="40" fill="#9a6a2c" stroke="#5a3a14" strokeWidth="3" />
      <circle cx="166" cy="160" r="30" fill="none" stroke={a.outfit.trim} strokeWidth="2" opacity="0.8" />
      <circle cx="166" cy="160" r="8" fill={a.outfit.trim} stroke="#5a3a14" strokeWidth="1.5" />
    </g>
  );
}

/** Props in front of the bust (a strategist's fan). */
export function BustPropFront({ weapon, a }: { weapon: WeaponType; a: Appearance }) {
  if (weapon !== 'strategist') return null;
  return (
    <g transform="translate(150 196) rotate(-30)">
      <path d="M0 0 L-30 -58 A64 64 0 0 1 30 -58 Z" fill="#fbf5e8" stroke="#9c7f3c" strokeWidth="1.5" />
      {[-24, -12, 0, 12, 24].map((x) => (
        <line key={x} x1="0" y1="0" x2={x} y2="-58" stroke="#d8c7a6" strokeWidth="1" />
      ))}
      <path d="M-30 -58 A64 64 0 0 1 30 -58 L26 -50 A56 56 0 0 0 -26 -50 Z" fill={a.accent} />
      <rect x="-4" y="-4" width="8" height="18" rx="2" fill="#6b4a2e" />
      <ellipse cx="0" cy="6" rx="9" ry="7" fill={a.skin} stroke={a.skinShade} strokeWidth="1" />
    </g>
  );
}
