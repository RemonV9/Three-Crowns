import { battleConfig, type BattleConfig } from '../data/battleConfig';
import { computeDamage } from './damage';
import { isFed, phaseMultiplier } from './phases';
import { createRng, type Rng } from './rng';
import {
  absorbWithShield,
  applyStatus,
  burningDamage,
  effectiveAttack,
  effectiveDefense,
  hasStatus,
  tickStatuses,
} from './status';
import { pickNormalTarget, resolveTargets } from './targeting';
import { turnOrder } from './turnOrder';
import type { BattleEvent, Outcome, Side, StratagemAction, Unit, UnitSpec } from './types';
import type { OathDef } from '../data/oaths';

export interface BattleOptions {
  seed: number;
  /** Auto mode for the player side. Enemies always use Stratagems automatically. */
  auto?: boolean;
  config?: BattleConfig;
  /** Gold in the treasury (for Stratagems that scale with it). */
  gold?: number;
  /** An active Sworn Oath in the player's team (joint meter and Stratagem). */
  oath?: OathDef;
}

function createUnit(spec: UnitSpec, side: Side, index: number): Unit {
  return {
    uid: `${side === 'player' ? 'p' : 'e'}${index}`,
    side,
    id: spec.id,
    name: spec.name,
    phase: spec.phase,
    weapon: spec.weapon,
    stats: { ...spec.stats },
    stratagem: spec.stratagem,
    row: spec.row,
    slot: spec.slot,
    oath: spec.oath,
    stratagemPower: spec.stratagemPower ?? 1,
    hp: spec.stats.hp,
    maxHp: spec.stats.hp,
    meter: 0,
    statuses: [],
    fed: false,
  };
}

/**
 * A single battle. Call step() to advance one action; each call returns the
 * events that happened, which the UI plays back as animations.
 *
 * - A round orders all living units by Speed; each unit then takes a turn
 *   (normal attack, automatic).
 * - Stratagems fire between actions: the player's manually via
 *   activateStratagem(), or automatically in auto mode; enemies always auto.
 */
export class Battle {
  readonly units: Unit[];
  readonly config: BattleConfig;
  auto: boolean;
  gold: number;
  round = 0;
  wave = 1;
  readonly oath?: OathDef;
  oathMeter = 0;
  private enemyCount = 0;
  outcome: Outcome = 'ongoing';

  private readonly rng: Rng;
  private queue: string[] = [];

  constructor(player: readonly UnitSpec[], enemy: readonly UnitSpec[], options: BattleOptions) {
    this.config = options.config ?? battleConfig;
    this.auto = options.auto ?? false;
    this.gold = options.gold ?? 0;
    this.oath = options.oath;
    this.rng = createRng(options.seed);
    this.units = [
      ...player.map((s, i) => createUnit(s, 'player', i)),
      ...enemy.map((s, i) => createUnit(s, 'enemy', i)),
    ];
    this.enemyCount = enemy.length;
    for (const u of this.units) u.fed = isFed(u, this.side(u.side));
  }

  unit(uid: string): Unit {
    const u = this.units.find((x) => x.uid === uid);
    if (!u) throw new Error(`Unknown unit ${uid}`);
    return u;
  }

  side(side: Side): Unit[] {
    return this.units.filter((u) => u.side === side);
  }

  private opponents(u: Unit): Unit[] {
    return this.side(u.side === 'player' ? 'enemy' : 'player');
  }

  /** Units still to act this round, in order. */
  get upcoming(): readonly string[] {
    return this.queue;
  }

  /** Whether the player may activate this unit's Stratagem right now. */
  canActivate(uid: string): boolean {
    const u = this.unit(uid);
    return u.side === 'player' && this.isReady(u);
  }

  /** Fires a player unit's Stratagem immediately (between actions). */
  activateStratagem(uid: string): BattleEvent[] {
    if (!this.canActivate(uid)) return [];
    const events: BattleEvent[] = [];
    this.executeStratagem(this.unit(uid), events);
    this.checkOutcome(events);
    return events;
  }

  /** Advances the battle by one action. Returns [] once the battle is over. */
  step(): BattleEvent[] {
    if (this.outcome !== 'ongoing') return [];
    const events: BattleEvent[] = [];

    if (this.auto && this.canActivateOath()) {
      events.push(...this.activateOath());
      return events;
    }

    const caster = this.nextAutoStratagem();
    if (caster) {
      this.executeStratagem(caster, events);
      this.checkOutcome(events);
      return events;
    }

    let actor: Unit | undefined;
    while (!actor) {
      if (this.queue.length === 0) {
        this.startRound(events);
        if (this.outcome !== 'ongoing') return events;
      }
      const next = this.unit(this.queue.shift()!);
      if (next.hp > 0) actor = next;
    }

    this.takeTurn(actor, events);
    this.checkOutcome(events);
    return events;
  }

