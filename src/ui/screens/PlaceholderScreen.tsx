import { strings } from '../../data/strings';
import type { NavScreenId } from '../screens';

// Empty screen used until each feature is built.
export function PlaceholderScreen({ screen }: { screen: NavScreenId }) {
  const text = strings.screens[screen];
  return (
    <section className="placeholder-screen">
      <header className="scroll-header">
        <h2>{text.title}</h2>
      </header>
      <div className="panel">
        <p>{text.placeholder}</p>
      </div>
    </section>
  );
}
