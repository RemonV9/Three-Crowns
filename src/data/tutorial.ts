// Xu Lan's tips: short pointers shown once, the first time they apply.

export type TipScreen = 'heartstead' | 'battle' | 'formation' | 'banner' | 'generals';

export interface TipContext {
  screen: TipScreen;
  cleared: (missionId: string) => boolean;
  rosterSize: number;
  teamSize: number;
  hasWatchtower: boolean;
  seals: number;
  anyBond: boolean;
}

export interface Tip {
  id: string;
  screen: TipScreen;
  text: string;
  when: (c: TipContext) => boolean;
}

export const tips: Tip[] = [
  {
    id: 'welcome',
    screen: 'heartstead',
    text: 'Welcome to Heartstead, Governor. What is left of it. Raiders are at the gate: tap Battle, bottom left.',
    when: (c) => !c.cleared('c1m1'),
  },
  {
    id: 'battleBasics',
    screen: 'battle',
    text: 'Tap a mission to see who we face. In battle, generals attack on their own. When a card glows Ready!, tap it to unleash her Stratagem. Auto does it for you.',
    when: (c) => !c.cleared('c1m1'),
  },
  {
    id: 'watchtower',
    screen: 'heartstead',
    text: 'Tap an empty plot and build the Watchtower. Buildings keep working even when you are away; tap a bubble to collect what they made.',
    when: (c) => c.cleared('c1m1') && !c.hasWatchtower,
  },
  {
    id: 'banner',
    screen: 'heartstead',
    text: 'We have Banner Seals now. Open Banner, bottom right, and raise it ten times. Generals will come.',
    when: (c) => c.cleared('c1m2') && c.seals >= 10 && c.rosterSize <= 1,
  },
  {
    id: 'formation',
    screen: 'heartstead',
    text: 'New faces! Open Formation and put them to work: shields and halberds in front, crossbows and strategists behind.',
    when: (c) => c.rosterSize >= 3 && c.teamSize <= 1,
  },
  {
    id: 'formationPhases',
    screen: 'formation',
    text: 'Generals side by side in a row whose Phases feed each other fight harder: +10% Attack. Look for the glowing arrows.',
    when: (c) => c.rosterSize >= 2,
  },
  {
    id: 'walkers',
    screen: 'heartstead',
    text: 'Your generals wander the town. Tap one with … to chat and grow your Bond. A ! means she has a story or a building idea.',
    when: (c) => c.rosterSize >= 2 && !c.anyBond,
  },
  {
    id: 'stamina',
    screen: 'battle',
    text: 'Missions cost stamina. It refills on its own, one point every five minutes. Cleared missions can be fought again for supplies.',
    when: (c) => c.cleared('c1m1'),
  },
  {
    id: 'growth',
    screen: 'generals',
    text: 'Here you can train a general with Rice, forge her weapon with Iron, and sharpen her Stratagem with Gold.',
    when: (c) => c.rosterSize >= 2,
  },
];

/** The first unseen tip that applies on this screen. */
export function nextTip(seen: readonly string[], c: TipContext): Tip | null {
  return tips.find((t) => t.screen === c.screen && !seen.includes(t.id) && t.when(c)) ?? null;
}
