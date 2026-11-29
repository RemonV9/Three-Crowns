import { useState } from 'react';
import { sampleEnemyTeam } from '../../data/sampleBattle';
import { strings } from '../../data/strings';
import type { UnitSpec } from '../../engine/types';
import { readJson, writeJson } from '../storage';
import { BattleView, type BattlePrefs } from './BattleView';
import './battle.css';

const PREFS_KEY = 'three-crowns.battlePrefs';

function loadPrefs(): BattlePrefs {
  const p = (readJson(PREFS_KEY) ?? {}) as Partial<BattlePrefs>;
  return { speed: [1, 2, 3].includes(p.speed ?? 0) ? p.speed! : 1, auto: !!p.auto };
}

/** Battle tab: a lobby with a test skirmish until missions arrive in step 10. */
interface Props {
  team: UnitSpec[];
  /** Gold in the treasury, for Stratagems that scale with it. */
  gold: number;
  onVictory: () => string | null;
}

export function BattleScreen({ team, gold, onVictory }: Props) {
  const [battleId, setBattleId] = useState<number | null>(null);
  const [prefs, setPrefs] = useState(loadPrefs);
  const t = strings.battle;

  const updatePrefs = (p: BattlePrefs) => {
    setPrefs(p);
    writeJson(PREFS_KEY, p);
  };

  return (
    <section className="placeholder-screen">
      <header className="scroll-header">
        <h2>{strings.screens.battle.title}</h2>
      </header>
      <div className="battle-lobby panel">
        <h3>{t.lobbyTitle}</h3>
        <p>{t.lobbyText}</p>
        <p className="battle-lobby-hint">{t.lobbyHint}</p>
        {team.length > 0 ? (
          <button type="button" className="btn-seal" onClick={() => setBattleId(Date.now())}>
            {t.fight}
          </button>
        ) : (
          <p className="battle-lobby-hint">{t.noTeam}</p>
        )}
      </div>
      {battleId !== null && (
        <BattleView
          key={battleId}
          player={team}
          enemy={sampleEnemyTeam}
          seed={battleId % 2_147_483_647}
          gold={gold}
          prefs={prefs}
          onPrefsChange={updatePrefs}
          onRestart={() => setBattleId(Date.now())}
          onExit={() => setBattleId(null)}
          onFinish={(outcome) => (outcome === 'victory' ? onVictory() : null)}
        />
      )}
    </section>
  );
}
