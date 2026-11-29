import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { battleTiming } from '../../data/battleTiming';
import { strings } from '../../data/strings';
import { Battle } from '../../engine/battle';
import type { BattleEvent, StatusType, Unit, UnitSpec } from '../../engine/types';
import { PHASE_COLORS } from '../theme';
import { lungePosition, slotPosition, type Point } from './layout';
import { StatusIcon } from './StatusIcon';
import { EnemyFigure } from './EnemyFigure';
import { GeneralArt } from '../art/GeneralArt';
import { play as playSfx } from '../audio/audio';
import { generalsById } from '../../data/generals';
import type { OathDef } from '../../data/oaths';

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
  /** Who is shown in the cut-in: a general id, or an enemy unit's look. */
  portraits: { id: string; phase: Unit['phase']; weapon: Unit['weapon']; general: boolean }[];
}

type Pose = 'attack' | 'shoot' | 'cast' | 'cheer';

interface Projectile {
  id: number;
  kind: 'bolt' | 'orb';
  from: Point;
  to: Point;
  color: string;
  angle: number;
}

interface Slash {
  id: number;
  uid: string;
  color: string;
  dir: number;
}

const RANGED = new Set(['crossbow', 'strategist']);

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

export interface BattleResult {
  won: boolean;
  anyFell: boolean;
  rounds: number;
  waves: number;
  seconds: number;
}

interface Props {
  player: UnitSpec[];
  /** Enemy units per wave; the next wave arrives when one is cleared. */
  waves: UnitSpec[][];
  seed: number;
  gold?: number;
  oath?: OathDef;
  prefs: BattlePrefs;
  onPrefsChange: (prefs: BattlePrefs) => void;
  /** Retreat: leave the battle without a result. */
  onExit: () => void;
  /** Called once when the battle is won or lost. */
  onComplete: (result: BattleResult) => void;
}

