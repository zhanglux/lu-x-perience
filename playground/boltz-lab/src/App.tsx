import { useState } from 'react';
import { TableView, topFiftyConcentration } from './views/TableView';
import { TriageView } from './views/TriageView';
import { ShortlistView } from './views/ShortlistView';
import { ShortlistPanel } from './components/ShortlistPanel';
import { StarDialog } from './components/StarDialog';
import { byId } from './lib/data';
import type { Candidate, Pick } from './types';

type Tab = 'table' | 'triage' | 'shortlist';

const NOTES: Record<Tab, string> = {
  table:
    'Boltz Lab today. 1,001 molecules sorted by one number. You can see the top of the list, but not what it is made of.',
  triage:
    'The proposed view. The same 1,001 molecules, read as chemical series, with the order list building beside you.',
  shortlist:
    'The order list as a reviewer sees it. Every molecule carries the reason it was picked.',
};

export default function App() {
  const [tab, setTab] = useState<Tab>('table');
  const [picks, setPicks] = useState<Pick[]>([]);
  const [dialog, setDialog] = useState<Candidate | null>(null);
  const [showNote, setShowNote] = useState(true);

  const concentration = topFiftyConcentration();

  const save = (pick: Pick) => {
    setPicks((list) => [...list.filter((p) => p.id !== pick.id), pick]);
    setDialog(null);
  };

  const unstar = (id: string) => setPicks((list) => list.filter((p) => p.id !== id));

  return (
    <div className="app">
      <div className="topbar">
        <span className="logo">B</span>
        <span className="muted">Lu Zhang — Signal AI</span>
        <div className="crumbs">
          <span>/</span>
          <b>BRD-4 Tutorial Project</b>
          <span>/</span>
          <b>Virtual Screen for Novel BRD4 Binders</b>
        </div>
        <span className="spacer" />
        <span className="muted">Runs</span>
        <span className="muted">Boltz API</span>
        <span className="muted">Docs</span>
        <span className="avatar">L</span>
      </div>

      <div className="screen-head">
        <h1>Virtual Screen for Novel BRD4 Binders</h1>
        <span className="pill">Prototype</span>
        <div className="tabs">
          <button aria-current={tab === 'table'} onClick={() => setTab('table')}>
            Table today
          </button>
          <button aria-current={tab === 'triage'} onClick={() => setTab('triage')}>
            Triage
            <span className="tab-count">proposed</span>
          </button>
          <button aria-current={tab === 'shortlist'} onClick={() => setTab('shortlist')}>
            Order list
            <span className="tab-count">{picks.length}</span>
          </button>
        </div>
      </div>

      {showNote && (
        <div className="note">
          <div>
            <b>{NOTES[tab]}</b>
            {tab === 'table' && (
              <div style={{ marginTop: 4 }}>
                {concentration.count} of the top 50 rows are the same chemical series,{' '}
                {concentration.name}. The table cannot tell you that. If that series fails, so does
                everything you ordered.
              </div>
            )}
            {tab === 'triage' && (
              <div style={{ marginTop: 4 }}>
                Starring a molecule costs about $600 and two months, so starring asks why, and shows
                what the score is and is not worth.
              </div>
            )}
          </div>
          <button onClick={() => setShowNote(false)}>Hide notes</button>
        </div>
      )}

      <div className={`work ${tab === 'shortlist' ? 'single' : ''}`}>
        <main>
          {tab === 'table' && <TableView picks={picks} onStar={setDialog} onUnstar={unstar} />}
          {tab === 'triage' && <TriageView picks={picks} onStar={setDialog} onUnstar={unstar} />}
          {tab === 'shortlist' && (
            <ShortlistView
              picks={picks}
              onEdit={(id) => setDialog(byId.get(id) ?? null)}
              onUnstar={unstar}
            />
          )}
        </main>
        {tab !== 'shortlist' && (
          <ShortlistPanel picks={picks} onOpen={() => setTab('shortlist')} />
        )}
      </div>

      {dialog && (
        <StarDialog
          candidate={dialog}
          existing={picks.find((p) => p.id === dialog.id)}
          onSave={save}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
