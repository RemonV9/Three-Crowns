import type { Appearance } from '../../data/appearances';

// Head parts, drawn in "head space": the face is centred on (0, 0),
// about 72 units wide, chin at y = 42. Chibi and portrait variants place
// the same head with a different transform, so both stay in one style.

export type Expression = 'neutral' | 'happy' | 'angry' | 'sad';

const LINE = '#2a1712';

/** Hair behind the head (drawn first). */
export function HairBack({ a }: { a: Appearance }) {
  const { color, shade } = a.hair;
  switch (a.hair.back) {
    case 'shortTail':
      return (
        <g>
          {/* tail behind the neck */}
          <path d="M18 20 C34 34 40 60 34 92 C30 74 24 58 12 44 Z" fill={shade} />
          <path d="M-44 2 C-48 -50 48 -50 44 2 C44 22 38 34 30 40 L-30 40 C-38 34 -44 22 -44 2 Z" fill={color} />
        </g>
      );
    case 'longFlowing':
      return (
        <g>
          <path
            d="M-46 0 C-52 -54 52 -54 46 0 C50 40 58 84 54 134 C40 140 -40 140 -54 134 C-58 84 -50 40 -46 0 Z"
            fill={color}
          />
          <path d="M-40 40 C-44 80 -46 110 -44 130 M40 40 C44 80 46 110 44 130" stroke={shade} strokeWidth="2" fill="none" opacity="0.6" />
        </g>
      );
  }
}

/** Accessories that sit behind the head (bun). */
export function HeadBack({ a }: { a: Appearance }) {
  return (
    <g>
      {a.accessories.includes('bun') && (
        <g>
          <ellipse cx="4" cy="-50" rx="22" ry="15" fill={a.hair.color} />
          <path d="M-12 -54 C-4 -62 10 -62 20 -54" stroke={a.hair.highlight} strokeWidth="2" fill="none" opacity="0.7" />
        </g>
      )}
    </g>
  );
}

