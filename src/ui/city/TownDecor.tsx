import type { ReactNode } from 'react';
import { H, hash, toScreen, W } from './iso';
import { IsoBox, IsoRoof, shade } from './IsoParts';

// Decoration for the town: village houses, props and walking villagers.
// None of it is interactive; it only makes Heartstead feel lived in.

const PLASTER = '#efe6d2';
const WOOD = '#9a6a3e';
const THATCH = '#c9a24a';

/** A point on the front-left wall of a box with footprint `s` (u: 0 = left corner, 1 = front corner; v: height). */
function leftWall(s: number, u: number, v: number): [number, number] {
  return [-W * s + u * W * s, u * H * s - v];
}
function rightWall(s: number, u: number, v: number): [number, number] {
  return [u * W * s, H * s - u * H * s - v];
}
function quad(a: [number, number], b: [number, number], c: [number, number], d: [number, number]) {
  return [a, b, c, d].map((p) => p.join(',')).join(' ');
}

/** Door and window on the two front walls of a box. */
function Openings({ s, h, door = '#4a2e18', lit = false }: { s: number; h: number; door?: string; lit?: boolean }) {
  const d = quad(leftWall(s, 0.4, 0), leftWall(s, 0.62, 0), leftWall(s, 0.62, h * 0.62), leftWall(s, 0.4, h * 0.62));
  const w = quad(rightWall(s, 0.35, h * 0.38), rightWall(s, 0.62, h * 0.38), rightWall(s, 0.62, h * 0.72), rightWall(s, 0.35, h * 0.72));
  return (
    <g strokeWidth="0.8" stroke="rgba(0,0,0,0.45)">
      <polygon points={d} fill={door} />
      <polygon points={w} fill={lit ? '#ffd98a' : '#5a4a3a'} />
    </g>
  );
}

export type HouseKind = 0 | 1 | 2 | 3;

/** A small village house. Kinds: thatched hut, tiled house, two-storey, farmhouse with shed. */
export function VillageHouse({ kind, flip = false }: { kind: HouseKind; flip?: boolean }) {
  let body: ReactNode;
  switch (kind) {
    case 0:
      body = (
        <g>
          <IsoBox s={0.36} h={18} color={PLASTER} />
          <Openings s={0.36} h={18} />
          <IsoRoof s={0.48} base={18} rise={20} color={THATCH} curved={false} />
        </g>
      );
      break;
    case 1:
      body = (
        <g>
          <IsoBox s={0.4} h={20} color={PLASTER} />
          <Openings s={0.4} h={20} lit />
          <IsoRoof s={0.52} base={20} rise={18} color="#55657a" />
          <g className="smoke">
            <circle cx="12" cy="-48" r="4" fill="#e6e6e6" opacity="0.5" />
            <circle cx="16" cy="-56" r="3" fill="#e6e6e6" opacity="0.35" />
          </g>
        </g>
      );
      break;
    case 2:
      body = (
        <g>
          <IsoBox s={0.38} h={18} color={WOOD} />
          <Openings s={0.38} h={18} door="#2a1a10" />
          <IsoRoof s={0.48} base={18} rise={8} color="#9a3a2e" />
          <IsoBox s={0.3} h={14} z={24} color={PLASTER} />
          <IsoRoof s={0.42} base={38} rise={16} color="#9a3a2e" />
          <line x1="-6" y1="-20" x2="-6" y2="-14" stroke="#2a1a10" />
          <ellipse cx="-6" cy="-11" rx="3" ry="4" fill="#ff7a3a" stroke="#8a2a10" strokeWidth="0.6" />
        </g>
      );
      break;
    default:
      body = (
        <g>
          <IsoBox s={0.36} h={16} color={PLASTER} dx={-0.08} dy={0.02} />
          <IsoRoof s={0.46} base={16} rise={16} color={THATCH} curved={false} dx={-0.08} dy={0.02} />
          <IsoBox s={0.18} h={10} color={WOOD} dx={0.34} dy={0.1} />
          <IsoRoof s={0.24} base={10} rise={8} color={THATCH} curved={false} dx={0.34} dy={0.1} />
          <Haystack x={-34} y={10} size={0.7} />
        </g>
      );
  }
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <ellipse cx="0" cy="4" rx="34" ry="13" fill="rgba(0,0,0,0.16)" />
      {body}
    </g>
  );
}

