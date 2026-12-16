import { useMemo, useState } from 'react';
import { Molecule } from '../components/Molecule';
import { Band, Spread } from '../components/Band';
import { liabilityById, membersOf, noveltyLabel, seriesList } from '../lib/data';
import type { Candidate, Pick } from '../types';

type Sort = 'best' | 'size' | 'novelty';

const NOVELTY_ORDER = { novel: 0, adjacent: 1, known: 2 };

/** The proposed view: 1,001 rows read as twelve chemical series. */
export function TriageView({
  picks,
  onStar,
  onUnstar,
}: {
  picks: Pick[];
  onStar: (c: Candidate) => void;
  onUnstar: (id: string) => void;
}) {
  const [open, setOpen] = useState<string[]>(['S01']);
  const [sort, setSort] = useState<Sort>('best');
  const [hideFlagged, setHideFlagged] = useState(false);
  const [novelOnly, setNovelOnly] = useState(false);

  const picked = new Set(picks.map((p) => p.id));

  const ordered = useMemo(() => {
    const list = novelOnly ? seriesList.filter((s) => s.novelty !== 'known') : [...seriesList];
    return list.sort((a, b) => {
      if (sort === 'size') return b.count - a.count;
      if (sort === 'novelty') return NOVELTY_ORDER[a.novelty] - NOVELTY_ORDER[b.novelty] || b.best - a.best;
      return b.best - a.best;
    });
  }, [sort, novelOnly]);

  return (
    <div className="panel">
      <div className="toolbar">
        <span className="muted">Group by</span>
        <span className="chip" aria-pressed="true">
          Chemical series
        </span>
        <span className="muted" style={{ marginLeft: 8 }}>
          Sort
        </span>
        {(
          [
            ['best', 'Best score'],
            ['size', 'Series size'],
            ['novelty', 'Novelty'],
          ] as [Sort, string][]
        ).map(([id, label]) => (
          <button key={id} className="chip" aria-pressed={sort === id} onClick={() => setSort(id)}>
            {label}
          </button>
        ))}
        <span className="spacer" />
        <button className="chip" aria-pressed={novelOnly} onClick={() => setNovelOnly((v) => !v)}>
          Hide known chemotypes
        </button>
        <button className="chip" aria-pressed={hideFlagged} onClick={() => setHideFlagged((v) => !v)}>
          Hide flagged molecules
        </button>
      </div>

      <div className="scroll">
        {ordered.map((s) => {
          const all = membersOf.get(s.id) ?? [];
          const members = hideFlagged ? all.filter((m) => m.liabilities.length === 0) : all;
          const isOpen = open.includes(s.id);
          const pickedHere = members.filter((m) => picked.has(m.id)).length;
          const flagged = all.filter((m) => m.liabilities.length > 0).length;

          return (
            <div className="series" key={s.id}>
              <button
                className="series-head"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpen((list) => (list.includes(s.id) ? list.filter((x) => x !== s.id) : [...list, s.id]))
                }
              >
                <Molecule smiles={s.core} width={104} height={62} title={`${s.name} core`} />
                <div>
                  <div className="series-title">
                    <h3>
                      {isOpen ? '▾' : '▸'} {s.name}
                    </h3>
                    <span className={`pill ${s.novelty}`}>{noveltyLabel[s.novelty]}</span>
                    {pickedHere > 0 && <span className="pill good">★ {pickedHere} picked</span>}
                    {flagged > 0 && (
                      <span className="pill flag">
                        {Math.round((flagged / all.length) * 100)}% flagged
                      </span>
                    )}
                  </div>
                  <div className="series-note">{s.note}</div>
                  <div className="series-note">
                    Nearest known binder: {s.knownBinder}
                  </div>
                </div>
                <div className="series-stats">
                  <div className="stat">
                    <span className="k">Molecules</span>
                    <span className="v">{all.length}</span>
                  </div>
                  <div className="stat">
                    <span className="k">Best</span>
                    <span className="v">{s.best.toFixed(2)}</span>
                  </div>
                  <div className="stat">
                    <span className="k">Median</span>
                    <span className="v">{s.median.toFixed(2)}</span>
                  </div>
                  <div className="stat">
                    <span className="k">Score spread</span>
                    <Spread values={all.map((m) => m.binding)} best={s.best} />
                  </div>
                </div>
              </button>

              {isOpen && (
                <div className="members">
                  {members.slice(0, 18).map((m) => (
                    <MemberCard
                      key={m.id}
                      candidate={m}
                      picked={picked.has(m.id)}
                      onStar={onStar}
                      onUnstar={onUnstar}
                    />
                  ))}
                  {members.length > 18 && (
                    <div className="card" style={{ justifyContent: 'center', alignItems: 'center' }}>
                      <span className="muted">{members.length - 18} more in this series</span>
                    </div>
                  )}
                  {members.length === 0 && (
                    <div className="empty">Every molecule in this series carries a flag.</div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MemberCard({
  candidate,
  picked,
  onStar,
  onUnstar,
}: {
  candidate: Candidate;
  picked: boolean;
  onStar: (c: Candidate) => void;
  onUnstar: (id: string) => void;
}) {
  return (
    <div className={`card ${picked ? 'picked' : ''}`}>
      <div className="card-top">
        <Molecule smiles={candidate.smiles} width={162} height={84} />
        <button
          className={`star ${picked ? 'on' : ''}`}
          title={picked ? 'Remove from the order list' : 'Add to the order list'}
          aria-label={picked ? 'Remove from the order list' : 'Add to the order list'}
          onClick={() => (picked ? onUnstar(candidate.id) : onStar(candidate))}
        >
          ★
        </button>
      </div>
      <div className="card-id">{candidate.id}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <b className="num" style={{ fontSize: 13 }}>
          {candidate.binding.toFixed(2)}
        </b>
        <div style={{ flex: 1 }}>
          <Band value={candidate.binding} />
        </div>
      </div>
      <div className="card-props">
        <span>MW {candidate.mw}</span>
        <span>cLogP {candidate.clogp}</span>
        <span>TPSA {candidate.tpsa}</span>
      </div>
      {candidate.liabilities.length > 0 && (
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {candidate.liabilities.map((id) => (
            <span className="pill flag" key={id} title={liabilityById.get(id)?.detail}>
              {liabilityById.get(id)?.label ?? id}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
