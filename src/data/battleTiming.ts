// Animation timings for the battle screen, in milliseconds at 1× speed.
// 2× and 3× divide these. Tune together with battleConfig for pacing.

export const battleTiming = {
  intro: 900, // "Battle!" banner before the first action
  roundStart: 250,
  lunge: 170, // attacker moves toward the target
  hit: 190, // pause on impact
  recover: 110, // attacker moves back
  burn: 260,
  stunned: 380,
  defeated: 220,
  stratagemIntro: 1000, // flash + cut-in with portrait
  stratagemImpact: 650, // all hits land at once
  float: 900, // floating numbers
  waveGap: 700, // pause after a wave is cleared
  projectile: 230, // bolt or orb flying to its target
  speeds: [1, 2, 3] as const,
};
