import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { battleTiming } from '../../data/battleTiming';
import { strings } from '../../data/strings';
import { Battle } from '../../engine/battle';
import type { BattleEvent, Outcome, StatusType, UnitSpec } from '../../engine/types';
import { PHASE_COLORS } from '../theme';
import { lungePosition, slotPosition, type Point } from './layout';
import { StatusIcon } from './StatusIcon';
import { UnitFigure } from './UnitFigure';
import { GeneralArt } from '../art/GeneralArt';

const T = battleTiming;

interface UnitView {
  hp: number;
  maxHp: number;
  meter: number;
  statuses: StatusType[];
  down: boolean;
}

type FloatKind = 'dmg' | 'crit' | 'strong' | 'weak' | 'heal' | 'shield' | 'status' | 'burn' | 'absorb';

interface Float {
  id: number;
  uid: string;
  text: string;
  kind: FloatKind;
  offset: number;
}

interface Banner {
  id: number;
  caster: string;
  name: string;
  side: 'player' | 'enemy';
  color: string;
  text: string;
}

function snapshot(battle: Battle): Record<string, UnitView> {
  const view: Record<string, UnitView> = {};
  for (const u of battle.units) {
    view[u.uid] = {
      hp: u.hp,
      maxHp: u.maxHp,
      meter: u.meter,
      statuses: u.statuses.map((s) => s.type),
      down: u.hp <= 0,
    };
  }
  return view;
}

const CANCELLED = Symbol('cancelled');

export interface BattlePrefs {
  speed: number;
  auto: boolean;
}

interface Props {
  player: UnitSpec[];
  enemy: UnitSpec[];
  seed: number;
  gold?: number;
  prefs: BattlePrefs;
  onPrefsChange: (prefs: BattlePrefs) => void;
  onRestart: () => void;
  onExit: () => void;
  /** Called once when the battle ends. Returns a reward line to show, if any. */
  onFinish?: (outcome: Exclude<Outcome, 'ongoing'>) => string | null;
}

