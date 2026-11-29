import type { StatusType } from '../../engine/types';
import { strings } from '../../data/strings';

const ICONS: Record<StatusType, { color: string; path: string }> = {
  burning: { color: '#ff7a2e', path: 'M12 3 C14 8 18 9 18 14 A6 6 0 0 1 6 14 C6 10 9 9 9 6 C10 8 11 9 12 3 Z' },
  stunned: { color: '#ffd84a', path: 'M12 2 L14 9 L21 9 L15.5 13.5 L17.5 21 L12 16.5 L6.5 21 L8.5 13.5 L3 9 L10 9 Z' },
  weakened: { color: '#c79bff', path: 'M12 21 L4 11 H9 V3 H15 V11 H20 Z' },
  armorBreak: { color: '#ff9b9b', path: 'M12 2 L20 5 V12 C20 17 16 20 12 22 L13 15 L10 12 L13 8 L11 2 Z' },
  shielded: { color: '#7fd3ff', path: 'M12 2 L20 5 V12 C20 17 16 20 12 22 C8 20 4 17 4 12 V5 Z' },
  taunted: { color: '#ff5a5a', path: 'M10 3 H14 L13 15 H11 Z M10.5 18 H13.5 V21.5 H10.5 Z' },
  sealed: { color: '#e8c26a', path: 'M4 4 H20 V20 H4 Z M8 8 V16 H16 V8 Z' },
  untouchable: { color: '#e9f2ff', path: 'M12 2 A10 10 0 1 1 11.99 2 Z M12 6 A6 6 0 1 0 12.01 6 Z' },
};

export function StatusIcon({ type }: { type: StatusType }) {
  const icon = ICONS[type];
  return (
    <svg className="status-icon" viewBox="0 0 24 24" aria-label={strings.statusNames[type]}>
      <title>{strings.statusNames[type]}</title>
      <path d={icon.path} fill={icon.color} stroke="#000" strokeWidth="1" />
    </svg>
  );
}
