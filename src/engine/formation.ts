import { feeds } from './phases';
import { BACK_SLOTS, FRONT_SLOTS, type Phase, type Row, type WeaponType } from './types';

/** A team of up to five generals: three front slots and two back slots. Values are general ids. */
export interface Formation {
  front: (string | null)[];
  back: (string | null)[];
}

export interface SlotRef {
  row: Row;
  slot: number;
}

export interface FeedLink {
  row: Row;
  /** Slot of the general whose Phase feeds… */
  from: number;
  /** …the general in this slot, who gets the bonus. */
  to: number;
  phase: Phase;
}

export const ROW_SIZE: Record<Row, number> = { front: FRONT_SLOTS, back: BACK_SLOTS };

/** Weapon types that belong in each row (CLAUDE.md, section 4). */
export const PREFERRED_ROW: Record<WeaponType, Row> = {
  halberd: 'front',
  cavalry: 'front',
  shield: 'front',
  crossbow: 'back',
  strategist: 'back',
};

export function emptyFormation(): Formation {
  return { front: [null, null, null], back: [null, null] };
}

export function getSlot(f: Formation, ref: SlotRef): string | null {
  return f[ref.row][ref.slot] ?? null;
}

export function members(f: Formation): string[] {
  return [...f.front, ...f.back].filter((id): id is string => id !== null);
}

export function findSlot(f: Formation, id: string): SlotRef | null {
  for (const row of ['front', 'back'] as const) {
    const slot = f[row].indexOf(id);
    if (slot >= 0) return { row, slot };
  }
  return null;
}

function clone(f: Formation): Formation {
  return { front: [...f.front], back: [...f.back] };
}

function set(f: Formation, ref: SlotRef, id: string | null): void {
  f[ref.row][ref.slot] = id;
}

/**
 * Puts a general in a slot. If she is already elsewhere in the team, the two
 * slots swap; whoever was in the target slot otherwise leaves the team.
 */
export function place(f: Formation, id: string, ref: SlotRef): Formation {
  const next = clone(f);
  const from = findSlot(f, id);
  const occupant = getSlot(f, ref);
  if (from) set(next, from, occupant);
  set(next, ref, id);
  return next;
}

export function swap(f: Formation, a: SlotRef, b: SlotRef): Formation {
  const next = clone(f);
  set(next, a, getSlot(f, b));
  set(next, b, getSlot(f, a));
  return next;
}

export function remove(f: Formation, id: string): Formation {
  const ref = findSlot(f, id);
  if (!ref) return f;
  const next = clone(f);
  set(next, ref, null);
  return next;
}

/**
 * Adds a general to the first empty slot, preferring the row that suits her
 * weapon. Returns the formation unchanged when the team is full.
 */
export function autoPlace(f: Formation, id: string, weapon: WeaponType): Formation {
  if (findSlot(f, id)) return f;
  const preferred = PREFERRED_ROW[weapon];
  const other: Row = preferred === 'front' ? 'back' : 'front';
  for (const row of [preferred, other]) {
    const slot = f[row].indexOf(null);
    if (slot >= 0) return place(f, id, { row, slot });
  }
  return f;
}

/** Adjacent pairs in the same row where one general's Phase feeds the other's. */
export function feedLinks(f: Formation, phaseOf: (id: string) => Phase): FeedLink[] {
  const links: FeedLink[] = [];
  for (const row of ['front', 'back'] as const) {
    const ids = f[row];
    for (let i = 0; i < ids.length - 1; i++) {
      const a = ids[i];
      const b = ids[i + 1];
      if (!a || !b) continue;
      const pa = phaseOf(a);
      const pb = phaseOf(b);
      if (feeds(pa, pb)) links.push({ row, from: i, to: i + 1, phase: pa });
      else if (feeds(pb, pa)) links.push({ row, from: i + 1, to: i, phase: pb });
    }
  }
  return links;
}

/**
 * Cleans up a stored formation: right shape, only known ids, no duplicates.
 * Anything invalid becomes an empty slot.
 */
export function sanitizeFormation(raw: unknown, validIds: ReadonlySet<string>): Formation {
  const result = emptyFormation();
  if (!raw || typeof raw !== 'object') return result;
  const seen = new Set<string>();
  for (const row of ['front', 'back'] as const) {
    const arr = (raw as Record<string, unknown>)[row];
    if (!Array.isArray(arr)) continue;
    for (let i = 0; i < ROW_SIZE[row]; i++) {
      const id = arr[i];
      if (typeof id === 'string' && validIds.has(id) && !seen.has(id)) {
        result[row][i] = id;
        seen.add(id);
      }
    }
  }
  return result;
}
