import { useEffect, useState, type CSSProperties } from 'react';
import { gifts as giftDefs } from '../../data/bond';
import type { ResourceId } from '../../data/buildings';
import { enemies } from '../../data/enemies';
import { generals } from '../../data/generals';
import { campaignConfig, chapter1, type MissionDef } from '../../data/missions';
import { story } from '../../data/story';
import { strings } from '../../data/strings';
import { rewardBattleBond } from '../../engine/bond';
import {
  completeMission,
  currentMission,
  guestSpecs,
  missionLock,
  nextStaminaIn,
  spendStamina,
  staminaNow,
  starsFor,
  waveSpecs,
  type RewardSummary,
} from '../../engine/campaign';
import { members } from '../../engine/formation';
import { rewardBattleXp } from '../../engine/growth';
import { teamPower } from '../../engine/power';
import { teamOath, teamSpecs } from '../../engine/progression';
import { createRng } from '../../engine/rng';
import type { GameState } from '../../engine/state';
import type { UnitSpec } from '../../engine/types';
import { GeneralArt } from '../art/GeneralArt';
import { PhaseIcon } from '../art/CardParts';
import { BattleView, type BattlePrefs, type BattleResult } from '../battle/BattleView';
import '../battle/battle.css';
import { ResourceIcon } from '../city/ResourceIcon';
import { play as playSfx, setMusic } from '../audio/audio';
import { SceneView } from '../story/SceneView';
import { MapBackground, NodeIcon } from './MapArt';
import { loadPrefs, savePrefs } from './prefs';
import './campaign.css';

const t = strings.campaign;
const randomSeed = () => (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;

interface Props {
  game: GameState;
  onChange: (update: (g: GameState) => GameState) => void;
  onFormation: () => void;
}

type Run =
  | { stage: 'before'; mission: MissionDef; first: boolean }
  | { stage: 'battle'; mission: MissionDef; first: boolean; seed: number; team: UnitSpec[] }
  | { stage: 'result'; mission: MissionDef; first: boolean; result: BattleResult; stars: number; summary: RewardSummary | null }
  | { stage: 'after'; mission: MissionDef };

function Stars({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <span className="m-stars" style={{ fontSize: size }}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= n ? 'is-on' : ''}>
          ★
        </span>
      ))}
    </span>
  );
}

function RewardList({ seals, resources, gifts }: { seals?: number; resources?: Partial<Record<ResourceId, number>>; gifts?: string[] }) {
  return (
    <div className="m-rewards">
      {!!seals && (
        <span>
          <ResourceIcon id="seals" size={18} /> {seals}
        </span>
      )}
      {(Object.entries(resources ?? {}) as [ResourceId, number][]).map(([k, v]) => (
        <span key={k}>
          <ResourceIcon id={k} size={18} /> {v}
        </span>
      ))}
      {(gifts ?? []).map((g, i) => (
        <span key={i}>
          <ResourceIcon id="gifts" size={18} /> {giftDefs[g as keyof typeof giftDefs]?.name ?? g}
        </span>
      ))}
    </div>
  );
}

