import { useEffect, useRef, useState } from 'react';
import { gachaConfig, newGameConfig } from '../data/gachaConfig';
import { bannerPool, generals } from '../data/generals';
import { teamSpecs } from '../engine/progression';
import { rewardBattleBond } from '../engine/bond';
import { rewardBattleXp } from '../engine/growth';
import { members } from '../engine/formation';
import { strings } from '../data/strings';
import type { Formation } from '../engine/formation';
import { createRng } from '../engine/rng';
import { addSeals, newGame, raiseBanner, tick, withFormation, type GameState } from '../engine/state';
import { battleUnlocked } from '../engine/city';
import type { NavScreenId, ScreenId } from './screens';
import { TitleScreen } from './screens/TitleScreen';
import { PlaceholderScreen } from './screens/PlaceholderScreen';
import { RotateNotice } from './components/RotateNotice';
import { NavIcon } from './components/NavIcon';
import { ScreenFrame } from './components/ScreenFrame';
import { BattleScreen } from './battle/BattleScreen';
import { GeneralsScreen } from './screens/GeneralsScreen';
import { FormationScreen } from './screens/FormationScreen';
import { BannerScreen } from './banner/BannerScreen';
import { HeartsteadScreen, type HubButton } from './city/HeartsteadScreen';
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
  const toTown = () => setScreen('heartstead');

  const raise = (count: 1 | 10) => {
    const result = raiseBanner(game, count, createRng(randomSeed()), bannerPool);
    if (!result) return null;
    setGame(result.state);
    return result.outcomes;
  };

  const winSkirmish = () => {
    setGame((g) => rewardBattleXp(rewardBattleBond(addSeals(g, newGameConfig.skirmishReward), members(g.formation)), members(g.formation)));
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
            toTown();
          }}
          onNewGame={() => {
            deleteSave(storage);
            started.current = true;
            const fresh = newGame();
            setGame(fresh);
            saveGame(storage, fresh);
            toTown();
          }}
        />
        <RotateNotice />
      </div>
    );
  }

  const hub = (id: NavScreenId, extra: Partial<HubButton> = {}): HubButton => ({
    id,
    label: strings.hub[id as keyof typeof strings.hub],
    icon: <NavIcon screen={id} size={extra.big ? 40 : 30} />,
    onClick: () => setScreen(id),
    ...extra,
  });

  const framed = (id: NavScreenId, content: React.ReactNode) => (
    <ScreenFrame title={strings.screens[id].title} onBack={toTown} onTown={toTown}>
      {content}
    </ScreenFrame>
  );

  return (
    <div className="app">
      {screen === 'heartstead' ? (
        <HeartsteadScreen
          game={game}
          onChange={setGame}
          left={[
            hub('battle', { big: true, locked: !battleUnlocked(game.city) }),
            hub('formation'),
          ]}
          right={[
            hub('generals'),
            hub('banner', { big: true, badge: game.seals >= gachaConfig.tenCost }),
          ]}
        />
      ) : screen === 'battle' ? (
        framed(
          'battle',
          battleUnlocked(game.city) ? (
            <BattleScreen team={teamSpecs(game)} gold={game.city.resources.gold} onVictory={winSkirmish} />
          ) : (
            <PlaceholderScreen screen="battle" text={strings.city.battleLocked} />
          ),
        )
      ) : screen === 'generals' ? (
        framed('generals', <GeneralsScreen game={game} onChange={setGame} />)
      ) : screen === 'formation' ? (
        framed(
          'formation',
          <FormationScreen formation={game.formation} owned={owned} onChange={(f: Formation) => setGame((g) => withFormation(g, f))} />,
        )
      ) : screen === 'banner' ? (
        framed('banner', <BannerScreen game={game} onRaise={raise} />)
      ) : null}
      <RotateNotice />
    </div>
  );
}
