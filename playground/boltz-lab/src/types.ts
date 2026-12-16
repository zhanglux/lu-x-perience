export type Novelty = 'known' | 'adjacent' | 'novel';

export interface Candidate {
  id: string;
  smiles: string;
  series: string;
  substituent: string;
  binding: number;
  structure: number;
  plddt: number;
  iptm: number;
  optimization: number;
  mw: number;
  clogp: number;
  tpsa: number;
  hbd: number;
  hba: number;
  rotB: number;
  heavyAtoms: number;
  qed: number;
  sa: number;
  similarity: number;
  liabilities: string[];
  stock: 'in-stock' | 'make-on-demand';
  leadWeeks: number;
  priceUsd: number;
  rank: number;
}

export interface Series {
  id: string;
  name: string;
  core: string;
  note: string;
  knownBinder: string;
  novelty: Novelty;
  count: number;
  best: number;
  median: number;
}

export interface Liability {
  id: string;
  label: string;
  detail: string;
}

export interface DataSet {
  series: Series[];
  candidates: Candidate[];
  liabilities: Liability[];
}

/** Why a molecule was starred. Captured at the moment of starring. */
export type ReasonId =
  | 'best-in-series'
  | 'novel-chemotype'
  | 'property-balance'
  | 'covers-gap'
  | 'control'
  | 'cheap-fast';

export interface Pick {
  id: string;
  reasons: ReasonId[];
  note: string;
  at: number;
}
