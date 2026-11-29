// All player-facing text lives here so it is easy to find and edit.

export const strings = {
  game: {
    title: 'Three Crowns',
    subtitle: 'The Broken Heavens',
    start: 'Begin',
    version: 'v0.1 — prototype',
  },
  rotateNotice: 'Turn your device sideways to play.',
  nav: {
    heartstead: 'Heartstead',
    battle: 'Battle',
    formation: 'Formation',
    banner: 'Banner',
    generals: 'Generals',
  },
  battleSim: {
    intro: 'Battle engine test: simulate a full battle with auto mode on. The real battlefield arrives in step 3.',
    simulate: 'Simulate battle',
    seed: 'Seed',
    rounds: 'Rounds',
    yourTeam: 'Your team',
    enemyTeam: 'The Ashen',
    log: 'Battle log',
    outcome: { victory: 'Victory!', defeat: 'Defeat' },
  },
  statusNames: {
    burning: 'Burning',
    stunned: 'Stunned',
    weakened: 'Weakened',
    armorBreak: 'Armor Break',
    shielded: 'Shielded',
    taunted: 'Taunted',
  },
  battleLog: {
    round: (n: number) => `— Round ${n} —`,
    hit: (src: string, tgt: string, amount: number) => `${src} hits ${tgt} for ${amount}`,
    crit: 'critical!',
    strong: 'strong',
    weak: 'weak',
    absorbed: (n: number) => `${n} absorbed`,
    stratagem: (src: string, name: string) => `${src} uses ${name}!`,
    heal: (tgt: string, n: number) => `${tgt} recovers ${n} HP`,
    shield: (tgt: string, n: number) => `${tgt} gains a ${n} HP shield`,
    statusApplied: (tgt: string, status: string, turns: number) => `${tgt} is ${status} (${turns} turn${turns === 1 ? '' : 's'})`,
    statusResisted: (tgt: string, status: string) => `${tgt} resists ${status}`,
    statusExpired: (tgt: string, status: string) => `${tgt} is no longer ${status}`,
    burn: (tgt: string, n: number) => `${tgt} burns for ${n}`,
    stunned: (unit: string) => `${unit} is stunned and loses her turn`,
    defeated: (unit: string) => `${unit} is defeated!`,
  },
  screens: {
    heartstead: {
      title: 'Heartstead',
      placeholder: 'The ruined capital waits to be rebuilt. The city grid arrives in step 8.',
    },
    battle: {
      title: 'Battle',
      placeholder: 'Story missions and the battlefield arrive in steps 2 and 3.',
    },
    formation: {
      title: 'Formation',
      placeholder: 'Choose five generals for the front and back rows. Arrives in step 5.',
    },
    banner: {
      title: 'Raise the Banner',
      placeholder: 'Spend Banner Seals to call new generals to Heartstead. Arrives in step 6.',
    },
    generals: {
      title: 'Generals',
      placeholder: 'Your roster of generals and their Bonds. Arrives in step 4.',
    },
  },
} as const;