export function Haystack({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="0" cy="2" rx="13" ry="5" fill="rgba(0,0,0,0.2)" />
      <path d="M-12 2 Q-13 -14 0 -22 Q13 -14 12 2 Z" fill="#e2bd5a" stroke="#9c7a2c" strokeWidth="1" />
      <path d="M-8 -6 Q0 -10 8 -6 M-10 -1 Q0 -4 10 -1" stroke="#b8932f" strokeWidth="1" fill="none" />
    </g>
  );
}

export function StoneLantern({ x, y, lit = true, size = 1 }: { x: number; y: number; lit?: boolean; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="0" cy="1" rx="7" ry="3" fill="rgba(0,0,0,0.22)" />
      <rect x="-2.5" y="-14" width="5" height="14" fill="#a39b8e" stroke="#5f584e" strokeWidth="0.8" />
      <rect x="-6" y="-22" width="12" height="9" fill={lit ? '#ffd98a' : '#8a8276'} stroke="#5f584e" strokeWidth="0.8" />
      {lit && <circle className="lantern-glow" cx="0" cy="-18" r="9" fill="#ffd27a" opacity="0.3" />}
      <path d="M-9 -22 L0 -29 L9 -22 Z" fill="#8a8276" stroke="#5f584e" strokeWidth="0.8" />
    </g>
  );
}

export function Well({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="3" rx="20" ry="8" fill="rgba(0,0,0,0.2)" />
      <ellipse cx="0" cy="-4" rx="15" ry="7" fill="#8f877a" stroke="#5f584e" />
      <rect x="-15" y="-4" width="30" height="7" fill="#a39b8e" />
      <ellipse cx="0" cy="3" rx="15" ry="7" fill="none" stroke="#5f584e" />
      <ellipse cx="0" cy="-4" rx="10" ry="4" fill="#3f7fb0" />
      <line x1="-13" y1="-4" x2="-13" y2="-30" stroke="#5a3a22" strokeWidth="2.5" />
      <line x1="13" y1="-4" x2="13" y2="-30" stroke="#5a3a22" strokeWidth="2.5" />
      <path d="M-19 -28 L0 -38 L19 -28 Z" fill="#9a3a2e" stroke="#4a1a10" strokeWidth="0.8" />
      <line x1="0" y1="-28" x2="0" y2="-14" stroke="#6a5a4a" />
      <rect x="-3" y="-15" width="6" height="5" fill="#8a5a32" />
    </g>
  );
}

export function Cart({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="3" rx="20" ry="6" fill="rgba(0,0,0,0.2)" />
      <polygon points="-18,-6 10,-14 18,-8 -10,0" fill="#a8743f" stroke="#4a2e18" />
      <polygon points="-18,-6 -10,0 -10,4 -18,-2" fill="#7a5232" />
      <polygon points="-10,0 18,-8 18,-4 -10,4" fill="#8a5a32" stroke="#4a2e18" strokeWidth="0.6" />
      <circle cx="-4" cy="-10" r="5" fill="#e3b77a" stroke="#9c7a2c" />
      <circle cx="5" cy="-13" r="5" fill="#f2a3b8" stroke="#b86a80" />
      <ellipse cx="-6" cy="4" rx="3" ry="6" fill="#5a3a22" stroke="#2a1a10" />
      <line x1="18" y1="-6" x2="30" y2="-2" stroke="#5a3a22" strokeWidth="2" />
    </g>
  );
}

