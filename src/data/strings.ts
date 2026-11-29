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
  battle: {
    lobbyTitle: 'Skirmish at the Ruined Gate',
    lobbyText: 'Ashen raiders are probing the walls of Heartstead. Drive them back.',
    lobbyHint: 'Tap a general\'s card when her Stratagem meter is full. Turn on Auto to let them act on their own.',
    fight: 'Fight',
    start: 'Battle!',
    round: (n: number) => `Round ${n}`,
    auto: 'Auto',
    retreat: 'Retreat',
    ready: 'Ready!',
    queued: 'Next!',
    victory: 'Victory!',
    defeat: 'Defeat',
    stats: (rounds: number, seconds: number) => `${rounds} rounds · ${seconds}s`,
    fightAgain: 'Fight again',
    leave: 'Leave',
    stunned: 'Stunned!',
    reflected: 'Reflected!',
  },
  roster: {
    stratagem: 'Stratagem',
    proposal: 'Proposes for Heartstead',
    storyOnly: 'Joins through the story, not the Banner',
    stats: { hp: 'HP', attack: 'Attack', defense: 'Defense', speed: 'Speed', chargeRate: 'Stratagem charge' },
  },
  kingdomNames: {
    heartstead: 'Heartstead',
    jade: 'Jade Kingdom',
    river: 'River Kingdom',
    mountain: 'Mountain Kingdom',
  },
  phaseNames: { wood: 'Wood', fire: 'Fire', earth: 'Earth', metal: 'Metal', water: 'Water' },
  weaponNames: {
    halberd: 'Halberd',
    cavalry: 'Cavalry',
    shield: 'Shield',
    crossbow: 'Crossbow',
    strategist: 'Strategist',
  },
  statusNames: {
    burning: 'Burning',
    stunned: 'Stunned',
    weakened: 'Weakened',
    armorBreak: 'Armor Break',
    shielded: 'Shielded',
    taunted: 'Taunted',
    sealed: 'Sealed',
    untouchable: 'Untouchable',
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
      placeholder: '',
    },
  },
} as const;
