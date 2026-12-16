import raw from '../data/candidates.json';
import type { Candidate, DataSet, Liability, Series } from '../types';

const data = raw as unknown as DataSet;

export const candidates: Candidate[] = data.candidates;
export const seriesList: Series[] = data.series;
export const liabilities: Liability[] = data.liabilities;

export const byId = new Map(candidates.map((c) => [c.id, c]));
export const seriesById = new Map(seriesList.map((s) => [s.id, s]));

export const membersOf = new Map<string, Candidate[]>();
for (const s of seriesList) {
  membersOf.set(
    s.id,
    candidates.filter((c) => c.series === s.id),
  );
}

export const liabilityById = new Map(liabilities.map((l) => [l.id, l]));

/** The screen as a whole, for the ranges the shortlist is measured against. */
export const span = {
  mw: [Math.min(...candidates.map((c) => c.mw)), Math.max(...candidates.map((c) => c.mw))] as const,
  clogp: [
    Math.min(...candidates.map((c) => c.clogp)),
    Math.max(...candidates.map((c) => c.clogp)),
  ] as const,
  tpsa: [
    Math.min(...candidates.map((c) => c.tpsa)),
    Math.max(...candidates.map((c) => c.tpsa)),
  ] as const,
};

export const noveltyLabel: Record<string, string> = {
  known: 'Known chemotype',
  adjacent: 'Known-adjacent',
  novel: 'Novel here',
};

/**
 * The confidence band. Boltz-2 affinity probabilities are not calibrated
 * finely enough to read 0.93 as better than 0.90, so the UI shows a band
 * instead of a single number wherever a decision hangs on it.
 */
export const BAND = 0.04;

export function tiesWith(c: Candidate): Candidate[] {
  return candidates.filter((o) => o.id !== c.id && Math.abs(o.binding - c.binding) <= BAND);
}
