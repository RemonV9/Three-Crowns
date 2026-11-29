import { useState, type CSSProperties } from 'react';
import { generals, type General } from '../../data/generals';
import { strings } from '../../data/strings';
import { progressionConfig } from '../../data/gachaConfig';
import type { Stats } from '../../engine/types';
import { appearances } from '../../data/appearances';
import { GeneralArt, type Expression } from '../art/GeneralArt';
import { PHASE_COLORS } from '../theme';

const STAT_KEYS: (keyof Stats)[] = ['hp', 'attack', 'defense', 'speed', 'chargeRate'];

function Stars({ n }: { n: number }) {
  return <span className="stars">{'★'.repeat(n)}</span>;
}

const EXPRESSIONS: Expression[] = ['neutral', 'happy', 'angry', 'sad'];

function GeneralDetail({ g, breakthrough }: { g: General; breakthrough: number | undefined }) {
  const t = strings.roster;
  const [expression, setExpression] = useState<Expression>('neutral');
  const hasArt = !!appearances[g.id];
  const color = PHASE_COLORS[g.phase];
  return (
    <article className="general-detail panel" style={{ '--phase': color.main } as CSSProperties}>
      <div className="gd-head">
        <div className="gd-art">
          <GeneralArt id={g.id} variant="card" expression={expression} className="gd-card" />
          {hasArt && (
            <div className="gd-expressions">
              {EXPRESSIONS.map((e) => (
                <button
                  key={e}
                  type="button"
                  className={`btn-small${e === expression ? ' is-on' : ''}`}
                  onClick={() => setExpression(e)}
                >
                  {t.expressions[e]}
                </button>
              ))}
            </div>
          )}
        </div>
        <GeneralArt id={g.id} variant="chibi" expression={expression} className="gd-chibi" />
        <div>
          <Stars n={g.stars} />
          <h3>{g.name}</h3>
          <p className="gd-title">{g.title}</p>
          <div className="gd-tags">
            <span className={`tag kingdom-${g.kingdom}`}>{strings.kingdomNames[g.kingdom]}</span>
            <span className="tag" style={{ borderColor: color.main, color: color.light }}>
              {strings.phaseNames[g.phase]}
            </span>
            <span className="tag">{strings.weaponNames[g.weapon]}</span>
          </div>
          {!g.inGacha && <p className="gd-note">{t.storyOnly}</p>}
          {g.inGacha && breakthrough === undefined && <p className="gd-note">{t.notRecruited}</p>}
          {breakthrough !== undefined && breakthrough > 0 && (
            <p className="gd-note gd-bt">{t.breakthrough(breakthrough)}</p>
          )}
        </div>
      </div>
      <dl className="gd-stats">
        {STAT_KEYS.map((k) => (
          <div key={k}>
            <dt>{t.stats[k]}</dt>
            <dd>
              {k === 'chargeRate'
                ? `×${g.stats[k]}`
                : k === 'speed'
                  ? g.stats[k]
                  : Math.round(g.stats[k] * (1 + (breakthrough ?? 0) * progressionConfig.breakthroughStatBonus))}
            </dd>
          </div>
        ))}
      </dl>
      <section className="gd-block">
        <h4>
          {t.stratagem}: <span style={{ color: color.light }}>{g.stratagem.name}</span>
        </h4>
        <p>{g.stratagemText}</p>
      </section>
      <section className="gd-block">
        <p className="gd-bio">{g.bio}</p>
      </section>
      <section className="gd-block">
        <h4>
          {t.proposal}: {g.cityProposal.building}
        </h4>
        <p className="gd-quote">{g.cityProposal.pitch}</p>
      </section>
    </article>
  );
}

export function GeneralsScreen({ roster }: { roster: Readonly<Record<string, number>> }) {
  const [selected, setSelected] = useState(generals[0]!.id);
  const current = generals.find((g) => g.id === selected) ?? generals[0]!;

  return (
    <section className="placeholder-screen">
      <header className="scroll-header">
        <h2>{strings.screens.generals.title}</h2>
      </header>
      <div className="roster-layout">
        <div className="roster-grid">
          {generals.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`roster-card${g.id === selected ? ' is-selected' : ''}${g.id in roster ? '' : ' is-locked'}`}
              style={{ '--phase': PHASE_COLORS[g.phase].main } as CSSProperties}
              onClick={() => setSelected(g.id)}
            >
              <GeneralArt id={g.id} variant="chibi" className="rc-figure" />
              <span className="rc-name">{g.name}</span>
              <Stars n={g.stars} />
            </button>
          ))}
        </div>
        <GeneralDetail key={current.id} g={current} breakthrough={roster[current.id]} />
      </div>
    </section>
  );
}
