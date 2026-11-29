import { strings } from '../data/strings';
import type { BattleEvent, Side } from '../engine/types';

export type LogKind = 'round' | 'hit' | 'stratagem' | 'support' | 'status' | 'defeat' | 'end';

export interface LogLine {
  text: string;
  kind: LogKind;
  side?: Side;
}

/** Turns engine events into readable log lines. Meter and turn-start events are skipped. */
export function formatEvents(
  events: readonly BattleEvent[],
  lookup: (uid: string) => { name: string; side: Side },
): LogLine[] {
  const L = strings.battleLog;
  const S = strings.statusNames;
  const name = (uid: string) => lookup(uid).name;
  const side = (uid: string) => lookup(uid).side;
  const lines: LogLine[] = [];

  for (const e of events) {
    switch (e.type) {
      case 'roundStart':
        lines.push({ text: L.round(e.round), kind: 'round' });
        break;
      case 'damage': {
        const notes: string[] = [];
        if (e.crit) notes.push(L.crit);
        if (e.phaseMultiplier > 1) notes.push(L.strong);
        if (e.phaseMultiplier < 1) notes.push(L.weak);
        if (e.absorbed > 0) notes.push(L.absorbed(e.absorbed));
        const suffix = notes.length ? ` (${notes.join(', ')})` : '';
        lines.push({ text: L.hit(name(e.source), name(e.target), e.amount) + suffix, kind: 'hit', side: side(e.source) });
        break;
      }
      case 'stratagem':
        lines.push({ text: L.stratagem(name(e.source), e.name), kind: 'stratagem', side: side(e.source) });
        break;
      case 'heal':
        lines.push({ text: L.heal(name(e.target), e.amount), kind: 'support', side: side(e.target) });
        break;
      case 'shield':
        lines.push({ text: L.shield(name(e.target), e.amount), kind: 'support', side: side(e.target) });
        break;
      case 'statusApplied':
        lines.push({ text: L.statusApplied(name(e.target), S[e.status], e.turns), kind: 'status', side: side(e.target) });
        break;
      case 'statusResisted':
        lines.push({ text: L.statusResisted(name(e.target), S[e.status]), kind: 'status', side: side(e.target) });
        break;
      case 'statusExpired':
        lines.push({ text: L.statusExpired(name(e.target), S[e.status]), kind: 'status', side: side(e.target) });
        break;
      case 'statusDamage':
        lines.push({ text: L.burn(name(e.target), e.amount), kind: 'status', side: side(e.target) });
        break;
      case 'stunned':
        lines.push({ text: L.stunned(name(e.unit)), kind: 'status', side: side(e.unit) });
        break;
      case 'defeated':
        lines.push({ text: L.defeated(name(e.unit)), kind: 'defeat', side: side(e.unit) });
        break;
      case 'battleEnd':
        lines.push({ text: strings.battleSim.outcome[e.outcome], kind: 'end' });
        break;
      case 'turnStart':
      case 'attack':
      case 'meter':
        break;
    }
  }
  return lines;
}