export function Fence({ x, y, len = 3, dir = 1 }: { x: number; y: number; len?: number; dir?: 1 | -1 }) {
  const step = 12;
  const posts = Array.from({ length: len + 1 }, (_, i) => [i * step * dir, i * 6]);
  const last = posts[posts.length - 1]!;
  return (
    <g transform={`translate(${x} ${y})`} stroke="#6a4626" strokeLinecap="round">
      <line x1="0" y1="-6" x2={last[0]} y2={last[1]! - 6} strokeWidth="2" />
      <line x1="0" y1="-11" x2={last[0]} y2={last[1]! - 11} strokeWidth="2" />
      {posts.map(([px, py], i) => (
        <line key={i} x1={px} y1={py} x2={px} y2={py! - 14} strokeWidth="2.6" />
      ))}
    </g>
  );
}

export function Flowers({ x, y, seed }: { x: number; y: number; seed: number }) {
  const colors = ['#fff3a8', '#f7a9c4', '#ffffff', '#ffd06a', '#c9b6ff'];
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      {[0, 1, 2, 3, 4].map((i) => {
        const fx = (hash(seed, i) - 0.5) * 34;
        const fy = (hash(i, seed) - 0.5) * 14;
        return (
          <g key={i} transform={`translate(${fx} ${fy})`}>
            <path d="M0 0 l0 -5" stroke="#4f8a32" strokeWidth="1.2" />
            <circle cy="-6" r="2.4" fill={colors[(seed + i) % colors.length]} />
          </g>
        );
      })}
    </g>
  );
}

export function GrassTuft({ x, y }: { x: number; y: number }) {
  return <path transform={`translate(${x} ${y})`} d="M-5 0 l2 -7 l2 6 l2 -9 l2 9 l2 -6 l1 7 z" fill="#5f9a3e" opacity="0.8" pointerEvents="none" />;
}

/** Round leafy tree; pink when in blossom. */
export function RoundTree({ x, y, size = 1, blossom = false }: { x: number; y: number; size?: number; blossom?: boolean }) {
  const c = blossom ? '#f4a7c0' : '#4f9a3c';
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="0" cy="2" rx="18" ry="7" fill="rgba(0,0,0,0.22)" />
      <path d="M-2 2 L-3 -18 L0 -24 L3 -18 L2 2 Z" fill="#6a4228" />
      <circle cx="-9" cy="-28" r="12" fill={shade(c, 0.88)} />
      <circle cx="9" cy="-28" r="12" fill={shade(c, 0.85)} />
      <circle cx="0" cy="-38" r="14" fill={c} />
      <circle cx="-4" cy="-42" r="6" fill={shade(c, 1.12)} opacity="0.8" />
      {blossom && (
        <g fill="#fff">
          <circle cx="-10" cy="-30" r="1.6" />
          <circle cx="6" cy="-40" r="1.6" />
          <circle cx="10" cy="-26" r="1.4" />
          <circle cx="-3" cy="-34" r="1.2" />
        </g>
      )}
    </g>
  );
}

