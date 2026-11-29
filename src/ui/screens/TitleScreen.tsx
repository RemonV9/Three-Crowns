import { useState } from 'react';
import { strings } from '../../data/strings';

interface Props {
  hasSave: boolean;
  notice: string | null;
  onContinue: () => void;
  onNewGame: () => void;
}

export function TitleScreen({ hasSave, notice, onContinue, onNewGame }: Props) {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="title-screen">
      <svg className="title-backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d0b10" />
            <stop offset="0.6" stopColor="#2a1420" />
            <stop offset="1" stopColor="#5a1f1f" />
          </linearGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#sky)" />
        <circle cx="960" cy="200" r="90" fill="#e8c26a" opacity="0.18" />
        <path d="M0 520 L120 420 L230 480 L360 370 L500 470 L640 400 L780 480 L900 380 L1040 460 L1160 400 L1280 450 V720 H0 Z" fill="#1a1016" />
        <path d="M0 620 L140 580 L300 610 L460 570 L640 600 L820 565 L1000 605 L1160 575 L1280 595 V720 H0 Z" fill="#0d0b10" />
      </svg>
      <div className="title-content">
        <div className="title-crowns" aria-hidden>
          <span style={{ color: 'var(--jade)' }}>♛</span>
          <span style={{ color: 'var(--gold)' }}>♛</span>
          <span style={{ color: 'var(--river)' }}>♛</span>
        </div>
        <h1 className="title-main">{strings.game.title}</h1>
        <p className="title-sub">{strings.game.subtitle}</p>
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
