import type { StratagemAction } from '../engine/types';

// Sworn Oaths (CLAUDE.md section 5). v1 has one.

export interface OathDef {
  id: string;
  name: string;
  jointName: string;
  members: string[];
  /** Attack bonus for every member while all of them are in the team. */
  attackBonus: number;
  /** Joint meter gained whenever a member acts (max 100). */
  meterGain: number;
  /** The joint Stratagem: each member performs her part in order. */
  parts: { member: string; action: StratagemAction }[];
}

export const oaths: OathDef[] = [
  {
    id: 'plum_blossom',
    name: 'Beneath the Plum Blossom',
    jointName: 'Three Blades Beneath the Blossom',
    members: ['rong_anyi', 'shen_tiehua', 'tie_wuya'],
    attackBonus: 0.15,
    meterGain: 8,
    parts: [
      { member: 'tie_wuya', action: { kind: 'damage', target: 'enemyBackRow', multiplier: 1.7 } },
      { member: 'shen_tiehua', action: { kind: 'damage', target: 'enemyFrontRow', multiplier: 1.7 } },
      { member: 'rong_anyi', action: { kind: 'heal', target: 'allAllies', ratio: 0.2 } },
      { member: 'rong_anyi', action: { kind: 'shield', target: 'allAllies', ratio: 0.1, turns: 2 } },
    ],
  },
];

/** The oath whose members are all in the team, if any. */
export function activeOath(ids: readonly string[]): OathDef | undefined {
  return oaths.find((o) => o.members.every((m) => ids.includes(m)));
}
