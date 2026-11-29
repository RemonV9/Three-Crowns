import { useState, type CSSProperties } from 'react';
import { getGeneral, type General } from '../../data/generals';
import { strings } from '../../data/strings';
import {
  autoPlace,
  emptyFormation,
  feedLinks,
  findSlot,
  getSlot,
  members,
  place,
  PREFERRED_ROW,
  remove,
  swap,
  type FeedLink,
  type Formation,
  type SlotRef,
} from '../../engine/formation';
import type { Row } from '../../engine/types';
import { GeneralArt } from '../art/GeneralArt';
import { PHASE_COLORS } from '../theme';

const t = strings.formation;
const phaseOf = (id: string) => getGeneral(id).phase;
const same = (a: SlotRef | null, b: SlotRef) => !!a && a.row === b.row && a.slot === b.slot;

interface Props {
  formation: Formation;
  /** Generals the player owns, in roster order. */
  owned: General[];
  /** Total Power of the current team, and the active Sworn Oath if any. */
  power: number;
  oathName?: string;
  onChange: (f: Formation) => void;
}

function Connector({ link, row, index }: { link: FeedLink | undefined; row: Row; index: number }) {
  if (!link) return <div className="fm-connector" aria-hidden />;
  const down = link.from === index; // slot `index` (above) feeds slot `index + 1` (below)
  const color = PHASE_COLORS[link.phase];
  return (
    <div className="fm-connector is-linked" style={{ '--link': color.main } as CSSProperties} data-row={row}>
      <svg viewBox="0 0 24 28" className="fm-arrow" aria-hidden>
        <path
          d={down ? 'M12 2 V22 M5 15 L12 24 L19 15' : 'M12 26 V6 M5 13 L12 4 L19 13'}
          stroke={color.main}
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span style={{ color: color.light }}>
        {t.feeds(strings.phaseNames[link.phase])}
      </span>
    </div>
  );
}

export function FormationScreen({ formation, owned, power, oathName, onChange }: Props) {
  const [selected, setSelected] = useState<SlotRef | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const links = feedLinks(formation, phaseOf);
  const team = members(formation);
  const fedSlots = new Set(links.map((l) => `${l.row}${l.to}`));

  const tapSlot = (ref: SlotRef) => {
    setNotice(null);
    if (!selected) setSelected(ref);
    else if (same(selected, ref)) setSelected(null);
    else {
      onChange(swap(formation, selected, ref));
      setSelected(null);
    }
  };

  const tapGeneral = (id: string) => {
    setNotice(null);
    if (selected) {
      onChange(place(formation, id, selected));
      setSelected(null);
      return;
    }
    if (findSlot(formation, id)) {
      onChange(remove(formation, id));
      return;
    }
    const next = autoPlace(formation, id, getGeneral(id).weapon);
    if (next === formation) setNotice(t.teamFull);
    else onChange(next);
  };

  const renderRow = (row: Row) => (
    <div className={`fm-row fm-row-${row}`}>
      <h3>{row === 'front' ? t.front : t.back}</h3>
      {formation[row].map((id, slot) => {
        const ref = { row, slot };
        const g = id ? getGeneral(id) : null;
        const link = links.find((l) => l.row === row && Math.min(l.from, l.to) === slot);
        const misplaced = g && PREFERRED_ROW[g.weapon] !== row;
        return (
          <div key={slot} className="fm-slot-wrap">
            <div
              role="button"
              tabIndex={0}
              className={`fm-slot${g ? '' : ' is-empty'}${same(selected, ref) ? ' is-selected' : ''}`}
              style={g ? ({ '--phase': PHASE_COLORS[g.phase].main } as CSSProperties) : undefined}
              onClick={() => tapSlot(ref)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && tapSlot(ref)}
            >
              {g ? (
                <>
                  <GeneralArt id={g.id} variant="chibi" className="fm-chibi" />
                  <span className="fm-info">
                    <strong>{g.name}</strong>
                    <span className="fm-meta">
                      <span className={`phase-dot phase-${g.phase}`} />
                      {strings.phaseNames[g.phase]} · {strings.weaponNames[g.weapon]}
                    </span>
                    {fedSlots.has(`${row}${slot}`) && <span className="fm-fed">{t.feedBonus}</span>}
                    {misplaced && (
                      <span className="fm-warn">{PREFERRED_ROW[g.weapon] === 'front' ? t.suitsFront : t.suitsBack}</span>
                    )}
                  </span>
                  <button
                    type="button"
                    className="fm-remove"
                    aria-label={t.remove}
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(remove(formation, g.id));
                      setSelected(null);
                    }}
                  >
                    ×
                  </button>
                </>
              ) : (
                <span className="fm-empty">{t.empty}</span>
              )}
            </div>
            {slot < formation[row].length - 1 && <Connector link={link} row={row} index={slot} />}
          </div>
        );
      })}
    </div>
  );

  return (
    <section className="placeholder-screen formation-screen">
      <p className="fm-hint">{t.hint}</p>
      <div className="fm-layout">
        <div className="fm-board panel">
          <div className="fm-board-head">
            <span>{t.teamSize(team.length)}</span>
            <span className="fm-links">{t.feedsCount(links.length)}</span>
            <span className="fm-power">
              {strings.roster.power} <strong>{power}</strong>
            </span>
            <button
              type="button"
              className="btn-small"
              onClick={() => {
                onChange(emptyFormation());
                setSelected(null);
              }}
            >
              {t.clear}
            </button>
          </div>
          <div className="fm-rows">
            {renderRow('back')}
            {renderRow('front')}
            <div className="fm-enemy-side" aria-hidden>
              ➜
            </div>
          </div>
          {oathName && <p className="fm-oath">❀ {oathName} · +15% ATK</p>}
          <p className="fm-legend">{t.legend}</p>
          {notice && <p className="fm-notice">{notice}</p>}
        </div>
        <div className="fm-roster">
          <h3>{t.available}</h3>
          <div className="fm-roster-grid">
            {owned.map((g) => {
              const inTeam = !!findSlot(formation, g.id);
              const selectedOccupant = selected ? getSlot(formation, selected) === g.id : false;
              return (
                <button
                  key={g.id}
                  type="button"
                  className={`fm-card${inTeam ? ' is-in-team' : ''}${selectedOccupant ? ' is-selected' : ''}`}
                  style={{ '--phase': PHASE_COLORS[g.phase].main } as CSSProperties}
                  onClick={() => tapGeneral(g.id)}
                >
                  <GeneralArt id={g.id} variant="card" className="fm-card-art" />
                  <span className="fm-meta">{strings.weaponNames[g.weapon]}</span>
                  {inTeam && <span className="fm-badge">{t.inTeam}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
