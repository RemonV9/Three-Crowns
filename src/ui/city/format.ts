/** "45s", "3m 05s", "2h 10m" */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${String(s % 60).padStart(2, '0')}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${String(m % 60).padStart(2, '0')}m`;
}

export function formatRate(n: number): string {
  return n >= 10 ? String(Math.round(n)) : n.toFixed(2).replace(/\.?0+$/, '');
}
