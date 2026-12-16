/**
 * Builds the candidate set for the triage demo.
 *
 * The data is synthetic. It is modelled on twelve published BRD4 chemotypes so
 * the series grouping, the novelty story and the property spread behave the way
 * a real virtual screen does. Nothing here is a measurement.
 *
 * Run: node scripts/generate-data.mjs
 */

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import SmilesDrawer from 'smiles-drawer';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', 'src', 'data');

/* ------------------------------------------------------------------ */
/* Deterministic random, so the demo is the same every build.          */
/* ------------------------------------------------------------------ */

function mulberry32(seed) {
  return function random() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20260216);

function pick(list) {
  return list[Math.floor(rand() * list.length)];
}

function gauss(mean, sd) {
  const u = Math.max(rand(), 1e-9);
  const v = rand();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value));
}

function round(value, places = 2) {
  const f = 10 ** places;
  return Math.round(value * f) / f;
}

/* ------------------------------------------------------------------ */
/* Chemical series. {SUB} is where the substituent goes.               */
/* ------------------------------------------------------------------ */

const SERIES = [
  {
    id: 'S01',
    name: 'Triazolodiazepine',
    core: 'CC1=C(C)C2=C(S1)N1C(C)=NN=C1[C@@H](CC(=O)N{SUB})N=C2C1=CC=C(Cl)C=C1',
    note: 'The classic BET chemotype. The triazole methyl sits in the acetyl-lysine pocket.',
    knownBinder: 'JQ1',
    similarity: [0.74, 0.93],
    affinity: [0.84, 0.052],
    novelty: 'known',
    heavyCore: true,
    members: 186,
    liabilityBias: 0.45,
  },
  {
    id: 'S02',
    name: '3,5-Dimethylisoxazole',
    core: 'Cc1onc(C)c1-c1ccc({SUB})cc1',
    note: 'A fragment-derived acetyl-lysine mimetic. Small, efficient, often too polar to get in.',
    knownBinder: 'I-BET151',
    similarity: [0.55, 0.78],
    affinity: [0.78, 0.062],
    novelty: 'known',
    members: 142,
    liabilityBias: 0.2,
  },
  {
    id: 'S03',
    name: 'Quinolin-2-one',
    core: 'O=c1ccc2ccc({SUB})cc2[nH]1',
    note: 'Lactam carbonyl reads as the acetyl group. Well travelled in BET programmes.',
    knownBinder: 'I-BET726',
    similarity: [0.5, 0.71],
    affinity: [0.75, 0.058],
    novelty: 'known',
    members: 118,
    liabilityBias: 0.3,
  },
  {
    id: 'S04',
    name: 'Benzimidazolone',
    core: 'O=C1Nc2ccccc2N1{SUB}',
    note: 'Known-adjacent. Same hinge idea, different ring, less prior art.',
    knownBinder: 'BAZ2-ICR',
    similarity: [0.33, 0.52],
    affinity: [0.71, 0.06],
    novelty: 'adjacent',
    members: 96,
    liabilityBias: 0.25,
  },
  {
    id: 'S05',
    name: 'Tetrahydroquinoline',
    core: 'C[C@H]1C[C@@H](c2ccc(Cl)cc2)c2ccccc2N1{SUB}',
    note: 'Greasy but potent. Watch cLogP across the whole series.',
    knownBinder: 'I-BET726',
    similarity: [0.44, 0.63],
    affinity: [0.73, 0.055],
    novelty: 'adjacent',
    heavyCore: true,
    members: 88,
    liabilityBias: 0.62,
  },
  {
    id: 'S06',
    name: 'Pyrrolopyridone',
    core: 'O=C1C=Cc2[nH]ccc2N1{SUB}',
    note: 'The chemotype behind the later clinical BET inhibitors.',
    knownBinder: 'ABBV-075',
    similarity: [0.4, 0.6],
    affinity: [0.76, 0.057],
    novelty: 'adjacent',
    members: 74,
    liabilityBias: 0.22,
  },
  {
    id: 'S07',
    name: 'Methyl-triazole phenyl',
    core: 'Cn1cnnc1-c1ccc({SUB})cc1',
    note: 'Triazole alone, without the diazepine. Cheap to make, weaker to start.',
    knownBinder: 'JQ1',
    similarity: [0.3, 0.46],
    affinity: [0.66, 0.062],
    novelty: 'adjacent',
    members: 71,
    liabilityBias: 0.18,
  },
  {
    id: 'S08',
    name: 'Quinazolin-4-one',
    core: 'O=c1[nH]c({SUB})nc2ccccc12',
    note: 'Novel here. Nothing in the BET literature looks much like it.',
    knownBinder: 'none within 0.3',
    similarity: [0.14, 0.28],
    affinity: [0.69, 0.07],
    novelty: 'novel',
    members: 63,
    liabilityBias: 0.26,
  },
  {
    id: 'S09',
    name: 'Thienopyrimidine',
    core: 'c1csc2c1ncnc2N{SUB}',
    note: 'Novel for BET. Heavily used on kinases, so check selectivity early.',
    knownBinder: 'none within 0.3',
    similarity: [0.11, 0.26],
    affinity: [0.7, 0.066],
    novelty: 'novel',
    members: 57,
    liabilityBias: 0.4,
  },
  {
    id: 'S10',
    name: 'Pyridin-2-one',
    core: 'O=C1C=CC=CN1{SUB}',
    note: 'Novel and small. Room to grow if the first hit holds up.',
    knownBinder: 'none within 0.3',
    similarity: [0.1, 0.24],
    affinity: [0.64, 0.068],
    novelty: 'novel',
    members: 49,
    liabilityBias: 0.15,
  },
  {
    id: 'S11',
    name: 'Dihydroquinazolinone',
    core: 'O=C1Nc2ncccc2CN1{SUB}',
    note: 'Novel. The aza ring buys solubility the tetrahydroquinolines do not have.',
    knownBinder: 'none within 0.3',
    similarity: [0.12, 0.27],
    affinity: [0.67, 0.064],
    novelty: 'novel',
    members: 34,
    liabilityBias: 0.17,
  },
  {
    id: 'S12',
    name: '7-Azaindole',
    core: 'c1cc2cc[nH]c2nc1{SUB}',
    note: 'Novel and fragment-sized. One hit only; treat as a lead, not a pick.',
    knownBinder: 'none within 0.3',
    similarity: [0.09, 0.22],
    affinity: [0.62, 0.07],
    novelty: 'novel',
    members: 23,
    liabilityBias: 0.12,
  },
];