function Sortie({
  game,
  mission,
  now,
  onClose,
  onFormation,
  onStart,
}: {
  game: GameState;
  mission: MissionDef;
  now: number;
  onClose: () => void;
  onFormation: () => void;
  onStart: () => void;
}) {
  const team = teamSpecs(game);
  const lock = missionLock(game, mission, now, team.length);
  const best = game.campaign.cleared[mission.id] ?? 0;
  const enemyIds = [...new Set(mission.waves.flat().map((e) => e.id))];
  const oath = teamOath(game);
  return (
    <div className="sortie-backdrop" onClick={onClose}>
      <div className="sortie" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal>
        <header className="sortie-head">
          <h3>
            {mission.number}. {mission.name}
          </h3>
          <Stars n={best} size={18} />
        </header>
        <p className="sortie-desc">{mission.description}</p>
        <div className="sortie-facts">
          <span>
            {t.recommended}: <PhaseIcon phase={mission.recommended} size={18} /> {strings.phaseNames[mission.recommended]}
          </span>
          <span>{t.waves(mission.waves.length)}</span>
          <span>
            {t.cost}: {mission.stamina > 0 ? `${mission.stamina} ${t.stamina}` : t.free}
          </span>
        </div>
        <div className="sortie-enemies">
          <small>{t.enemies}:</small>
          {enemyIds.map((id) => (
            <span key={id} className="sortie-enemy">
              <PhaseIcon phase={enemies[id]!.phase} size={16} /> {enemies[id]!.name}
            </span>
          ))}
        </div>
        <div className="sortie-team">
          <div className="sortie-team-head">
            <small>{t.team}</small>
            <strong>
              {t.power}: {teamPower(team.map((u) => u.stats))}
            </strong>
          </div>
          <div className="sortie-cards">
            {team.map((u) => (
              <div key={u.id} className="sortie-card">
                <GeneralArt id={u.id} variant="card" />
              </div>
            ))}
            {Array.from({ length: Math.max(0, 5 - team.length) }, (_, i) => (
              <div key={`e${i}`} className="sortie-card is-empty" />
            ))}
          </div>
          {!!mission.guests?.length && <small className="sortie-note">{t.helpers(mission.guests.length)}</small>}
          {oath && <small className="sortie-note is-oath">❀ {oath.name}</small>}
        </div>
        <div className="sortie-reward">
          <small>{best ? t.repeat : t.rewards}</small>
          {!best && <RewardList seals={mission.firstClear.seals} resources={mission.firstClear.resources} gifts={mission.firstClear.gifts} />}
          <small className="sortie-note">{t.starsHelp}</small>
        </div>
        {lock && <p className="sortie-lock">{t.locks[lock]}</p>}
        <div className="sortie-buttons">
          <button type="button" className="btn-small" onClick={onFormation}>
            {t.formation}
          </button>
          <button type="button" className={`sortie-go${lock ? ' is-disabled' : ''}`} disabled={!!lock} onClick={onStart}>
            {t.sortie}
          </button>
        </div>
      </div>
    </div>
  );
}