export function BattleView({ player, enemy, seed, gold = 0, prefs, onPrefsChange, onRestart, onExit, onFinish }: Props) {
  const [battle] = useState(() => new Battle(player, enemy, { seed, auto: prefs.auto, gold }));
  const [view, setView] = useState(() => snapshot(battle));
  const [round, setRound] = useState(0);
  const [active, setActive] = useState<string | null>(null);
  const [offsets, setOffsets] = useState<Record<string, Point>>({});
  const [hits, setHits] = useState<Record<string, number>>({});
  const [floats, setFloats] = useState<Float[]>([]);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [flash, setFlash] = useState<{ id: number; color: string } | null>(null);
  const [shake, setShake] = useState(0);
  const [startBanner, setStartBanner] = useState(true);
  const [result, setResult] = useState<{ outcome: Exclude<Outcome, 'ongoing'>; seconds: number; reward: string | null } | null>(null);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const [queued, setQueued] = useState<string[]>([]);

  const speedRef = useRef(prefs.speed);
  const pendingRef = useRef<string[]>([]);
  const nextId = useRef(1);

  useEffect(() => {
    speedRef.current = prefs.speed;
    battle.auto = prefs.auto;
  }, [prefs, battle]);

  const positions = useRef<Record<string, Point>>(
    Object.fromEntries(battle.units.map((u) => [u.uid, slotPosition(u.side, u.row, u.slot)])),
  ).current;

  // ------------------------------------------------------------ playback loop
  useEffect(() => {
    let cancelled = false;
    const timers = new Set<ReturnType<typeof setTimeout>>();

    const sleep = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const t = setTimeout(() => {
          timers.delete(t);
          if (cancelled) reject(CANCELLED);
          else resolve();
        }, ms / speedRef.current);
        timers.add(t);
      });

    const later = (fn: () => void, ms: number) => {
      const t = setTimeout(() => {
        timers.delete(t);
        if (!cancelled) fn();
      }, ms / speedRef.current);
      timers.add(t);
    };

    const patch = (uid: string, change: Partial<UnitView> | ((v: UnitView) => Partial<UnitView>)) =>
      setView((prev) => {
        const cur = prev[uid]!;
        return { ...prev, [uid]: { ...cur, ...(typeof change === 'function' ? change(cur) : change) } };
      });

    const float = (uid: string, text: string, kind: FloatKind) => {
      const id = nextId.current++;
      const offset = ((id * 37) % 30) - 15;
      setFloats((f) => [...f, { id, uid, text, kind, offset }]);
      later(() => setFloats((f) => f.filter((x) => x.id !== id)), T.float);
    };

    const hit = (uid: string) => setHits((h) => ({ ...h, [uid]: (h[uid] ?? 0) + 1 }));

    const showDamage = (e: Extract<BattleEvent, { type: 'damage' }>) => {
      hit(e.target);
      if (e.reflectedFrom) float(e.reflectedFrom, strings.battle.reflected, 'status');
      if (e.absorbed > 0) float(e.target, `(${e.absorbed})`, 'absorb');
      if (e.amount > 0 || e.absorbed === 0) {
        const kind: FloatKind = e.crit ? 'crit' : e.phaseMultiplier > 1 ? 'strong' : e.phaseMultiplier < 1 ? 'weak' : 'dmg';
        float(e.target, e.crit ? `${e.amount}!` : String(e.amount), kind);
      }
      if (e.crit) setShake((s) => s + 1);
      patch(e.target, { hp: e.hpAfter });
    };

    const applyEvent = (e: BattleEvent) => {
      switch (e.type) {
        case 'damage':
          showDamage(e);
          break;
        case 'heal':
          float(e.target, `+${e.amount}`, 'heal');
          patch(e.target, { hp: e.hpAfter });
          break;
        case 'shield':
          float(e.target, `+${e.amount}`, 'shield');
          patch(e.target, (v) => ({ statuses: v.statuses.includes('shielded') ? v.statuses : [...v.statuses, 'shielded'] }));
          break;
        case 'statusApplied':
          float(e.target, strings.statusNames[e.status], 'status');
          patch(e.target, (v) => ({ statuses: v.statuses.includes(e.status) ? v.statuses : [...v.statuses, e.status] }));
          break;
        case 'statusExpired':
          patch(e.target, (v) => ({ statuses: v.statuses.filter((s) => s !== e.status) }));
          break;
        case 'meter':
          patch(e.unit, { meter: e.value });
          break;
        case 'defeated':
          patch(e.unit, { down: true, hp: 0, meter: 0, statuses: [] });
          break;
        default:
          break;
      }
    };

    const play = async (events: BattleEvent[]) => {
      let inStratagem = false;
      for (const e of events) {
        switch (e.type) {
          case 'roundStart':
            setRound(e.round);
            await sleep(T.roundStart);
            break;
          case 'turnStart':
            setActive(e.unit);
            break;
          case 'attack': {
            const from = positions[e.source]!;
            const to = positions[e.target]!;
            const p = lungePosition(from, to);
            setOffsets((o) => ({ ...o, [e.source]: { x: p.x - from.x, y: p.y - from.y } }));
            await sleep(T.lunge);
            break;
          }
          case 'damage':
            applyEvent(e);
            if (!inStratagem) {
              await sleep(T.hit);
              setOffsets({});
              await sleep(T.recover);
            }
            break;
          case 'statusDamage':
            hit(e.target);
            float(e.target, String(e.amount), 'burn');
            patch(e.target, { hp: e.hpAfter });
            await sleep(T.burn);
            break;
          case 'stunned':
            float(e.unit, strings.battle.stunned, 'status');
            await sleep(T.stunned);
            break;
          case 'stratagem': {
            const caster = battle.unit(e.source);
            const colors = PHASE_COLORS[caster.phase];
            setActive(e.source);
            patch(e.source, { meter: 0 });
            setFlash({ id: nextId.current++, color: colors.main });
            setBanner({ id: nextId.current++, caster: caster.name, name: e.name, side: caster.side, color: colors.main, text: colors.light });
            pendingRef.current = pendingRef.current.filter((u) => u !== e.source);
            setQueued([...pendingRef.current]);
            await sleep(T.stratagemIntro);
            inStratagem = true;
            setShake((s) => s + 1);
            break;
          }
          case 'defeated':
            applyEvent(e);
            if (!inStratagem) await sleep(T.defeated);
            break;
          case 'battleEnd':
            break;
          default:
            applyEvent(e);
        }
      }
      if (inStratagem) {
        await sleep(T.stratagemImpact);
        setBanner(null);
      }
      setOffsets({});
    };

    const run = async () => {
      const started = performance.now();
      try {
        await sleep(T.intro);
        setStartBanner(false);
        while (battle.outcome === 'ongoing') {
          let events: BattleEvent[] = [];
          while (events.length === 0 && pendingRef.current.length > 0) {
            const uid = pendingRef.current.shift()!;
            setQueued([...pendingRef.current]);
            events = battle.activateStratagem(uid);
          }
          if (events.length === 0) events = battle.step();
          await play(events);
          setView(snapshot(battle));
        }
        setActive(null);
        const outcome = battle.outcome as Exclude<Outcome, 'ongoing'>;
        setResult({
          outcome,
          seconds: Math.round((performance.now() - started) / 1000),
          reward: onFinishRef.current?.(outcome) ?? null,
        });
      } catch (err) {
        if (err !== CANCELLED) throw err;
      }
    };

    void run();
    return () => {
      cancelled = true;
      for (const t of timers) clearTimeout(t);
    };
  }, [battle, positions]);

  // -------------------------------------------------------------- interaction
  const requestStratagem = useCallback(
    (uid: string) => {
      if (!battle.canActivate(uid) || pendingRef.current.includes(uid)) return;
      pendingRef.current.push(uid);
      setQueued([...pendingRef.current]);
    },
    [battle],
  );

  const setSpeed = (speed: number) => onPrefsChange({ ...prefs, speed });
  const toggleAuto = () => onPrefsChange({ ...prefs, auto: !prefs.auto });

  // ------------------------------------------------------------------- render
  const rootStyle = { '--spd': prefs.speed } as CSSProperties;
  const players = battle.side('player');

  return (
    <div className="battle-root" style={rootStyle}>
      <div className="battle-topbar">
        <button type="button" className="btn-small" onClick={onExit}>
          {strings.battle.retreat}
        </button>
        <div className="battle-round">{round > 0 ? strings.battle.round(round) : ''}</div>
        <div className="battle-controls">
          {T.speeds.map((s) => (
            <button
              key={s}
              type="button"
              className={`btn-small${prefs.speed === s ? ' is-on' : ''}`}
              onClick={() => setSpeed(s)}
            >
              {s}×
            </button>
          ))}
          <button type="button" className={`btn-small btn-auto${prefs.auto ? ' is-on' : ''}`} onClick={toggleAuto}>
            {strings.battle.auto}
          </button>
        </div>
      </div>

      <div className="battle-field" style={{ animationName: shake ? (shake % 2 ? 'shake-a' : 'shake-b') : 'none' }}>
        <BattleBackdrop />
        {battle.units.map((u) => {
          const v = view[u.uid]!;
          const base = positions[u.uid]!;
          const off = offsets[u.uid] ?? { x: 0, y: 0 };
          const hitCount = hits[u.uid] ?? 0;
          const ready = u.side === 'player' && !v.down && v.meter >= battle.config.meterMax && u.stratagem;
          return (
            <div
              key={u.uid}
              className={`bf-unit side-${u.side}${v.down ? ' is-down' : ''}${active === u.uid ? ' is-active' : ''}${ready ? ' is-ready' : ''}`}
              style={{ left: `${base.x + off.x}%`, top: `${base.y + off.y}%`, zIndex: Math.round(base.y) }}
              onClick={() => u.side === 'player' && requestStratagem(u.uid)}
            >
              <div className="bf-bars">
                <div className="bf-statuses">
                  {v.statuses.map((s) => (
                    <StatusIcon key={s} type={s} />
                  ))}
                </div>
                <div className={`bar bar-hp side-${u.side}`}>
                  <span style={{ width: `${(v.hp / v.maxHp) * 100}%` }} />
                </div>
                {u.stratagem && (
                  <div className="bar bar-meter">
                    <span style={{ width: `${(v.meter / battle.config.meterMax) * 100}%` }} />
                  </div>
                )}
              </div>
              <div
                className="bf-figure"
                style={{ animationName: hitCount ? (hitCount % 2 ? 'hit-a' : 'hit-b') : 'none' }}
              >
                {u.side === 'player' ? (
                  <GeneralArt id={u.id} variant="chibi" expression={v.down ? 'sad' : 'neutral'} />
                ) : (
                  <UnitFigure phase={u.phase} weapon={u.weapon} side={u.side} />
                )}
              </div>
              <div className="bf-name">{u.name}</div>
              {floats
                .filter((f) => f.uid === u.uid)
                .map((f) => (
                  <span key={f.id} className={`float float-${f.kind}`} style={{ marginLeft: `${f.offset}px` }}>
                    {f.text}
                  </span>
                ))}
            </div>
          );
        })}

        {flash && <div key={flash.id} className="bf-flash" style={{ background: flash.color }} />}
        {banner && (
          <div key={banner.id} className={`bf-banner side-${banner.side}`} style={{ borderColor: banner.color }}>
            <small>{banner.caster}</small>
            <strong style={{ color: banner.text, textShadow: `0 0 14px ${banner.color}, 0 2px 0 #000` }}>{banner.name}</strong>
          </div>
        )}
        {startBanner && <div className="bf-start">{strings.battle.start}</div>}

        {result && (
          <div className={`bf-result is-${result.outcome}`}>
            <h2>{result.outcome === 'victory' ? strings.battle.victory : strings.battle.defeat}</h2>
            <p>{strings.battle.stats(Math.min(battle.round, battle.config.maxRounds), result.seconds)}</p>
            {result.reward && <p className="bf-reward">{result.reward}</p>}
            <div className="bf-result-buttons">
              <button type="button" className="btn-seal" onClick={onRestart}>
                {strings.battle.fightAgain}
              </button>
              <button type="button" className="btn-small" onClick={onExit}>
                {strings.battle.leave}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="battle-hud">
        {players.map((u) => {
          const v = view[u.uid]!;
          const ready = !v.down && !!u.stratagem && v.meter >= battle.config.meterMax;
          const isQueued = queued.includes(u.uid);
          const color = PHASE_COLORS[u.phase];
          return (
            <button
              key={u.uid}
              type="button"
              className={`hud-card${ready ? ' is-ready' : ''}${v.down ? ' is-down' : ''}${isQueued ? ' is-queued' : ''}`}
              style={{ '--phase': color.main } as CSSProperties}
              disabled={v.down}
              onClick={() => requestStratagem(u.uid)}
            >
              <GeneralArt id={u.id} variant="card" expression={v.down ? 'sad' : 'neutral'} className="hud-portrait" />
              <span className="hud-info">
                <span className="hud-name">{u.name}</span>
                <span className="bar bar-hp side-player">
                  <span style={{ width: `${(v.hp / v.maxHp) * 100}%` }} />
                </span>
                <span className="bar bar-meter">
                  <span style={{ width: `${(v.meter / battle.config.meterMax) * 100}%` }} />
                </span>
                <span className="hud-skill">
                  {isQueued ? strings.battle.queued : ready ? strings.battle.ready : u.stratagem?.name}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function BattleBackdrop() {
  return (
    <svg className="bf-backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="bf-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#140f1c" />
          <stop offset="0.55" stopColor="#3a1a26" />
          <stop offset="1" stopColor="#6b2a22" />
        </linearGradient>
        <linearGradient id="bf-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2a22" />
          <stop offset="1" stopColor="#1a120f" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#bf-sky)" />
      <circle cx="1040" cy="120" r="60" fill="#e8c26a" opacity="0.15" />
      <path d="M0 260 L120 200 L230 240 L380 170 L520 230 L640 190 L800 240 L950 180 L1100 230 L1280 200 V330 H0 Z" fill="#2a1520" />
      {/* ruined wall */}
      <path
        d="M0 300 H180 V270 H200 V300 H420 V280 H440 V250 H470 V300 H760 V275 H790 V300 H1010 V265 H1030 V300 H1280 V340 H0 Z"
        fill="#1f1418"
      />
      <rect y="330" width="1280" height="390" fill="url(#bf-ground)" />
      <ellipse cx="640" cy="560" rx="560" ry="120" fill="#000" opacity="0.18" />
      {[160, 540, 900, 1180].map((x) => (
        <g key={x}>
          <line x1={x} y1="296" x2={x} y2="318" stroke="#2a1a14" strokeWidth="2" />
          <circle cx={x} cy="290" r="7" fill="#ff9a3c" opacity="0.85" />
          <circle cx={x} cy="290" r="18" fill="#ff9a3c" opacity="0.15" />
        </g>
      ))}
    </svg>
  );
}