export function BattleView({ player, waves, seed, gold = 0, oath, prefs, onPrefsChange, onExit, onComplete }: Props) {
  const [battle] = useState(() => new Battle(player, waves[0] ?? [], { seed, auto: prefs.auto, gold, oath }));
  const [wave, setWave] = useState(1);
  const [oathMeter, setOathMeter] = useState(0);
  const [oathQueued, setOathQueued] = useState(false);
  const oathRef = useRef(false);
  const [view, setView] = useState(() => snapshot(battle));
  const [round, setRound] = useState(0);
  const [active, setActive] = useState<string | null>(null);
  const [offsets, setOffsets] = useState<Record<string, Point>>({});
  const [hits, setHits] = useState<Record<string, number>>({});
  const [floats, setFloats] = useState<Float[]>([]);
  const [sparks, setSparks] = useState<{ id: number; uid: string; color: string; big: boolean }[]>([]);
  const [poses, setPoses] = useState<Record<string, Pose>>({});
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [slashes, setSlashes] = useState<Slash[]>([]);
  const [cheering, setCheering] = useState(false);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [flash, setFlash] = useState<{ id: number; color: string } | null>(null);
  const [shake, setShake] = useState(0);
  const [startBanner, setStartBanner] = useState<string | null>(waves.length > 1 ? strings.battle.wave(1, waves.length) : strings.battle.start);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const [queued, setQueued] = useState<string[]>([]);

  const speedRef = useRef(prefs.speed);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const pendingRef = useRef<string[]>([]);
  const nextId = useRef(1);

  useEffect(() => {
    speedRef.current = prefs.speed;
    battle.auto = prefs.auto;
  }, [prefs, battle]);

  const positions = useRef<Record<string, Point>>({}).current;
  for (const u of battle.units) positions[u.uid] ??= slotPosition(u.side, u.row, u.slot);

  // ------------------------------------------------------------ playback loop
  useEffect(() => {
    let cancelled = false;
    const timers = new Set<ReturnType<typeof setTimeout>>();

    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const t = setTimeout(() => {
          timers.delete(t);
          if (cancelled) reject(CANCELLED);
          else resolve();
        }, ms);
        timers.add(t);
      });

    // Waits the scaled time, then holds while the battle is paused.
    const sleep = async (ms: number) => {
      await wait(ms / speedRef.current);
      while (pausedRef.current) await wait(100);
    };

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

    const pose = (uid: string, p: Pose, ms: number) => {
      setPoses((ps) => ({ ...ps, [uid]: p }));
      later(() => setPoses((ps) => (ps[uid] === p ? Object.fromEntries(Object.entries(ps).filter(([k]) => k !== uid)) : ps)), ms);
    };

    const shoot = (source: Unit, targetUid: string) => {
      const from = positions[source.uid]!;
      const to = positions[targetUid]!;
      const id = nextId.current++;
      const kind = source.weapon === 'crossbow' ? 'bolt' : 'orb';
      // Field is ~16:9, so scale the % vector before taking the angle.
      const angle = (Math.atan2((to.y - from.y) * 9, (to.x - from.x) * 16) * 180) / Math.PI;
      setProjectiles((pr) => [...pr, { id, kind, from: { x: from.x, y: from.y - 9 }, to: { x: to.x, y: to.y - 9 }, color: PHASE_COLORS[source.phase].light, angle }]);
      later(() => setProjectiles((pr) => pr.filter((x) => x.id !== id)), T.projectile);
    };

    const slash = (source: Unit | undefined, targetUid: string) => {
      const id = nextId.current++;
      setSlashes((sl) => [...sl, { id, uid: targetUid, color: source ? PHASE_COLORS[source.phase].light : '#fff', dir: source?.side === 'enemy' ? -1 : 1 }]);
      later(() => setSlashes((sl) => sl.filter((x) => x.id !== id)), 300);
    };

    const showDamage = (e: Extract<BattleEvent, { type: 'damage' }>) => {
      hit(e.target);
      const sparkId = nextId.current++;
      const src = battle.units.find((u) => u.uid === e.source);
      setSparks((sp) => [...sp, { id: sparkId, uid: e.target, color: src ? PHASE_COLORS[src.phase].light : '#fff', big: e.crit }]);
      later(() => setSparks((sp) => sp.filter((x) => x.id !== sparkId)), 520);
      if (src && !RANGED.has(src.weapon) && !e.reflectedFrom) slash(src, e.target);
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
      let burstSound = false;
      for (const e of events) {
        // Sounds (one hit sound per burst of simultaneous Stratagem hits).
        if (e.type === 'damage' && (!inStratagem || !burstSound)) {
          playSfx(e.crit ? 'crit' : 'hit');
          if (inStratagem) burstSound = true;
        } else if (e.type === 'heal' && !burstSound) {
          playSfx('heal');
          burstSound = inStratagem;
        } else if (e.type === 'shield' && !burstSound) {
          playSfx('shield');
          burstSound = inStratagem;
        } else if (e.type === 'defeated') playSfx('defeated');
        else if (e.type === 'stratagem') playSfx('stratagem');
        else if (e.type === 'oath') playSfx('oath');
        switch (e.type) {
          case 'roundStart':
            setRound(e.round);
            await sleep(T.roundStart);
            break;
          case 'turnStart':
            setActive(e.unit);
            break;
          case 'attack': {
            const source = battle.unit(e.source);
            if (RANGED.has(source.weapon)) {
              pose(e.source, source.weapon === 'crossbow' ? 'shoot' : 'cast', T.projectile + 120);
              await sleep(source.weapon === 'crossbow' ? 60 : 140);
              shoot(source, e.target);
              await sleep(T.projectile);
            } else {
              const from = positions[e.source]!;
              const to = positions[e.target]!;
              const p = lungePosition(from, to);
              setOffsets((o) => ({ ...o, [e.source]: { x: p.x - from.x, y: p.y - from.y } }));
              pose(e.source, 'attack', T.lunge + T.hit);
              await sleep(T.lunge);
            }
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
            setBanner({
              id: nextId.current++,
              caster: caster.name,
              name: e.name,
              side: caster.side,
              color: colors.main,
              text: colors.light,
              portraits: [{ id: caster.id, phase: caster.phase, weapon: caster.weapon, general: !!generalsById[caster.id] }],
            });
            pose(e.source, 'cast', T.stratagemIntro + T.stratagemImpact);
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
          case 'oath': {
            setFlash({ id: nextId.current++, color: '#f7a8c4' });
            setBanner({
              id: nextId.current++,
              caster: oath?.name ?? '',
              name: e.name,
              side: 'player',
              color: '#f28ab0',
              text: '#ffe6ef',
              portraits: battle
                .side('player')
                .filter((u) => oath?.members.includes(u.id) && u.hp > 0)
                .map((u) => ({ id: u.id, phase: u.phase, weapon: u.weapon, general: true })),
            });
            oathRef.current = false;
            setOathQueued(false);
            await sleep(T.stratagemIntro * 1.3);
            inStratagem = true;
            setShake((s) => s + 1);
            break;
          }
          case 'oathMeter':
            setOathMeter(e.value);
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
        setStartBanner(null);
        for (;;) {
          while (battle.outcome === 'ongoing') {
            let events: BattleEvent[] = [];
            if (oathRef.current) events = battle.activateOath();
            oathRef.current = false;
            while (events.length === 0 && pendingRef.current.length > 0) {
              const uid = pendingRef.current.shift()!;
              setQueued([...pendingRef.current]);
              events = battle.activateStratagem(uid);
            }
            if (events.length === 0) events = battle.step();
            await play(events);
            setView(snapshot(battle));
          }
          if (battle.outcome !== 'victory' || battle.wave >= waves.length) break;
          // Next wave: the defeated enemies clear and new ones march in.
          await sleep(T.waveGap);
          battle.nextWave(waves[battle.wave]!);
          playSfx('wave');
          for (const u of battle.units) positions[u.uid] ??= slotPosition(u.side, u.row, u.slot);
          setWave(battle.wave);
          setView(snapshot(battle));
          setStartBanner(strings.battle.wave(battle.wave, waves.length));
          await sleep(T.intro);
          setStartBanner(null);
        }
        setActive(null);
        if (battle.outcome === 'victory') {
          setCheering(true);
          setStartBanner(strings.battle.victory);
          await wait(1500);
        } else {
          await wait(700);
        }
        onCompleteRef.current({
          won: battle.outcome === 'victory',
          anyFell: battle.anyFell,
          rounds: battle.round,
          waves: battle.wave,
          seconds: Math.round((performance.now() - started) / 1000),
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

  const requestOath = () => {
    if (!battle.canActivateOath() || oathRef.current) return;
    oathRef.current = true;
    setOathQueued(true);
  };

  const cycleSpeed = () => {
    const speeds = T.speeds as readonly number[];
    onPrefsChange({ ...prefs, speed: speeds[(speeds.indexOf(prefs.speed) + 1) % speeds.length]! });
  };
  const toggleAuto = () => onPrefsChange({ ...prefs, auto: !prefs.auto });
  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  // ------------------------------------------------------------------- render
  const rootStyle = { '--spd': prefs.speed } as CSSProperties;
  const players = battle.side('player');

  return (
    <div className={`battle-root${paused ? ' is-paused' : ''}`} style={rootStyle}>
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
              className={`bf-unit side-${u.side}${v.down ? ' is-down' : ''}${active === u.uid ? ' is-active' : ''}${ready ? ' is-ready' : ''}${
                poses[u.uid] ? ` pose-${poses[u.uid]}` : cheering && u.side === 'player' && !v.down ? ' pose-cheer' : ''
              }`}
              style={{ left: `${base.x + off.x}%`, top: `${base.y + off.y}%`, zIndex: Math.round(base.y) }}
              onClick={() => u.side === 'player' && requestStratagem(u.uid)}
            >
              <div className="bf-bars">
                <div className="bf-statuses">
                  {v.statuses.map((st) => (
                    <StatusIcon key={st} type={st} />
                  ))}
                </div>
                <div className={`bar bar-hp side-${u.side}`}>
                  <span style={{ width: `${(v.hp / v.maxHp) * 100}%` }} />
                </div>
              </div>
              <div className="bf-pose">
                <div className="bf-idle" style={{ animationDelay: `${-((u.slot * 0.37 + (u.row === 'back' ? 0.5 : 0)) % 1.6)}s` }}>
                  <div
                    className="bf-figure"
                    style={{ animationName: hitCount ? (hitCount % 2 ? 'hit-a' : 'hit-b') : 'none' }}
                  >
                    {u.side === 'player' && generalsById[u.id] ? (
                      <GeneralArt
                        id={u.id}
                        variant="chibi"
                        expression={v.down ? 'sad' : cheering ? 'happy' : poses[u.uid] === 'attack' || poses[u.uid] === 'cast' ? 'angry' : 'neutral'}
                      />
                    ) : (
                      <EnemyFigure look={u.id} phase={u.phase} weapon={u.weapon} mirrored={u.side === 'enemy'} />
                    )}
                  </div>
                </div>
              </div>
              {slashes
                .filter((sl) => sl.uid === u.uid)
                .map((sl) => (
                  <svg key={sl.id} className="slash" viewBox="-50 -50 100 100" style={{ '--dir': sl.dir } as CSSProperties} aria-hidden>
                    <path d="M-38 -26 Q4 -10 36 30" stroke={sl.color} strokeWidth="9" fill="none" strokeLinecap="round" />
                    <path d="M-38 -26 Q4 -10 36 30" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
                  </svg>
                ))}
              {(u.side === 'enemy' || !generalsById[u.id]) && <div className="bf-name">{u.name}</div>}
              {sparks
                .filter((sp) => sp.uid === u.uid)
                .map((sp) => (
                  <span key={sp.id} className={`sparks${sp.big ? ' is-big' : ''}`} aria-hidden>
                    {Array.from({ length: sp.big ? 12 : 7 }, (_, i) => (
                      <i
                        key={i}
                        style={
                          {
                            background: sp.color,
                            '--a': `${(i / (sp.big ? 12 : 7)) * 360 + (sp.id % 30)}deg`,
                          } as CSSProperties
                        }
                      />
                    ))}
                  </span>
                ))}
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

        {projectiles.map((pr) => (
          <span
            key={pr.id}
            className={`projectile is-${pr.kind}`}
            style={
              {
                '--fx': `${pr.from.x}%`,
                '--fy': `${pr.from.y}%`,
                '--tx': `${pr.to.x}%`,
                '--ty': `${pr.to.y}%`,
                '--angle': `${pr.angle}deg`,
                '--glow': pr.color,
              } as CSSProperties
            }
            aria-hidden
          />
        ))}
        {flash && <div key={flash.id} className="bf-flash" style={{ background: flash.color }} />}
        {banner && (
          <div key={banner.id} className={`cutin side-${banner.side}`} style={{ '--band': banner.color } as CSSProperties} aria-live="polite">
            <div className="cutin-band" />
            <div className="cutin-lines" />
            <div className={`cutin-portraits count-${banner.portraits.length}`}>
              {banner.portraits.map((p, i) => (
                <div key={p.id} className="cutin-portrait" style={{ animationDelay: `${i * 70}ms` }}>
                  {p.general ? (
                    <GeneralArt id={p.id} variant="portrait" expression="angry" />
                  ) : (
                    <EnemyFigure look={p.id} phase={p.phase} weapon={p.weapon} />
                  )}
                </div>
              ))}
            </div>
            <div className="cutin-text">
              <small>{banner.caster}</small>
              <strong style={{ color: banner.text, textShadow: `0 0 16px ${banner.color}, 0 3px 0 #000` }}>{banner.name}</strong>
            </div>
          </div>
        )}
        {startBanner && (
          <div key={startBanner} className="bf-start">
            {startBanner}
          </div>
        )}
      </div>

      <div className="bt-info">
        {waves.length > 1 && <span className="bt-pill">{strings.battle.wave(wave, waves.length)}</span>}
        <span className="bt-pill">{round > 0 ? strings.battle.round(round) : strings.battle.start}</span>
      </div>
      <button type="button" className="btn-small bt-retreat" onClick={onExit}>
        {strings.battle.retreat}
      </button>

      <div className="bt-controls">
        <button type="button" className={`bt-round${paused ? ' is-on' : ''}`} onClick={togglePause} aria-label={strings.battle.pause}>
          {paused ? '▶' : 'II'}
        </button>
        <button type="button" className={`bt-round${prefs.auto ? ' is-on' : ''}`} onClick={toggleAuto}>
          {strings.battle.auto}
        </button>
        <button type="button" className="bt-round" onClick={cycleSpeed}>
          {prefs.speed}×
        </button>
      </div>

      <div className="bt-cards">
        {players.map((u) => {
          const v = view[u.uid]!;
          const ready = !v.down && !!u.stratagem && v.meter >= battle.config.meterMax;
          const isQueued = queued.includes(u.uid);
          return (
            <button
              key={u.uid}
              type="button"
              className={`bt-card${ready ? ' is-ready' : ''}${v.down ? ' is-down' : ''}${isQueued ? ' is-queued' : ''}`}
              style={{ '--phase': PHASE_COLORS[u.phase].main } as CSSProperties}
              disabled={v.down}
              onClick={() => requestStratagem(u.uid)}
            >
              {generalsById[u.id] ? (
                <GeneralArt id={u.id} name={u.name} variant="card" expression={v.down ? 'sad' : ready ? 'happy' : 'neutral'} />
              ) : (
                <span className="bt-guest">
                  <EnemyFigure look={u.id} phase={u.phase} weapon={u.weapon} mirrored={false} />
                  <span className="bt-guest-name">{u.name}</span>
                </span>
              )}
              <span className="bt-card-info">
                <span className="bt-hp">
                  <small>HP</small> {Math.ceil(v.hp)}
                </span>
                <span className="bar bar-hp side-player">
                  <span style={{ width: `${(v.hp / v.maxHp) * 100}%` }} />
                </span>
                <span className="bar bar-meter">
                  <span style={{ width: `${(v.meter / battle.config.meterMax) * 100}%` }} />
                </span>
              </span>
              {(ready || isQueued) && <span className="bt-ready">{isQueued ? strings.battle.queued : strings.battle.ready}</span>}
            </button>
          );
        })}
      </div>

      {oath && (
        <button
          type="button"
          className={`bt-oath${oathMeter >= battle.config.meterMax ? ' is-ready' : ''}${oathQueued ? ' is-queued' : ''}`}
          onClick={requestOath}
          aria-label={oath.jointName}
          style={{ '--fill': `${(oathMeter / battle.config.meterMax) * 100}%` } as CSSProperties}
        >
          <svg viewBox="0 0 40 40" aria-hidden>
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} cx="20" cy="11" rx="6" ry="8" fill="#f7b6c8" stroke="#d9748f" strokeWidth="1" transform={`rotate(${r} 20 20)`} />
            ))}
            <circle cx="20" cy="20" r="4" fill="#ffd45a" />
          </svg>
          <span>{oathMeter >= battle.config.meterMax ? strings.battle.ready : `${Math.round(oathMeter)}%`}</span>
        </button>
      )}
    </div>
  );
}

function BattleBackdrop() {
  return (
    <svg className="bf-backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="bf-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5aa8e8" />
          <stop offset="0.6" stopColor="#bfe3fa" />
          <stop offset="1" stopColor="#e8f6ff" />
        </linearGradient>
        <linearGradient id="bf-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9ccf62" />
          <stop offset="1" stopColor="#5f9a3e" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#bf-sky)" />
      {[
        [180, 90, 1],
        [520, 60, 0.8],
        [980, 110, 1.2],
      ].map(([x, y, sc], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${sc})`} fill="#ffffff" opacity="0.85">
          <ellipse cx="0" cy="0" rx="90" ry="22" />
          <ellipse cx="-40" cy="-12" rx="40" ry="20" />
          <ellipse cx="30" cy="-16" rx="46" ry="24" />
        </g>
      ))}
      <path d="M0 250 L140 190 L260 230 L420 160 L560 220 L700 180 L860 230 L1000 170 L1140 220 L1280 190 V300 H0 Z" fill="#8fb8d8" />
      <path d="M0 280 Q160 240 320 275 T640 265 T960 270 T1280 260 V320 H0 Z" fill="#7fb06a" />
      <rect y="300" width="1280" height="420" fill="url(#bf-ground)" />
      <path d="M560 300 Q600 500 500 720 L780 720 Q680 500 720 300 Z" fill="#c9b07a" opacity="0.35" />
      {[
        [120, 420, 1.2],
        [1140, 380, 1],
        [300, 640, 1.4],
        [980, 660, 1.1],
        [640, 330, 0.7],
      ].map(([x, y, sc], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
          <ellipse cx="0" cy="8" rx="34" ry="8" fill="rgba(0,0,0,0.15)" />
          <path d="M-30 8 Q-26 -14 -4 -16 Q20 -18 30 8 Z" fill="#a8a08e" stroke="#6e6656" strokeWidth="1.5" />
          <path d="M-10 -14 Q4 -18 18 -6" stroke="#cfc8b6" strokeWidth="3" fill="none" />
        </g>
      ))}
      {Array.from({ length: 40 }, (_, i) => {
        const x = (i * 197) % 1280;
        const y = 320 + ((i * 113) % 390);
        return <path key={i} d={`M${x} ${y} l4 -10 l3 10 l4 -8 l2 8`} stroke="#5f9a3e" strokeWidth="2" fill="none" opacity="0.7" />;
      })}
    </svg>
  );
}
