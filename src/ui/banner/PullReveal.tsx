import { useEffect, useState, type CSSProperties } from 'react';
import { getGeneral } from '../../data/generals';
import { strings } from '../../data/strings';
import type { PullOutcome } from '../../engine/gacha';
import { GeneralArt } from '../art/GeneralArt';
import { PHASE_COLORS } from '../theme';

const t = strings.banner;
const SUMMON_MS = 1300;
const RARITY_GLOW: Record<3 | 4 | 5, string> = { 3: '#6fb4ff', 4: '#c27bff', 5: '#ffd45a' };

function outcomeLabel(o: PullOutcome) {
  switch (o.type) {
    case 'new':
      return <span className="rv-label is-new">{t.isNew}</span>;
    case 'breakthrough':
      return <span className="rv-label is-bt">{t.breakthrough(o.level)}</span>;
    case 'refund':
      return <span className="rv-label">{t.refund(o.seals)}</span>;
  }
}

function Particles({ color, count }: { color: string; count: number }) {
  return (
    <div className="rv-particles" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.2;
        const dist = 140 + ((i * 37) % 120);
        return (
          <span
            key={i}
            style={
              {
                background: color,
                '--dx': `${Math.cos(angle) * dist}px`,
                '--dy': `${Math.sin(angle) * dist}px`,
                animationDelay: `${(i % 5) * 30}ms`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/**
 * Pull reveal: a short summon, then each general in turn with a flash in her
 * Phase colour (extra effect for ★5). Tap to advance, Skip jumps to the summary.
 */
export function PullReveal({ outcomes, onClose }: { outcomes: PullOutcome[]; onClose: () => void }) {
  const [stage, setStage] = useState<'summon' | 'card' | 'summary'>('summon');
  const [index, setIndex] = useState(0);
  const best = Math.max(...outcomes.map((o) => o.stars)) as 3 | 4 | 5;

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
    <div className="pull-reveal" onClick={advance} role="dialog" aria-modal>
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
          className={`rv-card-stage stars-${current.stars}`}
          style={{ '--phase': colors.main, '--phase-light': colors.light } as CSSProperties}
        >
          <div className="rv-flash" />
          {current.stars === 5 && <div className="rv-rays" />}
          <Particles color={current.stars === 5 ? '#ffd45a' : colors.light} count={current.stars === 5 ? 28 : 14} />
          <div className="rv-card">
            <GeneralArt id={g.id} variant="card" expression={current.stars === 5 ? 'happy' : 'neutral'} />
          </div>
          <div className="rv-info">
            <div className="rv-stars">
              {Array.from({ length: current.stars }, (_, i) => (
                <span key={i} style={{ animationDelay: `${350 + i * 110}ms` }}>
                  ★
                </span>
              ))}
            </div>
            <h3>{g.name}</h3>
            <p className="rv-title">{g.title}</p>
            {outcomeLabel(current)}
          </div>
          <p className="rv-hint">
            {outcomes.length > 1 ? `${index + 1}/${outcomes.length} · ` : ''}
            {t.tapToContinue}
          </p>
        </div>
      )}

      {stage === 'summary' && (
        <div className="rv-summary">
          <div className="rv-grid">
            {outcomes.map((o, i) => {
              const sg = getGeneral(o.id);
              return (
                <div key={i} className={`rv-mini stars-${o.stars}`} style={{ animationDelay: `${i * 50}ms` }}>
                  <GeneralArt id={sg.id} variant="card" />
                  <span className="rv-mini-stars">{'★'.repeat(o.stars)}</span>
                  <span className="rv-mini-name">{sg.name}</span>
                  {outcomeLabel(o)}
                </div>
              );
            })}
          </div>
          <button type="button" className="btn-seal" onClick={onClose}>
            {t.done}
          </button>
        </div>
      )}
    </div>
  );
}