function ResultScreen({ run, onContinue }: { run: Extract<Run, { stage: 'result' }>; onContinue: () => void }) {
  const won = run.result.won;
  useEffect(() => {
    playSfx(won ? 'victory' : 'defeat');
  }, [won]);
  return (
    <div className={`m-result${won ? ' is-victory' : ' is-defeat'}`}>
      {won && (
        <div className="confetti" aria-hidden>
          {Array.from({ length: 40 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${(i * 37) % 100}%`,
                background: ['#ffd45a', '#e0323c', '#3fb68b', '#3b49c9', '#f7b6c8'][i % 5],
                animationDelay: `${(i % 10) * 0.12}s`,
                animationDuration: `${2.2 + (i % 4) * 0.4}s`,
              }}
            />
          ))}
        </div>
      )}
      <h2>{won ? t.victory : t.defeat}</h2>
      {won && <Stars n={run.stars} size={44} />}
      {won && run.summary && (
        <>
          {run.summary.firstClear && <p className="m-ribbon">{t.firstClear}</p>}
          <RewardList seals={run.summary.seals} resources={run.summary.resources} gifts={run.summary.gifts} />
          {run.summary.chapterComplete && <p className="m-chapter">{t.chapterDone}</p>}
          <p className="m-note">{t.teamGain}</p>
        </>
      )}
      {!won && <p className="m-note">{t.tryAgain}</p>}
      <button type="button" className="btn-seal" onClick={onContinue}>
        {t.continue}
      </button>
    </div>
  );
}

/** Battle tab: the Chapter 1 map, the sortie panel and the mission flow. */
export function CampaignScreen({ game, onChange, onFormation }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [selected, setSelected] = useState<MissionDef | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [prefs, setPrefs] = useState<BattlePrefs>(loadPrefs);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setMusic(run?.stage === 'battle' ? 'battle' : 'town');
  }, [run?.stage]);

  const stamina = staminaNow(game.campaign, now);
  const nextIn = nextStaminaIn(game.campaign, now);
  const current = currentMission(game);
  const leader = members(game.formation)[0] ?? generals.find((g) => g.id in game.roster)?.id ?? 'xu_lan';

  const start = (m: MissionDef) => {
    const at = Date.now();
    const paid = spendStamina(game, m, at);
    if (!paid) return;
    onChange(() => paid);
    setSelected(null);
    const first = !game.campaign.cleared[m.id];
    const team = teamSpecs(paid);
    if (first && m.storyBefore && story[m.storyBefore]) setRun({ stage: 'before', mission: m, first });
    else setRun({ stage: 'battle', mission: m, first, seed: randomSeed(), team });
  };

  const finishBattle = (m: MissionDef, first: boolean, result: BattleResult) => {
    if (!result.won) {
      setRun({ stage: 'result', mission: m, first, result, stars: 0, summary: null });
      return;
    }
    const stars = starsFor(true, result.anyFell, result.rounds, result.waves);
    const ids = members(game.formation).filter((id) => id in game.roster);
    const preview = completeMission(game, m, stars, createRng(result.seconds + result.rounds));
    onChange((g) => {
      const done = completeMission(g, m, stars, createRng(result.seconds + result.rounds)).state;
      return rewardBattleXp(rewardBattleBond(done, ids), ids);
    });
    setRun({ stage: 'result', mission: m, first, result, stars, summary: preview.summary });
  };

  const updatePrefs = (p: BattlePrefs) => {
    setPrefs(p);
    savePrefs(p);
  };

  const missions = chapter1.missions;
  const path = missions.map((m) => `${m.map.x * 16},${m.map.y * 9}`).join(' ');
  const reached = missions.filter((m) => game.campaign.cleared[m.id]).length;
  const donePath = missions
    .slice(0, Math.min(missions.length, reached + 1))
    .map((m) => `${m.map.x * 16},${m.map.y * 9}`)
    .join(' ');

  return (
    <section className="campaign">
      <div className="map">
        <MapBackground />
        <svg className="map-path" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <polyline points={path} fill="none" stroke="rgba(90,70,50,0.55)" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={donePath} fill="none" stroke="#f3d98a" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {missions.map((m) => {
          const cleared = game.campaign.cleared[m.id] ?? 0;
          const open = !missionLock(game, m, now, 1) || missionLock(game, m, now, 1) === 'stamina' || missionLock(game, m, now, 1) === 'watchtower';
          return (
            <button
              key={m.id}
              type="button"
              className={`map-node${cleared ? ' is-cleared' : ''}${open ? '' : ' is-locked'}${m.id === current.id ? ' is-current' : ''}`}
              style={{ left: `${m.map.x}%`, top: `${m.map.y}%` } as CSSProperties}
              onClick={() => open && setSelected(m)}
            >
              <NodeIcon icon={m.icon} />
              <span className="map-node-label">
                {m.number}. {m.name}
              </span>
              {cleared > 0 && <Stars n={cleared} />}
              {m.id === current.id && (
                <span className="map-leader">
                  <GeneralArt id={leader} variant="chibi" />
                </span>
              )}
            </button>
          );
        })}
        <div className="map-chest" style={{ left: '96%', top: '12%' }}>
          <ResourceIcon id="seals" size={26} />
          <small>{game.campaign.chapterRewarded.includes(chapter1.id) ? '✓' : `+${chapter1.reward.seals}`}</small>
        </div>
        <div className="map-stamina">
          <strong>
            ⚡ {stamina}/{campaignConfig.staminaMax}
          </strong>
          <small>{nextIn > 0 ? t.staminaNext(Math.floor(nextIn / 60000), Math.floor((nextIn % 60000) / 1000)) : t.staminaFull}</small>
        </div>
      </div>

      {selected && (
        <Sortie
          game={game}
          mission={selected}
          now={now}
          onClose={() => setSelected(null)}
          onFormation={onFormation}
          onStart={() => start(selected)}
        />
      )}

      {run?.stage === 'before' && story[run.mission.storyBefore!] && (
        <SceneView
          place={story[run.mission.storyBefore!]!.place}
          lines={story[run.mission.storyBefore!]!.lines}
          onDone={() => setRun({ stage: 'battle', mission: run.mission, first: run.first, seed: randomSeed(), team: teamSpecs(game) })}
        />
      )}

      {run?.stage === 'battle' && (
        <BattleView
          key={run.seed}
          player={[...run.team, ...guestSpecs(run.mission, run.team)]}
          waves={waveSpecs(run.mission)}
          seed={run.seed}
          gold={game.city.resources.gold}
          oath={teamOath(game)}
          prefs={prefs}
          onPrefsChange={updatePrefs}
          onExit={() => setRun(null)}
          onComplete={(result) => finishBattle(run.mission, run.first, result)}
        />
      )}

      {run?.stage === 'result' && (
        <ResultScreen
          run={run}
          onContinue={() => {
            const after = run.mission.storyAfter;
            if (run.result.won && run.first && after && story[after]) setRun({ stage: 'after', mission: run.mission });
            else setRun(null);
          }}
        />
      )}

      {run?.stage === 'after' && story[run.mission.storyAfter!] && (
        <SceneView
          place={story[run.mission.storyAfter!]!.place}
          lines={story[run.mission.storyAfter!]!.lines}
          onDone={() => setRun(null)}
        />
      )}
    </section>
  );
}
