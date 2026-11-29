import { useEffect, useState, type CSSProperties } from 'react';
import { getGeneral } from '../../data/generals';
import { strings } from '../../data/strings';
import type { PullOutcome } from '../../engine/gacha';
import { GeneralArt } from '../art/GeneralArt';
import { PhaseIcon } from '../art/CardParts';
import { PHASE_COLORS } from '../theme';
import { play as playSfx } from '../audio/audio';

const t = strings.banner;
const SUMMON_MS = 1300;
const RARITY_GLOW: Record<3 | 4 | 5, string> = { 3: '#6fb4ff', 4: '#c27bff', 5: '#ffd45a' };

function Ribbon({ o }: { o: PullOutcome }) {
  switch (o.type) {
    case 'new':
      return <span className="rv-ribbon is-new">{t.isNew}</span>;
    case 'breakthrough':
      return <span className="rv-ribbon is-bt">{t.breakthrough(o.level)}</span>;
    case 'blueprint':
      return <span className="rv-ribbon is-bp">{t.blueprint}</span>;
  }
}

function Petals({ count, color }: { count: number; color: string }) {
  return (
    <div className="rv-petals" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={
            {
              left: `${(i * 37) % 100}%`,
              background: color,
              animationDelay: `${(i * 0.23) % 3}s`,
              animationDuration: `${3 + ((i * 7) % 5) * 0.4}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * Pull reveal: a short summon, then each general on a decorated stage with her
 * chibi, a rarity banner and her introduction. Tap to advance; Skip jumps to
 * the summary of all cards.
 */
export function PullReveal({ outcomes, onClose }: { outcomes: PullOutcome[]; onClose: () => void }) {
  const [stage, setStage] = useState<'summon' | 'card' | 'summary'>('summon');
  const [index, setIndex] = useState(0);
  const best = Math.max(...outcomes.map((o) => o.stars)) as 3 | 4 | 5;

  useEffect(() => {
    if (stage === 'summon') playSfx('summon');
    if (stage === 'card') playSfx(`reveal${outcomes[index]!.stars}` as 'reveal3');
  }, [stage, index]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (stage !== 'summon') return;
    const timer = setTimeout(() => setStage('card'), SUMMON_MS);
    return () => clearTimeout(timer);
  }, [stage]);

  const advance = () => {
    if (stage === 'summon') setStage('card');
    else if (stage === 'card') {
      if (index < outcomes.length - 1) setIndex(index + 1);
      else if (outcomes.length > 1) setStage('summary');
      else onClose();
    } else onClose();
  };

  const skip = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outcomes.length > 1) setStage('summary');
    else onClose();
  };

  const current = outcomes[index]!;
  const g = getGeneral(current.id);
  const colors = PHASE_COLORS[g.phase];

  return (
    <div className={`pull-reveal stage-${stage}`} onClick={advance} role="dialog" aria-modal>
      {stage !== 'summary' && (
        <button type="button" className="btn-small rv-skip" onClick={skip}>
          {t.skip}
        </button>
      )}

      {stage === 'summon' && (
        <div className="rv-summon" style={{ '--glow': RARITY_GLOW[best] } as CSSProperties}>
          <div className="rv-seal">
            <svg viewBox="0 0 100 100" aria-hidden>
              <rect x="12" y="12" width="76" height="76" rx="10" fill="#b8322a" stroke="#e8c26a" strokeWidth="4" />
              <path d="M30 32 H70 M50 32 V70 M30 50 H70 M34 70 H66" stroke="#f4ead8" strokeWidth="6" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      )}

      {stage === 'card' && (
        <div
          key={index}
          className={`rv-stage stars-${current.stars}`}
          style={{ '--phase': colors.main, '--phase-light': colors.light } as CSSProperties}
        >
          <Petals count={current.stars === 5 ? 26 : 14} color={current.stars === 5 ? '#ffd1dc' : colors.light} />
          <div className="rv-flash" />
          {current.stars === 5 && <div className="rv-rays" />}
          <Ribbon o={current} />
          <div className="rv-chibi">
            <GeneralArt id={g.id} variant="chibi" expression="happy" />
          </div>
          <div className="rv-card">
            <GeneralArt id={g.id} variant="card" expression={current.stars === 5 ? 'happy' : 'neutral'} />
          </div>
          <div className={`rv-rarity rarity-${current.stars}`}>{t.rarity[current.stars]}</div>
          <div className="rv-dialog">
            <span className="rv-dialog-name">
              <PhaseIcon phase={g.phase} size={20} /> {g.name}
            </span>
            <p>{g.intro}</p>
          </div>
          <p className="rv-hint">
            {outcomes.length > 1 ? `${index + 1}/${outcomes.length} · ` : ''}
            {t.tapToContinue}
          </p>
        </div>
      )}

      {stage === 'summary' && (
        <div className="rv-summary" onClick={(e) => e.stopPropagation()}>
          <div className="rv-grid">
            {outcomes.map((o, i) => (
              <div key={i} className={`rv-mini stars-${o.stars}`} style={{ animationDelay: `${i * 60}ms` }}>
                <GeneralArt id={o.id} variant="card" />
                <span className="rv-stand" />
                <Ribbon o={o} />
              </div>
            ))}
          </div>
          <button type="button" className="btn-seal" onClick={onClose}>
            {t.done}
          </button>
        </div>
      )}
    </div>
  );
}
