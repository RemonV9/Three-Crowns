import { strings } from '../../data/strings';

// Full-screen hint on phones held in portrait. Visibility is handled in CSS.
export function RotateNotice() {
  return (
    <div className="rotate-notice" role="alert">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <rect x="7" y="2" width="10" height="20" rx="2" />
        <path d="M11 18.5 H13" strokeLinecap="round" />
      </svg>
      <p>{strings.rotateNotice}</p>
    </div>
  );
}
