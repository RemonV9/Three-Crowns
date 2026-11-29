import type { NavScreenId } from '../screens';

// Simple placeholder icons drawn in SVG. Replaced by richer art later.
export function NavIcon({ screen, size = 26 }: { screen: NavScreenId; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (screen) {
    case 'heartstead': // pagoda roof
      return (
        <svg {...common}>
          <path d="M3 10 L12 4 L21 10" />
          <path d="M6 10 V20 H18 V10" />
          <path d="M10 20 V14 H14 V20" />
        </svg>
      );
    case 'formation': // two rows of dots
      return (
        <svg {...common}>
          <circle cx="6" cy="8" r="2" />
          <circle cx="12" cy="8" r="2" />
          <circle cx="18" cy="8" r="2" />
          <circle cx="9" cy="16" r="2" />
          <circle cx="15" cy="16" r="2" />
        </svg>
      );
    case 'battle': // crossed blades
      return (
        <svg {...common}>
          <path d="M4 4 L16 16" />
          <path d="M20 4 L8 16" />
          <path d="M14 18 L18 14" />
          <path d="M6 14 L10 18" />
        </svg>
      );
    case 'banner': // banner on a pole
      return (
        <svg {...common}>
          <path d="M6 3 V21" />
          <path d="M6 4 H18 L15 8 L18 12 H6" />
        </svg>
      );
    case 'generals': // helmet / bust
      return (
        <svg {...common}>
          <circle cx="12" cy="9" r="4" />
          <path d="M5 21 C5 16 8 14 12 14 C16 14 19 16 19 21" />
        </svg>
      );
  }
}
