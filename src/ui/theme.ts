import type { Phase } from '../engine/types';

// Colours used inside SVG art. Keep in sync with the CSS variables in styles.css.
export const PHASE_COLORS: Record<Phase, { main: string; dark: string; light: string }> = {
  wood: { main: '#3fb68b', dark: '#1f6e52', light: '#a8ecd0' },
  fire: { main: '#e0323c', dark: '#8a1820', light: '#ffb3a8' },
  earth: { main: '#e0a03a', dark: '#8a5a17', light: '#ffe0a3' },
  metal: { main: '#cfe3f2', dark: '#7f97ab', light: '#ffffff' },
  water: { main: '#3b49c9', dark: '#1f2777', light: '#9fd8ff' },
};
