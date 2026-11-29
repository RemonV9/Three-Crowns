import type { BattlePrefs } from '../battle/BattleView';
import { readJson, writeJson } from '../storage';

const PREFS_KEY = 'three-crowns.battlePrefs';

export function loadPrefs(): BattlePrefs {
  const p = (readJson(PREFS_KEY) ?? {}) as Partial<BattlePrefs>;
  return { speed: [1, 2, 3].includes(p.speed ?? 0) ? p.speed! : 1, auto: !!p.auto };
}

export function savePrefs(p: BattlePrefs): void {
  writeJson(PREFS_KEY, p);
}
