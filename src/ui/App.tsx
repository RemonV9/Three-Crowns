import { useEffect, useRef, useState } from 'react';
import { newGameConfig } from '../data/gachaConfig';
import { bannerPool, formationToSpecs, generals } from '../data/generals';
import { strings } from '../data/strings';
import type { Formation } from '../engine/formation';
import { createRng } from '../engine/rng';
import { addSeals, newGame, raiseBanner, tick, withFormation, type GameState } from '../engine/state';
import { battleUnlocked } from '../engine/city';
import type { NavScreenId, ScreenId } from './screens';
import { NavBar } from './components/NavBar';
import { TitleScreen } from './screens/TitleScreen';
import { PlaceholderScreen } from './screens/PlaceholderScreen';
import { RotateNotice } from './components/RotateNotice';
import { BattleScreen } from './battle/BattleScreen';
import { GeneralsScreen } from './screens/GeneralsScreen';
import { FormationScreen } from './screens/FormationScreen';
import { BannerScreen } from './banner/BannerScreen';
import { HeartsteadScreen } from './city/HeartsteadScreen';
import { deleteSave, loadGame, localStorageAdapter, saveGame } from '../save/storage';

const storage = localStorageAdapter();
const initialLoad = loadGame(storage);

const randomSeed = () => (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;

export function App() {
  const [screen, setScreen] = useState<ScreenId>('title');
  const [game, setGame] = useState<GameState>(() => (initialLoad.ok ? initialLoad.state : newGame()));
  const [hasSave, setHasSave] = useState(initialLoad.ok);
  const started = useRef(false);

  // Finish construction in real time.
  useEffect(() => {
    const timer = setInterval(() => setGame((g) => tick(g, Date.now())), 1000);
    return () => clearInterval(timer);
  }, []);

  // Autosave every change once a game is running.
  useEffect(() => {
    if (!started.current) return;
    saveGame(storage, game);
    setHasSave(true);
  }, [game]);

  const owned = generals.filter((g) => g.id in game.roster);

  const raise = (count: 1 | 10) => {
    const result = raiseBanner(game, count, createRng(randomSeed()), bannerPool);
    if (!result) return null;
    setGame(result.state);
    return result.outcomes;
  };

  const winSkirmish = () => {
    setGame((g) => addSeals(g, newGameConfig.skirmishReward));
    return strings.battle.reward(newGameConfig.skirmishReward);
  };

  if (screen === 'title') {
    return (
      <div className="app">
        <TitleScreen
          hasSave={hasSave}
          notice={!initialLoad.ok && initialLoad.reason !== 'empty' ? strings.game.loadFailed : null}
          onContinue={() => {
            started.current = true;
            setScreen('heartstead');
          }}
          onNewGame={() => {
            deleteSave(storage);
            started.current = true;
            const fresh = newGame();
            setGame(fresh);
            saveGame(storage, fresh);
            setScreen('heartstead');
          }}
        />
        <RotateNotice />
      </div>
    );
  }

  return (
    <div className="app">
      <main className="screen-area">
        {screen === 'heartstead' ? (
          <HeartsteadScreen game={game} onChange={setGame} />
        ) : screen === 'battle' ? (
          battleUnlocked(game.city) ? (
            <BattleScreen team={formationToSpecs(game.formation, game.roster)} gold={game.city.resources.gold} onVictory={winSkirmish} />
          ) : (
            <PlaceholderScreen screen="battle" text={strings.city.battleLocked} />
          )
        ) : screen === 'generals' ? (
          <GeneralsScreen roster={game.roster} />
        ) : screen === 'formation' ? (
          <FormationScreen
            formation={game.formation}
            owned={owned}
            onChange={(f: Formation) => setGame((g) => withFormation(g, f))}
          />
        ) : screen === 'banner' ? (
          <BannerScreen game={game} onRaise={raise} />
        ) : (
          <PlaceholderScreen key={screen} screen={screen} />
        )}
      </main>
      <NavBar current={screen} onSelect={(s: NavScreenId) => setScreen(s)} />
      <RotateNotice />
    </div>
  );
}