const SUBSTITUENTS = [
  'C(=O)Nc1ccccc1', 'C(=O)NCc1ccccc1', 'C(=O)N1CCOCC1', 'C(=O)N1CCN(C)CC1',
  'C(=O)NC1CCOCC1', 'C(=O)NC1CC1', 'C(=O)Nc1ccncc1', 'C(=O)c1ccc(F)cc1',
  'Cc1ccc(F)cc1', 'Cc1ccc(Cl)cc1', 'Cc1ccc(OC)cc1', 'CCc1ccncc1',
  'CN1CCN(C)CC1', 'CS(=O)(=O)c1ccccc1', 'CS(=O)(=O)N1CCCC1', 'CC(=O)Nc1ccccc1',
  'CNc1ccc(F)cc1', 'CN1CCC(O)CC1', 'CN1CCN(C(C)=O)CC1', 'COc1ccc(C)cc1',
  'CC(F)(F)c1ccccc1', 'CCN1CCOCC1', 'Cc1ccc2[nH]ccc2c1', 'CNS(C)(=O)=O',
  'CC1CCN(c2ncccn2)CC1', 'CCOc1ccccc1', 'Cc1nc2ccccc2[nH]1', 'CC(=O)N1CCCC1',
  'Cc1ccc(S(N)(=O)=O)cc1', 'CCCN1CCOCC1', 'Cc1cnn(C)c1', 'CC(C)(C)NC(C)=O',
];

