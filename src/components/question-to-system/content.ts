// All the copy for "From a customer’s question to the coverage that matters, cheaply and at scale".
//
// Written to be scanned: each chapter is one problem, the limit we designed
// within, the design that answered it, and what testing changed next. Product
// detail that isn't public stays out; the demos beside each chapter use made-up
// Acme data.

export interface Chapter {
  id: 'define' | 'instruct' | 'evolve' | 'process';
  n: '01' | '02' | '03' | '04';
  name: string;
  /** The chapter in one plain sentence. */
  heading: string;
  /** Set when the design isn't live yet, so the page says so. */
  status?: 'proposal';
  /** The UX skills this chapter shows, as short chips. */
  skills: string[];
  problem: string;
  /** The constraint the design had to work within. */
  limit: string;
  solution: string;
  /** What testing showed and what we changed. For a proposal, what happens next. */
  change: string;
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'define',
    n: '01',
    name: 'Define',
    heading: 'First, say where to look. Then say what counts.',
    skills: ['Workflow redesign', 'Information architecture', 'Content design'],
    problem:
      'People came with a business question and were handed a keyword builder. One real search needed 38 keywords, guessed and kept up by hand.',
    limit:
      'The AI could read every article we collect. But most wouldn’t relate to the question, and no customer could afford the bill. So it needs a smaller set to check first.',
    solution:
      'I split setup into two steps: first narrow down where to look, then write one plain sentence about what counts.',
    change:
      '“What’s a universe?” Testers couldn’t link our new terms to the searches and tags they knew. So we renamed them “advanced search” and “AI tags”, after the features they replace.',
  },
  {
    id: 'instruct',
    n: '02',
    name: 'Instruct',
    heading: 'See what the AI would tag before you save anything.',
    skills: ['AI interaction design', 'Designing for trust', 'Prototyping'],
    problem:
      'People couldn’t tell how well the AI understood their sentence until they saw the articles it picked.',
    limit: 'Every tagging run costs money. For big customers, trial and error gets expensive.',
    solution:
      'Start with one sentence. Then see 20 real articles sorted in and out, each with a reason, before anything is saved.',
    change:
      'Testers struggled to improve results by rewriting text. So now they fix the tag on the articles, and the AI rewrites its own instructions.',
  },
  {
    id: 'evolve',
    n: '03',
    name: 'Evolve',
    heading: 'Settle the grey areas by answering questions, not by editing instructions.',
    skills: ['AI interaction design', 'Designing for uncertainty', 'Research synthesis'],
    problem: '20 random articles didn’t give a fair mix of matches and misses.',
    limit:
      'A bigger sample from the past 12 months fixed that. But no one can review hundreds of articles during setup.',
    solution:
      'The AI handles the clear matches and clear misses. It groups the articles it’s unsure about into a few questions. In one test, 2 answers settled 39 articles.',
    change:
      'In round 2, testers froze at the empty description box. Some wrote it in another AI tool first. So now they start from a key message they already have, and each run shows what changed.',
  },
  {
    id: 'process',
    n: '04',
    name: 'Process',
    heading: 'Show the cost before people commit.',
    status: 'proposal',
    skills: ['Designing for cost', 'System states', 'Coded prototype'],
    problem:
      'Refining a tag or adding past coverage uses credits. People couldn’t see that cost in the product.',
    limit:
      'Each article the AI reads uses credits from the customer’s monthly allowance. Today our team works out the cost with a Claude skill, outside the product.',
    solution:
      'Show the setup cost and the monthly cost before people create a tag. Built-in limits stop them going over. While a tag runs, a count of checked articles climbs, so it never shows “0 results”.',
    change:
      'We’ll switch it on for a few trial accounts, watch their usage and ask them how it works.',
  },
];

/** How much research was enough, and why. */
export const RESEARCH = {
  stats: [
    { value: '2 rounds × 6', label: 'one-to-one usability tests, in July and September 2026' },
    { value: '5 accounts', label: 'in early release: the hardest customer cases first' },
  ],
  points: [
    {
      title: 'Why no big study',
      text: 'Part 1 had already shown how customers search and what they need. We didn’t start from scratch.',
    },
    {
      title: 'How we tested',
      text: 'We learned while building. Each design was tested as a working prototype inside the product, with real data.',
    },
    {
      title: 'Who we tested with',
      text: 'Mostly Customer Success colleagues, who turn customer briefs into searches every day. We also spoke to a few customers with tricky tagging needs.',
    },
  ],
};

/** What the project taught me that carries to the next one, each with what I saw. */
export const PRINCIPLES: { title: string; evidence: string }[] = [
  {
    title: 'A blank box is a test. Give people something to react to.',
    evidence:
      'In both rounds, people froze when asked to describe what they wanted. Some wrote it in another AI tool first.',
  },
  {
    title: 'Lead with the outcome people want.',
    evidence:
      'Setup starts from common PR tasks, such as tracking key messages or share of voice against competitors.',
  },
  {
    title: 'People trust an AI change they can see and undo.',
    evidence: 'No one would edit a tag already in use without seeing what it would change.',
  },
  {
    title: 'Only ask people for the calls that matter.',
    evidence:
      'In Evolve, people answer a few questions instead of reviewing every sample article.',
  },
];

export const OUTCOMES = [
  { value: '$1.15M', label: 'of renewal revenue influenced in Q3 2026, in early release' },
  { value: '~35× cheaper', label: 'to run per 10k articles, from ~$80 to ~$2.30' },
  {
    value: '5 → 106',
    label: 'Early release with the 5 hardest cases. Now ready to roll out to all 106 accounts worth $100k+.',
  },
];
