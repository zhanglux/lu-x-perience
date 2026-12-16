import { byId, seriesById, span } from './data';
import type { Candidate, Pick, Series } from '../types';

export interface Warning {
  id: string;
  tone: 'warn' | 'info';
  text: string;
}

export interface Coverage {
  molecules: Candidate[];
  seriesCovered: Series[];
  topSeriesShare: number;
  topSeriesName: string | null;
  novelty: { known: number; adjacent: number; novel: number };
  flagged: Candidate[];
  ranges: {
    key: 'mw' | 'clogp' | 'tpsa';
    label: string;
    low: number;
    high: number;
    screenLow: number;
    screenHigh: number;
  }[];
  costUsd: number;
  leadWeeks: number;
  warnings: Warning[];
}

const REASON_LABELS: Record<string, string> = {
  'best-in-series': 'Best in its series',
  'novel-chemotype': 'Novel chemotype',
  'property-balance': 'Balances the properties',
  'covers-gap': 'Covers a gap',
  control: 'Control compound',
  'cheap-fast': 'Cheap and quick to get',
};

export function reasonLabel(id: string): string {
  return REASON_LABELS[id] ?? id;
}

export const REASONS = Object.entries(REASON_LABELS).map(([id, label]) => ({ id, label }));

export function coverage(picks: Pick[]): Coverage {
  const molecules = picks.map((p) => byId.get(p.id)).filter(Boolean) as Candidate[];

  const counts = new Map<string, number>();
  for (const m of molecules) counts.set(m.series, (counts.get(m.series) ?? 0) + 1);

  const seriesCovered = [...counts.keys()]
    .map((id) => seriesById.get(id))
    .filter(Boolean) as Series[];

  let topSeriesShare = 0;
  let topSeriesName: string | null = null;
  for (const [id, n] of counts) {
    if (n / Math.max(1, molecules.length) > topSeriesShare) {
      topSeriesShare = n / molecules.length;
      topSeriesName = seriesById.get(id)?.name ?? id;
    }
  }

  const novelty = { known: 0, adjacent: 0, novel: 0 };
  for (const m of molecules) {
    const s = seriesById.get(m.series);
    if (s) novelty[s.novelty] += 1;
  }

  const range = (key: 'mw' | 'clogp' | 'tpsa', label: string) => {
    const values = molecules.map((m) => m[key]);
    return {
      key,
      label,
      low: values.length ? Math.min(...values) : 0,
      high: values.length ? Math.max(...values) : 0,
      screenLow: span[key][0],
      screenHigh: span[key][1],
    };
  };

  const flagged = molecules.filter((m) => m.liabilities.length > 0);
  const costUsd = molecules.reduce((sum, m) => sum + m.priceUsd, 0);
  const leadWeeks = molecules.reduce((max, m) => Math.max(max, m.leadWeeks), 0);

  const warnings: Warning[] = [];
  if (molecules.length >= 3 && topSeriesShare > 0.5) {
    warnings.push({
      id: 'concentrated',
      tone: 'warn',
      text: `${Math.round(topSeriesShare * 100)}% of your picks are ${topSeriesName}. If that series fails, the whole order fails with it.`,
    });
  }
  if (molecules.length >= 4 && novelty.novel === 0) {
    warnings.push({
      id: 'no-novel',
      tone: 'warn',
      text: 'Every pick sits in a known chemotype. You will learn little that the literature does not already say.',
    });
  }
  const clogp = range('clogp', 'cLogP');
  if (molecules.length >= 4 && clogp.low > 3) {
    warnings.push({
      id: 'greasy',
      tone: 'warn',
      text: 'Nothing on the shortlist is below cLogP 3. Solubility will hit all of them at once.',
    });
  }
  if (flagged.length > 0) {
    warnings.push({
      id: 'flagged',
      tone: 'info',
      text: `${flagged.length} pick${flagged.length === 1 ? ' carries a' : 's carry'} liability flag${flagged.length === 1 ? '' : 's'}. Worth a sentence each at review.`,
    });
  }
  const unexplained = picks.filter((p) => p.reasons.length === 0).length;
  if (unexplained > 0) {
    warnings.push({
      id: 'unexplained',
      tone: 'info',
      text: `${unexplained} pick${unexplained === 1 ? ' has' : 's have'} no reason recorded.`,
    });
  }

  return {
    molecules,
    seriesCovered,
    topSeriesShare,
    topSeriesName,
    novelty,
    flagged,
    ranges: [range('mw', 'MW'), clogp, range('tpsa', 'TPSA')],
    costUsd,
    leadWeeks,
    warnings,
  };
}
