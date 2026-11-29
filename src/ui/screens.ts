// Screen ids. Navigation is plain React state (no URL router), which works
// on GitHub Pages, itch.io and Capacitor without server configuration.

export type ScreenId = 'title' | 'heartstead' | 'battle' | 'formation' | 'banner' | 'generals';

export type NavScreenId = Exclude<ScreenId, 'title'>;

export const NAV_SCREENS: readonly NavScreenId[] = [
  'heartstead',
  'formation',
  'battle',
  'banner',
  'generals',
];
