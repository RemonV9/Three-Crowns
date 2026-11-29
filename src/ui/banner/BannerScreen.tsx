import { useState } from 'react';
import { gachaConfig } from '../../data/gachaConfig';
import { generals } from '../../data/generals';
import { strings } from '../../data/strings';
import type { PullOutcome } from '../../engine/gacha';
import { pullCost, type GameState } from '../../engine/state';
import { GeneralArt } from '../art/GeneralArt';
import { PullReveal } from './PullReveal';
import './banner.css';

const t = strings.banner;
const featured = generals.filter((g) => g.inGacha && g.stars === 5);

interface Props {
  game: GameState;
  /** Performs the pulls; returns the outcomes, or null if the player cannot afford them. */
  onRaise: (count: 1 | 10) => PullOutcome[] | null;
}

function SealIcon() {
  return (
    <svg viewBox="0 0 24 24" className="seal-icon" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="3" fill="#b8322a" stroke="#e8c26a" strokeWidth="1.6" />
      <path d="M8 8 H16 M12 8 V16 M8 12 H16 M9 16 H15" stroke="#f4ead8" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function BannerArt() {
  return (
    <div className="banner-art">
      <svg viewBox="0 0 400 300" className="banner-cloth" aria-hidden preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="bn-cloth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8e1b1b" />
            <stop offset="1" stopColor="#3a0a0c" />
          </linearGradient>
          <radialGradient id="bn-glow" cx="50%" cy="45%" r="55%">
            <stop offset="0" stopColor="#e8c26a" stopOpacity="0.45" />
            <stop offset="1" stopColor="#e8c26a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="url(#bn-cloth)" />
        <rect width="400" height="300" fill="url(#bn-glow)" />
        <rect x="10" y="10" width="380" height="280" fill="none" stroke="#e8c26a" strokeWidth="3" />
        <rect x="18" y="18" width="364" height="264" fill="none" stroke="#e8c26a" strokeWidth="1" opacity="0.6" />
        {[60, 340].map((x) => (
          <g key={x} opacity="0.35" stroke="#e8c26a" fill="none" strokeWidth="2">
            <circle cx={x} cy="150" r="30" />
            <circle cx={x} cy="150" r="18" />
          </g>
        ))}
      </svg>
      <div className="banner-featured">
        {featured.map((g, i) => (
          <div key={g.id} className="banner-feature" style={{ ['--i' as string]: i - (featured.length - 1) / 2 }}>
            <GeneralArt id={g.id} variant="card" expression="happy" />
          </div>
        ))}
      </div>
      <div className="banner-title">
        <h3>{t.title}</h3>
        <p>{t.subtitle}</p>
      </div>
    </div>
  );
}

export function BannerScreen({ game, onRaise }: Props) {
  const [reveal, setReveal] = useState<PullOutcome[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const pullsLeft = gachaConfig.pity - game.pity;

  const raise = (count: 1 | 10) => {
    const outcomes = onRaise(count);
    if (!outcomes) {
      setNotice(t.notEnough);
      return;
    }
    setNotice(null);
    setReveal(outcomes);
  };

  return (
    <section className="placeholder-screen">
      <header className="scroll-header">
        <h2>{strings.screens.banner.title}</h2>
      </header>
      <div className="banner-layout">
        <BannerArt />
        <div className="banner-side panel">
          <div className="banner-seals">
            <SealIcon />
            <strong>{game.seals}</strong>
            <span>{t.seals}</span>
          </div>
          <div className="banner-pity">
            <span>{t.pity(pullsLeft)}</span>
            <div className="bar bar-meter banner-pity-bar">
              <span style={{ width: `${(game.pity / gachaConfig.pity) * 100}%` }} />
            </div>
          </div>
          <div className="banner-buttons">
            {([1, 10] as const).map((count) => {
              const cost = pullCost(count);
              return (
                <button
                  key={count}
                  type="button"
                  className={`btn-seal banner-btn${game.seals < cost ? ' is-disabled' : ''}`}
                  onClick={() => raise(count)}
                >
                  <span>{count === 1 ? t.raiseOne : t.raiseTen}</span>
                  <small>
                    <SealIcon /> {t.cost(cost)}
                  </small>
                  {count === 10 && <em>{t.tenGuarantee}</em>}
                </button>
              );
            })}
          </div>
          {notice && <p className="banner-notice">{notice}</p>}
          <div className="banner-rates">
            <h4>{t.rates}</h4>
            {([5, 4, 3] as const).map((stars) => (
              <div key={stars} className={`rate-row rate-${stars}`}>
                <span className="rate-stars">{'★'.repeat(stars)}</span>
                <span className="rate-pct">{Math.round(gachaConfig.rates[stars] * 1000) / 10}%</span>
                <span className="rate-names">
                  {generals
                    .filter((g) => g.inGacha && g.stars === stars)
                    .map((g) => g.name)
                    .join(', ')}
                </span>
              </div>
            ))}
            <p className="banner-earn">{t.earnOnly}</p>
          </div>
        </div>
      </div>
      {reveal && <PullReveal outcomes={reveal} onClose={() => setReveal(null)} />}
    </section>
  );
}