/** A ceremonial gate over the road (pillars along the tile's y axis). */
export function Gate({ x, y }: { x: number; y: number }) {
  const a = { sx: x + 0.62 * W, sy: y - 0.62 * H };
  const b = { sx: x - 0.62 * W, sy: y + 0.62 * H };
  const len = Math.hypot(b.sx - a.sx, b.sy - a.sy);
  const d = { x: (b.sx - a.sx) / len, y: (b.sy - a.sy) / len };
  const top = 74;
  const ext = 18;
  const ea = { x: a.sx - d.x * ext, y: a.sy - d.y * ext - top };
  const eb = { x: b.sx + d.x * ext, y: b.sy + d.y * ext - top };
  const roof = `${ea.x},${ea.y} ${eb.x},${eb.y} ${eb.x + 4},${eb.y - 12} ${ea.x - 4},${ea.y - 14}`;
  return (
    <g pointerEvents="none">
      {[a, b].map((p, i) => (
        <g key={i}>
          <ellipse cx={p.sx} cy={p.sy + 2} rx="8" ry="3" fill="rgba(0,0,0,0.25)" />
          <rect x={p.sx - 4} y={p.sy - top} width="8" height={top} fill="#b0342c" stroke="#4a1a10" strokeWidth="1" />
          <rect x={p.sx - 6} y={p.sy - 8} width="12" height="8" fill="#5a4a3a" />
        </g>
      ))}
      <line x1={a.sx} y1={a.sy - top + 14} x2={b.sx} y2={b.sy - top + 14} stroke="#b0342c" strokeWidth="5" />
      <polygon points={roof} fill="#3e4a5e" stroke="#1e2430" strokeLinejoin="round" />
      <circle cx={(a.sx + b.sx) / 2} cy={(a.sy + b.sy) / 2 - top + 6} r="6" fill="#e8c26a" stroke="#7a5a1a" />
      {[a, b].map((p, i) => (
        <g key={`l${i}`}>
          <line x1={p.sx} y1={p.sy - top + 16} x2={p.sx} y2={p.sy - top + 24} stroke="#2a1a10" />
          <ellipse className="lantern-sway" cx={p.sx} cy={p.sy - top + 29} rx="5" ry="6.5" fill="#ff6a3a" stroke="#8a2a10" />
        </g>
      ))}
    </g>
  );
}

export function Boat({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <g className="boat">
        <path d="M-26 -6 L22 10 Q26 12 22 14 L-20 2 Q-30 -2 -26 -6 Z" fill="#8a5a32" stroke="#3a220e" />
        <path d="M-6 0 L-6 -40 L14 -2 Z" fill="#fbf5e8" stroke="#9c7f3c" />
        <ellipse cx="2" cy="10" rx="34" ry="6" fill="#ffffff" opacity="0.25" />
      </g>
    </g>
  );
}

// ---------- Villagers ----------

const SKIN = ['#f6d3b3', '#e8b88f', '#f2c6a0', '#d9a57c'];
const CLOTH = ['#4b78b5', '#b85a3a', '#6a8a3a', '#8a5a9a', '#c9a24a', '#5a6a7a'];

export type Carry = 'basket' | 'yoke' | 'bundle' | 'none';

