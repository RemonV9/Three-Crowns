import { H, W } from './iso';

// Building blocks for isometric buildings, drawn around a tile centre (0, 0).
// `s` is the footprint scale (1 = whole tile), heights are in screen pixels.

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

interface BoxProps {
  s: number;
  h: number;
  color: string;
  /** Raise the box (for stacked storeys). */
  z?: number;
  /** Offset of the footprint centre, in tile units. */
  dx?: number;
  dy?: number;
  topColor?: string;
  stroke?: string;
}

/** A box: two visible walls and a top. */
export function IsoBox({ s, h, color, z = 0, dx = 0, dy = 0, topColor, stroke = 'rgba(0,0,0,0.35)' }: BoxProps) {
  const ox = (dx - dy) * W;
  const oy = (dx + dy) * H - z;
  const w = W * s;
  const hh = H * s;
  const L = [ox - w, oy];
  const B = [ox, oy + hh];
  const R = [ox + w, oy];
  const T = [ox, oy - hh];
  const up = (p: number[]) => [p[0]!, p[1]! - h];
  const pts = (...ps: number[][]) => ps.map((p) => p.join(',')).join(' ');
  return (
    <g strokeWidth="1" stroke={stroke} strokeLinejoin="round">
      <polygon points={pts(L, B, up(B), up(L))} fill={shade(color, 0.95)} />
      <polygon points={pts(B, R, up(R), up(B))} fill={shade(color, 0.72)} />
      <polygon points={pts(up(L), up(B), up(R), up(T))} fill={topColor ?? shade(color, 1.12)} />
    </g>
  );
}

interface RoofProps {
  s: number;
  /** Height of the walls the roof sits on. */
  base: number;
  rise: number;
  color: string;
  dx?: number;
  dy?: number;
  /** Upturned eave tips (temple style). */
  curved?: boolean;
}

/** Hip roof with optional upturned eaves. */
export function IsoRoof({ s, base, rise, color, dx = 0, dy = 0, curved = true }: RoofProps) {
  const ox = (dx - dy) * W;
  const oy = (dx + dy) * H - base;
  const w = W * s;
  const hh = H * s;
  const L = [ox - w, oy];
  const B = [ox, oy + hh];
  const R = [ox + w, oy];
  const T = [ox, oy - hh];
  const A = [ox, oy - rise];
  const pts = (...ps: number[][]) => ps.map((p) => p.join(',')).join(' ');
  return (
    <g stroke="rgba(0,0,0,0.4)" strokeWidth="1" strokeLinejoin="round">
      <polygon points={pts(T, L, A)} fill={shade(color, 1.1)} />
      <polygon points={pts(T, R, A)} fill={shade(color, 0.85)} />
      <polygon points={pts(L, B, A)} fill={shade(color, 1)} />
      <polygon points={pts(B, R, A)} fill={shade(color, 0.7)} />
      {curved && (
        <g fill={shade(color, 0.9)}>
          <path d={`M${L[0]} ${L[1]} l-8 -7 l10 2 z`} />
          <path d={`M${R[0]} ${R[1]} l8 -7 l-10 2 z`} />
          <path d={`M${B[0]} ${B[1]} l0 -2 l-4 6 l8 0 l-4 -6 z`} />
        </g>
      )}
    </g>
  );
}

export function Tree({ x, y, size = 1, tone = 0 }: { x: number; y: number; size?: number; tone?: number }) {
  const greens = ['#2f7a3a', '#3a8a42', '#2a6b34'];
  const g = greens[tone % greens.length]!;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="0" cy="2" rx="16" ry="7" fill="rgba(0,0,0,0.25)" />
      <rect x="-2.5" y="-14" width="5" height="16" fill="#5a3a22" />
      <path d="M0 -58 L18 -18 Q0 -10 -18 -18 Z" fill={g} stroke="rgba(0,0,0,0.25)" />
      <path d="M0 -70 L13 -40 Q0 -34 -13 -40 Z" fill={shade(g, 1.15)} stroke="rgba(0,0,0,0.25)" />
    </g>
  );
}

export { shade };
