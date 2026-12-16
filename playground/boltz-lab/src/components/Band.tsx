import { BAND } from '../lib/data';

/**
 * Binding confidence drawn as a band, not a point. The model's affinity
 * probability is not calibrated finely enough for 0.93 to beat 0.90.
 */
export function Band({ value, low = 0.5, high = 1 }: { value: number; low?: number; high?: number }) {
  const scale = (v: number) => ((v - low) / (high - low)) * 100;
  const start = Math.max(0, scale(value - BAND));
  const end = Math.min(100, scale(value + BAND));
  return (
    <div className="band" title={`${value.toFixed(2)} ± ${BAND}`}>
      <i style={{ left: `${start}%`, width: `${Math.max(2, end - start)}%` }} />
      <i className="point" style={{ left: `${scale(value)}%` }} />
    </div>
  );
}

/** A small histogram of a series' member scores. */
export function Spread({ values, best }: { values: number[]; best: number }) {
  const bins = 14;
  const low = 0.5;
  const high = 1;
  const counts = new Array(bins).fill(0);
  for (const v of values) {
    const i = Math.min(bins - 1, Math.max(0, Math.floor(((v - low) / (high - low)) * bins)));
    counts[i] += 1;
  }
  const max = Math.max(1, ...counts);
  const w = 112 / bins;
  return (
    <svg className="spread" viewBox="0 0 112 26" aria-label={`Score spread, best ${best.toFixed(2)}`}>
      {counts.map((n, i) => (
        <rect
          key={i}
          x={i * w + 0.5}
          y={26 - Math.max(1, (n / max) * 22)}
          width={w - 1}
          height={Math.max(1, (n / max) * 22)}
          fill="#c7d2fe"
          rx="1"
        />
      ))}
    </svg>
  );
}