  /**
   * Starts the next wave: the defeated enemies leave and new ones arrive.
   * The player's team keeps its HP, meters and statuses.
   */
  nextWave(enemy: readonly UnitSpec[]): BattleEvent[] {
    for (let i = this.units.length - 1; i >= 0; i--) if (this.units[i]!.side === 'enemy') this.units.splice(i, 1);
    const fresh = enemy.map((s) => createUnit(s, 'enemy', this.enemyCount++));
    for (const u of fresh) this.units.push(u);
    for (const u of fresh) u.fed = isFed(u, fresh);
    this.wave += 1;
    this.queue = [];
    this.outcome = 'ongoing';
    return [{ type: 'waveStart', wave: this.wave }];
  }

  /** True once any of the player's units has been defeated in this battle. */
  get anyFell(): boolean {
    return this.side('player').some((u) => u.hp <= 0);
  }

  private oathMembers(): Unit[] {
    if (!this.oath) return [];
    return this.side('player').filter((u) => this.oath!.members.includes(u.id));
  }

  canActivateOath(): boolean {
    return (
      !!this.oath &&
      this.outcome === 'ongoing' &&
      this.oathMeter >= this.config.meterMax &&
      this.oathMembers().some((u) => u.hp > 0)
    );
  }

  /** Fires the Sworn Oath's joint Stratagem. Costs nothing from the members' own meters. */
  activateOath(): BattleEvent[] {
    if (!this.canActivateOath()) return [];
    const oath = this.oath!;
    const events: BattleEvent[] = [{ type: 'oath', name: oath.jointName }];
    this.oathMeter = 0;
    events.push({ type: 'oathMeter', value: 0 });
    for (const part of oath.parts) {
      const caster = this.oathMembers().find((u) => u.id === part.member && u.hp > 0);
      if (caster) this.applyAction(caster, part.action, [], events);
    }
    this.checkOutcome(events);
    return events;
  }

  private gainOath(u: Unit, events: BattleEvent[]): void {
    if (!this.oath || u.side !== 'player' || !this.oath.members.includes(u.id)) return;
    const before = this.oathMeter;
    this.oathMeter = Math.min(this.config.meterMax, this.oathMeter + this.oath.meterGain);
    if (this.oathMeter !== before) events.push({ type: 'oathMeter', value: this.oathMeter });
  }

  /** Runs until the battle ends. Mainly for tests and simulations. */
  runToEnd(maxSteps = 10_000): BattleEvent[] {
    const all: BattleEvent[] = [];
    for (let i = 0; i < maxSteps && this.outcome === 'ongoing'; i++) all.push(...this.step());
    return all;
  }

  // ---------------------------------------------------------------- internals

  private isReady(u: Unit): boolean {
    return (
      this.outcome === 'ongoing' &&
      u.hp > 0 &&
      u.stratagem !== undefined &&
      u.meter >= this.config.meterMax &&
      !hasStatus(u, 'stunned') &&
      !hasStatus(u, 'sealed')
    );
  }

  private nextAutoStratagem(): Unit | undefined {
    return this.units
      .filter((u) => this.isReady(u) && (u.side === 'enemy' || this.auto))
      .sort((a, b) => b.stats.speed - a.stats.speed)[0];
  }

  private startRound(events: BattleEvent[]): void {
    this.round += 1;
    if (this.round > this.config.maxRounds) {
      this.end('defeat', events);
      return;
    }
    events.push({ type: 'roundStart', round: this.round });
    this.queue = turnOrder(this.units, this.rng).map((u) => u.uid);
  }

  private takeTurn(u: Unit, events: BattleEvent[]): void {
    events.push({ type: 'turnStart', unit: u.uid });

    if (hasStatus(u, 'burning')) {
      const amount = Math.min(u.hp, burningDamage(u, this.config));
      u.hp -= amount;
      events.push({ type: 'statusDamage', target: u.uid, status: 'burning', amount, hpAfter: u.hp });
      if (u.hp <= 0) {
        events.push({ type: 'defeated', unit: u.uid });
        return;
      }
    }

    if (hasStatus(u, 'stunned')) {
      events.push({ type: 'stunned', unit: u.uid });
    } else {
      const target = pickNormalTarget(u, this.opponents(u), this.rng, this.config);
      if (target) {
        events.push({ type: 'attack', source: u.uid, target: target.uid });
        this.dealDamage(u, target, this.config.normalAttackMultiplier, events);
        this.gainMeter(u, this.config.meterGainOnAction, events);
        this.gainOath(u, events);
      }
    }

    for (const status of tickStatuses(u)) events.push({ type: 'statusExpired', target: u.uid, status });
  }

  private executeStratagem(caster: Unit, events: BattleEvent[]): void {
    const def = caster.stratagem!;
    caster.meter = 0;
    events.push({ type: 'stratagem', source: caster.uid, stratagemId: def.id, name: def.name });
    events.push({ type: 'meter', unit: caster.uid, value: 0 });
    let lastTargets: Unit[] = [];
    for (const action of def.actions) lastTargets = this.applyAction(caster, action, lastTargets, events);
    this.gainOath(caster, events);
  }

