import { useState } from 'react';
import { Molecule } from '../components/Molecule';
import { byId, liabilityById, noveltyLabel, seriesById } from '../lib/data';
import { coverage, reasonLabel } from '../lib/shortlist';
import type { Pick } from '../types';

/**
 * The order list as a reviewer sees it: grouped by series, each molecule
 * carrying the reason it was picked, plus a summary you can paste into the
 * design review.
 */
export function ShortlistView({
  picks,
  onEdit,
  onUnstar,
}: {
  picks: Pick[];
  onEdit: (id: string) => void;
  onUnstar: (id: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const c = coverage(picks);

  if (picks.length === 0) {
    return (
      <div className="panel" style={{ padding: 40, textAlign: 'center' }}>
        <p className="muted">Nothing on the order list yet. Star molecules in Triage.</p>
      </div>
    );
  }

  const groups = c.seriesCovered.map((s) => ({
    series: s,
    picks: picks.filter((p) => byId.get(p.id)?.series === s.id),
  }));

  const summary = [
    `Order list: ${c.molecules.length} molecules, ${c.seriesCovered.length} chemical series.`,
    `Cost $${c.costUsd.toLocaleString()}, in hand in about ${c.leadWeeks + 6} weeks.`,
    `Novelty: ${c.novelty.known} known chemotype, ${c.novelty.adjacent} known-adjacent, ${c.novelty.novel} novel.`,
    `Property spread: ${c.ranges.map((r) => `${r.label} ${r.low}–${r.high}`).join(', ')}.`,
    '',
    ...groups.flatMap((g) => [
      `${g.series.name} (${noveltyLabel[g.series.novelty]}, nearest known binder ${g.series.knownBinder}):`,
      ...g.picks.map((p) => {
        const m = byId.get(p.id)!;
        const why = p.reasons.map(reasonLabel).join('; ') || 'no reason recorded';
        return `  ${m.id} — confidence ${m.binding.toFixed(2)} ±0.04, MW ${m.mw}, cLogP ${m.clogp}. ${why}.${p.note ? ` ${p.note}` : ''}`;
      }),
    ]),
    '',
    ...c.warnings.map((w) => `Open question: ${w.text}`),
  ].join('\n');

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div className="panel">
        <div className="toolbar">
          <b>{c.molecules.length} molecules</b>
          <span className="muted">
            {c.seriesCovered.length} series · ${c.costUsd.toLocaleString()} · about {c.leadWeeks + 6} weeks
          </span>
          <span className="spacer" />
          <button
            className="btn"
            onClick={() => {
              navigator.clipboard?.writeText(summary);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? 'Copied' : 'Copy review summary'}
          </button>
        </div>

        {groups.map((g) => (
          <div className="shortlist-group" key={g.series.id}>
            <div className="series-title">
              <h3 style={{ margin: 0, fontSize: 14 }}>{g.series.name}</h3>
              <span className={`pill ${g.series.novelty}`}>{noveltyLabel[g.series.novelty]}</span>
              <span className="muted" style={{ fontSize: 12.5 }}>
                {g.picks.length} of {g.series.count} molecules in this series
              </span>
            </div>
            {g.picks.map((p) => {
              const m = byId.get(p.id)!;
              return (
                <div className="shortlist-row" key={p.id}>
                  <Molecule smiles={m.smiles} width={150} height={70} />
                  <div>
                    <div className="num" style={{ fontSize: 12.5 }}>
                      {m.id} · confidence {m.binding.toFixed(2)} ±0.04 · MW {m.mw} · cLogP {m.clogp}
                    </div>
                    <div className="reason-tags">
                      {p.reasons.length === 0 ? (
                        <span className="pill flag">No reason recorded</span>
                      ) : (
                        p.reasons.map((r) => (
                          <span className="pill" key={r}>
                            {reasonLabel(r)}
                          </span>
                        ))
                      )}
                      {m.liabilities.map((id) => (
                        <span className="pill flag" key={id} title={liabilityById.get(id)?.detail}>
                          {liabilityById.get(id)?.label}
                        </span>
                      ))}
                    </div>
                    {p.note && (
                      <div className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>
                        “{p.note}”
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn small" onClick={() => onEdit(p.id)}>
                      Edit reason
                    </button>
                    <button className="btn small" onClick={() => onUnstar(p.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="panel order-summary">
        <b>What this list says at review</b>
        <ul>
          <li>
            It covers {c.seriesCovered.length} of 12 series.{' '}
            {c.topSeriesName && `The largest share, ${Math.round(c.topSeriesShare * 100)}%, is ${c.topSeriesName}.`}
          </li>
          <li>
            {c.novelty.novel > 0
              ? `${c.novelty.novel} pick${c.novelty.novel === 1 ? ' sits' : 's sit'} outside the known BET chemotypes, so the screen can tell you something new.`
              : 'Nothing here is outside the known BET chemotypes, so a negative result tells you little.'}
          </li>
          <li>
            {c.flagged.length === 0
              ? 'No liability flags on the list.'
              : `${c.flagged.length} molecule${c.flagged.length === 1 ? '' : 's'} carry a flag, listed above.`}
          </li>
          <li>
            Every reason is recorded against the molecule, so in eight weeks you can still say why you
            spent the money.
          </li>
        </ul>
      </div>
    </div>
  );
}

export { seriesById };
