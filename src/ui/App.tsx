import { useState } from 'react';
import { availableGenerals, defaultFormation, formationToSpecs } from '../data/generals';
import { sanitizeFormation, type Formation } from '../engine/formation';
import type { NavScreenId, ScreenId } from './screens';
import { NavBar } from './components/NavBar';
import { TitleScreen } from './screens/TitleScreen';
import { PlaceholderScreen } from './screens/PlaceholderScreen';
import { RotateNotice } from './components/RotateNotice';
import { BattleScreen } from './battle/BattleScreen';
import { GeneralsScreen } from './screens/GeneralsScreen';
import { FormationScreen } from './screens/FormationScreen';
import { readJson, writeJson } from './storage';

const FORMATION_KEY = 'three-crowns.formation';
const validIds = new Set(availableGenerals.map((g) => g.id));

function loadFormation(): Formation {
  const raw = readJson(FORMATION_KEY);
  return raw ? sanitizeFormation(raw, validIds) : defaultFormation;
}

export function App() {
  const [screen, setScreen] = useState<ScreenId>('title');
  const [formation, setFormation] = useState(loadFormation);

  const updateFormation = (f: Formation) => {
    setFormation(f);
    writeJson(FORMATION_KEY, f);
  };

  if (screen === 'title') {
    return (
      <div className="app">
        <TitleScreen onStart={() => setScreen('heartstead')} />
        <RotateNotice />
      </div>
    );
  }

  return (
    <div className="app">
      <main className="screen-area">
        {screen === 'battle' ? (
          <BattleScreen team={formationToSpecs(formation)} />
        ) : screen === 'generals' ? (
          <GeneralsScreen />
        ) : screen === 'formation' ? (
          <FormationScreen formation={formation} onChange={updateFormation} />
        ) : (
          <PlaceholderScreen key={screen} screen={screen} />
        )}
      </main>
      <NavBar current={screen} onSelect={(s: NavScreenId) => setScreen(s)} />
      <RotateNotice />
    </div>
  );
}
