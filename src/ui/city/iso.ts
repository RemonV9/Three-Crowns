// Isometric projection for the town. Tile (x, y) has its centre at
// (sx, sy); a tile is a diamond 2W wide and 2H tall.

export const W = 64;
export const H = 32;

export function toScreen(x: number, y: number): { sx: number; sy: number } {
  return { sx: (x - y) * W, sy: (x + y) * H };
}

/** Diamond outline of a tile (scaled around its centre). */
export function diamond(scale = 1): string {
  const w = W * scale;
  const h = H * scale;
  return `0,${-h} ${w},0 0,${h} ${-w},0`;
}

/** Diamond covering a rectangle of tiles (inclusive), in screen space. */
export function areaDiamond(x0: number, y0: number, x1: number, y1: number): string {
  const top = toScreen(x0 - 0.5, y0 - 0.5);
  const right = toScreen(x1 + 0.5, y0 - 0.5);
  const bottom = toScreen(x1 + 0.5, y1 + 0.5);
  const left = toScreen(x0 - 0.5, y1 + 0.5);
  return `${top.sx},${top.sy} ${right.sx},${right.sy} ${bottom.sx},${bottom.sy} ${left.sx},${left.sy}`;
}

/** Small deterministic hash for scattering decorations. */
export function hash(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
