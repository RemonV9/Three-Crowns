import type { Appearance } from '../../data/appearances';

// Head parts, drawn in "head space": the face is centred on (0, 0),
// about 72 units wide, chin at y = 42. Chibi and portrait variants place
// the same head with a different transform, so both stay in one style.

export type Expression = 'neutral' | 'happy' | 'angry' | 'sad';

const LINE = '#2a1712';

const CROP = 'M-43 2 C-47 -50 47 -50 43 2 C43 20 37 30 30 36 L-30 36 C-37 30 -43 20 -43 2 Z';

/** Hair behind the head (drawn first). */
export function HairBack({ a }: { a: Appearance }) {
  const { color, shade } = a.hair;
  switch (a.hair.back) {
    case 'crop':
      return <path d={CROP} fill={color} />;
    case 'shortTail':
      return (
        <g>
          <path d="M18 20 C34 34 40 60 34 92 C30 74 24 58 12 44 Z" fill={shade} />
          <path d={CROP} fill={color} />
        </g>
      );
    case 'highTail':
      return (
        <g>
          <path d="M8 -46 C44 -64 66 -24 56 34 C52 64 46 90 34 116 C40 74 40 24 18 -26 Z" fill={color} stroke={shade} strokeWidth="1" />
          <path d="M30 -30 C44 0 46 40 40 80" stroke={shade} strokeWidth="1.6" fill="none" opacity="0.6" />
          <path d={CROP} fill={color} />
        </g>
      );
    case 'twinTails':
      return (
        <g fill={color} stroke={shade} strokeWidth="1">
          <path d="M-34 -26 C-66 -16 -70 36 -52 82 C-50 54 -44 22 -26 -6 Z" />
          <path d="M34 -26 C66 -16 70 36 52 82 C50 54 44 22 26 -6 Z" />
          <path d={CROP} stroke="none" />
        </g>
      );
    case 'braid':
      return <path d={CROP} fill={color} />;
    case 'bob':
      return (
        <path d="M-47 0 C-51 -54 51 -54 47 0 L48 34 C34 42 -34 42 -48 34 Z" fill={color} stroke={shade} strokeWidth="1" />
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

export function Face({ a, uid = 'face' }: { a: Appearance; uid?: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-skin`} cx="45%" cy="40%" r="62%">
          <stop offset="0" stopColor={a.skin} />
          <stop offset="0.72" stopColor={a.skin} />
          <stop offset="1" stopColor={a.skinShade} />
        </radialGradient>
      </defs>
      <path d="M-9 30 L-10 60 L10 60 L9 30 Z" fill={a.skin} />
      <path d="M-9 30 L-9.6 46 Q0 50 9.6 46 L9 30 Z" fill={a.skinShade} opacity="0.75" />
      <ellipse cx="-35" cy="4" rx="5" ry="8" fill={a.skin} stroke={a.skinShade} strokeWidth="1" />
      <ellipse cx="35" cy="4" rx="5" ry="8" fill={a.skin} stroke={a.skinShade} strokeWidth="1" />
      <path
        d={
          a.face === 'round'
            ? 'M-38 -8 C-38 -42 38 -42 38 -8 C38 18 26 36 0 40 C-26 36 -38 18 -38 -8 Z'
            : 'M-36 -8 C-36 -42 36 -42 36 -8 C36 14 24 34 0 42 C-24 34 -36 14 -36 -8 Z'
        }
        fill={`url(#${uid}-skin)`}
        stroke={a.skinShade}
        strokeWidth="1.2"
      />
      <path d="M1 15 L2.6 18.5 L0 19" stroke={a.skinShade} strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** One eye in local coordinates: centre (0, 0), outer corner toward +x. */
function Eye({ a, expression, uid }: { a: Appearance; expression: Expression; uid: string }) {
  const narrow = a.eyes.shape !== 'round';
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
        <ellipse cx="0.5" cy={1.5 + lookDown} rx="6.8" ry={irisRy + 0.6} fill={`url(#${uid}-iris)`} stroke="#120b0a" strokeWidth="0.8" />
        <ellipse cx="0.5" cy={2 + lookDown} rx="2.9" ry="4.2" fill="#0d0706" />
        <path d={`M-4 ${6 + lookDown} Q0.5 ${9.5 + lookDown} 5 ${6 + lookDown}`} stroke="#ffffff" strokeWidth="1.2" fill="none" opacity="0.55" />
        <ellipse cx="3.2" cy={-2.2 + lookDown} rx="2.4" ry="2.8" fill="#fff" />
        <circle cx="-2.4" cy={4.6 + lookDown} r="1.1" fill="#fff" opacity="0.85" />
        <path d="M-14 -16 L14 -16 L14 -4 Q0 -10 -14 -2 Z" fill="#000" opacity="0.08" />
        {expression === 'angry' && <path d="M-14 -1 L14 -9 L14 -16 L-14 -16 Z" fill={a.skin} />}
        {a.eyes.shape === 'sleepy' && expression === 'neutral' && <path d="M-14 0 L14 -2 L14 -16 L-14 -16 Z" fill={a.skin} />}
        {expression === 'sad' && <path d="M-14 -7 L14 -2 L14 -16 L-14 -16 Z" fill={a.skin} />}
      </g>
      {expression === 'angry' ? (
        <path d="M-11 -0.5 L12 -7.5" stroke={lidColor} strokeWidth="2.8" strokeLinecap="round" />
      ) : expression === 'sad' ? (
        <path d="M-11 -6.5 L12 -2.5" stroke={lidColor} strokeWidth="2.6" strokeLinecap="round" />
      ) : a.eyes.shape === 'sleepy' && expression === 'neutral' ? (
        <path d="M-11 0.5 Q1 -3 12 -1.5 L14 -3.5" stroke={lidColor} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <path d={lid} stroke={lidColor} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={narrow ? 'M9 -3.5 L15.5 -7 L12 -1.5 Z' : 'M9 -4.5 L15 -8 L12 -2 Z'} fill={lidColor} />
          <path d={narrow ? 'M-6 -7.5 Q2 -11 9 -7' : 'M-6 -9 Q2 -13 9 -8.5'} stroke={lidColor} strokeWidth="0.8" fill="none" opacity="0.4" />
        </g>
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
      {a.accessories.includes('freckles') && (
        <g fill="#b9704f" opacity="0.6">
          {[-25, -21, -17, 17, 21, 25].map((x, i) => (
            <circle key={x} cx={x} cy={i % 2 ? 15 : 17} r="0.9" />
          ))}
        </g>
      )}
      {a.accessories.includes('ageLines') && (
        <g stroke={a.skinShade} strokeWidth="0.9" fill="none" strokeLinecap="round">
          <path d="M-30 7 L-33 8.5" opacity="0.6" />
          <path d="M30 7 L33 8.5" opacity="0.6" />
          <path d="M-8 21 Q-10 24 -8.5 26.5 M8 21 Q10 24 8.5 26.5" opacity="0.45" />
        </g>
      )}
      <path d="M-34 -14 Q-18 -6 0 -9 Q18 -6 34 -14 L34 -30 L-34 -30 Z" fill={a.skinShade} opacity="0.35" />
      <g transform="translate(15 6) scale(1.08)">
        <Eye a={a} expression={expression} uid={`${uid}-r`} />
        <Brow a={a} expression={expression} />
      </g>
      <g transform="translate(-15 6) scale(-1.08 1.08)">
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
const FRONT: Record<Appearance['hair']['front'], string> = {
  sweptBangs:
    'M-41 8 C-46 -30 -26 -50 0 -50 C28 -50 46 -32 41 8 C39 -4 36 -12 31 -18 L29 -8 C24 -16 18 -20 10 -22 L12 -12 C4 -18 -6 -20 -16 -18 L-14 -10 C-22 -14 -28 -12 -33 -6 L-34 4 Z',
  centerPart:
    'M-42 30 C-48 -22 -30 -50 0 -50 C30 -50 48 -22 42 30 L36 32 C37 10 31 -6 23 -15 C14 -24 6 -30 0 -40 C-6 -30 -14 -24 -23 -15 C-31 -6 -37 10 -36 32 Z',
  slicked:
    'M-40 6 C-44 -36 -24 -52 0 -52 C24 -52 44 -36 40 6 C38 -10 34 -20 26 -26 C14 -32 -14 -32 -26 -26 C-34 -20 -38 -10 -40 6 Z',
  shaggy:
    'M-43 12 C-47 -32 -24 -52 0 -52 C26 -52 47 -32 43 12 L37 -2 L35 8 L29 -10 L23 -1 L18 -16 L11 -5 L6 -20 L-1 -7 L-8 -20 L-14 -5 L-20 -16 L-25 -1 L-30 -10 L-35 8 L-37 -2 Z',
  bluntBangs:
    'M-42 22 C-47 -32 -24 -52 0 -52 C24 -52 47 -32 42 22 L36 22 C36 8 34 -2 32 -10 Q24 -7 16 -10 Q8 -7 0 -10 Q-8 -7 -16 -10 Q-24 -7 -32 -10 C-34 -2 -36 8 -36 22 Z',
  spiky:
    'M-42 10 C-46 -30 -24 -50 0 -50 C26 -50 46 -30 42 10 L36 -6 L30 4 L26 -14 L18 -4 L14 -20 L6 -8 L0 -22 L-6 -8 L-12 -20 L-18 -4 L-24 -16 L-30 2 L-36 -6 Z',
};

/** Fringe and hair in front of the face (drawn after the features). */
export function HairFront({ a }: { a: Appearance }) {
  const { color, shade, highlight } = a.hair;
  const style = a.hair.front;
  return (
    <g>
      {style === 'spiky' && (
        <path
          d="M-40 -22 L-52 -40 L-32 -40 L-34 -62 L-16 -50 L-8 -70 L4 -52 L18 -68 L22 -48 L40 -58 L36 -38 L52 -36 L40 -20 Z"
          fill={color}
          stroke={shade}
          strokeWidth="1"
          strokeLinejoin="round"
        />
      )}
      <path d={FRONT[style]} fill={color} stroke={shade} strokeWidth="1" strokeLinejoin="round" />
      {style === 'slicked' ? (
        <path d="M-20 -40 C-10 -46 10 -46 20 -40 M-28 -32 C-14 -40 14 -40 28 -32" stroke={highlight} strokeWidth="1.6" fill="none" opacity="0.7" />
      ) : (
        <g>
          <path d="M-28 -31 Q-20 -40 -8 -42" stroke={highlight} strokeWidth="4.5" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M8 -42 Q20 -40 28 -31" stroke={highlight} strokeWidth="4.5" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M-20 -38 Q-12 -43 -4 -44" stroke="#ffffff" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.4" />
          <path d="M-6 -48 C-12 -34 -16 -24 -18 -14 M8 -48 C10 -36 12 -26 14 -16 M-22 -42 C-28 -30 -32 -18 -33 -6 M24 -42 C30 -30 32 -18 33 -6" stroke={shade} strokeWidth="1" fill="none" opacity="0.5" />
        </g>
      )}
      {a.accessories.includes('sideLocks') && (
        <g fill={color} stroke={shade} strokeWidth="1">
          <path d="M-38 10 C-42 34 -40 60 -34 78 C-30 60 -30 34 -32 12 Z" />
          <path d="M38 10 C42 34 40 60 34 78 C30 60 30 34 32 12 Z" />
        </g>
      )}
      {a.hair.back === 'braid' && (
        <g fill={color} stroke={shade} strokeWidth="1">
          <path d="M30 14 C40 24 40 34 36 40 Z" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ellipse key={i} cx={36 + i * 1.6} cy={42 + i * 13} rx={7 - i * 0.4} ry="8" />
          ))}
          <path d="M44 112 L40 124 L48 124 Z" fill={a.accent} stroke="none" />
          <rect x="40" y="106" width="9" height="5" rx="1.5" fill={a.accent} stroke="none" />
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
      {a.hair.back === 'highTail' && <rect x="8" y="-52" width="12" height="8" rx="2" fill={a.accent} transform="rotate(-30 14 -48)" />}
      {a.hair.back === 'twinTails' && (
        <g fill={a.accent}>
          <circle cx="-36" cy="-24" r="5" />
          <circle cx="36" cy="-24" r="5" />
        </g>
      )}
      {acc.includes('officialCap') && (
        <g>
          <path d="M-13 -48 L13 -48 L11 -68 Q0 -72 -11 -68 Z" fill="#14161c" stroke="#000" strokeWidth="1" />
          <line x1="-24" y1="-60" x2="24" y2="-60" stroke="#e8c26a" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="0" cy="-60" r="2.6" fill={a.outfit.trim} />
        </g>
      )}
      {acc.includes('plumBlossom') && (
        <g transform="translate(30 -36)">
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-5" rx="4" ry="5" fill={a.accent} stroke="#d9748f" strokeWidth="0.6" transform={`rotate(${r})`} />
          ))}
          <circle r="2.4" fill="#e8c26a" />
          <g transform="translate(-12 6) scale(0.7)">
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} cx="0" cy="-5" rx="4" ry="5" fill="#fff0f4" stroke="#d9748f" strokeWidth="0.6" transform={`rotate(${r})`} />
            ))}
            <circle r="2.4" fill="#e8c26a" />
          </g>
        </g>
      )}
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
