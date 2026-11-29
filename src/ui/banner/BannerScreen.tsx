import { useState } from 'react';
import { gachaConfig } from '../../data/gachaConfig';
import { generals } from '../../data/generals';
import { strings } from '../../data/strings';
import type { PullOutcome } from '../../engine/gacha';
import { pullCost, type GameState } from '../../engine/state';
import { GeneralArt } from '../art/GeneralArt';
import { ResourceIcon } from '../city/ResourceIcon';
import { PullReveal } from './PullReveal';
import './banner.css';

const t = strings.banner;
const featured = generals.filter((g) => g.inGacha && g.stars === 5);
const pct = (n: number) => Math.round(n * 1000) / 10;

interface Props {
  game: GameState;
  /** Performs the pulls; returns the outcomes, or null if the player cannot afford them. */
  onRaise: (count: 1 | 10) => PullOutcome[] | null;
}

function BannerArt() {
  return (
    <div className="bn-art">
      <div className="bn-art-bg" />
      <div className="bn-featured">
        {featured.map((g, i) => (
          <div key={g.id} className="bn-feature" style={{ ['--i' as string]: i - (featured.length - 1) / 2 }}>
            <GeneralArt id={g.id} variant="card" expression="happy" />
          </div>
        ))}
      </div>
      <div className="bn-art-title">
        <span className="bn-ribbon">{t.standardTag}</span>
        <h3>{t.standardName}</h3>
        <p>{t.subtitle}</p>
      </div>
    </div>
  );
}

function RatesTable() {
  return (
    <div className="bn-rates">
      {([5, 4, 3] as const).map((stars) => (
        <div key={stars} className={`rate-row rate-${stars}`}>
          <span className="rate-stars">{'★'.repeat(stars)}</span>
          <span className="rate-pct">{pct(gachaConfig.rates[stars])}%</span>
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
  );
}

export function BannerScreen({ game, onRaise }: Props) {
  const [reveal, setReveal] = useState<PullOutcome[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [info, setInfo] = useState(false);
  const pullsLeft = gachaConfig.pity - game.pity;
  const { rates } = gachaConfig;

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
    <section className="bn">
      <nav className="bn-list">
        <button type="button" className="bn-tab is-on">
          <small>{t.standardTag}</small>
          {t.standardName}
        </button>
      </nav>
      <div className="bn-center">
        <BannerArt />
        <div className="bn-strip">
          <span>{t.ratesShort(pct(rates[5]), pct(rates[4]), pct(rates[3]))}</span>
          <span className="bn-pity">
            {t.pity(pullsLeft)}
            <span className="bar bar-meter">
              <span style={{ width: `${(game.pity / gachaConfig.pity) * 100}%` }} />
            </span>
          </span>
        </div>
      </div>
      <aside className="bn-side">
        <div className="bn-seals">
          <ResourceIcon id="seals" size={26} />
          <strong>{game.seals}</strong>
        </div>
        {([1, 10] as const).map((count) => {
          const cost = pullCost(count);
          return (
            <div key={count} className="bn-raise">
              {count === 10 && <span className="bn-bubble">{t.tenGuarantee}</span>}
              <button
                type="button"
                className={`bn-round${count === 10 ? ' is-ten' : ''}${game.seals < cost ? ' is-disabled' : ''}`}
                onClick={() => raise(count)}
              >
                {count === 1 ? t.raiseOne : t.raiseTen}
              </button>
              <span className="bn-cost">
                <ResourceIcon id="seals" size={16} /> {cost}
              </span>
            </div>
          );
        })}
        <button type="button" className="btn-seal bn-info-btn" onClick={() => setInfo(true)}>
          {t.info}
        </button>
        {notice && <p className="banner-notice">{notice}</p>}
      </aside>
      {info && (
        <div className="bn-info" onClick={() => setInfo(false)} role="dialog" aria-modal>
          <div className="panel" onClick={(e) => e.stopPropagation()}>
            <h3>{t.rates}</h3>
            <RatesTable />
            <button type="button" className="btn-small" onClick={() => setInfo(false)}>
              {t.closeInfo}
            </button>
          </div>
        </div>
      )}
      {reveal && <PullReveal outcomes={reveal} onClose={() => setReveal(null)} />}
    </section>
  );
}
