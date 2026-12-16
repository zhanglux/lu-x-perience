import { seriesById, seriesList } from '../lib/data';
import { coverage } from '../lib/shortlist';
import type { Pick } from '../types';

/**
 * What the shortlist is made of, kept in view while it is built. The point is
 * to see the gaps before the order goes out, not at the design review.
 */
export function ShortlistPanel({ picks, onOpen }: { picks: Pick[]; onOpen: () => void }) {
  const c = coverage(picks);
  const covered = new Set(c.seriesCovered.map((s) => s.id));

  return (
    <aside className="side panel">
      <section>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <h2>Order list</h2>
          <span className="muted num" style={{ fontSize: 12.5 }}>
            {c.molecules.length} molecule{c.molecules.length === 1 ? '' : 's'}
          </span>
          <span className="spacer" style={{ flex: 1 }} />
          {c.molecules.length > 0 && (
            <button className="btn small" onClick={onOpen}>
              Review
            </button>
          )}
        </div>
        {c.molecules.length === 0 ? (
          <p className="empty" style={{ marginTop: 6 }}>
            Star molecules to build the list. This panel shows what it covers as you go.
          </p>
        ) : (
          <>
            <div className="kv">
              <span>Cost</span>
              <span>${c.costUsd.toLocaleString()}</span>
            </div>
            <div className="kv">
              <span>In hand by</span>
              <span>about {c.leadWeeks + 6} weeks</span>
            </div>
          </>
        )}
      </section>

      <section>
        <h2>Series covered</h2>
        <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
          {c.seriesCovered.length} of {seriesList.length}
          {c.topSeriesName && c.molecules.length > 1
            ? ` · ${Math.round(c.topSeriesShare * 100)}% ${c.topSeriesName}`
            : ''}
        </div>
        <div className="coverage-grid">
          {seriesList.map((s) => (
            <i key={s.id} className={covered.has(s.id) ? 'on' : ''} title={s.name} />
          ))}
        </div>
        {c.molecules.length > 0 && (
          <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>
            {c.novelty.known} known · {c.novelty.adjacent} known-adjacent · {c.novelty.novel} novel
          </div>
        )}
      </section>

      <section>
        <h2>Property spread</h2>
        <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
          Your picks against the whole screen.
        </div>
        {c.ranges.map((r) => {
          const width = r.screenHigh - r.screenLow || 1;
          const left = ((r.low - r.screenLow) / width) * 100;
          const size = ((r.high - r.low) / width) * 100;
          return (
            <div className="range" key={r.key}>
              <div className="label">
                <span>{r.label}</span>
                <span>
                  {c.molecules.length ? `${r.low} to ${r.high}` : '—'}
                </span>
              </div>
              <div className="track">
                {c.molecules.length > 0 && (
                  <i style={{ left: `${left}%`, width: `${Math.max(1.5, size)}%` }} />
                )}
              </div>
            </div>
          );
        })}
      </section>

      <section>
        <h2>Worth knowing</h2>
        <div className="warnings" style={{ marginTop: 8 }}>
          {c.warnings.length === 0 ? (
            <p className="empty" style={{ margin: 0 }}>
              Nothing to flag yet.
            </p>
          ) : (
            c.warnings.map((w) => (
              <div className={`warning ${w.tone}`} key={w.id}>
                {w.text}
              </div>
            ))
          )}
        </div>
      </section>

      {c.molecules.length > 0 && (
        <section>
          <h2>On the list</h2>
          <div style={{ marginTop: 6 }}>
            {c.molecules.map((m) => (
              <div className="kv" key={m.id}>
                <span className="num">{m.id}</span>
                <span className="faint">{seriesById.get(m.series)?.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
}
