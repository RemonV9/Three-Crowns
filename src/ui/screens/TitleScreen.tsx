import { useState } from 'react';
import { strings } from '../../data/strings';

interface Props {
  hasSave: boolean;
  notice: string | null;
  onContinue: () => void;
  onNewGame: () => void;
}

const PETALS = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 37) % 100,
  delay: -((i * 1.7) % 12),
  dur: 9 + ((i * 2.3) % 6),
  size: 0.7 + ((i * 7) % 5) / 10,
}));

/** A bright painted landscape: sky, mountains, the old palace on its hill and a blossom branch. */
function TitleBackdrop() {
  return (
    <svg className="title-backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="tt-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fa8e6" />
          <stop offset="0.55" stopColor="#b9dcf2" />
          <stop offset="0.8" stopColor="#ffe6c4" />
        </linearGradient>
        <radialGradient id="tt-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff8e0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff8e0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tt-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#tt-sky)" />
      <circle cx="980" cy="210" r="190" fill="url(#tt-sun)" />
      <g className="tt-clouds" fill="#ffffff" opacity="0.85">
        <path d="M120 150 q30 -40 80 -20 q30 -30 70 0 q40 -5 40 25 z" />
        <path d="M760 90 q24 -30 64 -14 q26 -24 56 0 q32 -4 32 20 z" />
        <path d="M1040 300 q20 -26 54 -12 q22 -20 48 0 q28 -3 28 18 z" />
      </g>
      <path d="M0 430 L90 330 L170 380 L280 250 L390 360 L470 310 L560 390 L640 320 L760 410 L860 300 L960 370 L1080 260 L1180 350 L1280 300 V720 H0 Z" fill="#9db6d8" />
      <path d="M280 250 L250 284 L268 280 L282 292 L300 276 L312 278 Z M1080 260 L1052 292 L1070 288 L1084 298 L1100 284 L1112 290 Z" fill="#f4f8ff" />
      <rect y="300" width="1280" height="200" fill="url(#tt-mist)" />
      <path d="M0 500 L120 440 L240 470 L380 410 L520 470 L700 430 L860 480 L1000 430 L1140 470 L1280 440 V720 H0 Z" fill="#7fae8c" />
      {/* The old palace on its hill */}
      <g transform="translate(1060 380) scale(0.9)">
        <path d="M-200 140 Q-80 20 0 30 Q90 20 220 140 Z" fill="#6f9f6a" />
        <rect x="-70" y="-6" width="140" height="40" fill="#e9dfcc" stroke="#6a5a4a" />
        <path d="M-100 -6 L100 -6 L76 -34 L-76 -34 Z" fill="#3e4a5e" />
        <path d="M-106 -4 l-8 -10 l14 4 z M106 -4 l8 -10 l-14 4 z" fill="#3e4a5e" />
        <rect x="-40" y="-60" width="80" height="26" fill="#efe6d2" stroke="#6a5a4a" />
        <path d="M-62 -58 L62 -58 L44 -84 L-44 -84 Z" fill="#3e4a5e" />
        <path d="M-66 -56 l-8 -10 l12 4 z M66 -56 l8 -10 l-12 4 z" fill="#3e4a5e" />
        <path d="M20 -84 l10 -12 l6 14 z" fill="#2a2a30" />
        {[-50, -20, 10, 40].map((x) => (
          <rect key={x} x={x} y="6" width="10" height="20" fill="#9a3a2e" />
        ))}
        <line x1="0" y1="-84" x2="0" y2="-118" stroke="#4a2e18" strokeWidth="2.5" />
        <path className="tt-flag" d="M0 -118 L34 -110 L0 -100 Z" fill="#c0392b" />
      </g>
      <path d="M0 580 Q200 520 420 560 Q640 600 860 560 Q1080 520 1280 570 V720 H0 Z" fill="#5f9a4e" />
      <path d="M0 640 Q260 600 520 640 Q800 680 1280 630 V720 H0 Z" fill="#4a8240" />
      {/* Pines on the left */}
      {[60, 130, 200].map((x, i) => (
        <g key={x} transform={`translate(${x} ${600 + i * 8}) scale(${1.4 - i * 0.2})`}>
          <rect x="-4" y="-20" width="8" height="22" fill="#5a3a22" />
          <path d="M0 -110 L34 -40 Q0 -28 -34 -40 Z" fill="#2f6a3a" />
          <path d="M0 -136 L26 -80 Q0 -70 -26 -80 Z" fill="#3a7a44" />
        </g>
      ))}
      {/* Blossom branch in the top right */}
      <g transform="translate(1280 0)">
        <path d="M0 40 Q-120 60 -220 130 M-120 72 Q-150 110 -140 160 M-60 50 Q-80 20 -70 -10" stroke="#5a3424" strokeWidth="9" fill="none" strokeLinecap="round" />
        {[[-210, 128], [-180, 108], [-150, 92], [-140, 150], [-128, 120], [-100, 80], [-72, -6], [-70, 30], [-40, 54], [-230, 140], [-160, 70]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r="15" fill="#f6b7cb" />
            <circle r="9" cx="6" cy="-6" fill="#fbd3e0" />
            <circle r="3" fill="#d9587e" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function TitleScreen({ hasSave, notice, onContinue, onNewGame }: Props) {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="title-screen">
      <TitleBackdrop />
      <div className="petals" aria-hidden>
        {PETALS.map((p, i) => (
          <span key={i} className="petal" style={{ left: `${p.x}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, scale: `${p.size}` }} />
        ))}
      </div>
      <div className="title-content">
        <svg className="title-crowns" viewBox="0 0 150 40" aria-hidden>
          {['var(--jade)', 'var(--gold)', 'var(--river)'].map((c, i) => (
            <g key={i} transform={`translate(${12 + i * 46} ${i === 1 ? 2 : 8}) scale(${i === 1 ? 1.15 : 1})`}>
              <path d="M2 28 L0 8 L9 16 L16 2 L23 16 L32 8 L30 28 Z" fill={c} stroke="#3a1a0a" strokeWidth="2" strokeLinejoin="round" />
              <rect x="2" y="27" width="28" height="5" rx="1.5" fill={c} stroke="#3a1a0a" strokeWidth="2" />
              <circle cx="16" cy="18" r="2.6" fill="#fff6e0" />
            </g>
          ))}
        </svg>
        <div className="title-plaque">
          <h1 className="title-main">{strings.game.title}</h1>
          <p className="title-sub">{strings.game.subtitle}</p>
        </div>
        {hasSave ? (
          <div className="title-buttons">
            <button type="button" className="btn-seal" onClick={onContinue}>
              {strings.game.continue}
            </button>
            <button
              type="button"
              className="btn-small"
              onClick={() => (confirming ? onNewGame() : setConfirming(true))}
            >
              {strings.game.newGame}
            </button>
            {confirming && <p className="title-confirm">{strings.game.confirmNewGame}</p>}
          </div>
        ) : (
          <button type="button" className="btn-seal" onClick={onNewGame}>
            {strings.game.start}
          </button>
        )}
        {notice && <p className="title-confirm">{notice}</p>}
        <p className="title-version">{strings.game.version}</p>
      </div>
    </div>
  );
}
