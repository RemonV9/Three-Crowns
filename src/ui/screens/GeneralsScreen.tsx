import { useState } from 'react';
import { appearances } from '../../data/appearances';
import { generals, type General } from '../../data/generals';
import { bondOf, bondProgress } from '../../engine/bond';
import { statsFor } from '../../engine/progression';
import {
  canForge,
  canRaiseSkill,
  canTrain,
  forgeWeapon,
  growthOf,
  maxLevel,
  nextSkillCost,
  nextWeaponCost,
  raiseSkill,
  train,
  xpToNext,
  type GrowthError,
} from '../../engine/growth';
import { growthConfig } from '../../data/progression';
import { blueprintBuildingOf, buildings } from '../../data/buildings';
import { dialogue } from '../../data/dialogue';
import { ResourceIcon } from '../city/ResourceIcon';
import { play as playSfx } from '../audio/audio';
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
  onChange: (update: (g: GameState) => GameState) => void;
}

function GrowthButton({
  label,
  cost,
  resource,
  error,
  onClick,
}: {
  label: string;
  cost: number | null;
  resource: 'rice' | 'iron' | 'gold';
  error: GrowthError | null;
  onClick: () => void;
}) {
  return (
    <button type="button" className="gdx-grow" disabled={!!error} onClick={onClick} title={error ? t.growthErrors[error] : undefined}>
      <strong>{label}</strong>
      {cost !== null && (
        <small>
          <ResourceIcon id={resource} size={14} /> {cost}
        </small>
      )}
    </button>
  );
}

function Detail({ g, game, onChange, onPrev, onNext, onClose }: {
  g: General;
  game: GameState;
  onChange: Props['onChange'];
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const [expression, setExpression] = useState<Expression>('neutral');
  const breakthrough = game.roster[g.id];
  const owned = breakthrough !== undefined;
  const stats: Stats = statsFor(game, g.id);
  const bond = bondProgress(bondOf(game, g.id).xp);
  const growth = growthOf(game, g.id);
  const blueprint = blueprintBuildingOf(g.id);
  const cap = maxLevel(breakthrough ?? 0);
  const errors = { train: canTrain(game, g.id), forge: canForge(game, g.id), skill: canRaiseSkill(game, g.id) };
  const firstError = owned ? (errors.forge ?? errors.skill ?? errors.train) : 'notOwned';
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
            <div className="gdx-row is-level">
              <dt>{t.level}</dt>
              <dd>
                {growth.level}/{cap}
                {growth.level < cap && <small className="gdx-bond-xp"> ({growth.xp}/{xpToNext(growth.level)})</small>}
              </dd>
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
            <div className="gdx-row is-weapon">
              <dt>{t.weapon}</dt>
              <dd>
                {growth.weapon}/{growthConfig.maxWeaponTier} · {t.skill} {growth.skill}
              </dd>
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
        {owned && (
          <div className="gdx-growth">
            <GrowthButton label={t.train} cost={growthConfig.trainRice} resource="rice" error={errors.train} onClick={() => {
                const r = train(game, g.id);
                if (r && r.to > r.from) playSfx('levelUp');
                onChange((s) => train(s, g.id)?.state ?? s);
              }} />
            <GrowthButton label={t.forge} cost={nextWeaponCost(game, g.id)} resource="iron" error={errors.forge} onClick={() => onChange((s) => forgeWeapon(s, g.id) ?? s)} />
            <GrowthButton label={t.raiseSkill} cost={nextSkillCost(game, g.id)} resource="gold" error={errors.skill} onClick={() => onChange((s) => raiseSkill(s, g.id) ?? s)} />
          </div>
        )}
        {owned && firstError && <p className="gdx-hint">{t.growthErrors[firstError]}</p>}
        <section className="gdx-block">
          <h4>
            {t.stratagem}: {g.stratagem.name}
          </h4>
          <p>{g.stratagemText}</p>
        </section>
        <section className="gdx-block">
          <p className="gdx-bio">{g.bio}</p>
        </section>
        {blueprint && (
          <section className="gdx-block">
            <h4>
              {t.blueprint}: {buildings[blueprint].name}
            </h4>
            <p className="gdx-quote">{dialogue[g.id]?.proposal ?? g.cityProposal.pitch}</p>
          </section>
        )}
      </article>
      <button type="button" className="gdx-arrow is-next" aria-label="Next" onClick={onNext}>
        ▶
      </button>
    </div>
  );
}

export function GeneralsScreen({ game, onChange }: Props) {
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
        onChange={onChange}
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
