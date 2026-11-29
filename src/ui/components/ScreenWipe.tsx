/**
 * Screen change: two sliding paper doors start closed and slide open over the
 * new screen. Purely decorative; it never blocks input.
 */
export function ScreenWipe() {
  return (
    <div className="screen-wipe" aria-hidden>
      <div className="wipe-door wipe-left" />
      <div className="wipe-door wipe-right" />
    </div>
  );
}
