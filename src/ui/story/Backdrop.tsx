import type { Place } from '../../data/dialogue';

/** Painted backgrounds for story scenes (16:9, sliced to fill the screen). */
export function Backdrop({ place }: { place: Place }) {
  const night = place === 'night' || place === 'wall';
  return (
    <svg className="scene-backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="sb-sky" x1="0" y1="0" x2="0" y2="1">
          {night ? (
            <>
              <stop offset="0" stopColor="#0f1838" />
              <stop offset="1" stopColor="#3a3a6a" />
            </>
          ) : place === 'palace' ? (
            <>
              <stop offset="0" stopColor="#f0a060" />
              <stop offset="1" stopColor="#ffe0b0" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#6ab4ee" />
              <stop offset="1" stopColor="#dff2ff" />
            </>
          )}
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#sb-sky)" />
      {night && (
        <g>
          <circle cx="1040" cy="130" r="52" fill="#fff6d8" />
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={(i * 211) % 1280} cy={(i * 97) % 300} r={1 + (i % 3) * 0.6} fill="#fff" opacity="0.7" />
          ))}
        </g>
      )}
      {place === 'town' && (
        <g>
          <path d="M0 360 L120 300 L260 340 L420 280 L600 330 L800 290 L980 340 L1140 300 L1280 330 V720 H0 Z" fill="#9cc4a0" />
          {[80, 330, 620, 900, 1150].map((x, i) => (
            <g key={x} transform={`translate(${x} ${420 + (i % 2) * 20})`}>
              <rect x="-90" y="-60" width="180" height="120" fill="#efe6d2" stroke="#6b4a2b" strokeWidth="3" />
              <path d="M-120 -56 Q0 -130 120 -56 Z" fill="#b0342c" stroke="#6b1218" strokeWidth="3" />
              <rect x="-20" y="0" width="40" height="60" fill="#6b4a2b" />
            </g>
          ))}
          <rect y="560" width="1280" height="160" fill="#d9b77c" />
        </g>
      )}
      {place === 'wall' && (
        <g>
          <rect y="430" width="1280" height="290" fill="#5a5a6a" />
          {Array.from({ length: 17 }, (_, i) => (
            <rect key={i} x={i * 80} y="400" width="50" height="40" fill="#5a5a6a" />
          ))}
          <path d="M0 470 H1280 M0 540 H1280 M0 610 H1280" stroke="#44445a" strokeWidth="3" />
          {[260, 980].map((x) => (
            <g key={x}>
              <circle cx={x} cy="380" r="40" fill="#ffb347" opacity="0.18" />
              <rect x={x - 10} y="360" width="20" height="28" rx="6" fill="#ff8a3c" />
            </g>
          ))}
        </g>
      )}
      {place === 'riverside' && (
        <g>
          <path d="M0 380 Q320 340 640 370 T1280 360 V720 H0 Z" fill="#7fb06a" />
          <path d="M0 470 Q320 440 640 470 T1280 460 V600 Q960 620 640 600 T0 610 Z" fill="#4f9fd6" />
          <path d="M100 500 h120 M500 530 h160 M900 500 h140" stroke="#bfe6ff" strokeWidth="4" strokeLinecap="round" />
          {[60, 1180].map((x) => (
            <path key={x} d={`M${x} 620 q10 -60 0 -120 M${x + 20} 620 q-6 -50 6 -100`} stroke="#3a6a2a" strokeWidth="4" fill="none" />
          ))}
        </g>
      )}
      {place === 'night' && (
        <g>
          <rect y="460" width="1280" height="260" fill="#23233a" />
          {[160, 520, 860, 1160].map((x) => (
            <g key={x} transform={`translate(${x} 440)`}>
              <rect x="-70" y="-50" width="140" height="90" fill="#2e2e4a" />
              <path d="M-95 -46 Q0 -100 95 -46 Z" fill="#3a2030" />
              <rect x="-14" y="-20" width="28" height="30" fill="#ffcf7a" opacity="0.8" />
            </g>
          ))}
        </g>
      )}
      {place === 'palace' && (
        <g>
          <path d="M0 420 H1280 V720 H0 Z" fill="#b5ab9a" />
          <g fill="#6d6458" opacity="0.85">
            <rect x="420" y="250" width="440" height="180" />
            <path d="M360 260 Q640 150 920 260 Z" />
            <rect x="520" y="140" width="240" height="120" />
            <path d="M480 150 Q640 70 800 150 Z" />
            <path d="M700 90 l60 -30 l20 50 z" fill="#4a4238" />
          </g>
          <path d="M0 600 Q320 570 640 600 T1280 590 V720 H0 Z" fill="#8c8378" />
        </g>
      )}
      {place === 'plumTree' && (
        <g>
          <rect y="480" width="1280" height="240" fill="#8cc25a" />
          <path d="M300 720 C320 560 280 460 340 380 C380 330 360 260 420 220" stroke="#5a3a22" strokeWidth="34" fill="none" strokeLinecap="round" />
          <path d="M360 340 C440 320 500 280 560 300 M330 430 C260 400 200 410 160 380" stroke="#5a3a22" strokeWidth="18" fill="none" strokeLinecap="round" />
          {Array.from({ length: 70 }, (_, i) => (
            <circle
              key={i}
              cx={180 + ((i * 53) % 440)}
              cy={180 + ((i * 37) % 260)}
              r={10 + (i % 4) * 4}
              fill={i % 3 ? '#f7b6c8' : '#fff0f4'}
              opacity="0.9"
            />
          ))}
        </g>
      )}
    </svg>
  );
}