/** Heavy cores take small substituents, or every member breaks MW 500. */
const LIGHT_SUBSTITUENTS = [
  'C', 'CC', 'CC(C)C', 'C1CC1', 'C1CCOCC1', 'CCO', 'CC#N', 'CCN(C)C',
  'C(F)(F)F', 'CC(N)=O', 'CS(C)(=O)=O', 'CCOC', 'CC(C)O', 'CCN1CC1',
  'CN(C)C=O', 'CC1CC1', 'CCCO', 'CC(C)(C)O',
];

/* ------------------------------------------------------------------ */
/* Rough property model. Atom counts from the SMILES string.           */
/* ------------------------------------------------------------------ */

const WEIGHTS = { C: 12.011, N: 14.007, O: 15.999, S: 32.06, F: 18.998, Cl: 35.45, Br: 79.9 };

function atomCounts(smiles) {
  const counts = { C: 0, N: 0, O: 0, S: 0, F: 0, Cl: 0, Br: 0, aromatic: 0, rings: 0 };
  for (let i = 0; i < smiles.length; i += 1) {
    const two = smiles.slice(i, i + 2);
    if (two === 'Cl' || two === 'Br') {
      counts[two] += 1;
      i += 1;
      continue;
    }
    const ch = smiles[i];
    if (ch === 'C' || ch === 'c') counts.C += 1;
    else if (ch === 'N' || ch === 'n') counts.N += 1;
    else if (ch === 'O' || ch === 'o') counts.O += 1;
    else if (ch === 'S' || ch === 's') counts.S += 1;
    else if (ch === 'F') counts.F += 1;
    if (ch >= 'a' && ch <= 'z' && 'cnos'.includes(ch)) counts.aromatic += 1;
    if (ch >= '1' && ch <= '9') counts.rings += 0.5;
  }
  return counts;
}

function properties(smiles) {
  const c = atomCounts(smiles);
  const heavy = c.C + c.N + c.O + c.S + c.F + c.Cl + c.Br;
  // Hydrogens: a crude fill, lower for aromatic and ring-heavy molecules.
  const hydrogens = Math.max(0, Math.round(heavy * 1.35 - c.aromatic * 0.5 - c.rings * 1.4 - c.O - c.N * 0.8));
  let mw = hydrogens * 1.008;
  for (const [el, n] of Object.entries(WEIGHTS)) mw += n * c[el];

  const hbd = (smiles.match(/\[nH\]/g) || []).length + (smiles.match(/N(?=[)\].]|$|[0-9])/g) || []).length;
  const hba = c.N + c.O;
  const tpsa = c.N * 12.4 + c.O * 17.1 + c.S * 1.2;
  // Tuned so a JQ1-like molecule lands near cLogP 4 and the set spans about -1 to 6.
  const clogp = 0.32 * c.C - 0.75 * c.O - 0.72 * c.N + 0.75 * c.Cl + 0.3 * c.F + 0.3 * c.S - 0.22 * c.rings;
  const rotB = (smiles.match(/C(?![0-9])/g) || []).length > 0
    ? Math.min(12, Math.round(((smiles.match(/\)/g) || []).length + c.O) * 0.7))
    : 0;

  return {
    mw: round(mw, 1),
    clogp: round(clogp, 2),
    tpsa: round(tpsa, 1),
    hbd: Math.min(4, hbd),
    hba,
    rotB,
    heavyAtoms: heavy,
  };
}

/* ------------------------------------------------------------------ */
/* Liabilities                                                         */
/* ------------------------------------------------------------------ */

const LIABILITIES = [
  { id: 'clogp', label: 'cLogP above 4', detail: 'Greasy. Expect solubility and promiscuity problems.' },
  { id: 'mw', label: 'MW above 500', detail: 'Outside the usual oral range for a lead.' },
  { id: 'herg', label: 'hERG risk', detail: 'Basic amine plus lipophilic ring. Flagged by the in-house filter.' },
  { id: 'pains', label: 'PAINS alert', detail: 'Substructure known to give false positives in assays.' },
  { id: 'reactive', label: 'Reactive group', detail: 'Michael acceptor. Fine as a tool, risky as a lead.' },
  { id: 'solubility', label: 'Low predicted solubility', detail: 'Below 10 µM. May not reach the assay concentration.' },
];