  /** Multiplier for a damage action after its special scaling rules. */
  damageMultiplier(caster: Unit, action: Extract<StratagemAction, { kind: 'damage' }>): number {
    let m = action.multiplier;
    if (action.bonusPerAllyPhase) {
      const { phase, bonus } = action.bonusPerAllyPhase;
      const count = this.side(caster.side).filter((u) => u !== caster && u.hp > 0 && u.phase === phase).length;
      m += bonus * count;
    }
    if (action.lowHpBonus) m += action.lowHpBonus * (1 - caster.hp / caster.maxHp);
    if (action.goldScaling) {
      const { per, bonus, cap } = action.goldScaling;
      m += Math.min(cap, Math.floor(this.gold / per) * bonus);
    }
    return m;
  }

  private applyAction(caster: Unit, action: StratagemAction, previous: Unit[], events: BattleEvent[]): Unit[] {
    const targets =
      action.target === 'lastTargets'
        ? previous.filter((u) => u.hp > 0)
        : resolveTargets(action.target, caster, this.side(caster.side), this.opponents(caster), this.rng, this.config);
    for (const t of targets) {
      if (t.hp <= 0) continue;
      switch (action.kind) {
        case 'damage':
          this.dealDamage(caster, t, this.damageMultiplier(caster, action) * caster.stratagemPower, events);
          break;
        case 'heal': {
          let ratio = action.ratio * caster.stratagemPower;
          if (action.bonusPerOathSibling && caster.oath) {
            const siblings = this.side(caster.side).filter((u) => u !== caster && u.hp > 0 && u.oath === caster.oath);
            ratio += action.bonusPerOathSibling * siblings.length;
          }
          const amount = Math.min(t.maxHp - t.hp, Math.round(t.maxHp * ratio));
          t.hp += amount;
          events.push({ type: 'heal', source: caster.uid, target: t.uid, amount, hpAfter: t.hp });
          break;
        }
        case 'shield': {
          const amount = Math.round(caster.maxHp * action.ratio * caster.stratagemPower);
          applyStatus(t, { type: 'shielded', turns: action.turns, amount });
          events.push({ type: 'shield', source: caster.uid, target: t.uid, amount });
          break;
        }
        case 'status': {
          const hostile = t.side !== caster.side;
          if (hostile && hasStatus(t, 'untouchable')) {
            events.push({ type: 'statusResisted', target: t.uid, status: action.status });
            break;
          }
          if (action.chance !== undefined && !this.rng.chance(action.chance)) {
            events.push({ type: 'statusResisted', target: t.uid, status: action.status });
            break;
          }
          applyStatus(t, {
            type: action.status,
            turns: action.turns,
            sourceId: action.status === 'taunted' ? caster.uid : undefined,
          });
          events.push({ type: 'statusApplied', target: t.uid, status: action.status, turns: action.turns });
          break;
        }
      }
    }
    return targets;
  }

  private dealDamage(source: Unit, target: Unit, multiplier: number, events: BattleEvent[]): void {
    // Empty Fort: an attack on an untouchable unit hits the attacker instead.
    let reflectedFrom: string | undefined;
    if (source.side !== target.side && hasStatus(target, 'untouchable')) {
      reflectedFrom = target.uid;
      target = source;
    }
    const phaseMult = reflectedFrom ? 1 : phaseMultiplier(source.phase, target.phase, this.config);
    const { amount, crit } = computeDamage(
      {
        attack: effectiveAttack(source, this.config),
        defense: effectiveDefense(target, this.config),
        skillMultiplier: multiplier,
        phaseMultiplier: phaseMult,
      },
      this.rng,
      this.config,
    );
    const absorbed = absorbWithShield(target, amount);
    target.hp = Math.max(0, target.hp - (amount - absorbed));
    events.push({
      type: 'damage',
      source: source.uid,
      target: target.uid,
      amount: amount - absorbed,
      absorbed,
      crit,
      phaseMultiplier: phaseMult,
      hpAfter: target.hp,
      ...(reflectedFrom ? { reflectedFrom } : {}),
    });
    if (target.hp <= 0) {
      target.meter = 0;
      target.statuses = [];
      events.push({ type: 'defeated', unit: target.uid });
    } else {
      this.gainMeter(target, this.config.meterGainOnHit, events);
    }
  }

  private gainMeter(u: Unit, base: number, events: BattleEvent[]): void {
    if (!u.stratagem || u.hp <= 0) return;
    const before = u.meter;
    u.meter = Math.min(this.config.meterMax, u.meter + base * u.stats.chargeRate);
    if (u.meter !== before) events.push({ type: 'meter', unit: u.uid, value: u.meter });
  }

  private checkOutcome(events: BattleEvent[]): void {
    if (this.outcome !== 'ongoing') return;
    const playerAlive = this.side('player').some((u) => u.hp > 0);
    const enemyAlive = this.side('enemy').some((u) => u.hp > 0);
    if (!enemyAlive) this.end('victory', events);
    else if (!playerAlive) this.end('defeat', events);
  }

  private end(outcome: Exclude<Outcome, 'ongoing'>, events: BattleEvent[]): void {
    this.outcome = outcome;
    this.queue = [];
    events.push({ type: 'battleEnd', outcome });
  }
}
