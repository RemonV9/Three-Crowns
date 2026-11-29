import { useState } from 'react';
import { appearances } from '../../data/appearances';
import { generals, type General } from '../../data/generals';
import { bondOf, bondProgress } from '../../engine/bond';
import { statsFor } from '../../engine/progression';
import type { GameState } from '../../engine/state';
import { strings } from '../../data/strings';
import { powerOf } from '../../engine/power';
import type { Stats } from '../../engine/types';
import { GeneralArt, type Expression } from '../art/GeneralArt';
import { PhaseIcon } from '../art/CardParts';

const t = strings.roster;
const EXPRESSIONS: Expression[] = ['neutral', 'happy', 'angry', 'sad'];
const STAT_ROWS: { key: keyof Stats; cls: string }[] = [
  { key: 'hp', cls: 'is-hp' },
  { key: 'attack', cls: 'is-atk' },
  { key: 'defense', cls: 'is-def' },
  { key: 'speed', cls: 'is-spd' },
  { key: 'chargeRate', cls: 'is-chg' },
];

interface Props {
  game: GameState;
}

function Detail({ g, game, onPrev, onNext, onClose }: {
  g: General;
  game: GameState;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const [expression, setExpression] = useState<Expression>('neutral');
  const breakthrough = game.roster[g.id];
  const owned = breakthrough !== undefined;
  const stats: Stats = statsFor(game, g.id);
  const bond = bondProgress(bondOf(game, g.id).xp);
  return (
    <div className="gdx">
      <button type="button" className="btn-small gdx-close" onClick={onClose}>
        ◀ {t.allGenerals}
      </button>
      <div className="gdx-card">
        <GeneralArt id={g.id} variant="card" expression={expression} />
        {appearances[g.id] && (
          <div className="gdx-expressions">
            {EXPRESSIONS.map((e) => (
              <button key={e} type="button" className={`btn-small${e === expression ? ' is-on' : ''}`} onClick={() => setExpression(e)}>
                {t.expressions[e]}
              </button>
            ))}
          </div>
        )}
      </div>
      <button type="button" className="gdx-arrow is-prev" aria-label="Previous" onClick={onPrev}>
        ◀
      </button>
      <article className="gdx-sheet">
        <header className="gdx-head">
          <PhaseIcon phase={g.phase} size={30} />
          <div>
            <h3>{g.name}</h3>
            <p>{g.title}</p>
          </div>
        </header>
        <div className="gdx-main">
          <div className="gdx-chibi">
            <GeneralArt id={g.id} variant="chibi" expression={expression} />
            <span className="gdx-tags">
              {strings.kingdomNames[g.kingdom]} · {strings.weaponNames[g.weapon]}
            </span>
          </div>
          <dl className="gdx-stats">
            <div className="gdx-row is-power">
              <dt>{t.power}</dt>
              <dd>{powerOf(stats)}</dd>
            </div>
            {STAT_ROWS.map(({ key, cls }) => (
              <div key={key} className={`gdx-row ${cls}`}>
                <dt>{t.stats[key]}</dt>
                <dd>{key === 'chargeRate' ? `×${stats[key]}` : stats[key]}</dd>
              </div>
            ))}
            <div className="gdx-row is-bt">
              <dt>Breakthrough</dt>
              <dd>{owned ? `${breakthrough}/5` : '—'}</dd>
            </div>
            <div className="gdx-row is-bond">
              <dt>{t.bond}</dt>
              <dd>
                {owned ? bond.level : '—'}
                {owned && bond.needed > 0 && <small className="gdx-bond-xp"> ({bond.into}/{bond.needed})</small>}
              </dd>
            </div>
          </dl>
        </div>
        {!owned && <p className="gdx-note">{g.inGacha ? t.notRecruited : t.storyOnly}</p>}
        <section className="gdx-block">
          <h4>
            {t.stratagem}: {g.stratagem.name}
          </h4>
          <p>{g.stratagemText}</p>
        </section>
        <section className="gdx-block">
          <p className="gdx-bio">{g.bio}</p>
        </section>
        <section className="gdx-block">
          <h4>
            {t.proposal}: {g.cityProposal.building}
          </h4>
          <p className="gdx-quote">{g.cityProposal.pitch}</p>
        </section>
      </article>
      <button type="button" className="gdx-arrow is-next" aria-label="Next" onClick={onNext}>
        ▶
      </button>
    </div>
  );
}

export function GeneralsScreen({ game }: Props) {
  const roster = game.roster;
  // Owned generals first, then the rest.
  const list = [...generals].sort((a, b) => Number(b.id in roster) - Number(a.id in roster));
  const [index, setIndex] = useState<number | null>(null);
  const ownedCount = generals.filter((g) => g.id in roster).length;

  if (index !== null) {
    const g = list[index]!;
    return (
      <Detail
        key={g.id}
        g={g}
        game={game}
        onPrev={() => setIndex((index - 1 + list.length) % list.length)}
        onNext={() => setIndex((index + 1) % list.length)}
        onClose={() => setIndex(null)}
      />
    );
  }

  return (
    <section className="roster">
      <p className="roster-count">{t.owned(ownedCount, generals.length)}</p>
      <div className="roster-cards">
        {list.map((g, i) => {
          const owned = g.id in roster;
          return (
            <button key={g.id} type="button" className={`roster-tile${owned ? '' : ' is-locked'}`} onClick={() => setIndex(i)}>
              <GeneralArt id={g.id} variant="card" />
              {owned && roster[g.id]! > 0 && <span className="roster-bt">+{roster[g.id]}</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
