import type { ReactNode } from 'react';
import { strings } from '../../data/strings';

interface Props {
  title: string;
  onBack: () => void;
  onTown: () => void;
  children: ReactNode;
}

/** Menu screens: a lacquered title bar with Back / Town over a wooden interior. */
export function ScreenFrame({ title, onBack, onTown, children }: Props) {
  return (
    <div className="screen-frame">
      <header className="frame-bar">
        <button type="button" className="frame-btn frame-back" onClick={onBack}>
          {strings.hub.back}
        </button>
        <h2>{title}</h2>
        <button type="button" className="frame-btn frame-town" onClick={onTown}>
          {strings.hub.town}
        </button>
      </header>
      <main className="frame-body">{children}</main>
    </div>
  );
}
