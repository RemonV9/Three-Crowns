import type { Row, Side } from '../../engine/types';

export interface Point {
  x: number; // % of battlefield width
  y: number; // % of battlefield height (feet position)
}

// Player on the left facing right, enemies mirrored on the right.
const PLAYER_SLOTS: Record<Row, Point[]> = {
  front: [
    { x: 40, y: 38 },
    { x: 45, y: 54 },
    { x: 40, y: 70 },
  ],
  back: [
    { x: 25, y: 46 },
    { x: 29, y: 63 },
  ],
};

export function slotPosition(side: Side, row: Row, slot: number): Point {
  const p = PLAYER_SLOTS[row][slot] ?? { x: 30, y: 60 };
  return side === 'player' ? p : { x: 100 - p.x, y: p.y };
}

/** Where an attacker stops when lunging at a target. */
export function lungePosition(from: Point, to: Point, reach = 0.72): Point {
  return { x: from.x + (to.x - from.x) * reach, y: from.y + (to.y - from.y) * reach };
}
