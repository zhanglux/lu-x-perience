import { useState } from 'react';
import { Molecule } from './Molecule';
import { Band } from './Band';
import { BAND, liabilityById, membersOf, noveltyLabel, seriesById, tiesWith } from '../lib/data';
import { REASONS } from '../lib/shortlist';
import type { Candidate, Pick, ReasonId } from '../types';

/**
 * The moment of starring. A star puts the molecule in the order list, which
 * costs money and about two months, so this is where the score has to be
 * honest and where the reason gets captured.
 */
export function StarDialog({
  candidate,
  existing,
  onSave,
  onClose,
}: {
  candidate: Candidate;
  existing?: Pick;
  onSave: (pick: Pick) => void;
  onClose: () => void;
}) {
  const [reasons, setReasons] = useState<ReasonId[]>(existing?.reasons ?? []);
  const [note, setNote] = useState(existing?.note ?? '');

  const series = seriesById.get(candidate.series);
  const siblings = membersOf.get(candidate.series) ?? [];
  const betterInSeries = siblings.filter((m) => m.binding > candidate.binding).length;
  const ties = tiesWith(candidate);
  const tiesInSeries = ties.filter((t) => t.series === candidate.series).length;

  const toggle = (id: ReasonId) =>
    setReasons((list) => (list.includes(id) ? list.filter((r) => r !== id) : [...list, id]));

  return (
    <div className="scrim" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <header>
          <Molecule smiles={candidate.smiles} width={160} height={90} />
          <div style={{ flex: 1 }}>
            <h2>Add {candidate.id} to the order list</h2>
            <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
              {series?.name} · rank {candidate.rank} of 1,001 · ${candidate.priceUsd} ·{' '}
              {candidate.stock === 'in-stock'
                ? 'in stock, about 2 weeks'
                : `made to order, about ${candidate.leadWeeks} weeks`}
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              {series && <span className={`pill ${series.novelty}`}>{noveltyLabel[series.novelty]}</span>}
              {candidate.liabilities.map((id) => (
                <span className="pill flag" key={id} title={liabilityById.get(id)?.detail}>
                  {liabilityById.get(id)?.label ?? id}
                </span>
              ))}
            </div>
          </div>
        </header>

        <div className="body">
          <div className="explain">
            <h3>What the score does and does not say</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
              <b className="num" style={{ fontSize: 18 }}>
                {candidate.binding.toFixed(2)}
              </b>
              <div style={{ flex: 1 }}>
                <Band value={candidate.binding} />
              </div>
              <span className="muted num" style={{ fontSize: 12 }}>
                ±{BAND}
              </span>
            </div>
            <p>
              Binding confidence is the model's probability that this molecule binds, not a measured
              affinity. Inside ±{BAND} the ranking is noise: {ties.length} other molecules in this
              screen sit in the same band, {tiesInSeries} of them in this series.
            </p>
            <p>
              Structure confidence {candidate.structure.toFixed(2)} (pLDDT {candidate.plddt.toFixed(2)},
              ipTM {candidate.iptm.toFixed(2)}). The pose is{' '}
              {candidate.structure > 0.88 ? 'well resolved' : 'only loosely resolved'}, so the
              interactions you see in the viewer are{' '}
              {candidate.structure > 0.88 ? 'worth reading' : 'worth treating with care'}.
            </p>
            <p>
              Nearest known BRD4 binder: {series?.knownBinder} at Tanimoto {candidate.similarity.toFixed(2)}.{' '}
              {candidate.similarity > 0.6
                ? 'Close enough that the model has seen this chemistry before. A high score here is expected, not news.'
                : 'Far enough that the model is extrapolating. Treat the score as a lead, not a result.'}
            </p>
            {betterInSeries > 0 && (
              <p>
                {betterInSeries} molecule{betterInSeries === 1 ? '' : 's'} in {series?.name} score higher.
                If you want this one anyway, say why below.
              </p>
            )}
          </div>

          <div>
            <label className="field">Why this one? Pick what applies.</label>
            <div className="reasons">
              {REASONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={reasons.includes(r.id as ReasonId)}
                  onClick={() => toggle(r.id as ReasonId)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="field" htmlFor="note">
              Anything a reviewer would ask (optional)
            </label>
            <textarea
              id="note"
              value={note}
              placeholder="e.g. taking the cleanest of the three tied molecules, not the top-scoring one"
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>

        <footer>
          <span className="muted" style={{ fontSize: 12 }}>
            {reasons.length === 0 ? 'No reason yet. You can still add it.' : `${reasons.length} reason${reasons.length === 1 ? '' : 's'}`}
          </span>
          <span className="spacer" />
          <button className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn primary"
            onClick={() => onSave({ id: candidate.id, reasons, note: note.trim(), at: Date.now() })}
          >
            {existing ? 'Save' : 'Add to order list'}
          </button>
        </footer>
      </div>
    </div>
  );
}