function liabilitiesFor(props, bias) {
  const flags = [];
  if (props.clogp > 4) flags.push('clogp');
  if (props.mw > 500) flags.push('mw');
  if (rand() < bias * 0.35) flags.push('herg');
  if (rand() < bias * 0.18) flags.push('pains');
  if (rand() < bias * 0.1) flags.push('reactive');
  if (props.clogp > 3.5 && rand() < 0.5) flags.push('solubility');
  return [...new Set(flags)];
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */

const parser = SmilesDrawer.Parser;
const badSmiles = [];

function validate(smiles) {
  try {
    parser.parse(smiles);
    return true;
  } catch {
    badSmiles.push(smiles);
    return false;
  }
}

function idFor(index) {
  // Shaped like an Enamine REAL catalogue number.
  return `Z${(1200000000 + index * 7919 + Math.floor(rand() * 900)).toString().slice(0, 10)}`;
}

const candidates = [];
const series = [];
let counter = 0;

for (const s of SERIES) {
  const scores = [];
  const used = new Set();

  for (let i = 0; i < s.members; i += 1) {
    const pool = s.heavyCore ? LIGHT_SUBSTITUENTS : SUBSTITUENTS;
    let sub = pick(pool);
    let tries = 0;
    while (used.has(sub) && tries < 10) {
      sub = pick(pool);
      tries += 1;
    }
    used.add(`${sub}-${i}`);

    const smiles = s.core.replace('{SUB}', sub);
    if (!validate(smiles)) continue;

    const props = properties(smiles);
    const binding = clamp(gauss(s.affinity[0], s.affinity[1]), 0.42, 0.96);
    const plddt = clamp(gauss(0.92, 0.03), 0.72, 0.99);
    const iptm = clamp(gauss(0.86, 0.06), 0.6, 0.97);
    const similarity = round(
      clamp(s.similarity[0] + rand() * (s.similarity[1] - s.similarity[0]), 0.05, 0.97),
      2,
    );
    const flags = liabilitiesFor(props, s.liabilityBias);
    const inStock = rand() < 0.08;

    counter += 1;
    scores.push(binding);
    candidates.push({
      id: idFor(counter),
      smiles,
      series: s.id,
      substituent: sub,
      binding: round(binding, 3),
      structure: round((plddt + iptm) / 2, 3),
      plddt: round(plddt, 3),
      iptm: round(iptm, 3),
      optimization: round(binding * 0.58 + gauss(0, 0.02), 3),
      ...props,
      qed: round(clamp(gauss(0.62, 0.13) - flags.length * 0.04, 0.08, 0.94), 2),
      sa: round(clamp(gauss(2.9, 0.6), 1.3, 5.4), 1),
      similarity,
      liabilities: flags,
      stock: inStock ? 'in-stock' : 'make-on-demand',
      leadWeeks: inStock ? 2 : 7 + Math.floor(rand() * 5),
      priceUsd: inStock ? 120 + Math.floor(rand() * 180) : 420 + Math.floor(rand() * 500),
    });
  }

  scores.sort((a, b) => b - a);
  series.push({
    id: s.id,
    name: s.name,
    core: s.core.replace('{SUB}', 'C'),
    note: s.note,
    knownBinder: s.knownBinder,
    novelty: s.novelty,
    count: scores.length,
    best: round(scores[0], 3),
    median: round(scores[Math.floor(scores.length / 2)], 3),
  });
}

candidates.sort((a, b) => b.binding - a.binding);
candidates.forEach((c, i) => {
  c.rank = i + 1;
});

if (badSmiles.length) {
  console.error(`Refusing to write: ${badSmiles.length} SMILES did not parse.`);
  console.error(badSmiles.slice(0, 5).join('\n'));
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, 'candidates.json'),
  JSON.stringify({ series, candidates, liabilities: LIABILITIES }, null, 0),
);

const bySeries = series.map((s) => `${s.id} ${s.name}: ${s.count} (best ${s.best})`).join('\n');
console.log(`Wrote ${candidates.length} candidates in ${series.length} series.\n${bySeries}`);
