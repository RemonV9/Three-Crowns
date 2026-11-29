import { useState } from 'react';
import { sampleEnemyTeam, samplePlayerTeam } from '../../data/sampleBattle';
import { strings } from '../../data/strings';
import { BattleView, type BattlePrefs } from './BattleView';
import './battle.css';

const PREFS_KEY = 'three-crowns.battlePrefs';

function loadPrefs(): BattlePrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<BattlePrefs>;
      return { speed: [1, 2, 3].includes(p.speed ?? 0) ? p.speed! : 1, auto: !!p.auto };
    }
  } catch {
    // storage unavailable: fall back to defaults
  }
  return { speed: 1, auto: false };
}

function savePrefs(prefs: BattlePrefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

/** Battle tab: a lobby with a test skirmish until missions arrive in step 10. */
export function BattleScreen() {
  const [battleId, setBattleId] = useState<number | null>(null);
  const [prefs, setPrefs] = useState(loadPrefs);
  const t = strings.battle;

  const updatePrefs = (p: BattlePrefs) => {
    setPrefs(p);
    savePrefs(p);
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
        <button type="button" className="btn-seal" onClick={() => setBattleId(Date.now())}>
          {t.fight}
        </button>
      </div>
      {battleId !== null && (
        <BattleView
          key={battleId}
          player={samplePlayerTeam}
          enemy={sampleEnemyTeam}
          seed={battleId % 2_147_483_647}
          prefs={prefs}
          onPrefsChange={updatePrefs}
          onRestart={() => setBattleId(Date.now())}
          onExit={() => setBattleId(null)}
        />
      )}
    </section>
  );
}