export function Face({ a }: { a: Appearance }) {
  return (
    <g>
      <path d="M-9 30 L-10 60 L10 60 L9 30 Z" fill={a.skin} />
      <path d="M-9 30 L-9.6 46 Q0 50 9.6 46 L9 30 Z" fill={a.skinShade} opacity="0.75" />
      <ellipse cx="-35" cy="4" rx="5" ry="8" fill={a.skin} stroke={a.skinShade} strokeWidth="1" />
      <ellipse cx="35" cy="4" rx="5" ry="8" fill={a.skin} stroke={a.skinShade} strokeWidth="1" />
      <path
        d="M-36 -8 C-36 -42 36 -42 36 -8 C36 14 24 34 0 42 C-24 34 -36 14 -36 -8 Z"
        fill={a.skin}
        stroke={a.skinShade}
        strokeWidth="1.2"
      />
      <path d="M1 15 L2.6 18.5 L0 19" stroke={a.skinShade} strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** One eye in local coordinates: centre (0, 0), outer corner toward +x. */
function Eye({ a, expression, uid }: { a: Appearance; expression: Expression; uid: string }) {
  const narrow = a.eyes.shape === 'narrow';
  const lidColor = LINE;

  if (expression === 'happy') {
    return (
      <path d="M-9 3 Q0 -7 10 2" stroke={lidColor} strokeWidth="2.8" fill="none" strokeLinecap="round" />
    );
  }

  const sclera = narrow
    ? 'M-10 1 Q-1 -8 11 -2 Q7 8 -1 8 Q-8 7 -10 1 Z'
    : 'M-9 0 Q0 -10 10 -2 Q7 10 -1 10 Q-8 8 -9 0 Z';
  const lid = narrow ? 'M-11 1.5 Q-1 -9 11 -2.5 L14 -5.5' : 'M-10 1 Q-1 -11 11 -3 L13.5 -6';
  const lookDown = expression === 'sad' ? 2 : 0;
  const irisRy = narrow ? 7.5 : 8.5;

  return (
    <g>
      <defs>
        <clipPath id={`${uid}-clip`}>
          <path d={sclera} />
        </clipPath>
        <linearGradient id={`${uid}-iris`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120b0a" />
          <stop offset="0.55" stopColor={a.eyes.color} />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <path d={sclera} fill="#fffaf4" />
      <g clipPath={`url(#${uid}-clip)`}>
        <ellipse cx="0.5" cy={1.5 + lookDown} rx="6.2" ry={irisRy} fill={`url(#${uid}-iris)`} />
        <ellipse cx="0.5" cy={2 + lookDown} rx="2.8" ry="4" fill="#0d0706" />
        <circle cx="3" cy={-2 + lookDown} r="2.2" fill="#fff" />
        <circle cx="-2" cy={5 + lookDown} r="1" fill="#fff" opacity="0.8" />
        {expression === 'angry' && <path d="M-14 -1 L14 -9 L14 -16 L-14 -16 Z" fill={a.skin} />}
        {expression === 'sad' && <path d="M-14 -7 L14 -2 L14 -16 L-14 -16 Z" fill={a.skin} />}
      </g>
      {expression === 'angry' ? (
        <path d="M-11 -0.5 L12 -7.5" stroke={lidColor} strokeWidth="2.8" strokeLinecap="round" />
      ) : expression === 'sad' ? (
        <path d="M-11 -6.5 L12 -2.5" stroke={lidColor} strokeWidth="2.6" strokeLinecap="round" />
      ) : (
        <path d={lid} stroke={lidColor} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {a.makeup && <path d="M8 -3 L15 -6" stroke={a.makeup} strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />}
      <path d="M-5 8.5 Q1 10.5 6 7.5" stroke={lidColor} strokeWidth="0.8" fill="none" opacity="0.45" />
    </g>
  );
}

function Brow({ a, expression }: { a: Appearance; expression: Expression }) {
  const w = a.brows === 'strong' ? 3.2 : 2;
  const d =
    expression === 'angry'
      ? 'M-9 -9 L10 -16'
      : expression === 'sad'
        ? 'M-9 -18 Q2 -16 10 -11'
        : expression === 'happy'
          ? 'M-9 -16 Q0 -21 10 -16'
          : a.brows === 'strong'
            ? 'M-9 -13 Q1 -17 10 -14'
            : 'M-8 -14 Q1 -18 10 -14';
  return <path d={d} stroke={a.hair.shade} strokeWidth={w} fill="none" strokeLinecap="round" />;
}

function Mouth({ a, expression }: { a: Appearance; expression: Expression }) {
  const lip = a.makeup ?? '#8c3f38';
  switch (expression) {
    case 'happy':
      return (
        <g>
          <path d="M-7 24 Q0 25 7 24 Q6 33 0 33 Q-6 33 -7 24 Z" fill="#7a2531" />
          <ellipse cx="0" cy="30.5" rx="3.6" ry="1.8" fill="#e5767e" />
        </g>
      );
    case 'angry':
      return (
        <g>
          <path d="M-6 26 L6 26 L5 30.5 L-5 30.5 Z" fill="#5a1a22" />
          <path d="M-5.6 26.8 L5.6 26.8" stroke="#fff" strokeWidth="1.4" />
        </g>
      );
    case 'sad':
      return <path d="M-5 29.5 Q0 25.5 5 29.5" stroke={lip} strokeWidth="1.5" fill="none" strokeLinecap="round" />;
    default:
      return <path d="M-4.5 26.5 Q0 28.5 4.5 26.5" stroke={lip} strokeWidth="1.5" fill="none" strokeLinecap="round" />;
  }
}

export function Features({ a, expression, uid }: { a: Appearance; expression: Expression; uid: string }) {
  const blush = expression === 'happy' ? 0.5 : 0.22;
  return (
    <g>
      <ellipse cx="-21" cy="18" rx="6" ry="2.8" fill="#ff7f86" opacity={blush} />
      <ellipse cx="21" cy="18" rx="6" ry="2.8" fill="#ff7f86" opacity={blush} />
      {a.accessories.includes('ageLines') && (
        <g stroke={a.skinShade} strokeWidth="0.9" fill="none" strokeLinecap="round">
          <path d="M-30 7 L-33 8.5" opacity="0.6" />
          <path d="M30 7 L33 8.5" opacity="0.6" />
          <path d="M-8 21 Q-10 24 -8.5 26.5 M8 21 Q10 24 8.5 26.5" opacity="0.45" />
        </g>
      )}
      <g transform="translate(15 6)">
        <Eye a={a} expression={expression} uid={`${uid}-r`} />
        <Brow a={a} expression={expression} />
      </g>
      <g transform="translate(-15 6) scale(-1 1)">
        <Eye a={a} expression={expression} uid={`${uid}-l`} />
        <Brow a={a} expression={expression} />
      </g>
      {a.accessories.includes('scar') && (
        <path d="M-27 -14 L-17 6" stroke="#b87562" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
      )}
      <Mouth a={a} expression={expression} />
      {expression === 'sad' && <path d="M-22 15 Q-25 21 -22 23 Q-19 21 -22 15 Z" fill="#9fd8ff" stroke="#5aa8d8" strokeWidth="0.6" />}
    </g>
  );
}

/** Fringe and hair in front of the face (drawn after the features). */
export function HairFront({ a }: { a: Appearance }) {
  const { color, shade, highlight } = a.hair;
  const front =
    a.hair.front === 'sweptBangs'
      ? 'M-41 8 C-46 -30 -26 -50 0 -50 C28 -50 46 -32 41 8 C39 -4 36 -12 31 -18 L29 -8 C24 -16 18 -20 10 -22 L12 -12 C4 -18 -6 -20 -16 -18 L-14 -10 C-22 -14 -28 -12 -33 -6 L-34 4 Z'
      : 'M-42 30 C-48 -22 -30 -50 0 -50 C30 -50 48 -22 42 30 L36 32 C37 10 31 -6 23 -15 C14 -24 6 -30 0 -40 C-6 -30 -14 -24 -23 -15 C-31 -6 -37 10 -36 32 Z';
  return (
    <g>
      <path d={front} fill={color} stroke={shade} strokeWidth="1" strokeLinejoin="round" />
      <path d="M-26 -38 C-12 -46 12 -46 26 -38" stroke={highlight} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.8" />
      {a.accessories.includes('sideLocks') && (
        <g fill={color} stroke={shade} strokeWidth="1">
          <path d="M-38 10 C-42 34 -40 60 -34 78 C-30 60 -30 34 -32 12 Z" />
          <path d="M38 10 C42 34 40 60 34 78 C30 60 30 34 32 12 Z" />
        </g>
      )}
    </g>
  );
}

/** Accessories on top of everything on the head. */
export function HeadFront({ a }: { a: Appearance }) {
  const acc = a.accessories;
  return (
    <g>
      {acc.includes('headband') && (
        <g>
          <path d="M-40 -6 Q0 -24 40 -6" stroke={a.accent} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M-40 -6 Q0 -24 40 -6" stroke="#000" strokeWidth="6" fill="none" opacity="0.12" strokeDasharray="1 7" />
          <path d="M38 -6 C46 0 50 10 48 18 L44 8 L42 18 C42 8 40 2 36 -2 Z" fill={a.accent} />
        </g>
      )}
      {acc.includes('hairpin') && (
        <g>
          <line x1="-8" y1="-46" x2="34" y2="-64" stroke="#e8c26a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="30" cy="-62" r="4.5" fill="#e8c26a" stroke="#9c7f3c" strokeWidth="1" />
          <circle cx="30" cy="-62" r="2" fill={a.accent} />
          <path d="M30 -58 C31 -46 34 -38 36 -30 L32 -30 C30 -40 29 -48 29 -58 Z" fill={a.accent} />
          <circle cx="34" cy="-30" r="2.4" fill="#e8c26a" />
        </g>
      )}
      {acc.includes('earrings') && (
        <g fill="#e8c26a">
          <circle cx="-36" cy="12" r="1.8" />
          <path d="M-36 14 L-38 21 L-34 21 Z" fill={a.accent} />
          <circle cx="36" cy="12" r="1.8" />
          <path d="M36 14 L34 21 L38 21 Z" fill={a.accent} />
        </g>
      )}
    </g>
  );
}
