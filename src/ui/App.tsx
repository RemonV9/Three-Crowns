import { useState } from 'react';
import type { NavScreenId, ScreenId } from './screens';
import { NavBar } from './components/NavBar';
import { TitleScreen } from './screens/TitleScreen';
import { PlaceholderScreen } from './screens/PlaceholderScreen';
import { RotateNotice } from './components/RotateNotice';
import { BattleSimScreen } from './screens/BattleSimScreen';

export function App() {
  const [screen, setScreen] = useState<ScreenId>('title');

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
        {screen === 'battle' ? <BattleSimScreen /> : <PlaceholderScreen key={screen} screen={screen} />}
      </main>
      <NavBar current={screen} onSelect={(s: NavScreenId) => setScreen(s)} />
      <RotateNotice />
    </div>
  );
}
