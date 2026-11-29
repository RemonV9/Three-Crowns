import { useId, type CSSProperties } from 'react';
import { appearances, type Appearance } from '../../data/appearances';
import { generalsById } from '../../data/generals';
import type { WeaponType } from '../../engine/types';
import { UnitFigure } from '../battle/UnitFigure';
import { PHASE_COLORS } from '../theme';
import { CardBackdrop, CardFrame, KingdomEmblem, PhaseGlyph } from './CardParts';
import { Bust, BustPropBack, BustPropFront, ChibiBody, ChibiWeapon } from './body';
import { Face, Features, HairBack, HairFront, HeadBack, HeadFront, type Expression } from './head';

const CHIBI_SCALE: Record<Appearance['build'], number> = { petite: 0.9, slim: 1, broad: 1, tall: 1.06 };

export type ArtVariant = 'chibi' | 'portrait' | 'card';
export type { Expression };

interface Props {
  id: string;
  variant: ArtVariant;
  /** Name for the fallback art when the id is not a general (e.g. a helper). */
  name?: string;
  expression?: Expression;
  className?: string;
  style?: CSSProperties;
}

function Chibi({ a, weapon, expression, uid }: { a: Appearance; weapon: WeaponType; expression: Expression; uid: string }) {
  return (
    <svg viewBox="0 0 100 130" className="general-art art-chibi">
      <ellipse cx="50" cy="125" rx="26" ry="4.5" fill="rgba(0,0,0,0.4)" />
      <g transform={`translate(50 125) scale(${CHIBI_SCALE[a.build]}) translate(-50 -125)`}>
      <g transform="translate(50 42) scale(0.68)">
        <HeadBack a={a} />
        <HairBack a={a} />
      </g>
      <ChibiBody a={a} />
      <g transform="translate(50 42) scale(0.68)">
        <Face a={a} uid={uid} />
        <Features a={a} expression={expression} uid={uid} />
        <HairFront a={a} />
        <HeadFront a={a} />
      </g>
      <ChibiWeapon weapon={weapon} />
      </g>
    </svg>
  );
}

function PortraitLayers({ a, weapon, expression, uid }: { a: Appearance; weapon: WeaponType; expression: Expression; uid: string }) {
  return (
    <g>
      <g transform="translate(100 96) scale(1.2)">
        <HeadBack a={a} />
        <HairBack a={a} />
      </g>
      <BustPropBack weapon={weapon} a={a} />
      <Bust a={a} />
      <g transform="translate(100 96) scale(1.2)">
        <Face a={a} uid={uid} />
        <Features a={a} expression={expression} uid={uid} />
        <HairFront a={a} />
        <HeadFront a={a} />
      </g>
      <BustPropFront weapon={weapon} a={a} />
    </g>
  );
}

/**
 * The single entry point for a general's image. Every screen uses this, so
 * the generated art can later be swapped for real illustrations in one place.
 */
export function GeneralArt({ id, variant, name, expression = 'neutral', className, style }: Props) {
  const rawId = useId();
  const uid = `ga${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const general = generalsById[id];
  const a = appearances[id];
  const phase = general?.phase ?? 'earth';
  const weapon = general?.weapon ?? 'halberd';
  const colors = PHASE_COLORS[phase];
  const cls = `${className ?? ''}`;

  if (!a) {
    // No paper-doll config yet: fall back to the placeholder art.
    if (variant === 'chibi') {
      return (
        <span className={cls} style={style}>
          <UnitFigure phase={phase} weapon={weapon} side="player" />
        </span>
      );
    }
    const initials = (general?.name ?? name ?? '?')
      .split(' ')
      .map((w) => w[0])
      .join('');
    return (
      <svg viewBox={variant === 'card' ? '0 0 240 320' : '0 0 200 220'} className={`general-art art-${variant} ${cls}`} style={style}>
        <rect width="240" height="320" rx={variant === 'card' ? 14 : 0} fill={colors.dark} />
        <circle cx="110" cy="130" r="64" fill={colors.main} />
        <text x="110" y="148" textAnchor="middle" fontSize="52" fill="#fff" fontFamily="var(--font-display)">
          {initials}
        </text>
      </svg>
    );
  }

  if (variant === 'chibi') {
    return (
      <span className={cls} style={style}>
        <Chibi a={a} weapon={weapon} expression={expression} uid={uid} />
      </span>
    );
  }

  if (variant === 'portrait') {
    return (
      <svg viewBox="0 0 200 220" className={`general-art art-portrait ${cls}`} style={style}>
        <PortraitLayers a={a} weapon={weapon} expression={expression} uid={uid} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 320" className={`general-art art-card ${cls}`} style={style}>
      <defs>
        <clipPath id={`${uid}-card`}>
          <rect x="3" y="3" width="234" height="314" rx="10" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-card)`}>
        {general && <CardBackdrop kingdom={general.kingdom} phase={phase} uid={uid} />}
        <g transform="translate(-5 30) scale(1.25)">
          <PortraitLayers a={a} weapon={weapon} expression={expression} uid={uid} />
        </g>
        <rect x="0" y="270" width="240" height="50" fill="url(#card-fade)" />
      </g>
      <defs>
        <linearGradient id="card-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <CardFrame name={general?.name ?? ''} stars={general?.stars ?? 3} uid={uid} />
      <g transform="translate(12 12) scale(1.5)">
        <PhaseGlyph phase={phase} />
      </g>
      {general && <KingdomEmblem kingdom={general.kingdom} x={198} y={278} />}
    </svg>
  );
}
