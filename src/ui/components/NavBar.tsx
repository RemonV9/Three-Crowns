import { strings } from '../../data/strings';
import { NAV_SCREENS, type NavScreenId } from '../screens';
import { NavIcon } from './NavIcon';

interface NavBarProps {
  current: NavScreenId;
  onSelect: (screen: NavScreenId) => void;
}

export function NavBar({ current, onSelect }: NavBarProps) {
  return (
    <nav className="nav-bar">
      {NAV_SCREENS.map((id) => (
        <button
          key={id}
          type="button"
          className={`nav-button${id === current ? ' is-active' : ''}`}
          onClick={() => onSelect(id)}
          aria-current={id === current ? 'page' : undefined}
        >
          <NavIcon screen={id} />
          <span className="nav-label">{strings.nav[id]}</span>
        </button>
      ))}
    </nav>
  );
}
