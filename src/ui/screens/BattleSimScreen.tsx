import { useState } from 'react';
import { sampleEnemyTeam, samplePlayerTeam } from '../../data/sampleBattle';
import { strings } from '../../data/strings';
import { Battle } from '../../engine/battle';
import type { Unit } from '../../engine/types';
import { formatEvents, type LogLine } from '../battleLog';

interface SimResult {
  seed: number;
  battle: Battle;
  lines: LogLine[];
}

function simulate(seed: number): SimResult {
  const battle = new Battle(samplePlayerTeam, sampleEnemyTeam, { seed, auto: true });
  const events = battle.runToEnd();
  return { seed, battle, lines: formatEvents(events, (uid) => battle.unit(uid)) };
}

function TeamList({ title, units }: { title: string; units: Unit[] }) {
  return (
    <div className="sim-team">
      <h3>{title}</h3>
      {units.map((u) => (
        <div key={u.uid} className={`sim-unit${u.hp <= 0 ? ' is-down' : ''}`}>
          <span className={`phase-dot phase-${u.phase}`} />
          <span className="sim-unit-name">{u.name}</span>
          <span className="sim-hp-bar">
            <span style={{ width: `${(u.hp / u.maxHp) * 100}%` }} />
          </span>
          <span className="sim-hp-text">
            {u.hp}/{u.maxHp}
          </span>
        </div>
      ))}
    </div>
  );
}

export function BattleSimScreen() {
  const [result, setResult] = useState<SimResult | null>(null);
  const t = strings.battleSim;

  return (
    <section className="battle-sim">
      <header className="scroll-header">
        <h2>{strings.screens.battle.title}</h2>
      </header>
      <div className="sim-layout">
        <div className="sim-side">
          <div className="panel">
            <p>{t.intro}</p>
          </div>
          <button
            type="button"
            className="btn-seal"
            onClick={() => setResult(simulate(Math.floor(Math.random() * 1_000_000)))}
          >
            {t.simulate}
          </button>
          {result && (
            <>
              <div className={`sim-outcome is-${result.battle.outcome}`}>
                {result.battle.outcome !== 'ongoing' && t.outcome[result.battle.outcome]}
                <small>
                  {t.rounds}: {Math.min(result.battle.round, result.battle.config.maxRounds)} · {t.seed}: {result.seed}
                </small>
              </div>
              <TeamList title={t.yourTeam} units={result.battle.side('player')} />
              <TeamList title={t.enemyTeam} units={result.battle.side('enemy')} />
            </>
          )}
        </div>
        {result && (
          <div className="sim-log panel">
            <h3>{t.log}</h3>
            <ol>
              {result.lines.map((line, i) => (
                <li key={i} className={`log-${line.kind}${line.side ? ` log-${line.side}` : ''}`}>
                  {line.text}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