/** A tiny villager facing right, with walking legs. */
export function Villager({ seed, hat, carry }: { seed: number; hat: boolean; carry: Carry }) {
  const skin = SKIN[seed % SKIN.length]!;
  const cloth = CLOTH[(seed * 3 + 1) % CLOTH.length]!;
  const hair = ['#2a1a14', '#4a2e1c', '#6a6a6a'][seed % 3]!;
  return (
    <g>
      <ellipse cx="0" cy="1" rx="9" ry="3.5" fill="rgba(0,0,0,0.25)" />
      <g className="vil-legs">
        <rect className="vil-leg-a" x="-4" y="-9" width="3.4" height="9" rx="1.5" fill="#3a2a20" />
        <rect className="vil-leg-b" x="1" y="-9" width="3.4" height="9" rx="1.5" fill="#3a2a20" />
      </g>
      <g className="vil-body">
        <path d="M-7 -8 Q-8 -20 0 -22 Q8 -20 7 -8 Z" fill={cloth} stroke="rgba(0,0,0,0.4)" strokeWidth="0.8" />
        <rect x="-7" y="-13" width="14" height="2.5" fill={shade(cloth, 0.7)} />
        <circle cx="0" cy="-29" r="8.5" fill={skin} stroke="rgba(0,0,0,0.35)" strokeWidth="0.8" />
        <path d="M-8.5 -30 Q-8 -38 0 -38 Q8 -38 8.5 -30 Q4 -34 -2 -33 Z" fill={hair} />
        <circle cx="3.2" cy="-28.5" r="1.2" fill="#2a1a14" />
        <circle cx="6.6" cy="-28.5" r="1.1" fill="#2a1a14" />
        <path d="M3 -25 q2 1.5 4 0" stroke="#8a4a3a" strokeWidth="0.8" fill="none" />
        {hat && <path d="M-14 -33 Q0 -46 14 -33 Q0 -36 -14 -33 Z" fill="#e2c27a" stroke="#9c7a2c" strokeWidth="0.8" />}
        {carry === 'basket' && (
          <g transform="translate(7 -14)">
            <path d="M-4 -6 Q0 -12 4 -6" stroke="#8a5a32" fill="none" strokeWidth="1.2" />
            <path d="M-6 -6 L6 -6 L4 2 L-4 2 Z" fill="#c9a24a" stroke="#7a5a1a" strokeWidth="0.8" />
            <circle cx="-2" cy="-7" r="2" fill="#e0323c" />
            <circle cx="2" cy="-7" r="2" fill="#7fbf4c" />
          </g>
        )}
        {carry === 'yoke' && (
          <g>
            <line x1="-16" y1="-20" x2="16" y2="-20" stroke="#7a5232" strokeWidth="2" strokeLinecap="round" />
            {[-14, 14].map((bx) => (
              <g key={bx}>
                <line x1={bx} y1="-20" x2={bx} y2="-12" stroke="#5a4a3a" />
                <rect x={bx - 4} y="-12" width="8" height="7" rx="1" fill="#8a6a44" stroke="#4a2e18" strokeWidth="0.7" />
              </g>
            ))}
          </g>
        )}
        {carry === 'bundle' && <rect x="-12" y="-24" width="9" height="11" rx="2" fill="#d9c39a" stroke="#7a5a3a" strokeWidth="0.8" />}
      </g>
    </g>
  );
}

export interface VillagerRoute {
  seed: number;
  hat: boolean;
  carry: Carry;
  /** Waypoints in tile coordinates; `wait` seconds of standing still there. */
  points: { x: number; y: number; wait?: number }[];
  /** Walking speed in tiles per second. */
  speed: number;
  /** Start offset in seconds. */
  delay: number;
}

/** CSS keyframes that walk a villager through the route and back, turning at each corner. */
export function routeKeyframes(name: string, r: VillagerRoute): { css: string; duration: number } {
  const pts = [...r.points, ...r.points.slice(0, -1).reverse()];
  const legs: { t: number; x: number; y: number; face: number; moving: boolean }[] = [];
  let t = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const prev = pts[i - 1];
    const next = pts[i + 1];
    const s = toScreen(p.x, p.y);
    if (prev) {
      const ps = toScreen(prev.x, prev.y);
      t += Math.hypot(p.x - prev.x, p.y - prev.y) / r.speed;
      legs.push({ t, x: s.sx, y: s.sy, face: s.sx >= ps.sx ? 1 : -1, moving: true });
    } else {
      legs.push({ t, x: s.sx, y: s.sy, face: 1, moving: false });
    }
    // Stand still for a moment at waypoints (both on the way out and back).
    const wait = (i < r.points.length ? p.wait : r.points[pts.length - i - 1]?.wait) ?? 0;
    if (wait && next) {
      const face = legs[legs.length - 1]!.face;
      t += wait;
      legs.push({ t, x: s.sx, y: s.sy, face, moving: false });
    }
    if (next) {
      const ns = toScreen(next.x, next.y);
      const face = ns.sx >= s.sx ? 1 : -1;
      legs.push({ t: t + 0.001, x: s.sx, y: s.sy, face, moving: true });
    }
  }
  const total = Math.max(1, t);
  const frames = legs
    .map((l) => `${((l.t / total) * 100).toFixed(3)}% { transform: translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px) scaleX(${l.face}); }`)
    .join('\n');
  return { css: `@keyframes ${name} {\n${frames}\n}`, duration: total };
}
