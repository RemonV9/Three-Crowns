import { strings } from '../../data/strings';

export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="title-screen">
      <svg className="title-backdrop" viewBox="0 0 400 700" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d0b10" />
            <stop offset="0.6" stopColor="#2a1420" />
            <stop offset="1" stopColor="#5a1f1f" />
          </linearGradient>
        </defs>
        <rect width="400" height="700" fill="url(#sky)" />
        <circle cx="290" cy="230" r="70" fill="#e8c26a" opacity="0.18" />
        <path d="M0 520 L70 430 L130 490 L210 390 L290 480 L350 420 L400 470 V700 H0 Z" fill="#1a1016" />
        <path d="M0 600 L60 560 L140 590 L220 545 L300 585 L400 550 V700 H0 Z" fill="#0d0b10" />
      </svg>
      <div className="title-content">
        <div className="title-crowns" aria-hidden>
          <span style={{ color: 'var(--jade)' }}>♛</span>
          <span style={{ color: 'var(--gold)' }}>♛</span>
          <span style={{ color: 'var(--river)' }}>♛</span>
        </div>
        <h1 className="title-main">{strings.game.title}</h1>
        <p className="title-sub">{strings.game.subtitle}</p>
        <button type="button" className="btn-seal" onClick={onStart}>
          {strings.game.start}
        </button>
        <p className="title-version">{strings.game.version}</p>
      </div>
    </div>
  );
}
