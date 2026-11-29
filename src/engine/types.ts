// Core battle types. Pure data, no React or DOM.

export type Phase = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export type WeaponType = 'halberd' | 'cavalry' | 'shield' | 'crossbow' | 'strategist';
export type Side = 'player' | 'enemy';
export type Row = 'front' | 'back';

export const FRONT_SLOTS = 3;
export const BACK_SLOTS = 2;

export interface Stats {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  /** Stratagem charge rate multiplier (1 = normal). */
  chargeRate: number;
}

export type StatusType = 'burning' | 'stunned' | 'weakened' | 'armorBreak' | 'shielded' | 'taunted';

export interface StatusEffect {
  type: StatusType;
  /** Remaining turns of the affected unit. */
  turns: number;
  /** Shield points left, or a custom strength for weakened/armorBreak. */
  amount?: number;
  /** For taunted: the unit that must be attacked. */
  sourceId?: string;
}

/** Who a Stratagem action affects. */
export type TargetKind =
  | 'enemy' // one enemy, picked like a normal attack
  | 'enemyFrontRow' // the targetable enemy row (front, or back once the front is empty)
  | 'enemyBackRow' // the enemy back row, even if the front row stands
  | 'enemyRearmost' // one enemy from the back row, even if the front row stands
  | 'allEnemies'
  | 'self'
  | 'allAllies'
  | 'lowestHpAlly';

export type StratagemAction =
  | { kind: 'damage'; target: TargetKind; multiplier: number }
  | { kind: 'heal'; target: TargetKind; /** share of the target's max HP */ ratio: number }
  | { kind: 'shield'; target: TargetKind; /** share of the caster's max HP */ ratio: number; turns: number }
  | {
      kind: 'status';
      target: TargetKind;
      status: Exclude<StatusType, 'shielded'>;
      turns: number;
      /** Chance per target (0–1). Defaults to 1. */
      chance?: number;
    };

export interface StratagemDef {
  id: string;
  name: string;
  actions: StratagemAction[];
}

export interface UnitSpec {
  id: string;
  name: string;
  phase: Phase;
  weapon: WeaponType;
  stats: Stats;
  stratagem?: StratagemDef;
  row: Row;
  slot: number;
}

export interface Unit {
  uid: string;
  side: Side;
  id: string;
  name: string;
  phase: Phase;
  weapon: WeaponType;
  stats: Stats;
  stratagem?: StratagemDef;
  row: Row;
  slot: number;
  hp: number;
  maxHp: number;
  meter: number;
  statuses: StatusEffect[];
  /** Set at battle start when an adjacent ally in the same row feeds this unit's Phase. */
  fed: boolean;
}

export type Outcome = 'ongoing' | 'victory' | 'defeat';

export type BattleEvent =
  | { type: 'roundStart'; round: number }
  | { type: 'turnStart'; unit: string }
  | { type: 'attack'; source: string; target: string }
  | { type: 'stratagem'; source: string; stratagemId: string; name: string }
  | {
      type: 'damage';
      source: string;
      target: string;
      amount: number;
      absorbed: number;
      crit: boolean;
      phaseMultiplier: number;
      hpAfter: number;
    }
  | { type: 'heal'; source: string; target: string; amount: number; hpAfter: number }
  | { type: 'shield'; source: string; target: string; amount: number }
  | { type: 'statusApplied'; target: string; status: StatusType; turns: number }
  | { type: 'statusResisted'; target: string; status: StatusType }
  | { type: 'statusExpired'; target: string; status: StatusType }
  | { type: 'statusDamage'; target: string; status: 'burning'; amount: number; hpAfter: number }
  | { type: 'stunned'; unit: string }
  | { type: 'meter'; unit: string; value: number }
  | { type: 'defeated'; unit: string }
  | { type: 'battleEnd'; outcome: Exclude<Outcome, 'ongoing'> };
