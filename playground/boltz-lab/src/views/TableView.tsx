import { useState } from 'react';
import { Molecule } from '../components/Molecule';
import { candidates, liabilityById, seriesById } from '../lib/data';
import type { Candidate, Pick } from '../types';

/**
 * Boltz Lab as it is today: 1,001 rows sorted by binding confidence.
 * Kept in the prototype so the two views can be compared side by side.
 */
export function TableView({
  picks,
  onStar,
  onUnstar,
}: {
  picks: Pick[];
  onStar: (c: Candidate) => void;
  onUnstar: (id: string) => void;
}) {
  const [limit, setLimit] = useState(60);
  const picked = new Set(picks.map((p) => p.id));
  const rows = candidates.slice(0, limit);

  return (
    <div className="panel">
      <div className="toolbar">
        <span className="chip" aria-pressed="true">
          "Binding Confidence" DESC
        </span>
        <span className="chip">Created By any of "VS-BRD4TU-TXQO"</span>
        <span className="spacer" />
        <span className="muted num">1,001 candidates</span>
      </div>
      <div className="scroll">
        <table className="flat">
          <thead>
            <tr>
              <th style={{ width: 44 }}>#</th>
              <th style={{ width: 160 }}>Molecule</th>
              <th>ID</th>
              <th>Tag</th>
              <th>Binding confidence</th>
              <th>Structure confidence</th>
              <th>MW</th>
              <th>cLogP</th>
              <th style={{ width: 44 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="faint num">{c.rank}</td>
                <td>
                  <Molecule smiles={c.smiles} width={150} height={64} />
                </td>
                <td className="num faint">{c.id}</td>
                <td className="faint">+ Tag</td>
                <td className="num">{c.binding.toFixed(2)}</td>
                <td className="num">{c.structure.toFixed(2)}</td>
                <td className="num">{c.mw}</td>
                <td className="num">{c.clogp}</td>
                <td>
                  <button
                    className={`star ${picked.has(c.id) ? 'on' : ''}`}
                    aria-label="Add to the order list"
                    onClick={() => (picked.has(c.id) ? onUnstar(c.id) : onStar(c))}
                  >
                    ★
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {limit < candidates.length && (
          <div style={{ padding: 12, textAlign: 'center' }}>
            <button className="btn" onClick={() => setLimit((n) => n + 120)}>
              Show more rows
            </button>
            <div className="faint" style={{ fontSize: 12, marginTop: 6 }}>
              Showing {rows.length} of 1,001. Scrolling is how you read this table today.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** The point of the flat table, counted. Shown as an annotation, not as UI. */
export function topFiftyConcentration() {
  const counts = new Map<string, number>();
  for (const c of candidates.slice(0, 50)) counts.set(c.series, (counts.get(c.series) ?? 0) + 1);
  let bestId = '';
  let best = 0;
  for (const [id, n] of counts) {
    if (n > best) {
      best = n;
      bestId = id;
    }
  }
  return { count: best, name: seriesById.get(bestId)?.name ?? '', series: counts.size };
}

export { liabilityById };
