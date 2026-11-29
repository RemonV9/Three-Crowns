import { strings } from '../../data/strings';
import type { Tip } from '../../data/tutorial';
import { GeneralArt } from '../art/GeneralArt';

/** Xu Lan's tip bubble. */
export function Advisor({ tip, onDone }: { tip: Tip; onDone: () => void }) {
  return (
    <div className="advisor" role="status">
      <span className="advisor-face">
        <GeneralArt id="xu_lan" variant="card" expression="happy" />
      </span>
      <div className="advisor-box">
        <strong>Xu Lan</strong>
        <p>{tip.text}</p>
        <button type="button" className="btn-small" onClick={onDone}>
          {strings.tutorial.ok}
        </button>
      </div>
    </div>
  );
}
