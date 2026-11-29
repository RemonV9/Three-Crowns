import { useEffect, useRef, useState } from 'react';
import { gachaConfig } from '../data/gachaConfig';
import { bannerPool, generals } from '../data/generals';
import { strings } from '../data/strings';
import type { Formation } from '../engine/formation';
import { createRng } from '../engine/rng';
import { newGame, raiseBanner, tick, withFormation, type GameState } from '../engine/state';
import { currentMission, missionLock } from '../engine/campaign';
import type { NavScreenId, ScreenId } from './screens';
import { TitleScreen } from './screens/TitleScreen';
import { RotateNotice } from './components/RotateNotice';
import { NavIcon } from './components/NavIcon';
import { ScreenFrame } from './components/ScreenFrame';
import { ScreenWipe } from './components/ScreenWipe';
import { CampaignScreen } from './campaign/CampaignScreen';
import { GeneralsScreen } from './screens/GeneralsScreen';
import { FormationScreen } from './screens/FormationScreen';
import { BannerScreen } from './banner/BannerScreen';
import { HeartsteadScreen, type HubButton } from './city/HeartsteadScreen';
import { deleteSave, loadGame, localStorageAdapter, saveGame } from '../save/storage';
import { play as playSfx, setMusic, unlockAudio } from './audio/audio';
import { SettingsPanel } from './components/SettingsPanel';
import { Advisor } from './components/Advisor';
import { nextTip } from '../data/tutorial';
import { members } from '../engine/formation';
import { teamOath, teamSpecs } from '../engine/progression';
import { teamPower } from '../engine/power';

const storage = localStorageAdapter();
const initialLoad = loadGame(storage);
const randomSeed = () => (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;

export function App() {
  const [screen, setScreen] = useState<ScreenId>('title');
  const [game, setGame] = useState<GameState>(() => (initialLoad.ok ? initialLoad.state : newGame()));
  const [hasSave, setHasSave] = useState(initialLoad.ok);
  const started = useRef(false);

  const [settings, setSettings] = useState(false);

  // Audio: unlock on the first touch, a soft tap on every button, music per screen.
  useEffect(() => {
    const onDown = () => unlockAudio();
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest('button')) playSfx('tap');
    };
    document.addEventListener('pointerdown', onDown, { capture: true });
    document.addEventListener('click', onClick, { capture: true });
    return () => {
      document.removeEventListener('pointerdown', onDown, { capture: true });
      document.removeEventListener('click', onClick, { capture: true });
    };
  }, []);
  useEffect(() => {
    if (screen !== 'battle') setMusic(screen === 'title' ? 'none' : 'town');
    if (screen !== 'title') playSfx('slide');
  }, [screen]);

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

  const tip = nextTip(game.tips, {
    screen: screen as Exclude<ScreenId, 'title'>,
    cleared: (id) => !!game.campaign.cleared[id],
    rosterSize: Object.keys(game.roster).length,
    teamSize: members(game.formation).length,
    hasWatchtower: game.city.buildings.some((b) => b.type === 'watchtower'),
    seals: game.seals,
    anyBond: Object.values(game.bond).some((b) => b.xp > 0),
  });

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
          hint={tip ? null : undefined}
          onSettings={() => setSettings(true)}
          left={[
            hub('battle', { big: true, badge: !game.campaign.cleared[currentMission(game).id] && !missionLock(game, currentMission(game), Date.now(), 5) }),
            hub('formation'),
          ]}
          right={[
            hub('generals'),
            hub('banner', { big: true, badge: game.seals >= gachaConfig.tenCost }),
          ]}
        />
      ) : screen === 'battle' ? (
        framed('battle', <CampaignScreen game={game} onChange={setGame} onFormation={() => setScreen('formation')} />)
      ) : screen === 'generals' ? (
        framed('generals', <GeneralsScreen game={game} onChange={setGame} />)
      ) : screen === 'formation' ? (
        framed(
          'formation',
          <FormationScreen
            formation={game.formation}
            owned={owned}
            power={teamPower(teamSpecs(game).map((u) => u.stats))}
            oathName={teamOath(game)?.name}
            onChange={(f: Formation) => setGame((g) => withFormation(g, f))}
          />,
        )
      ) : screen === 'banner' ? (
        framed('banner', <BannerScreen game={game} onRaise={raise} />)
      ) : null}
      <ScreenWipe key={screen} />
      {tip && <Advisor tip={tip} onDone={() => setGame((g) => ({ ...g, tips: [...g.tips, tip.id] }))} />}
      {settings && <SettingsPanel onClose={() => setSettings(false)} onResetTips={() => setGame((g) => ({ ...g, tips: [] }))} />}
      <RotateNotice />
    </div>
  );
}
